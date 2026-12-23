// Zkoušky dětské obrazovky: logika výběru a stránek (node --test) a kontrola stránky bez textu a s velkými cíli.
// Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PAGE_SIZE, pageCount, clampPage, pageItems, initialView, selectCategory, turnPage, pageOfItem, nextItem,
} from '../src/js/kids.js';
import { categoryItems } from '../src/js/catalog.js';

const sample = JSON.parse(readFileSync(new URL('./data/catalog-sample.json', import.meta.url), 'utf8'));
const many = Array.from({ length: 14 }, (_, i) => ({ id: `t${i + 1}` }));

test('stránky po šesti dlaždicích, meze stránek', () => {
  assert.equal(PAGE_SIZE, 6);
  assert.deepEqual([pageCount(0), pageCount(6), pageCount(7), pageCount(14)], [1, 1, 2, 3]);
  assert.deepEqual(pageItems(many, 0).map((t) => t.id), ['t1', 't2', 't3', 't4', 't5', 't6']);
  assert.deepEqual(pageItems(many, 2).map((t) => t.id), ['t13', 't14']);
  assert.deepEqual(pageItems(many, 9).map((t) => t.id), ['t13', 't14']);
  assert.equal(clampPage(-3, 14), 0);
  assert.equal(clampPage(undefined, 14), 0);
});

test('výběr kategorie přepne dlaždice a začne první stránkou', () => {
  let view = initialView(sample);
  assert.deepEqual(view, { category: 'music', page: 0 });
  assert.deepEqual(categoryItems(sample, view.category).map((i) => i.id), ['song-1', 'album-1']);
  view = turnPage({ ...view, page: 0 }, 1, 14);
  assert.equal(view.page, 1);
  view = selectCategory(view, 'stories');
  assert.deepEqual(view, { category: 'stories', page: 0 });
  assert.deepEqual(categoryItems(sample, view.category).map((i) => i.id), ['story-1']);
});

test('po změně katalogu zůstane vybraná kategorie, zmizí-li, vezme se první', () => {
  assert.deepEqual(initialView(sample, { category: 'stories', page: 1 }), { category: 'stories', page: 1 });
  assert.deepEqual(initialView(sample, { category: 'nic', page: 2 }), { category: 'music', page: 0 });
  assert.deepEqual(initialView({ categories: [], items: [] }), { category: null, page: 0 });
});

test('šipky stránek drží meze', () => {
  assert.equal(turnPage({ category: 'a', page: 0 }, -1, 14).page, 0);
  assert.equal(turnPage({ category: 'a', page: 2 }, 1, 14).page, 2);
});

test('další: dlaždice za hrající, za poslední první', () => {
  assert.equal(nextItem(many, 't1').id, 't2');
  assert.equal(nextItem(many, 't14').id, 't1');
  assert.equal(nextItem(many, 'nic').id, 't1');
  assert.equal(nextItem([], 't1'), null);
  assert.equal(pageOfItem(many, 't8'), 1);
  assert.equal(pageOfItem(many, 'nic'), -1);
});

// --- Stránka: dětská část bez textu, cíle dotyku aspoň 120 CSS px ---
const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/css/style.css', import.meta.url), 'utf8');

function kidsMarkup() {
  const main = html.match(/<main id="app"[\s\S]*?<\/main>/);
  const controls = html.match(/<nav class="controls"[\s\S]*?<\/nav>/);
  assert.ok(main && controls, 'dětská část a ovládání jsou ve stránce');
  return main[0] + controls[0];
}

test('dětská část nemá text nutný k ovládání', () => {
  const text = kidsMarkup().replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').trim();
  assert.equal(text, '');
});

// Hodnota vlastnosti v hlavním pravidle selektoru (mimo @media).
function cssValue(selector, prop) {
  const main = css.replace(/@media[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const re = new RegExp(`(^|\\n)${selector.replace(/[.#]/g, '\\$&')}\\s*\\{([^}]*)\\}`, 'g');
  let m; let value = null;
  while ((m = re.exec(main))) {
    const d = m[2].match(new RegExp(`(^|[;\\s])${prop}:\\s*([^;]+);`));
    if (d) value = d[2].trim();
  }
  return value;
}

test('cíle dotyku pro děti mají aspoň 120 CSS px', () => {
  const px = (v) => Number(String(v).match(/^(\d+)px$/)?.[1] || 0);
  assert.ok(px(cssValue('.tile', 'min-height')) >= 120, '.tile min-height');
  assert.ok(px(cssValue('.tile', 'min-width')) >= 120, '.tile min-width');
  for (const sel of ['.cat', '.ctl']) {
    assert.ok(px(cssValue(sel, 'width')) >= 120, `${sel} width`);
    assert.ok(px(cssValue(sel, 'height')) >= 120, `${sel} height`);
  }
});

test('ze stránky žádný odkaz ven (dětská část bez <a>)', () => {
  assert.doesNotMatch(kidsMarkup(), /<a\b/);
});
