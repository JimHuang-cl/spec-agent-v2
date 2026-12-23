// Send a file of the library (a screenshot, a board, its small copy) from a page's server: streamed, not read whole
// into memory first (a run's PNGs are around 1 MB each and a results page asks for dozens at once), and with its
// date, so a browser that has it already is answered 304 with no bytes when it asks again (user, 2026-12-21).
import { createReadStream, statSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';

export function sendFile(req: IncomingMessage, res: ServerResponse, file: string, type: string, cache: string, extra: Record<string, string> = {}) {
  const st = statSync(file), mod = new Date(Math.floor(st.mtimeMs / 1000) * 1000).toUTCString();
  if (req.headers['if-modified-since'] === mod) { res.writeHead(304, { 'cache-control': cache, 'last-modified': mod, ...extra }); res.end(); return; }
  res.writeHead(200, { 'content-type': type, 'content-length': st.size, 'cache-control': cache, 'last-modified': mod, ...extra });
  if (req.method === 'HEAD') { res.end(); return; }
  // a file that goes away mid-send (a run folder being tidied) ends the answer; the page asks again
  createReadStream(file).on('error', () => res.destroy()).pipe(res);
}
