/**
 * services/mediasoupService.js
 * 
 * Moteur SFU Mediasoup haute performance pour les cours en direct (jusqu'à 100+ élèves).
 * Gère les Workers, Routers par salle (liveId), Transports WebRTC, Producers (prof/élève) et Consumers.
 */

const mediasoup = require('mediasoup');
const logger = require('./logger');

// Configuration des codecs supportés pour les cours de maths
const mediaCodecs = [
    {
        kind: 'audio',
        mimeType: 'audio/opus',
        clockRate: 48000,
        channels: 2,
        parameters: {
            useinbandfec: 1, // Forward Error Correction : protège la voix contre les pertes de paquets 4G
            usedtx: 1        // Discontinuous Transmission : réduit la consommation de données pendant les silences
        }
    },
    {
        kind: 'video',
        mimeType: 'video/VP8',
        clockRate: 90000,
        parameters: {
            'x-google-start-bitrate': 1000
        }
    },
    {
        kind: 'video',
        mimeType: 'video/h264',
        clockRate: 90000,
        parameters: {
            'packetization-mode': 1,
            'profile-level-id': '42e01f',
            'level-asymmetry-allowed': 1
        }
    }
];

class MediasoupManager {
    constructor() {
        this.worker = null;
        this.rooms = new Map(); // liveId => { router, transports: Map, producers: Map, consumers: Map }
        this.announcedIp = process.env.MEDIASOUP_ANNOUNCED_IP || '127.0.0.1';
        this.minPort = Number(process.env.MEDIASOUP_MIN_PORT) || 40000;
        this.maxPort = Number(process.env.MEDIASOUP_MAX_PORT) || 49999;
        this.initialized = false;
    }

    async init() {
        if (this.initialized && this.worker) return;
        try {
            this.worker = await mediasoup.createWorker({
                rtcMinPort: this.minPort,
                rtcMaxPort: this.maxPort,
                logLevel: 'warn',
                logTags: ['info', 'ice', 'dtls', 'rtp', 'srtp', 'rtcp']
            });

            this.worker.on('died', () => {
                logger.error('[Mediasoup] Le worker a crashé inopinément. Recréation...');
                this.worker = null;
                this.initialized = false;
                setTimeout(() => this.init(), 2000);
            });

            this.initialized = true;
            logger.info(`[Mediasoup] Worker SFU démarré avec succès (PID: ${this.worker.pid}, Ports: ${this.minPort}-${this.maxPort})`);
        } catch (err) {
            logger.error('[Mediasoup] Échec du démarrage du worker:', err);
            throw err;
        }
    }

    /**
     * Récupère ou crée la salle virtuelle pour un live donné
     */
    async getOrCreateRoom(liveId) {
        await this.init();
        const id = String(liveId || 'default');

        if (this.rooms.has(id)) {
            return this.rooms.get(id);
        }

        const router = await this.worker.createRouter({ mediaCodecs });
        const room = {
            id,
            router,
            transports: new Map(), // transportId => transport
            producers: new Map(),  // producerId => { producer, socketId, kind, role }
            consumers: new Map(),  // consumerId => consumer
            participants: new Map() // socketId => { role, name, transports: Set, producers: Set, consumers: Set }
        };

        this.rooms.set(id, room);
        logger.info(`[Mediasoup] Salle créée: ${id}`);
        return room;
    }

    /**
     * Retourne les capacités RTP du routeur pour initialiser Device côté client
     */
    async getRtpCapabilities(liveId) {
        const room = await this.getOrCreateRoom(liveId);
        return room.router.rtpCapabilities;
    }

    /**
     * Crée un WebRtcTransport pour un participant (émetteur ou récepteur)
     */
    async createWebRtcTransport(liveId, socketId, direction = 'consumer') {
        const room = await this.getOrCreateRoom(liveId);

        const transport = await room.router.createWebRtcTransport({
            listenIps: [
                {
                    ip: '0.0.0.0',
                    announcedIp: this.announcedIp
                }
            ],
            enableUdp: true,
            enableTcp: true,
            preferUdp: true,
            initialAvailableOutgoingBitrate: direction === 'producer' ? 1500000 : 1000000
        });

        // Limiter le débit sortant pour préserver la bande passante du serveur
        if (direction === 'consumer') {
            try {
                await transport.setMaxIncomingBitrate(1500000);
            } catch (_e) {}
        }

        room.transports.set(transport.id, transport);

        // Associer le transport au socketId
        let participant = room.participants.get(socketId);
        if (!participant) {
            participant = { socketId, transports: new Set(), producers: new Set(), consumers: new Set() };
            room.participants.set(socketId, participant);
        }
        participant.transports.add(transport.id);

        transport.on('dtlsstatechange', (dtlsState) => {
            if (dtlsState === 'closed') {
                transport.close();
                room.transports.delete(transport.id);
            }
        });

        transport.on('@close', () => {
            room.transports.delete(transport.id);
        });

        return {
            id: transport.id,
            iceParameters: transport.iceParameters,
            iceCandidates: transport.iceCandidates,
            dtlsParameters: transport.dtlsParameters
        };
    }

    /**
     * Connecte le WebRtcTransport après échange DTLS côté client
     */
    async connectTransport(liveId, transportId, dtlsParameters) {
        const room = await this.getOrCreateRoom(liveId);
        const transport = room.transports.get(transportId);
        if (!transport) throw new Error(`Transport ${transportId} introuvable`);
        await transport.connect({ dtlsParameters });
        return { success: true };
    }

    /**
     * Permet à un utilisateur (enseignant ou élève autorisé) d'émettre un flux (audio ou vidéo)
     */
    async produce(liveId, socketId, transportId, kind, rtpParameters, appData = {}) {
        const room = await this.getOrCreateRoom(liveId);
        const transport = room.transports.get(transportId);
        if (!transport) throw new Error(`Transport ${transportId} introuvable`);

        const producer = await transport.produce({ kind, rtpParameters, appData });
        room.producers.set(producer.id, {
            producer,
            socketId,
            kind,
            role: appData.role || 'student',
            appData
        });

        const participant = room.participants.get(socketId);
        if (participant) {
            participant.producers.add(producer.id);
        }

        producer.on('transportclose', () => {
            producer.close();
            room.producers.delete(producer.id);
        });

        logger.info(`[Mediasoup] Producer créé: ${producer.id} (${kind}) par socket ${socketId}`);
        return { id: producer.id, kind: producer.kind };
    }

    /**
     * Permet à un élève de s'abonner (consommer) au flux d'un producer
     */
    async consume(liveId, socketId, transportId, producerId, rtpCapabilities) {
        const room = await this.getOrCreateRoom(liveId);
        const transport = room.transports.get(transportId);
        const producerData = room.producers.get(producerId);

        if (!transport) throw new Error(`Transport ${transportId} introuvable`);
        if (!producerData) throw new Error(`Producer ${producerId} introuvable`);

        if (!room.router.canConsume({ producerId, rtpCapabilities })) {
            throw new Error(`Ce client ne peut pas consommer le flux ${producerId}`);
        }

        const consumer = await transport.consume({
            producerId,
            rtpCapabilities,
            paused: true // On le met en pause au départ puis resume() pour fluidifier
        });

        room.consumers.set(consumer.id, consumer);

        const participant = room.participants.get(socketId);
        if (participant) {
            participant.consumers.add(consumer.id);
        }

        consumer.on('transportclose', () => {
            consumer.close();
            room.consumers.delete(consumer.id);
        });

        consumer.on('producerclose', () => {
            consumer.close();
            room.consumers.delete(consumer.id);
        });

        return {
            id: consumer.id,
            producerId,
            kind: consumer.kind,
            rtpParameters: consumer.rtpParameters,
            producerRole: producerData.role,
            producerSocketId: producerData.socketId
        };
    }

    /**
     * Démarre la lecture du flux chez l'élève une fois son media élément prêt
     */
    async resumeConsumer(liveId, consumerId) {
        const room = await this.getOrCreateRoom(liveId);
        const consumer = room.consumers.get(consumerId);
        if (consumer) {
            await consumer.resume();
            return { success: true };
        }
        return { success: false, error: 'Consumer introuvable' };
    }

    /**
     * Retourne la liste des producers déjà actifs dans la salle
     */
    getExistingProducers(liveId, excludeSocketId = null) {
        const room = this.rooms.get(String(liveId));
        if (!room) return [];
        const result = [];
        for (const [id, data] of room.producers.entries()) {
            if (excludeSocketId && data.socketId === excludeSocketId) continue;
            result.push({
                id,
                kind: data.kind,
                role: data.role,
                socketId: data.socketId,
                appData: data.appData
            });
        }
        return result;
    }

    /**
     * Nettoyage lors de la déconnexion d'un utilisateur
     */
    removeParticipant(liveId, socketId) {
        const room = this.rooms.get(String(liveId));
        if (!room) return [];

        const participant = room.participants.get(socketId);
        const closedProducerIds = [];

        if (participant) {
            // Fermer tous les producers de ce socket
            for (const producerId of participant.producers) {
                const pData = room.producers.get(producerId);
                if (pData && pData.producer) {
                    pData.producer.close();
                }
                room.producers.delete(producerId);
                closedProducerIds.push(producerId);
            }

            // Fermer tous les consumers de ce socket
            for (const consumerId of participant.consumers) {
                const consumer = room.consumers.get(consumerId);
                if (consumer) consumer.close();
                room.consumers.delete(consumerId);
            }

            // Fermer tous les transports de ce socket
            for (const transportId of participant.transports) {
                const transport = room.transports.get(transportId);
                if (transport) transport.close();
                room.transports.delete(transportId);
            }

            room.participants.delete(socketId);
        }

        // Si la salle est vide depuis un moment, la nettoyer
        if (room.participants.size === 0) {
            setTimeout(() => {
                const current = this.rooms.get(String(liveId));
                if (current && current.participants.size === 0) {
                    try { current.router.close(); } catch (_e) {}
                    this.rooms.delete(String(liveId));
                    logger.info(`[Mediasoup] Salle vide fermée: ${liveId}`);
                }
            }, 60000);
        }

        return closedProducerIds;
    }
}

const instance = new MediasoupManager();
module.exports = instance;
