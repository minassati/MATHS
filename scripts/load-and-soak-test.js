/**
 * scripts/load-and-soak-test.js
 * Comprehensive Load and Soak Testing Suite for Maths-Boulakroune Platform
 */

const http = require('http');
const { execSync } = require('child_process');

const BASE_URL = process.env.TEST_URL || 'http://localhost:3001';
const parsedUrl = new URL(BASE_URL);
const PORT = parseInt(parsedUrl.port) || 3001;
const HOST = parsedUrl.hostname || 'localhost';

// HTTP Agent with keepAlive for realistic connection pooling and high throughput
const agent = new http.Agent({
    keepAlive: true,
    maxSockets: 300,
    maxFreeSockets: 100,
    timeout: 10000
});

const ENDPOINTS = [
    { path: '/', name: 'Home (EJS + DB)' },
    { path: '/level/1', name: 'Level 1 (Courses & Lessons)' },
    { path: '/level/3', name: 'Level 3 BAC (Dynamic Query)' },
    { path: '/payment-info', name: 'Payment Info (Settings DB)' },
    { path: '/login', name: 'Login Page (Static Form)' },
    { path: '/css/style.css', name: 'CSS Asset (Static Middleware)' }
];

// Helper to query server process memory (PID 1000 or by port)
let serverPid = null;
function detectServerPid() {
    try {
        const out = execSync(`powershell -NoProfile -Command "(Get-NetTCPConnection -LocalPort ${PORT} -ErrorAction SilentlyContinue | Select-Object -First 1).OwningProcess"`).toString().trim();
        const pid = parseInt(out);
        if (pid && !isNaN(pid)) {
            serverPid = pid;
            return pid;
        }
    } catch (e) {}
    serverPid = 1000;
    return serverPid;
}

function getServerMemoryMB() {
    if (!serverPid) detectServerPid();
    try {
        const cmd = `powershell -NoProfile -Command "[math]::Round((Get-Process -Id ${serverPid} -ErrorAction SilentlyContinue).WorkingSet64 / 1MB, 2)"`;
        const out = execSync(cmd).toString().trim();
        const mem = parseFloat(out.replace(',', '.'));
        return isNaN(mem) ? null : mem;
    } catch (e) {
        return null;
    }
}

// Single request promise
function makeRequest(path) {
    return new Promise((resolve) => {
        const startTime = process.hrtime.bigint();
        const req = http.get({
            host: HOST,
            port: PORT,
            path: path,
            agent: agent,
            headers: {
                'User-Agent': 'MathsBoulakroune-PerformanceTester/1.0',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Encoding': 'identity'
            }
        }, (res) => {
            let bytesReceived = 0;
            res.on('data', (chunk) => {
                bytesReceived += chunk.length;
            });
            res.on('end', () => {
                const endTime = process.hrtime.bigint();
                const latencyMs = Number(endTime - startTime) / 1e6;
                resolve({
                    success: true,
                    statusCode: res.statusCode,
                    latencyMs,
                    bytes: bytesReceived
                });
            });
        });

        req.on('error', (err) => {
            const endTime = process.hrtime.bigint();
            const latencyMs = Number(endTime - startTime) / 1e6;
            resolve({
                success: false,
                statusCode: 0,
                error: err.code || err.message,
                latencyMs,
                bytes: 0
            });
        });

        req.setTimeout(8000, () => {
            req.destroy(new Error('TIMEOUT'));
        });
    });
}

function calculatePercentiles(latencies) {
    if (!latencies || latencies.length === 0) return { min: 0, avg: 0, p50: 0, p90: 0, p95: 0, p99: 0, max: 0 };
    const sorted = [...latencies].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const getP = (p) => sorted[Math.min(Math.floor(sorted.length * p), sorted.length - 1)];

    return {
        min: sorted[0],
        avg: sum / sorted.length,
        p50: getP(0.50),
        p90: getP(0.90),
        p95: getP(0.95),
        p99: getP(0.99),
        max: sorted[sorted.length - 1]
    };
}

/**
 * Run load test for a given concurrency and duration
 */
async function runLoadStage(concurrency, durationSec, endpointList, stageName) {
    console.log(`\n============================================================`);
    console.log(`🚀 [STAGE: ${stageName}] Concurrency: ${concurrency} workers | Duration: ${durationSec}s`);
    console.log(`============================================================`);

    const results = [];
    const endpointStats = {};
    for (const ep of endpointList) {
        endpointStats[ep.path] = { count: 0, errors: 0, latencies: [] };
    }

    const startTime = Date.now();
    const endTime = startTime + (durationSec * 1000);
    let activeWorkers = 0;
    let completedRequests = 0;
    let endpointIdx = 0;

    async function worker() {
        while (Date.now() < endTime) {
            const ep = endpointList[endpointIdx % endpointList.length];
            endpointIdx++;
            const res = await makeRequest(ep.path);
            results.push(res);
            completedRequests++;

            const epStat = endpointStats[ep.path];
            if (epStat) {
                epStat.count++;
                epStat.latencies.push(res.latencyMs);
                if (!res.success || res.statusCode >= 500) {
                    epStat.errors++;
                }
            }
        }
    }

    const workers = [];
    for (let i = 0; i < concurrency; i++) {
        workers.push(worker());
    }

    await Promise.all(workers);
    const actualDuration = (Date.now() - startTime) / 1000;
    const allLatencies = results.map(r => r.latencyMs);
    const percentiles = calculatePercentiles(allLatencies);

    const statusCounts = {};
    let errorCount = 0;
    for (const r of results) {
        statusCounts[r.statusCode] = (statusCounts[r.statusCode] || 0) + 1;
        if (!r.success || r.statusCode >= 400) {
            errorCount++;
        }
    }

    const rps = (results.length / actualDuration).toFixed(2);
    console.log(`\n📊 Résultats ${stageName}:`);
    console.log(`   - Requêtes totales   : ${results.length} en ${actualDuration.toFixed(2)}s`);
    console.log(`   - Débit (RPS)        : ${rps} req/sec`);
    console.log(`   - Codes HTTP         : ${JSON.stringify(statusCounts)}`);
    console.log(`   - Taux d'erreurs     : ${((errorCount / results.length) * 100).toFixed(2)}% (${errorCount} erreurs)`);
    console.log(`   - Latence Moyenne    : ${percentiles.avg.toFixed(2)} ms`);
    console.log(`   - Médiane (p50)      : ${percentiles.p50.toFixed(2)} ms`);
    console.log(`   - 90e percentile p90 : ${percentiles.p90.toFixed(2)} ms`);
    console.log(`   - 95e percentile p95 : ${percentiles.p95.toFixed(2)} ms`);
    console.log(`   - 99e percentile p99 : ${percentiles.p99.toFixed(2)} ms`);
    console.log(`   - Latence Max        : ${percentiles.max.toFixed(2)} ms`);

    console.log(`\n📌 Détail par endpoint :`);
    for (const ep of endpointList) {
        const epStat = endpointStats[ep.path];
        const p = calculatePercentiles(epStat.latencies);
        console.log(`   • ${ep.path.padEnd(20)} [${ep.name}] : ${epStat.count} reqs | Moy: ${p.avg.toFixed(1)}ms | p95: ${p.p95.toFixed(1)}ms | Err: ${epStat.errors}`);
    }

    return {
        stageName,
        concurrency,
        duration: actualDuration,
        totalRequests: results.length,
        rps: parseFloat(rps),
        percentiles,
        statusCounts,
        errorCount,
        endpointStats
    };
}

/**
 * Run Soak Test (Endurance Test)
 */
async function runSoakTest(concurrency, durationSec, endpointList) {
    console.log(`\n============================================================`);
    console.log(`⏳ [SOAK TEST / TEST D'ENDURANCE]`);
    console.log(`   Durée : ${durationSec}s | Concurrence soutenue : ${concurrency} clients`);
    console.log(`============================================================`);

    const initialMem = getServerMemoryMB();
    console.log(`📍 Mémoire initiale du serveur (PID: ${serverPid}) : ${initialMem ? initialMem + ' MB' : 'N/A'}`);

    const memoryTimeline = [];
    const windowStats = [];
    const WINDOW_SIZE_SEC = 15;
    const numWindows = Math.ceil(durationSec / WINDOW_SIZE_SEC);

    for (let w = 0; w < numWindows; w++) {
        windowStats.push({
            windowIndex: w + 1,
            label: `${w * WINDOW_SIZE_SEC}s - ${(w + 1) * WINDOW_SIZE_SEC}s`,
            results: []
        });
    }

    const startTime = Date.now();
    const endTime = startTime + (durationSec * 1000);
    let endpointIdx = 0;

    // Memory sampler loop every 2.5 seconds
    const memSampler = setInterval(() => {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        const mem = getServerMemoryMB();
        if (mem) {
            memoryTimeline.push({ elapsed: parseFloat(elapsed), memMB: mem });
            process.stdout.write(`\r⏱  ${elapsed}s/${durationSec}s | RAM Serveur: ${mem} MB ... `);
        }
    }, 2500);

    async function soakWorker() {
        while (Date.now() < endTime) {
            const ep = endpointList[endpointIdx % endpointList.length];
            endpointIdx++;
            const now = Date.now();
            const elapsedSec = (now - startTime) / 1000;
            const wIdx = Math.min(Math.floor(elapsedSec / WINDOW_SIZE_SEC), numWindows - 1);

            const res = await makeRequest(ep.path);
            if (windowStats[wIdx]) {
                windowStats[wIdx].results.push(res);
            }
        }
    }

    const workers = [];
    for (let i = 0; i < concurrency; i++) {
        workers.push(soakWorker());
    }

    await Promise.all(workers);
    clearInterval(memSampler);
    console.log(`\n\n✅ Phase d'endurance active terminée.`);

    // Wait 5 seconds idle for cooldown / GC
    console.log(`⏳ Période d'inactivité de 5s pour observer la stabilisation mémoire...`);
    await new Promise(r => setTimeout(r, 5000));
    const finalMem = getServerMemoryMB();
    console.log(`📍 Mémoire finale après repos : ${finalMem ? finalMem + ' MB' : 'N/A'}`);

    // Analyze Memory Evolution
    const memValues = memoryTimeline.map(m => m.memMB);
    const peakMem = memValues.length > 0 ? Math.max(...memValues) : (initialMem || 0);
    const minMem = memValues.length > 0 ? Math.min(...memValues) : (initialMem || 0);
    const memDelta = (finalMem && initialMem) ? (finalMem - initialMem).toFixed(2) : 0;

    console.log(`\n📊 Bilan Mémoire du Soak Test :`);
    console.log(`   - Mémoire Initiale : ${initialMem} MB`);
    console.log(`   - Mémoire Pic (Max): ${peakMem} MB`);
    console.log(`   - Mémoire Finale   : ${finalMem} MB`);
    console.log(`   - Variation Nette  : ${memDelta > 0 ? '+' : ''}${memDelta} MB`);

    let leakDiagnosis = 'STABLE';
    if (memDelta > 50) {
        leakDiagnosis = 'CRITIQUE_FUITE_PROBABLE';
    } else if (memDelta > 20) {
        leakDiagnosis = 'MODÉRÉ_ATTENTION_REQUISE';
    } else {
        leakDiagnosis = 'EXCELLENT_AUCUNE_FUITE_DETECTEE';
    }
    console.log(`   - Diagnostic Fuite : [${leakDiagnosis}]`);

    // Window Latency & Throughput Breakdown
    console.log(`\n📈 Évolution temporelle par fenêtre de 15s :`);
    let totalSoakRequests = 0;
    let totalSoakErrors = 0;

    const windowReports = [];
    for (const w of windowStats) {
        totalSoakRequests += w.results.length;
        const latencies = w.results.map(r => r.latencyMs);
        const p = calculatePercentiles(latencies);
        const errors = w.results.filter(r => !r.success || r.statusCode >= 500).length;
        totalSoakErrors += errors;
        const wRps = (w.results.length / WINDOW_SIZE_SEC).toFixed(1);

        console.log(`   • Fenêtre ${w.label} : ${w.results.length} reqs (${wRps} rps) | Moy: ${p.avg.toFixed(1)}ms | p95: ${p.p95.toFixed(1)}ms | p99: ${p.p99.toFixed(1)}ms | Erreurs: ${errors}`);
        windowReports.push({
            label: w.label,
            totalReqs: w.results.length,
            rps: parseFloat(wRps),
            percentiles: p,
            errors
        });
    }

    return {
        durationSec,
        concurrency,
        initialMem,
        peakMem,
        finalMem,
        memDelta: parseFloat(memDelta),
        leakDiagnosis,
        memoryTimeline,
        totalSoakRequests,
        totalSoakErrors,
        windowReports
    };
}

async function main() {
    console.log(`\n╔══════════════════════════════════════════════════════════════╗`);
    console.log(`║     SUITE DE TESTS DE CHARGE (LOAD) & ENDURANCE (SOAK)       ║`);
    console.log(`║     Cible : ${BASE_URL.padEnd(48)} ║`);
    console.log(`╚══════════════════════════════════════════════════════════════╝\n`);

    detectServerPid();
    console.log(`🎯 Serveur détecté sur PID: ${serverPid}`);

    // Warm-up phase
    console.log(`\n♨  [WARMUP] Préchauffage du moteur Node & pool MySQL (5s, 5 clients)...`);
    await runLoadStage(5, 5, ENDPOINTS, 'Warmup');

    // Load Tests
    console.log(`\n────────────────────────────────────────────────────────────`);
    console.log(`1️⃣  PHASE : TESTS DE CHARGE (LOAD TESTING)`);
    console.log(`────────────────────────────────────────────────────────────`);

    const load10 = await runLoadStage(10, 10, ENDPOINTS, 'Charge Modérée (10 Concurrences)');
    const load30 = await runLoadStage(30, 12, ENDPOINTS, 'Charge Élevée (30 Concurrences)');
    const load60 = await runLoadStage(60, 12, ENDPOINTS, 'Charge Critique (60 Concurrences)');

    // Soak Test
    console.log(`\n────────────────────────────────────────────────────────────`);
    console.log(`2️⃣  PHASE : TEST D'ENDURANCE ET FUITE MÉMOIRE (SOAK TESTING)`);
    console.log(`────────────────────────────────────────────────────────────`);

    const soak = await runSoakTest(25, 60, ENDPOINTS);

    console.log(`\n╔══════════════════════════════════════════════════════════════╗`);
    console.log(`║                  SYNTHÈSE GLOBALE DES TESTS                  ║`);
    console.log(`╚══════════════════════════════════════════════════════════════╝`);
    console.log(` • Charge 10 clients : ${load10.rps} RPS | Latence moy: ${load10.percentiles.avg.toFixed(1)}ms | p95: ${load10.percentiles.p95.toFixed(1)}ms | Erreurs: ${load10.errorCount}`);
    console.log(` • Charge 30 clients : ${load30.rps} RPS | Latence moy: ${load30.percentiles.avg.toFixed(1)}ms | p95: ${load30.percentiles.p95.toFixed(1)}ms | Erreurs: ${load30.errorCount}`);
    console.log(` • Charge 60 clients : ${load60.rps} RPS | Latence moy: ${load60.percentiles.avg.toFixed(1)}ms | p95: ${load60.percentiles.p95.toFixed(1)}ms | Erreurs: ${load60.errorCount}`);
    console.log(` • Soak 60s (25 cl.) : ${soak.totalSoakRequests} reqs traitées | Erreurs: ${soak.totalSoakErrors}`);
    console.log(` • Mémoire Serveur   : Initial ${soak.initialMem} MB ➔ Pic ${soak.peakMem} MB ➔ Final ${soak.finalMem} MB (Δ ${soak.memDelta > 0 ? '+' : ''}${soak.memDelta} MB)`);
    console.log(` • Fuite mémoire     : ${soak.leakDiagnosis}`);
    console.log(`\n============================================================\n`);
}

main().catch(err => {
    console.error("Erreur critique d'exécution:", err);
    process.exit(1);
});
