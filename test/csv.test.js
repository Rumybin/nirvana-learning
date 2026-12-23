import assert from 'node:assert/strict';
import test from 'node:test';
import { parseCsv, toCsv } from '../js/csv.js';

test('text with commas, quotes and line breaks survives a round trip', () => {
  const rows = [{ name: 'Ayu, "Ay"', note: 'line one\nline two' }, { name: 'Bima', note: '' }];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});

test('cells that look like formulas are written as text', () => {
  assert.match(toCsv([{ name: '=HYPERLINK("http://x")' }]), /"'=HYPERLINK/);
});

test('a byte order mark and blank lines are ignored', () => {
  assert.deepEqual(parseCsv('\ufeffname,score\r\n\r\nAyu,90\r\n'), [{ name: 'Ayu', score: '90' }]);
});
