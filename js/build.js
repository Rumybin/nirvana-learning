import { saveDraft } from './drafts.js';
import { formatClock } from './lesson.js';
import { readModuleSheets } from './sheet-import.js';

const source = document.querySelector('.source');
const details = document.querySelector('.details');
const placing = document.querySelector('.placing');
const video = placing.querySelector('video');
const rowTemplate = document.querySelector('#question-row');

let lesson = null;
let videoFile = null;

const say = (step, text) => {
  step.querySelector('.message').textContent = text;
};

function countLevels() {
  const counts = Object.groupBy(lesson.questions, ({ level }) => level);
  const parts = Object.entries(counts).map(([level, questions]) => `${questions.length} ${level}`);
  const note = counts.Apply || counts.Analyse ? '' : ' Nothing here asks members to apply what they learned yet.';
  placing.querySelector('.level-count').textContent = `Levels: ${parts.join(', ')}.${note}`;
}

function showQuestion(question) {
  const row = rowTemplate.content.cloneNode(true).querySelector('li');
  const button = row.querySelector('.place');
  const label = () => {
    button.textContent = question.stop === undefined ? 'Ask here' : `Asked at ${formatClock(question.stop)}`;
    button.classList.toggle('is-placed', question.stop !== undefined);
  };
  row.querySelector('p').textContent = question.text;
  button.addEventListener('click', () => {
    if (question.stop === undefined) question.stop = Math.round(video.currentTime * 10) / 10;
    else delete question.stop;
    label();
  });
  row.querySelector('select').addEventListener('change', (event) => {
    question.level = event.target.value;
    countLevels();
  });
  label();
  return row;
}

function showPlacing() {
  placing.hidden = !(lesson && videoFile);
  if (placing.hidden) return;
  placing.querySelector('.question-list').replaceChildren(...lesson.questions.map(showQuestion));
  countLevels();
}

async function readWorkbook(blob) {
  const { questions, cards } = readModuleSheets(await readXlsxFile(blob));
  lesson = { questions: questions.map((question) => ({ ...question, level: 'Remember' })), cards };
  say(source, `${questions.length} questions and ${cards.length} cards are ready.`);
  showPlacing();
}

async function download(link) {
  const [, id] = link.match(/\/spreadsheets\/d\/([\w-]+)/) ?? [];
  if (!id) throw new Error('That is not a Google Sheets link.');
  const response = await fetch(`https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`).catch(() => null);
  if (!response?.ok) {
    throw new Error('This sheet is not open to anyone with the link. Download it as .xlsx and choose that file instead.');
  }
  return response.blob();
}

async function read(getBlob) {
  say(source, 'Reading…');
  try {
    await readWorkbook(await getBlob());
  } catch (error) {
    say(source, error.message);
  }
}

function finishedLesson(videoSource) {
  return { title: details.querySelector('[name="title"]').value.trim() || 'Untitled module', video: { src: videoSource }, ...lesson };
}

source.addEventListener('submit', (event) => {
  event.preventDefault();
  read(() => download(source.elements.link.value));
});

source.querySelector('[type="file"]').addEventListener('change', (event) => read(async () => event.target.files[0]));

details.querySelector('[type="file"]').addEventListener('change', (event) => {
  [videoFile] = event.target.files;
  say(details, videoFile.name);
  video.src = URL.createObjectURL(videoFile);
  showPlacing();
});

video.addEventListener('error', () => {
  say(details, 'This browser cannot play that video. Convert it to MP4 (H.264) first, then choose it again.');
});

placing.querySelector('[data-action="preview"]').addEventListener('click', async () => {
  await saveDraft(finishedLesson(''), videoFile);
  localStorage.removeItem('nirvana-learning:draft');
  location.href = './?module=draft';
});

placing.querySelector('[data-action="download"]').addEventListener('click', () => {
  const name = finishedLesson('').title.toLowerCase().replace(/\W+/g, '-');
  const file = new Blob([JSON.stringify(finishedLesson(`media/${name}.mp4`), null, 2)], { type: 'application/json' });
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: `${name}.json` });
  link.click();
});
