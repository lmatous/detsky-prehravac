// Zkoušky katalogu: node --test (bez knihoven). Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCatalog, validateCatalog, chooseCatalog, emptyCatalog, imageOf, categoryItems } from '../src/js/catalog.js';

const sample = readFileSync(new URL('./data/catalog-sample.json', import.meta.url), 'utf8');

test('vzorový katalog projde', () => {
  const r = parseCatalog(sample);
  assert.deepEqual(r.errors, []);
  assert.equal(r.ok, true);
  assert.equal(r.catalog.items.length, 3);
});

test('katalog dodávaný se stránkou projde', () => {
  const text = readFileSync(new URL('../src/catalog.json', import.meta.url), 'utf8');
  assert.deepEqual(parseCatalog(text).errors, []);
});

test('neplatný JSON a chybné položky se ohlásí', () => {
  assert.deepEqual(parseCatalog('{').errors, ['katalog není platný JSON']);
  const bad = JSON.parse(sample);
  bad.items[0].source = 'audioteka';
  bad.items[1].category = 'nic';
  bad.items[2].url = 'http://example.org/a.mp3';
  const errors = validateCatalog(bad);
  assert.equal(errors.length, 3);
  assert.match(errors[0], /neznámý zdroj/);
  assert.match(errors[1], /neznámá kategorie/);
  assert.match(errors[2], /https:/);
});

test('katalog dodávaný se stránkou: kategorie s obrázkem a v nich šest zkušebních dlaždic', async () => {
  const { TRIAL_TILES } = await import('../src/js/trial.js');
  const cat = JSON.parse(readFileSync(new URL('../src/catalog.json', import.meta.url), 'utf8'));
  assert.ok(cat.categories.length >= 1);
  for (const c of cat.categories) assert.ok(imageOf(c.image), c.id);
  const ids = cat.items.map((i) => i.id);
  for (const t of TRIAL_TILES) assert.ok(ids.includes(t.id), t.id);
});

test('podcast smí mít místo odkazu RSS (feed), jiný zdroj ne', () => {
  const data = JSON.parse(sample);
  data.items[1] = { ...data.items[1], url: undefined, feed: 'https://example.org/feed.rss' };
  delete data.items[1].url;
  assert.deepEqual(validateCatalog(data), []);
  data.items[0] = { ...data.items[0], feed: 'https://example.org/feed.rss' };
  delete data.items[0].url;
  assert.match(validateCatalog(data)[0], /https:/);
});

test('chybný nebo nedostupný katalog: poslední dobrý, jinak prázdný; dětská část nespadne', () => {
  const good = chooseCatalog(sample, null);
  assert.equal(good.source, 'file');
  assert.deepEqual(good.errors, []);
  const last = chooseCatalog('{ rozbité', sample);
  assert.equal(last.source, 'last');
  assert.equal(last.catalog.items.length, 3);
  assert.deepEqual(last.errors, ['katalog není platný JSON']);
  const offline = chooseCatalog(null, sample);
  assert.equal(offline.source, 'last');
  assert.match(offline.errors[0], /nejde stáhnout/);
  const none = chooseCatalog('[]', '{');
  assert.equal(none.source, 'empty');
  assert.deepEqual(none.catalog, emptyCatalog());
  assert.ok(none.errors.length > 0);
});

test('obrázek: vlastní kresba, cesta nebo https; nic jiného', () => {
  assert.deepEqual(imageOf('icon:cat-music'), { type: 'icon', name: 'cat-music' });
  assert.deepEqual(imageOf('img/a.svg'), { type: 'url', src: 'img/a.svg' });
  assert.deepEqual(imageOf('https://example.org/a.jpg'), { type: 'url', src: 'https://example.org/a.jpg' });
  for (const bad of ['javascript:alert(1)', 'http://example.org/a.jpg', '//example.org/a.jpg', 'data:image/png;base64,AA', '', null]) {
    assert.equal(imageOf(bad), null, String(bad));
  }
});

test('dlaždice kategorie v pořadí katalogu, skryté ne', () => {
  const data = JSON.parse(sample);
  assert.deepEqual(categoryItems(data, 'music').map((i) => i.id), ['song-1', 'album-1']);
  data.items[0].hidden = true;
  assert.deepEqual(categoryItems(data, 'music').map((i) => i.id), ['album-1']);
  assert.deepEqual(categoryItems(null, 'music'), []);
});
