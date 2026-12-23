// Zkoušky uložení katalogu do GitHubu: sestavení žádostí, souběh, chyby klíče. node --test, bez sítě:
// fetch je podvržený, na skutečný GitHub se nic neposílá. Klíče jsou vymyšlené.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  GH, isTokenFormat, catalogText, toBase64, fromBase64, blobSha, getRequest, putRequest, explainStatus,
  loadFromGitHub, saveToGitHub,
} from '../src/js/github.js';
import { needsRefresh, freshCatalogUrl, REFRESH_MS } from '../src/js/catalog.js';

const sample = () => JSON.parse(readFileSync(new URL('./data/catalog-sample.json', import.meta.url), 'utf8'));
const TOKEN = `github_pat_${'x'.repeat(30)}`;

// Podvržený GitHub: drží jeden soubor se sha, PUT s jiným sha = 409 jako skutečné rozhraní.
function fakeGitHub(initialText) {
  const state = { text: initialText, sha: null, calls: [] };
  const ready = blobSha(initialText).then((s) => { state.sha = s; });
  state.fetch = async (url, init = {}) => {
    await ready;
    state.calls.push({ url, method: init.method || 'GET', body: init.body ? JSON.parse(init.body) : null, auth: init.headers && init.headers.Authorization });
    if (init.headers.Authorization !== `Bearer ${TOKEN}`) return { ok: false, status: 401, json: async () => ({}) };
    if ((init.method || 'GET') === 'GET') return { ok: true, status: 200, json: async () => ({ sha: state.sha, content: toBase64(state.text).replace(/(.{60})/g, '$1\n') }) };
    const body = JSON.parse(init.body);
    if (body.sha !== state.sha) return { ok: false, status: 409, json: async () => ({ message: 'does not match' }) };
    state.text = fromBase64(body.content);
    state.sha = await blobSha(state.text);
    return { ok: true, status: 200, json: async () => ({ content: { sha: state.sha } }) };
  };
  return state;
}

test('otisk souboru je stejný jako v Gitu (blob SHA-1)', async () => {
  assert.equal(await blobSha('ahoj\n'), '36a0e7cf17ffe584221529d45113d821e70764a9');
});

test('base64 se zachová i s češtinou a zalomením řádků z GitHubu', () => {
  const t = 'Žluťoučký kůň úpěl ďábelské ódy\n';
  assert.equal(fromBase64(toBase64(t)), t);
  assert.equal(fromBase64(toBase64(t).replace(/(.{8})/g, '$1\n')), t);
});

test('tvar klíče: jemně omezený i klasický, jinak ne', () => {
  assert.equal(isTokenFormat(TOKEN), true);
  assert.equal(isTokenFormat(`ghp_${'a'.repeat(36)}`), true);
  for (const bad of ['', 'heslo', 'github_pat_kratky', null]) assert.equal(isTokenFormat(bad), false);
});

test('žádost o zápis: adresa, větev, sha, obsah; chybný katalog se neuloží', () => {
  const cat = sample();
  const r = putRequest({ catalog: cat, sha: 'abc', token: TOKEN });
  assert.equal(r.ok, true);
  assert.equal(r.url, 'https://api.github.com/repos/lmatous/detsky-prehravac/contents/src/catalog.json');
  assert.equal(r.init.method, 'PUT');
  assert.equal(r.init.headers.Authorization, `Bearer ${TOKEN}`);
  const body = JSON.parse(r.init.body);
  assert.deepEqual([body.branch, body.sha], ['main', 'abc']);
  assert.deepEqual(JSON.parse(fromBase64(body.content)), cat);
  assert.equal(catalogText(cat).endsWith('\n'), true);
  assert.doesNotMatch(r.init.body, new RegExp(TOKEN), 'klíč nesmí být v těle commitu');
  const bad = sample();
  bad.items[0].category = 'nic';
  const rb = putRequest({ catalog: bad, sha: 'abc', token: TOKEN });
  assert.equal(rb.ok, false);
  assert.match(rb.errors[0], /neznámá kategorie/);
  assert.equal(putRequest({ catalog: cat, sha: 'abc', token: '' }).ok, false);
  assert.match(getRequest(TOKEN).url, /\?ref=main$/);
  assert.equal(GH.path, 'src/catalog.json');
});

test('stavy odpovědi: souběh, neplatný klíč, bez práva, nenalezeno', () => {
  assert.equal(explainStatus(201).kind, 'ok');
  assert.equal(explainStatus(409).kind, 'conflict');
  assert.match(explainStatus(401).error, /neplatí/);
  assert.match(explainStatus(403).error, /Contents: Read and write/);
  assert.match(explainStatus(404).error, /přístup/);
  assert.match(explainStatus(500).error, /500/);
});

test('uložení z verze, ze které změny vznikly, projde a vrátí nové sha', async () => {
  const startText = catalogText(sample());
  const gh = fakeGitHub(startText);
  const base = await blobSha(startText);
  const changed = sample();
  changed.items[0].hidden = true;
  const r = await saveToGitHub({ catalog: changed, base, token: TOKEN, fetchFn: gh.fetch });
  assert.equal(r.ok, true);
  assert.equal(r.sha, gh.sha);
  assert.equal(r.sha, await blobSha(r.text), 'sha z GitHubu = otisk uloženého textu');
  assert.equal(JSON.parse(gh.text).items[0].hidden, true);
  assert.deepEqual(gh.calls.map((c) => c.method), ['PUT']);
});

test('souběh: soubor se mezitím změnil jinde – nic se nepřepíše, vrátí se nová verze', async () => {
  const gh = fakeGitHub(catalogText(sample()));
  const old = await blobSha(catalogText(sample()));
  const other = sample();
  other.items[1].title = 'Změna z jiného počítače';
  gh.text = catalogText(other);
  gh.sha = await blobSha(gh.text);
  const mine = sample();
  mine.items[0].hidden = true;
  const r = await saveToGitHub({ catalog: mine, base: old, token: TOKEN, fetchFn: gh.fetch });
  assert.equal(r.ok, false);
  assert.equal(r.conflict, true);
  assert.equal(r.remote.catalog.items[1].title, 'Změna z jiného počítače');
  assert.equal(JSON.parse(gh.text).items[0].hidden, undefined, 'moje změna se potichu nezapsala');
  // Rodič zvolí „uložit moje přes novou verzi“: s novým sha projde.
  const again = await saveToGitHub({ catalog: mine, base: r.remote.sha, token: TOKEN, fetchFn: gh.fetch });
  assert.equal(again.ok, true);
  assert.equal(JSON.parse(gh.text).items[0].hidden, true);
});

test('stejný obsah při souběhu = hotovo; bez výchozí verze se nejdřív čte', async () => {
  const gh = fakeGitHub(catalogText(sample()));
  const same = await saveToGitHub({ catalog: sample(), base: 'stare-sha', token: TOKEN, fetchFn: gh.fetch });
  assert.deepEqual([same.ok, same.unchanged], [true, true]);
  const changed = sample();
  changed.items[0].hidden = true;
  const noBase = await saveToGitHub({ catalog: changed, base: null, token: TOKEN, fetchFn: gh.fetch });
  assert.equal(noBase.conflict, true);
});

test('chyby: neplatný klíč, bez sítě, chybný katalog', async () => {
  const gh = fakeGitHub(catalogText(sample()));
  const wrong = await saveToGitHub({ catalog: sample(), base: 'x', token: `github_pat_${'y'.repeat(30)}`, fetchFn: gh.fetch });
  assert.match(wrong.error, /neplatí/);
  const offline = await saveToGitHub({ catalog: sample(), base: 'x', token: TOKEN, fetchFn: async () => { throw new TypeError('Failed to fetch'); } });
  assert.match(offline.error, /bez internetu/);
  const bad = sample();
  bad.version = 0;
  gh.calls.length = 0;
  const r = await saveToGitHub({ catalog: bad, base: 'x', token: TOKEN, fetchFn: gh.fetch });
  assert.match(r.error, /verze/);
  assert.equal(gh.calls.filter((c) => c.method === 'PUT').length, 0);
  const load = await loadFromGitHub({ token: TOKEN, fetchFn: gh.fetch });
  assert.equal(load.ok, true);
  assert.equal(load.catalog.items.length, 3);
});

test('tablet: nové stažení po 10 minutách nečinnosti, adresa obejde mezipaměť', () => {
  assert.equal(needsRefresh(0, REFRESH_MS, false), true);
  assert.equal(needsRefresh(0, REFRESH_MS - 1, false), false);
  assert.equal(needsRefresh(0, REFRESH_MS * 2, true), false, 'hraje nebo je otevřený rodičovský pohled');
  assert.equal(freshCatalogUrl(123), 'catalog.json?v=123');
});
