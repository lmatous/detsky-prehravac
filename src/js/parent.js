// Rodičovský pohled: PIN, rozpoznání vloženého odkazu, dotažení názvu a obrázku, úpravy katalogu jako koncept.
// Čisté funkce bez prohlížeče (síť a crypto se předávají), aby šly zkoušet v Node (node --test).
import { youtubeId, spotifyUri } from './trial.js';
import { validateCatalog, imageOf, KINDS } from './catalog.js';

export const PIN_KEY = 'dp.parent.pin';
export const UNLOCK_KEY = 'dp.parent.until';
export const DRAFT_KEY = 'dp.catalog.draft';
export const PIN_LENGTH = 4;
// Odemčený rodičovský pohled vydrží 10 minut (návrat z přihlášení Spotify bez nového PINu).
export const UNLOCK_MS = 10 * 60 * 1000;

// --- PIN: v prohlížeči jen otisk (SHA-256 se solí), ne čitelně. Chrání před dětmi, ne před dospělým. ---
export function isPinFormat(pin) {
  return typeof pin === 'string' && new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export function randomSalt(cryptoObj = globalThis.crypto) {
  return hex(cryptoObj.getRandomValues(new Uint8Array(16)));
}

async function pinHash(pin, salt, subtle) {
  return hex(await subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`)));
}

export async function makePinRecord(pin, salt, subtle = globalThis.crypto.subtle) {
  if (!isPinFormat(pin)) throw new Error(`PIN má ${PIN_LENGTH} číslice`);
  return { version: 1, salt, hash: await pinHash(pin, salt, subtle) };
}

export async function checkPin(record, pin, subtle = globalThis.crypto.subtle) {
  if (!record || typeof record.salt !== 'string' || typeof record.hash !== 'string' || !isPinFormat(pin)) return false;
  return (await pinHash(pin, record.salt, subtle)) === record.hash;
}

export function loadPinRecord(storage) {
  try {
    const r = JSON.parse(storage.getItem(PIN_KEY));
    return r && r.version === 1 && r.salt && r.hash ? r : null;
  } catch { return null; }
}

// Je rodičovský pohled ještě odemčený (do kdy: číslo v ms)?
export function stillUnlocked(until, now = Date.now()) {
  const t = Number(until);
  return Number.isFinite(t) && t > now;
}

// --- Vložený odkaz: odkud je a jak ho přehrát ---
const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav)$/i;
const FEED_HINT = /(\.rss|\.xml|\/rss\b|\/feed\b|[?&]format=rss)/i;
const SPOTIFY_STORY = ['show', 'episode'];

// Vrací { ok, source, url | feed, kind, ... } nebo { ok: false, error } (text pro rodiče).
export function detectLink(text) {
  const raw = typeof text === 'string' ? text.trim() : '';
  if (!raw) return { ok: false, error: 'Vlož odkaz.' };
  const yt = youtubeId(raw);
  if (yt) return { ok: true, source: 'youtube', url: `https://www.youtube.com/watch?v=${yt}`, videoId: yt, kind: 'music' };
  const sp = spotifyUri(raw);
  if (sp) {
    const [, type, id] = sp.split(':');
    return { ok: true, source: 'spotify', url: `https://open.spotify.com/${type}/${id}`, spotifyType: type, kind: SPOTIFY_STORY.includes(type) ? 'story' : 'music' };
  }
  let u;
  try { u = new URL(raw); } catch { return { ok: false, error: 'Tohle není odkaz (má začínat https://).' }; }
  if (u.protocol !== 'https:') return { ok: false, error: 'Odkaz musí začínat https:// (http:// tablet nepustí).' };
  if (AUDIO_EXT.test(u.pathname)) return { ok: true, source: 'audio', url: u.href, kind: 'story' };
  if (FEED_HINT.test(u.pathname + u.search)) return { ok: true, source: 'audio', feed: u.href, kind: 'story' };
  return { ok: false, error: 'Odkaz nepoznám: umím YouTube, Spotify, MP3 a podcast (RSS).' };
}

// --- Název a obrázek: oEmbed YouTube a Spotify (zdarma, bez klíče), u podcastu z RSS ---
export const PLACEHOLDER = { youtube: 'icon:star', spotify: 'icon:note', audio: 'icon:radio' };

export function metaUrl(link) {
  if (!link || !link.ok) return null;
  if (link.source === 'youtube') return `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link.url)}`;
  if (link.source === 'spotify') return `https://open.spotify.com/oembed?url=${encodeURIComponent(link.url)}`;
  if (link.feed) return link.feed;
  return null;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export function decodeEntities(s) {
  return String(s)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

// Název a obrázek kanálu z RSS (před první položkou <item>).
export function feedMeta(xml) {
  if (typeof xml !== 'string') return { title: '', image: null };
  const head = xml.split(/<item\b/)[0];
  const title = head.match(/<title>([\s\S]*?)<\/title>/);
  const itunes = head.match(/<itunes:image\b[^>]*\bhref="([^"]+)"/);
  const plain = head.match(/<image>[\s\S]*?<url>([\s\S]*?)<\/url>/);
  const image = decodeEntities((itunes && itunes[1]) || (plain && plain[1]) || '').trim();
  return { title: title ? decodeEntities(title[1]).trim() : '', image: /^https:\/\//.test(image) ? image : null };
}

// Název z MP3 souboru: poslední část cesty bez přípony, podtržítka a pomlčky jako mezery.
export function fileTitle(url) {
  try {
    const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || '');
    return name.replace(AUDIO_EXT, '').replace(/[_-]+/g, ' ').trim();
  } catch { return ''; }
}

// Výsledek ze sítě → { title, image, note }. body = JSON (oEmbed) nebo text (RSS); null = nepovedlo se.
export function metaFrom(link, body) {
  const out = { title: '', image: PLACEHOLDER[link.source] || 'icon:star', note: '' };
  if (link.source === 'youtube') out.image = `https://i.ytimg.com/vi/${link.videoId}/mqdefault.jpg`;
  if (link.source === 'audio' && link.url) out.title = fileTitle(link.url);
  if (body && typeof body === 'object') {
    if (typeof body.title === 'string') out.title = body.title.trim();
    if (typeof body.author_name === 'string') out.note = body.author_name.trim();
    if (link.source === 'spotify' && /^https:\/\//.test(body.thumbnail_url || '')) out.image = body.thumbnail_url;
  } else if (typeof body === 'string' && link.feed) {
    const m = feedMeta(body);
    if (m.title) out.title = m.title;
    if (m.image) out.image = m.image;
  }
  // YouTube: název bývá „Píseň | Kanál | Pro děti“ – stačí první část.
  if (link.source === 'youtube' && out.title.includes(' | ')) out.title = out.title.split(' | ')[0].trim() || out.title;
  out.title = out.title.slice(0, 80);
  out.note = out.note.slice(0, 80);
  return out;
}

// Dotáhne název a obrázek; bez sítě nebo při chybě (CORS) zůstane zástupný obrázek a rodič doplní název.
export async function fetchMeta(link, fetchFn, timeoutMs = 8000) {
  const url = metaUrl(link);
  if (!url) return { ...metaFrom(link, null), fetched: false };
  try {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    const res = await fetchFn(url, ctrl ? { signal: ctrl.signal } : {});
    if (timer) clearTimeout(timer);
    if (!res.ok) throw new Error(String(res.status));
    const body = link.feed ? await res.text() : await res.json();
    return { ...metaFrom(link, body), fetched: true };
  } catch {
    return { ...metaFrom(link, null), fetched: false };
  }
}

// --- Úpravy katalogu: vstup se nemění, vrací se nový katalog ---
export const COLORS = ['#7e57c2', '#26a69a', '#ef5350', '#42a5f5', '#66bb6a', '#ffa726', '#ec407a', '#8d6e63'];

export function slugify(text) {
  return String(text || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 30).replace(/-+$/, '');
}

export function uniqueId(base, taken) {
  const set = new Set(taken);
  const b = slugify(base) || 'polozka';
  if (!set.has(b)) return b;
  for (let i = 2; ; i += 1) if (!set.has(`${b}-${i}`)) return `${b}-${i}`;
}

const clone = (c) => {
  const next = { ...c, categories: c.categories.map((x) => ({ ...x })), items: c.items.map((x) => ({ ...x })) };
  if (Array.isArray(c.plan)) next.plan = c.plan.map((x) => ({ ...x }));
  return next;
};
const done = (catalog) => {
  const errors = validateCatalog(catalog);
  return { ok: errors.length === 0, catalog: errors.length ? null : catalog, errors };
};

// Nová dlaždice z odkazu a dotaženého názvu a obrázku. Vrací { ok, catalog, item, errors }.
export function addLink(catalog, link, meta, { category, kind, title } = {}) {
  if (!link || !link.ok) return { ok: false, catalog: null, errors: [link && link.error ? link.error : 'chybí odkaz'] };
  if (!catalog.categories.some((c) => c.id === category)) return { ok: false, catalog: null, errors: ['Vyber kategorii.'] };
  const name = String(title || (meta && meta.title) || '').trim().slice(0, 80);
  const item = {
    id: uniqueId(name || link.source, catalog.items.map((i) => i.id)),
    category,
    source: link.source,
    kind: KINDS.includes(kind) ? kind : link.kind,
    title: name || 'Bez názvu',
  };
  if (meta && meta.note) item.note = meta.note;
  if (link.feed) item.feed = link.feed; else item.url = link.url;
  item.image = (meta && imageOf(meta.image) && meta.image) || PLACEHOLDER[link.source];
  item.color = COLORS[catalog.items.length % COLORS.length];
  const next = clone(catalog);
  next.items.push(item);
  const r = done(next);
  return { ...r, item };
}

export function setHidden(catalog, id, hidden) {
  const next = clone(catalog);
  const it = next.items.find((i) => i.id === id);
  if (!it) return { ok: false, catalog: null, errors: [`dlaždice ${id} není v katalogu`] };
  if (hidden) it.hidden = true; else delete it.hidden;
  return done(next);
}

// Zarážka dlaždice: 'end' = dohrát a konec, číslo = minuty; null = bez zarážky.
export function setStop(catalog, id, stop) {
  const next = clone(catalog);
  const it = next.items.find((i) => i.id === id);
  if (!it) return { ok: false, catalog: null, errors: [`dlaždice ${id} není v katalogu`] };
  if (stop === null || stop === undefined) delete it.stop; else it.stop = stop;
  return done(next);
}

// Celkový čas na den (minuty; null = bez limitu). Prázdné nastavení času z katalogu zmizí.
export function setDaily(catalog, minutes) {
  const next = clone(catalog);
  const time = { ...(next.time || {}) };
  if (minutes === null || minutes === undefined) delete time.daily; else time.daily = minutes;
  if (Object.keys(time).length) next.time = time; else delete next.time;
  return done(next);
}

// Večerní vzhled od hodiny „HH:MM“ (null = výchozí 19:00, z katalogu zmizí).
export function setEvening(catalog, clock) {
  const next = clone(catalog);
  const time = { ...(next.time || {}) };
  if (clock === null || clock === undefined || clock === '') delete time.evening; else time.evening = clock;
  if (Object.keys(time).length) next.time = time; else delete next.time;
  return done(next);
}

export function removeItem(catalog, id) {
  const next = clone(catalog);
  next.items = next.items.filter((i) => i.id !== id);
  // Smazaná dlaždice zmizí i z plánu dne.
  if (next.plan) { next.plan = next.plan.filter((s) => s.item !== id); if (!next.plan.length) delete next.plan; }
  return done(next);
}

export function addCategory(catalog, { title, image } = {}) {
  const name = String(title || '').trim().slice(0, 40);
  if (!name) return { ok: false, catalog: null, errors: ['Napiš název kategorie (dítě ho neuvidí, je pro tebe).'] };
  const next = clone(catalog);
  next.categories.push({
    id: uniqueId(name, next.categories.map((c) => c.id)),
    title: name,
    image: imageOf(image) ? image : 'icon:star',
    color: COLORS[next.categories.length % COLORS.length],
  });
  return done(next);
}

export function renameCategory(catalog, id, title) {
  const name = String(title || '').trim().slice(0, 40);
  const next = clone(catalog);
  const c = next.categories.find((x) => x.id === id);
  if (!c) return { ok: false, catalog: null, errors: [`kategorie ${id} není v katalogu`] };
  if (name) c.title = name; else delete c.title;
  return done(next);
}

export function setCategoryImage(catalog, id, image) {
  if (!imageOf(image)) return { ok: false, catalog: null, errors: ['Obrázek: vyber kresbu, nebo vlož adresu https://…'] };
  const next = clone(catalog);
  const c = next.categories.find((x) => x.id === id);
  if (!c) return { ok: false, catalog: null, errors: [`kategorie ${id} není v katalogu`] };
  c.image = image;
  return done(next);
}

// Posun kategorie o jedno místo (dir -1 nahoru, +1 dolů); na kraji se nic nemění.
export function moveCategory(catalog, id, dir) {
  const next = clone(catalog);
  const i = next.categories.findIndex((x) => x.id === id);
  const j = i + Math.sign(dir);
  if (i < 0 || j < 0 || j >= next.categories.length) return done(next);
  [next.categories[i], next.categories[j]] = [next.categories[j], next.categories[i]];
  return done(next);
}

// Smazat jde jen prázdná kategorie (dlaždice by zůstaly bez kategorie).
export function removeCategory(catalog, id) {
  if (catalog.items.some((i) => i.category === id)) return { ok: false, catalog: null, errors: ['V kategorii jsou dlaždice: nejdřív je smaž nebo přesuň.'] };
  const next = clone(catalog);
  next.categories = next.categories.filter((c) => c.id !== id);
  return done(next);
}

// --- Koncept: změny rodiče v prohlížeči, dokud je neuloží do GitHubu. base = verze souboru, ze které vznikl. ---
export function loadDraft(storage) {
  try {
    const d = JSON.parse(storage.getItem(DRAFT_KEY));
    if (d && d.catalog && validateCatalog(d.catalog).length === 0) return { base: d.base || null, catalog: d.catalog };
  } catch { /* poškozený koncept = žádný */ }
  return null;
}

export function saveDraft(storage, draft) {
  storage.setItem(DRAFT_KEY, JSON.stringify({ base: draft.base || null, catalog: draft.catalog }));
}

export function clearDraft(storage) {
  storage.removeItem(DRAFT_KEY);
}
