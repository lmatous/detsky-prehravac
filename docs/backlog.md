# Backlog

Jedna položka = jeden řádek: `- [ ] NNN typ: co se má stát` (typ: fix, feat, change, remove).
Vylepšení (jen s obrazovkami): `- [ ] NNN improve: <téma> · cíl: <ověřitelná věta> · pro: <persona> · zaměř se: <části> · kola: N · kdy: <kdy> {štítek}`.
Pořadí = priorita, nahoře je první na řadě. Větší položka má zadání ve `docs/specs/`.
Značky: `[ ]` k práci · `[~]` vylepšení běží · `[?]` čeká na tebe (s tím, co máš udělat) · `[x]` hotovo.
Oddíl určuje stav: Nápady (nedomyšlené) · Ke schválení (hotové zadání, čeká na tvoje „Schvaluji …“; verze jako
`### <název>[ · major][ · čeká na: …]`, bez verze `### Ostatní`) · K práci (běh je udělá sám) · Hotovo.
Běh, Průvodce ani počty Nápady a Ke schválení nevidí. Přesuny: `backlog-move.sh` (číslo se nemění).

## Nápady
- [ ] 014 feat: sdílení z mobilu do přehrávače – odkaz sdílený z mobilu (Spotify, YouTube, podcast) přistane rovnou v katalogu jako dlaždice (share target v manifestu, rozhodnutí 3); nejdřív ověří zkouška na tabletu · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}
- [ ] 015 feat: uložené plány – rodič si uloží plán dne pod obrázkem a spustí ho jedním ťuknutím (rozhodnutí 5, FR-16) · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}

## Ke schválení
### přehrávač · čeká na: výsledek zkoušky na tabletu
- [ ] 002 feat: katalog a kategorie – stránka čte kategorie a dlaždice z `src/catalog.json` (FR-05), chybný katalog ohlásí rodiči a dětskou část nechá běžet, zástupné obrázky kategorií · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}
- [ ] 003 feat: dětská obrazovka Velké dlaždice – rozložení A: vlevo kategorie obrázkem, šest velkých dlaždic, dole hraj/pauza a další, zámek v rohu, bez textu (FR-01, rozhodnutí 1) · z: chat 2026-12-23 {M · 10–25 min · ~1–3 M · Opus}
- [ ] 004 feat: motor vlastní zvuk – dlaždice se zdrojem audio hraje MP3 a podcasty prvkem audio i se zhasnutou obrazovkou, obrazovka Právě hraje (FR-02) · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}
- [ ] 005 feat: motor YouTube – dlaždice se zdrojem youtube hraje video ve stránce (IFrame Player) bez odkazů ven z dětské části (FR-03, NFR-06) · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}
- [ ] 006 feat: motor Spotify – přihlášení PKCE a přehrávání ve stránce přes Web Playback SDK, Client ID jen v prohlížeči rodiče (FR-04) · z: chat 2026-12-23 {M · 10–25 min · ~1–3 M · Opus}
- [ ] 007 feat: rodičovský pohled za PINem – podržení zámku a PIN, vložení odkazu s dotaženým obrázkem a názvem (≈ 20 s), kategorie, skrýt a vrátit (FR-06–FR-08) · z: chat 2026-12-23 {M · 10–25 min · ~1–3 M · Opus}
- [ ] 008 feat: uložení katalogu do GitHubu – rodičovský pohled zapíše `src/catalog.json` přes rozhraní GitHubu, klíč jen v prohlížeči rodiče; tablet si změnu načte sám (FR-09) · z: chat 2026-12-23 {M · 10–25 min · ~1–3 M · Opus}
- [ ] 009 feat: slyšený příběh zmizí – doposlechnutý příběh (druh story) zmizí z dětské nabídky, rodič ho vrátí nebo skryje napořád, hudba zůstává (FR-10, rozhodnutí 6) · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}
- [ ] 010 feat: zarážka položky – u dlaždice N minut nebo „dohrát a konec“, po zarážce se přehrávání zastaví (FR-11) · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}
- [ ] 011 feat: plán dne – rodič seřadí položky se zarážkami, po zarážce jedné naskočí další (FR-12) · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}
- [ ] 012 feat: celkový čas a Konec – denní limit, puntíky zbývajícího času, minutu předem přesýpací hodiny „Ještě chvilka“, pak ztišení a obrazovka Konec za PINem; odpočet přežije obnovení (FR-13, FR-14, rozhodnutí 4) · z: chat 2026-12-23 {M · 10–25 min · ~1–3 M · Opus}
- [ ] 013 feat: večerní vzhled – od nastavitelné hodiny (výchozí 19:00) sám tmavý, ráno světlý (FR-15, rozhodnutí 2) · z: chat 2026-12-23 {S · 5–15 min · ~0,3–1 M · Opus}

## K práci
- [ ] 001 feat: zkušební stránka šesti dlaždic – etapa 1: šest dlaždic (2× MP3/podcast, 2× YouTube, 2× Spotify) k vyzkoušení na tabletu, instalace na plochu, nasazení na GitHub Pages, návod zkoušky pro rodiče; Client ID Spotify jen v nastavení prohlížeče · z: chat 2026-12-23 {M · 10–25 min · ~1–3 M · Opus}

## Systém
- Založeno přes dev-init 2026-12-23 z návrhu `../dev-lifecycle/docs/reviews/2026-12-23-detsky-prehravac.md`; rozhodnutí 8: zkouška na tabletu (detsky-prehravac 001 – zkušební stránka šesti dlaždic) je první, Spotify motor (detsky-prehravac 006 – motor Spotify) má smysl stavět až podle jejího výsledku.

## Hotovo
