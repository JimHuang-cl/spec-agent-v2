// Forwards a local TCP port to a port on the QA iPhone over USB (usbmux), so device.ts can reach the WebDriverAgent
// it launches itself (2026-12-21, run-ios.md › WDA owned by device.ts). Appium forwards the port only when it launches
// WDA; with `appium:webDriverAgentUrl` it does not, and that is what keeps Appium from rebuilding, re-signing or
// uninstalling WDA. Uses Appium's own usbmux client (appium-ios-device), so nothing new is installed.
// Usage: node scripts/wda-forward.ts <udid> [localPort=8200] [devicePort=8100]
// Runs until killed; device.ts starts it detached and finds it again by its command line.
import { createRequire } from 'node:module';
import { createServer, type Socket } from 'node:net';
import { join } from 'node:path';

const [udid, local = '8200', remote = '8100'] = process.argv.slice(2);
if (!udid) { console.error('usage: node scripts/wda-forward.ts <udid> [localPort] [devicePort]'); process.exit(2); }
const req = createRequire(join(process.env.HOME ?? '', '.appium/node_modules/appium-xcuitest-driver/package.json'));
const { utilities } = req('appium-ios-device');

const server = createServer(async (client: Socket) => {
  client.pause();
  let phone: Socket;
  try { phone = await utilities.connectPort(udid, +remote); }
  catch (e) { console.error(`${new Date().toISOString()} connect ${remote} failed: ${String((e as Error)?.message ?? e).slice(0, 160)}`); client.destroy(); return; }
  client.pipe(phone).pipe(client);
  const end = () => { client.destroy(); phone.destroy(); };
  client.on('error', end); phone.on('error', end); client.on('close', end); phone.on('close', end);
  client.resume();
});
server.on('error', e => { console.error(`listen ${local}: ${e.message}`); process.exit(1); });
server.listen(+local, '127.0.0.1', () => console.log(`${new Date().toISOString()} forwarding 127.0.0.1:${local} → ${udid}:${remote}`));
