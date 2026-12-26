import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isCaught } from '../scripts/verdict.mjs';

const run = (c1, c2) => [{ title: 'C1 - Save', state: c1 }, { title: 'C2 - Others', state: c2 }];
const healthy = run('passed', 'passed');

test('a bug is caught only when its own scenario fails', () => {
  assert.equal(isCaught(healthy, run('failed', 'passed'), 'C1'), true);
  assert.equal(isCaught(healthy, run('passed', 'failed'), 'C1'), false);
  assert.equal(isCaught(healthy, healthy, 'C1'), false);
});

test('a broken run is an error, never a missed bug', () => {
  const broken = [{ title: 'An uncaught error was detected outside of a test', state: 'failed' }];
  assert.throws(() => isCaught(healthy, broken, 'C1'), /not valid/);
  assert.throws(() => isCaught(healthy, [], 'C1'), /not valid/);
});
