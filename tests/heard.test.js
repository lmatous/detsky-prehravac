// Zkoušky slyšených příběhů (FR-10): doposlechnutý příběh zmizí z nabídky, hudba zůstává, rodič ho vrátí.
// Data jsou vymyšlená; úložiště je podvržené (Map).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  HEARD_KEY, emptyHeard, loadHeard, saveHeard, markHeard, isHeard, unhear, heardItems, visibleItems,
} from '../src/js/heard.js';

const sample = JSON.parse(readFileSync(new URL('./data/catalog-sample.json', import.meta.url), 'utf8'));
const memory = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const story = sample.items.find((i) => i.id === 'story-1');
const song = sample.items.find((i) => i.id === 'song-1');

test('doposlechnutý příběh zmizí z nabídky, hudba zůstává', () => {
  let h = emptyHeard();
  assert.deepEqual(visibleItems(sample, 'stories', h).map((i) => i.id), ['story-1']);
  h = markHeard(h, story, 1000);
  assert.equal(isHeard(h, 'story-1'), true);
  assert.deepEqual(visibleItems(sample, 'stories', h), []);
  const same = markHeard(h, song, 2000);
  assert.equal(same, h, 'hudba se nezapíše');
  assert.deepEqual(visibleItems(sample, 'music', same).map((i) => i.id), ['song-1', 'album-1']);
  assert.equal(markHeard(h, story, 5000).items['story-1'], 1000, 'druhé doposlechnutí nic nemění');
});

test('slyšené přežije obnovení stránky (podvržené úložiště), poškozený záznam = nic', () => {
  const store = memory();
  saveHeard(store, markHeard(emptyHeard(), story, 1000));
  assert.equal(isHeard(loadHeard(store), 'story-1'), true);
  store.setItem(HEARD_KEY, '{rozbité');
  assert.deepEqual(loadHeard(store), emptyHeard());
  store.setItem(HEARD_KEY, JSON.stringify({ version: 1, items: { a: 'x', b: 5 } }));
  assert.deepEqual(loadHeard(store).items, { b: 5 });
});

test('rodič vrátí jeden, víc i všechny; slyšené smazané dlaždice se nepočítají', () => {
  let h = markHeard(markHeard(emptyHeard(), story, 1), { id: 'gone', kind: 'story' }, 2);
  assert.deepEqual(heardItems(sample, h).map((i) => i.id), ['story-1']);
  assert.equal(isHeard(unhear(h, 'story-1'), 'story-1'), false);
  assert.equal(isHeard(unhear(h, ['story-1']), 'gone'), true);
  assert.deepEqual(unhear(h), emptyHeard());
  h = markHeard(emptyHeard(), story, 1);
  const hidden = { ...sample, items: sample.items.map((i) => (i.id === 'story-1' ? { ...i, hidden: true } : i)) };
  assert.deepEqual(visibleItems(hidden, 'stories', emptyHeard()), [], 'skrytý napořád dítě nevidí ani po vrácení');
});
