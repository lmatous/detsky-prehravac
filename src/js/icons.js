// Obrázky dlaždic a ovládání: vlastní jednoduché SVG (žádné cizí značky). Bílá kresba na barevné dlaždici.
const S = (body) => `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${body}</svg>`;
const W = 'fill="#fff"';

export const ICONS = {
  moon: S(`<path ${W} d="M62 14a36 36 0 1 0 24 58A30 30 0 1 1 62 14z"/><circle ${W} cx="72" cy="26" r="4"/><circle ${W} cx="84" cy="44" r="3"/>`),
  radio: S(`<rect ${W} x="18" y="38" width="64" height="44" rx="10"/><circle fill="currentColor" cx="38" cy="60" r="11"/><rect fill="currentColor" x="56" y="50" width="16" height="5" rx="2"/><rect fill="currentColor" x="56" y="62" width="16" height="5" rx="2"/><path stroke="#fff" stroke-width="5" stroke-linecap="round" d="M30 36 66 18"/>`),
  star: S(`<path ${W} d="M50 10l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z"/>`),
  fish: S(`<path ${W} d="M14 50c14-22 44-26 62-8l12-12v40L76 58c-18 18-48 14-62-8z"/><circle fill="currentColor" cx="34" cy="46" r="5"/>`),
  note: S(`<path ${W} d="M40 20l36-8v52a12 12 0 1 1-8-11V30l-20 5v37a12 12 0 1 1-8-11z"/>`),
  notes: S(`<path ${W} d="M30 24h40v8H38v36a11 11 0 1 1-8-10zM62 36h8v40a11 11 0 1 1-8-10z"/>`),
  play: S(`<path ${W} d="M32 20l48 30-48 30z"/>`),
  pause: S(`<rect ${W} x="26" y="20" width="16" height="60" rx="4"/><rect ${W} x="58" y="20" width="16" height="60" rx="4"/>`),
  stop: S(`<rect ${W} x="24" y="24" width="52" height="52" rx="8"/>`),
  // Zástupné obrázky kategorií (do doby, než rodič dodá vlastní): kniha s měsícem, televize, kytara.
  'cat-stories': S(`<path ${W} d="M12 30q19-8 36 2v50q-17-10-36-2zM52 32q17-10 36-2v50q-19-8-36 2z"/><path fill="currentColor" d="M74 40a8 8 0 1 0 6 12 6.5 6.5 0 1 1-6-12z"/>`),
  'cat-videos': S(`<rect ${W} x="10" y="24" width="80" height="54" rx="10"/><path stroke="#fff" stroke-width="5" stroke-linecap="round" d="M36 10l14 13 14-13"/><path fill="currentColor" d="M42 38l22 13-22 13z"/>`),
  'cat-music': S(`<circle ${W} cx="40" cy="64" r="24"/><circle fill="currentColor" cx="40" cy="64" r="8"/><path stroke="#fff" stroke-width="9" stroke-linecap="round" d="M52 52 82 20"/><rect ${W} x="76" y="8" width="16" height="16" rx="4" transform="rotate(45 84 16)"/>`),
  // Plán dne: cesta se třemi zastávkami a hvězdou v cíli.
  plan: S(`<path stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 12" fill="none" d="M20 80Q30 52 50 60T78 28"/><circle ${W} cx="20" cy="80" r="11"/><circle ${W} cx="50" cy="60" r="11"/><path ${W} d="M78 8l6 13 14 2-10 9 3 14-13-7-13 7 3-14-10-9 14-2z"/>`),
  // Celkový čas: přesýpací hodiny „Ještě chvilka“ a obrazovka Konec (spící měsíc s hvězdami).
  hourglass: S(`<rect ${W} x="22" y="8" width="56" height="10" rx="5"/><rect ${W} x="22" y="82" width="56" height="10" rx="5"/><path stroke="#fff" stroke-width="6" fill="none" stroke-linejoin="round" d="M30 18c0 20 16 24 16 32S30 62 30 82h40c0-20-16-24-16-32s16-12 16-32z"/><path class="sand-top" ${W} d="M37 26h26c-2 10-10 15-13 20-3-5-11-10-13-20z"/><path class="sand-bottom" ${W} d="M50 62c6 4 13 9 14 16H36c1-7 8-12 14-16z"/>`),
  sleep: S(`<path ${W} d="M56 18a34 34 0 1 0 26 54A28 28 0 1 1 56 18z"/><path stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none" d="M34 58q5 5 10 0M50 66q5 5 10 0"/><path stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M66 12h14L66 28h14M82 36h9l-9 10h9"/><circle ${W} cx="84" cy="62" r="3"/><circle ${W} cx="14" cy="24" r="3"/>`),
  next: S(`<path ${W} d="M18 20l40 30-40 30z"/><rect ${W} x="64" y="20" width="14" height="60" rx="4"/>`),
  left: S(`<path stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M62 18 30 50l32 32"/>`),
  right: S(`<path stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M38 18l32 32-32 32"/>`),
  lock: S(`<rect ${W} x="22" y="44" width="56" height="44" rx="8"/><path stroke="#fff" stroke-width="9" fill="none" d="M34 46V34a16 16 0 0 1 32 0v12"/><circle fill="currentColor" cx="50" cy="64" r="6"/>`),
};

// Vlastní kresba podle názvu z katalogu („icon:<název>“); neznámý název = hvězda.
export function iconSvg(name) {
  return ICONS[name] || ICONS.star;
}

// Malý znak motoru v rohu dlaždice (pro rodiče, bez textu): reproduktor, obrazovka, sluchátka (žádná loga služeb).
export const BADGES = {
  audio: S(`<path ${W} d="M20 38h14l18-14v52L34 62H20z"/><path stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" d="M64 36q10 14 0 28M74 28q18 22 0 44"/>`),
  youtube: S(`<rect ${W} x="12" y="20" width="76" height="50" rx="8"/><rect ${W} x="34" y="76" width="32" height="7" rx="3"/><path fill="currentColor" d="M43 33l18 12-18 12z"/>`),
  spotify: S(`<path stroke="#fff" stroke-width="8" fill="none" d="M20 62V50a30 30 0 0 1 60 0v12"/><rect ${W} x="14" y="56" width="18" height="28" rx="6"/><rect ${W} x="68" y="56" width="18" height="28" rx="6"/>`),
};
