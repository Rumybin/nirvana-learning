import { reviewOutput } from './practice.js';

export function setUpPractice({ progress, save, open }) {
  const form = document.querySelector('.step-form');
  const notesList = form.querySelector('.step-notes');
  const button = form.querySelector('.button');
  let reviewed = '';

  function showNotes(notes) {
    notesList.replaceChildren(
      ...notes.map((note) => Object.assign(document.createElement('li'), { textContent: note })),
    );
    button.textContent = notes.length ? 'Save it as it is' : 'Save my action step';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const step = Object.fromEntries(new FormData(form));
    const notes = reviewOutput(step.output);
    if (notes.length && reviewed !== step.output) {
      reviewed = step.output;
      showNotes(notes);
      return;
    }
    progress.actionStep = step;
    save();
    open('result');
  });

  return () => {
    showNotes([]);
    for (const [name, value] of Object.entries(progress.actionStep ?? {})) form.elements[name].value = value;
  };
}
