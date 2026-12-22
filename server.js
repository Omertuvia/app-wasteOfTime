// Tiny zero-dependency web server for the "when system does devops" CI/CD playground.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;

// The app version lives in version.txt — edit it by hand, push, and watch the deploy.
function readVersion() {
  try {
    return fs.readFileSync(path.join(__dirname, 'version.txt'), 'utf8').trim() || 'unknown';
  } catch {
    return 'unknown';
  }
}
const APP_VERSION = readVersion();
const STARTED_AT = new Date().toISOString();

const PUBLIC_DIR = path.join(__dirname, 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/health') {
    return sendJson(res, 200, { status: 'ok' });
  }

  if (url.pathname === '/api/info') {
    return sendJson(res, 200, {
      message: 'when system does devops',
      version: APP_VERSION,
      startedAt: STARTED_AT,
      hostname: require('os').hostname(),
    });
  }

  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const filePath = path.join(PUBLIC_DIR, path.normalize(file));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    return sendJson(res, 403, { error: 'forbidden' });
  }

  fs.readFile(filePath, (err, data) => {
    if (err) return sendJson(res, 404, { error: 'not found' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  });
}

function createServer() {
  return http.createServer(handler);
}

if (require.main === module) {
  createServer().listen(PORT, () => {
    console.log(`pipelines-app v${APP_VERSION} listening on http://localhost:${PORT}`);
  });
}

module.exports = { createServer };
