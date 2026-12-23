// Vstup stránky: dětská obrazovka Velké dlaždice (kategorie a dlaždice z katalogu, hraj/pauza, další, zámek)
// a rodičovský pohled za zámkem a PINem: úpravy katalogu (parent-ui.js), nastavení Spotify, zkouška šesti dlaždic.
import { TRIAL_TILES, SOURCE_NAMES, loadResults, saveResults, recordResult, summarize, resultText, isTrialTile } from './trial.js';
import { LAST_KEY, chooseCatalog, imageOf, needsRefresh, freshCatalogUrl } from './catalog.js';
import { GH_TOKEN_KEY, isTokenFormat, blobSha, saveToGitHub, loadFromGitHub } from './github.js';
import {
  CLIENT_ID_KEY, TOKEN_KEY, VERIFIER_KEY, STATE_KEY, isValidClientId, randomVerifier, challengeFromVerifier,
  redirectUriFor, buildAuthUrl, tokenRequestBody, refreshRequestBody, tokenRecord, tokenValid, parseCallback, TOKEN_URL,
  loginState,
} from './pkce.js';
import { AudioEngine, YouTubeEngine, SpotifyEngine } from './engines.js';
import { ICONS, BADGES, iconSvg } from './icons.js';
import { resultDetail } from './playing.js';
import { initialView, selectCategory, turnPage, pageItems, pageCount, nextItem } from './kids.js';
import { screenFor, tapAction, tileImage, progress, mediaInfo } from './player.js';
import { loadDraft, saveDraft, clearDraft } from './parent.js';
import { createParentUi } from './parent-ui.js';
import { loadHeard, saveHeard, markHeard, visibleItems } from './heard.js';
import {
  normalizeStop, beginSession, tickSession, sessionDue, sessionShare, loadSession, saveSession,
  dailyLimitMs, dayOf, loadDay, saveDay, tickDay, addBonus, dayState, dayDots, dayText,
  eveningOf, isEvening,
} from './timer.js';
import { PLAN_ID, kidsCategories, planSteps, stepAt, nextStep } from './plan.js';

const $ = (id) => document.getElementById(id);
const store = window.localStorage;
let results = loadResults(store);
let current = null; // { tile, engine, failed }
let catalog = { version: 1, categories: [], items: [] }; // co vidí dítě: koncept rodiče, jinak soubor
let fileCatalog = catalog; // katalog ze souboru (nebo poslední dobrý)
let fileText = null; // text katalogu, jak ho stránka stáhla (pozná se podle něj změna)
let fileBase = null; // otisk té verze (Git blob sha): z ní vznikají změny rodiče, pozná se souběh
let lastLoad = 0; // kdy se katalog naposledy stahoval
let draft = null; // { base, catalog }: neuložené změny rodiče v tomto prohlížeči
let conflictRemote = null; // nová verze z GitHubu při souběhu (čeká na rozhodnutí rodiče)
let parentUi = null;
let view = { category: null, page: 0 }; // vybraná kategorie a stránka dlaždic
let screen = 'tiles'; // co je vidět: dlaždice, Právě hraje (now), video
let heard = loadHeard(store); // slyšené příběhy na tomto zařízení (dítě je nevidí)
let session = loadSession(store); // puštěná dlaždice a odpočet její zarážky (přežije obnovení stránky)
let day = loadDay(store, dayOf(new Date())); // odpočet celkového času dnes (přežije obnovení stránky)
let ending = false; // čas vypršel: zvuk se právě ztišuje
let endOn = false; // obrazovka Konec je vidět (zavře ji jen PIN rodiče a přidaný čas, nebo nový den)

// --- Výsledky ---
function setResult(tileId, field, value) {
  results = recordResult(results, tileId, field, value);
  saveResults(store, results);
  renderResults();
}

function onState(tileId, status, detail) {
  if (status === 'chyba' && current && current.tile.id === tileId) current.failed = true;
  if (status === 'hraje' && current && current.tile.id === tileId) current.failed = false;
  if (status === 'konec') { if (current && current.tile.id === tileId) { hearStory(current.tile); finished(); } return; }
  if (status === 'pauza') { updateControls(); return; }
  if (!isTrialTile(tileId)) { if (detail) notice(detail); updateControls(); return; }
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
    const tile = TRIAL_TILES.find((t) => t.id === r.id);
    const go = document.createElement('button');
    go.type = 'button';
    go.textContent = 'pustit';
    go.addEventListener('click', () => start(tile));
    td.appendChild(go);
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

// Je Spotify přihlášené? Bez přihlášení mají dlaždice Spotify zámeček (dítě pozná, že teď nehrají).
let spotifyOk = false;
function setSpotifyOk(ok) {
  if (ok === spotifyOk) return;
  spotifyOk = ok;
  renderTiles();
  renderSpotifyStatus();
}

async function getToken() {
  const token = await fetchToken();
  setSpotifyOk(!!token);
  return token;
}

async function fetchToken() {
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
  showParent(); // návrat z přihlášení: rodič uvidí výsledek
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
  await getToken();
  renderSpotifyStatus();
}

// Stav pro rodiče; chybí-li přihlášení, tlačítko Přihlásit ke Spotify svítí.
function renderSpotifyStatus() {
  let rec = null;
  try { rec = JSON.parse(store.getItem(TOKEN_KEY)); } catch { rec = null; }
  const st = spotifyOk ? 'ok' : loginState(rec, store.getItem(CLIENT_ID_KEY));
  $('sp-status').textContent = {
    ok: 'přihlášeno',
    obnovit: 'přihlášení vypršelo a nejde obnovit (bez internetu?) – přihlas se znovu',
    prihlasit: 'nepřihlášeno – ťukni Přihlásit ke Spotify',
    nastavit: 'nepřihlášeno – nejdřív ulož Client ID',
  }[st];
  $('sp-login').classList.toggle('primary', st === 'obnovit' || st === 'prihlasit');
}

// Motor Spotify hlásí vypršené přihlášení: dlaždice dostanou zámeček, rodič uvidí nabídku přihlášení.
function spotifyLoginNeeded() {
  // Spotify token odmítlo: přístupový se zahodí (obnovovací zůstane), příště se obnoví nebo rodič přihlásí znovu.
  try {
    const rec = JSON.parse(store.getItem(TOKEN_KEY));
    if (rec && rec.accessToken) store.setItem(TOKEN_KEY, JSON.stringify({ ...rec, expiresAt: 0 }));
  } catch { /* poškozený záznam: getToken ho nepoužije */ }
  spotifyOk = true; // vynutí překreslení i stavu pro rodiče
  setSpotifyOk(false);
  if (current && current.tile.source === 'spotify') {
    const id = current.tile.id;
    current = null;
    showScreen('tiles');
    updateControls();
    // Dlaždice se zatřese: dítě vidí, že teď nehraje (bez textu).
    const b = document.querySelector(`.tile[data-id="${CSS.escape(id)}"]`);
    if (b) { b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 700); }
  }
  notice('Spotify: přihlášení vypršelo. Ťukni Přihlásit ke Spotify.');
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
  spotify: new SpotifyEngine(onState, getToken, spotifyLoginNeeded),
};

// --- Katalog: kategorie a dlaždice (catalog.json) ---
// Obrázek z katalogu: vlastní kresba (icon:…) nebo obrázek ze souboru či https adresy.
function picture(image) {
  const img = imageOf(image);
  if (!img) return iconSvg('star');
  if (img.type === 'icon') return iconSvg(img.name);
  const el = document.createElement('img');
  el.src = img.src;
  el.alt = '';
  el.draggable = false;
  return el.outerHTML;
}

async function fetchCatalogText() {
  lastLoad = Date.now();
  try {
    const res = await fetch(freshCatalogUrl(lastLoad), { cache: 'no-store' });
    return res.ok ? await res.text() : null;
  } catch { return null; }
}

async function useFile(pick, text) {
  if (pick.source === 'file') store.setItem(LAST_KEY, text);
  fileCatalog = pick.catalog;
  fileText = pick.source === 'file' ? text : pick.source === 'last' ? store.getItem(LAST_KEY) : null;
  fileBase = fileText ? await blobSha(fileText) : null;
}

async function loadCatalog() {
  const text = await fetchCatalogText();
  const pick = chooseCatalog(text, store.getItem(LAST_KEY));
  await useFile(pick, text);
  draft = loadDraft(store);
  catalog = draft ? draft.catalog : fileCatalog;
  if (pick.errors.length) {
    const how = pick.source === 'last' ? 'dětská část jede s posledním dobrým katalogem' : 'dětská část je zatím prázdná';
    catalogNotice(`Katalog: ${pick.errors.slice(0, 5).join('; ')}${pick.errors.length > 5 ? ' …' : ''} – ${how}.`);
  }
  view = initialView({ categories: kidsCategories(catalog) }, view);
}

// Změna z rodičovského pohledu: drží se jako koncept v prohlížeči a dítě ji hned vidí na tomto zařízení.
function setCatalog(next) {
  draft = { base: draft ? draft.base : fileBase, catalog: next };
  saveDraft(store, draft);
  showCatalog(next);
}

function dropDraft() {
  clearDraft(store);
  draft = null;
  showCatalog(fileCatalog);
}

function showCatalog(next) {
  catalog = next;
  view = initialView({ categories: kidsCategories(catalog) }, view);
  renderCategories();
  renderTiles();
  renderDraft();
  renderDay();
  renderTheme();
  if (parentUi) parentUi.render();
}

function renderDraft() {
  $('draft-line').hidden = !draft;
  $('draft-status').textContent = draft
    ? 'Neuložené změny: zatím jen v tomto prohlížeči (dítě je vidí jen tady). Ulož je do GitHubu, ať je vidí i tablet.'
    : 'Žádné neuložené změny.';
  $('draft-drop').disabled = !draft;
  $('gh-save').disabled = !draft;
  $('gh-conflict').hidden = !conflictRemote;
  const token = store.getItem(GH_TOKEN_KEY);
  $('gh-status').textContent = token ? 'uložený v tomto prohlížeči' : 'chybí – bez něj nejde ukládat';
  if (!token) $('gh-key').open = true;
}

// --- Tablet: katalog znovu po 10 minutách nečinnosti (nic nehraje, rodičovský pohled zavřený) ---
async function refreshCatalog() {
  const text = await fetchCatalogText();
  if (text === null || text === fileText) return;
  const pick = chooseCatalog(text, store.getItem(LAST_KEY));
  if (pick.source !== 'file') return; // chybný nový soubor: zůstává poslední dobrý
  await useFile(pick, text);
  if (!draft) showCatalog(fileCatalog);
}

function setupRefresh() {
  const check = () => {
    const busy = !!current || !$('parent').hidden;
    if (document.visibilityState === 'visible' && needsRefresh(lastLoad, Date.now(), busy)) refreshCatalog();
  };
  setInterval(check, 60 * 1000);
  document.addEventListener('visibilitychange', check);
}

// --- Uložení do GitHubu: klíč jen v tomto prohlížeči; souběh nic nepřepíše potichu ---
async function saveGitHub(base) {
  if (!draft) return;
  const token = store.getItem(GH_TOKEN_KEY);
  if (!token) { notice('Nejdřív ulož klíč GitHubu (níž, Klíč GitHubu).'); $('gh-key').open = true; return; }
  $('gh-save').disabled = true;
  notice('Ukládám do GitHubu…');
  const r = await saveToGitHub({ catalog: draft.catalog, base: base || draft.base, token, fetchFn: (u, o) => fetch(u, o) });
  if (r.ok) {
    conflictRemote = null;
    store.setItem(LAST_KEY, r.text);
    fileCatalog = draft.catalog;
    fileText = r.text;
    fileBase = r.sha || await blobSha(r.text);
    clearDraft(store);
    draft = null;
    showCatalog(fileCatalog);
    notice(r.unchanged
      ? 'Na GitHubu už je stejný katalog, nic se neměnilo.'
      : 'Uloženo do GitHubu. Stránka se nasadí asi za 1–2 minuty; tablet změnu načte sám po 10 minutách nečinnosti, hned po obnovení stránky.');
    return;
  }
  if (r.conflict) {
    conflictRemote = r.remote;
    renderDraft();
    $('gh-conflict').scrollIntoView({ block: 'center' });
    notice('Katalog se mezitím změnil jinde (jiný počítač nebo tablet). Nic se nepřepsalo – vyber níž, co dál.');
    return;
  }
  renderDraft();
  notice(`Uložení se nepovedlo: ${r.error}. Změny zůstávají v tomto prohlížeči.`);
}

function setupGitHub() {
  $('gh-save').addEventListener('click', () => saveGitHub());
  $('gh-overwrite').addEventListener('click', () => { if (conflictRemote) saveGitHub(conflictRemote.sha); });
  $('gh-take').addEventListener('click', async () => {
    const remote = conflictRemote;
    if (!remote || !remote.catalog) { notice('Nová verze z GitHubu není platný katalog – nejde ji vzít.'); return; }
    if (!confirm('Vzít novou verzi z GitHubu a zahodit tvoje neuložené změny?')) return;
    conflictRemote = null;
    store.setItem(LAST_KEY, remote.text);
    fileCatalog = remote.catalog;
    fileText = remote.text;
    fileBase = remote.sha;
    dropDraft();
    notice('Načtená nová verze z GitHubu.');
  });
  $('gh-token-save').addEventListener('click', async () => {
    const v = $('gh-token').value.trim();
    if (!isTokenFormat(v)) { notice('Klíč GitHubu začíná github_pat_ (nebo ghp_) – zkopíruj ho celý.'); return; }
    store.setItem(GH_TOKEN_KEY, v);
    $('gh-token').value = '';
    renderDraft();
    notice('Klíč uložený v tomto prohlížeči, zkouším ho…');
    const r = await loadFromGitHub({ token: v, fetchFn: (u, o) => fetch(u, o) });
    notice(r.ok ? 'Klíč funguje: katalog na GitHubu jde přečíst.' : `Klíč je uložený, ale: ${r.error}.`);
  });
  $('gh-token-drop').addEventListener('click', () => {
    store.removeItem(GH_TOKEN_KEY);
    renderDraft();
    notice('Klíč GitHubu smazaný z tohoto prohlížeče.');
  });
}

function catalogNotice(text) {
  const n = $('catalog-notice');
  n.textContent = text;
  n.hidden = false;
}

function renderCategories() {
  const box = $('cats');
  box.textContent = '';
  // Plán dne (je-li) jako první obrázek vlevo, pak kategorie katalogu.
  for (const c of kidsCategories(catalog)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cat';
    b.style.setProperty('--tile', c.color || '#ffa726');
    b.dataset.id = c.id;
    b.setAttribute('aria-label', c.title || c.id);
    b.classList.toggle('active', c.id === view.category);
    b.innerHTML = picture(c.image);
    b.addEventListener('click', () => {
      // Z videa zpátky na dlaždice: ťuknutí na kategorii video zastaví. Zvuk hraje dál, ukážou se dlaždice.
      if (screen === 'video') stopAll();
      else showScreen('tiles');
      view = selectCategory(view, c.id);
      renderCategories();
      renderTiles();
    });
    box.appendChild(b);
  }
}

function renderTiles() {
  const box = $('tiles');
  box.textContent = '';
  // V plánu dne jsou dlaždice v pořadí kroků (i slyšený příběh – rodič ho do plánu dal schválně).
  const inPlan = view.category === PLAN_ID;
  const steps = inPlan ? planSteps(catalog) : [];
  const items = inPlan ? steps.map((st) => st.item) : visibleItems(catalog, view.category, heard);
  const stepOf = new Map(steps.map((st) => [st.item.id, st.index]));
  for (const t of pageItems(items, view.page)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile';
    b.style.setProperty('--tile', t.color || '#ffa726');
    b.dataset.id = t.id;
    b.setAttribute('aria-label', `${t.title || t.id} (${SOURCE_NAMES[t.source]})`);
    b.classList.toggle('active', !!(current && current.tile.id === t.id));
    const locked = t.source === 'spotify' && !spotifyOk;
    b.classList.toggle('needs-login', locked);
    b.innerHTML = `${picture(tileImage(t))}<span class="badge">${BADGES[t.source]}</span>${locked ? `<span class="locked">${ICONS.lock}</span>` : ''}`;
    // Krok plánu, kterým se pokračuje (po obnovení stránky nebo po odchodu z plánu), jemně bliká.
    b.classList.toggle('up-next', inPlan && !current && !!session && session.step === stepOf.get(t.id));
    b.addEventListener('click', () => start(t, inPlan ? stepOf.get(t.id) : null));
    box.appendChild(b);
  }
  // Šipky stránek jen při víc než šesti dlaždicích a jen nad dlaždicemi (ne nad videem).
  const pages = pageCount(items.length);
  const onTiles = screen === 'tiles';
  $('page-prev').classList.toggle('off', !onTiles || pages < 2);
  $('page-next').classList.toggle('off', !onTiles || pages < 2);
  $('page-prev').disabled = view.page === 0;
  $('page-next').disabled = view.page >= pages - 1;
}

// Obrazovka: dlaždice, Právě hraje (velký obrázek hrající dlaždice a proužek) nebo video.
function showScreen(name) {
  screen = name;
  $('tiles').hidden = name !== 'tiles';
  $('now').hidden = name !== 'now';
  $('stage').hidden = name !== 'video';
  if (name === 'now') renderNow();
  renderTiles();
}

function renderNow() {
  if (!current) return;
  const art = $('now-art');
  art.style.setProperty('--tile', current.tile.color || '#ffa726');
  art.innerHTML = picture(tileImage(current.tile));
  tickNow();
}

// Proužek přehrání a „dýchání“ obrázku, když hraje; běží jen na obrazovce Právě hraje.
async function tickNow() {
  if (screen !== 'now' || !current) return;
  const { engine } = current;
  // Se zarážkou v minutách ukazuje proužek, kolik z ní uběhlo; jinak kolik je přehráno.
  const timed = session && session.itemId === current.tile.id ? sessionShare(session) : null;
  const share = timed !== null ? timed : progress(await engine.position(), await engine.duration());
  $('now-fill').style.width = `${Math.round(share * 1000) / 10}%`;
  $('now').classList.toggle('playing', engine.playing);
}
setInterval(tickNow, 1000);

// Popis pro zamčenou obrazovku a Bluetooth (název a obrázek dlaždice).
function setMediaSession(tile) {
  if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
  navigator.mediaSession.metadata = new MediaMetadata(mediaInfo(tile, location.href));
}

function setupMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const on = (action, fn) => { try { navigator.mediaSession.setActionHandler(action, fn); } catch { /* prohlížeč akci nezná */ } };
  on('play', () => { if (current) { current.engine.resume(); setTimeout(updateControls, 300); } });
  on('pause', () => { if (current) { current.engine.pause(); setTimeout(updateControls, 300); } });
  on('nexttrack', playNext);
}

// Doposlechnutý příběh zmizí z dětské nabídky (hudba zůstává); rodič ho vrátí v rodičovském pohledu.
function hearStory(tile) {
  const item = catalog.items.find((it) => it.id === tile.id);
  setHeard(markHeard(heard, item || tile));
}

function setHeard(next) {
  if (next === heard) return;
  heard = next;
  saveHeard(store, heard);
  renderTiles();
  if (parentUi) parentUi.render();
}

// Každou sekundu, počítá se jen přehrávání: odpočet zarážky (dosažená = konec položky) a celkový čas na den
// (minutu předem přesýpací hodiny, vypršel = ztišení a obrazovka Konec; nový den nebo přidaný čas Konec zavře).
function tickTime() {
  const now = Date.now();
  const playing = !!(current && current.engine.playing) && !ending;
  const inSession = !!(current && session && session.itemId === current.tile.id);
  if (inSession) {
    session = tickSession(session, now, playing);
    saveSession(store, session);
  }
  day = tickDay(day, now, dayOf(new Date(now)), playing);
  saveDay(store, day);
  renderTheme();
  const st = renderDay();
  if (st.phase === 'end') { if (!ending && !endOn) timeUp(); return; }
  if (endOn) showEnd(false);
  if (inSession && sessionDue(session)) stopReached();
}
setInterval(tickTime, 1000);

// Puntíky zbývajícího času (bez čísel), přesýpací hodiny poslední minutu, pro rodiče text.
function renderDay() {
  const st = dayState(day, dailyLimitMs(catalog));
  const { total, full } = dayDots(st);
  const box = $('day-dots');
  box.hidden = total === 0;
  if (box.childElementCount !== total) {
    box.textContent = '';
    for (let i = 0; i < total; i += 1) box.append(document.createElement('span'));
  }
  [...box.children].forEach((s, i) => s.classList.toggle('full', i < full));
  $('hourglass').hidden = st.phase !== 'warn';
  $('day-status').textContent = dayText(st);
  return st;
}

// Čas na den vypršel: zvuk se během pár sekund ztiší, přehrávání se zastaví a ukáže se obrazovka Konec.
async function timeUp() {
  ending = true;
  if (current && current.engine.playing) {
    const { engine } = current;
    for (let i = 9; i >= 0; i -= 1) {
      engine.setVolume(i / 10);
      await new Promise((r) => { setTimeout(r, 400); });
    }
  }
  stopAll();
  for (const e of Object.values(engines)) e.setVolume(1);
  ending = false;
  showEnd(true);
}

function showEnd(on) {
  endOn = on;
  $('end').hidden = !on;
}

// Rodič přidá čas (jen dnes, jen toto zařízení): obrazovka Konec se zavře.
function addDayTime(minutes) {
  day = addBonus(day, minutes * 60 * 1000, dayOf(new Date()));
  saveDay(store, day);
  tickTime();
  notice(`Přidáno ${minutes} min na dnes.`);
}

// Večerní vzhled: od hodiny z katalogu (výchozí 19:00) sám tmavý, ráno v 6:00 zase světlý.
let evening = null;
function renderTheme() {
  const on = isEvening(new Date(), eveningOf(catalog));
  if (on === evening) return;
  evening = on;
  document.documentElement.classList.toggle('evening', on);
  document.querySelector('meta[name=theme-color]').setAttribute('content', on ? '#1d1b3a' : '#ffd23f');
}

const timeIsUp = () => ending || dayState(day, dailyLimitMs(catalog)).phase === 'end';

function setSession(next) {
  session = next;
  saveSession(store, session);
}

// Zarážka dosažená: v plánu dne naskočí další krok; jinak se přehrávání zastaví a vrátí se dlaždice
// (nové ťuknutí začne nový odpočet).
function stopReached() {
  if (session && session.step !== null) { advancePlan(session.step); return; }
  setSession(null);
  stopAll();
}

// Plán dne: další krok po kroku step; po posledním se přehrávání zastaví a plán začne příště od začátku.
function advancePlan(step) {
  const next = nextStep(catalog, step);
  if (!next) { setSession(null); stopAll(); return; }
  start(next.item, next.index);
}

// Rodič ťukne Spustit plán teď: rodičovský pohled se zavře a hraje první krok (ťuknutí rodiče pustí zvuk).
function startPlan() {
  const first = planSteps(catalog)[0];
  if (!first) return;
  hideParent();
  view = selectCategory(view, PLAN_ID);
  renderCategories();
  setSession(null);
  start(first.item, first.index);
}

// Zarážka dlaždice z katalogu (dlaždice ze zkoušky žádnou nemá).
function itemStop(tile) {
  const item = catalog.items.find((it) => it.id === tile.id);
  return normalizeStop(item ? item.stop : tile.stop);
}

// Dohráno: dlaždice se vrátí, hraj/pauza zhasne (Spotify po albu sám pokračuje jinou hudbou: zastavit).
function finished() {
  if (current && session && session.itemId === current.tile.id) {
    if (session.step !== null) { advancePlan(session.step); return; }
    setSession(null);
  }
  if (current) current.engine.stop();
  current = null;
  showScreen('tiles');
  updateControls();
}

// step = krok plánu dne (null = dlaždice mimo plán): zarážka z kroku, jinak z dlaždice.
function start(tile, step = null) {
  // Čas na den vypršel: nic nového nehraje (obrazovka Konec, zavře ji jen PIN rodiče).
  if (!tile || timeIsUp()) return;
  const sameStep = !!session && session.step === step;
  if (sameStep && tapAction(current && current.tile, tile, current && current.failed) === 'show') { showScreen(screenFor(tile)); return; }
  if (current && current.engine !== engines[tile.source]) current.engine.stop();
  current = { tile, engine: engines[tile.source] };
  const planned = step !== null ? stepAt(catalog, step) : null;
  setSession(beginSession(session, { itemId: tile.id, step: planned ? step : null, stop: planned ? planned.stop : itemStop(tile) }));
  $('now-fill').style.width = '0%';
  setMediaSession(tile);
  showScreen(screenFor(tile));
  current.engine.play(tile);
  setTimeout(updateControls, 500);
}

function stopAll() {
  if (current) current.engine.stop();
  current = null;
  showScreen('tiles');
  updateControls();
}

function updateControls() {
  const playing = !!(current && current.engine.playing);
  $('toggle').innerHTML = playing ? ICONS.pause : ICONS.play;
  $('toggle').disabled = !current;
  $('next').disabled = !current;
  $('now').classList.toggle('playing', playing);
}

// Další: dlaždice za právě hrající v její kategorii (za poslední zase první).
function playNext() {
  if (!current) return;
  // V plánu dne: další krok plánu.
  if (session && session.step !== null && session.itemId === current.tile.id) { advancePlan(session.step); return; }
  // Dlaždice spuštěná ze zkoušky nemá kategorii: vezme se z katalogu podle id.
  const inCatalog = catalog.items.find((it) => it.id === current.tile.id);
  const items = visibleItems(catalog, (inCatalog || current.tile).category, heard);
  const next = nextItem(items, current.tile.id);
  if (next) start(next);
}

// --- Zámek v rohu: podržet asi 3 s = rodičovský pohled (PIN) ---
const HOLD_MS = 3000;
function showParent() {
  parentUi.open();
}
function hideParent() {
  parentUi.close();
}
// Zámek je v ovládání a na obrazovce Konec (ta jinak nejde zavřít).
function setupLock() {
  for (const lock of [$('lock'), $('end-lock')]) {
    lock.innerHTML = ICONS.lock;
    let timer = null;
    const cancel = () => { clearTimeout(timer); timer = null; lock.classList.remove('holding'); };
    lock.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      lock.classList.add('holding');
      timer = setTimeout(() => { cancel(); showParent(); }, HOLD_MS);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) lock.addEventListener(ev, cancel);
    lock.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  $('hourglass').innerHTML = ICONS.hourglass;
  $('end-art').innerHTML = ICONS.sleep;
  $('parent-close').addEventListener('click', hideParent);
}

function setupControls() {
  $('next').innerHTML = ICONS.next;
  $('page-prev').innerHTML = ICONS.left;
  $('page-next').innerHTML = ICONS.right;
  $('next').addEventListener('click', playNext);
  $('page-prev').addEventListener('click', () => { view = turnPage(view, -1, visibleItems(catalog, view.category, heard).length); renderTiles(); });
  $('page-next').addEventListener('click', () => { view = turnPage(view, 1, visibleItems(catalog, view.category, heard).length); renderTiles(); });
  const toggle = () => {
    if (!current) return;
    if (current.engine.playing) current.engine.pause(); else current.engine.resume();
    setTimeout(updateControls, 300);
  };
  $('toggle').addEventListener('click', toggle);
  // Ťuknutí na velký obrázek Právě hraje = hraj/pauza; u videa ťuknutí na štít přes video totéž (odkazy ve videu nejdou).
  $('now-art').addEventListener('click', toggle);
  $('shield').addEventListener('click', toggle);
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
    if (seconds < 10 || !isTrialTile(mark.tile.id)) return; // krátké přepnutí nic neříká; zapisuje se jen zkouška
    const moved = (await mark.engine.position()) - mark.pos;
    setResult(mark.tile.id, 'screenOff', moved > seconds * 0.5);
    setResult(mark.tile.id, 'detail', `zhasnuto ${Math.round(seconds)} s, přehráno ${Math.max(0, Math.round(moved))} s`);
    updateControls();
  });
}

function setupParent() {
  parentUi = createParentUi({
    store,
    picture,
    getCatalog: () => catalog,
    getCategory: () => view.category,
    getHeard: () => heard,
    setHeard,
    startPlan,
    setCatalog,
    notice,
    onUnlock: () => { renderDraft(); renderResults(); },
    renderDay,
    addDayTime,
    renderTheme,
  });
  $('draft-drop').addEventListener('click', () => {
    if (confirm('Zahodit neuložené změny katalogu v tomto prohlížeči?')) { dropDraft(); notice('Neuložené změny zahozené.'); }
  });
}

async function startApp() {
  setupParent();
  setupGitHub();
  await loadCatalog();
  tickTime(); // vypršel-li čas už dřív dnes, Konec se ukáže hned po obnovení stránky
  setupRefresh();
  renderDraft();
  renderCategories();
  renderTiles();
  setupControls();
  setupLock();
  setupSpotify();
  setupScreenOff();
  setupMediaSession();
  renderResults();
  updateControls();
  await finishLogin();
  await renderSpotify();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

startApp();
