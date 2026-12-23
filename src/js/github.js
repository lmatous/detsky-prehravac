// Uložení katalogu do GitHubu (rozhraní REST, obsah souboru): rodičovský pohled zapíše src/catalog.json jedním commitem.
// Přístupový klíč jen v localStorage rodiče, nikdy v souboru. Čisté funkce, síť (fetch) a crypto se předávají,
// aby šly zkoušet v Node s podvrženou odpovědí (node --test) – testy na skutečný GitHub nic nezapisují.
import { validateCatalog, parseCatalog } from './catalog.js';

export const GH = { api: 'https://api.github.com', repo: 'lmatous/detsky-prehravac', branch: 'main', path: 'src/catalog.json' };
export const GH_TOKEN_KEY = 'dp.github.token';

// Klíč GitHubu: jemně omezený (github_pat_…) nebo klasický (ghp_…). Jen kontrola tvaru, ne platnosti.
export function isTokenFormat(token) {
  return typeof token === 'string' && /^(github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{30,})$/.test(token.trim());
}

// Text souboru katalogu: odsazený JSON s koncem řádku (čitelný rozdíl v Gitu).
export function catalogText(catalog) {
  return `${JSON.stringify(catalog, null, 2)}\n`;
}

export function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function fromBase64(b64) {
  const bin = atob(String(b64).replace(/\s+/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

// Otisk souboru tak, jak ho počítá Git (blob SHA-1). GitHub ho vrací jako „sha“ souboru; stránka ho spočítá
// z textu, který stáhla, a pozná tak, z které verze rodič změny udělal (bez klíče a bez sítě navíc).
export async function blobSha(text, subtle = globalThis.crypto.subtle) {
  const body = new TextEncoder().encode(text);
  const head = new TextEncoder().encode(`blob ${body.length}\0`);
  const all = new Uint8Array(head.length + body.length);
  all.set(head);
  all.set(body, head.length);
  const sum = await subtle.digest('SHA-1', all);
  return [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const headers = (token) => ({
  Accept: 'application/vnd.github+json',
  Authorization: `Bearer ${token.trim()}`,
  'X-GitHub-Api-Version': '2022-11-28',
});

export function contentsUrl(gh = GH) {
  return `${gh.api}/repos/${gh.repo}/contents/${gh.path}`;
}

// Žádost o přečtení souboru (kvůli sha a souběhu). cache: no-store, ať je vidět opravdu poslední verze.
export function getRequest(token, gh = GH) {
  return { url: `${contentsUrl(gh)}?ref=${encodeURIComponent(gh.branch)}`, init: { method: 'GET', headers: headers(token), cache: 'no-store' } };
}

// Žádost o zápis. Chybný katalog se neuloží: vrací { ok: false, errors }.
export function putRequest({ catalog, sha, token, message = 'Katalog z rodičovského pohledu' }, gh = GH) {
  const errors = validateCatalog(catalog);
  if (errors.length) return { ok: false, errors };
  if (!isTokenFormat(token || '')) return { ok: false, errors: ['chybí klíč GitHubu'] };
  const body = { message, content: toBase64(catalogText(catalog)), branch: gh.branch };
  if (sha) body.sha = sha;
  return { ok: true, url: contentsUrl(gh), init: { method: 'PUT', headers: { ...headers(token), 'Content-Type': 'application/json' }, body: JSON.stringify(body) } };
}

// Stav odpovědi GitHubu → co se stalo (text pro rodiče).
export function explainStatus(status) {
  if (status === 200 || status === 201) return { kind: 'ok' };
  if (status === 409 || status === 422) return { kind: 'conflict' };
  if (status === 401) return { kind: 'error', error: 'klíč GitHubu neplatí (vypršel nebo je špatně zkopírovaný)' };
  if (status === 403) return { kind: 'error', error: 'klíč nesmí zapisovat: na GitHubu mu dej Contents: Read and write' };
  if (status === 404) return { kind: 'error', error: 'repozitář nebo soubor nenalezen: má klíč přístup k repozitáři detsky-prehravac?' };
  return { kind: 'error', error: `GitHub odpověděl ${status}` };
}

// Přečte katalog z GitHubu. Vrací { ok, sha, text, catalog } nebo { ok: false, error }.
export async function loadFromGitHub({ token, fetchFn }, gh = GH) {
  const { url, init } = getRequest(token, gh);
  let res;
  try { res = await fetchFn(url, init); } catch { return { ok: false, error: 'GitHub nejde zastihnout (bez internetu?)' }; }
  const st = explainStatus(res.status);
  if (st.kind !== 'ok') return { ok: false, error: st.error || `GitHub odpověděl ${res.status}` };
  const json = await res.json();
  const text = fromBase64(json.content || '');
  const parsed = parseCatalog(text);
  return { ok: true, sha: json.sha, text, catalog: parsed.ok ? parsed.catalog : null, errors: parsed.errors };
}

// Uloží katalog. base = sha verze, ze které změny vznikly. Změnil-li se soubor mezitím (jiný počítač), nic
// se nepřepíše: vrátí { ok: false, conflict: true, remote } s novou verzí, rodič rozhodne.
// Úspěch: { ok: true, sha, text }.
export async function saveToGitHub({ catalog, base, token, fetchFn, message }, gh = GH) {
  const text = catalogText(catalog);
  if (!base) {
    const remote = await loadFromGitHub({ token, fetchFn }, gh);
    if (!remote.ok) return remote;
    if (remote.text === text) return { ok: true, sha: remote.sha, text, unchanged: true };
    return { ok: false, conflict: true, remote };
  }
  const req = putRequest({ catalog, sha: base, token, message }, gh);
  if (!req.ok) return { ok: false, error: req.errors.join('; ') };
  let res;
  try { res = await fetchFn(req.url, req.init); } catch { return { ok: false, error: 'GitHub nejde zastihnout (bez internetu?)' }; }
  const st = explainStatus(res.status);
  if (st.kind === 'ok') {
    const json = await res.json();
    return { ok: true, sha: json && json.content ? json.content.sha : null, text };
  }
  if (st.kind === 'conflict') {
    const remote = await loadFromGitHub({ token, fetchFn }, gh);
    if (!remote.ok) return remote;
    if (remote.text === text) return { ok: true, sha: remote.sha, text, unchanged: true };
    return { ok: false, conflict: true, remote };
  }
  return { ok: false, error: st.error };
}
