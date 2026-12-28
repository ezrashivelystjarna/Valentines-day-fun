// Run: node --test
import { test } from 'node:test';
import assert from 'node:assert';
import worker, { parseRange } from '../worker/index.js';
import { FILES } from '../scripts/make-site.mjs';

const data = new Uint8Array(1000).map((_, i) => i % 251);
const env = { ASSETS: { fetch: async r => (assert.equal(r.headers.get('Range'), null),
  new Response(data, { headers: { 'Content-Type': 'audio/mpeg', ETag: '"a"' } })) } };
const ask = headers => worker.fetch(new Request('https://x.test/assets/audio/a.mp3', { headers }), env);

test('ranges are read correctly', () => {
  assert.deepEqual(parseRange('bytes=0-1', 1000), { start: 0, end: 1 });
  assert.deepEqual(parseRange('bytes=990-', 1000), { start: 990, end: 999 });
  assert.deepEqual(parseRange('bytes=-10', 1000), { start: 990, end: 999 });
  assert.deepEqual(parseRange('bytes=0-9999', 1000), { start: 0, end: 999 });
  assert.equal(parseRange('bytes=1000-', 1000), false);
  assert.equal(parseRange('bytes=5-2', 1000), null);
  assert.equal(parseRange('bytes=0-1,4-5', 1000), null);
});
test('a part comes back as a part', async () => {
  const r = await ask({ Range: 'bytes=10-19' });
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('Content-Range'), 'bytes 10-19/1000');
  assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], [...data.slice(10, 20)]);
});
test('without a range the whole file comes back', async () => {
  const r = await ask({});
  assert.equal(r.status, 200);
  assert.equal((await r.arrayBuffer()).byteLength, 1000);
});
test('a changed file is sent whole, and an impossible part is refused', async () => {
  assert.equal((await ask({ Range: 'bytes=0-1', 'If-Range': '"old"' })).status, 200);
  assert.equal((await ask({ Range: 'bytes=5000-' })).status, 416);
});
test('no private list, photo or document is published', () => {
  for (const f of FILES) assert.doesNotMatch(f, /\.(csv|xlsx|jpe?g|md|txt|ps1)$/i);
});
