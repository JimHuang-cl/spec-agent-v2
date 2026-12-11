import test from 'node:test';
import assert from 'node:assert/strict';
import { healthProblems, type Health } from '../scripts/recording-health.ts';

const now = Date.parse('2026-10-16T10:00:00Z');
const valid: Health = {observed_at:new Date(now).toISOString(), elapsed_seconds:10, recorder_pid:123,
  process_alive:true, total_bytes:10000, last_growth_elapsed_seconds:10, free_bytes:10 * 1024 ** 3,
  segment_count:1, rectangle:{x:0,y:0,width:1920,height:1080}};
test('live capture admits contained target and fails closed on dead, stale, frozen or low disk capture', () => {
  assert.deepEqual(healthProblems(valid, now, {x:0,y:0,width:1920,height:1080}), []);
  for (const changes of [{process_alive:false}, {observed_at:'invalid'}, {elapsed_seconds:16},
    {free_bytes:1024}, {free_bytes:NaN}, {total_bytes:0}]) {
    assert.ok(healthProblems({...valid,...changes}, now).length);
  }
  assert.ok(healthProblems(valid, now + 6000).length);
});
test('geometry catches omitted titlebar pixels and disk budget includes projected capture growth', () => {
  assert.match(healthProblems({...valid,rectangle:{x:0,y:23,width:1920,height:1057}},now,{x:0,y:0,width:1920,height:1080}).join(), /rectangle/);
  assert.match(healthProblems({...valid,total_bytes:1024 ** 3},now).join(), /disk/);
});
