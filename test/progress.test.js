import assert from 'node:assert/strict';
import test from 'node:test';
import { formatClock, groupByStop } from '../js/lesson.js';
import { reviewOutput } from '../js/practice.js';
import { newProgress, summarise, toRow } from '../js/progress.js';

const lesson = {
  title: 'Sample',
  questions: [
    { id: 'Q1', stop: 10, level: 'Remember' },
    { id: 'Q2', level: 'Understand' },
    { id: 'Q3', stop: 5, level: 'Remember' },
    { id: 'Q4', stop: 10, level: 'Understand' },
  ],
  cards: [{ id: 'F1' }, { id: 'F2' }],
};

test('questions are grouped by stop, and those without one come last', () => {
  const groups = groupByStop(lesson.questions);
  assert.deepEqual(groups.map(({ time }) => time), [5, 10, Infinity]);
  assert.deepEqual(groups[1].questions.map(({ id }) => id), ['Q1', 'Q4']);
});

test('the score counts first tries only', () => {
  const progress = {
    ...newProgress(),
    tries: { Q1: 1, Q2: 3, Q3: 1 },
    answered: { Q1: true, Q2: true, Q3: true },
  };
  const summary = summarise(lesson, progress);
  assert.equal(summary.firstTry, 2);
  assert.deepEqual(summary.missed.map(({ id }) => id), ['Q2']);
  assert.deepEqual(summary.levels, [
    { level: 'Remember', firstTry: 2, total: 2 },
    { level: 'Understand', firstTry: 0, total: 2 },
  ]);
  assert.equal(toRow(lesson, progress).score_percent, 50);
});

test('an unfinished module is reported as in progress', () => {
  assert.equal(toRow(lesson, newProgress()).status, 'In progress');
});

test('clock labels', () => {
  assert.equal(formatClock(9.9), '0:09');
  assert.equal(formatClock(125), '2:05');
});

test('a minimum output needs a number and a result', () => {
  assert.equal(reviewOutput('some replies').length, 1);
  assert.equal(reviewOutput('attend 2 meetings').length, 1);
  assert.equal(reviewOutput('ikut rapat').length, 2);
  assert.deepEqual(reviewOutput('5 replies'), []);
});
