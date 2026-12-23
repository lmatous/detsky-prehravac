# 001 – Zkušební stránka šesti dlaždic
Stav: hotovo (2026-12-23)

## Cíl
Etapa 1 (rozhodnutí 8): ověřit naostro na tabletu, že všechny tři motory hrají ve vlastní stránce, než se postaví
zbytek. Hlavní otázka: hraje Spotify ve stránce i se zhasnutou obrazovkou a pustí osobní režim Spotify ovládání?

## Chování
- Stránka v `src/` se šesti velkými dlaždicemi: 2× vlastní zvuk (veřejná MP3 nebo epizoda podcastu, např. pohádka
  z veřejného podcastu), 2× YouTube (IFrame Player), 2× Spotify (Web Playback SDK, přihlášení PKCE bez tajného klíče).
- Client ID Spotify: rodič ho zadá na stránce do nastavení, uloží se jen do `localStorage`; nikdy v souboru ani v Gitu.
  Adresa pro návrat přihlášení = adresa stránky na GitHub Pages.
- Instalace na plochu (manifest s ikonami, service worker) a nasazení `src/` na GitHub Pages přes GitHub Actions
  (soubor workflow; zdarma). Repozitář a zapnutí Pages jsou krok uživatele.
- Návod zkoušky v `docs/help/user-guide.md`: PIN zámku obrazovky, přidat na plochu, připnout aplikaci, co vyzkoušet
  (zhasnutá obrazovka, restart, tah z okraje, odkazy ve videu, Bluetooth reproduktor), kam napsat výsledek.
- Co se nedělá: katalog, rodičovský pohled, čas (další položky).

## Hotovo, když
- [x] stránka se šesti dlaždicemi jde otevřít ze statického serveru nad `src/` a každá dlaždice spustí svůj motor
- [x] Client ID se ukládá jen do `localStorage` (kontrola kódu, `check.sh` čisté)
- [x] manifest a service worker projdou instalací na plochu v Chrome (ručně nebo kontrolou v DevTools)
- [ ] workflow GitHub Pages nasazuje `src/`
- [x] návod zkoušky pro rodiče je v `docs/help/user-guide.md`
- [ ] krok uživatele (Spotify pro vývojáře: Client ID a adresa stránky; Pages; tablet) je v balíku ke schválení

## Ověření (2026-12-23)
- Headless Chrome nad statickým serverem `src/`: MP3, podcast (nejnovější díl z RSS) a YouTube zapsaly „hraje“;
  Spotify bez přihlášení ohlásilo „nepřihlášeno“ (motor se spustil, přehrání ověří až tablet s Premium).
- DevTools `Page.getInstallabilityErrors`: žádné chyby; service worker aktivní. `check.sh` čisto, `audit.sh` shoda.
- Workflow Pages je připravené, ale neběželo: repozitář je soukromý (úloha se přeskočí), ověří první push po zveřejnění.
- Krok uživatele (Spotify pro vývojáře, zveřejnění a Pages, zkouška na tabletu) zapisuje do balíku hlavní běh.

## Zkušební odkazy (veřejné, bez osobních údajů)
- Český rozhlas, podcast Klasické pohádky: jeden pevný díl MP3 a RSS podcastu (nejnovější díl).
- YouTube: Super Simple Songs (Twinkle Twinkle Little Star), Pinkfong (Baby Shark) – oba jdou vložit do stránky.
- Spotify: alba Svěráka a Uhlíře „Nemít prachy – nevadí“ a „Ty nejlepší písničky v novém kabátě“.

## Předpoklady
- Zkušební odkazy jsou veřejné a bez osobních údajů; vybere je běh (veřejné podcasty, volně dostupná videa a alba).
- Neověří-li se Spotify ve stránce, záloha (dlaždice otevře aplikaci Spotify) se neřeší tady – rozhodne uživatel po zkoušce.
