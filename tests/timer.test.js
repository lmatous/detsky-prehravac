// Zkoušky zarážky položky (FR-11) a měřáku času přehrávání: podvržené hodiny (čísla ms) a úložiště (Map).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  STOP_END, isValidStop, stopMs, stopLabel, stopFromChoice, createMeter, accrue, MAX_GAP_MS,
  beginSession, tickSession, sessionDue, sessionShare, loadSession, saveSession, SESSION_KEY,
} from '../src/js/timer.js';
import { validateCatalog } from '../src/js/catalog.js';
import { setStop } from '../src/js/parent.js';

const sample = JSON.parse(readFileSync(new URL('./data/catalog-sample.json', import.meta.url), 'utf8'));
const memory = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const MIN = 60 * 1000;

test('zarážka: dohrát a konec, nebo 1–240 minut', () => {
  assert.ok(isValidStop(STOP_END) && isValidStop(10) && isValidStop(240));
  for (const bad of [0, 241, 1.5, '10', 'stop', null]) assert.equal(isValidStop(bad), false, String(bad));
  assert.equal(stopMs(10), 10 * MIN);
  assert.equal(stopMs(STOP_END), null);
  assert.deepEqual([stopLabel(null), stopLabel(STOP_END), stopLabel(15)], ['bez zarážky', 'dohrát a konec', '15 min']);
  assert.deepEqual([stopFromChoice(''), stopFromChoice('end'), stopFromChoice('20'), stopFromChoice('999')], [null, STOP_END, 20, null]);
});

test('měřák počítá jen přehrávání; dlouhá mezera (spánek) nejvýš MAX_GAP_MS', () => {
  let m = createMeter();
  m = accrue(m, 0, true);
  m = accrue(m, 1000, true);
  m = accrue(m, 2000, false); // pauza: úsek před ní se nepočítá (nejvýš sekunda)
  m = accrue(m, 60000, false);
  m = accrue(m, 61000, true);
  m = accrue(m, 62000, true);
  assert.equal(m.usedMs, 2000);
  m = accrue(m, 62000 + 60 * MIN, true);
  assert.equal(m.usedMs, 2000 + MAX_GAP_MS);
});

test('zarážka N minut se dosáhne po N minutách přehrávání; pauza se nepočítá', () => {
  let s = beginSession(null, { itemId: 'song-1', stop: 10 });
  let t = 0;
  for (; t <= 9 * MIN; t += 1000) s = tickSession(s, t, true);
  assert.equal(sessionDue(s), false);
  for (let p = 0; p < 5 * MIN; p += 1000) s = tickSession(s, t + p, false); // 5 minut pauza
  t += 5 * MIN;
  for (; s.meter.usedMs < 10 * MIN; t += 1000) s = tickSession(s, t, true);
  assert.equal(sessionDue(s), true);
  assert.equal(sessionShare(s), 1);
  assert.equal(sessionDue(beginSession(null, { itemId: 'x', stop: STOP_END })), false, 'dohrát a konec čeká na konec položky');
  assert.equal(sessionShare(beginSession(null, { itemId: 'x' })), null);
});

test('odpočet přežije obnovení stránky a nové ťuknutí na stejnou dlaždici; jiná dlaždice = nový', () => {
  const store = memory();
  let s = beginSession(null, { itemId: 'song-1', stop: 10 });
  s = tickSession(tickSession(s, 0, true), 4 * MIN, true);
  saveSession(store, s);
  const back = loadSession(store);
  assert.equal(back.meter.usedMs, 2 * MIN, 'mezera nad MAX_GAP_MS se ořízne');
  assert.equal(back.meter.last, null, 'po obnovení se měří od dalšího puštění');
  assert.equal(beginSession(back, { itemId: 'song-1', stop: 10 }).meter.usedMs, 2 * MIN);
  assert.equal(beginSession(back, { itemId: 'album-1', stop: 10 }).meter.usedMs, 0);
  assert.equal(beginSession(back, { itemId: 'song-1', step: 0, stop: 10 }).meter.usedMs, 0, 'krok plánu je jiné sezení');
  saveSession(store, null);
  assert.equal(store.getItem(SESSION_KEY), null);
  store.setItem(SESSION_KEY, '{rozbité');
  assert.equal(loadSession(store), null);
});

test('zarážka v katalogu: rodič ji nastaví a zruší, chybná neprojde kontrolou', () => {
  let r = setStop(sample, 'song-1', 15);
  assert.ok(r.ok);
  assert.equal(r.catalog.items.find((i) => i.id === 'song-1').stop, 15);
  assert.equal(sample.items.find((i) => i.id === 'song-1').stop, undefined, 'vstup se nemění');
  r = setStop(r.catalog, 'song-1', STOP_END);
  assert.equal(r.catalog.items.find((i) => i.id === 'song-1').stop, 'end');
  r = setStop(r.catalog, 'song-1', null);
  assert.equal('stop' in r.catalog.items.find((i) => i.id === 'song-1'), false);
  assert.equal(setStop(sample, 'nic', 5).ok, false);
  const bad = { ...sample, items: sample.items.map((i) => ({ ...i, stop: 0 })) };
  assert.match(validateCatalog(bad).join(' '), /zarážka/);
});
