/**
 * routes/adminWhiteboardRoutes.js
 * Routes pour la السبورة التفاعلية الذكية لمادة الرياضيات
 */

const express = require('express');
const router = express.Router();
const adminWhiteboardController = require('../controllers/adminWhiteboardController');
const whiteboardLiveService = require('../services/whiteboardLiveService');

// Middleware de vérification des droits de diffusion (Admin ou Enseignant)
function authorizeWhiteboardBroadcaster(req, res, next) {
    if (req.session && (req.session.role === 'admin' || (req.session.user && req.session.user.role === 'admin'))) {
        return next();
    }
    return res.status(403).json({ success: false, error: 'unauthorized_broadcaster' });
}

// ── Pages du Tableau Blanc ──
router.get(['/whiteboard', '/admin/whiteboard'], (req, res, next) => {
    // Si accédé directement via /whiteboard à la racine, rediriger vers /admin/whiteboard
    if (!req.baseUrl && req.path === '/whiteboard') {
        const qs = req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : '';
        return res.redirect('/admin/whiteboard' + qs);
    }
    return adminWhiteboardController.showWhiteboard(req, res, next);
});

// ── API: Liste des directs actifs ou programmés pour le tableau blanc ──
router.get(['/api/lives/active', '/admin/api/lives/active'], async (req, res) => {
    try {
        const db = require('../models/db');
        const rows = await db.allAsync(
            "SELECT id, title, level, live_url, scheduled_at, is_active FROM live_classes ORDER BY id DESC LIMIT 30"
        );
        res.json({ success: true, lives: rows || [] });
    } catch (err) {
        console.error('Error fetching active lives for whiteboard:', err);
        res.status(500).json({ success: false, error: err.message, lives: [] });
    }
});

// ── API: Jeton d'accès LiveKit WebRTC (Audio HD & Canaux Vectoriels) ──
router.get(['/api/whiteboard/livekit/token/:liveId', '/livekit/token/:liveId'], (req, res) => {
    const liveId = req.params.liveId || 'default';
    const livekitUrl = process.env.LIVEKIT_URL || process.env.LIVEKIT_HOST;
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!livekitUrl || !apiKey || !apiSecret) {
        return res.json({
            success: false,
            configured: false,
            message: 'LiveKit non configuré dans .env (mode secours SSE/Delta actif)',
            token: null
        });
    }

    try {
        const jwt = require('jsonwebtoken');
        const isTeacher = !!(req.session && (req.session.role === 'admin' || (req.session.user && req.session.user.role === 'admin')));
        const identity = isTeacher
            ? `teacher_${req.session?.userId || req.session?.user?.id || 'admin'}`
            : String(req.query.senderId || `student_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`);
        const name = isTeacher
            ? 'الأستاذ بولقرون'
            : String(req.query.senderName || req.session?.userName || 'تلميذ');

        const now = Math.floor(Date.now() / 1000);
        const exp = now + (6 * 60 * 60); // 6 hours

        const payload = {
            iss: apiKey,
            sub: identity,
            name: name,
            nbf: now - 5,
            exp: exp,
            video: {
                room: liveId,
                roomJoin: true,
                canPublish: isTeacher,
                canSubscribe: true,
                canPublishData: true
            },
            metadata: JSON.stringify({
                role: isTeacher ? 'teacher' : 'student'
            })
        };

        const token = jwt.sign(payload, apiSecret, { algorithm: 'HS256' });

        return res.json({
            success: true,
            configured: true,
            token: token,
            url: livekitUrl,
            room: liveId
        });
    } catch (err) {
        console.error('[LiveKit Token Error]', err);
        return res.status(500).json({ success: false, error: 'livekit_token_generation_failed' });
    }
});

// ── Gestion des Séances sauvegardées (CRUD Cloud) ──
router.post('/api/whiteboard/save', adminWhiteboardController.saveSession);
router.get('/api/whiteboard/list', adminWhiteboardController.listSessions);
router.get('/api/whiteboard/load/:id', adminWhiteboardController.loadSession);
router.delete('/api/whiteboard/:id', adminWhiteboardController.deleteSession);
router.post('/api/whiteboard/publish-pdf', adminWhiteboardController.publishPdf);

// ── Diffusion en direct vectorielle (Live SSE & Synchronisation) ──
router.get('/api/whiteboard/live-stream/events/:liveId', (req, res) => {
    whiteboardLiveService.subscribe(req.params.liveId, req, res);
});

router.get('/api/whiteboard/live-stream/state/:liveId', async (req, res) => {
    const st = await whiteboardLiveService.getState(req.params.liveId);
    if (!st) {
        return res.json({ waiting: true, state: null });
    }
    res.json({ ...st, state: st });
});

router.post('/api/whiteboard/live-stream/push', authorizeWhiteboardBroadcaster, (req, res) => {
    const { liveId, canvasJson, dataUrl, delta, laser, slideIndex, totalSlides, title, meetingUrl, voiceActive, allowStudentMic, boardWidth, boardHeight } = req.body;
    if (!liveId) {
        return res.status(400).json({ success: false, error: 'liveId required' });
    }
    const updatePayload = {
        slideIndex,
        totalSlides,
        title
    };
    if (typeof boardWidth !== 'undefined') updatePayload.boardWidth = boardWidth;
    if (typeof boardHeight !== 'undefined') updatePayload.boardHeight = boardHeight;
    if (typeof canvasJson !== 'undefined' && canvasJson !== null) updatePayload.canvasJson = canvasJson;
    if (typeof dataUrl !== 'undefined' && dataUrl !== null) updatePayload.dataUrl = dataUrl;
    if (typeof delta !== 'undefined') updatePayload.delta = delta;
    if (typeof laser !== 'undefined') updatePayload.laser = laser;
    if (typeof meetingUrl !== 'undefined') updatePayload.meetingUrl = meetingUrl;
    if (typeof voiceActive !== 'undefined') updatePayload.voiceActive = !!voiceActive;
    if (typeof allowStudentMic !== 'undefined') updatePayload.allowStudentMic = !!allowStudentMic;

    const result = whiteboardLiveService.broadcastUpdate(liveId, updatePayload);
    res.json(result);
});

router.post('/api/whiteboard/live-stream/set-meeting-url', authorizeWhiteboardBroadcaster, (req, res) => {
    const { liveId, meetingUrl } = req.body;
    if (!liveId) return res.status(400).json({ success: false, error: 'liveId required' });
    whiteboardLiveService.broadcastUpdate(liveId, { meetingUrl: meetingUrl || '' });
    res.json({ success: true, meetingUrl: meetingUrl || '' });
});

// ── Audio direct enseignant ⇄ élèves ──
router.post('/api/whiteboard/live-stream/voice-control', authorizeWhiteboardBroadcaster, (req, res) => {
    const { liveId, voiceActive, allowStudentMic } = req.body || {};
    if (!liveId) return res.status(400).json({ success: false, error: 'liveId required' });
    const payload = {};
    if (typeof voiceActive !== 'undefined') payload.voiceActive = !!voiceActive;
    if (typeof allowStudentMic !== 'undefined') payload.allowStudentMic = !!allowStudentMic;
    const result = whiteboardLiveService.broadcastUpdate(liveId, payload);
    res.json({ ...result, voiceActive: payload.voiceActive, allowStudentMic: payload.allowStudentMic });
});

router.post('/api/whiteboard/live-stream/audio-push', (req, res) => {
    const { liveId, senderId, senderName, role, sampleRate, codec, audioData } = req.body || {};
    if (!liveId || !audioData || typeof audioData !== 'string' || audioData.length > 131072) {
        return res.status(400).json({ success: false, error: 'invalid_audio_payload' });
    }
    const isBroadcaster = !!(req.session && (req.session.role === 'admin' || (req.session.user && req.session.user.role === 'admin')));
    const effectiveRole = (role === 'teacher' && isBroadcaster) ? 'teacher' : 'student';

    const result = whiteboardLiveService.broadcastAudioPacket(liveId, {
        senderId: senderId || 'anon',
        senderName: senderName || (effectiveRole === 'teacher' ? 'الأستاذ بولقرون' : 'تلميذ'),
        role: effectiveRole,
        sampleRate: Number(sampleRate) || 12000,
        codec: codec || 'ulaw',
        audioData
    });
    res.json(result);
});

router.get('/api/whiteboard/live-stream/audio-poll/:liveId', async (req, res) => {
    const liveId = req.params.liveId;
    const sinceSeq = Number(req.query.since) || 0;
    const excludeSenderId = String(req.query.senderId || '');
    const senderName = String(req.query.senderName || '');
    const role = String(req.query.role || '');

    if (excludeSenderId) {
        whiteboardLiveService.registerAttendee(liveId, {
            senderId: excludeSenderId,
            name: senderName || (req.session?.userName || 'تلميذ'),
            role: role || (req.session?.role === 'admin' ? 'teacher' : 'student')
        });
    }

    const packets = whiteboardLiveService.getAudioPacketsSince(liveId, sinceSeq, excludeSenderId);
    const sinceDelta = Number(req.query.sinceDelta) || 0;
    const deltas = whiteboardLiveService.getDeltasSince(liveId, sinceDelta);
    const st = await whiteboardLiveService.getState(liveId);
    const isTeacher = role === 'teacher' || (req.session && req.session.role === 'admin');
    const attendees = whiteboardLiveService.getAttendees(liveId);
    res.json({
        success: true,
        packets,
        deltas,
        updatedAt: st ? st.updatedAt : 0,
        slideIndex: st ? (st.slideIndex || 1) : 1,
        totalSlides: st ? (st.totalSlides || 1) : 1,
        voiceActive: st ? !!st.voiceActive : false,
        allowStudentMic: st && typeof st.allowStudentMic !== 'undefined' ? !!st.allowStudentMic : true,
        listenersCount: whiteboardLiveService.getListenersCount(liveId),
        attendees: isTeacher ? attendees : [],
        attendeesCount: attendees.length
    });
});

router.get('/api/whiteboard/live-stream/attendees/:liveId', (req, res) => {
    const attendees = whiteboardLiveService.getAttendees(req.params.liveId);
    res.json({ success: true, attendees, count: attendees.length });
});

router.post('/api/whiteboard/live-stream/attendee-ping', (req, res) => {
    const { liveId, senderId, name, role } = req.body || {};
    if (liveId && senderId) {
        whiteboardLiveService.registerAttendee(liveId, {
            senderId,
            name: name || req.session?.userName || 'تلميذ',
            role: role || 'student'
        });
    }
    res.json({ success: true });
});

router.post('/api/whiteboard/live-stream/hand-raise', (req, res) => {
    const { liveId, senderId, handRaised } = req.body || {};
    if (!liveId || !senderId) return res.status(400).json({ success: false, error: 'liveId and senderId required' });
    const success = whiteboardLiveService.setAttendeeHandRaise(liveId, senderId, !!handRaised);
    res.json({ success, handRaised: !!handRaised });
});

router.post('/api/whiteboard/live-stream/set-student-mic', authorizeWhiteboardBroadcaster, (req, res) => {
    const { liveId, senderId, micAllowed } = req.body || {};
    if (!liveId || !senderId) return res.status(400).json({ success: false, error: 'liveId and senderId required' });
    const success = whiteboardLiveService.setAttendeeMicPermission(liveId, senderId, !!micAllowed);
    res.json({ success, senderId, micAllowed: !!micAllowed });
});

// ── Enregistrement vectoriel de séance ──
router.post('/api/whiteboard/recording/start', authorizeWhiteboardBroadcaster, (req, res) => {
    const { liveId, title, level } = req.body || {};
    const teacherName = 'الأستاذ بولقرون';
    const result = whiteboardLiveService.startVectorRecording(liveId, { title, level, teacherName });
    res.json(result);
});

router.post('/api/whiteboard/recording/stop', authorizeWhiteboardBroadcaster, async (req, res) => {
    const { liveId } = req.body || {};
    const db = require('../models/db');
    const result = await whiteboardLiveService.stopVectorRecording(liveId, db);
    res.json(result);
});

router.get('/api/whiteboard/recording/status/:liveId', (req, res) => {
    const isRec = whiteboardLiveService.isVectorRecordingActive(req.params.liveId);
    res.json({ recording: isRec });
});

module.exports = router;
