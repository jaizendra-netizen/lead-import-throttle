import test from 'node:test';
import assert from 'node:assert/strict';
import { importCalls, minSeconds, instantlyPlan, lemlistPlan, buildPlan, formatDuration } from '../src/plan.js';

test('Instantly takes up to 1,000 leads per call, lemlist one', () => {
  assert.equal(importCalls('instantly', 2500), 3);
  assert.equal(importCalls('instantly', 1000), 1);
  assert.equal(importCalls('lemlist', 2500), 2500);
  assert.equal(importCalls('instantly', 0), 0);
});

test('lemlist: 20 requests per 2 seconds means 2,500 calls take at least 250 s', () => {
  assert.equal(minSeconds('lemlist', 2500), 250);
  assert.equal(minSeconds('lemlist', 20), 2);
  assert.equal(minSeconds('lemlist', 21), 4);
});

test('Instantly: 100 a second and 6,000 a minute, 3 calls is 1 second', () => {
  assert.equal(minSeconds('instantly', 3), 1);
  assert.equal(minSeconds('instantly', 6000), 60);
});

test('Instantly plan picks the smallest plan covering emails AND uploaded contacts', () => {
  assert.equal(instantlyPlan(4000, 900, 'monthly').plan, 'Growth');
  assert.equal(instantlyPlan(4000, 1500, 'monthly').plan, 'Hyper Growth');
  assert.equal(instantlyPlan(4000, 900, 'annual').price, 37.6);
  assert.equal(instantlyPlan(600000, 10, 'monthly').plan, null);
});

test('lemlist Email tiers and the unstated middle', () => {
  assert.equal(lemlistPlan(50000, 3, false, 'monthly').price, 69);
  assert.equal(lemlistPlan(50000, 3, false, 'annual').price, 55);
  assert.equal(lemlistPlan(80000, 1, false, 'monthly').price, 89);
  assert.match(lemlistPlan(500000, 1, false, 'annual').note, /not stated/);
  assert.equal(lemlistPlan(2000000, 1, false, 'annual').plan, null);
});

test('lemlist Multichannel is per user', () => {
  assert.equal(lemlistPlan(0, 4, true, 'annual').price, 87 * 4);
  assert.equal(lemlistPlan(0, 2, true, 'monthly').price, 218);
});

test('duplicates note and billing validation', () => {
  const p = buildPlan({ leads: 100, emailsPerMonth: 1000, duplicates: 7 });
  assert.match(p.notes[0], /7 duplicate/);
  assert.throws(() => instantlyPlan(1, 1, 'weekly'));
  assert.throws(() => importCalls('instantly', -1));
});

test('formatDuration', () => {
  assert.equal(formatDuration(45), '45 s');
  assert.equal(formatDuration(250), '4 min 10 s');
  assert.equal(formatDuration(4000), '1 h 6 min');
});
