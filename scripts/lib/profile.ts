// Product profile: what one product's team does differently from the product-neutral skills.
//   library/<product>/product.json            app ids, eCL product names, ticket prefixes, QR form settings, MUI languages
//   library/<product>/profile/preferences.md  the product's standing rules (its part of the team preferences)
//   library/<product>/profile/<skill>.md      that product's rules for one skill; they win over the skill's own text
//   library/<product>/profile/<skill>.<platform>.md   the same, for one platform only (at-conversion.ios.md)
//   library/<product>/profile/at/<platform>/  the product's AT reference on a platform (scripts/at-reference.ts), not a profile text
// The skills stay product-neutral (scripts/skill-lint.ts); `node scripts/profile.ts` prints what applies.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LIBRARY, RESERVED } from './library.ts';

export type PlatformSettings = {
  kc_project?: string;       // Exact Knowledge Center project, never inferred from another platform.
  ecl_product?: string;
  short_prefix?: string;      // eBug Short Description prefix, e.g. PDR-A
  qr_prefix?: string;         // QA Report Test Result prefix (defaults to short_prefix)
  qr_template_id?: number;    // the Standard Report template on this product's TRs
  qr_style?: string;          // a team QR template the qa-report script knows (e.g. phd-a)
  [k: string]: unknown;
};
export type ProductJson = { name?: string; [platform: string]: unknown };

export const profileDir = (product: string) => join(LIBRARY, product, 'profile');

export function products(): string[] {
  if (!existsSync(LIBRARY)) return [];
  return readdirSync(LIBRARY).filter(f => !f.startsWith('.') && !RESERVED.includes(f) && statSync(join(LIBRARY, f)).isDirectory()).sort();
}

export function productJson(product: string): ProductJson | null {
  const p = join(LIBRARY, product, 'product.json');
  if (!existsSync(p)) return null;
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; }
}

/** The product and platform an eCL product name belongs to ("PowerDirector Mobile for Android" → pdr, android). */
export function productByEcl(eclProduct: string): { id: string; platform: string; settings: PlatformSettings } | null {
  for (const id of products()) {
    const j = productJson(id);
    for (const [platform, v] of Object.entries(j ?? {}))
      if (v && typeof v === 'object' && (v as PlatformSettings).ecl_product === eclProduct) return { id, platform, settings: v as PlatformSettings };
  }
  return null;
}

/** Profile files that apply to a skill, in reading order: the product's preferences, then the skill's own file(s).
 *  With a platform, another platform's file (<skill>.<other>.md) is left out: a run reads only its own platform's rules. */
export function profileFiles(product: string, skill?: string, platform?: string): string[] {
  const dir = profileDir(product);
  if (!existsSync(dir)) return [];
  const all = readdirSync(dir).filter(f => f.endsWith('.md')).sort();
  // a skill's rules may be split by platform: <skill>.md for every platform, <skill>.<platform>.md for one (user, 2026-12-08)
  const want = skill ? all.filter(f => f === 'preferences.md' || f === `${skill}.md` || (f.startsWith(`${skill}.`) && f.split('.').length === 3)) : all;
  const mine = (f: string) => { const p = f.split('.'); return !platform || p.length !== 3 || p[1] === platform; };
  return [...want.filter(f => f === 'preferences.md'), ...want.filter(f => f !== 'preferences.md' && mine(f))].map(f => join(dir, f));
}
