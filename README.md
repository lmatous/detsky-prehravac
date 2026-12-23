# Dětský přehrávač
Obrázkový přehrávač hudby, pohádek a videí pro malé děti, které neumějí číst; obsah připravuje rodič.

Spuštění: otevřít stránku na GitHub Pages a v prohlížeči tabletu „Přidat na plochu“; ve vývoji `npx serve src` nebo jiný statický server nad `src/`. Ikony znovu: `node tools/dev/make-icons.mjs`.
Nápověda: `docs/help/user-guide.md` (návod pro rodiče) · co umí a pro koho: `docs/product/product.md`.

## Co umí
- Dětská obrazovka Velké dlaždice: vlevo kategorie obrázkem, šest velkých dlaždic (víc = šipky), dole hraj/pauza
  a další, zámek v pravém dolním rohu mimo dlaždice; bez textu, cíle dotyku aspoň 120 CSS px.
- Rodičovský pohled za zámkem (podržet asi 3 s) a PINem: vložený odkaz (YouTube, Spotify, MP3, podcast) dotáhne
  název a obrázek sám a přidá dlaždici; dlaždice skrýt, vrátit, smazat; kategorie přidat, přejmenovat, obrázek,
  pořadí. Změny jsou neuložené v prohlížeči (dítě je vidí hned na tomto zařízení), dokud je rodič neuloží do GitHubu.
- Uložení katalogu do GitHubu: rodičovský pohled zapíše `src/catalog.json` jedním commitem (klíč GitHubu jen
  v prohlížeči rodiče); změnu jinde mezitím nepřepíše potichu. Tablet si katalog stáhne sám po 10 minutách nečinnosti.
- Slyšený příběh: doposlechnutá pohádka zmizí z dětské nabídky (hudba zůstává); rodič ji vrátí, nebo skryje napořád.
- Zarážka položky: u dlaždice N minut přehrávání nebo „dohrát a konec“, po zarážce se přehrávání zastaví.
- Plán dne: rodič seřadí dlaždice se zarážkami, dítě ho najde vlevo jako první; po zarážce jedné naskočí další.
- Celkový čas na den: zbývající čas ukazují puntíky, minutu předem přesýpací hodiny, pak ztišení a obrazovka Konec,
  kterou zavře jen PIN rodiče (přidá čas); odpočet přežije obnovení stránky, další den začne znovu.
- Večerní vzhled: od nastavené hodiny (výchozí 19:00) sám tmavý, ráno v 6:00 zase světlý.
- Vlastní zvuk (MP3, podcast – nejnovější díl): obrazovka Právě hraje s velkým obrázkem a proužkem, hraje i se
  zhasnutou obrazovkou (pauza a další i ze zamčené obrazovky a sluchátek), po dohrání zpět dlaždice.
- YouTube: video ve stránce pod štítem (žádný odkaz ven), ťuknutí = pauza, po dohrání zpět dlaždice bez návrhů dalších videí.
- Spotify (Premium rodiče): album, playlist i skladba ve stránce, obrazovka Právě hraje; bez přihlášení zámeček na dlaždici
  a nabídka přihlášení v místě pro rodiče (Client ID a přihlášení jen v prohlížeči).
- Zkouška šesti dlaždic v rodičovském pohledu: 2× pohádka (MP3 a podcast), 2× YouTube, 2× Spotify; výsledek zkoušky
  pro rodiče (co hraje, hraje-li se zhasnutou obrazovkou) a nastavení Spotify (Client ID jen v prohlížeči).
- Katalog `src/catalog.json`: kategorie (zástupné obrázky) a dlaždice; chybný katalog ohlásí rodiči v rodičovském pohledu
  a dětská část jede s posledním dobrým.
- Instalace na plochu (manifest, service worker, vlastní ikony), otevře se i bez internetu.
- Nasazení na GitHub Pages přes GitHub Actions (`.github/workflows/pages.yml`), až bude repozitář veřejný.
- Co přibude, je v `docs/backlog.md`; návod zkoušky v `docs/help/user-guide.md`.

## Spuštění
Statická stránka bez buildu a bez serveru: obsah složky `src/` nasadí GitHub Pages. Na tabletu (Android, Chrome)
stránku otevřít, „Přidat na plochu“ a připnout aplikaci v nastavení tabletu.

## Data a nastavení
- `src/catalog.json` – katalog (kategorie a dlaždice), veřejný: bez jmen a osobních údajů.
- Stav poslechu, odpočet, PIN, přihlášení ke Spotify a klíč GitHubu jsou jen v prohlížeči zařízení, nikdy v souboru.

## Nápověda
`docs/help/user-guide.md` – návod pro rodiče.

## Vývoj
Systém Dev Lifecycle: položky `docs/backlog.md`, testy a vydání `tools/dev/dev.conf`, stavba `docs/architecture/architecture.md`.

## Verze
`VERSION`, změny v `CHANGELOG.md`.
