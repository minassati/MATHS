const fs = require('fs');

/**
 * Vérifie les Magic Bytes (signatures de fichiers) pour garantir la sécurité des uploads.
 * Empêche le renommage d'un fichier malveillant (ex: shell.php -> shell.jpg).
 */
function checkMagicBytes(filePath) {
    return new Promise((resolve) => {
        const stream = fs.createReadStream(filePath, { start: 0, end: 11 });
        stream.on('data', (buffer) => {
            const hex = buffer.toString('hex').toUpperCase();
            
            // JPEG
            if (hex.startsWith('FFD8FF')) return resolve(true);
            // PNG
            if (hex.startsWith('89504E470D0A1A0A')) return resolve(true);
            // PDF
            if (hex.startsWith('25504446')) return resolve(true);
            // WEBP (RIFF....WEBP)
            if (hex.startsWith('52494646') && hex.length >= 24 && hex.slice(16, 24) === '57454250') return resolve(true);

            resolve(false); // Fichier invalide ou corrompu
        });
        stream.on('error', () => resolve(false));
    });
}

/**
 * Middleware Express à placer APRÈS multer
 * Si le fichier est malveillant, il est immédiatement supprimé et la requête est bloquée.
 */
async function validateUploadSecurity(req, res, next) {
    // Collecter tous les fichiers uploadés (single ou array)
    let filesToCheck = [];
    if (req.file) filesToCheck.push(req.file);
    if (req.files) {
        if (Array.isArray(req.files)) {
            filesToCheck = filesToCheck.concat(req.files);
        } else {
            for (let key in req.files) {
                filesToCheck = filesToCheck.concat(req.files[key]);
            }
        }
    }

    if (filesToCheck.length === 0) return next();

    for (let file of filesToCheck) {
        const isValid = await checkMagicBytes(file.path);
        if (!isValid) {
            // Fichier malveillant détecté ! On supprime tout.
            filesToCheck.forEach(f => {
                if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
            });
            console.warn(`🚨 [SECURITY ALERT] Tentative d'upload malveillant détectée et bloquée: ${file.originalname}`);
            return res.status(403).send("Alerte de sécurité : Fichier corrompu ou type non autorisé détecté.");
        }
    }

    next();
}

module.exports = {
    validateUploadSecurity,
    checkMagicBytes
};
