// Zkoušky katalogu: node --test (bez knihoven). Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCatalog, validateCatalog } from '../src/js/catalog.js';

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
