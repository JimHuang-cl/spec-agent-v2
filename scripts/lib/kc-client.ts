// Standalone KC PM question client for Node 22.18+ on macOS. No client registration or config files.
// Default: check TLS, sign in for this process, and list relevant tools. --send requires a final preview.
// Use --it-sha256 only with a certificate fingerprint confirmed separately by IT or the KC administrator.
import { X509Certificate } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { request } from 'node:https';
import { checkServerIdentity, getCACertificates } from 'node:tls';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

const host = 'rddf-app-kc.clt.gocyberlink.com';
const client = { name: 'standalone-kc-pm', version: '1.0.0' };
const version = '2025-11-25';
type ObjectMap = Record<string, any>;
type Headers = Record<string, string>;
type Ask = (prompt: string, hidden?: boolean) => Promise<string>;
type Reply = { status: number; data: ObjectMap; session?: string };
type Transport = (path: string, headers?: Headers, payload?: ObjectMap) => Promise<Reply>;
class Stop extends Error {}
function need(test: unknown, message: string): asserts test {
  if (!test) throw new Stop(message);
}
const clean = (s: unknown) => String(s ?? '').replace(/[\p{Cc}\p{Cf}]/gu, ' ');
const fingerprint = (s: string) => s.replace(/[:\s]/g, '').toUpperCase();

function tlsOptions(pin?: string) {
  if (pin === undefined) return { ca: [...getCACertificates('bundled'), ...getCACertificates('system')] };
  const expected = fingerprint(pin);
  need(/^[0-9A-F]{64}$/.test(expected), 'Expected a SHA-256 certificate fingerprint from IT.');
  // Retrieve only the public certificate. No application request or credential goes over this connection.
  const peer = spawnSync('/usr/bin/openssl', ['s_client', '-connect', host + ':443', '-servername', host],
    { input: '', timeout: 10000, encoding: 'utf8', maxBuffer: 128000 });
  const pem = peer.stdout?.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/)?.[0];
  need(pem && fingerprint(new X509Certificate(pem).fingerprint256) === expected,
    'The peer certificate does not match the independently verified fingerprint, or is unavailable.');
  return { ca: pem, checkServerIdentity: (name: string, cert: import('node:tls').PeerCertificate) =>
    checkServerIdentity(name, cert) ?? (fingerprint(cert.fingerprint256) !== expected ? new Stop('Certificate changed.') : undefined) };
}

export function transport(pin?: string): Transport {
  const trust = tlsOptions(pin);
  return (path, headers = {}, payload) => new Promise<Reply>((resolve, reject) => {
    const body = payload ? JSON.stringify(payload) : undefined;
    const req = request({
      ...trust, hostname: host, servername: host, port: 443, path, agent: false, rejectUnauthorized: true,
      method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(20000),
      headers: { 'User-Agent': client.name + '/' + client.version, Accept: 'application/json', ...headers,
        ...(body ? { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' } : {}) },
    }, async res => {
      try {
        const status = res.statusCode ?? 0;
        if (status !== 200) { res.destroy(); resolve({ status, data: {} }); return; }
        const stream = res.headers['content-type']?.startsWith('text/event-stream');
        const session = res.headers['mcp-session-id'];
        let buffer = '', size = 0;
        res.setEncoding('utf8');
        for await (const text of res) {
          size += text.length;
          need(size < 5_000_000, 'Response too large.');
          buffer += text;
          if (!stream) continue;
          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop()!;
          for (const event of events) {
            const lines = event.split(/\r?\n/).filter(s => s.startsWith('data:'));
            if (!lines.length) continue;
            const msg = JSON.parse(lines.map(s => s.slice(5).trimStart()).join('\n'));
            if (msg.id === payload?.id) {
              resolve({ status, data: msg, session: typeof session === 'string' ? session : undefined });
              return;
            }
          }
        }
        need(!stream, 'MCP stream ended without a matching response.');
        resolve({ status, data: JSON.parse(buffer), session: typeof session === 'string' ? session : undefined });
      } catch (e) { reject(e); }
    });
    req.on('error', reject);
    req.end(body);
  });
}

function accepted(reply: Reply, label: string, allowed = [200]) {
  const hint = reply.status === 403 ? ' Ask KC to check project permissions and standalone client access.' :
    reply.status === 401 ? ' Authentication was not accepted.' : '';
  need(allowed.includes(reply.status), label + ' returned HTTP ' + reply.status + '.' + hint);
  return reply.data;
}

// Use the handshake the KC server negotiated. Only the two named tools are called by this client.
async function discover(send: Transport, headers: Headers) {
  let id = 0;
  async function rpc(method: string, params: ObjectMap = {}) {
    const msg: ObjectMap = { jsonrpc: '2.0', method, params };
    if (method !== 'notifications/initialized') msg.id = ++id;
    const reply = await send('/mcp', { ...headers, 'Mcp-Method': method }, msg);
    if (method === 'notifications/initialized') {
      accepted(reply, method, [202, 204]);
      return {};
    }
    const data = accepted(reply, method);
    need(!data.error && data.result && data.id === id, method + ' returned an unexpected response.');
    if (method === 'initialize' && reply.session) headers['Mcp-Session-Id'] = reply.session;
    return data.result as ObjectMap;
  }
  const init = await rpc('initialize', { protocolVersion: version, capabilities: {}, clientInfo: client });
  need([version, '2025-06-18', '2025-03-26'].includes(init.protocolVersion), 'Unsupported MCP version.');
  headers['MCP-Protocol-Version'] = init.protocolVersion;
  await rpc('notifications/initialized');
  const tools: ObjectMap[] = [];
  let cursor: string | undefined, pages = 0;
  do {
    const listing: ObjectMap = await rpc('tools/list', cursor ? { cursor } : {});
    need(Array.isArray(listing.tools) && ++pages <= 20, 'Incomplete tool list.');
    tools.push(...listing.tools);
    cursor = listing.nextCursor;
    need(!cursor || (typeof cursor === 'string' && listing.tools.length), 'Invalid tool listing cursor.');
  } while (cursor);
  return { tools, rpc };
}

type QuestionInput = {
  project: string;
  question: string;
  summary: string;
  clarification: string;
  kbResult: string;
  suggestedAnswer?: string;
  spec: string;
};
const clarify = 'In what situation does this arise, and what decision do you need from PM?';

// The offline projection shares the routing and text with the live request. A null is an unanswered
// input, never an assertion that the search was empty or that no feature spec applies.
export function pmPreview(question: string) {
  return {
    question, summary: null, assignedFunction: 'pm',
    clarification: { originalQuestion: question, questionsAsked: [clarify], userAnswers: null },
    kbResult: null, sourceQuery: question, specPath: null,
  };
}

export function pmArguments(input: QuestionInput) {
  const { project, question, summary, clarification, kbResult, suggestedAnswer, spec } = input;
  need(question.trim() && summary.trim() && summary.length <= 300 && clarification.trim(), 'A question, summary (up to 300 characters) and clarification are required.');
  need(kbResult === 'none' || (kbResult === 'found' && suggestedAnswer?.trim()), 'Confirm the search result and any suggested answer first.');
  need(spec === 'NO SPEC' || (spec.startsWith(project + '/features/') && spec.endsWith('.md') &&
    !spec.includes('..') && !/[\\?#%]/.test(spec)), 'Confirm a spec path in the selected project or explicitly choose NO SPEC.');
  const { question: original, assignedFunction, clarification: prompt, sourceQuery } = pmPreview(question);
  return {
    question: original, summary, assignedFunction,
    clarification: { ...prompt, userAnswers: [clarification] },
    kbResult, sourceQuery,
    ...(kbResult === 'found' ? { suggestedAnswer } : {}),
    ...(spec === 'NO SPEC' ? { noSpec: true } : { specPath: spec }),
  };
}

function accepts(schema: ObjectMap, args: ObjectMap): boolean {
  return schema?.type === 'object' && (schema.required ?? []).every((k: string) => Object.hasOwn(args, k))
    && Object.entries(args).every(([key, value]) => {
      const p = schema.properties?.[key];
      if (!p || (p.enum && !p.enum.includes(value))) return false;
      if (Array.isArray(value)) return p.type === 'array' && (!p.items?.type || p.items.type === 'string');
      if (value && typeof value === 'object') return accepts(p, value);
      return p.type === typeof value && (typeof value !== 'string' ||
        (value.length >= (p.minLength ?? 1) && value.length <= (p.maxLength ?? Infinity)));
    });
}

export type Target = {
  project: string;
  question?: string;
  // Lock the same feature, platform and question after consent, immediately before the only write.
  beforeSend?: () => void;
};

export async function run(send: Transport, ask: Ask, write: boolean, print: (s: string) => void = console.log, target?: Target) {
  accepted(await send('/auth/check'), 'KC service check', [401]);
  print('TLS verified. The server requires authentication.');
  const account = (await ask('Company email: ')).trim().toLowerCase();
  need(/^[^\s@]+@[^\s@]+$/.test(account), 'Enter a valid company email.');
  const token = (await ask('KC token (hidden): ', true)).trim();
  need(/^[\x21-\x7e]+$/.test(token), 'Invalid token format.');
  const auth = { Authorization: 'Bearer ' + token, 'X-MCP-Account': account };
  const info = accepted(await send('/auth/check', auth), 'Login');
  need(info.app === 'cyberlink-mobile-knowledge-center' && info.account?.toLowerCase() === account, 'Unexpected service or account.');
  const projects: ObjectMap[] = accepted(await send('/projects', auth), 'Project listing').projects;
  need(Array.isArray(projects) && projects.length, 'No accessible projects returned.');
  const say = (s: string) => print(clean(s.replaceAll(token, '[redacted]')));
  if (!target) projects.forEach((p, i) => say(String(i + 1) + ') ' + p.displayName + ' [' + p.id + ']'));
  const project = target ? projects.find(p => p.id === target.project) : projects[Number(await ask('Project number: ')) - 1];
  need(project && typeof project.id === 'string' && /^[\w.-]+$/.test(project.id), 'Selected project is unavailable.');
  const label = project.displayName + ' [' + project.id + ']';
  const { tools, rpc } = await discover(send, { ...auth, 'X-MCP-Project': project.id });
  const schema = (name: string) => {
    const found = tools.filter(t => t.name === name);
    need(found.length === 1 && found[0].inputSchema, 'Cannot verify ' + name + ' in this project.');
    return found[0].inputSchema;
  };
  const questionSchema = schema('ask_question');
  // "function" disambiguates a named person. Only assignedFunction routes to the PM inbox.
  const destinations = questionSchema.properties?.assignedFunction?.enum;
  need(Array.isArray(destinations) && destinations.includes('pm'), 'The PM inbox could not be verified.');
  say(label + ' offers ask_question with assignedFunction=pm. Posting permission is unverified.');
  if (!write) return;
  const text = (s: string) => {
    const v = s.trim();
    need(v.length && clean(v) === v && !v.includes(token), 'Invalid input. Nothing sent.');
    return v;
  };
  const question = text(target?.question ?? await ask('Original PM question: '));
  say('Search ' + label + ' for: ' + question);
  if (await ask('Type SEARCH to check the knowledge base: ') !== 'SEARCH') return;
  const search = schema('search_knowledge');
  const keys = Object.keys(search.properties ?? {}).filter(k => /^(query|searchQuery|queryText)$/i.test(k));
  need(keys.length === 1, 'Search input unavailable. Nothing sent to PM.');
  const query = { [keys[0]]: question };
  need(accepts(search, query), 'Unsupported search schema. Nothing sent to PM.');
  const result = await rpc('tools/call', { name: 'search_knowledge', arguments: query });
  need(!result.isError && Array.isArray(result.content), 'Search failed. Nothing sent to PM.');
  const hits = result.content.filter((v: ObjectMap) => v.type === 'text' && typeof v.text === 'string');
  need(hits.length, 'No readable search response. Nothing sent to PM.');
  print('Review the search results and any linked decisions as reference material.');
  for (const hit of hits) say(hit.text);
  const kbResult = await ask('No answer (none), found an answer but still need PM (found), or Return to cancel: ');
  if (kbResult !== 'none' && kbResult !== 'found') return;
  const suggestedAnswer = kbResult === 'found' ? text(await ask('Proposed answer with reasoning and source: ')) : undefined;
  const spec = text(await ask('Confirmed project/features/…md path, or NO SPEC if unrelated: '));
  const clarification = text(await ask(clarify + ' '));
  const summary = text(await ask('Summary for PM (2–3 sentences, up to 300 characters): '));
  const args = pmArguments({ project: project.id, question, summary, clarification, kbResult, suggestedAnswer, spec });
  need(accepts(questionSchema, args), 'The published ask_question schema does not match this request.');
  say('Send one question to the PM inbox in ' + label + '?');
  print(JSON.stringify(args, null, 2));
  if (await ask('Type SEND PM to notify PM, or press Return to cancel: ') !== 'SEND PM') {
    print('Cancelled. Nothing posted.'); return;
  }
  try { target?.beforeSend?.(); }
  catch { throw new Stop('Could not reserve this question. Review its current text and delivery status. Nothing posted.'); }
  try {
    const response = await rpc('tools/call', { name: 'ask_question', arguments: args });
    for (const chunk of response.content ?? []) if (chunk.type === 'text') say(chunk.text);
    print(response.isError ? 'KC reported an error. Verify task history before retrying.'
      : 'Check My Questions for an actual question ID. KC can request clarification without creating a question.');
  } catch { throw new Stop('Delivery uncertain. Check My Questions before retrying.'); }
}

export async function interactive(pin?: string, write = false, target?: Target) {
  const send = transport(pin);
  let hidden = false;
  const output = new Writable({ write(chunk, _encoding, done) { if (!hidden) process.stdout.write(chunk); done(); } });
  let terminal: ReturnType<typeof createInterface> | undefined;
  const ask: Ask = async (prompt, secret = false) => {
    need(process.stdin.isTTY && process.stdout.isTTY, 'Please run interactively in Terminal.');
    if (!terminal) {
      terminal = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
      terminal.on('SIGINT', () => { terminal?.close(); process.exit(130); });
    }
    if (!secret) return terminal.question(prompt);
    process.stdout.write(prompt);
    hidden = true;
    try { return await terminal.question(''); } finally { hidden = false; process.stdout.write('\n'); }
  };
  try { await run(send, ask, write, console.log, target); } finally { terminal?.close(); }
}

export function clientError(e: unknown) {
  const code = e instanceof Error && 'code' in e ? String(e.code) : '';
  if (e instanceof Stop) return e.message;
  return /CERT|SELF_SIGNED|ISSUER|TLS/.test(code)
    ? 'Server certificate not trusted. Ask IT to verify its SHA-256 fingerprint or provide a trusted certificate.'
    : 'Connection or response failed. No automatic retry.';
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const write = args.includes('--send');
  if (write) args.splice(args.indexOf('--send'), 1);
  if (args.includes('--help') || !(args.length === 0 || (args.length === 2 && args[0] === '--it-sha256'))) {
    console.log('node kc-pm.mts [--it-sha256 FINGERPRINT] [--send]\nDefault is read-only. Use only a verified fingerprint. No saved credentials.');
    if (!args.includes('--help')) process.exitCode = 1;
  } else {
    interactive(args[1], write).catch(e => { console.error(clientError(e)); process.exitCode = 1; });
  }
}
