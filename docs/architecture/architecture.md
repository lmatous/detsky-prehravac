# Dětský přehrávač – architektura
Updated: 2026-12-23

## Technologie
- Statická webová stránka (PWA) bez buildu a bez serveru: čisté HTML, CSS a JavaScript (ES moduly), žádné knihovny.
  Proč: provoz zdarma na GitHub Pages, stejná stránka na tabletu i počítači, nic k instalaci.
- Přehrávání: prvek `audio` (vlastní zvuk), YouTube IFrame Player, Spotify Web Playback SDK s přihlášením PKCE
  (bez tajného klíče; Client ID zadá rodič do nastavení prohlížeče).
- Instalace na plochu: `manifest.webmanifest` a service worker `sw.js`; později share target pro sdílení z mobilu.
- Zápis katalogu: rozhraní GitHubu (REST, obsah souboru) z rodičovské části; klíč jen v prohlížeči rodiče.
- Testy: `node --test`, Node 24 nebo novější; `package.json` jen kvůli `"type": "module"`, žádné závislosti.

## Stavba
| Složka | Obsah |
|---|---|
| `src/` | stránka: `index.html`, `catalog.json`, `manifest.webmanifest`, `sw.js`, `js/` (moduly), `css/` |
| `tools/dev/` | nastavení vývoje `dev.conf` a testy `test.sh` |
| `tests/` | testy `*.test.js`; vymyšlená data v `tests/data/` |
| `docs/help/` | návod pro rodiče |

Katalog je v `src/`, ne v `content/`: GitHub Pages servíruje jen nasazenou složku a stránka ho čte relativně.

## Klíčové části a tok dat
- `src/js/catalog.js` – čisté funkce: načtení a kontrola katalogu (`parseCatalog`, `validateCatalog`). Bez prohlížeče, testuje Node.
- `src/js/app.js` – vstup stránky: načte `catalog.json`, zaregistruje service worker; obrazovky přibudou po částech.
- Tok: rodič uloží katalog (GitHub) → Pages nasadí → tablet při načtení stáhne `catalog.json` (bez mezipaměti) →
  dětská obrazovka. Stav poslechu, odpočet a nastavení zařízení jen v `localStorage` prohlížeče.
- Logika času a plánu půjde do čistých modulů (`js/timer.js`, `js/plan.js`), obrazovky jen kreslí.

## Data
Aplikace nemá `data/`. V Gitu jen kód, veřejný katalog a vymyšlená testovací data.
| Kde | Obsah | V Gitu |
|---|---|---|
| `src/catalog.json` | katalog: kategorie a dlaždice (veřejný, bez osobních údajů) | ano |
| `localStorage` prohlížeče | PIN, Client ID Spotify a přihlášení, klíč GitHubu, slyšené, odpočet, nastavení času | ne |

## Logování
Žádné logy na disk (stránka v prohlížeči); chyby jen do konzole prohlížeče, bez tajemství.

## Testy
Automaticky: čisté moduly (katalog, později čas, plán, slyšené) přes `bash tools/dev/test.sh` (`full:` v `dev.conf`).
Ručně: přehrávání tří motorů, instalace na plochu, zhasnutá obrazovka, připnutí aplikace (návod zkoušky v `docs/help/`).

## Spuštění a balíček
Vývoj: statický server nad `src/` (např. `npx serve src`). Provoz: GitHub Pages nasadí `src/` (GitHub Actions,
zdarma; nastaví položka zkušební stránky). Balíček nemá.
