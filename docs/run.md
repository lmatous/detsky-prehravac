# Běh 2026-12-23 12:10
Stav: běží
Režim: silent
Oznámení: 15
Naposledy: 12:56
Pracuje: Claude Code

## Tabule
▶ detsky-prehravac · příběhy, zarážky a plán · 8 z 13

## Zadání
Nasaď změny: přehrávač (detsky-prehravac 002 – katalog a kategorie až detsky-prehravac 013 – večerní vzhled) schválený uživatelem po zkoušce na tabletu, plus oprava detsky-prehravac 017 – starý text chyby.

## Předpoklady
- Zkouška na tabletu: všechny tři motory ve stránce hrají (docs/reviews/2026-12-23-zkouska.md); detsky-prehravac 006 – motor Spotify bez zálohy.
- detsky-prehravac 018 – zbytek zkoušky na tabletu čeká na uživatele, běh ho nebere.
- Dávky po souvisejících položkách (stejné soubory): oprava a obrazovka · motory · rodič a uložení · příběhy, zarážky a plán · čas a vzhled.

## Položky
- [x] 017 starý text chyby — commit cf943f7 · přineslo: u hrající dlaždice zmizí starý text chyby, u Spotify je vidět píseň a album · vyzkoušej: pusť dlaždici Spotify, v pruhu Zkouška u „hraje“ je název písně a alba
- [x] 002 katalog a kategorie — commit b92ac39 · přineslo: kategorie a dlaždice ze souboru katalogu, chybný katalog nezastaví dětskou část · vyzkoušej: ťukni vlevo na knihu, televizi a kytaru – pokaždé jiné dlaždice
- [x] 003 dětská obrazovka Velké dlaždice — commit df2c54c · přineslo: kategorie vlevo, šest velkých dlaždic, dole hraj/pauza a další, zámek v rohu, žádný text · vyzkoušej: podrž zámek vpravo nahoře asi dvě sekundy – otevře se pruh Zkouška
- [x] 004 motor vlastní zvuk — commit 272320f · přineslo: pohádky a MP3 s obrazovkou Právě hraje, pauza i ze zamčené obrazovky · vyzkoušej: pusť pohádku s měsícem, ťukni na velký obrázek, zhasni tablet a pusť ji tlačítkem na zamčené obrazovce
- [x] 005 motor YouTube — commit f6452b2 · přineslo: video ve stránce pod štítem, z videa se nedá odejít · vyzkoušej: pusť hvězdu, ťukni doprostřed videa i do rohů – YouTube se neotevře
- [x] 006 motor Spotify — commit bd65788 · přineslo: alba a playlisty Spotify ve stránce, bez přihlášení zámeček na dlaždici · vyzkoušej: v kategorii s kytarou pusť obě alba; se zámečkem podrž zámek v rohu a ťukni Přihlásit ke Spotify
- [x] 007 rodičovský pohled za PINem — commit 078bb06 · přineslo: zámek vpravo dole, PIN, vložení odkazu s názvem a obrázkem, kategorie, skrýt a vrátit · vyzkoušej: na počítači podrž zámek vpravo dole, nastav PIN, vlož odkaz na video, ťukni Písničky a Přidat dlaždici
- [x] 008 uložení katalogu do GitHubu — commit cd95d3c · přineslo: tlačítko Uložit do GitHubu, tablet si katalog načte sám · vyzkoušej: po vložení klíče skryj dlaždici, Uložit do GitHubu, po pár minutách obnov stránku na tabletu
- [ ] 009 slyšený příběh zmizí
- [ ] 010 zarážka položky
- [ ] 011 plán dne
- [ ] 012 celkový čas a Konec
- [ ] 013 večerní vzhled
- [ ] vydání

## Deník
- 12:10 start
- Model: Opus 5.5 · odhad celkem L · ~1–4 h · ~7,1 M · Opus
- 12:20 dávka oprava a obrazovka hotová: detsky-prehravac 017 – starý text chyby, detsky-prehravac 002 – katalog a kategorie, detsky-prehravac 003 – dětská obrazovka Velké dlaždice (testy prošly; zpráva zkoušky přejmenována kvůli auditu)
- čas: 017+002+003 · odhad XS+S+M · skutečně 10 min · selftest ano
- 12:35 vydání v0.3.0 (průběžné)
- 12:35 dávka motory hotová: detsky-prehravac 004 – motor vlastní zvuk, detsky-prehravac 005 – motor YouTube, detsky-prehravac 006 – motor Spotify (testy prošly, audit shoda; Spotify z nového kódu na tabletu zatím nezkoušeno)
- čas: 004+005+006 · odhad S+S+M · skutečně 15 min · selftest ano
- 12:56 vydání v0.4.0 (průběžné)
- 12:56 dávka rodič a uložení hotová: detsky-prehravac 007 – rodičovský pohled za PINem, detsky-prehravac 008 – uložení katalogu do GitHubu (testy prošly, audit shoda); klíč GitHubu do balíku, nápady detsky-prehravac 019 – sloučení změn při souběhu, detsky-prehravac 020 – náhled YouTube ve vyšší kvalitě, detsky-prehravac 021 – katalog z rodičovského pohledu a záloha
- čas: 007+008 · odhad M+M · skutečně 20 min · selftest ano

## Oznámení

## Výsledek
