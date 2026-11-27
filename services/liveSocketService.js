/**
 * services/liveSocketService.js
 * 
 * Gestionnaire Socket.io pour la plateforme Maths-Boulakroune :
 * - Signalisation Mediasoup WebRTC ultra-rapide (< 100 ms)
 * - Synchronisation vectorielle du Tableau Blanc Fabric.js
 * - Chat en direct et gestion de présence des élèves
 * - Modération de la parole (levée de main, autorisation micro élève)
 */

const { Server } = require('socket.io');
const mediasoupService = require('./mediasoupService');
const logger = require('./logger');

let io = null;

// État mémoire des salles de cours : liveId => { state, attendees: Map, chatHistory: Array }
const liveRooms = new Map();

function getOrCreateRoomState(liveId) {
    const id = String(liveId || 'default');
    if (!liveRooms.has(id)) {
        liveRooms.set(id, {
            id,
            whiteboardState: null,
            slideIndex: 1,
            totalSlides: 1,
            attendees: new Map(), // socketId => { senderId, name, role, handRaised, micAllowed }
            chatHistory: []
        });
    }
    return liveRooms.get(id);
}

function initSocketService(httpServer) {
    if (io) return io;

    io = new Server(httpServer, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        },
        transports: ['websocket', 'polling'],
        maxHttpBufferSize: 2e6 // 2MB pour supporter les snapshots de tableau blanc si besoin
    });

    io.on('connection', (socket) => {
        let currentLiveId = null;
        let participantInfo = {
            socketId: socket.id,
            senderId: '',
            name: 'مشارك',
            role: 'student',
            handRaised: false,
            micAllowed: false
        };

        // ── 1. Adhésion à la salle de cours ──
        socket.on('join-live', async ({ liveId, senderId, name, role }, callback) => {
            currentLiveId = String(liveId || 'default');
            socket.join(currentLiveId);

            participantInfo = {
                socketId: socket.id,
                senderId: senderId || `user_${socket.id.substring(0, 6)}`,
                name: name || (role === 'teacher' ? 'الأستاذ بولقرون' : 'تلميذ'),
                role: role === 'teacher' ? 'teacher' : 'student',
                handRaised: false,
                micAllowed: role === 'teacher' // L'enseignant a le micro par défaut
            };

            const roomState = getOrCreateRoomState(currentLiveId);
            roomState.attendees.set(socket.id, participantInfo);

            logger.info(`[Socket.io] ${participantInfo.name} (${participantInfo.role}) a rejoint le live ${currentLiveId}`);

            // Émettre la mise à jour des participants à tout le monde
            broadcastAttendees(currentLiveId);

            if (typeof callback === 'function') {
                callback({
                    success: true,
                    slideIndex: roomState.slideIndex,
                    totalSlides: roomState.totalSlides,
                    chatHistory: roomState.chatHistory.slice(-50),
                    attendeesCount: roomState.attendees.size
                });
            }
        });

        // ── 2. Signalisation Mediasoup WebRTC ──

        socket.on('mediasoup-get-rtp-capabilities', async ({ liveId }, callback) => {
            try {
                const lid = liveId || currentLiveId;
                const rtpCapabilities = await mediasoupService.getRtpCapabilities(lid);
                callback({ success: true, rtpCapabilities });
            } catch (err) {
                logger.error('[Mediasoup Socket] get-rtp-capabilities error:', err);
                callback({ success: false, error: err.message });
            }
        });

        socket.on('mediasoup-create-transport', async ({ liveId, direction }, callback) => {
            try {
                const lid = liveId || currentLiveId;
                const transportParams = await mediasoupService.createWebRtcTransport(lid, socket.id, direction);
                callback({ success: true, transportParams });
            } catch (err) {
                logger.error('[Mediasoup Socket] create-transport error:', err);
                callback({ success: false, error: err.message });
            }
        });

        socket.on('mediasoup-connect-transport', async ({ liveId, transportId, dtlsParameters }, callback) => {
            try {
                const lid = liveId || currentLiveId;
                await mediasoupService.connectTransport(lid, transportId, dtlsParameters);
                callback({ success: true });
            } catch (err) {
                logger.error('[Mediasoup Socket] connect-transport error:', err);
                callback({ success: false, error: err.message });
            }
        });

        socket.on('mediasoup-produce', async ({ liveId, transportId, kind, rtpParameters, appData }, callback) => {
            try {
                const lid = liveId || currentLiveId;
                const effectiveAppData = {
                    ...(appData || {}),
                    role: participantInfo.role,
                    userName: participantInfo.name
                };

                const { id } = await mediasoupService.produce(lid, socket.id, transportId, kind, rtpParameters, effectiveAppData);

                // Notifier immédiatement tous les autres participants qu'un nouveau flux est disponible
                socket.to(lid).emit('mediasoup-new-producer', {
                    producerId: id,
                    kind,
                    role: participantInfo.role,
                    userName: participantInfo.name,
                    socketId: socket.id
                });

                callback({ success: true, id });
            } catch (err) {
                logger.error('[Mediasoup Socket] produce error:', err);
                callback({ success: false, error: err.message });
            }
        });

        socket.on('mediasoup-consume', async ({ liveId, transportId, producerId, rtpCapabilities }, callback) => {
            try {
                const lid = liveId || currentLiveId;
                const consumerParams = await mediasoupService.consume(lid, socket.id, transportId, producerId, rtpCapabilities);
                callback({ success: true, consumerParams });
            } catch (err) {
                logger.error('[Mediasoup Socket] consume error:', err);
                callback({ success: false, error: err.message });
            }
        });

        socket.on('mediasoup-resume-consumer', async ({ liveId, consumerId }, callback) => {
            try {
                const lid = liveId || currentLiveId;
                await mediasoupService.resumeConsumer(lid, consumerId);
                callback({ success: true });
            } catch (err) {
                logger.error('[Mediasoup Socket] resume-consumer error:', err);
                callback({ success: false, error: err.message });
            }
        });

        socket.on('mediasoup-get-producers', ({ liveId }, callback) => {
            const lid = liveId || currentLiveId;
            const producers = mediasoupService.getExistingProducers(lid, socket.id);
            callback({ success: true, producers });
        });

        // ── 3. Synchronisation Vectorielle du Tableau Blanc ──

        // Diffusion d'un tracé élémentaire (ligne, équation, cercle, texte)
        socket.on('wb-draw-delta', (deltaData) => {
            if (!currentLiveId) return;
            // Transmettre instantanément aux autres élèves sans latence
            socket.to(currentLiveId).emit('wb-draw-delta', deltaData);
        });

        // Pointeur laser de l'enseignant
        socket.on('wb-laser-pointer', (laserPos) => {
            if (!currentLiveId) return;
            socket.to(currentLiveId).emit('wb-laser-pointer', laserPos);
        });

        // Changement de diapositive / effacement complet
        socket.on('wb-page-sync', (pageData) => {
            if (!currentLiveId) return;
            const roomState = getOrCreateRoomState(currentLiveId);
            if (typeof pageData.slideIndex !== 'undefined') roomState.slideIndex = pageData.slideIndex;
            if (typeof pageData.totalSlides !== 'undefined') roomState.totalSlides = pageData.totalSlides;
            if (pageData.canvasJson) roomState.whiteboardState = pageData.canvasJson;

            socket.to(currentLiveId).emit('wb-page-sync', pageData);
        });

        // ── 4. Chat Textuel en Direct ──

        socket.on('chat-send-message', ({ text }) => {
            if (!currentLiveId || !text || !text.trim()) return;
            const roomState = getOrCreateRoomState(currentLiveId);

            const message = {
                id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                senderName: participantInfo.name,
                senderRole: participantInfo.role,
                senderId: participantInfo.senderId,
                text: text.trim().substring(0, 500),
                time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
            };

            roomState.chatHistory.push(message);
            if (roomState.chatHistory.length > 200) roomState.chatHistory.shift();

            io.to(currentLiveId).emit('chat-new-message', message);
        });

        // ── 5. Modération de la Parole (Main levée / Micro) ──

        socket.on('student-hand-raise', ({ raised }) => {
            if (!currentLiveId) return;
            participantInfo.handRaised = !!raised;
            const roomState = getOrCreateRoomState(currentLiveId);
            roomState.attendees.set(socket.id, participantInfo);

            io.to(currentLiveId).emit('hand-raise-update', {
                socketId: socket.id,
                senderId: participantInfo.senderId,
                name: participantInfo.name,
                handRaised: !!raised
            });
            broadcastAttendees(currentLiveId);
        });

        // L'enseignant accorde le micro à un élève
        socket.on('teacher-grant-mic', ({ targetSocketId }) => {
            if (!currentLiveId || participantInfo.role !== 'teacher') return;
            const roomState = getOrCreateRoomState(currentLiveId);
            const target = roomState.attendees.get(targetSocketId);
            if (target) {
                target.micAllowed = true;
                target.handRaised = false;
                io.to(targetSocketId).emit('mic-permission-granted');
                io.to(currentLiveId).emit('participant-mic-changed', {
                    socketId: targetSocketId,
                    name: target.name,
                    micAllowed: true
                });
                broadcastAttendees(currentLiveId);
            }
        });

        // L'enseignant coupe le micro d'un élève ou de tous
        socket.on('teacher-revoke-mic', ({ targetSocketId }) => {
            if (!currentLiveId || participantInfo.role !== 'teacher') return;
            const roomState = getOrCreateRoomState(currentLiveId);

            if (targetSocketId === 'all') {
                // Couper tous les élèves
                for (const [sId, att] of roomState.attendees.entries()) {
                    if (att.role !== 'teacher') {
                        att.micAllowed = false;
                        io.to(sId).emit('mic-permission-revoked');
                    }
                }
                io.to(currentLiveId).emit('all-mics-muted');
            } else {
                const target = roomState.attendees.get(targetSocketId);
                if (target) {
                    target.micAllowed = false;
                    io.to(targetSocketId).emit('mic-permission-revoked');
                }
            }
            broadcastAttendees(currentLiveId);
        });

        // ── 6. Déconnexion ──

        socket.on('disconnect', () => {
            if (currentLiveId) {
                const closedProducers = mediasoupService.removeParticipant(currentLiveId, socket.id);
                // Notifier les autres de la fermeture des flux de cet utilisateur
                for (const pId of closedProducers) {
                    socket.to(currentLiveId).emit('mediasoup-producer-closed', { producerId: pId });
                }

                const roomState = liveRooms.get(currentLiveId);
                if (roomState) {
                    roomState.attendees.delete(socket.id);
                    broadcastAttendees(currentLiveId);
                }
            }
        });
    });

    logger.info('[Socket.io] Service de live interactif attaché au serveur HTTP.');
    return io;
}

function broadcastAttendees(liveId) {
    if (!io) return;
    const roomState = liveRooms.get(String(liveId));
    if (!roomState) return;

    const list = Array.from(roomState.attendees.values()).map(a => ({
        socketId: a.socketId,
        senderId: a.senderId,
        name: a.name,
        role: a.role,
        handRaised: a.handRaised,
        micAllowed: a.micAllowed
    }));

    io.to(String(liveId)).emit('attendees-list-update', {
        attendees: list,
        count: list.length
    });
}

function getIo() {
    return io;
}

module.exports = {
    initSocketService,
    getIo
};
