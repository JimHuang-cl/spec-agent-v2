import assert from 'node:assert/strict';
import { test } from 'node:test';
import { containsCredential } from '../lib/git-secrets.ts';

const aws = 'AKIA' + 'A'.repeat(16);
const image = `<img src="data:image/png;base64,AAAA${aws}AAAA">`;

test('encoded image bytes do not produce credential false positives', () => {
  assert.equal(containsCredential(image), false);
  assert.equal(containsCredential(image.replace('image/png', 'image/svg+xml')), false);
});

test('credentials before or after an inline image are still checked', () => {
  const credential = 'ghp_' + 'x'.repeat(36);
  assert.equal(containsCredential(credential + image), true);
  assert.equal(containsCredential(image + credential), true);
});

test('ordinary text, assignments and non-image data URLs retain credential checks', () => {
  assert.equal(containsCredential(aws), true);
  assert.equal(containsCredential(['password', '=', '"', 'example-value', '"'].join('')), true);
  assert.equal(containsCredential('data:text/plain;base64,' + aws), true);
  assert.equal(containsCredential('No credentials here.'), false);
});
