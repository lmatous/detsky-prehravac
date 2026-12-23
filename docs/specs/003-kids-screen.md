# 003 – Dětská obrazovka Velké dlaždice
Stav: k práci (2026-12-23)

## Cíl
Dětská obrazovka podle rozhodnutí 1 (rozložení A): dítě, které neumí číst, si samo vybere kategorii a dlaždici.

## Chování
- Vlevo svislý pruh kategorií (obrázky), vpravo mřížka šesti velkých dlaždic vybrané kategorie, víc dlaždic = posun
  velkými šipkami, dole velké hraj/pauza a další, v rohu zámek (vstup do rodičovského pohledu dělá detsky-prehravac 007 – rodičovský pohled za PINem).
- Žádný text nutný k ovládání; cíle dotyku aspoň ≈ 120 CSS px (NFR-10); světlý veselý vzhled.
- Ťuknutí na dlaždici předá položku motoru podle zdroje (motory dělají samostatné položky).
- Žádný odkaz ven ze stránky.

## Hotovo, když
- [ ] obrazovka kreslí kategorie a dlaždice z katalogu, výběr kategorie přepne dlaždice (test logiky výběru)
- [ ] dětská část nemá text nutný k ovládání a cíle dotyku mají aspoň 120 CSS px
- [ ] na šířce tabletu i notebooku se rozložení vejde bez posouvání stránky

## Předpoklady
- Zástupné obrázky kategorií (veselé SVG) do doby, než uživatel dodá vlastní.
