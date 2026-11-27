/**
 * services/qrService.js
 * 
 * Gestion de la génération et validation des codes QR :
 * - Badges et cartes d'étudiants (QR Token permanent sécurisé)
 * - Jetons dynamiques tournants pour vidéoprojecteur de séance (rotation 30s anti-triche)
 */

const QRCode = require('qrcode');
const crypto = require('crypto');

const QR_SECRET = process.env.SESSION_SECRET || 'boulakroune_qr_secret_key_2026';

/**
 * Génère une image QR Code sous forme de Data URL (base64 image/png)
 */
async function generateQrDataUrl(text, options = {}) {
    const defaultOptions = {
        errorCorrectionLevel: 'M',
        type: 'image/png',
        margin: 2,
        width: options.width || 280,
        color: {
            dark: options.darkColor || '#0f172a',
            light: options.lightColor || '#ffffff'
        }
    };
    return await QRCode.toDataURL(text, { ...defaultOptions, ...options });
}

/**
 * Génère un jeton permanent sécurisé pour un étudiant
 */
function generateStudentQrToken(userId, email = '') {
    const hash = crypto.createHmac('sha256', QR_SECRET)
        .update(`${userId}:${email}:${Date.now()}:${crypto.randomBytes(8).toString('hex')}`)
        .digest('hex');
    return `MB-${userId}-${hash.substring(0, 16).toUpperCase()}`;
}

/**
 * Format standard encodé dans le QR code d'un élève
 */
function formatStudentQrPayload(user) {
    const token = user.qr_token || generateStudentQrToken(user.id, user.email);
    return JSON.stringify({
        type: 'STUDENT_BADGE',
        id: user.id,
        token: token,
        name: user.name,
        level: user.level
    });
}

/**
 * Décode la chaîne scannée (supporte JSON, format brut "MB-ID-TOKEN" ou ID numérique direct)
 */
function parseScannedStudentData(rawInput) {
    if (!rawInput) return null;
    const str = String(rawInput).trim();

    // 1. Tenter le format JSON
    try {
        if (str.startsWith('{') && str.endsWith('}')) {
            const parsed = JSON.parse(str);
            if (parsed.id || parsed.token) {
                return {
                    id: parsed.id ? parseInt(parsed.id, 10) : null,
                    token: parsed.token || null
                };
            }
        }
    } catch (_err) {
        // String is not JSON, proceed to token match
    }

    // 2. Format Token standard : MB-{id}-{hash}
    const tokenMatch = str.match(/^MB-(\d+)-([A-Z0-9]+)$/i);
    if (tokenMatch) {
        return {
            id: parseInt(tokenMatch[1], 10),
            token: str.toUpperCase()
        };
    }

    // 3. Format direct "STU:{id}" ou "ID:{id}"
    const prefixMatch = str.match(/^(?:STU|ID|USER)[:-](\d+)$/i);
    if (prefixMatch) {
        return {
            id: parseInt(prefixMatch[1], 10),
            token: null
        };
    }

    // 4. Numéro d'identifiant pur (ex: scanné par douchette)
    if (/^\d+$/.test(str)) {
        return {
            id: parseInt(str, 10),
            token: null
        };
    }

    // 5. Autre token textuel
    return {
        id: null,
        token: str
    };
}

/**
 * Calcule le pas temporel pour les tokens dynamiques (par défaut 30 secondes)
 */
function getTimestampStep(stepSeconds = 30) {
    return Math.floor(Date.now() / (stepSeconds * 1000));
}

/**
 * Génère le jeton tournant d'une séance pour le vidéoprojecteur
 */
function generateProjectorToken(sessionId, secretToken = '') {
    const step = getTimestampStep(30);
    const secret = secretToken || QR_SECRET;
    const hmac = crypto.createHmac('sha256', secret)
        .update(`SESSION:${sessionId}:STEP:${step}`)
        .digest('hex');
    const pin = (parseInt(hmac.substring(0, 6), 16) % 9000 + 1000).toString(); // Code à 4 chiffres
    const token = `SES-${sessionId}-${step}-${hmac.substring(0, 10).toUpperCase()}`;
    return { token, pin, step, expiresIn: 30 - (Math.floor(Date.now() / 1000) % 30) };
}

/**
 * Valide un jeton de vidéoprojecteur scanné par un élève
 * Accepte le pas temporel actuel et le pas précédent (tolérance de latence réseau)
 */
function verifyProjectorToken(scannedInput, sessionId, secretToken = '') {
    if (!scannedInput) return false;
    const clean = String(scannedInput).trim();
    const secret = secretToken || QR_SECRET;
    const currentStep = getTimestampStep(30);

    for (let stepOffset = -1; stepOffset <= 1; stepOffset++) {
        const step = currentStep + stepOffset;
        const hmac = crypto.createHmac('sha256', secret)
            .update(`SESSION:${sessionId}:STEP:${step}`)
            .digest('hex');
        const validPin = (parseInt(hmac.substring(0, 6), 16) % 9000 + 1000).toString();
        const validToken = `SES-${sessionId}-${step}-${hmac.substring(0, 10).toUpperCase()}`;

        if (clean === validPin || clean === validToken || clean.includes(validToken)) {
            return true;
        }
    }
    return false;
}

module.exports = {
    generateQrDataUrl,
    generateStudentQrToken,
    formatStudentQrPayload,
    parseScannedStudentData,
    generateProjectorToken,
    verifyProjectorToken
};
