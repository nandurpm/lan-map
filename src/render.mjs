import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { normalizeDevice } from './network.mjs';
import { reportData, reportHtml } from './report.mjs';

const fullViewportCss = '<style id="render-full-viewport">html,body{width:100%;min-height:100%;margin:0}body{min-height:100vh}main,.wrap,.app,.container{max-width:none;box-sizing:border-box}@media(max-width:640px){body{min-width:0;overflow-x:hidden}}</style>';

export async function buildDemoAssets() {
  // Bundled fiction only. Never read reports/, SQLite or the OS neighbor cache.
  const fixture = JSON.parse(await readFile(new URL('../fixtures/demo-network.json', import.meta.url), 'utf8'));
  const generatedAt = '2026-01-01T00:00:00.000Z';
  const devices = fixture.map(raw => ({
    ...normalizeDevice(raw, 'simulated-demo'),
    first_seen: generatedAt,
    last_seen: generatedAt,
    latency_ms: null,
  }));
  const input = { subnet: '192.168.1.0/24', devices, generatedAt };
  const html = reportHtml(input).replace('</head>', `${fullViewportCss}</head>`)
    .replace('<h1>LAN Map</h1>', '<h1>LAN Map — Simulated demo</h1>');
  return {
    html,
    json: JSON.stringify(reportData(input), null, 2) + '\n',
  };
}

export function demoResponse(assets, method, path) {
  if (method !== 'GET' && method !== 'HEAD') return { status: 405, type: 'text/plain', body: 'Method not allowed' };
  if (path === '/' || path === '/lan-map-report.html') return { status: 200, type: 'text/html; charset=utf-8', body: assets.html };
  if (path === '/lan-map-report.json') return { status: 200, type: 'application/json; charset=utf-8', body: assets.json };
  return { status: 404, type: 'text/plain', body: 'Report asset not found' };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4080);
  const host = process.env.RENDER === 'true' ? '0.0.0.0' : '127.0.0.1';
  const assets = await buildDemoAssets();
  createServer((request, response) => {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname;
    const result = demoResponse(assets, request.method, pathname);
    response.writeHead(result.status, {
      'Content-Type': result.type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(result.status === 405 ? { Allow: 'GET, HEAD' } : {}),
    });
    response.end(request.method === 'HEAD' ? undefined : result.body);
  }).listen(port, host, () => console.log(JSON.stringify({ port, mode: 'synthetic-demo-report-host' })));
}
