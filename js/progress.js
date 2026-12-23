// Bloom's levels in the order they build on each other.
const LEVELS = ['Remember', 'Understand', 'Apply', 'Analyse'];

const storageKey = (lessonId) => `nirvana-learning:${lessonId}`;

export function newProgress() {
  return {
    id: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    name: '',
    department: '',
    startedAt: null,
    finishedAt: null,
    tries: {},
    answered: {},
    cards: {},
    actionStep: null,
  };
}

export function loadProgress(lessonId) {
  return JSON.parse(localStorage.getItem(storageKey(lessonId))) ?? newProgress();
}

export function saveProgress(lessonId, progress) {
  localStorage.setItem(storageKey(lessonId), JSON.stringify(progress));
}

export function clearProgress(lessonId) {
  localStorage.removeItem(storageKey(lessonId));
}

export function summarise(lesson, progress) {
  const isFirstTry = ({ id }) => progress.answered[id] && progress.tries[id] === 1;
  const answered = lesson.questions.filter(({ id }) => progress.answered[id]);
  const levels = LEVELS.filter((level) => lesson.questions.some((question) => question.level === level));
  return {
    total: lesson.questions.length,
    answered: answered.length,
    firstTry: answered.filter(isFirstTry).length,
    missed: answered.filter((question) => !isFirstTry(question)),
    levels: levels.map((level) => {
      const questions = lesson.questions.filter((question) => question.level === level);
      return { level, firstTry: questions.filter(isFirstTry).length, total: questions.length };
    }),
    cardsKnown: lesson.cards.filter(({ id }) => progress.cards[id] === 'known').length,
    cardsTotal: lesson.cards.length,
  };
}

const formatTime = (iso) => (iso ? new Date(iso).toLocaleString('sv-SE').slice(0, 16) : '');

export function toRow(lesson, progress) {
  const summary = summarise(lesson, progress);
  const step = progress.actionStep;
  return {
    id: progress.id,
    name: progress.name,
    department: progress.department,
    module: lesson.title,
    status: progress.finishedAt ? 'Finished' : 'In progress',
    started: formatTime(progress.startedAt),
    finished: formatTime(progress.finishedAt),
    questions: summary.total,
    answered: summary.answered,
    right_first_try: summary.firstTry,
    score_percent: Math.round((summary.firstTry / summary.total) * 100),
    needed_more_tries: summary.missed.map(({ id }) => id).join(' '),
    cards_known: summary.cardsKnown,
    cards: summary.cardsTotal,
    action_step: step ? [step.what, step.why, step.output].join(' | ') : '',
  };
}
