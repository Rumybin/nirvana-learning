const CARDS_BEFORE_RETURN = 2;

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// A card marked "Not yet" comes back after two other cards. A known card leaves the round.
// Cards listed in `first` open the round.
export class Deck {
  constructor(ids, { marks = {}, first = [] } = {}) {
    this.ids = ids;
    this.marks = { ...marks };
    const open = shuffle(ids.filter((id) => this.marks[id] !== 'known'));
    this.queue = [
      ...open.filter((id) => first.includes(id)),
      ...open.filter((id) => !first.includes(id)),
    ];
  }

  get current() {
    return this.queue[0];
  }

  count(mark) {
    return this.ids.filter((id) => this.marks[id] === mark).length;
  }

  mark(answer) {
    const id = this.queue.shift();
    this.marks[id] = answer;
    if (answer === 'again') this.queue.splice(CARDS_BEFORE_RETURN, 0, id);
  }

  shuffle() {
    this.queue = shuffle(this.queue);
  }

  restart() {
    this.marks = {};
    this.queue = shuffle(this.ids);
  }
}
