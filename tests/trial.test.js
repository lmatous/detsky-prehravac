// Zkoušky katalogu zkoušky a uložení výsledků: node --test (bez knihoven). Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TRIAL_TILES, youtubeId, spotifyUri, feedEnclosures,
  emptyResults, recordResult, loadResults, saveResults, summarize, resultText, RESULTS_KEY,
} from '../src/js/trial.js';

function memoryStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

test('šest dlaždic: 2× zvuk, 2× YouTube, 2× Spotify, jedinečná id, https', () => {
  assert.equal(TRIAL_TILES.length, 6);
  const count = (s) => TRIAL_TILES.filter((t) => t.source === s).length;
  assert.deepEqual([count('audio'), count('youtube'), count('spotify')], [2, 2, 2]);
  assert.equal(new Set(TRIAL_TILES.map((t) => t.id)).size, 6);
  for (const t of TRIAL_TILES) {
    const link = t.url || t.feed;
    assert.match(link, /^https:\/\//, t.id);
    if (t.source === 'youtube') assert.ok(youtubeId(t.url), t.id);
    if (t.source === 'spotify') assert.ok(spotifyUri(t.url), t.id);
  }
});

test('youtubeId pozná běžné tvary odkazu', () => {
  assert.equal(youtubeId('https://www.youtube.com/watch?v=abcdefghijk'), 'abcdefghijk');
  assert.equal(youtubeId('https://youtu.be/abcdefghijk?t=3'), 'abcdefghijk');
  assert.equal(youtubeId('https://www.youtube.com/watch?list=x&v=abcdefghijk'), 'abcdefghijk');
  assert.equal(youtubeId('https://www.youtube-nocookie.com/embed/abcdefghijk'), 'abcdefghijk');
  assert.equal(youtubeId('https://example.org/watch?v=abcdefghijk'), null);
  assert.equal(youtubeId(null), null);
});

test('spotifyUri z odkazu i URI', () => {
  const id = 'A'.repeat(22);
  assert.equal(spotifyUri(`https://open.spotify.com/album/${id}?si=x`), `spotify:album:${id}`);
  assert.equal(spotifyUri(`https://open.spotify.com/intl-cs/playlist/${id}`), `spotify:playlist:${id}`);
  assert.equal(spotifyUri(`spotify:track:${id}`), `spotify:track:${id}`);
  assert.equal(spotifyUri('https://open.spotify.com/album/kratke'), null);
});

test('feedEnclosures vrátí https odkazy v pořadí souboru', () => {
  const xml = `<rss><channel>
    <item><title>Nový díl</title><enclosure url="https://example.org/a.mp3?x=1&amp;y=2" type="audio/mpeg"/></item>
    <item><enclosure type="audio/mpeg" url="http://example.org/b.mp3"/></item>
    <item><enclosure length="1" url="https://example.org/c.mp3"/></item>
  </channel></rss>`;
  assert.deepEqual(feedEnclosures(xml), ['https://example.org/a.mp3?x=1&y=2', 'https://example.org/c.mp3']);
  assert.deepEqual(feedEnclosures(''), []);
});

test('recordResult zapíše stav, nemění vstup a hlídá hodnoty', () => {
  const now = new Date('2026-01-01T10:00:00Z');
  const a = emptyResults();
  const b = recordResult(a, 'audio-mp3', 'status', 'hraje', now);
  const c = recordResult(b, 'audio-mp3', 'screenOff', true, now);
  assert.deepEqual(a.tiles, {});
  assert.deepEqual(c.tiles['audio-mp3'], { status: 'hraje', screenOff: true, at: now.toISOString() });
  assert.throws(() => recordResult(a, 'neni', 'status', 'hraje'));
  assert.throws(() => recordResult(a, 'audio-mp3', 'status', 'mozna'));
  assert.throws(() => recordResult(a, 'audio-mp3', 'screenOff', 'ano'));
  assert.throws(() => recordResult(a, 'audio-mp3', 'jine', 1));
});

test('uložení a načtení výsledků; poškozená data = prázdné', () => {
  const s = memoryStorage();
  assert.deepEqual(loadResults(s), emptyResults());
  const r = recordResult(emptyResults(), 'spotify-a', 'status', 'chyba');
  saveResults(s, r);
  assert.deepEqual(loadResults(s), r);
  assert.deepEqual(loadResults(memoryStorage({ [RESULTS_KEY]: '{nejde' })), emptyResults());
  assert.deepEqual(loadResults(memoryStorage({ [RESULTS_KEY]: '{"version":2}' })), emptyResults());
});

test('summarize a resultText ukážou všech šest dlaždic', () => {
  let r = recordResult(emptyResults(), 'youtube-star', 'status', 'hraje');
  r = recordResult(r, 'youtube-star', 'screenOff', false);
  r = recordResult(r, 'youtube-star', 'detail', 'vymyšlená poznámka');
  const rows = summarize(r);
  assert.equal(rows.length, 6);
  const yt = rows.find((x) => x.id === 'youtube-star');
  assert.deepEqual([yt.status, yt.screenOff, yt.detail], ['hraje', 'ne', 'vymyšlená poznámka']);
  assert.equal(rows.find((x) => x.id === 'audio-mp3').status, 'nezkoušeno');
  const text = resultText(r, 'tablet');
  assert.equal(text.split('\n').length, 8);
  assert.match(text, /se zhasnutou obrazovkou: ne; vymyšlená poznámka/);
});
