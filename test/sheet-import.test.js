import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readModuleSheets } from '../js/sheet-import.js';

const questionTab = (...rows) => ({
  sheet: 'questions',
  data: [
    ['question id', 'question', 'option A', 'option B', 'option C', 'option D', 'option E', 'correct option', 'explanation shown after answer'],
    ...rows,
  ],
});

const cardTab = {
  sheet: 'Flashcards',
  data: [['card id', 'front', 'back', 'linked question'], ['F1', 'Front', 'Back', 'Q1, Q8']],
};

test('reads questions and cards from the two tabs', () => {
  const lesson = readModuleSheets([
    questionTab(['Q1', ' How many? ', 3, 5, null, null, null, 'b', 'Five.'], [null, null]),
    cardTab,
  ]);
  assert.deepEqual(lesson.questions, [
    { id: 'Q1', text: 'How many?', options: { A: '3', B: '5' }, answer: 'B', explanation: 'Five.' },
  ]);
  assert.deepEqual(lesson.cards[0].questions, ['Q1', 'Q8']);
});

test('explains what is wrong with the file', () => {
  assert.throws(() => readModuleSheets([cardTab]), /no tab called "questions"/);
  assert.throws(() => readModuleSheets([{ sheet: 'questions', data: [['question id'], ['Q1']] }]), /no column called "question"/);
  assert.throws(
    () => readModuleSheets([questionTab(['Q1', 'Text', 'Yes', 'No', '', '', '', 'E', 'Why']), cardTab]),
    /Q1 has no option/,
  );
});

test('every published module is complete', () => {
  const lesson = JSON.parse(readFileSync(new URL('../modules/pdp.json', import.meta.url)));
  const ids = lesson.questions.map(({ id }) => id);
  assert.equal(new Set(ids).size, 8);
  assert.equal(lesson.cards.length, 16);
  for (const question of lesson.questions) {
    assert.ok(question.options[question.answer], `${question.id} answer`);
    assert.ok(question.explanation, `${question.id} explanation`);
  }
  for (const card of lesson.cards) {
    assert.ok(card.questions.every((id) => ids.includes(id)), `${card.id} link`);
  }
});
