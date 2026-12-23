// Zkoušky pomocných funkcí přihlášení PKCE: node --test (bez knihoven). Data jsou vymyšlená.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidClientId, base64url, randomVerifier, challengeFromVerifier, redirectUriFor, buildAuthUrl,
  tokenRequestBody, refreshRequestBody, tokenRecord, tokenValid, parseCallback, SCOPES,
} from '../src/js/pkce.js';

test('Client ID: 32 šestnáctkových znaků', () => {
  assert.equal(isValidClientId('0123456789abcdef0123456789ABCDEF'), true);
  assert.equal(isValidClientId(' 0123456789abcdef0123456789abcdef '), true);
  assert.equal(isValidClientId('kratke'), false);
  assert.equal(isValidClientId(null), false);
});

test('base64url bez výplně a znaků + /', () => {
  assert.equal(base64url(new Uint8Array([251, 255, 191])), '-_-_');
  assert.equal(base64url(new Uint8Array([1])), 'AQ');
});

test('ověřovač má povolené znaky a délku', () => {
  const v = randomVerifier();
  assert.equal(v.length, 64);
  assert.match(v, /^[A-Za-z0-9\-._~]+$/);
  assert.notEqual(v, randomVerifier());
});

test('challenge podle RFC 7636 (příklad z normy)', async () => {
  const c = await challengeFromVerifier('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');
  assert.equal(c, 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
});

test('adresa pro návrat = stránka bez index.html, dotazu a kotvy', () => {
  assert.equal(redirectUriFor('https://example.github.io/detsky-prehravac/index.html?code=x#a'), 'https://example.github.io/detsky-prehravac/');
  assert.equal(redirectUriFor('https://example.github.io/detsky-prehravac/'), 'https://example.github.io/detsky-prehravac/');
});

test('adresa přihlášení má PKCE a rozsahy', () => {
  const u = new URL(buildAuthUrl({ clientId: 'id1', redirectUri: 'https://example.org/', challenge: 'ch', state: 'st' }));
  assert.equal(u.origin + u.pathname, 'https://accounts.spotify.com/authorize');
  assert.equal(u.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(u.searchParams.get('code_challenge'), 'ch');
  assert.equal(u.searchParams.get('state'), 'st');
  assert.equal(u.searchParams.get('scope'), SCOPES.join(' '));
  assert.ok(SCOPES.includes('streaming'));
});

test('těla žádostí o token', () => {
  const a = new URLSearchParams(tokenRequestBody({ clientId: 'id1', code: 'c', redirectUri: 'https://example.org/', verifier: 'v' }));
  assert.deepEqual(Object.fromEntries(a), { grant_type: 'authorization_code', code: 'c', redirect_uri: 'https://example.org/', client_id: 'id1', code_verifier: 'v' });
  const b = new URLSearchParams(refreshRequestBody({ clientId: 'id1', refreshToken: 'r' }));
  assert.deepEqual(Object.fromEntries(b), { grant_type: 'refresh_token', refresh_token: 'r', client_id: 'id1' });
});

test('záznam tokenu: vypršení o minutu dřív, obnovovací token se zachová', () => {
  const r = tokenRecord({ access_token: 'a', refresh_token: 'r', expires_in: 3600 }, 1000);
  assert.deepEqual(r, { accessToken: 'a', refreshToken: 'r', expiresAt: 1000 + 3540000 });
  const r2 = tokenRecord({ access_token: 'b', expires_in: 3600 }, 2000, r);
  assert.equal(r2.refreshToken, 'r');
  assert.equal(tokenValid(r2, 2000), true);
  assert.equal(tokenValid(r2, 2000 + 3600000), false);
  assert.equal(tokenValid(null), false);
  assert.throws(() => tokenRecord({}));
});

test('návrat z přihlášení: kód, chyba, nesouhlasný state', () => {
  assert.deepEqual(parseCallback('?code=k&state=s', 's'), { ok: true, code: 'k' });
  assert.deepEqual(parseCallback('?error=access_denied&state=s', 's'), { ok: false, error: 'access_denied' });
  assert.deepEqual(parseCallback('?code=k&state=x', 's'), { ok: false, error: 'state nesouhlasí' });
  assert.deepEqual(parseCallback('', 's'), { ok: false, error: null });
});
