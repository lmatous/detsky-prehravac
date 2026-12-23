// Přehrávání na dětské obrazovce: co ukázat, co udělat po ťuknutí a co poslat systému (zamčená obrazovka, Bluetooth).
// Čisté funkce bez prohlížeče, aby šly zkoušet v Node (node --test). Kreslí app.js, hrají motory v engines.js.

// Co je vidět místo dlaždic: video (YouTube), Právě hraje (vlastní zvuk, Spotify), jinak dlaždice.
export function screenFor(tile) {
  if (!tile) return 'tiles';
  return tile.source === 'youtube' ? 'video' : 'now';
}

// Ťuknutí na dlaždici: hraje-li právě ona, jen se ukáže její obrazovka (nezačne znovu); jinak se pustí.
// Skončila-li chybou (failed), zkusí se znovu.
export function tapAction(current, tile, failed = false) {
  return current && tile && current.id === tile.id && !failed ? 'show' : 'start';
}

// Obrázek dlaždice: z katalogu (image), u dlaždice zkoušky vlastní kresba (icon).
export function tileImage(tile) {
  if (!tile) return null;
  if (tile.image) return tile.image;
  return tile.icon ? `icon:${tile.icon}` : null;
}

// Kolik je přehráno (0–1) pro proužek na obrazovce Právě hraje. Neznámá délka (stream) = 0.
export function progress(position, duration) {
  if (!(duration > 0) || !(position > 0)) return 0;
  return Math.min(1, position / duration);
}

// Popis pro systém (zamčená obrazovka, oznámení, Bluetooth): název, poznámka a obrázek.
// Vlastní kresba (icon:) se v systému neukáže, místo ní ikona stránky. base = adresa stránky.
export function mediaInfo(tile, base) {
  const img = tileImage(tile) || '';
  let src = 'icons/icon-512.png';
  if (/^https:\/\//.test(img)) src = img;
  else if (img && !img.startsWith('icon:')) src = img;
  let artwork = src;
  try { artwork = new URL(src, base).href; } catch { /* bez adresy stránky zůstane relativní */ }
  return {
    title: (tile && tile.title) || '',
    artist: (tile && tile.note) || '',
    artwork: [{ src: artwork, sizes: '512x512' }],
  };
}

// YouTube (IFrame Player): nastavení přehrávače bez odkazů ven – bez ovládání, klávesnice, celé obrazovky,
// poznámek a návrhů z cizích kanálů. origin = adresa stránky (location.origin).
export function youtubePlayerVars(origin) {
  return {
    autoplay: 1, playsinline: 1, rel: 0, controls: 0, disablekb: 1, fs: 0,
    iv_load_policy: 3, modestbranding: 1, cc_load_policy: 0, origin,
  };
}

// Stav přehrávače YouTube (onStateChange) → stav motoru: 1 hraje, 2 pauza, 0 dohráno; ostatní (načítání) nic.
export function youtubeState(code) {
  return { 1: 'hraje', 2: 'pauza', 0: 'konec' }[code] || null;
}

// Spotify: tělo žádosti „pusť“ (Web API me/player/play) z odkazu open.spotify.com nebo URI.
// Album, playlist, interpret a pořad = context_uri (hraje od začátku); skladba a díl = uris. Neznámý odkaz = null.
export function spotifyPlayBody(uri) {
  const m = typeof uri === 'string' && uri.match(/^spotify:(album|playlist|artist|show|track|episode):[A-Za-z0-9]{22}$/);
  if (!m) return null;
  return ['track', 'episode'].includes(m[1]) ? { uris: [uri] } : { context_uri: uri };
}

// Odpověď Spotify na „pusť“: 401 = přihlášení vypršelo (rodič), 404 = zařízení zmizelo (připojit znovu), jinak chyba.
export function spotifyPlayResult(status) {
  if (status === 204 || status === 202 || status === 200) return 'ok';
  if (status === 401) return 'prihlasit';
  if (status === 404) return 'pripojit';
  return 'chyba';
}

// Spotify nehlásí „dohráno“: konec se pozná ze stavu přehrávače (player_state_changed).
// tileUri = co dlaždice pustila (spotify:album:…), seen = přehrávač už tuto dlaždici hrál (starší stav jiného alba
// se nepočítá), prev = předchozí stav. Konec: přehrávač přešel na jiné album nebo skladbu (Spotify pokračuje samo),
// nebo zastavil na začátku a v albu už nic dalšího není. Vrací { seen, ended }.
export function spotifyProgress(tileUri, state, seen = false, prev = null) {
  if (!state || typeof tileUri !== 'string') return { seen, ended: false };
  const kind = tileUri.split(':')[1];
  const single = kind === 'track' || kind === 'episode';
  const tw = state.track_window || {};
  const cur = tw.current_track || null;
  const curUris = cur ? [cur.uri, cur.linked_from && cur.linked_from.uri].filter(Boolean) : [];
  const ctx = state.context && state.context.uri;
  const match = single ? curUris.includes(tileUri) : ctx === tileUri;
  if (!seen) return { seen: match, ended: false };
  if (!match && (cur || ctx)) return { seen, ended: true };
  const atEnd = state.paused && state.position === 0 && !(tw.next_tracks || []).length && !!prev && !prev.paused;
  return { seen, ended: atEnd };
}
