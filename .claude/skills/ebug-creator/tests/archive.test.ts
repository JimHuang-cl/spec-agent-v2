import test from 'node:test';import assert from 'node:assert/strict';
import {zipMembers} from '../scripts/archive.ts';import {syntheticZip} from './zip-fixture.ts';
test('ZIP reader returns exact stored and deflated original bytes',()=>{
  for(const deflate of [false,true]){const bytes=Buffer.from('original\r\n原始資料\u0000');const members=zipMembers(syntheticZip([['folder/媒體.bin',bytes]],deflate));assert.deepEqual(members.get('folder/媒體.bin'),bytes);}
});
test('ZIP reader rejects unsafe, duplicate, corrupted and truncated members',()=>{
  for(const name of ['../escape','C:/escape','/escape','dir\\escape'])assert.throws(()=>zipMembers(syntheticZip([[name,Buffer.from('x')]])),/Unsafe/);
  assert.throws(()=>zipMembers(syntheticZip([['A',Buffer.from('x')],['a',Buffer.from('y')]])),/Duplicate/);
  const damaged=syntheticZip([['a',Buffer.from('original')]]);damaged[31]^=1;assert.throws(()=>zipMembers(damaged),/integrity/);
  assert.throws(()=>zipMembers(damaged.subarray(0,-1)),/end record/);
});
test('ZIP reader rejects conflicting encryption/local flags and split-volume entries',()=>{
 const local=syntheticZip([['a',Buffer.from('x')]]);local.writeUInt16LE(1,6);assert.throws(()=>zipMembers(local),/local entry mismatch/);
 const split=syntheticZip([['a',Buffer.from('x')]]);const central=split.indexOf(Buffer.from('504b0102','hex'));split.writeUInt16LE(1,central+34);assert.throws(()=>zipMembers(split),/Unsupported/);
});
