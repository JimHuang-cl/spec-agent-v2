// The passcode that can guard `pages.ts --lan` (user, 2026-11-06; optional 2026-12-22: none unless --passcode sets
// one, or the hub's setting holds one). Other computers enter it once; a cookie then keeps them in across restarts. This computer never needs it. The pages travel over plain http: it keeps people on the network
// out, it is not encryption.
import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'spec_agent_v2_session';

const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
export const passcodeMatches = (given: string, passcode: string) => same(given.trim().toLowerCase(), passcode.trim().toLowerCase());
export const sessionOf = (passcode: string) => createHmac('sha256', passcode.trim().toLowerCase()).update('spec-agent-v2-pages').digest('hex');

export function hasSession(cookies: string | undefined, session: string): boolean {
  for (const c of (cookies ?? '').split(';')) { const [k, v] = c.trim().split('='); if (k === COOKIE && v && same(v, session)) return true; }
  return false;
}

// where to go after signing in: a path on this server only
export const safeNext = (next: string | null | undefined) => next && /^\/(?![/\\])/.test(next) ? next : '/';

// a wrong try is counted per address; the fifth in a row closes it for a minute
export function attempts(limit = 5, lockMs = 60_000) {
  const seen = new Map<string, { n: number; until: number }>();
  return {
    locked: (who: string, now = Date.now()) => (seen.get(who)?.until ?? 0) > now,
    failed(who: string, now = Date.now()) { const s = seen.get(who) ?? { n: 0, until: 0 }; s.n++; if (s.n >= limit) { s.n = 0; s.until = now + lockMs; } seen.set(who, s); },
    passed(who: string) { seen.delete(who); },
  };
}
