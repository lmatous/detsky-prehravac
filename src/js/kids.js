// Dětská obrazovka Velké dlaždice: výběr kategorie, stránky po šesti dlaždicích a „další“.
// Čisté funkce bez prohlížeče, aby šly zkoušet v Node (node --test). Kreslí app.js.

export const PAGE_SIZE = 6;

// Počet stránek dlaždic (aspoň jedna, i prázdná).
export function pageCount(count, size = PAGE_SIZE) {
  return Math.max(1, Math.ceil(Math.max(0, count) / size));
}

// Stránka v mezích 0 … počet−1.
export function clampPage(page, count, size = PAGE_SIZE) {
  const last = pageCount(count, size) - 1;
  return Math.min(Math.max(0, Number.isInteger(page) ? page : 0), last);
}

// Dlaždice jedné stránky.
export function pageItems(items, page, size = PAGE_SIZE) {
  const p = clampPage(page, items.length, size);
  return items.slice(p * size, p * size + size);
}

// Stav obrazovky { category, page }: první kategorie, když vybraná v katalogu není.
export function initialView(catalog, prev = {}) {
  const cats = (catalog && catalog.categories) || [];
  const keep = cats.some((c) => c.id === prev.category);
  return { category: keep ? prev.category : (cats[0] ? cats[0].id : null), page: keep ? prev.page || 0 : 0 };
}

// Ťuknutí na kategorii: přepne dlaždice a začne od první stránky.
export function selectCategory(view, id) {
  return { ...view, category: id, page: 0 };
}

// Šipka stránek: posun o krok (−1 / +1) v mezích.
export function turnPage(view, step, count, size = PAGE_SIZE) {
  return { ...view, page: clampPage(view.page + step, count, size) };
}

// Stránka, na které dlaždice je (−1 = není v seznamu).
export function pageOfItem(items, id, size = PAGE_SIZE) {
  const i = items.findIndex((it) => it.id === id);
  return i < 0 ? -1 : Math.floor(i / size);
}

// Tlačítko „další“: dlaždice za právě hrající v její kategorii, za poslední zase první. Prázdný seznam = null.
export function nextItem(items, currentId) {
  if (!items.length) return null;
  const i = items.findIndex((it) => it.id === currentId);
  return items[(i + 1) % items.length];
}
