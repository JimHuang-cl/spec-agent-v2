import { createHash, randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';

const [destination] = process.argv.slice(2);
if (!destination) throw new Error('Usage: node scripts/inline-evidence-capture.mjs NEW-output-directory');
const output = resolve(destination);
const route = '/' + randomBytes(24).toString('hex');
const limit = 32 * 1024 * 1024;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
let busy = false;
let origin;
const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (request.url !== route || request.headers.host !== new URL(origin).host) {
    response.writeHead(404).end();
    return;
  }
  if (request.method === 'GET') {
    response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; form-action 'self'; frame-ancestors 'none'"
    }).end('<form method="post" enctype="text/plain"><label>Capture JSON<textarea name="capture"></textarea></label><button>Save locally</button></form>');
    return;
  }
  if (request.method !== 'POST' || request.headers.origin !== origin ||
      !request.headers['content-type']?.startsWith('text/plain') || busy) {
    response.writeHead(403).end();
    return;
  }
  busy = true;
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of request) {
      bytes += chunk.length;
      if (bytes > limit) throw new Error('Capture exceeds size limit');
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks).toString('utf8');
    if (!body.startsWith('capture=')) throw new Error('Missing capture');
    const capture = JSON.parse(body.slice(8));
    const { sourceUrl, html, originals } = capture;
    const source = new URL(sourceUrl);
    if (source.origin !== 'https://ecl.cyberlink.com' ||
        source.pathname.toLowerCase() !== '/if3/data/download' ||
        !source.searchParams.get('o')?.startsWith('iForm/') ||
        !/<\/html>\s*$/i.test(html) || !/^<html[\s>]/i.test(html) ||
        !Array.isArray(originals) || originals.length < 1 || originals.length > 100) {
      throw new Error('Invalid attachment source, HTML or original image list');
    }
    const images = originals.map(({ caption, src }, index) => {
      if (typeof caption !== 'string' || !caption.trim() || typeof src !== 'string' ||
          !src.startsWith('data:image/jpeg;base64,') || !html.includes(src)) {
        throw new Error('Original must be an embedded JPEG from the captured page');
      }
      const encoded = src.slice('data:image/jpeg;base64,'.length);
      const data = Buffer.from(encoded, 'base64');
      if (data.toString('base64') !== encoded || data.length < 5 ||
          !data.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ||
          !data.subarray(-2).equals(Buffer.from([255, 217]))) throw new Error('Invalid JPEG bytes');
      return { data, caption, name: 'original-' + (index + 1) + '.jpg', sha256: sha256(data) };
    });
    await mkdir(output);
    await writeFile(join(output, 'old-dom.html'), html, { flag: 'wx' });
    for (const { data, name } of images) await writeFile(join(output, name), data, { flag: 'wx' });
    await writeFile(join(output, 'capture.json'), JSON.stringify({
      sourceUrl, method: 'inline-browser-dom', domSha256: sha256(html),
      originals: images.map(({ name, caption, sha256 }) => ({ name, caption, sha256 }))
    }, null, 2) + '\n', { flag: 'wx' });
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Saved locally');
    console.log(JSON.stringify({ output, originals: images.length }));
  } catch (error) {
    response.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Capture rejected');
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    clearTimeout(expiration);
    server.close();
    server.closeIdleConnections();
  }
});
const expiration = setTimeout(() => { server.closeAllConnections(); server.close(); process.exitCode = 1; }, 120_000);
server.listen(0, '127.0.0.1', () => {
  origin = 'http://127.0.0.1:' + server.address().port;
  console.log(origin + route);
});
