// This computer's spec agent v2 settings (user, 2026-11-17): what belongs to the person and account working here, not to a
// table, so it stays outside the repo in ~/.spec-agent-v2/settings.json (SPEC_AGENT_V2_SETTINGS overrides the path, for tests).
// The seat is fixed (user, 2026-12-10): the team works on 6.25× Team seats only, so SEAT is the one size, every new
// usage reading is stamped with it and every usage figure is shown as a share of it. Seat sizes saved in the file
// before that date (the picker of 2026-11-17) are still read, as history only: no new reading uses them.
import { STATE_HOME } from './legacy-names.ts';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type SeatEntry = { at: string; seat: number; note?: string };
export type Settings = { seats: SeatEntry[] };

export const settingsFile = () => process.env.SPEC_AGENT_V2_SETTINGS || join(STATE_HOME, 'settings.json');

export function readSettings(): Settings {
  const f = settingsFile();
  try {
    const s = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
    const seats = Array.isArray(s.seats) ? s.seats.filter((e: any) => e && Number(e.seat) > 0 && Date.parse(e.at)) : [];
    return { ...s, seats: seats.sort((a: SeatEntry, b: SeatEntry) => Date.parse(a.at) - Date.parse(b.at)) };
  } catch { return { seats: [] }; }
}

/** The seat every usage reading is taken on and every usage figure is a share of: a 6.25× Team seat, the only size. */
export const SEAT = 6.25;
