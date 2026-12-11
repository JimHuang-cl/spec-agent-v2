import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const ROOT = join(import.meta.dirname, '..', '..');
for (const id of ['creator', 'desktop-verify', 'desktop-recording']) {
  test(`${id}: CLI dependency detection does not claim agent-only checks passed`, () => {
    const result = spawnSync(process.execPath, [join(ROOT, 'scripts', 'capabilities.ts'), id, '--json'], {
      cwd: ROOT, encoding: 'utf8', timeout: 30_000,
    });
    assert.equal(result.status, 0, result.stderr);
    const { capabilities } = JSON.parse(result.stdout), capability = capabilities[0];
    assert.equal(capabilities.length, 1);
    assert.equal(capability.id, id);
    assert.equal(capability.ready, false);
    assert.ok(capability.verification_needed.length > 0);
    assert.ok(!capability.missing.some((check: { id: string }) => ['adb', 'appium'].includes(check.id)));
  });
}
