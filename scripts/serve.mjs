import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const mime = { html:'text/html;charset=utf-8', css:'text/css;charset=utf-8', js:'text/javascript;charset=utf-8', json:'application/json' };
const allowed = new Set(['index.html','styles.css','app.js','model.js','definitions.js','snapshot.json']);
function start() {
  const { values } = parseArgs({options:{port:{type:'string'},host:{type:'string'},strictPort:{type:'boolean'}}});
  const port = Number(values.port ?? process.env.PORT ?? 8000);
  const host = values.host ?? process.env.HOST ?? '127.0.0.1';
  const server = dashboardServer();
  server.listen(port,host,() => console.log('Pay & Prices Across Europe listening on port ' + server.address().port));
}

export function dashboardServer() {
 return createServer(async (request,response) => {
  let url;
  try { url = new URL(request.url,'http://localhost'); }
  catch { response.writeHead(400).end('Invalid URL'); return; }
  const path = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  if (!allowed.has(path) || !['GET','HEAD'].includes(request.method)) {
    response.writeHead(404).end('Not found');
    return;
  }
  const file = fileURLToPath(new URL('../public/' + path,import.meta.url));
  try {
    const info = await stat(file);
    const tag = 'W/"' + info.size + '-' + info.mtimeMs + '"';
    response.setHeader('ETag', tag);
    response.setHeader('Cache-Control', 'no-cache');
    if (request.headers['if-none-match'] === tag) {
      response.writeHead(304).end();
      return;
    }
    response.writeHead(200,{
      'Content-Type':mime[path.split('.').at(-1)], 'Content-Length':info.size,
    });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).on('error',() => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end('File unavailable');
  }
 });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) start();
