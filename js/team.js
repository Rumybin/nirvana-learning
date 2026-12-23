import { downloadCsv, parseCsv } from './csv.js';
import { loadLesson } from './lesson.js';
import { averageScore, countMissed, mergeRows } from './report.js';

const report = document.querySelector('.report');
const message = document.querySelector('.message');
const lesson = await loadLesson('pdp');
let rows = [];
let isSample = false;

function cell(label, text) {
  const td = document.createElement('td');
  td.dataset.label = label;
  td.textContent = text;
  return td;
}

function showMember(row) {
  const tr = document.createElement('tr');
  tr.append(
    cell('Name', row.name),
    cell('Department', row.department),
    cell('Status', row.status === 'Finished' ? `Finished ${row.finished.slice(0, 10)}` : `${row.answered} of ${row.questions} answered`),
    cell('Score', `${row.score_percent}%`),
    cell('Cards known', `${row.cards_known} of ${row.cards}`),
    cell('Action step', row.action_step || 'Not written yet'),
  );
  tr.classList.toggle('is-open', row.status !== 'Finished');
  return tr;
}

function showMissed({ id, members }) {
  const item = document.createElement('li');
  const question = lesson.questions.find((entry) => entry.id === id);
  item.append(
    Object.assign(document.createElement('span'), { textContent: question ? question.text : id }),
    Object.assign(document.createElement('b'), { textContent: `${members} of ${rows.length}` }),
  );
  item.style.setProperty('--share', members / rows.length);
  return item;
}

function render() {
  const finished = rows.filter(({ status }) => status === 'Finished');
  const figures = {
    finished: `${finished.length} of ${rows.length}`,
    score: finished.length ? `${averageScore(finished)}%` : 'None yet',
    steps: `${rows.filter((row) => row.action_step).length} of ${rows.length}`,
  };
  for (const [name, value] of Object.entries(figures)) {
    report.querySelector(`[data-figure="${name}"]`).textContent = value;
  }
  report.querySelector('.missed-questions ol').replaceChildren(...countMissed(rows).slice(0, 5).map(showMissed));
  report.querySelector('tbody').replaceChildren(...rows.map(showMember));
  report.hidden = false;
}

function add(texts) {
  const added = texts.flatMap(parseCsv);
  if (!added.length || !added.every((row) => 'needed_more_tries' in row)) {
    message.textContent = 'That is not a progress file from this site.';
    return;
  }
  rows = mergeRows([...rows, ...added]);
  message.textContent = '';
  render();
}

document.querySelector('.drop input').addEventListener('change', async (event) => {
  if (isSample) {
    rows = [];
    report.hidden = true;
  }
  isSample = false;
  add(await Promise.all(Array.from(event.target.files, (file) => file.text())));
  event.target.value = '';
});

document.querySelector('[data-action="sample"]').addEventListener('click', async () => {
  rows = [];
  isSample = true;
  add([await (await fetch('sheet/sample-progress.csv')).text()]);
  message.textContent = 'These are made-up members.';
});

document.querySelector('[data-action="download"]').addEventListener('click', () => {
  downloadCsv('team-progress.csv', rows);
});
