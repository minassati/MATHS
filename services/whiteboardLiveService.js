/**
 * services/whiteboardLiveService.js
 * 
 * Service de diffusion temps réel ultra-léger (SSE - Server-Sent Events)
 * pour la synchronisation vectorielle directe du tableau blanc avec les élèves.
 * Consomme 99% moins de bande passante que le partage d'écran vidéo classique,
 * garantissant une netteté 4K Retina même avec une connexion 3G/4G faible.
 */

const fs = require('fs');
const path = require('path');

class WhiteboardLiveService {
    constructor() {
        // liveId -> { slideIndex, totalSlides, canvasJson, dataUrl, title, level, meetingUrl, voiceActive, allowStudentMic, delta, laser, updatedAt }
        this.activeLiveBoards = new Map();
        // liveId -> Set(res)
        this.sseClients = new Map();
        // liveId -> Map<string, { senderId, name, role, joinedAt, lastSeen, ip }>
        this.liveAttendees = new Map();
        // liveId -> Array<{ seq, timestamp, senderId, senderName, role, sampleRate, codec, audioData }>
        this.audioRingBuffers = new Map();
        this.audioSeq = 0;

        // ⚡ liveId -> Array<{ seq, delta, timestamp }> (Ring buffer de transmission vectorielle instantanée)
        this.deltaRingBuffers = new Map();
        this.deltaSeq = 0;

        this._audioFilesMtime = new Map();
        this._deltaFilesMtime = new Map();

        this.latestActiveLiveId = null;

        // 🔄 Pont Inter-Workers (Cross-Worker Bridge pour Phusion Passenger / cPanel Multi-Workers)
        this.workerInstanceId = process.pid + '_' + Math.random().toString(36).substring(2, 8);
        this.syncDir = path.join(__dirname, '..', 'scratch', 'live_sync');
        try {
            if (!fs.existsSync(this.syncDir)) {
                fs.mkdirSync(this.syncDir, { recursive: true });
            }
        } catch (_e) {
            // Directory creation fallback handled
        }
        this.workerSyncWatchers = new Map();

        // 📼 Enregistrement vectoriel instantané en direct : liveId -> { startTime, title, level, teacherName, events: [] }
        this.activeRecordings = new Map();
        this.replaysDir = path.join(__dirname, '..', 'public', 'uploads', 'whiteboard_replays');
        try {
            if (!fs.existsSync(this.replaysDir)) {
                fs.mkdirSync(this.replaysDir, { recursive: true });
            }
        } catch (e) {
            console.warn('[Whiteboard] Failed to create replays directory:', e.message);
        }
    }

    /**
     * Résoudre l'identifiant effectif :
     * - Si un identifiant explicite est demandé (ex: '22', 'live-xyz'), le préserver strictement.
     * - Si aucun identifiant ou 'default'/'room' est demandé, basculer vers la dernière séance active (< 30 min).
     */
    resolveLiveId(liveId) {
        const idKey = String(liveId || 'default').trim() || 'default';

        // 🔒 GARANTIE : Si un liveId explicite est fourni, NE JAMAIS le dévier vers une ancienne session !
        if (idKey !== 'default' && idKey !== 'room') {
            return idKey;
        }

        const now = Date.now();
        // Pour les requêtes sans id ou 'default', se rabattre sur la dernière séance active si elle existe (< 30 min)
        if (this.latestActiveLiveId && this.activeLiveBoards.has(this.latestActiveLiveId)) {
            const latestBoard = this.activeLiveBoards.get(this.latestActiveLiveId);
            if (latestBoard && (now - (latestBoard.updatedAt || 0) < 30 * 60 * 1000)) {
                return this.latestActiveLiveId;
            }
        }

        return idKey;
    }

    /**
     * Nettoyer l'identifiant pour éliminer tout risque de Path Traversal sur le système de fichiers
     */
    getSafeKey(key) {
        return String(key || 'default').trim().replace(/[^a-zA-Z0-9_-]/g, '_') || 'default';
    }

    /**
     * Enregistrer ou mettre à jour la présence d'un participant
     */
    registerAttendee(liveId, attendee) {
        const resolvedId = this.resolveLiveId(liveId);
        if (!attendee || !attendee.senderId) return;
        if (!this.liveAttendees.has(resolvedId)) {
            this.liveAttendees.set(resolvedId, new Map());
        }
        const map = this.liveAttendees.get(resolvedId);
        const existing = map.get(attendee.senderId);
        const newName = attendee.name || (existing && existing.name) || 'تلميذ';
        const newRole = attendee.role || (existing && existing.role) || 'student';
        const newHandRaised = typeof attendee.handRaised === 'boolean' ? attendee.handRaised : (existing ? !!existing.handRaised : false);
        const newMicAllowed = typeof attendee.micAllowed === 'boolean' ? attendee.micAllowed : (existing ? !!existing.micAllowed : true);

        const hasChanged = !existing ||
            existing.name !== newName ||
            existing.role !== newRole ||
            existing.handRaised !== newHandRaised ||
            existing.micAllowed !== newMicAllowed;

        map.set(attendee.senderId, {
            senderId: attendee.senderId,
            name: newName,
            role: newRole,
            handRaised: newHandRaised,
            micAllowed: newMicAllowed,
            joinedAt: (existing && existing.joinedAt) ? existing.joinedAt : Date.now(),
            lastSeen: Date.now()
        });

        // ⚡ N'envoyer la liste via SSE que si un participant rejoint ou modifie son état (anti-saturation réseau)
        if (hasChanged) {
            this.broadcastAttendeesList(resolvedId);
        }
    }

    /**
     * Basculer l'état "Lever la main" (Hand Raise) pour un élève
     */
    setAttendeeHandRaise(liveId, senderId, handRaised) {
        const resolvedId = this.resolveLiveId(liveId);
        const map = this.liveAttendees.get(resolvedId);
        if (map && map.has(senderId)) {
            const att = map.get(senderId);
            att.handRaised = !!handRaised;
            att.lastSeen = Date.now();
            this.broadcastAttendeesList(resolvedId);
            return true;
        }
        return false;
    }

    /**
     * Autoriser ou couper le micro d'un élève individuel
     */
    setAttendeeMicPermission(liveId, senderId, micAllowed) {
        const resolvedId = this.resolveLiveId(liveId);
        const map = this.liveAttendees.get(resolvedId);
        if (map && map.has(senderId)) {
            const att = map.get(senderId);
            att.micAllowed = !!micAllowed;
            att.lastSeen = Date.now();
            this.broadcastAttendeesList(resolvedId);
            return true;
        }
        return false;
    }

    /**
     * Supprimer un participant quand il quitte
     */
    removeAttendee(liveId, senderId) {
        const resolvedId = this.resolveLiveId(liveId);
        if (!senderId || !this.liveAttendees.has(resolvedId)) return;
        const map = this.liveAttendees.get(resolvedId);
        map.delete(senderId);
        this.broadcastAttendeesList(resolvedId);
    }

    /**
     * Obtenir la liste des participants actuellement connectés (élagage des inactifs > 45s)
     */
    getAttendees(liveId) {
        const resolvedId = this.resolveLiveId(liveId);
        const map = this.liveAttendees.get(resolvedId);
        if (!map) return [];
        const now = Date.now();
        const activeList = [];
        for (const [sId, att] of map.entries()) {
            if (now - att.lastSeen > 45000) {
                map.delete(sId);
            } else {
                activeList.push(att);
            }
        }
        return activeList;
    }

    /**
     * Diffuser la liste des participants à tous les clients du live
     */
    broadcastAttendeesList(liveId) {
        const resolvedId = this.resolveLiveId(liveId);
        const attendees = this.getAttendees(resolvedId);
        const msg = `data: ${JSON.stringify({ type: 'attendees', attendees, count: attendees.length })}\n\n`;

        const targetSets = [this.sseClients.get(resolvedId)];
        if (resolvedId !== 'default') targetSets.push(this.sseClients.get('default'));

        for (const set of targetSets) {
            if (!set || set.size === 0) continue;
            for (const client of set) {
                try {
                    client.write(msg);
                    if (typeof client.flush === 'function') client.flush();
                } catch (e) {
                    set.delete(client);
                }
            }
        }
    }

    /**
     * Enregistrer un nouvel élève ou enseignant au flux en direct (SSE)
     */
    async subscribe(liveId, req, res) {
        const rawId = String(liveId || 'default').trim() || 'default';
        const resolvedId = this.resolveLiveId(rawId);
        const senderId = String(req.query.senderId || '').trim();
        const senderName = String(req.query.senderName || req.session?.userName || req.session?.name || '').trim();
        const role = String(req.query.role || (req.session?.teacherId || req.session?.role === 'admin' ? 'teacher' : 'student')).trim();

        if (req.socket) {
            req.socket.setTimeout(0);
            req.socket.setNoDelay(true);
            req.socket.setKeepAlive(true, 10000);
        }

        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no'); // LiteSpeed / Nginx support
        res.setHeader('X-LiteSpeed-Buffer', 'off'); // LiteSpeed Web Server explicit disable
        res.setHeader('X-LiteSpeed-Cache-Control', 'no-cache');
        if (typeof res.flushHeaders === 'function') {
            res.flushHeaders();
        }

        // ⚡ Envoyer immédiatement un padding de 8KB de commentaires pour percer tout buffer intermédiaire de proxy (LiteSpeed / Passenger / Cloudflare)
        res.write(': ' + ' '.repeat(8192) + '\n\n');
        if (typeof res.flush === 'function') res.flush();

        // Envoyer l'état actuel résolu dès la connexion (résolution asynchrone sécurisée)
        const currentState = (await this.getState(resolvedId)) || (await this.getState(rawId));
        if (currentState) {
            res.write(`data: ${JSON.stringify({ type: 'init', state: currentState })}\n\n`);
        } else {
            res.write(`data: ${JSON.stringify({ type: 'waiting', message: 'في انتظار بدء الأستاذ للشرح على السبورة...' })}\n\n`);
        }
        if (typeof res.flush === 'function') res.flush();

        // Ajouter le client à la liste d'écoute sous rawId ET resolvedId pour garantir la réception
        const subscriptionKeys = new Set([rawId, resolvedId]);
        for (const k of subscriptionKeys) {
            if (!this.sseClients.has(k)) {
                this.sseClients.set(k, new Set());
            }
            this.sseClients.get(k).add(res);
        }

        // Si des infos de participant sont transmises, enregistrer
        if (senderId) {
            this.registerAttendee(resolvedId, {
                senderId,
                name: senderName || 'تلميذ',
                role
            });
        }

        // Envoyer la liste actuelle des participants au client venant de se connecter
        const currentAttendees = this.getAttendees(resolvedId);
        res.write(`data: ${JSON.stringify({ type: 'attendees', attendees: currentAttendees, count: currentAttendees.length })}\n\n`);
        if (typeof res.flush === 'function') res.flush();

        // Heartbeat périodique toutes les 15 secondes pour maintenir la connexion active (horodatage dynamique anti-timeout LiteSpeed)
        const heartbeat = setInterval(() => {
            try {
                res.write(`: ping ${Date.now()}\n\n`);
                if (typeof res.flush === 'function') res.flush();
                if (senderId) {
                    this.registerAttendee(resolvedId, { senderId, name: senderName, role });
                }
            } catch (e) {
                clearInterval(heartbeat);
            }
        }, 15000);

        // Nettoyage à la déconnexion
        req.on('close', () => {
            clearInterval(heartbeat);
            for (const k of subscriptionKeys) {
                const clientsSet = this.sseClients.get(k);
                if (clientsSet) {
                    clientsSet.delete(res);
                    if (clientsSet.size === 0) {
                        this.sseClients.delete(k);
                    }
                }
            }
            if (senderId) {
                this.removeAttendee(resolvedId, senderId);
            }
        });

        // 🔄 Assurer l'écoute des événements inter-workers pour ce live
        this.ensureCrossWorkerWatcher(resolvedId);
        if (rawId !== resolvedId) this.ensureCrossWorkerWatcher(rawId);
    }

    /**
     * Activer l'écoute des événements inter-workers pour une séance donnée
     */
    ensureCrossWorkerWatcher(liveId) {
        const idKey = String(liveId || 'default').trim() || 'default';
        if (this.workerSyncWatchers.has(idKey)) return;

        const safeKey = this.getSafeKey(idKey);
        const busFile = path.join(this.syncDir, `bus_${safeKey}.json`);
        try {
            if (!fs.existsSync(busFile)) {
                fs.writeFileSync(busFile, JSON.stringify({ originWorker: this.workerInstanceId, t: Date.now() }), 'utf8');
            }
            let readTimer = null;
            const watcher = fs.watch(busFile, (evt) => {
                if (evt === 'change') {
                    if (readTimer) clearTimeout(readTimer);
                    readTimer = setTimeout(async () => {
                        try {
                            if (!fs.existsSync(busFile)) return;
                            const content = await fs.promises.readFile(busFile, 'utf8');
                            if (!content || !content.trim()) return;
                            const busMsg = JSON.parse(content);
                            if (busMsg && busMsg.originWorker !== this.workerInstanceId && busMsg.liveId === idKey) {
                                if (busMsg.payload) {
                                    this.broadcastUpdate(busMsg.liveId, busMsg.payload, true);
                                } else if (busMsg.audioPacket) {
                                    this.broadcastAudioPacket(busMsg.liveId, busMsg.audioPacket, true);
                                }
                            }
                        } catch (_err) {
                            // Ignore corrupted bus message
                        }
                    }, 5);
                }
            });
            this.workerSyncWatchers.set(idKey, watcher);
        } catch (_e) {
            // File watcher creation fallback
        }
    }

    /**
     * Publier un événement vers les autres workers cPanel / Passenger
     */
    publishCrossWorkerSync(liveId, payload, mergedData, dRing) {
        this.ensureCrossWorkerWatcher(liveId);
        const safeKey = this.getSafeKey(liveId);
        try {
            const stateFile = path.join(this.syncDir, `state_${safeKey}.json`);
            fs.promises.writeFile(stateFile, JSON.stringify(mergedData), 'utf8').catch(() => {});

            if (dRing) {
                const deltasFile = path.join(this.syncDir, `deltas_${safeKey}.json`);
                fs.promises.writeFile(deltasFile, JSON.stringify(dRing), 'utf8').catch(() => {});
            }

            const busFile = path.join(this.syncDir, `bus_${safeKey}.json`);
            const busMsg = {
                originWorker: this.workerInstanceId,
                liveId,
                payload,
                t: Date.now()
            };
            fs.promises.writeFile(busFile, JSON.stringify(busMsg), 'utf8').catch(() => {});
        } catch (_e) {
            // Best effort worker broadcast
        }
    }

    /**
     * Publier un paquet audio vers les autres workers cPanel / Passenger
     */
    publishCrossWorkerAudio(liveId, audioMsg, ring) {
        this.ensureCrossWorkerWatcher(liveId);
        const safeKey = this.getSafeKey(liveId);
        try {
            const audioFile = path.join(this.syncDir, `audio_${safeKey}.json`);
            fs.promises.writeFile(audioFile, JSON.stringify(ring), 'utf8').catch(() => {});

            const busFile = path.join(this.syncDir, `bus_${safeKey}.json`);
            const busMsg = {
                originWorker: this.workerInstanceId,
                liveId,
                audioPacket: audioMsg,
                t: Date.now()
            };
            fs.promises.writeFile(busFile, JSON.stringify(busMsg), 'utf8').catch(() => {});
        } catch (_e) {
            // Best effort audio broadcast
        }
    }

    /**
     * Diffuser les modifications de la séance envoyées par l'enseignant (fusionne avec l'état existant)
     */
    broadcastUpdate(liveId, payload, fromCrossWorker = false) {
        const idKey = String(liveId || 'default').trim() || 'default';
        const prevState = this.activeLiveBoards.get(idKey) || {};

        const mergedData = { ...prevState };
        Object.keys(payload || {}).forEach((k) => {
            if (typeof payload[k] !== 'undefined') {
                mergedData[k] = payload[k];
            }
        });
        mergedData.liveId = idKey;
        mergedData.updatedAt = Date.now();

        // 📼 Si un enregistrement vectoriel est en cours pour ce live, consigner l'événement
        this.recordEventIfActive(idKey, {
            type: payload.delta ? 'delta' : (payload.laser ? 'laser' : 'canvas_state'),
            timestamp: Date.now(),
            data: payload
        });

        // Mémoriser l'état fusionné en cache mémoire
        this.activeLiveBoards.set(idKey, mergedData);
        this.latestActiveLiveId = idKey;

        // ⚡ Stocker le delta vectoriel dans le ring-buffer pour distribution instantanée (fallback polling & résilience)
        let currentDeltaSeq = 0;
        if (payload.delta) {
            currentDeltaSeq = ++this.deltaSeq;
            if (!this.deltaRingBuffers.has(idKey)) {
                this.deltaRingBuffers.set(idKey, []);
            }
            const dRing = this.deltaRingBuffers.get(idKey);
            dRing.push({
                seq: currentDeltaSeq,
                delta: payload.delta,
                timestamp: Date.now()
            });
            while (dRing.length > 60 || (dRing.length > 0 && Date.now() - dRing[0].timestamp > 60000)) {
                dRing.shift();
            }
        }

        // Préparer le message SSE (si c'est un delta vectoriel rapide ou un déplacement laser, envoyer message ciblé ultra-léger)
        let sseType = 'update';
        let ssePayload = mergedData;
        if (payload.delta) {
            sseType = 'delta';
            ssePayload = { liveId: idKey, delta: payload.delta, seq: currentDeltaSeq, updatedAt: mergedData.updatedAt };
        } else if (payload.laser) {
            sseType = 'laser';
            ssePayload = { liveId: idKey, laser: payload.laser, updatedAt: mergedData.updatedAt };
        }

        const message = `data: ${JSON.stringify({ type: sseType, payload: ssePayload })}\n\n`;

        // Diffuser à tous les clients abonnés (chambre exacte, 'default', latestActiveLiveId, et toute chambre qui résout vers idKey)
        const targetSets = new Set();
        if (this.sseClients.get(idKey)) targetSets.add(this.sseClients.get(idKey));
        if (idKey !== 'default' && this.sseClients.get('default')) targetSets.add(this.sseClients.get('default'));
        if (this.latestActiveLiveId && this.sseClients.get(this.latestActiveLiveId)) targetSets.add(this.sseClients.get(this.latestActiveLiveId));

        for (const [otherId, clientSet] of this.sseClients.entries()) {
            if (otherId !== idKey && (this.resolveLiveId(otherId) === idKey || otherId === 'default')) {
                targetSets.add(clientSet);
            }
        }

        for (const set of targetSets) {
            if (!set || set.size === 0) continue;
            for (const client of set) {
                try {
                    client.write(message);
                    if (typeof client.flush === 'function') client.flush();
                } catch (err) {
                    set.delete(client);
                }
            }
        }

        // ⚡ Pont temps réel vers Socket.io pour synchronisation instantanée
        try {
            const { getIo } = require('./liveSocketService');
            const io = getIo();
            if (io) {
                if (payload.delta) {
                    io.to(idKey).emit('wb-draw-delta', payload.delta);
                } else if (payload.laser) {
                    io.to(idKey).emit('wb-laser-pointer', payload.laser);
                }
            }
        } catch (_socketErr) {}

        // 🔄 Si cet événement provient de ce worker, le diffuser aux autres workers cPanel
        if (!fromCrossWorker) {
            this.publishCrossWorkerSync(idKey, payload, mergedData, payload.delta ? this.deltaRingBuffers.get(idKey) : null);
        }

        return {
            success: true,
            listenersCount: this.getListenersCount(idKey)
        };
    }

    /**
     * Diffuser un paquet audio en direct (Enseignant -> Élèves ou Élève -> Enseignant/Classe)
     */
    broadcastAudioPacket(liveId, packet, fromCrossWorker = false) {
        const idKey = String(liveId || 'default').trim() || 'default';
        const resolvedId = this.resolveLiveId(idKey);

        // Si c'est un élève qui parle, vérifier si l'enseignant autorise le micro des élèves (général ou individuel)
        const boardState = this.activeLiveBoards.get(resolvedId) || this.activeLiveBoards.get(idKey) || {};
        if (packet.role === 'student') {
            if (boardState.allowStudentMic === false) {
                return { success: false, error: 'student_mic_muted_by_teacher' };
            }
            const map = this.liveAttendees.get(resolvedId);
            if (map && packet.senderId && map.has(packet.senderId)) {
                const att = map.get(packet.senderId);
                if (att && att.micAllowed === false) {
                    return { success: false, error: 'student_mic_muted_by_teacher' };
                }
            }
        }

        const seq = (fromCrossWorker && packet.seq) ? packet.seq : ++this.audioSeq;
        const now = Date.now();
        const audioMsg = {
            seq,
            timestamp: packet.timestamp || now,
            liveId: resolvedId,
            senderId: String(packet.senderId || 'anon'),
            senderName: String(packet.senderName || (packet.role === 'teacher' ? 'الأستاذ' : 'تلميذ')).slice(0, 60),
            role: packet.role === 'teacher' ? 'teacher' : 'student',
            sampleRate: Number(packet.sampleRate) || 12000,
            codec: packet.codec || 'ulaw',
            audioData: packet.audioData
        };

        // Si le professeur envoie de l'audio, marquer automatiquement voiceActive = true
        if (audioMsg.role === 'teacher') {
            boardState.voiceActive = true;
            boardState.lastTeacherAudioAt = now;
            if (typeof boardState.allowStudentMic === 'undefined') {
                boardState.allowStudentMic = true;
            }
            this.activeLiveBoards.set(resolvedId, boardState);
            this.latestActiveLiveId = resolvedId;
        }

        // Stocker dans le ring-buffer (max 40 paquets ~ 10s, nettoyage auto des paquets > 15s)
        if (!this.audioRingBuffers.has(resolvedId)) {
            this.audioRingBuffers.set(resolvedId, []);
        }
        const ring = this.audioRingBuffers.get(resolvedId);
        ring.push(audioMsg);
        while (ring.length > 40 || (ring.length > 0 && now - ring[0].timestamp > 15000)) {
            ring.shift();
        }

        // Synchroniser immédiatement avec les autres workers cPanel s'il s'agit d'un paquet local
        if (!fromCrossWorker) {
            this.publishCrossWorkerAudio(resolvedId, audioMsg, ring);
        }

        // Diffusion temps réel immédiate via SSE à tous les destinataires cibles
        const ssePayload = `data: ${JSON.stringify({ type: 'audio', packet: audioMsg })}\n\n`;
        const targetSets = new Set();
        if (this.sseClients.get(resolvedId)) targetSets.add(this.sseClients.get(resolvedId));
        if (this.sseClients.get(idKey)) targetSets.add(this.sseClients.get(idKey));
        if (resolvedId !== 'default' && this.sseClients.get('default')) targetSets.add(this.sseClients.get('default'));

        for (const [otherId, clientSet] of this.sseClients.entries()) {
            if (otherId !== resolvedId && otherId !== idKey && (this.resolveLiveId(otherId) === resolvedId || this.resolveLiveId(otherId) === idKey)) {
                targetSets.add(clientSet);
            }
        }

        for (const set of targetSets) {
            if (!set || set.size === 0) continue;
            for (const client of set) {
                try {
                    client.write(ssePayload);
                    if (typeof client.flush === 'function') client.flush();
                } catch (err) {
                    set.delete(client);
                }
            }
        }

        return {
            success: true,
            seq,
            listenersCount: this.getListenersCount(resolvedId)
        };
    }

    /**
     * Récupérer les deltas vectoriels récents depuis un numéro de séquence (fallback polling ultra-rapide)
     */
    getDeltasSince(liveId, sinceSeq = 0) {
        const resolvedId = this.resolveLiveId(liveId);
        const safeKey = this.getSafeKey(resolvedId);
        const minSeq = Number(sinceSeq) || 0;

        // 🔄 Synchroniser avec le fichier deltas disque pour le support multi-workers (mise en cache mtime)
        try {
            const deltasFile = path.join(this.syncDir, `deltas_${safeKey}.json`);
            if (fs.existsSync(deltasFile)) {
                const stat = fs.statSync(deltasFile);
                if (!this._deltaFilesMtime) this._deltaFilesMtime = new Map();
                const lastMtime = this._deltaFilesMtime.get(safeKey) || 0;
                if (stat.mtimeMs > lastMtime) {
                    this._deltaFilesMtime.set(safeKey, stat.mtimeMs);
                    const diskRing = JSON.parse(fs.readFileSync(deltasFile, 'utf8'));
                    if (Array.isArray(diskRing) && diskRing.length > 0) {
                        const localRing = this.deltaRingBuffers.get(resolvedId) || [];
                        const maxLocal = localRing.length > 0 ? localRing[localRing.length - 1].seq : 0;
                        const maxDisk = diskRing[diskRing.length - 1].seq;
                        if (maxDisk > maxLocal || localRing.length === 0) {
                            this.deltaRingBuffers.set(resolvedId, diskRing);
                        }
                    }
                }
            }
        } catch (_e) {
            // Delta read fallback
        }

        const ring = this.deltaRingBuffers.get(resolvedId) || [];
        if (ring.length > 0) {
            if (minSeq <= 0) return ring.slice(-25);
            return ring.filter(d => d.seq > minSeq);
        }
        return [];
    }

    /**
     * Réinitialiser le cache mémoire d'un tableau pour éviter tout fantôme d'ancienne séance
     */
    clearLiveBoard(liveId) {
        const idKey = String(liveId || 'default').trim() || 'default';
        this.activeLiveBoards.delete(idKey);
        this.deltaRingBuffers.delete(idKey);
        this.audioRingBuffers.delete(idKey);
        if (this.latestActiveLiveId === idKey) {
            this.latestActiveLiveId = null;
        }
        try {
            const stateFile = path.join(this.syncDir, `state_${idKey}.json`);
            const deltasFile = path.join(this.syncDir, `deltas_${idKey}.json`);
            const audioFile = path.join(this.syncDir, `audio_${idKey}.json`);
            const busFile = path.join(this.syncDir, `bus_${idKey}.json`);
            if (fs.existsSync(stateFile)) fs.unlinkSync(stateFile);
            if (fs.existsSync(deltasFile)) fs.unlinkSync(deltasFile);
            if (fs.existsSync(audioFile)) fs.unlinkSync(audioFile);
            if (fs.existsSync(busFile)) fs.unlinkSync(busFile);
        } catch (_e) {
            // File unlinking fallback
        }
        this._audioFilesMtime.delete(idKey);
        this._deltaFilesMtime.delete(idKey);
        const watcher = this.workerSyncWatchers.get(idKey);
        if (watcher) {
            try { 
                watcher.close(); 
            } catch (_e) {
                // Watcher already closed
            }
            this.workerSyncWatchers.delete(idKey);
        }
        const msg = `data: ${JSON.stringify({ type: 'delta', payload: { delta: { action: 'clear' }, updatedAt: Date.now() } })}\n\n`;
        const clients = this.sseClients.get(idKey);
        if (clients) {
            for (const c of clients) {
                try { c.write(msg); } catch (e) { clients.delete(c); }
            }
        }
    }

    /**
     * Récupérer les paquets audio récents (Fallback Polling HTTP ultra-rapide et résilient multi-workers)
     */
    getAudioPacketsSince(liveId, sinceSeq = 0, excludeSenderId = '') {
        const resolvedId = this.resolveLiveId(liveId);
        const safeKey = this.getSafeKey(resolvedId);
        const minSeq = Number(sinceSeq) || 0;

        // 🔄 Synchroniser avec le fichier audio disque pour le support multi-workers (mise en cache mtime)
        try {
            const audioFile = path.join(this.syncDir, `audio_${safeKey}.json`);
            if (fs.existsSync(audioFile)) {
                const stat = fs.statSync(audioFile);
                if (!this._audioFilesMtime) this._audioFilesMtime = new Map();
                const lastMtime = this._audioFilesMtime.get(safeKey) || 0;
                if (stat.mtimeMs > lastMtime) {
                    this._audioFilesMtime.set(safeKey, stat.mtimeMs);
                    const diskRing = JSON.parse(fs.readFileSync(audioFile, 'utf8'));
                    if (Array.isArray(diskRing) && diskRing.length > 0) {
                        const localRing = this.audioRingBuffers.get(resolvedId) || [];
                        const maxLocal = localRing.length > 0 ? localRing[localRing.length - 1].seq : 0;
                        const maxDisk = diskRing[diskRing.length - 1].seq;
                        if (maxDisk > maxLocal || localRing.length === 0) {
                            this.audioRingBuffers.set(resolvedId, diskRing);
                        }
                    }
                }
            }
        } catch (_e) {
            // Audio packet read fallback
        }

        const ring = this.audioRingBuffers.get(resolvedId) || [];
        const now = Date.now();

        // Si minSeq === 0 (nouveau client), ne renvoyer que les paquets des 2 dernières secondes
        return ring.filter(p => {
            if (excludeSenderId && p.senderId === excludeSenderId) return false;
            if (now - p.timestamp > 8000) return false;
            if (minSeq > 0) return p.seq > minSeq;
            return (now - p.timestamp) <= 1500;
        });
    }

    /**
     * Récupérer l'état actuel de la séance (fallback REST et inter-workers)
     */
    async getState(liveId) {
        const resolvedId = this.resolveLiveId(liveId);
        const safeKey = this.getSafeKey(resolvedId);

        // ⚡ PERF-FIX: Priorité absolue au cache mémoire (évite toute I/O disque inutile)
        // On ne lit le fichier disque QUE si le cache mémoire est absent ou plus vieux que le fichier
        const cached = this.activeLiveBoards.get(resolvedId);

        // 🔄 Synchroniser avec l'état disque si plus récent (support multi-workers)
        try {
            const stateFile = path.join(this.syncDir, `state_${safeKey}.json`);
            if (fs.existsSync(stateFile)) {
                const stat = fs.statSync(stateFile); // statSync est léger (metadata seulement)
                if (!cached || !cached.updatedAt || stat.mtimeMs > (cached._fileMtime || 0)) {
                    // ⚡ Lecture asynchrone non-bloquante (remplace l'ancien readFileSync)
                    const content = await fs.promises.readFile(stateFile, 'utf8');
                    const data = JSON.parse(content);
                    if (data) {
                        data._fileMtime = stat.mtimeMs;
                        this.activeLiveBoards.set(resolvedId, data);
                        return data;
                    }
                }
            }
        } catch (_e) {
            // State read fallback
        }

        if (this.activeLiveBoards.has(resolvedId)) {
            return this.activeLiveBoards.get(resolvedId);
        }
        return null;
    }

    /**
     * Nombre d'élèves actuellement connectés à la séance
     */
    getListenersCount(liveId) {
        const resolvedId = this.resolveLiveId(liveId);
        const set = this.sseClients.get(resolvedId);
        const defSet = (resolvedId !== 'default') ? this.sseClients.get('default') : null;
        return (set ? set.size : 0) + (defSet ? defSet.size : 0);
    }
    /**
     * Consigner un événement si un enregistrement vectoriel est actif
     */
    recordEventIfActive(liveId, event) {
        const resolvedId = this.resolveLiveId(liveId);
        const rec = this.activeRecordings.get(resolvedId) || this.activeRecordings.get(liveId);
        if (rec) {
            const relTime = Math.max(0, (event.timestamp || Date.now()) - rec.startTime);
            rec.events.push({
                t: relTime,
                type: event.type,
                data: event.data
            });
        }
    }

    /**
     * Démarrer l'enregistrement vectoriel d'une séance
     */
    startVectorRecording(liveId, meta = {}) {
        const idKey = String(liveId || 'default').trim() || 'default';
        const currentState = this.activeLiveBoards.get(idKey) || {};
        const startTime = Date.now();

        const recording = {
            liveId: idKey,
            title: meta.title || currentState.title || 'حصة فيزياء مباشرة',
            level: meta.level || currentState.level || '3AS',
            teacherName: meta.teacherName || 'الأستاذ',
            startTime: startTime,
            events: [
                {
                    t: 0,
                    type: 'init',
                    data: {
                        slideIndex: currentState.slideIndex || 1,
                        totalSlides: currentState.totalSlides || 1,
                        canvasJson: currentState.canvasJson || null,
                        title: meta.title || currentState.title || 'حصة فيزياء'
                    }
                }
            ]
        };

        this.activeRecordings.set(idKey, recording);
        return { success: true, startedAt: startTime, recording: true };
    }

    /**
     * Arrêter l'enregistrement vectoriel et sauvegarder le fichier JSON ultra-léger
     */
    async stopVectorRecording(liveId, db) {
        const idKey = String(liveId || 'default').trim() || 'default';
        const rec = this.activeRecordings.get(idKey);
        if (!rec) {
            return { success: false, error: 'no_active_recording' };
        }

        this.activeRecordings.delete(idKey);
        const durationSec = Math.max(1, Math.round((Date.now() - rec.startTime) / 1000));
        const safeKey = this.getSafeKey(idKey);
        const filename = `replay_${safeKey}_${Date.now()}.json`;
        const filePath = path.join(this.replaysDir, filename);

        const replayData = {
            version: '2.0-vector',
            liveId: idKey,
            title: rec.title,
            level: rec.level,
            teacherName: rec.teacherName,
            recordedAt: new Date(rec.startTime).toISOString(),
            durationSeconds: durationSec,
            totalEvents: rec.events.length,
            events: rec.events
        };

        try {
            await fs.promises.writeFile(filePath, JSON.stringify(replayData), 'utf8');
            const stats = await fs.promises.stat(filePath);

            // Enregistrer dans la base de données si DB fournie
            let insertId = null;
            if (db) {
                try {
                    const res = await db.runAsync(
                        `INSERT INTO whiteboard_replays (live_id, title, level, teacher_name, duration_seconds, total_events, events_file_path, created_at)
                         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
                        [idKey, rec.title, rec.level, rec.teacherName, durationSec, rec.events.length, `/uploads/whiteboard_replays/${filename}`]
                    );
                    insertId = res ? (res.insertId || res.lastID) : null;
                } catch (dbErr) {
                    console.warn('[Whiteboard] Failed to save replay to DB:', dbErr.message);
                }
            }

            return {
                success: true,
                replayId: insertId,
                filename,
                sizeBytes: stats.size,
                sizeKb: (stats.size / 1024).toFixed(1),
                durationSeconds: durationSec,
                totalEvents: rec.events.length,
                downloadUrl: `/uploads/whiteboard_replays/${filename}`
            };
        } catch (err) {
            console.error('[Whiteboard] Error saving replay file:', err);
            return { success: false, error: err.message };
        }
    }

    /**
     * Vérifier si un enregistrement vectoriel est en cours
     */
    isVectorRecordingActive(liveId) {
        const idKey = String(liveId || 'default').trim() || 'default';
        return this.activeRecordings.has(idKey);
    }
}

module.exports = new WhiteboardLiveService();

