/**
 * cPanel / LiteSpeed (lsnode) Entry Point
 *
 * Ce serveur supporte :
 * 1. OpenLiteSpeed / Phusion Passenger via 'module.exports = app' (mode par défaut hébergement mutualisé)
 * 2. Démarrage autonome (node app.js) avec support Cluster optionnel (ENABLE_CLUSTER=true)
 */
require('dotenv').config();
const app = require('./server.js');

// 1. Toujours exporter 'app' pour la compatibilité absolue avec LiteSpeed / cPanel
module.exports = app;

// 2. Démarrage autonome en ligne de commande (node app.js)
if (require.main === module) {
    const cluster = require('cluster');
    const os = require('os');
    const PORT = process.env.PORT || 3000;
    
    // Activer le mode cluster uniquement si configuré dans .env (ENABLE_CLUSTER=true)
    const useCluster = process.env.ENABLE_CLUSTER === 'true';

    if (useCluster && cluster.isPrimary) {
        // Limité à 2 workers pour respecter le plafond de RAM (2048 Mo)
        const workersCount = Math.min(os.cpus().length, 2);
        console.log(`⚡ [Master ${process.pid}] Mode Cluster activé : Lancement de ${workersCount} workers...`);

        for (let i = 0; i < workersCount; i++) {
            cluster.fork();
        }

        cluster.on('exit', (worker, code, signal) => {
            console.warn(`⚠ Worker ${worker.process.pid} arrêté (signal: ${signal || code}). Redémarrage automatique...`);
            cluster.fork();
        });
    } else {
        // Démarrage standard mono-processus (100% stable et compatible)
        const http = require('http');
        const { initSocketService } = require('./services/liveSocketService');
        const server = http.createServer(app);
        initSocketService(server);

        server.listen(PORT, () => {
            console.log(`✅ Serveur démarré sur http://localhost:${PORT} (PID: ${process.pid})`);
        });
        server.keepAliveTimeout = 65000;
        server.headersTimeout = 66000;
    }
}
