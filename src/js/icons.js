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
};

// Malý znak motoru v rohu dlaždice (pro rodiče, bez textu): reproduktor, obrazovka, sluchátka (žádná loga služeb).
export const BADGES = {
  audio: S(`<path ${W} d="M20 38h14l18-14v52L34 62H20z"/><path stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" d="M64 36q10 14 0 28M74 28q18 22 0 44"/>`),
  youtube: S(`<rect ${W} x="12" y="20" width="76" height="50" rx="8"/><rect ${W} x="34" y="76" width="32" height="7" rx="3"/><path fill="currentColor" d="M43 33l18 12-18 12z"/>`),
  spotify: S(`<path stroke="#fff" stroke-width="8" fill="none" d="M20 62V50a30 30 0 0 1 60 0v12"/><rect ${W} x="14" y="56" width="18" height="28" rx="6"/><rect ${W} x="68" y="56" width="18" height="28" rx="6"/>`),
};
