# 007 – Rodičovský pohled za PINem
Stav: k práci (2026-12-23)

## Cíl
Rodič připraví obsah rychle a jednoduše (přednost podle `docs/owner.md`): nový odkaz do ≈ 20 s.

## Chování
- Vstup: podržení zámku v rohu dětské obrazovky (≈ 3 s), pak PIN (číslice velkými tlačítky); PIN se nastaví při
  prvním vstupu a uloží jen v prohlížeči (otisk, ne čitelně). PIN chrání před dětmi, ne před dospělým.
- Vložit odkaz (YouTube, Spotify, MP3/RSS): zdroj se pozná z adresy, obrázek a název se dotáhnou samy (oEmbed
  YouTube a Spotify, u RSS obrázek kanálu), rodič jen zvolí kategorii a druh (hudba / příběh).
- Kategorie: přidat, přejmenovat, změnit obrázek, pořadí. Dlaždice: skrýt, vrátit, smazat z katalogu.
- Změny se drží v prohlížeči jako koncept, uložení do GitHubu dělá detsky-prehravac 008 – uložení katalogu do GitHubu.

## Hotovo, když
- [ ] rozpoznání zdroje z odkazu má test (YouTube, Spotify, MP3, RSS, neznámý)
- [ ] ověření PINu a skrýt/vrátit mají test
- [ ] přidání odkazu na počítači zabere do ≈ 20 s (ručně se stopkami)

## Předpoklady
- Nejde-li obrázek dotáhnout (CORS), zůstane zástupný obrázek podle zdroje a rodič ho může změnit.
