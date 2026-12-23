# Changelog

Formát: Keep a Changelog. Čísla verzí: Semantic Versioning (MAJOR.MINOR.PATCH).

## [Unreleased]

## [0.6.0] - 2026-12-23
### Added
- večerní vzhled – od hodiny, kterou rodič zvolí v části Čas (výchozí 19:00), je dětská obrazovka sama tmavá a klidnější, ráno v 6:00 zase světlá (013)
- celkový čas a Konec – rodič zvolí čas na den, dítě vidí zbývající čas jako puntíky, minutu předem přesýpací hodiny „Ještě chvilka“, pak se zvuk ztiší a ukáže se obrazovka Konec, kterou zavře jen PIN rodiče s přidaným časem; odpočet přežije obnovení stránky a další den začne znovu (012)
## [0.5.0] - 2026-12-23
### Added
- plán dne – rodič seřadí dlaždice se zarážkami a vidí, kolik minut plán zabere; dítě ho najde vlevo jako první obrázek, po zarážce nebo dohrání jedné naskočí další, po poslední se přehrávání zastaví; Spustit plán teď z rodičovského pohledu (011)
- zarážka položky – rodič u dlaždice zvolí 5–60 minut nebo „dohrát a konec“, po zarážce se přehrávání zastaví; počítá se jen přehrávání, odpočet přežije obnovení stránky a proužek ukazuje, kolik ze zarážky uběhlo (010)
- slyšený příběh zmizí – doposlechnutá pohádka zmizí z dětské nabídky, hudba zůstává; rodič ji vrátí dítěti (i všechny najednou), nebo skryje napořád; konec alba Spotify se pozná sám (009)
- uložení katalogu do GitHubu – tlačítko Uložit do GitHubu zapíše katalog (klíč jen v prohlížeči rodiče), změnu z jiného počítače nepřepíše potichu, tablet si nový katalog stáhne sám po 10 minutách nečinnosti; návod na klíč s nejmenším oprávněním (008)
- rodičovský pohled za PINem – vložený odkaz (YouTube, Spotify, MP3, podcast) sám dotáhne název a obrázek a přidá dlaždici; dlaždice skrýt, vrátit, smazat; kategorie přidat, přejmenovat, obrázek a pořadí; zámek v pravém dolním rohu mimo dlaždice (007)
## [0.4.0] - 2026-12-23
### Added
- motor Spotify – album, playlist i skladba hrají ve stránce, bez přihlášení zámeček na dlaždici a nabídka přihlášení pro rodiče (006)
- motor YouTube – video ve stránce pod štítem bez odkazů ven, ťuknutí na video = pauza, po dohrání zpět dlaždice bez návrhů dalších videí (005)
- motor vlastní zvuk – obrazovka Právě hraje s velkým obrázkem a proužkem, pauza a další i ze zamčené obrazovky, po dohrání zpět dlaždice (004)
## [0.3.0] - 2026-12-23
### Added
- dětská obrazovka Velké dlaždice – kategorie vlevo, šest velkých dlaždic, hraj/pauza a další, zámek v rohu (003)
- katalog a kategorie – stránka čte kategorie a dlaždice z katalogu, chybný katalog ohlásí rodiči (002)
### Fixed
- zkouška – u hrající dlaždice zmizí starý text chyby a Spotify ukáže píseň a album (017)
## [0.2.1] - 2026-12-23
### Fixed
- zkušební data testů v Gitu – nasazení stránky padalo na chybějícím vzoru katalogu
## [0.2.0] - 2026-12-23
### Added
- zkušební stránka šesti dlaždic (001)
