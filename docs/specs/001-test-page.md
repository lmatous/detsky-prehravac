# 001 – Zkušební stránka šesti dlaždic
Stav: k práci (2026-12-23)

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
- [ ] stránka se šesti dlaždicemi jde otevřít ze statického serveru nad `src/` a každá dlaždice spustí svůj motor
- [ ] Client ID se ukládá jen do `localStorage` (kontrola kódu, `check.sh` čisté)
- [ ] manifest a service worker projdou instalací na plochu v Chrome (ručně nebo kontrolou v DevTools)
- [ ] workflow GitHub Pages nasazuje `src/`
- [ ] návod zkoušky pro rodiče je v `docs/help/user-guide.md`
- [ ] krok uživatele (Spotify pro vývojáře: Client ID a adresa stránky; Pages; tablet) je v balíku ke schválení

## Předpoklady
- Zkušební odkazy jsou veřejné a bez osobních údajů; vybere je běh (veřejné podcasty, volně dostupná videa a alba).
- Neověří-li se Spotify ve stránce, záloha (dlaždice otevře aplikaci Spotify) se neřeší tady – rozhodne uživatel po zkoušce.
