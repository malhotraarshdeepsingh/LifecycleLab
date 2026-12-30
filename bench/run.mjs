import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import os from 'node:os';
import { chromium } from 'playwright';

const RUNS = 5, names = ['React','Vue','Svelte','Solid','Preact','Alpine','Lit','Angular','Astro'];
const ssr = ['React','Vue','Svelte','Solid','Preact','Angular'];
execSync('npx astro build --outDir dist-bench', { stdio: 'inherit', env: { ...process.env, BENCH: '1' } });
const server = createServer(async (req, res) => {
  let p = req.url.split('?')[0];
  if (!p.includes('.')) p = p.replace(/\/?$/, '/index.html');
  try {
    const body = await readFile('dist-bench' + p);
    res.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8', 'content-encoding': 'gzip' });
    res.end(gzipSync(body));
  } catch { res.writeHead(404).end(); }
}).listen(4399);

// Runs in the page: click until the count changes (= interactive), and record LCP.
const probe = () => {
  new PerformanceObserver((l) => (window.lcp = l.getEntries().at(-1).startTime)).observe({ type: 'largest-contentful-paint', buffered: true });
  window.find = (root = document) => {
    for (const e of root.querySelectorAll('*')) {
      if (e.tagName === 'BUTTON' && e.textContent.startsWith('Count')) return e;
      const inner = e.shadowRoot && window.find(e.shadowRoot);
      if (inner) return inner;
    }
  };
  const tick = () => {
    const b = window.find(), before = b?.textContent;
    b?.click();
    setTimeout(() => (b && b.textContent !== before ? (window.tti = performance.now()) : tick()), 0);
  };
  tick();
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const round = (n) => Math.round(n * 100) / 100;
const results = [];
for (const name of names) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const context = await browser.newContext(), page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 100, downloadThroughput: 200000, uploadThroughput: 100000 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const scripts = [];
    page.on('response', (r) => r.request().resourceType() === 'script' && scripts.push(r.body()));
    await page.addInitScript(probe);
    await page.goto(`http://localhost:4399/bench/${name.toLowerCase()}/`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.tti, null, { timeout: 20000 });
    await page.waitForTimeout(300);
    const m = await page.evaluate(async () => {
      const b = window.find(), times = [];
      for (let k = 0; k < 50; k++) {
        const done = new Promise((ok) => { const o = new MutationObserver(() => { o.disconnect(); ok(); }); o.observe(b, { subtree: true, childList: true, characterData: true }); });
        const t = performance.now(); b.click(); await done; times.push(performance.now() - t);
      }
      times.sort((a, c) => a - c);
      const nav = performance.getEntriesByType('navigation')[0];
      return { load: nav.loadEventEnd, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, lcp: window.lcp, tti: window.tti, update: times[25] };
    });
    // inline scripts count too
    const inline = await page.$$eval('script:not([src]):not([type="application/json"])', (s) => s.map((x) => x.textContent).join(''));
    const bodies = await Promise.all(scripts);
    m.js = (bodies.reduce((n, b) => n + gzipSync(b).length, 0) + gzipSync(inline).length) / 1024;
    await cdp.send('HeapProfiler.collectGarbage');
    const metrics = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    m.memory = metrics.JSHeapUsedSize / 1048576;
    m.cpu = metrics.TaskDuration * 1000;
    m.hydration = ssr.includes(name) ? Math.max(0, m.tti - m.fcp) : null;
    runs.push(m);
    await context.close();
  }
  const row = { name };
  for (const k of Object.keys(runs[0])) row[k] = runs[0][k] == null ? null : round(median(runs.map((x) => x[k])));
  console.log(row);
  results.push(row);
}
await writeFile('src/data/results.json', JSON.stringify({
  runs: RUNS,
  env: `Chromium ${browser.version()}, ${os.platform()}, 4x CPU slowdown, simulated 1.6 Mbps / 100 ms network, measured ${new Date().toISOString().slice(0, 10)}`,
  metrics: { load: 'Load (ms)', fcp: 'FCP (ms)', lcp: 'LCP (ms)', tti: 'Interactive (ms)', js: 'JS gzip (KB)', memory: 'JS heap (MB)', update: 'DOM update (ms)', cpu: 'CPU time (ms)', hydration: 'Hydration (ms)' },
  results,
}, null, 1));
await browser.close();
server.close();
