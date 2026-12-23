// Zkoušky přehrávání na dětské obrazovce (player.js): obrazovka, ťuknutí, proužek a popis pro systém.
// Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  screenFor, tapAction, tileImage, progress, mediaInfo, youtubePlayerVars, youtubeState, spotifyPlayBody, spotifyPlayResult,
} from '../src/js/player.js';
import { spotifyUri } from '../src/js/trial.js';
import { loginState } from '../src/js/pkce.js';

const song = { id: 'a1', source: 'audio', title: 'Ukolébavka', note: 'Vymyšlený autor', image: 'icon:moon' };
const video = { id: 'v1', source: 'youtube', image: 'icon:star' };

test('vlastní zvuk a Spotify mají obrazovku Právě hraje, YouTube video, nic dlaždice', () => {
  assert.equal(screenFor(song), 'now');
  assert.equal(screenFor({ id: 's1', source: 'spotify' }), 'now');
  assert.equal(screenFor(video), 'video');
  assert.equal(screenFor(null), 'tiles');
});

test('ťuknutí na hrající dlaždici ji jen ukáže, jiná nebo po chybě se pustí', () => {
  assert.equal(tapAction(song, { ...song }), 'show');
  assert.equal(tapAction(song, video), 'start');
  assert.equal(tapAction(null, song), 'start');
  assert.equal(tapAction(song, song, true), 'start');
});

test('obrázek dlaždice z katalogu i ze zkoušky', () => {
  assert.equal(tileImage(song), 'icon:moon');
  assert.equal(tileImage({ id: 'x', icon: 'fish' }), 'icon:fish');
  assert.equal(tileImage({ id: 'x' }), null);
  assert.equal(tileImage(null), null);
});

test('proužek přehrání 0–1, neznámá délka = 0', () => {
  assert.equal(progress(30, 120), 0.25);
  assert.equal(progress(200, 120), 1);
  assert.equal(progress(30, 0), 0);
  assert.equal(progress(30, NaN), 0);
  assert.equal(progress(-1, 100), 0);
});

test('popis pro zamčenou obrazovku: název, poznámka, obrázek jako celá adresa', () => {
  const base = 'https://example.org/prehravac/';
  assert.deepEqual(mediaInfo(song, base), {
    title: 'Ukolébavka', artist: 'Vymyšlený autor',
    artwork: [{ src: 'https://example.org/prehravac/icons/icon-512.png', sizes: '512x512' }],
  });
  assert.equal(mediaInfo({ ...song, image: 'img/a.png' }, base).artwork[0].src, 'https://example.org/prehravac/img/a.png');
  assert.equal(mediaInfo({ ...song, image: 'https://example.com/b.jpg' }, base).artwork[0].src, 'https://example.com/b.jpg');
  assert.equal(mediaInfo({ id: 'x' }, base).title, '');
});

test('YouTube bez odkazů ven: bez ovládání, klávesnice, celé obrazovky, poznámek a cizích návrhů', () => {
  const v = youtubePlayerVars('https://example.org');
  assert.equal(v.controls, 0);
  assert.equal(v.disablekb, 1);
  assert.equal(v.fs, 0);
  assert.equal(v.rel, 0);
  assert.equal(v.iv_load_policy, 3);
  assert.equal(v.playsinline, 1);
  assert.equal(v.origin, 'https://example.org');
});

test('stav YouTube: hraje, pauza, dohráno; načítání nic', () => {
  assert.deepEqual([1, 2, 0, 3, -1, 5].map(youtubeState), ['hraje', 'pauza', 'konec', null, null, null]);
});

test('štít přes celé video: v dětské části nejde ťuknout na odkazy YouTube', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/css/style.css', import.meta.url), 'utf8');
  assert.match(html, /<div id="stage"[^>]*>\s*<div id="yt"><\/div>[\s\S]*?<div id="shield" class="shield"><\/div>/);
  assert.match(css, /\.shield\s*\{[^}]*inset:\s*0[^}]*z-index:\s*2/);
  assert.doesNotMatch(html, /<a\s/i);
});

test('Spotify: odkaz open.spotify.com → URI → tělo žádosti pusť', () => {
  const id = 'A'.repeat(22);
  const body = (url) => spotifyPlayBody(spotifyUri(url));
  assert.deepEqual(body(`https://open.spotify.com/album/${id}`), { context_uri: `spotify:album:${id}` });
  assert.deepEqual(body(`https://open.spotify.com/intl-cs/playlist/${id}?si=x`), { context_uri: `spotify:playlist:${id}` });
  assert.deepEqual(body(`https://open.spotify.com/track/${id}`), { uris: [`spotify:track:${id}`] });
  assert.deepEqual(body(`spotify:episode:${id}`), { uris: [`spotify:episode:${id}`] });
  assert.equal(body('https://example.org/album/x'), null);
  assert.equal(spotifyPlayBody(null), null);
});

test('Spotify: odpověď na pusť – vypršelé přihlášení a ztracené zařízení', () => {
  assert.deepEqual([204, 202, 401, 404, 403, 500].map(spotifyPlayResult), ['ok', 'ok', 'prihlasit', 'pripojit', 'chyba', 'chyba']);
});

test('Spotify: stav přihlášení pro zámeček na dlaždici a rodiče', () => {
  const cid = 'a'.repeat(32);
  const now = 1000000;
  assert.equal(loginState(null, '', now), 'nastavit');
  assert.equal(loginState({ accessToken: 'x', expiresAt: now + 1 }, cid, now), 'ok');
  assert.equal(loginState({ accessToken: 'x', expiresAt: now - 1, refreshToken: 'r' }, cid, now), 'obnovit');
  assert.equal(loginState({ accessToken: 'x', expiresAt: now - 1 }, cid, now), 'prihlasit');
  assert.equal(loginState(null, cid, now), 'prihlasit');
});

test('Spotify: konec alba se pozná ze stavu (přechod jinam, nebo zastavení na začátku bez dalších skladeb)', async () => {
  const { spotifyProgress } = await import('../src/js/player.js');
  const album = 'spotify:album:AAAAAAAAAAAAAAAAAAAAAA';
  const st = (ctx, extra = {}) => ({ paused: false, position: 1000, context: { uri: ctx }, track_window: { current_track: { uri: 'spotify:track:T1' }, next_tracks: [{}] }, ...extra });
  // Starý stav jiného alba před spuštěním se nepočítá.
  assert.deepEqual(spotifyProgress(album, st('spotify:album:OLD'), false), { seen: false, ended: false });
  let p = spotifyProgress(album, st(album), false);
  assert.deepEqual(p, { seen: true, ended: false });
  assert.equal(spotifyProgress(album, st(album, { paused: true, position: 5000 }), true, st(album)).ended, false, 'pauza není konec');
  assert.equal(spotifyProgress(album, st('spotify:playlist:AUTOPLAY'), true, st(album)).ended, true, 'Spotify pokračuje jinou hudbou');
  const end = st(album, { paused: true, position: 0, track_window: { current_track: { uri: 'spotify:track:T9' }, next_tracks: [] } });
  assert.equal(spotifyProgress(album, end, true, st(album)).ended, true, 'zastavení na začátku bez dalších skladeb');
  const track = 'spotify:track:T1';
  assert.equal(spotifyProgress(track, st(null), false).seen, true);
  assert.equal(spotifyProgress(track, st(null, { track_window: { current_track: { uri: 'spotify:track:X' } } }), true).ended, true);
  assert.deepEqual(spotifyProgress(album, null, true), { seen: true, ended: false });
});
