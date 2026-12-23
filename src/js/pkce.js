// Přihlášení ke Spotify bez tajného klíče (Authorization Code s PKCE): čisté pomocné funkce.
// Client ID zadá rodič na stránce; ukládá se jen do localStorage prohlížeče, nikdy do souboru.

export const AUTH_URL = 'https://accounts.spotify.com/authorize';
export const TOKEN_URL = 'https://accounts.spotify.com/api/token';
export const SCOPES = ['streaming', 'user-read-email', 'user-read-private', 'user-read-playback-state', 'user-modify-playback-state'];

export const CLIENT_ID_KEY = 'dp.spotify.clientId';
export const TOKEN_KEY = 'dp.spotify.token';
export const VERIFIER_KEY = 'dp.spotify.verifier';
export const STATE_KEY = 'dp.spotify.state';

// Client ID ze Spotify pro vývojáře: 32 šestnáctkových znaků.
export function isValidClientId(id) {
  return typeof id === 'string' && /^[0-9a-f]{32}$/i.test(id.trim());
}

export function base64url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Náhodný ověřovač 43–128 znaků (RFC 7636). cryptoObj = crypto prohlížeče nebo Node.
export function randomVerifier(cryptoObj = globalThis.crypto, length = 64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const bytes = cryptoObj.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

// code_challenge = base64url(SHA-256(verifier)).
export async function challengeFromVerifier(verifier, cryptoObj = globalThis.crypto) {
  const digest = await cryptoObj.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return base64url(new Uint8Array(digest));
}

// Adresa pro návrat přihlášení = adresa stránky bez dotazu, kotvy a index.html.
export function redirectUriFor(href) {
  const u = new URL(href);
  const path = u.pathname.replace(/index\.html$/, '');
  return `${u.origin}${path}`;
}

export function buildAuthUrl({ clientId, redirectUri, challenge, state, scopes = SCOPES }) {
  const p = new URLSearchParams({
    response_type: 'code',
    client_id: clientId.trim(),
    scope: scopes.join(' '),
    redirect_uri: redirectUri,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
  });
  return `${AUTH_URL}?${p}`;
}

export function tokenRequestBody({ clientId, code, redirectUri, verifier }) {
  return new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    client_id: clientId.trim(),
    code_verifier: verifier,
  }).toString();
}

export function refreshRequestBody({ clientId, refreshToken }) {
  return new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: clientId.trim(),
  }).toString();
}

// Odpověď tokenu → uložitelný záznam s časem vypršení (o minutu dřív).
export function tokenRecord(json, now = Date.now(), previous = null) {
  if (!json || typeof json.access_token !== 'string') throw new Error('odpověď bez access_token');
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token || (previous && previous.refreshToken) || null,
    expiresAt: now + (Number(json.expires_in) || 3600) * 1000 - 60000,
  };
}

export function tokenValid(record, now = Date.now()) {
  return !!(record && record.accessToken && record.expiresAt > now);
}

// Rozbor návratu z přihlášení (?code=…&state=… nebo ?error=…).
export function parseCallback(search, expectedState) {
  const p = new URLSearchParams(search);
  if (p.has('error')) return { ok: false, error: p.get('error') };
  if (!p.has('code')) return { ok: false, error: null };
  if (!expectedState || p.get('state') !== expectedState) return { ok: false, error: 'state nesouhlasí' };
  return { ok: true, code: p.get('code') };
}

// Stav přihlášení pro dětskou obrazovku a rodiče: 'ok' platný token · 'obnovit' jde obnovit bez rodiče ·
// 'prihlasit' rodič se musí přihlásit znovu · 'nastavit' chybí Client ID.
export function loginState(record, clientId, now = Date.now()) {
  if (!isValidClientId(clientId || '')) return 'nastavit';
  if (tokenValid(record, now)) return 'ok';
  return record && record.refreshToken ? 'obnovit' : 'prihlasit';
}
