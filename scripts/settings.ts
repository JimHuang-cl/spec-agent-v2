// This computer's spec agent v2 settings from the command line (the same as the pages server's Settings page).
// Usage: node scripts/settings.ts          show them
// The seat is not a setting any more (user, 2026-12-10): the team works on 6.25× Team seats only, every usage reading is
// stamped 6.25 and every usage figure is a share of that seat. `settings.ts seat <N>` is refused for any other size.
import { SEAT, settingsFile } from './lib/settings.ts';

const [cmd, value] = process.argv.slice(2);
const fixed = `Usage is shown as a share of a ${SEAT}× Team seat; the seat is fixed.`;
if (cmd === 'seat') {
  if (value !== undefined && Number(value) !== SEAT) { console.error(`The team works on ${SEAT}× seats only: the seat size cannot be set to ${value}.`); process.exit(2); }
  console.log(fixed);
} else if (!cmd) {
  console.log(`${settingsFile()}\n${fixed}`);
} else { console.error('Usage: node scripts/settings.ts'); process.exit(2); }
