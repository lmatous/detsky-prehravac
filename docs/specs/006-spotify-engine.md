# 006 – Motor Spotify
Stav: k práci (2026-12-23)

## Cíl
Dlaždice se zdrojem spotify hraje ve stránce přes Spotify Web Playback SDK na účtu rodiče (Premium, osobní režim).

## Chování
- Přihlášení PKCE bez tajného klíče; Client ID a obnovovací token jen v `localStorage` prohlížeče rodiče.
- Prohlížeč se stane zařízením Spotify Connect; dlaždice spustí album, playlist nebo skladbu (odkaz open.spotify.com → URI).
- Vyprší-li přihlášení, dětská dlaždice to ukáže obrázkem (bez textu) a rodičovský pohled nabídne nové přihlášení.
- Navazuje na výsledek zkoušky (detsky-prehravac 001 – zkušební stránka šesti dlaždic); kód zkušební stránky se přebírá.

## Hotovo, když
- [ ] převod odkazu open.spotify.com na URI má test
- [ ] žádný token ani Client ID v souboru ani v Gitu (`check.sh` čisté)
- [ ] dlaždice Spotify hraje na tabletu (ručně)

## Předpoklady
- Pustí-li osobní režim Spotify ovládání jen omezeně, platí to, co ukázala zkouška; záloha se otevře jako otázka.
