import { setUpPractice } from './action-step.js';
import { setUpCards } from './cards.js';
import { groupByStop, loadLesson } from './lesson.js';
import { downloadCsv } from './csv.js';
import { clearProgress, loadProgress, saveProgress, toRow } from './progress.js';
import { setUpResult } from './result.js';
import { sendRow, sendsToSheet } from './send.js';
import { setUpWatch } from './watch.js';

const lessonId = new URLSearchParams(location.search).get('module') ?? 'pdp';

function setUpStart({ lesson, progress, save, open, report }) {
  const screen = document.querySelector('[data-screen="start"]');
  const form = screen.querySelector('form');
  const [script, caps] = lesson.heading ?? ['', lesson.title];

  screen.querySelector('.lockup').classList.toggle('is-plain', !script);
  document.title = `${lesson.title} · Nirvana Learning`;
  screen.querySelector('[data-title-script]').textContent = script;
  screen.querySelector('[data-title-caps]').textContent = caps;
  screen.querySelector('[data-count="stops"]').textContent =
    `${groupByStop(lesson.questions).length} stops, ${lesson.questions.length} questions`;
  screen.querySelector('[data-count="cards"]').textContent = `${lesson.cards.length} flashcards`;
  form.querySelector('.join-note').textContent = sendsToSheet
    ? 'Your name, department, and result go to the TIM progress sheet when you finish.'
    : 'Your answers stay on this device until you download them.';

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    Object.assign(progress, Object.fromEntries(new FormData(form)));
    progress.startedAt ??= new Date().toISOString();
    save();
    report();
    open('watch');
    if (!progress.finishedAt) document.querySelector('video').play();
  });

  return () => {
    form.elements.name.value = progress.name;
    form.elements.department.value = progress.department;
    form.querySelector('button').textContent = progress.startedAt ? 'Continue' : 'Start the module';
  };
}

function start(lesson) {
  const progress = loadProgress(lessonId);
  const app = {
    lesson,
    progress,
    save: () => saveProgress(lessonId, progress),
    // The result screen tells the member when this fails, and the CSV always works.
    report: () => sendRow(toRow(lesson, progress)).catch(() => {}),
    download: () => {
      downloadCsv(`progress-${progress.name.trim().replace(/\W+/g, '-')}.csv`, [toRow(lesson, progress)]);
    },
    open: (name) => {
      location.hash = name;
    },
    reset: () => {
      clearProgress(lessonId);
      location.href = location.href.split('#')[0];
    },
  };
  const screens = {
    start: setUpStart(app),
    watch: setUpWatch(app),
    cards: setUpCards(app),
    practice: setUpPractice(app),
    result: setUpResult(app),
  };
  const path = document.querySelector('.path');

  function canOpen(name) {
    if (name === 'start') return true;
    if (name === 'watch') return Boolean(progress.startedAt);
    return name in screens && Boolean(progress.finishedAt);
  }

  function updatePath(current) {
    const done = {
      watch: progress.finishedAt,
      cards: lesson.cards.every(({ id }) => progress.cards[id] === 'known'),
      practice: progress.actionStep,
    };
    path.hidden = current === 'start';
    path.querySelectorAll('a').forEach((link) => {
      const name = link.hash.slice(1);
      link.classList.toggle('is-done', Boolean(done[name]));
      link.toggleAttribute('data-locked', !canOpen(name));
      if (name === current) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
  }

  function route(event) {
    const name = location.hash.slice(1) || 'start';
    if (!canOpen(name)) {
      location.replace(progress.startedAt ? '#watch' : '#start');
      return;
    }
    document.querySelectorAll('[data-screen]').forEach((screen) => {
      screen.hidden = screen.dataset.screen !== name;
    });
    updatePath(name);
    screens[name]();
    if (event) {
      window.scrollTo(0, 0);
      document.querySelector(`[data-screen="${name}"] [tabindex="-1"]`).focus({ preventScroll: true });
    }
  }

  window.addEventListener('hashchange', route);
  route();
}

loadLesson(lessonId).then(start, (error) => {
  const message = document.createElement('p');
  message.className = 'load-error';
  message.textContent = `This module could not be opened. ${error.message}`;
  document.querySelector('main').replaceChildren(message);
});
