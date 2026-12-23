// Zkoušky zarážky položky (FR-11) a měřáku času přehrávání: podvržené hodiny (čísla ms) a úložiště (Map).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  STOP_END, isValidStop, stopMs, stopLabel, stopFromChoice, createMeter, accrue, MAX_GAP_MS,
  beginSession, tickSession, sessionDue, sessionShare, loadSession, saveSession, SESSION_KEY,
  isValidDaily, dailyLimitMs, dayOf, newDay, tickDay, addBonus, dayState, dayDots, dayText, loadDay, saveDay, DAY_KEY,
  isEvening, eveningOf, isValidClock, EVENING_DEFAULT,
} from '../src/js/timer.js';
import { validateCatalog } from '../src/js/catalog.js';
import { setStop, setDaily, setEvening } from '../src/js/parent.js';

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

// --- Celkový čas na den (detsky-prehravac 012 – celkový čas a Konec) ---
const tick = (day, from, to, playing, today = '2026-12-23') => {
  let d = day;
  for (let t = from; t <= to; t += 1000) d = tickDay(d, t, today, playing);
  return d;
};

test('celkový čas: odpočet jen přehrávání, minutu předem varování, pak konec', () => {
  const limit = dailyLimitMs({ ...sample, time: { daily: 10 } });
  assert.equal(limit, 10 * MIN);
  let d = newDay('2026-12-23');
  d = tick(d, 0, 5 * MIN, true);
  assert.equal(dayState(d, limit).phase, 'ok');
  d = tick(d, 5 * MIN, 30 * MIN, false); // pauza se nepočítá
  assert.equal(d.meter.usedMs, 5 * MIN);
  d = tick(d, 30 * MIN, 33 * MIN, true); // 8 min
  assert.equal(dayState(d, limit).phase, 'ok');
  d = tick(d, 33 * MIN + 1000, 34 * MIN, true); // 9 min
  assert.equal(dayState(d, limit).phase, 'warn', 'poslední minuta = přesýpací hodiny');
  d = tick(d, 34 * MIN + 3000, 36 * MIN, true);
  const st = dayState(d, limit);
  assert.equal(st.phase, 'end');
  assert.equal(st.remainingMs, 0);
  assert.equal(dayState(d, null).phase, 'free', 'bez limitu nic nekončí');
  assert.equal(dailyLimitMs(sample), null);
});

test('celkový čas: nový den = nový odpočet; přidaný čas platí jen dnes', () => {
  const limit = 10 * MIN;
  let d = tick(newDay('2026-12-23'), 0, 11 * MIN, true);
  assert.equal(dayState(d, limit).phase, 'end');
  d = addBonus(d, 10 * MIN, '2026-12-23');
  assert.equal(dayState(d, limit).phase, 'ok');
  assert.equal(dayText(dayState(d, limit)), 'zbývá 9 min z 20 min');
  d = tickDay(d, 12 * MIN, '2026-12-24', true);
  assert.equal(d.date, '2026-12-24');
  assert.equal(d.bonusMs, 0);
  assert.equal(d.meter.usedMs, 0);
  assert.equal(dayState(d, limit).remainingMs, limit);
  assert.equal(dayOf(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

test('celkový čas: obnovení stránky odpočet nevynuluje, další den ano', () => {
  const store = memory();
  let d = tick(newDay('2026-12-23'), 0, 7 * MIN, true);
  d = addBonus(d, 5 * MIN, '2026-12-23');
  saveDay(store, d);
  const back = loadDay(store, '2026-12-23');
  assert.equal(back.meter.usedMs, 7 * MIN);
  assert.equal(back.meter.last, null, 'po obnovení se měří od dalšího puštění');
  assert.equal(back.bonusMs, 5 * MIN);
  assert.equal(loadDay(store, '2026-12-24').meter.usedMs, 0);
  store.setItem(DAY_KEY, '{rozbité');
  assert.equal(loadDay(store, '2026-12-23').meter.usedMs, 0);
});

test('puntíky: jeden za 5 minut (nejvýš 12), svítí zbývající', () => {
  assert.deepEqual(dayDots(dayState(newDay('x'), null)), { total: 0, full: 0 });
  const d = tick(newDay('2026-12-23'), 0, 15 * MIN, true);
  assert.deepEqual(dayDots(dayState(d, 60 * MIN)), { total: 12, full: 9 });
  assert.deepEqual(dayDots(dayState(d, 20 * MIN)), { total: 4, full: 1 });
  assert.deepEqual(dayDots(dayState(d, 15 * MIN)), { total: 3, full: 0 });
  assert.deepEqual(dayDots(dayState(d, 600 * MIN)).total, 12);
});

test('čas na den v katalogu: rodič ho nastaví a zruší, chybný neprojde', () => {
  let r = setDaily(sample, 60);
  assert.ok(r.ok);
  assert.deepEqual(r.catalog.time, { daily: 60 });
  assert.equal(sample.time, undefined, 'vstup se nemění');
  r = setDaily(r.catalog, null);
  assert.equal('time' in r.catalog, false);
  assert.equal(setDaily(sample, 2).ok, false);
  assert.match(validateCatalog({ ...sample, time: { daily: 999 } }).join(' '), /celkový čas/);
  assert.match(validateCatalog({ ...sample, time: [] }).join(' '), /time/);
  assert.ok(isValidDaily(5) && isValidDaily(600) && !isValidDaily(4) && !isValidDaily(30.5));
});

// --- Večerní vzhled (detsky-prehravac 013 – večerní vzhled) ---
test('večerní vzhled: od nastavené hodiny (výchozí 19:00) tmavě, ráno v 6:00 světle', () => {
  const at = (h, m = 0) => new Date(2026, 11, 23, h, m);
  assert.equal(isEvening(at(18, 59)), false);
  assert.equal(isEvening(at(19, 0)), true);
  assert.equal(isEvening(at(23, 30)), true);
  assert.equal(isEvening(at(2, 0)), true, 'po půlnoci pořád večer');
  assert.equal(isEvening(at(5, 59)), true);
  assert.equal(isEvening(at(6, 0)), false, 'ráno světle');
  assert.equal(isEvening(at(12, 0)), false);
  assert.equal(isEvening(at(18, 30), '18:30'), true);
  assert.equal(isEvening(at(18, 29), '18:30'), false);
  assert.equal(isEvening(at(19, 30), 'nesmysl'), true, 'chybná hodina = výchozí 19:00');
  assert.equal(eveningOf(sample), EVENING_DEFAULT);
  assert.equal(eveningOf({ ...sample, time: { evening: '20:15' } }), '20:15');
  assert.ok(isValidClock('00:00') && isValidClock('23:59') && !isValidClock('24:00') && !isValidClock('7:00'));
});

test('večerní vzhled v katalogu: rodič hodinu nastaví a vrátí na výchozí, chybná neprojde', () => {
  let r = setEvening(sample, '18:00');
  assert.ok(r.ok);
  assert.deepEqual(r.catalog.time, { evening: '18:00' });
  r = setDaily(r.catalog, 60);
  assert.deepEqual(r.catalog.time, { evening: '18:00', daily: 60 });
  r = setEvening(r.catalog, null);
  assert.deepEqual(r.catalog.time, { daily: 60 });
  assert.equal(setEvening(sample, '25:00').ok, false);
  assert.match(validateCatalog({ ...sample, time: { evening: '7' } }).join(' '), /večerní/);
});
