// Katalog přehrávače: načtení a kontrola jednoho sdíleného souboru (catalog.json).
// Čisté funkce bez prohlížeče, aby šly zkoušet v Node (node --test).
import { isValidStop, isValidDaily, MIN_DAILY, MAX_DAILY, isValidClock } from './timer.js';

// Plán dne (plan.js): nejvýš tolik kroků.
export const MAX_STEPS = 30;

export const SOURCES = ['audio', 'youtube', 'spotify'];
export const KINDS = ['music', 'story'];
export const CATALOG_URL = 'catalog.json';
// Poslední dobrý katalog v prohlížeči: s chybným nebo nedostupným souborem dětská část jede dál s ním.
export const LAST_KEY = 'dp.catalog.last';

const isHttps = (v) => typeof v === 'string' && /^https:\/\//.test(v);

export function emptyCatalog() {
  return { version: 1, categories: [], items: [] };
}

// Zkontroluje objekt katalogu. Vrací seznam chyb (prázdný = v pořádku).
export function validateCatalog(data) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['katalog není objekt'];
  }
  if (!Number.isInteger(data.version) || data.version < 1) {
    errors.push('chybí verze katalogu (version: 1)');
  }
  const categories = Array.isArray(data.categories) ? data.categories : null;
  const items = Array.isArray(data.items) ? data.items : null;
  if (!categories) errors.push('chybí seznam kategorií (categories)');
  if (!items) errors.push('chybí seznam položek (items)');
  if (!categories || !items) return errors;

  const catIds = new Set();
  categories.forEach((c, i) => {
    if (!c || typeof c.id !== 'string' || !c.id) { errors.push(`kategorie ${i + 1}: chybí id`); return; }
    if (catIds.has(c.id)) errors.push(`kategorie ${c.id}: id je dvakrát`);
    catIds.add(c.id);
    if (!imageOf(c.image)) errors.push(`kategorie ${c.id}: chybí obrázek`);
  });

  const itemIds = new Set();
  items.forEach((it, i) => {
    const name = it && it.id ? it.id : `${i + 1}`;
    if (!it || typeof it.id !== 'string' || !it.id) { errors.push(`položka ${name}: chybí id`); return; }
    if (itemIds.has(it.id)) errors.push(`položka ${it.id}: id je dvakrát`);
    itemIds.add(it.id);
    if (!catIds.has(it.category)) errors.push(`položka ${it.id}: neznámá kategorie „${it.category}“`);
    if (!SOURCES.includes(it.source)) errors.push(`položka ${it.id}: neznámý zdroj „${it.source}“`);
    if (it.kind !== undefined && !KINDS.includes(it.kind)) errors.push(`položka ${it.id}: neznámý druh „${it.kind}“`);
    // Vlastní zvuk smí mít místo pevného odkazu podcast (feed = RSS, hraje nejnovější díl).
    const podcast = it.source === 'audio' && it.url === undefined && it.feed !== undefined;
    if (podcast ? !isHttps(it.feed) : !isHttps(it.url)) errors.push(`položka ${it.id}: odkaz musí začínat https://`);
    if (!imageOf(it.image)) errors.push(`položka ${it.id}: chybí obrázek`);
    if (it.stop !== undefined && !isValidStop(it.stop)) errors.push(`položka ${it.id}: zarážka je „end“ nebo 1–240 minut`);
  });
  return errors.concat(planErrors(data.plan, itemIds), timeErrors(data.time));
}

// Nastavení času (nepovinné): { daily: minuty celkového času na den, evening: „HH:MM“ večerního vzhledu }.
function timeErrors(time) {
  if (time === undefined) return [];
  if (!time || typeof time !== 'object' || Array.isArray(time)) return ['nastavení času (time) není objekt'];
  const errors = [];
  if (time.daily !== undefined && !isValidDaily(time.daily)) errors.push(`celkový čas na den je ${MIN_DAILY}–${MAX_DAILY} minut`);
  if (time.evening !== undefined && !isValidClock(time.evening)) errors.push('večerní vzhled: hodina je HH:MM');
  return errors;
}

// Plán dne (nepovinný): [{ item: <id dlaždice>, stop? }], každá dlaždice nejvýš jednou.
function planErrors(plan, itemIds) {
  if (plan === undefined) return [];
  if (!Array.isArray(plan)) return ['plán (plan) není seznam'];
  const errors = [];
  if (plan.length > MAX_STEPS) errors.push(`plán má víc než ${MAX_STEPS} kroků`);
  const seen = new Set();
  plan.forEach((s, i) => {
    if (!s || typeof s.item !== 'string') { errors.push(`plán, krok ${i + 1}: chybí dlaždice`); return; }
    if (!itemIds.has(s.item)) errors.push(`plán, krok ${i + 1}: neznámá dlaždice „${s.item}“`);
    if (seen.has(s.item)) errors.push(`plán, krok ${i + 1}: dlaždice ${s.item} je v plánu dvakrát`);
    seen.add(s.item);
    if (s.stop !== undefined && !isValidStop(s.stop)) errors.push(`plán, krok ${i + 1}: zarážka je „end“ nebo 1–240 minut`);
  });
  return errors;
}

// Načte text souboru katalogu. Vrací { ok, catalog, errors }.
export function parseCatalog(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, catalog: null, errors: ['katalog není platný JSON'] };
  }
  const errors = validateCatalog(data);
  return { ok: errors.length === 0, catalog: errors.length ? null : data, errors };
}

// Vybere katalog pro stránku: nový soubor, když je v pořádku; jinak poslední dobrý z prohlížeče; jinak prázdný.
// text = null: soubor nešel stáhnout. Vrací { catalog, errors, source: 'file' | 'last' | 'empty' }.
export function chooseCatalog(text, lastText) {
  const fresh = text === null ? { ok: false, errors: ['katalog nejde stáhnout (bez internetu?)'] } : parseCatalog(text);
  if (fresh.ok) return { catalog: fresh.catalog, errors: [], source: 'file' };
  const last = lastText ? parseCatalog(lastText) : { ok: false };
  if (last.ok) return { catalog: last.catalog, errors: fresh.errors, source: 'last' };
  return { catalog: emptyCatalog(), errors: fresh.errors, source: 'empty' };
}

// Obrázek kategorie nebo dlaždice: „icon:<název>“ = vlastní kresba stránky (icons.js), jinak cesta v katalogu
// nebo https adresa. Cokoli jiného (např. javascript:) = null.
export function imageOf(image) {
  if (typeof image !== 'string' || !image) return null;
  const icon = image.match(/^icon:([a-z0-9-]+)$/);
  if (icon) return { type: 'icon', name: icon[1] };
  if (isHttps(image) || /^(?![a-z][a-z0-9+.-]*:)(?!\/\/)[\w./-]+$/i.test(image)) return { type: 'url', src: image };
  return null;
}

// Dlaždice kategorie v pořadí katalogu; skryté (hidden: true) dítě nevidí.
export function categoryItems(catalog, categoryId) {
  if (!catalog || !Array.isArray(catalog.items)) return [];
  return catalog.items.filter((it) => it.category === categoryId && !it.hidden);
}

// Tablet si katalog stáhne znovu po 10 minutách nečinnosti (nic nehraje, rodičovský pohled zavřený).
export const REFRESH_MS = 10 * 60 * 1000;
export function needsRefresh(lastLoad, now, busy) {
  return !busy && now - lastLoad >= REFRESH_MS;
}

// Adresa katalogu bez mezipaměti: proměnná v adrese obejde i mezipaměť GitHub Pages (asi 10 minut).
export function freshCatalogUrl(now) {
  return `${CATALOG_URL}?v=${now}`;
}
