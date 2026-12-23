'use strict';

/**
 * Local server for the demo: serves dist/ and runs api/demo.js with the Redis emulator, so /demo works without
 * Vercel. Build first (npm run build). Port 4173.
 *
 *   DEMO_PASSCODE=...   the sign-in passcode (default demo-passcode)
 *   DEMO_FAKE_AI=0      call Claude for real (needs ANTHROPIC_API_KEY); by default readings are the matching
 *                       sample's saved reading, so the local server never spends anything. With DEMO_FAKE_AI=0 and
 *                       no ANTHROPIC_API_KEY it behaves like the live site without a key: samples use their saved
 *                       readings, XML is read without AI, and other uploads and questions are refused.
 *   HOST=0.0.0.0        listen on every interface (inside a Docker container, published with -p 127.0.0.1:4173:4173);
 *                       default 127.0.0.1
 */

const fs = require('fs');
const http = require('http');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 4173;
const REDIS_URL = 'https://demo-redis.test';

process.env.DEMO_PASSCODE = process.env.DEMO_PASSCODE || 'demo-passcode';
process.env.KV_REST_API_URL = REDIS_URL;
process.env.KV_REST_API_TOKEN = 'demo-redis-token';
process.env.ADMIN_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || 'demo-dev-server-secret';
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

const { installRedisEmulator } = require('../test_helpers/redis-emulator.js');
installRedisEmulator({ url: REDIS_URL, token: process.env.KV_REST_API_TOKEN });

if (process.env.DEMO_FAKE_AI !== '0') {
  const reading = require('../api/_lib/demo/reading.js');
  const fixtures = require('../api/_lib/demo/fixtures.js');
  process.env.ANTHROPIC_API_KEY = 'sk-demo-fake-not-real';
  reading._setClientFactory(() => ({
    beta: {
      messages: {
        countTokens: async () => ({ input_tokens: 1500 }),
        create: async (params) => {
          if (params.output_config && params.output_config.format) {
            // the request names the file ("file name: bk-3381.pdf"); any other file gets the bk-3381 reading
            const sent = JSON.stringify(params.messages || []);
            const match = fixtures.SAMPLES.find((f) => sent.includes(`file name: ${f.fileName}`));
            const f = match || fixtures.getSample('bk-3381');
            return { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ ...f.reading, text: fixtures.fixtureText(f) }) }] };
          }
          return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'The total is EUR 2,145.81.' }] };
        },
      },
    },
  }));
}

const demoApi = require('../api/demo.js');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.pdf': 'application/pdf',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

// Vercel's handler shape: req.body parsed, res.status(n).json(x)
function shim(req, res, raw) {
  req.query = {};
  if (raw.length) {
    try { req.body = JSON.parse(raw.toString('utf8')); } catch { req.body = undefined; }
  }
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => {
    if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
    return res;
  };
  return demoApi(req, res);
}

function serveFile(res, file) {
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

// Only this machine's own name is served: a page on another site cannot reach the server through a rebinding DNS name.
const ALLOWED_HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);

const server = http.createServer((req, res) => {
  if (!ALLOWED_HOSTS.has(String(req.headers.host || '').toLowerCase())) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    return res.end('Bad host');
  }
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === '/api/demo') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      Promise.resolve(shim(req, res, Buffer.concat(chunks))).catch((err) => {
        console.error('[demo-dev-server]', err && err.name);
        if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'internal_error', message: 'Dev server error.' }));
      });
    });
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname).replace(/\/+$/, '') || '/';
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    return res.end('Bad request');
  }
  if (pathname === '/demo') pathname = '/demo.html';
  const file = path.join(DIST, pathname);
  if (file.startsWith(DIST + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) return serveFile(res, file);
  return serveFile(res, path.join(DIST, 'index.html'));
});

server.listen(PORT, process.env.HOST || '127.0.0.1', () => console.log(`Demo dev server on http://127.0.0.1:${PORT}/demo`));
