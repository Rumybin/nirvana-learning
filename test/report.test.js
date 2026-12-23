import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseCsv } from '../js/csv.js';
import { averageScore, countMissed, mergeRows } from '../js/report.js';

const row = (values) => ({
  id: '1',
  module: 'PDP',
  name: 'A',
  department: 'TIM',
  answered: '8',
  cards_known: '0',
  score_percent: '50',
  needed_more_tries: '',
  action_step: '',
  ...values,
});

test('a second file from the same member replaces the first', () => {
  const merged = mergeRows([row({ answered: '3' }), row({ cards_known: '16' }), row({ id: '2', department: 'BD' })]);
  assert.deepEqual(merged.map(({ id }) => id), ['2', '1']);
  assert.equal(merged[1].cards_known, '16');
});

test('an older file never overwrites newer work', () => {
  assert.equal(mergeRows([row({ answered: '8' }), row({ answered: '3' })])[0].answered, '8');
});

test('questions are ranked by how many members missed them', () => {
  const rows = [row({ needed_more_tries: 'Q1 Q7' }), row({ needed_more_tries: 'Q7' })];
  assert.deepEqual(countMissed(rows), [{ id: 'Q7', members: 2 }, { id: 'Q1', members: 1 }]);
});

test('average score', () => {
  assert.equal(averageScore([row({ score_percent: '50' }), row({ score_percent: '75' })]), 63);
});

test('the sample file has the columns a member download has', async () => {
  const { newProgress, toRow } = await import('../js/progress.js');
  const [sample] = parseCsv(readFileSync(new URL('../sheet/sample-progress.csv', import.meta.url), 'utf8'));
  const download = toRow({ title: '', questions: [], cards: [] }, newProgress());
  assert.deepEqual(Object.keys(sample), Object.keys(download));
});
