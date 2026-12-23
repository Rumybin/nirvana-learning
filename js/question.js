const questionTemplate = document.querySelector('#question-template');
const optionTemplate = document.querySelector('#option-template');

function createOption([letter, text]) {
  const option = optionTemplate.content.cloneNode(true).querySelector('label');
  option.querySelector('input').value = letter;
  option.querySelector('.option-letter').textContent = letter;
  option.querySelector('.option-text').textContent = text;
  return option;
}

function writeFeedback(feedback, right, explanation) {
  feedback.className = `feedback ${right ? 'is-right' : 'is-wrong'}`;
  feedback.innerHTML = `<svg class="icon"><use href="#icon-${right ? 'check' : 'cross'}"/></svg><p><b></b> </p>`;
  feedback.querySelector('b').textContent = right ? 'Right.' : 'Not this one.';
  feedback.querySelector('p').append(right ? explanation : `${explanation} Pick another answer.`);
}

export function createQuestion(question, { label, onAnswer, onNext, onReplay }) {
  const form = questionTemplate.content.cloneNode(true).querySelector('form');
  const feedback = form.querySelector('.feedback');
  const checkButton = form.querySelector('[data-action="check"]');
  const nextButton = form.querySelector('[data-action="next"]');
  const replayButton = form.querySelector('[data-action="replay"]');

  form.querySelector('.question-count').textContent = label;
  form.querySelector('legend').textContent = question.text;
  form.querySelector('fieldset').append(...Object.entries(question.options).map(createOption));
  checkButton.disabled = true;

  form.addEventListener('change', () => {
    checkButton.disabled = false;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = form.querySelector('input:checked');
    const right = input.value === question.answer;
    input.closest('.option').classList.add(right ? 'is-right' : 'is-wrong');
    writeFeedback(feedback, right, question.explanation);
    const nextLabel = onAnswer(right);

    if (right) {
      form.querySelector('fieldset').disabled = true;
      checkButton.hidden = true;
      replayButton.hidden = true;
      nextButton.hidden = false;
      nextButton.textContent = nextLabel;
      nextButton.focus({ preventScroll: true });
      nextButton.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else {
      input.disabled = true;
      input.checked = false;
      checkButton.disabled = true;
      feedback.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  nextButton.addEventListener('click', onNext);
  replayButton.addEventListener('click', onReplay);
  return form;
}
