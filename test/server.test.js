// Uses Node's built-in test runner — no npm packages needed.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { createServer } = require('../server');

let server;
let base;

before(async () => {
  server = createServer();
  await new Promise(resolve => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('GET /health returns ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: 'ok' });
});

test('GET /api/info returns the message and a version', async () => {
  const res = await fetch(`${base}/api/info`);
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.message, 'when system does devops');
  assert.ok(body.version);
});

test('GET /api/info reports the version from version.txt', async () => {
  const expected = fs.readFileSync(path.join(__dirname, '..', 'version.txt'), 'utf8').trim();
  const res = await fetch(`${base}/api/info`);
  const body = await res.json();
  assert.strictEqual(body.version, expected);
});

test('GET / serves the animated page', async () => {
  const res = await fetch(`${base}/`);
  assert.strictEqual(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(await res.text(), /when system does devops/);
});

test('unknown path returns 404', async () => {
  const res = await fetch(`${base}/nope.html`);
  assert.strictEqual(res.status, 404);
});
