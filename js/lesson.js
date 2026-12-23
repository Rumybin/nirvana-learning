import { loadDraft } from './drafts.js';

export async function loadLesson(id) {
  if (id === 'draft') return loadDraft();
  const response = await fetch(`modules/${encodeURIComponent(id)}.json`);
  if (!response.ok) throw new Error(`There is no module called "${id}".`);
  return response.json();
}

// Questions without a stop are asked when the video ends.
export function groupByStop(questions) {
  const stopOf = (question) => question.stop ?? Infinity;
  const times = [...new Set(questions.map(stopOf))].sort((a, b) => a - b);
  return times.map((time) => ({
    time,
    questions: questions.filter((question) => stopOf(question) === time),
  }));
}

export function formatClock(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
