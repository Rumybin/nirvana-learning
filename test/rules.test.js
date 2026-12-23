import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { daysBetween, isLowTwice, isReady, summarise, toMessage } from '../data-center/rules.js';

const board = JSON.parse(readFileSync(new URL('../data-center/sample.json', import.meta.url)));

test('one low month is not a flag, two in a row are', () => {
  assert.equal(isLowTwice([80, 60], 1), false);
  assert.equal(isLowTwice([64, 60], 1), true);
  assert.equal(isLowTwice([60, 64, 80], 2), false);
});

test('a department is ready only when nothing is missing', () => {
  assert.equal(isReady({ missing: [{ PDP: 0 }] }, 0), true);
  assert.equal(isReady({ missing: [{ PDP: 1 }] }, 0), false);
});

test('days until a deadline', () => {
  assert.equal(daysBetween('2027-03-24', '2027-03-28'), 4);
});

test('every sample department has one decision for every month', () => {
  assert.equal(board.departments.length, 9);
  for (const { name, decisions, kpi } of board.departments) {
    assert.equal(decisions.length, board.months.length, name);
    assert.equal(kpi.values.length, board.months.length, name);
    for (const decision of decisions) {
      assert.ok(decision.problem && decision.action && decision.output && decision.owner && decision.due, name);
    }
  }
});

test('month summary and the message for the group chat', () => {
  const summary = summarise(board.departments, 2);
  assert.deepEqual(summary, { ready: 3, low: 5, finished: 7, total: 9 });
  assert.equal(toMessage(board.departments, 2, 'March 2027').split('\n\n').length, 10);
});
