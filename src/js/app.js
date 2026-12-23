// Zkušební stránka šesti dlaždic (detsky-prehravac 001 – zkušební stránka šesti dlaždic):
// dlaždice spustí svůj motor, výsledek zkoušky se zapisuje do localStorage a ukazuje rodiči nahoře.
import { TRIAL_TILES, SOURCE_NAMES, loadResults, saveResults, recordResult, summarize, resultText } from './trial.js';
import {
  CLIENT_ID_KEY, TOKEN_KEY, VERIFIER_KEY, STATE_KEY, isValidClientId, randomVerifier, challengeFromVerifier,
  redirectUriFor, buildAuthUrl, tokenRequestBody, refreshRequestBody, tokenRecord, tokenValid, parseCallback, TOKEN_URL,
} from './pkce.js';
import { AudioEngine, YouTubeEngine, SpotifyEngine } from './engines.js';
import { ICONS, BADGES } from './icons.js';
import { resultDetail } from './playing.js';

const $ = (id) => document.getElementById(id);
const store = window.localStorage;
let results = loadResults(store);
let current = null; // { tile, engine }

// --- Výsledky ---
function setResult(tileId, field, value) {
  results = recordResult(results, tileId, field, value);
  saveResults(store, results);
  renderResults();
}

function onState(tileId, status, detail) {
  const prev = results.tiles[tileId] || {};
  if (prev.status !== status) setResult(tileId, 'status', status);
  // Hraje: starý text chyby zmizí, místo něj co hraje (Spotify: píseň a album).
  const next = resultDetail(status, detail);
  if (next !== null && next !== (prev.detail || '')) {
    setResult(tileId, 'detail', next);
    notice(next);
  }
  updateControls();
}

function notice(text) {
  const n = $('notice');
  n.textContent = text;
  n.hidden = !text;
}

function renderResults() {
  const rows = summarize(results);
  const ok = rows.filter((r) => r.status === 'hraje').length;
  const off = rows.filter((r) => r.screenOff === 'ano').length;
  $('summary-line').textContent = `hraje ${ok} z 6 · se zhasnutou obrazovkou ${off} · ťukni pro podrobnosti a nastavení`;
  const tbody = $('results');
  tbody.textContent = '';
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.className = `st-${r.status}`;
    const cell = (text) => { const td = document.createElement('td'); td.textContent = text; tr.appendChild(td); return td; };
    cell(r.title).title = r.detail;
    cell(r.source);
    cell(r.status + (r.detail ? ` – ${r.detail}` : ''));
    cell(r.screenOff);
    const td = cell('');
    for (const [label, field, value] of [['hraje', 'status', 'hraje'], ['nehraje', 'status', 'nehraje'], ['zhasnutá ano', 'screenOff', true], ['zhasnutá ne', 'screenOff', false]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', () => setResult(r.id, field, value));
      td.appendChild(b);
    }
    tbody.appendChild(tr);
  }
}

// --- Spotify: Client ID a přihlášení (PKCE) ---
const redirectUri = redirectUriFor(location.href);

async function getToken() {
  let rec = null;
  try { rec = JSON.parse(store.getItem(TOKEN_KEY)); } catch { rec = null; }
  if (tokenValid(rec)) return rec.accessToken;
  const clientId = store.getItem(CLIENT_ID_KEY);
  if (!rec || !rec.refreshToken || !clientId) return null;
  try {
    const res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: refreshRequestBody({ clientId, refreshToken: rec.refreshToken }),
    });
    if (!res.ok) throw new Error(`obnovení přihlášení ${res.status}`);
    const next = tokenRecord(await res.json(), Date.now(), rec);
    store.setItem(TOKEN_KEY, JSON.stringify(next));
    return next.accessToken;
  } catch (e) {
    notice(`Spotify: ${e.message}. Přihlas se znovu.`);
    return null;
  }
}

async function login() {
  const clientId = store.getItem(CLIENT_ID_KEY);
  if (!isValidClientId(clientId || '')) { notice('Nejdřív ulož Client ID (32 znaků ze Spotify pro vývojáře).'); return; }
  const verifier = randomVerifier();
  const state = randomVerifier(crypto, 16);
  store.setItem(VERIFIER_KEY, verifier);
  store.setItem(STATE_KEY, state);
  const challenge = await challengeFromVerifier(verifier);
  location.assign(buildAuthUrl({ clientId, redirectUri, challenge, state }));
}

async function finishLogin() {
  if (!/[?&](code|error)=/.test(location.search)) return;
  const cb = parseCallback(location.search, store.getItem(STATE_KEY));
  history.replaceState(null, '', redirectUri);
  if (!cb.ok) { notice(`Spotify: přihlášení se nepovedlo (${cb.error || 'bez kódu'}).`); return; }
  try {
    const res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: tokenRequestBody({ clientId: store.getItem(CLIENT_ID_KEY), code: cb.code, redirectUri, verifier: store.getItem(VERIFIER_KEY) }),
    });
    if (!res.ok) throw new Error(`token ${res.status}`);
    store.setItem(TOKEN_KEY, JSON.stringify(tokenRecord(await res.json())));
    notice('Spotify: přihlášeno.');
  } catch (e) {
    notice(`Spotify: přihlášení se nepovedlo (${e.message}).`);
  } finally {
    store.removeItem(VERIFIER_KEY);
    store.removeItem(STATE_KEY);
  }
}

async function renderSpotify() {
  $('sp-redirect').textContent = redirectUri;
  $('sp-client').value = store.getItem(CLIENT_ID_KEY) || '';
  $('sp-status').textContent = (await getToken()) ? 'přihlášeno' : (store.getItem(CLIENT_ID_KEY) ? 'Client ID uložené, nepřihlášeno' : 'nepřihlášeno');
}

function setupSpotify() {
  $('sp-save').addEventListener('click', () => {
    const v = $('sp-client').value.trim();
    if (!isValidClientId(v)) { notice('Client ID má 32 znaků (čísla a písmena a–f).'); return; }
    store.setItem(CLIENT_ID_KEY, v);
    notice('Client ID uložené v tomto prohlížeči.');
    renderSpotify();
  });
  $('sp-login').addEventListener('click', () => login());
  $('sp-logout').addEventListener('click', () => {
    [CLIENT_ID_KEY, TOKEN_KEY, VERIFIER_KEY, STATE_KEY].forEach((k) => store.removeItem(k));
    notice('Spotify odhlášeno, Client ID smazané.');
    renderSpotify();
  });
}

// --- Dlaždice a přehrávání ---
const engines = {
  audio: new AudioEngine(onState),
  youtube: new YouTubeEngine(onState, 'yt'),
  spotify: new SpotifyEngine(onState, getToken),
};

function renderTiles() {
  const box = $('tiles');
  for (const t of TRIAL_TILES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile';
    b.style.setProperty('--tile', t.color);
    b.dataset.id = t.id;
    b.setAttribute('aria-label', `${t.title} (${SOURCE_NAMES[t.source]})`);
    b.innerHTML = `${ICONS[t.icon]}<span class="badge">${BADGES[t.source]}</span>`;
    b.addEventListener('click', () => start(t));
    box.appendChild(b);
  }
}

function start(tile) {
  if (current && current.engine !== engines[tile.source]) current.engine.stop();
  current = { tile, engine: engines[tile.source] };
  $('stage').hidden = tile.source !== 'youtube';
  $('tiles').hidden = tile.source === 'youtube';
  document.querySelectorAll('.tile').forEach((el) => el.classList.toggle('active', el.dataset.id === tile.id));
  if (tile.source === 'spotify') {
    // Bez přihlášení: rodič uvidí návod nahoře.
    getToken().then((t) => { if (!t) $('parent').open = true; });
  }
  current.engine.play(tile);
  setTimeout(updateControls, 500);
}

function stopAll() {
  if (current) current.engine.stop();
  current = null;
  $('stage').hidden = true;
  $('tiles').hidden = false;
  document.querySelectorAll('.tile').forEach((el) => el.classList.remove('active'));
  updateControls();
}

function updateControls() {
  const playing = !!(current && current.engine.playing);
  $('toggle').innerHTML = playing ? ICONS.pause : ICONS.play;
  $('toggle').disabled = !current;
}

function setupControls() {
  $('stop').innerHTML = ICONS.stop;
  $('toggle').addEventListener('click', () => {
    if (!current) return;
    if (current.engine.playing) current.engine.pause(); else current.engine.resume();
    setTimeout(updateControls, 300);
  });
  $('stop').addEventListener('click', stopAll);
  $('copy').addEventListener('click', async () => {
    const text = resultText(results, navigator.userAgent);
    try { await navigator.clipboard.writeText(text); notice('Výsledek zkopírovaný, vlož ho do chatu.'); } catch { notice(text); }
  });
  $('reset').addEventListener('click', () => {
    results = { version: 1, tiles: {} };
    saveResults(store, results);
    renderResults();
    notice('Výsledky smazané.');
  });
}

// --- Zhasnutá obrazovka: změří, jestli hraní pokračovalo, když stránka nebyla vidět ---
let hiddenMark = null;
function setupScreenOff() {
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') {
      hiddenMark = current && current.engine.playing
        ? { tile: current.tile, engine: current.engine, t: Date.now(), pos: await current.engine.position() }
        : null;
      return;
    }
    if (!hiddenMark) return;
    const mark = hiddenMark;
    hiddenMark = null;
    const seconds = (Date.now() - mark.t) / 1000;
    if (seconds < 10) return; // krátké přepnutí nic neříká
    const moved = (await mark.engine.position()) - mark.pos;
    setResult(mark.tile.id, 'screenOff', moved > seconds * 0.5);
    setResult(mark.tile.id, 'detail', `zhasnuto ${Math.round(seconds)} s, přehráno ${Math.max(0, Math.round(moved))} s`);
    updateControls();
  });
}

async function startApp() {
  renderTiles();
  setupControls();
  setupSpotify();
  setupScreenOff();
  renderResults();
  updateControls();
  await finishLogin();
  await renderSpotify();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

startApp();
