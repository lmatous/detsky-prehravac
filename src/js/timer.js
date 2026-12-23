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
