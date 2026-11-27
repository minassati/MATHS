const ngrok = require('@ngrok/ngrok');

(async () => {
    try {
        const listener = await ngrok.forward({
            authtoken: '3GPmXwQdrD0md3UZ8FQeMX2WVsO_6aZP5t6ypdmdoAYkN6bLN',
            addr: 3000,
            proto: 'http'
        });

        console.log('✅ Tunnel ngrok actif !');
        console.log('🔗 URL publique :', listener.url());
        console.log('\nAppuie sur Ctrl+C pour arrêter.');

        process.stdin.resume();
    } catch (err) {
        console.error('❌ Erreur:', err.message);
        process.exit(1);
    }
})();
