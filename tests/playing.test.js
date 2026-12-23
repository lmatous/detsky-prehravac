// Zkoušky textu „co hraje“: node --test (bez knihoven). Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spotifyNowPlaying, resultDetail } from '../src/js/playing.js';

test('hraje smaže starý text chyby, jiný stav prázdným textem detail nemění', () => {
  assert.equal(resultDetail('hraje', ''), '');
  assert.equal(resultDetail('hraje', undefined), '');
  assert.equal(resultDetail('hraje', '„Píseň“ z alba „Album“'), '„Píseň“ z alba „Album“');
  assert.equal(resultDetail('chyba', ''), null);
  assert.equal(resultDetail('chyba', 'Spotify: nepřihlášeno'), 'Spotify: nepřihlášeno');
});

test('Spotify: název písně a alba ze stavu přehrávače', () => {
  const state = { paused: false, track_window: { current_track: { name: 'Vymyšlená píseň', album: { name: 'Vymyšlené album' } } } };
  assert.equal(spotifyNowPlaying(state), '„Vymyšlená píseň“ z alba „Vymyšlené album“');
  assert.equal(spotifyNowPlaying({ track_window: { current_track: { name: 'Jen píseň' } } }), '„Jen píseň“');
  assert.equal(spotifyNowPlaying(null), '');
  assert.equal(spotifyNowPlaying({ track_window: {} }), '');
});
