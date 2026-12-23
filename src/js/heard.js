// Slyšené příběhy: doposlechnutý příběh (druh story) zmizí z dětské nabídky, hudba zůstává (FR-10, rozhodnutí 6).
// Pamatuje se v prohlížeči zařízení, kde dítě poslouchalo (localStorage), ne v katalogu. Rodič ho vrátí,
// nebo dlaždici skryje napořád (skrytí je v katalogu). Čisté funkce bez prohlížeče (node --test).
import { categoryItems } from './catalog.js';

export const HEARD_KEY = 'dp.heard';

// { version: 1, items: { <id dlaždice>: <kdy doposlechnuto, ms> } }
export function emptyHeard() {
  return { version: 1, items: {} };
}

export function loadHeard(storage) {
  try {
    const h = JSON.parse(storage.getItem(HEARD_KEY));
    if (h && h.version === 1 && h.items && typeof h.items === 'object' && !Array.isArray(h.items)) {
      const items = {};
      for (const [id, t] of Object.entries(h.items)) if (Number.isFinite(t)) items[id] = t;
      return { version: 1, items };
    }
  } catch { /* poškozený záznam = nic neslyšeno */ }
  return emptyHeard();
}

export function saveHeard(storage, heard) {
  storage.setItem(HEARD_KEY, JSON.stringify(heard));
}

export function isStory(item) {
  return !!item && item.kind === 'story';
}

// Doposlechnuto: příběh se zapíše, hudba ne (vrací stejný objekt, když se nic nemění).
export function markHeard(heard, item, now = Date.now()) {
  if (!isStory(item) || heard.items[item.id]) return heard;
  return { version: 1, items: { ...heard.items, [item.id]: now } };
}

export function isHeard(heard, id) {
  return !!(heard && heard.items && heard.items[id]);
}

// Rodič vrátí příběh dítěti (ids = jedno id nebo seznam; bez ids = všechny).
export function unhear(heard, ids) {
  if (ids === undefined) return emptyHeard();
  const drop = new Set(Array.isArray(ids) ? ids : [ids]);
  const items = {};
  for (const [id, t] of Object.entries(heard.items)) if (!drop.has(id)) items[id] = t;
  return { version: 1, items };
}

// Slyšené dlaždice, které jsou v katalogu (příběhy); smazané dlaždice se nepočítají.
export function heardItems(catalog, heard) {
  if (!catalog || !Array.isArray(catalog.items)) return [];
  return catalog.items.filter((it) => isStory(it) && isHeard(heard, it.id));
}

// Co vidí dítě v kategorii: bez skrytých a bez slyšených příběhů.
export function visibleItems(catalog, categoryId, heard) {
  return categoryItems(catalog, categoryId).filter((it) => !(isStory(it) && isHeard(heard, it.id)));
}
