import { summarise, toRow } from './progress.js';
import { sendRow, sendsToSheet } from './send.js';

const REVIEW_AFTER_DAYS = 3;
const template = document.querySelector('#result-template');

function reminderLink(title) {
  const day = new Date(Date.now() + REVIEW_AFTER_DAYS * 86_400_000).toLocaleDateString('sv-SE').replaceAll('-', '');
  const event = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Review the cards: ${title}`,
    dates: `${day}T190000/${day}T191000`,
    details: `${location.href.split('#')[0]}#cards`,
  });
  return `https://calendar.google.com/calendar/render?${event}`;
}

function element(tag, text) {
  return Object.assign(document.createElement(tag), { textContent: text });
}

export function setUpResult({ lesson, progress, download, reset }) {
  const screen = document.querySelector('[data-screen="result"]');

  async function reportToSheet() {
    const status = screen.querySelector('.sync');
    status.textContent = 'Sending your result to TIM…';
    try {
      await sendRow(toRow(lesson, progress));
      status.textContent = 'Your result is in the TIM sheet.';
    } catch {
      status.textContent = 'The TIM sheet could not be reached. Download the CSV and send it to your MB/TL.';
    }
  }

  return () => {
    const summary = summarise(lesson, progress);
    screen.replaceChildren(template.content.cloneNode(true));
    const find = (selector) => screen.querySelector(selector);

    find('h1').textContent = `${progress.name.split(' ')[0]}, you finished this module`;
    find('.score-value b').textContent = `${summary.firstTry} of ${summary.total}`;
    find('.score-value span').textContent = 'right on the first try';
    find('.levels').append(
      ...summary.levels.map(({ level, firstTry, total }) => {
        const item = element('li', '');
        item.append(element('span', level), element('b', `${firstTry} of ${total}`));
        item.style.setProperty('--share', firstTry / total);
        return item;
      }),
    );

    const step = progress.actionStep;
    find('.own-step').hidden = !step;
    if (step) {
      find('.own-step dl').append(
        ...[['What', step.what], ['Why', step.why], ['Minimum output', step.output]]
          .flatMap(([name, text]) => [element('dt', name), element('dd', text)]),
      );
    }

    find('.missed').hidden = !summary.missed.length;
    find('.missed ul').append(
      ...summary.missed.map((question) => {
        const item = element('li', '');
        item.append(element('b', question.text), element('p', question.explanation));
        return item;
      }),
    );

    find('[data-action="download"]').addEventListener('click', download);
    find('[data-action="remind"]').href = reminderLink(lesson.title);
    find('[data-action="reset"]').addEventListener('click', () => {
      if (confirm('This removes your answers from this device. Continue?')) reset();
    });

    if (sendsToSheet) reportToSheet();
  };
}
