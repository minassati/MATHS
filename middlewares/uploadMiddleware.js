const multer = require('multer');
const path = require('path');

// ============================================================================
// 1. Configuration Générale (Vidéos, PDFs, Images)
// ============================================================================
const generalStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.mimetype.startsWith('video/')) {
            cb(null, 'public/uploads/videos');
        } else if (file.mimetype === 'application/pdf') {
            cb(null, 'public/uploads/pdfs');
        } else if (file.mimetype.startsWith('image/')) {
            cb(null, 'public/uploads/images');
        } else {
            cb(null, 'public/uploads'); 
        }
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: generalStorage,
    fileFilter: function (req, file, cb) {
        const allowedTypes = ['video/mp4', 'video/webm', 'application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'text/csv', 'application/json', 'text/plain'];
        const allowedExts = ['.mp4', '.webm', '.pdf', '.jpeg', '.jpg', '.png', '.csv', '.json', '.txt'];
        const ext = path.extname(file.originalname).toLowerCase();
        
        if (allowedExts.includes(ext) && allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Format de fichier non autorisé. Seuls MP4, WebM, PDF, Images, CSV et JSON sont permis.'), false);
        }
    },
    limits: { fileSize: 500 * 1024 * 1024 } // 500 MB max
});

// ============================================================================
// 2. Configuration pour l'Import/Export de Données (CSV, JSON)
// ============================================================================
const dataUpload = multer({ 
    storage: generalStorage,
    fileFilter: function (req, file, cb) {
        const allowedExts = ['.csv', '.json', '.txt'];
        const ext = path.extname(file.originalname).toLowerCase();
        const isAllowedMime = file.mimetype.includes('csv') || file.mimetype.includes('json') || file.mimetype.includes('text') || file.mimetype === 'application/octet-stream';
        if (allowedExts.includes(ext) && isAllowedMime) {
            cb(null, true);
        } else {
            cb(new Error('Seuls les fichiers CSV et JSON sont autorisés pour l\'import/export !'), false);
        }
    },
    limits: { fileSize: 50 * 1024 * 1024 } // 50 MB max
});

// ============================================================================
// 3. Configuration pour les images du Page Builder
// ============================================================================
const builderImgStorage = multer.diskStorage({
    destination: function (req, file, cb) { 
        cb(null, 'public/uploads/builder-images'); 
    },
    filename: function (req, file, cb) { 
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname)); 
    }
});

const uploadBuilderImg = multer({
    storage: builderImgStorage,
    limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB max
    fileFilter: function (req, file, cb) {
        const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext) && allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Images uniquement (jpg, png, gif, webp)'), false);
        }
    }
});

module.exports = {
    upload,
    dataUpload,
    uploadBuilderImg
};
