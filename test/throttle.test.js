import test from 'node:test';
import assert from 'node:assert/strict';
import { Throttle, MultiThrottle, batches, simulate } from '../src/throttle.js';

test('batches split leads by what one call carries', () => {
  const b = batches(Array.from({ length: 2500 }, (_, i) => i), 1000);
  assert.deepEqual(b.map((x) => x.length), [1000, 1000, 500]);
});

test('Throttle never exceeds the limit in any window (fake clock)', async () => {
  let clock = 0;
  const th = new Throttle({ limit: 20, windowMs: 2000, now: () => clock, sleep: async (ms) => { clock += ms; } });
  const times = [];
  for (let i = 0; i < 100; i++) times.push(await th.take());
  for (const t of times) {
    const inWindow = times.filter((x) => x >= t && x < t + 2000).length;
    assert.ok(inWindow <= 20, `window starting at ${t} held ${inWindow}`);
  }
  assert.equal(times[19], 0);
  assert.equal(times[20], 2000);
});

test('lemlist simulation: 2,500 single-lead calls end after 250 s of windows', async () => {
  const r = await simulate('lemlist', 2500, 1, [[20, 2000]]);
  assert.equal(r.calls, 2500);
  assert.equal(r.endMs, 124 * 2000); // call 2,500 is the first of window 125, which starts at 248 s
});

test('Instantly simulation: 2,500 leads is 3 calls, all inside the first second', async () => {
  const r = await simulate('instantly', 2500, 1000, [[100, 1000], [6000, 60000]]);
  assert.equal(r.calls, 3);
  assert.equal(r.endMs, 0);
});

test('MultiThrottle honours the slower limit', async () => {
  let clock = 0;
  const mk = (l, w) => new Throttle({ limit: l, windowMs: w, now: () => clock, sleep: async (ms) => { clock += ms; } });
  const m = new MultiThrottle([mk(2, 1000), mk(3, 10000)]);
  const t = [];
  for (let i = 0; i < 4; i++) t.push(await m.take());
  assert.ok(t[3] >= 10000);
});

test('invalid limits are rejected', () => {
  assert.throws(() => new Throttle({ limit: 0, windowMs: 1000 }));
});
