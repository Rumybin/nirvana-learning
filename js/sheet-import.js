const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const clean = (value) => String(value ?? '').trim();

function toObjects([header, ...rows]) {
  const keys = header.map((cell) => clean(cell).toLowerCase());
  return rows
    .map((row) => Object.fromEntries(keys.map((key, i) => [key, clean(row[i])])))
    .filter((row) => Object.values(row).some(Boolean));
}

function readTab(sheets, name, columns) {
  const tab = sheets.find(({ sheet }) => clean(sheet).toLowerCase() === name);
  if (!tab) throw new Error(`The file has no tab called "${name}".`);
  const rows = toObjects(tab.data);
  if (!rows.length) throw new Error(`The "${name}" tab is empty.`);
  const missing = columns.filter((column) => !(column in rows[0]));
  if (missing.length) throw new Error(`The "${name}" tab has no column called "${missing.join('", "')}".`);
  return rows;
}

function toQuestion(row) {
  const options = LETTERS.map((letter) => [letter, row[`option ${letter.toLowerCase()}`]]);
  const question = {
    id: row['question id'],
    text: row.question,
    options: Object.fromEntries(options.filter(([, text]) => text)),
    answer: row['correct option'].toUpperCase(),
    explanation: row['explanation shown after answer'],
  };
  if (!question.options[question.answer]) {
    throw new Error(`${question.id} has no option that matches its correct answer "${question.answer}".`);
  }
  return question;
}

const toCard = (row) => ({
  id: row['card id'],
  front: row.front,
  back: row.back,
  questions: row['linked question'].split(/[\s,]+/).filter(Boolean),
});

// Reads the two tabs every module spreadsheet has: "questions" and "flashcards".
export function readModuleSheets(sheets) {
  return {
    questions: readTab(sheets, 'questions', [
      'question id',
      'question',
      'correct option',
      'explanation shown after answer',
    ]).map(toQuestion),
    cards: readTab(sheets, 'flashcards', ['card id', 'front', 'back', 'linked question']).map(toCard),
  };
}
