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
- `src/js/catalog.js` – čisté funkce: načtení a kontrola katalogu (`parseCatalog`, `validateCatalog`), výběr katalogu
  pro stránku (`chooseCatalog`: nový soubor, jinak poslední dobrý z prohlížeče, jinak prázdný), obrázek (`imageOf`:
  `icon:<název>` = vlastní kresba, cesta nebo https) a dlaždice kategorie (`categoryItems`, bez skrytých). Bez prohlížeče, testuje Node.
- `src/js/playing.js` – čisté funkce: co právě hraje (Spotify: píseň a album) a jaký text zapsat k výsledku zkoušky.
- `src/js/kids.js` – čisté funkce dětské obrazovky: výběr kategorie, stránky po šesti dlaždicích, „další“.
- `src/js/player.js` – čisté funkce přehrávání: kterou obrazovku ukázat (dlaždice, Právě hraje, video), ťuknutí na hrající
  dlaždici, proužek přehrání, popis pro zamčenou obrazovku a Bluetooth (Media Session), nastavení a stavy YouTube,
  tělo žádosti Spotify „pusť“ (album a playlist jako context_uri, skladba jako uris) a odpověď (401 přihlásit, 404 připojit znovu).
- `src/js/app.js` – vstup stránky: dětská obrazovka Velké dlaždice (kreslí kategorie a dlaždice z katalogu, obrazovku
  Právě hraje, hraj/pauza i ze zamčené obrazovky, další, šipky stránek, zámek v pravém dolním rohu – podržení asi 3 s a PIN otevře rodičovský pohled), rodičovský pohled (`parent-ui.js`, Spotify, zkouška), měření zhasnuté
  obrazovky (`visibilitychange`: posun přehrávání během skrytí), registrace service workeru.
- `src/js/parent.js` – čisté funkce rodičovského pohledu: PIN (otisk SHA-256 se solí, `checkPin`), rozpoznání vloženého
  odkazu (`detectLink`: YouTube, Spotify, MP3, RSS), název a obrázek (`metaUrl`, `metaFrom`, `fetchMeta` s předaným fetch:
  oEmbed YouTube a Spotify, kanál z RSS), úpravy katalogu (`addLink`, `setHidden`, `removeItem`, kategorie) a koncept
  v `localStorage` (`loadDraft`, `saveDraft`). Každá úprava vrací nový katalog prošlý `validateCatalog`.
- `src/js/parent-ui.js` – kreslení rodičovského pohledu (PIN velkými tlačítky, přidat odkaz, seznamy dlaždic a kategorií);
  stav katalogu drží `app.js` (dítě vidí koncept, jinak soubor).
- `src/js/github.js` – čisté funkce zápisu katalogu: žádosti na rozhraní GitHubu (`getRequest`, `putRequest`: obsah souboru
  `src/catalog.json`, větev main), otisk souboru jako Git (`blobSha`: stránka z něj pozná verzi, ze které rodič změny
  udělal), uložení se souběhem (`saveToGitHub`: jiná verze na GitHubu = nic nepřepíše, vrátí novou). fetch se předává.
- `src/js/heard.js` – čisté funkce slyšených příběhů: doposlechnutý příběh (`markHeard`, jen druh story), co vidí dítě
  (`visibleItems`: bez skrytých a slyšených), vrácení (`unhear`), záznam v `localStorage` (`dp.heard`). Konec alba Spotify
  pozná `spotifyProgress` v `player.js` (Spotify ho samo nehlásí).
- `src/js/timer.js` – čisté funkce času: zarážka (`isValidStop`: 'end' nebo 1–240 minut, `stopMs`, `stopLabel`), měřák
  času přehrávání (`accrue`: počítá jen, když hraje, mezeru po spánku nejvýš 2 minuty) a sezení puštěné dlaždice
  (`beginSession`, `tickSession`, `sessionDue`, `dp.session`: stejná dlaždice pokračuje v odpočtu). Měřák je základ
  i pro celkový čas na den: odpočet dne (`tickDay`, `dp.day`: nový kalendářní den = nový odpočet), limit z katalogu
  (`dailyLimitMs`, `time.daily` v minutách), fáze ok / poslední minuta / konec (`dayState`), puntíky (`dayDots`) a přidaný
  čas jen pro dnešek (`addBonus`). `app.js` měří každou sekundu (`tickTime`): při konci ztiší motor (`setVolume`),
  zastaví a ukáže obrazovku Konec (zavře ji zámek, PIN a přidaný čas, nebo nový den).
  Večerní vzhled: `isEvening` (od `time.evening` z katalogu, výchozí 19:00, do 6:00) – `app.js` přepne třídu `evening`
  na `html` (a barvu lišty prohlížeče); CSS jen mění barvy, rodičovský pohled zůstává světlý.
- `src/js/plan.js` – čisté funkce plánu dne: kroky v pořadí (`planSteps`, skryté se přeskočí), zarážka kroku
  (`stepStop`: z kroku, jinak z dlaždice, jinak dohrát a konec), další krok (`nextStep`), plán jako první „kategorie“
  dětské obrazovky (`kidsCategories`, id `~plan`), souhrn pro rodiče a úpravy (`addToPlan`, `moveStep`, `setStepStop`,
  `removeStep`, `clearPlan`). Plán je v katalogu (`plan: [{ item, stop }]`, kontrola ve `validateCatalog`); krok,
  který právě hraje, drží sezení v `timer.js` (`step`).
- `src/js/trial.js` – čisté funkce: šest zkušebních dlaždic, rozbor odkazů (YouTube, Spotify, RSS), výsledky v `localStorage`.
- `src/js/pkce.js` – čisté funkce přihlášení Spotify (PKCE): ověřovač, challenge, adresy a těla žádostí, záznam tokenu,
  stav přihlášení (`loginState`: ok, obnovit, přihlásit, nastavit).
- `src/js/engines.js` – tři motory se společným rozhraním (`play`, `pause`, `resume`, `stop`, `position`, `setVolume`): prvek audio,
  YouTube IFrame Player (youtube-nocookie, štít proti odkazům), Spotify Web Playback SDK.
- `src/js/icons.js` – vlastní SVG dlaždic a ovládání; `src/icons/` ikony stránky (vyrábí `tools/dev/make-icons.mjs`).
- `src/sw.js` – vlastní soubory stránky nejdřív ze sítě, bez sítě z mezipaměti; cizí adresy neřeší.
- `.github/workflows/pages.yml` – testy a nasazení `src/` na GitHub Pages; u soukromého repozitáře se přeskočí.
- Tok: rodič uloží katalog (GitHub, `github.js`) → Pages nasadí → tablet při načtení a po 10 minutách nečinnosti stáhne
  `catalog.json?v=<čas>` (bez mezipaměti prohlížeče i Pages; service worker ho drží jednou pod `catalog.json`) →
  dětská obrazovka. Stav poslechu, odpočet a nastavení zařízení jen v `localStorage` prohlížeče.
- Logika času a plánu je v čistých modulech (`js/timer.js`, `js/plan.js`), obrazovky jen kreslí. Zarážka dlaždice
  je v katalogu (pole `stop`), aby ji rodič nastavil z počítače a tablet ji dostal s katalogem.

## Data
Aplikace nemá `data/`. V Gitu jen kód, veřejný katalog a vymyšlená testovací data.
| Kde | Obsah | V Gitu |
|---|---|---|
| `src/catalog.json` | katalog: kategorie a dlaždice, plán dne, nastavení času `time` (veřejný, bez osobních údajů) | ano |
| `localStorage` prohlížeče | otisk PINu (`dp.parent.pin`), odemčení na 10 minut (`dp.parent.until`), neuložený koncept katalogu (`dp.catalog.draft`), klíč GitHubu (`dp.github.token`, jen na počítači rodiče), Client ID Spotify a přihlášení (`dp.spotify.*`), výsledky zkoušky (`dp.trial.results`), poslední dobrý katalog (`dp.catalog.last`), slyšené příběhy (`dp.heard`), odpočet zarážky (`dp.session`), odpočet dne a přidaný čas (`dp.day`) | ne |

## Logování
Žádné logy na disk (stránka v prohlížeči); chyby jen do konzole prohlížeče, bez tajemství.

## Testy
Automaticky: čisté moduly (katalog, později čas, plán, slyšené) přes `bash tools/dev/test.sh` (`full:` v `dev.conf`).
Ručně: přehrávání tří motorů, instalace na plochu, zhasnutá obrazovka, připnutí aplikace (návod zkoušky v `docs/help/`).

## Spuštění a balíček
Vývoj: statický server nad `src/` (např. `npx serve src`). Provoz: GitHub Pages nasadí `src/` (GitHub Actions,
zdarma; `.github/workflows/pages.yml`, po zveřejnění repozitáře zapnout Settings → Pages → Source: GitHub Actions). Balíček nemá.
