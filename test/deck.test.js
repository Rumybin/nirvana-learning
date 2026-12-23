import assert from 'node:assert/strict';
import test from 'node:test';
import { Deck, shuffle } from '../js/deck.js';

const ids = ['a', 'b', 'c', 'd', 'e'];

test('shuffle keeps every card and leaves the original order alone', () => {
  assert.deepEqual(shuffle(ids).sort(), ids);
  assert.deepEqual(ids, ['a', 'b', 'c', 'd', 'e']);
});

test('a "Not yet" card returns after two other cards', () => {
  const deck = new Deck(ids);
  const first = deck.current;
  deck.mark('again');
  deck.mark('known');
  deck.mark('known');
  assert.equal(deck.current, first);
});

test('a "Not yet" card still returns when it is the last one left', () => {
  const deck = new Deck(['a']);
  deck.mark('again');
  assert.equal(deck.current, 'a');
});

test('cards linked to missed questions open the round', () => {
  const deck = new Deck(ids, { first: ['d', 'b'] });
  assert.deepEqual(deck.queue.slice(0, 2).sort(), ['b', 'd']);
  assert.equal(deck.queue.length, 5);
});

test('known cards leave the round and the round ends when all are known', () => {
  const deck = new Deck(ids);
  ids.forEach(() => deck.mark('known'));
  assert.equal(deck.current, undefined);
  assert.equal(deck.count('known'), 5);
});

test('a saved round continues without the cards already known', () => {
  const deck = new Deck(ids, { marks: { a: 'known', b: 'again' } });
  assert.deepEqual([...deck.queue].sort(), ['b', 'c', 'd', 'e']);
  assert.equal(deck.count('again'), 1);
});

test('restart brings every card back', () => {
  const deck = new Deck(ids, { marks: { a: 'known' } });
  deck.restart();
  assert.equal(deck.queue.length, 5);
  assert.equal(deck.count('known'), 0);
});
