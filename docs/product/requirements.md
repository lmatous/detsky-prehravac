# Dětský přehrávač – obecné požadavky
Updated: 2026-12-23

Jeden požadavek = číslo, jedna věta, způsob ověření. Čísla se nepřečíslovávají.
Zdroj: `../dev-lifecycle/docs/reviews/2026-12-23-detsky-prehravac.md`.

## Funkce
- FR-01: Dětská obrazovka je jen z obrázků (rozložení A: vlevo kategorie, šest velkých dlaždic, dole hraj/pauza a další, zámek v rohu); k ovládání není potřeba číst. Ověření: ručně na tabletu, kontrola, že dětská část nemá text nutný k ovládání.
- FR-02: Dlaždice přehraje vlastní zvuk (MP3, podcast) prvkem audio, i se zhasnutou obrazovkou. Ověření: ručně na tabletu.
- FR-03: Dlaždice přehraje video z YouTube ve stránce (IFrame Player). Ověření: ručně.
- FR-04: Dlaždice přehraje Spotify ve stránce přes Web Playback SDK s přihlášením PKCE (bez tajného klíče); Client ID je jen v prohlížeči rodiče. Ověření: ručně na tabletu.
- FR-05: Katalog (kategorie a dlaždice) je jeden soubor `src/catalog.json`, který stránka při načtení zkontroluje; chybný katalog stránku neshodí. Ověření: test.
- FR-06: Rodičovský pohled je za PINem (vstup podržením zámku v rohu asi 3 s, zámek mimo dlaždice; v prohlížeči jen otisk PINu). Ověření: test (`tests/parent.test.js`) a ručně.
- FR-07: V rodičovském pohledu přidá rodič dlaždici vložením odkazu; obrázek a název se dotáhnou samy, celé do ≈ 20 s. Ověření: test rozpoznání odkazu (`tests/parent.test.js`) a ručně se stopkami.
- FR-08: Rodič v rodičovském pohledu mění kategorie (název, obrázek, pořadí), skrývá, vrací a maže dlaždice. Ověření: test (`tests/parent.test.js`).
- FR-09: Rodičovský pohled uloží katalog do úložiště na GitHubu (přístupový klíč jen v prohlížeči rodiče; změnu jinde mezitím nepřepíše potichu); tablet si změnu načte sám (při načtení a po 10 minutách nečinnosti). Ověření: test (`tests/github.test.js`, podvržená odpověď) a ručně.
- FR-10: Slyšený příběh (druh story) po doposlechnutí zmizí z dětské nabídky; rodič ho vrátí nebo skryje napořád; hudba zůstává. Ověření: test (`tests/heard.test.js`, konec Spotify `tests/player.test.js`) a ručně.
- FR-11: Zarážka položky: N minut přehrávání, nebo „dohrát a konec“; po zarážce se přehrávání zastaví, odpočet přežije obnovení stránky. Ověření: test (`tests/timer.test.js`) a ručně.
- FR-12: Plán dne: položky v pořadí, každá se zarážkou; po zarážce naskočí další, po posledním se přehrávání zastaví. Ověření: test (`tests/plan.test.js`) a ručně.
- FR-13: Celkový čas na den; zbývající čas ukazují puntíky; odpočet přežije obnovení stránky, nový den začne znovu. Ověření: test (`tests/timer.test.js`).
- FR-14: Minutu před koncem času přesýpací hodiny („Ještě chvilka“), pak ztišení a obrazovka Konec, kterou odemkne jen PIN rodiče (přidá čas jen na dnes). Ověření: test (`tests/timer.test.js`) a ručně.
- FR-15: Večerní vzhled: od nastavitelné hodiny (výchozí 19:00) sám tmavý, ráno (6:00) zase světlý. Ověření: test (`tests/timer.test.js`).
- FR-16: Uložené plány spustí rodič jedním ťuknutím. Ověření: test.
- FR-17: Sdílení odkazu z mobilu do přehrávače (share target) přidá dlaždici. Ověření: ručně.

- FR-18: Zkušební stránka (etapa 1): šest dlaždic (2× vlastní zvuk, 2× YouTube, 2× Spotify) zapíše a ukáže rodiči výsledek – hraje, chyba a hraje-li dál se zhasnutou obrazovkou; výsledek jde zkopírovat. Ověření: test (`tests/trial.test.js`) a ručně na tabletu.
- FR-19: Nasazení: workflow GitHub Actions nasadí `src/` na GitHub Pages po každém pushi do main, dokud je repozitář soukromý, přeskočí se. Ověření: běh workflow po zveřejnění.

## Platformy a prostředí
- NFR-01: Stránka běží v Chrome na tabletu s Androidem nainstalovaná na plochu (PWA) a v běžném prohlížeči na počítači. Ověření: ručně.
- NFR-02: Bez buildu a bez serveru: čisté HTML, CSS a JavaScript (ES moduly), provoz na GitHub Pages. Ověření: kontrola, že `src/` jde nasadit tak, jak je.

## Jazyk a texty
- NFR-03: Dětská část bez textu nutného k ovládání; rodičovská část česky. Ověření: ručně.

## Bezpečnost a soukromí
- NFR-04: Katalog je veřejný: žádná jména, osobní údaje ani tajemství. Ověření: `check.sh` a kontrola katalogu.
- NFR-05: Přihlášení ke Spotify, Client ID a klíč GitHubu jen v prohlížeči (localStorage), nikdy v souboru ani v Gitu. Ověření: `check.sh` a revize kódu.
- NFR-06: Z dětské části žádný odkaz do jiné aplikace ani mimo stránku. Ověření: ručně (zkouška na tabletu).

## Náklady
- NFR-07: Nic placeného kromě stávajícího Spotify a YouTube rodiče: žádné služby, licence ani tarify navíc. Ověření: revize závislostí.

## Data a zálohy
- NFR-08: Aplikace nemá `data/`: katalog je v Gitu (`src/catalog.json`), stav poslechu, odpočet a nastavení zařízení v prohlížeči. Ověření: kontrola.
- NFR-09: Testy pracují jen s vymyšlenými daty v `tests/data/`. Ověření: kontrola.

## Přístupnost a ovládání
- NFR-10: Cíle dotyku pro děti aspoň 2 cm (≈ 120 CSS px na tabletu), bez gest, která dítě nezvládne. Ověření: ručně.

## Provoz bez internetu
- NFR-11: Stránka se otevře i bez internetu (service worker); přehrává jen to, co jde bez sítě. Ověření: ručně.
