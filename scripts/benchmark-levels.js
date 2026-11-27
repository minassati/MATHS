const http = require('http');

const PORT = 3001;
const agent = new http.Agent({ keepAlive: true, maxSockets: 200 });

function makeReq(path) {
    return new Promise(resolve => {
        const start = process.hrtime.bigint();
        const req = http.get({ host: 'localhost', port: PORT, path, agent }, res => {
            res.on('data', () => {});
            res.on('end', () => {
                const end = process.hrtime.bigint();
                resolve({ code: res.statusCode, latency: Number(end - start) / 1e6 });
            });
        });
        req.on('error', err => resolve({ code: 0, latency: 0, error: err.message }));
    });
}

function stats(arr) {
    arr.sort((a,b) => a - b);
    const avg = arr.reduce((a,b) => a + b, 0) / arr.length;
    const p95 = arr[Math.floor(arr.length * 0.95)];
    return { avg, p95, min: arr[0], max: arr[arr.length - 1] };
}

async function testLevel(concurrency, durationSec) {
    console.log(`\n--- Test /level/1 avec ${concurrency} clients simultanés pendant ${durationSec}s ---`);
    const results = [];
    const endTime = Date.now() + (durationSec * 1000);
    const startTime = Date.now();

    async function worker() {
        while (Date.now() < endTime) {
            results.push(await makeReq('/level/1'));
        }
    }

    const workers = [];
    for (let i = 0; i < concurrency; i++) workers.push(worker());
    await Promise.all(workers);

    const actualSec = (Date.now() - startTime) / 1000;
    const lats = results.filter(r => r.code === 200).map(r => r.latency);
    const s = stats(lats);
    const rps = (results.length / actualSec).toFixed(1);

    console.log(`Requêtes: ${results.length} | Débit: ${rps} req/s | Erreurs: ${results.filter(r => r.code !== 200).length}`);
    console.log(`Latence Moyenne : ${s.avg.toFixed(1)} ms | p95 : ${s.p95.toFixed(1)} ms | Max : ${s.max.toFixed(1)} ms`);
    return { concurrency, count: results.length, rps, s };
}

async function main() {
    // Warmup
    await testLevel(5, 3);
    // 30 workers
    const res30 = await testLevel(30, 8);
    // 60 workers
    const res60 = await testLevel(60, 8);
}

main();
