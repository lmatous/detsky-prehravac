// Zkoušky plánu dne (FR-12): pořadí, zarážky kroků, další krok, kontrola v katalogu a úpravy rodiče.
// Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PLAN_ID, planSteps, stepAt, nextStep, stepStop, kidsCategories, planSummary, summaryText,
  addToPlan, removeStep, moveStep, setStepStop, clearPlan,
} from '../src/js/plan.js';
import { validateCatalog, MAX_STEPS } from '../src/js/catalog.js';
import { removeItem, setHidden, setStop } from '../src/js/parent.js';
import { initialView } from '../src/js/kids.js';
import { beginSession, tickSession, sessionDue } from '../src/js/timer.js';

const sample = JSON.parse(readFileSync(new URL('./data/catalog-sample.json', import.meta.url), 'utf8'));
const ok = (r) => { assert.ok(r.ok, r.errors && r.errors.join('; ')); return r.catalog; };

test('rodič poskládá plán: přidat, zarážka, pořadí, vyndat, vyprázdnit; vstup se nemění', () => {
  let c = ok(setStop(sample, 'song-1', 10));
  c = ok(addToPlan(c, 'story-1'));
  c = ok(addToPlan(c, 'song-1'));
  c = ok(addToPlan(c, 'album-1'));
  assert.deepEqual(c.plan, [{ item: 'story-1', stop: 'end' }, { item: 'song-1', stop: 10 }, { item: 'album-1', stop: 'end' }]);
  assert.equal(addToPlan(c, 'song-1').ok, false, 'dvakrát ne');
  c = ok(setStepStop(c, 2, 15));
  c = ok(moveStep(c, 2, -1));
  assert.deepEqual(c.plan.map((s) => s.item), ['story-1', 'album-1', 'song-1']);
  assert.deepEqual(planSummary(c), { steps: 3, minutes: 25, toEnd: 1 });
  assert.equal(summaryText(c), 'Celkem 3 položky: 25 min + 1× dohrát do konce.');
  c = ok(removeStep(c, 0));
  assert.deepEqual(c.plan.map((s) => s.item), ['album-1', 'song-1']);
  assert.equal('plan' in ok(clearPlan(c)), false);
  assert.equal(sample.plan, undefined);
});

test('kroky v pořadí; po zarážce jednoho naskočí další, po posledním konec; skrytá dlaždice se přeskočí', () => {
  let c = ok(addToPlan(ok(addToPlan(ok(addToPlan(sample, 'song-1')), 'story-1')), 'album-1'));
  c = ok(setStepStop(c, 0, 5));
  assert.deepEqual(planSteps(c).map((s) => [s.index, s.item.id, s.stop]), [[0, 'song-1', 5], [1, 'story-1', 'end'], [2, 'album-1', 'end']]);
  // Krok 0 se zarážkou 5 minut: po 5 minutách přehrávání je čas na další krok.
  let s = beginSession(null, { itemId: 'song-1', step: 0, stop: stepAt(c, 0).stop });
  for (let t = 0; t <= 5 * 60000; t += 1000) s = tickSession(s, t, true);
  assert.equal(sessionDue(s), true);
  assert.equal(nextStep(c, 0).item.id, 'story-1');
  assert.equal(nextStep(c, 2), null, 'po posledním kroku plán skončí');
  const hidden = ok(setHidden(c, 'story-1', true));
  assert.equal(nextStep(hidden, 0).item.id, 'album-1');
  assert.equal(stepStop({ item: 'x' }, { stop: 20 }), 20);
  assert.equal(stepStop({ item: 'x' }, {}), 'end');
});

test('dítě najde plán vlevo jako první; bez plánu jen kategorie', () => {
  assert.deepEqual(kidsCategories(sample).map((c) => c.id), ['music', 'stories']);
  const c = ok(addToPlan(sample, 'story-1'));
  assert.deepEqual(kidsCategories(c).map((x) => x.id), [PLAN_ID, 'music', 'stories']);
  assert.equal(initialView({ categories: kidsCategories(c) }).category, PLAN_ID);
  assert.deepEqual(kidsCategories(ok(setHidden(c, 'story-1', true))).map((x) => x.id), ['music', 'stories'], 'plán jen se skrytými se neukáže');
});

test('plán v katalogu: kontrola chyb; smazaná dlaždice zmizí i z plánu', () => {
  const bad = (plan) => validateCatalog({ ...sample, plan }).join(' ');
  assert.equal(bad([{ item: 'song-1', stop: 10 }]), '');
  assert.match(bad({}), /není seznam/);
  assert.match(bad([{ item: 'nic' }]), /neznámá dlaždice/);
  assert.match(bad([{ item: 'song-1' }, { item: 'song-1' }]), /dvakrát/);
  assert.match(bad([{ item: 'song-1', stop: 0 }]), /zarážka/);
  assert.match(bad(Array.from({ length: MAX_STEPS + 1 }, () => ({ item: 'song-1' }))), /víc než/);
  let c = ok(addToPlan(ok(addToPlan(sample, 'song-1')), 'story-1'));
  c = ok(removeItem(c, 'song-1'));
  assert.deepEqual(c.plan, [{ item: 'story-1', stop: 'end' }]);
  assert.equal('plan' in ok(removeItem(c, 'story-1')), false);
});
