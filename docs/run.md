# Běh 2026-12-23 12:10
Stav: běží
Režim: silent
Oznámení: 15
Naposledy: 13:21
Pracuje: Claude Code

## Tabule
▶ detsky-prehravac · přejímka a vydání · 13 z 13

## Zadání
Nasaď změny: přehrávač (detsky-prehravac 002 – katalog a kategorie až detsky-prehravac 013 – večerní vzhled) schválený uživatelem po zkoušce na tabletu, plus oprava detsky-prehravac 017 – starý text chyby.

## Předpoklady
- Zkouška na tabletu: všechny tři motory ve stránce hrají (docs/reviews/2026-12-23-zkouska.md); detsky-prehravac 006 – motor Spotify bez zálohy.
- detsky-prehravac 018 – zbytek zkoušky na tabletu čeká na uživatele, běh ho nebere.
- Dávky po souvisejících položkách (stejné soubory): oprava a obrazovka · motory · rodič a uložení · příběhy, zarážky a plán · čas a vzhled.

## Položky
- [x] 017 starý text chyby — commit cf943f7 · přineslo: u hrající dlaždice zmizí starý text chyby, u Spotify je vidět píseň a album · vyzkoušej: pusť dlaždici Spotify, v pruhu Zkouška u „hraje“ je název písně a alba
- [x] 002 katalog a kategorie — commit b92ac39 · přineslo: kategorie a dlaždice ze souboru katalogu, chybný katalog nezastaví dětskou část · vyzkoušej: ťukni vlevo na knihu, televizi a kytaru – pokaždé jiné dlaždice
- [x] 003 dětská obrazovka Velké dlaždice — commit df2c54c · přineslo: kategorie vlevo, šest velkých dlaždic, dole hraj/pauza a další, zámek v rohu, žádný text · vyzkoušej: dlaždice velké, bez textu; zámek je vpravo dole (podržet asi tři sekundy, pak PIN)
- [x] 004 motor vlastní zvuk — commit 272320f · přineslo: pohádky a MP3 s obrazovkou Právě hraje, pauza i ze zamčené obrazovky · vyzkoušej: pusť pohádku s měsícem, ťukni na velký obrázek, zhasni tablet a pusť ji tlačítkem na zamčené obrazovce
- [x] 005 motor YouTube — commit f6452b2 · přineslo: video ve stránce pod štítem, z videa se nedá odejít · vyzkoušej: pusť hvězdu, ťukni doprostřed videa i do rohů – YouTube se neotevře
- [x] 006 motor Spotify — commit bd65788 · přineslo: alba a playlisty Spotify ve stránce, bez přihlášení zámeček na dlaždici · vyzkoušej: v kategorii s kytarou pusť obě alba; se zámečkem podrž zámek v rohu a ťukni Přihlásit ke Spotify
- [x] 007 rodičovský pohled za PINem — commit 078bb06 · přineslo: zámek vpravo dole, PIN, vložení odkazu s názvem a obrázkem, kategorie, skrýt a vrátit · vyzkoušej: na počítači podrž zámek vpravo dole, nastav PIN, vlož odkaz na video, ťukni Písničky a Přidat dlaždici
- [x] 008 uložení katalogu do GitHubu — commit cd95d3c · přineslo: tlačítko Uložit do GitHubu, tablet si katalog načte sám · vyzkoušej: po vložení klíče skryj dlaždici, Uložit do GitHubu, po pár minutách obnov stránku na tabletu
- [x] 009 slyšený příběh zmizí — commit 46ec6f9 · přineslo: dohraná pohádka zmizí z dětské nabídky, rodič ji vrátí · vyzkoušej: nech dohrát pohádku, zmizí; v rodičovském pohledu u štítku slyšená ťukni Vrátit dítěti
- [x] 010 zarážka položky — commit 0ab1620 · přineslo: u dlaždice zarážka bez zarážky, dohrát a konec, nebo minuty · vyzkoušej: u pohádky zvol pět minut, pusť ji – po pěti minutách se zastaví
- [x] 011 plán dne — commit c07a142 · přineslo: plán dne v rodičovském pohledu, dítě ho najde jako první obrázek vlevo · vyzkoušej: v Plánu dne přidej pohádku s pěti minutami a album dohrát a konec, ťukni Spustit plán teď
- [x] 012 celkový čas a Konec — commit cead389 · přineslo: čas na den, puntíky zbývajícího času, přesýpací hodiny minutu předem, ztišení a obrazovka Konec za PINem · vyzkoušej: nastav Na den třicet minut, minutu před koncem jsou přesýpací hodiny, na Konci zámek, PIN a Přidat dnes deset minut
- [x] 013 večerní vzhled — commit 79e0067 · přineslo: od zvolené hodiny je dětská obrazovka sama tmavá, ráno světlá · vyzkoušej: v poli Čas nastav Večer tmavě od na hodinu, která už byla, a zavři rodičovský pohled – obrazovka ztmavne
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
- 13:09 dávka příběhy, zarážky a plán hotová: detsky-prehravac 009 – slyšený příběh zmizí, detsky-prehravac 010 – zarážka položky, detsky-prehravac 011 – plán dne (testy prošly, audit shoda; konec alba Spotify a plán se zhasnutou obrazovkou na tabletu neověřeno)
- čas: 009+010+011 · odhad S+S+S · skutečně 20 min · selftest ano
- 13:21 vydání v0.5.0 (průběžné)
- 13:21 dávka čas a vzhled hotová: detsky-prehravac 012 – celkový čas a Konec, detsky-prehravac 013 – večerní vzhled (testy prošly, audit shoda; ztišení se skutečným zvukem ověří tablet)
- čas: 012+013 · odhad M+S · skutečně 15 min · selftest ano
- 13:21 přejímka dev-owner: přijato s výhradou (zastaralý popis zámku v záznamu běhu – opraveno)

## Oznámení

## Výsledek
