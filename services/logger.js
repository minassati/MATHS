/**
 * services/logger.js
 * Système de logs structuré pour la production (Winston + Morgan)
 * - Logs applicatifs : logs/app.log (rotatif, 14 jours)
 * - Logs HTTP     : logs/http.log (rotatif, 7 jours)
 * - Erreurs       : logs/error.log (rotatif, 30 jours)
 * - Console       : uniquement en développement
 */

let winston;
try {
    winston = require('winston');
} catch (_e) {
    winston = null;
}
const path = require('path');
const fs = require('fs');

// S'assurer que le dossier /logs existe
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
    try { fs.mkdirSync(logsDir, { recursive: true }); } catch (_e) { /* ignore */ }
}

const isProduction = process.env.NODE_ENV === 'production';

let logger;

if (winston) {
    // Format de log structuré JSON pour la production
    const productionFormat = winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.json()
    );

    // Format lisible pour le développement
    const developmentFormat = winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: 'HH:mm:ss' }),
        winston.format.printf(({ level, message, timestamp, ...meta }) => {
            const extra = Object.keys(meta).length ? ' ' + JSON.stringify(meta) : '';
            return `${timestamp} [${level}]: ${message}${extra}`;
        })
    );

    function createFileTransport(filename, level, _maxSize = '20m', maxFiles = 14) {
        return new winston.transports.File({
            filename: path.join(logsDir, filename),
            level: level,
            maxsize: 20 * 1024 * 1024,
            maxFiles: maxFiles,
            tailable: true,
            format: productionFormat
        });
    }

    const transports = [
        createFileTransport('app.log', 'info', '20m', 14),
        createFileTransport('error.log', 'error', '10m', 30),
    ];

    if (!isProduction) {
        transports.push(new winston.transports.Console({
            level: 'debug',
            format: developmentFormat
        }));
    }

    logger = winston.createLogger({
        level: isProduction ? 'info' : 'debug',
        format: productionFormat,
        transports,
        exitOnError: false
    });

    logger.stream = {
        write: (message) => {
            logger.info(message.trim(), { type: 'http' });
        }
    };
} else {
    // Fallback natif sans dépendance externe
    const logToFile = (level, msg, meta) => {
        const line = `[${new Date().toISOString()}] [${level}] ${msg} ${meta ? JSON.stringify(meta) : ''}\n`;
        try { fs.appendFileSync(path.join(logsDir, 'app.log'), line); } catch (_e) { /* ignore */ }
    };
    logger = {
        info: (msg, meta) => { console.log('[INFO]', msg); logToFile('info', msg, meta); },
        warn: (msg, meta) => { console.warn('[WARN]', msg); logToFile('warn', msg, meta); },
        error: (msg, meta) => { console.error('[ERROR]', msg); logToFile('error', msg, meta); },
        debug: (msg, meta) => { if (!isProduction) console.debug('[DEBUG]', msg); },
        stream: { write: (msg) => { logToFile('http', msg.trim()); } }
    };
}

module.exports = logger;
