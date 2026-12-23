// Čas přehrávání: zarážka položky (N minut, nebo „dohrát a konec“, FR-11) a měřák času, který počítá jen přehrávání.
// Měřák je společný základ i pro plán dne (plan.js) a celkový čas na den (detsky-prehravac 012 – celkový čas a Konec).
// Stav se drží v localStorage a přežije obnovení stránky. Čisté funkce bez prohlížeče; hodiny (now) se předávají.

export const STOP_END = 'end';
export const MAX_STOP_MINUTES = 240;
// Volby pro rodiče (minuty); jiný počet minut 1–240 katalog také přijme.
export const STOP_MINUTES = [5, 10, 15, 20, 30, 45, 60];

// Zarážka: 'end' = dohrát a konec, celé číslo = minuty přehrávání. Bez zarážky = undefined / null.
export function isValidStop(stop) {
  return stop === STOP_END || (Number.isInteger(stop) && stop >= 1 && stop <= MAX_STOP_MINUTES);
}

export function normalizeStop(stop) {
  return isValidStop(stop) ? stop : null;
}

// Za kolik ms přehrávání zarážka zastaví (null = až položka dohraje, nebo nikdy).
export function stopMs(stop) {
  return Number.isInteger(stop) && isValidStop(stop) ? stop * 60 * 1000 : null;
}

export function stopLabel(stop) {
  if (stop === STOP_END) return 'dohrát a konec';
  if (stopMs(stop) !== null) return `${stop} min`;
  return 'bez zarážky';
}

// Hodnota z výběru v rodičovském pohledu („“, „end“, „10“) → zarážka.
export function stopFromChoice(value) {
  if (value === STOP_END) return STOP_END;
  const n = Number(value);
  return isValidStop(n) ? n : null;
}

// --- Měřák: kolik ms už hrálo. last = kdy se naposledy měřilo, když hrálo (null = nehraje). ---
// Mezera delší než MAX_GAP_MS (spánek tabletu, zamrzlá stránka) se počítá nejvýš jako MAX_GAP_MS.
export const MAX_GAP_MS = 2 * 60 * 1000;

export function createMeter() {
  return { usedMs: 0, last: null };
}

export function accrue(meter, now, playing, maxGap = MAX_GAP_MS) {
  const m = meter || createMeter();
  let used = m.usedMs;
  if (playing && m.last !== null) used += Math.min(Math.max(0, now - m.last), maxGap);
  return { usedMs: used, last: playing ? now : null };
}

// --- Sezení: jedna puštěná dlaždice (v plánu i s krokem plánu) a její zarážka ---
export const SESSION_KEY = 'dp.session';

// Puštění dlaždice: stejná dlaždice (a stejný krok plánu) pokračuje v odpočtu – obnovení stránky ani zastavení
// a nové ťuknutí zarážku nevynuluje. Jiná dlaždice = nový odpočet.
export function beginSession(prev, { itemId, step = null, stop = null }) {
  const s = normalizeStop(stop);
  if (prev && prev.itemId === itemId && prev.step === step) {
    return { ...prev, stop: s, meter: { usedMs: prev.meter.usedMs, last: null } };
  }
  return { itemId, step, stop: s, meter: createMeter() };
}

export function tickSession(session, now, playing) {
  return session ? { ...session, meter: accrue(session.meter, now, playing) } : session;
}

// Je zarážka „N minut“ dosažená?
export function sessionDue(session) {
  const ms = session ? stopMs(session.stop) : null;
  return ms !== null && session.meter.usedMs >= ms;
}

// Kolik z odpočtu zarážky uběhlo (0–1) pro proužek; bez zarážky v minutách null.
export function sessionShare(session) {
  const ms = session ? stopMs(session.stop) : null;
  return ms === null ? null : Math.min(1, session.meter.usedMs / ms);
}

export function loadSession(storage) {
  try {
    const s = JSON.parse(storage.getItem(SESSION_KEY));
    if (s && typeof s.itemId === 'string' && s.meter && Number.isFinite(s.meter.usedMs)) {
      return {
        itemId: s.itemId,
        step: Number.isInteger(s.step) ? s.step : null,
        stop: normalizeStop(s.stop),
        // Po obnovení stránky nic nehraje: měří se znovu od dalšího puštění.
        meter: { usedMs: Math.max(0, s.meter.usedMs), last: null },
      };
    }
  } catch { /* poškozený záznam = žádné sezení */ }
  return null;
}

export function saveSession(storage, session) {
  if (session) storage.setItem(SESSION_KEY, JSON.stringify(session));
  else storage.removeItem(SESSION_KEY);
}

// --- Celkový čas na den (detsky-prehravac 012 – celkový čas a Konec): počítá se jen přehrávání, jeden odpočet
// na kalendářní den tablet. Limit je v katalogu (time.daily, minuty), rodič ho nastaví i z počítače; přidaný čas
// (bonusMs) platí jen dnes a jen v tomto zařízení. ---
export const DAY_KEY = 'dp.day';
export const MIN_DAILY = 5;
export const MAX_DAILY = 600;
export const DAILY_MINUTES = [30, 45, 60, 90, 120, 180];
// Minutu před koncem přesýpací hodiny „Ještě chvilka“.
export const WARN_MS = 60 * 1000;
// Puntíky zbývajícího času: nejvýš tolik, jeden za každých 5 minut limitu.
export const MAX_DOTS = 12;
export const DOT_MS = 5 * 60 * 1000;

export function isValidDaily(minutes) {
  return Number.isInteger(minutes) && minutes >= MIN_DAILY && minutes <= MAX_DAILY;
}

// Limit dne z katalogu v ms; bez limitu null.
export function dailyLimitMs(catalog) {
  const m = catalog && catalog.time ? catalog.time.daily : undefined;
  return isValidDaily(m) ? m * 60 * 1000 : null;
}

// Místní kalendářní den (RRRR-MM-DD) – podle něj začne nový odpočet.
export function dayOf(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function newDay(date) {
  return { date, meter: createMeter(), bonusMs: 0 };
}

// Odpočet dne: nový den = nový odpočet (i když stránka běží přes půlnoc).
export function tickDay(day, now, today, playing) {
  const d = day && day.date === today ? day : newDay(today);
  return { ...d, meter: accrue(d.meter, now, playing) };
}

// Rodič přidá čas (jen dnes, jen toto zařízení).
export function addBonus(day, ms, today) {
  const d = day && day.date === today ? day : newDay(today);
  return { ...d, bonusMs: Math.max(0, d.bonusMs + ms) };
}

// Kolik zbývá a v jaké fázi den je: free (bez limitu), ok, warn (poslední minuta), end.
export function dayState(day, limitMs) {
  if (limitMs === null || limitMs === undefined) return { phase: 'free', remainingMs: null, totalMs: null };
  const totalMs = limitMs + (day ? day.bonusMs : 0);
  const remainingMs = Math.max(0, totalMs - (day ? day.meter.usedMs : 0));
  const phase = remainingMs <= 0 ? 'end' : remainingMs <= WARN_MS ? 'warn' : 'ok';
  return { phase, remainingMs, totalMs };
}

// Puntíky pro dítě (bez čísel): kolik jich je a kolik ještě svítí.
export function dayDots(state) {
  if (!state || state.phase === 'free') return { total: 0, full: 0 };
  const total = Math.max(1, Math.min(MAX_DOTS, Math.ceil(state.totalMs / DOT_MS)));
  const full = Math.min(total, Math.ceil((state.remainingMs / state.totalMs) * total));
  return { total, full };
}

// Text pro rodiče: „zbývá 12 min z 60 min“.
export function dayText(state) {
  if (!state || state.phase === 'free') return 'bez limitu';
  const m = (ms) => `${Math.ceil(ms / 60000)} min`;
  return state.phase === 'end' ? `čas vypršel (${m(state.totalMs)})` : `zbývá ${m(state.remainingMs)} z ${m(state.totalMs)}`;
}

export function loadDay(storage, today) {
  try {
    const d = JSON.parse(storage.getItem(DAY_KEY));
    if (d && d.date === today && d.meter && Number.isFinite(d.meter.usedMs)) {
      // Po obnovení stránky nic nehraje: měří se znovu od dalšího puštění.
      return { date: d.date, meter: { usedMs: Math.max(0, d.meter.usedMs), last: null }, bonusMs: Number.isFinite(d.bonusMs) ? Math.max(0, d.bonusMs) : 0 };
    }
  } catch { /* poškozený záznam = nový den */ }
  return newDay(today);
}

export function saveDay(storage, day) {
  storage.setItem(DAY_KEY, JSON.stringify(day));
}

// --- Večerní vzhled (detsky-prehravac 013 – večerní vzhled): od nastavitelné hodiny sám tmavý, ráno zase světlý.
// Hodina je v katalogu (time.evening, „HH:MM“), aby ji rodič nastavil i z počítače. ---
export const EVENING_DEFAULT = '19:00';
export const MORNING = '06:00';

export function isValidClock(text) {
  return typeof text === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
}

const clockMinutes = (text) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5));

export function eveningOf(catalog) {
  const e = catalog && catalog.time ? catalog.time.evening : undefined;
  return isValidClock(e) ? e : EVENING_DEFAULT;
}

// Je teď večer (tmavý vzhled)? Od hodiny evening do rána (MORNING).
export function isEvening(date, evening = EVENING_DEFAULT, morning = MORNING) {
  const t = date.getHours() * 60 + date.getMinutes();
  const ev = clockMinutes(isValidClock(evening) ? evening : EVENING_DEFAULT);
  const mo = clockMinutes(morning);
  return ev > mo ? t >= ev || t < mo : t >= ev && t < mo;
}
