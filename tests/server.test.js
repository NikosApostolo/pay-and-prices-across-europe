import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { dashboardServer } from '../scripts/serve.mjs';

test('local dashboard supports fresh and cached requests and only serves app files', async t => {
  const server = dashboardServer().listen(0,'127.0.0.1');
  t.after(() => { server.close(); server.closeAllConnections(); });
  await once(server,'listening');
  const get = (path,options) => fetch('http://127.0.0.1:' + server.address().port + path,options);
  assert.equal((await get('/')).status,200);
  const first = await get('/snapshot.json');
  assert.ok((await first.json()).indicators);
  const tag = first.headers.get('etag');
  assert.ok(tag);
  const cached = await get('/snapshot.json',{headers:{'If-None-Match':tag}});
  assert.equal(cached.status,304);
  assert.equal(await cached.text(),'');
  assert.equal((await get('/snapshot.json',{headers:{'If-None-Match':'"old"'}})).status,200);
  assert.ok((await get('/model.js',{method:'HEAD'})).headers.get('etag'));
  assert.equal((await get('/package.json')).status,404);
  assert.equal((await get('/',{method:'POST'})).status,404);
});
