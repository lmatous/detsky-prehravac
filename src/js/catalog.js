// Katalog přehrávače: načtení a kontrola jednoho sdíleného souboru (catalog.json).
// Čisté funkce bez prohlížeče, aby šly zkoušet v Node (node --test).

export const SOURCES = ['audio', 'youtube', 'spotify'];
export const KINDS = ['music', 'story'];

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
    if (typeof c.image !== 'string' || !c.image) errors.push(`kategorie ${c.id}: chybí obrázek`);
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
    if (typeof it.url !== 'string' || !/^https:\/\//.test(it.url)) errors.push(`položka ${it.id}: odkaz musí začínat https://`);
    if (typeof it.image !== 'string' || !it.image) errors.push(`položka ${it.id}: chybí obrázek`);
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
