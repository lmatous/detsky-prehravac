// Vstup stránky: načte katalog a zaregistruje service worker. Obrazovky přidají další položky backlogu.
import { parseCatalog } from './catalog.js';

async function start() {
  const app = document.getElementById('app');
  try {
    const res = await fetch('catalog.json', { cache: 'no-cache' });
    const { ok, catalog } = parseCatalog(await res.text());
    app.dataset.items = ok ? String(catalog.items.length) : '0';
  } catch {
    app.dataset.items = '0';
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

start();
