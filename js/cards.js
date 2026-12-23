import { Deck } from './deck.js';
import { summarise } from './progress.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function setUpCards({ lesson, progress, save }) {
  const screen = document.querySelector('[data-screen="cards"]');
  const cardButton = screen.querySelector('.card');
  const front = cardButton.querySelector('.card-front');
  const back = cardButton.querySelector('.card-back');
  const ids = lesson.cards.map(({ id }) => id);
  let deck;
  let missed;

  const isMissed = (card) => card.questions.some((id) => missed.includes(id));

  function turn(flipped) {
    cardButton.classList.toggle('is-flipped', flipped);
    screen.classList.toggle('is-answered', flipped);
    front.setAttribute('aria-hidden', flipped);
    back.setAttribute('aria-hidden', !flipped);
  }

  function render() {
    const card = lesson.cards.find(({ id }) => id === deck.current);
    const known = deck.count('known');
    const again = deck.count('again');
    screen.classList.toggle('is-done', !card);
    screen.querySelector('.cards-count').textContent =
      `${known} of ${ids.length} known${again ? `, ${again} coming back` : ''}`;
    cardButton.classList.remove('is-turning');
    turn(false);
    if (!card) return;
    front.querySelector('.card-note').textContent = isMissed(card) ? 'You missed this one in the video' : '';
    front.querySelector('.card-text').textContent = card.front;
    back.querySelector('.card-text').textContent = card.back;
  }

  async function mark(answer) {
    const aside = answer === 'known' ? '30%' : '-30%';
    deck.mark(answer);
    progress.cards = deck.marks;
    save();
    await cardButton.animate([{}, { translate: `${aside} 0`, opacity: 0 }], {
      duration: calm.matches ? 0 : 160,
      easing: 'ease-out',
    }).finished;
    render();
  }

  function flip() {
    cardButton.classList.add('is-turning');
    turn(!cardButton.classList.contains('is-flipped'));
  }

  cardButton.addEventListener('click', flip);
  screen.querySelector('[data-action="flip"]').addEventListener('click', flip);

  screen.querySelectorAll('[data-mark]').forEach((button) => {
    button.addEventListener('click', () => mark(button.dataset.mark));
  });

  screen.querySelector('[data-action="shuffle"]').addEventListener('click', () => {
    deck.shuffle();
    render();
  });

  screen.querySelector('[data-action="restart"]').addEventListener('click', () => {
    deck.restart();
    progress.cards = {};
    save();
    render();
  });

  return () => {
    missed = summarise(lesson, progress).missed.map(({ id }) => id);
    const first = lesson.cards.filter(isMissed).map(({ id }) => id);
    deck = new Deck(ids, { marks: progress.cards, first });
    render();
  };
}
