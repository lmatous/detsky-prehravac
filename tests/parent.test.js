// Zkoušky rodičovského pohledu: PIN, rozpoznání odkazu, název a obrázek, úpravy katalogu, koncept.
// node --test, bez knihoven a bez sítě (fetch je podvržený). Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  isPinFormat, makePinRecord, checkPin, loadPinRecord, stillUnlocked, PIN_KEY,
  detectLink, metaUrl, metaFrom, fetchMeta, feedMeta, fileTitle, decodeEntities,
  slugify, uniqueId, addLink, setHidden, removeItem, addCategory, renameCategory, setCategoryImage,
  moveCategory, removeCategory, loadDraft, saveDraft, clearDraft,
} from '../src/js/parent.js';
import { categoryItems } from '../src/js/catalog.js';

const sample = () => JSON.parse(readFileSync(new URL('./data/catalog-sample.json', import.meta.url), 'utf8'));
const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

test('PIN: jen čtyři číslice, uloží se otisk a ověří se', async () => {
  assert.equal(isPinFormat('1234'), true);
  for (const bad of ['123', '12345', 'abcd', '12 4', '', null]) assert.equal(isPinFormat(bad), false);
  const rec = await makePinRecord('2580', 'sul');
  assert.notEqual(rec.hash, '2580');
  assert.doesNotMatch(JSON.stringify(rec), /2580/);
  assert.equal(await checkPin(rec, '2580'), true);
  assert.equal(await checkPin(rec, '2581'), false);
  assert.equal(await checkPin(null, '2580'), false);
  const other = await makePinRecord('2580', 'jina-sul');
  assert.notEqual(other.hash, rec.hash);
  await assert.rejects(makePinRecord('12', 'sul'));
});

test('PIN: načtení z prohlížeče a doba odemčení', async () => {
  const s = memory();
  assert.equal(loadPinRecord(s), null);
  s.setItem(PIN_KEY, '{rozbité');
  assert.equal(loadPinRecord(s), null);
  s.setItem(PIN_KEY, JSON.stringify(await makePinRecord('1111', 'x')));
  assert.equal(await checkPin(loadPinRecord(s), '1111'), true);
  assert.equal(stillUnlocked(2000, 1000), true);
  assert.equal(stillUnlocked(1000, 2000), false);
  assert.equal(stillUnlocked(null, 1000), false);
});

test('rozpoznání odkazu: YouTube, Spotify, MP3, RSS, neznámý', () => {
  const yt = detectLink('  https://youtu.be/AbCdEfGhIjK?si=x ');
  assert.equal(yt.source, 'youtube');
  assert.equal(yt.url, 'https://www.youtube.com/watch?v=AbCdEfGhIjK');
  assert.equal(detectLink('https://www.youtube.com/shorts/AbCdEfGhIjK').videoId, 'AbCdEfGhIjK');

  const sp = detectLink('https://open.spotify.com/intl-cs/album/1234567890abcdefghijkl?si=abc');
  assert.deepEqual([sp.source, sp.url, sp.kind], ['spotify', 'https://open.spotify.com/album/1234567890abcdefghijkl', 'music']);
  assert.equal(detectLink('spotify:show:1234567890abcdefghijkl').kind, 'story');

  const mp3 = detectLink('https://example.org/pohadky/O_koblize.mp3?x=1');
  assert.deepEqual([mp3.source, mp3.url, mp3.feed, mp3.kind], ['audio', 'https://example.org/pohadky/O_koblize.mp3?x=1', undefined, 'story']);

  const rss = detectLink('https://example.org/rss/podcast/abc.rss');
  assert.deepEqual([rss.source, rss.feed, rss.url], ['audio', 'https://example.org/rss/podcast/abc.rss', undefined]);
  assert.equal(detectLink('https://example.org/feed').source, 'audio');

  assert.equal(detectLink('https://example.org/stranka').ok, false);
  assert.match(detectLink('http://example.org/a.mp3').error, /https/);
  assert.equal(detectLink('ahoj').ok, false);
  assert.equal(detectLink('').ok, false);
  assert.equal(detectLink('javascript:alert(1)').ok, false);
});

test('název a obrázek: adresy oEmbed a rozbor odpovědí', () => {
  const yt = detectLink('https://www.youtube.com/watch?v=AbCdEfGhIjK');
  assert.match(metaUrl(yt), /^https:\/\/www\.youtube\.com\/oembed\?format=json&url=https%3A%2F%2Fwww\.youtube\.com/);
  const m = metaFrom(yt, { title: 'Písnička o slonovi | Pro děti | Kanál', author_name: 'Kanál pro děti', thumbnail_url: 'https://i.ytimg.com/vi/AbCdEfGhIjK/hqdefault.jpg' });
  assert.deepEqual(m, { title: 'Písnička o slonovi', note: 'Kanál pro děti', image: 'https://i.ytimg.com/vi/AbCdEfGhIjK/mqdefault.jpg' });

  const sp = detectLink('https://open.spotify.com/playlist/1234567890abcdefghijkl');
  assert.match(metaUrl(sp), /^https:\/\/open\.spotify\.com\/oembed\?url=/);
  assert.equal(metaFrom(sp, { title: 'Usínání', thumbnail_url: 'https://image.example/x' }).image, 'https://image.example/x');
  assert.equal(metaFrom(sp, { title: 'Usínání', thumbnail_url: 'javascript:x' }).image, 'icon:note');

  const mp3 = detectLink('https://example.org/a/O_veliké_řepě.mp3');
  assert.equal(metaUrl(mp3), null);
  assert.equal(metaFrom(mp3, null).title, 'O veliké řepě');
  assert.equal(metaFrom(mp3, null).image, 'icon:radio');
  assert.equal(fileTitle('nic'), '');
});

test('RSS: název a obrázek kanálu, ne dílu', () => {
  const xml = `<?xml version="1.0"?><rss><channel><title>Pohádky na dobrou &#xFA;noc &amp; spaní</title>
    <itunes:image href="https://example.org/kanal.jpg?a=1&amp;b=2"/>
    <item><title>Díl 1</title><itunes:image href="https://example.org/dil.jpg"/></item></channel></rss>`;
  assert.deepEqual(feedMeta(xml), { title: 'Pohádky na dobrou únoc & spaní', image: 'https://example.org/kanal.jpg?a=1&b=2' });
  const plain = '<rss><channel><title><![CDATA[Večerníček]]></title><image><url>https://example.org/v.png</url></image></channel></rss>';
  assert.deepEqual(feedMeta(plain), { title: 'Večerníček', image: 'https://example.org/v.png' });
  assert.deepEqual(feedMeta('<rss><channel><image><url>http://x/y.png</url></image></channel></rss>'), { title: '', image: null });
  assert.equal(decodeEntities('&#269;&lt;'), 'č<');
});

test('dotažení přes podvržený fetch; chyba sítě nechá zástupný obrázek', async () => {
  const yt = detectLink('https://www.youtube.com/watch?v=AbCdEfGhIjK');
  const calls = [];
  const ok = async (url) => { calls.push(url); return { ok: true, json: async () => ({ title: 'Ukolébavka' }) }; };
  const m = await fetchMeta(yt, ok);
  assert.equal(m.fetched, true);
  assert.equal(m.title, 'Ukolébavka');
  assert.equal(calls.length, 1);
  const fail = async () => { throw new TypeError('Failed to fetch'); };
  const sp = detectLink('https://open.spotify.com/album/1234567890abcdefghijkl');
  const f = await fetchMeta(sp, fail);
  assert.deepEqual([f.fetched, f.title, f.image], [false, '', 'icon:note']);
  const notFound = async () => ({ ok: false, status: 404 });
  assert.equal((await fetchMeta(sp, notFound)).fetched, false);
  const rss = detectLink('https://example.org/podcast.rss');
  const r = await fetchMeta(rss, async () => ({ ok: true, text: async () => '<rss><channel><title>Kanál</title></channel></rss>' }));
  assert.equal(r.title, 'Kanál');
});

test('přidání dlaždice z odkazu: jedinečné id, kategorie, druh, katalog projde kontrolou', () => {
  const cat = sample();
  const link = detectLink('https://www.youtube.com/watch?v=AbCdEfGhIjK');
  const meta = metaFrom(link, { title: 'Písnička o Slonovi' });
  const r = addLink(cat, link, meta, { category: cat.categories[0].id, kind: 'story' });
  assert.deepEqual(r.errors, []);
  assert.equal(r.item.id, 'pisnicka-o-slonovi');
  assert.equal(r.item.kind, 'story');
  assert.equal(r.item.url, link.url);
  assert.equal(r.catalog.items.length, cat.items.length + 1);
  assert.equal(cat.items.length, 3, 'vstup se nemění');
  const again = addLink(r.catalog, link, meta, { category: cat.categories[0].id });
  assert.equal(again.item.id, 'pisnicka-o-slonovi-2');
  assert.equal(again.item.kind, 'music');
  assert.equal(addLink(cat, link, meta, { category: 'nic' }).ok, false);
  assert.equal(addLink(cat, detectLink('xx'), meta, { category: cat.categories[0].id }).ok, false);
  const rss = addLink(cat, detectLink('https://example.org/p.rss'), { title: 'Podcast', image: 'javascript:x' }, { category: cat.categories[0].id });
  assert.equal(rss.item.feed, 'https://example.org/p.rss');
  assert.equal(rss.item.image, 'icon:radio');
  assert.equal(rss.ok, true);
});

test('skrýt a vrátit dlaždici, smazat ji', () => {
  const cat = sample();
  const id = cat.items[0].id;
  const catId = cat.items[0].category;
  const before = categoryItems(cat, catId).length;
  const hidden = setHidden(cat, id, true);
  assert.equal(hidden.ok, true);
  assert.equal(categoryItems(hidden.catalog, catId).length, before - 1);
  const back = setHidden(hidden.catalog, id, false);
  assert.equal(categoryItems(back.catalog, catId).length, before);
  assert.equal('hidden' in back.catalog.items[0], false);
  assert.equal(setHidden(cat, 'nic', true).ok, false);
  assert.equal(removeItem(cat, id).catalog.items.length, cat.items.length - 1);
});

test('kategorie: přidat, přejmenovat, obrázek, pořadí, smazat prázdnou', () => {
  const cat = sample();
  const added = addCategory(cat, { title: 'Ukolébavky', image: 'icon:moon' });
  assert.equal(added.ok, true);
  const c = added.catalog.categories.at(-1);
  assert.deepEqual([c.id, c.title, c.image], ['ukolebavky', 'Ukolébavky', 'icon:moon']);
  assert.equal(addCategory(cat, { title: ' ' }).ok, false);
  assert.equal(renameCategory(added.catalog, c.id, 'Na spaní').catalog.categories.at(-1).title, 'Na spaní');
  assert.equal(setCategoryImage(added.catalog, c.id, 'https://example.org/c.png').ok, true);
  assert.equal(setCategoryImage(added.catalog, c.id, 'javascript:x').ok, false);
  const up = moveCategory(added.catalog, c.id, -1).catalog;
  assert.equal(up.categories.at(-2).id, c.id);
  assert.deepEqual(moveCategory(cat, cat.categories[0].id, -1).catalog.categories, cat.categories);
  assert.equal(removeCategory(added.catalog, c.id).catalog.categories.length, cat.categories.length);
  assert.equal(removeCategory(cat, cat.items[0].category).ok, false);
  assert.equal(slugify('Žluťoučký kůň!'), 'zlutoucky-kun');
  assert.equal(uniqueId('', ['polozka']), 'polozka-2');
});

test('koncept v prohlížeči: uložit, načíst, poškozený zahodit', () => {
  const s = memory();
  assert.equal(loadDraft(s), null);
  saveDraft(s, { base: 'abc', catalog: sample() });
  assert.equal(loadDraft(s).base, 'abc');
  assert.equal(loadDraft(s).catalog.items.length, 3);
  s.setItem('dp.catalog.draft', JSON.stringify({ catalog: { version: 1 } }));
  assert.equal(loadDraft(s), null);
  clearDraft(s);
  assert.equal(loadDraft(s), null);
});
