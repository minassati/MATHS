/**
 * public/js/mediasoup-client-helper.js
 * 
 * Client WebRTC Mediasoup SFU & Socket.io pour la plateforme Maths-Boulakroune.
 * Gère l'émission vidéo/audio (Professeur) avec Simulcast et la réception HD (Élèves).
 */

(function (window) {
    'use strict';

    class LiveClient {
        constructor(options = {}) {
            this.liveId = options.liveId || 'default';
            this.role = options.role || 'student'; // 'teacher' ou 'student'
            this.userName = options.userName || 'مشارك';
            this.senderId = options.senderId || `user_${Math.random().toString(36).substring(2, 8)}`;
            
            this.socket = null;
            this.device = null;
            this.sendTransport = null;
            this.recvTransport = null;
            
            this.producers = new Map(); // kind => producer
            this.consumers = new Map(); // consumerId => consumer
            this.localStream = null;

            // Éléments DOM optionnels
            this.videoElement = options.videoElement || document.getElementById('liveVideo');
            this.audioElement = options.audioElement || document.getElementById('liveAudio');

            // Callbacks d'événements
            this.onStateChange = options.onStateChange || (() => {});
            this.onNewConsumer = options.onNewConsumer || (() => {});
            this.onChatMessage = options.onChatMessage || (() => {});
            this.onAttendeesUpdate = options.onAttendeesUpdate || (() => {});
            this.onMicGranted = options.onMicGranted || (() => {});
            this.onMicRevoked = options.onMicRevoked || (() => {});
        }

        /**
         * 1. Initialisation de la connexion Socket.io et du Device Mediasoup
         */
        async init() {
            this.onStateChange('connecting', 'جارٍ الاتصال بالقاعة...');

            // Initialiser Socket.io
            this.socket = io({
                transports: ['websocket', 'polling']
            });

            return new Promise((resolve, reject) => {
                this.socket.on('connect', async () => {
                    this.onStateChange('connected', 'متصل بالخادم');

                    // 1. Rejoindre la salle
                    this.socket.emit('join-live', {
                        liveId: this.liveId,
                        senderId: this.senderId,
                        name: this.userName,
                        role: this.role
                    }, async (joinRes) => {
                        try {
                            // 2. Charger Mediasoup Device
                            await this._initMediasoupDevice();
                            
                            // 3. Écouter les nouveaux producers qui rejoignent la salle
                            this._setupSocketListeners();

                            // 4. Si enseignant, démarrer la diffusion ou attendre le clic
                            if (this.role === 'teacher') {
                                this.onStateChange('ready', 'جاهز لبدء البث المباشر');
                            } else {
                                // Élève : s'abonner aux flux existants
                                await this._consumeExistingProducers();
                                this.onStateChange('live', 'في المتابعة المباشرة');
                            }

                            resolve(joinRes);
                        } catch (err) {
                            console.error('[LiveClient Init Error]', err);
                            this.onStateChange('error', 'خطأ في تهيئة البث');
                            reject(err);
                        }
                    });
                });

                this.socket.on('connect_error', (err) => {
                    this.onStateChange('error', 'تعذر الاتصال بالخادم');
                    reject(err);
                });
            });
        }

        async _initMediasoupDevice() {
            if (!window.mediasoupClient) {
                throw new Error('Bibliothèque mediasoup-client non chargée');
            }

            // Récupérer les capacités RTP du serveur
            const rtpRes = await this._socketEmitAsync('mediasoup-get-rtp-capabilities', { liveId: this.liveId });
            if (!rtpRes.success) throw new Error(rtpRes.error || 'Erreur RTP');

            this.device = new window.mediasoupClient.Device();
            await this.device.load({ routerRtpCapabilities: rtpRes.rtpCapabilities });

            // Créer le RecvTransport (pour recevoir le son et la vidéo)
            await this._createRecvTransport();

            // Si prof, créer également le SendTransport pour émettre
            if (this.role === 'teacher') {
                await this._createSendTransport();
            }
        }

        async _createSendTransport() {
            const res = await this._socketEmitAsync('mediasoup-create-transport', {
                liveId: this.liveId,
                direction: 'producer'
            });

            if (!res.success) throw new Error(res.error || 'Erreur SendTransport');

            this.sendTransport = this.device.createSendTransport(res.transportParams);

            this.sendTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
                try {
                    const cRes = await this._socketEmitAsync('mediasoup-connect-transport', {
                        liveId: this.liveId,
                        transportId: this.sendTransport.id,
                        dtlsParameters
                    });
                    if (cRes.success) callback();
                    else errback(new Error(cRes.error));
                } catch (e) { errback(e); }
            });

            this.sendTransport.on('produce', async ({ kind, rtpParameters, appData }, callback, errback) => {
                try {
                    const pRes = await this._socketEmitAsync('mediasoup-produce', {
                        liveId: this.liveId,
                        transportId: this.sendTransport.id,
                        kind,
                        rtpParameters,
                        appData
                    });
                    if (pRes.success) callback({ id: pRes.id });
                    else errback(new Error(pRes.error));
                } catch (e) { errback(e); }
            });
        }

        async _createRecvTransport() {
            const res = await this._socketEmitAsync('mediasoup-create-transport', {
                liveId: this.liveId,
                direction: 'consumer'
            });

            if (!res.success) throw new Error(res.error || 'Erreur RecvTransport');

            this.recvTransport = this.device.createRecvTransport(res.transportParams);

            this.recvTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
                try {
                    const cRes = await this._socketEmitAsync('mediasoup-connect-transport', {
                        liveId: this.liveId,
                        transportId: this.recvTransport.id,
                        dtlsParameters
                    });
                    if (cRes.success) callback();
                    else errback(new Error(cRes.error));
                } catch (e) { errback(e); }
            });
        }

        /**
         * Démarrage de la diffusion du Professeur (Webcam + Micro + Simulcast)
         */
        async startTeacherBroadcast(constraints = { video: true, audio: true }) {
            if (this.role !== 'teacher') return;

            try {
                this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
                if (this.videoElement) {
                    this.videoElement.srcObject = this.localStream;
                    this.videoElement.muted = true; // Pas de larsen pour le prof
                    await this.videoElement.play().catch(() => {});
                }

                // 1. Émettre l'audio (Haute qualité Opus)
                const audioTrack = this.localStream.getAudioTracks()[0];
                if (audioTrack) {
                    const audioProducer = await this.sendTransport.produce({
                        track: audioTrack,
                        codecOptions: { opusStereo: true, opusDtx: true }
                    });
                    this.producers.set('audio', audioProducer);
                }

                // 2. Émettre la vidéo avec Simulcast (3 résolutions : 720p, 360p, 180p)
                const videoTrack = this.localStream.getVideoTracks()[0];
                if (videoTrack) {
                    const videoProducer = await this.sendTransport.produce({
                        track: videoTrack,
                        encodings: [
                            { maxBitrate: 150000, scaleResolutionDownBy: 4 }, // 180p (faible connexion)
                            { maxBitrate: 500000, scaleResolutionDownBy: 2 }, // 360p (connexion moyenne)
                            { maxBitrate: 1500000, scaleResolutionDownBy: 1 }  // 720p (haute qualité)
                        ],
                        codecOptions: { videoGoogleStartBitrate: 1000 }
                    });
                    this.producers.set('video', videoProducer);
                }

                this.onStateChange('broadcasting', 'أنت تبث الآن مباشرة');
                return true;
            } catch (err) {
                console.error('[Start Broadcast Error]', err);
                this.onStateChange('error', 'تعذر الوصول إلى الكاميرا أو الميكروفون');
                throw err;
            }
        }

        /**
         * Arrêter la diffusion
         */
        stopTeacherBroadcast() {
            if (this.localStream) {
                this.localStream.getTracks().forEach(t => t.stop());
                this.localStream = null;
            }
            for (const p of this.producers.values()) {
                p.close();
            }
            this.producers.clear();
            if (this.videoElement) {
                this.videoElement.srcObject = null;
            }
            this.onStateChange('stopped', 'تم إيقاف البث');
        }

        /**
         * Consommation des flux existants (pour les élèves)
         */
        async _consumeExistingProducers() {
            const res = await this._socketEmitAsync('mediasoup-get-producers', { liveId: this.liveId });
            if (res.success && Array.isArray(res.producers)) {
                for (const p of res.producers) {
                    await this._consumeProducer(p.id, p.kind, p.role);
                }
            }
        }

        async _consumeProducer(producerId, kind, role) {
            if (this.consumers.has(producerId)) return;

            try {
                const res = await this._socketEmitAsync('mediasoup-consume', {
                    liveId: this.liveId,
                    transportId: this.recvTransport.id,
                    producerId,
                    rtpCapabilities: this.device.rtpCapabilities
                });

                if (!res.success) return;

                const { id, rtpParameters } = res.consumerParams;
                const consumer = await this.recvTransport.consume({
                    id,
                    producerId,
                    kind,
                    rtpParameters
                });

                this.consumers.set(producerId, consumer);

                const stream = new MediaStream([consumer.track]);

                // Attacher au DOM
                if (kind === 'video' && this.videoElement) {
                    this.videoElement.srcObject = stream;
                    this.videoElement.play().catch(() => {});
                } else if (kind === 'audio') {
                    if (this.audioElement) {
                        this.audioElement.srcObject = stream;
                        this.audioElement.play().catch(() => {});
                    } else {
                        // Créer un élément audio invisible en arrière-plan
                        const audio = new Audio();
                        audio.srcObject = stream;
                        audio.autoplay = true;
                        audio.play().catch(() => {});
                    }
                }

                // Relancer la lecture côté serveur
                await this._socketEmitAsync('mediasoup-resume-consumer', {
                    liveId: this.liveId,
                    consumerId: consumer.id
                });

                this.onNewConsumer({ kind, role, stream });
            } catch (err) {
                console.error(`[Consume Error for ${producerId}]`, err);
            }
        }

        _setupSocketListeners() {
            // Nouveaux flux émis dans la salle
            this.socket.on('mediasoup-new-producer', async ({ producerId, kind, role }) => {
                await this._consumeProducer(producerId, kind, role);
            });

            // Flux fermé
            this.socket.on('mediasoup-producer-closed', ({ producerId }) => {
                const consumer = this.consumers.get(producerId);
                if (consumer) {
                    consumer.close();
                    this.consumers.delete(producerId);
                }
            });

            // Chat
            this.socket.on('chat-new-message', (msg) => {
                this.onChatMessage(msg);
            });

            // Participants
            this.socket.on('attendees-list-update', ({ attendees, count }) => {
                this.onAttendeesUpdate(attendees, count);
            });

            // Autorisation micro accordée à l'élève
            this.socket.on('mic-permission-granted', async () => {
                this.onMicGranted();
                // Si l'élève souhaite parler, il démarre son micro
                if (this.role === 'student') {
                    await this._startStudentVoice();
                }
            });

            this.socket.on('mic-permission-revoked', () => {
                this.onMicRevoked();
                this._stopStudentVoice();
            });

            this.socket.on('all-mics-muted', () => {
                this.onMicRevoked();
                this._stopStudentVoice();
            });
        }

        async _startStudentVoice() {
            try {
                if (!this.sendTransport) {
                    await this._createSendTransport();
                }
                const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const track = micStream.getAudioTracks()[0];
                const producer = await this.sendTransport.produce({ track });
                this.producers.set('student-audio', producer);
            } catch (e) {
                console.error('Erreur activation micro élève:', e);
            }
        }

        _stopStudentVoice() {
            const p = this.producers.get('student-audio');
            if (p) {
                p.close();
                this.producers.delete('student-audio');
            }
        }

        // ── Méthodes publiques de Chat & Modération ──

        sendChatMessage(text) {
            if (!this.socket || !text) return;
            this.socket.emit('chat-send-message', { text });
        }

        toggleHandRaise(raised) {
            if (!this.socket) return;
            this.socket.emit('student-hand-raise', { raised });
        }

        grantStudentMic(targetSocketId) {
            if (!this.socket || this.role !== 'teacher') return;
            this.socket.emit('teacher-grant-mic', { targetSocketId });
        }

        revokeStudentMic(targetSocketId) {
            if (!this.socket || this.role !== 'teacher') return;
            this.socket.emit('teacher-revoke-mic', { targetSocketId });
        }

        // ── Helper async ──
        _socketEmitAsync(event, data) {
            return new Promise((resolve) => {
                this.socket.emit(event, data, (response) => {
                    resolve(response || {});
                });
            });
        }
    }

    window.LiveClient = LiveClient;
})(window);
