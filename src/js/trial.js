// Zkušební stránka šesti dlaždic: katalog zkoušky, rozbor odkazů a uložení výsledků.
// Čisté funkce bez prohlížeče, aby šly zkoušet v Node (node --test).

// Šest zkušebních dlaždic: 2× vlastní zvuk, 2× YouTube, 2× Spotify. Jen veřejné odkazy bez osobních údajů.
// feed = podcast (RSS): stránka si při spuštění najde nejnovější díl; url = pevná MP3.
export const TRIAL_TILES = [
  {
    id: 'audio-mp3', source: 'audio', icon: 'moon', color: '#7e57c2',
    title: 'Pohádka (MP3)',
    url: 'https://portal.rozhlas.cz/sites/default/files/audios/a0eedeea91c4923869a5fc79cb27b4ca.mp3',
    note: 'Český rozhlas, Klasické pohádky: Sůl nad zlato',
  },
  {
    id: 'audio-podcast', source: 'audio', icon: 'radio', color: '#26a69a',
    title: 'Pohádka (podcast, nejnovější díl)',
    feed: 'https://api.mujrozhlas.cz/rss/podcast/48dcf401-e0b1-37b1-967b-8965df895ff1.rss',
    note: 'Český rozhlas, podcast Klasické pohádky',
  },
  {
    id: 'youtube-star', source: 'youtube', icon: 'star', color: '#ef5350',
    title: 'Video: Twinkle Twinkle Little Star',
    url: 'https://www.youtube.com/watch?v=yCjJyiqpAuU',
    note: 'Super Simple Songs',
  },
  {
    id: 'youtube-fish', source: 'youtube', icon: 'fish', color: '#42a5f5',
    title: 'Video: Baby Shark',
    url: 'https://www.youtube.com/watch?v=XqZsoesa55w',
    note: 'Pinkfong',
  },
  {
    id: 'spotify-a', source: 'spotify', icon: 'note', color: '#66bb6a',
    title: 'Spotify: Nemít prachy – nevadí',
    url: 'https://open.spotify.com/album/1SP4dxOMjOWCnyc4QCgFGk',
    note: 'Svěrák, Uhlíř, Sedmihlásek (album)',
  },
  {
    id: 'spotify-b', source: 'spotify', icon: 'notes', color: '#ffa726',
    title: 'Spotify: Ty nejlepší písničky',
    url: 'https://open.spotify.com/album/7Dn0i8exeEClr1n0iG5JPB',
    note: 'Svěrák, Uhlíř (výběr)',
  },
];

export const SOURCE_NAMES = { audio: 'Vlastní zvuk', youtube: 'YouTube', spotify: 'Spotify' };

// ID videa z odkazu YouTube (watch?v=, youtu.be/, /embed/, /shorts/). Jinak null.
export function youtubeId(url) {
  if (typeof url !== 'string') return null;
  const m = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

// URI Spotify (spotify:album:ID) z odkazu open.spotify.com nebo z URI. Jinak null.
export function spotifyUri(url) {
  if (typeof url !== 'string') return null;
  let m = url.match(/^spotify:(album|playlist|track|show|episode|artist):([A-Za-z0-9]{22})$/);
  if (m) return `spotify:${m[1]}:${m[2]}`;
  m = url.match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(album|playlist|track|show|episode|artist)\/([A-Za-z0-9]{22})/);
  return m ? `spotify:${m[1]}:${m[2]}` : null;
}

// Odkazy na zvuk (enclosure) z textu RSS v pořadí souboru (nejnovější první). Jen https.
export function feedEnclosures(xml) {
  if (typeof xml !== 'string') return [];
  const out = [];
  const re = /<enclosure\b[^>]*\burl="([^"]+)"/g;
  let m;
  while ((m = re.exec(xml))) {
    const url = m[1].replace(/&amp;/g, '&');
    if (/^https:\/\//.test(url)) out.push(url);
  }
  return out;
}

// --- Výsledky zkoušky (localStorage) ---
export const RESULTS_KEY = 'dp.trial.results';
export const STATUS = ['hraje', 'nehraje', 'chyba'];

export function emptyResults() {
  return { version: 1, tiles: {} };
}

// Zapíše jednu hodnotu výsledku. field: status (hraje|nehraje|chyba|null), screenOff (true|false|null), detail (text).
// Vrací nový objekt, vstup nemění.
export function recordResult(results, tileId, field, value, now = new Date()) {
  if (!TRIAL_TILES.some((t) => t.id === tileId)) throw new Error(`neznámá dlaždice ${tileId}`);
  if (field === 'status' && value !== null && !STATUS.includes(value)) throw new Error(`neznámý stav ${value}`);
  if (field === 'screenOff' && value !== null && typeof value !== 'boolean') throw new Error('screenOff je ano/ne');
  if (!['status', 'screenOff', 'detail'].includes(field)) throw new Error(`neznámé pole ${field}`);
  const base = results && results.tiles ? results : emptyResults();
  const prev = base.tiles[tileId] || {};
  const next = { ...prev, [field]: field === 'detail' ? String(value).slice(0, 200) : value, at: now.toISOString() };
  return { ...base, tiles: { ...base.tiles, [tileId]: next } };
}

// Načte výsledky z úložiště (localStorage nebo náhrada s getItem). Poškozená data = prázdné výsledky.
export function loadResults(storage) {
  try {
    const data = JSON.parse(storage.getItem(RESULTS_KEY));
    if (data && data.version === 1 && data.tiles && typeof data.tiles === 'object') return data;
  } catch { /* poškozené nebo chybí */ }
  return emptyResults();
}

export function saveResults(storage, results) {
  storage.setItem(RESULTS_KEY, JSON.stringify(results));
}

// Řádky pro rodiče: jedna dlaždice = jeden řádek s čitelným stavem.
export function summarize(results) {
  const tiles = (results && results.tiles) || {};
  return TRIAL_TILES.map((t) => {
    const r = tiles[t.id] || {};
    return {
      id: t.id,
      title: t.title,
      source: SOURCE_NAMES[t.source],
      status: r.status || 'nezkoušeno',
      screenOff: r.screenOff === true ? 'ano' : r.screenOff === false ? 'ne' : '?',
      detail: r.detail || '',
    };
  });
}

// Text výsledku ke zkopírování (pro chat nebo zprávu vývoji). Bez osobních údajů.
export function resultText(results, env = '') {
  const lines = ['Výsledek zkoušky – detsky-prehravac 001 – zkušební stránka šesti dlaždic'];
  if (env) lines.push(`Zařízení: ${env}`);
  for (const r of summarize(results)) {
    lines.push(`- ${r.title} (${r.source}): ${r.status}; se zhasnutou obrazovkou: ${r.screenOff}${r.detail ? `; ${r.detail}` : ''}`);
  }
  return lines.join('\n');
}

// Patří dlaždice ke zkoušce? Výsledky zkoušky se zapisují jen u šesti zkušebních dlaždic.
export function isTrialTile(id) {
  return TRIAL_TILES.some((t) => t.id === id);
}
