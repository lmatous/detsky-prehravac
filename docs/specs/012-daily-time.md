# 012 – Celkový čas a Konec
Stav: hotovo (2026-12-23)

## Cíl
Čas na den hlídá přehrávač sám (rozhodnutí 4); stránka neumí vypnout tablet, zastaví hraní a zamkne sebe.

## Chování
- Rodič nastaví celkový čas na den; počítá se jen čas přehrávání. Zbývající čas ukazují puntíky (bez čísel).
- Minutu před koncem přesýpací hodiny „Ještě chvilka“ (obrázek), pak ztišení, zastavení a obrazovka Konec;
  odemkne ji jen PIN rodiče (rodič může přidat čas).
- Odpočet se ukládá do `localStorage` a přežije obnovení stránky i restart; nový den začne nový odpočet.
- Logika v čistém modulu (např. `src/js/timer.js`), obrazovky jen kreslí.

## Hotovo, když
- [x] odpočet, upozornění minutu předem, konec a nový den mají test (podvržené hodiny)
- [x] obnovení stránky odpočet nevynuluje (test nad podvrženým úložištěm)
- [x] obrazovka Konec nejde zavřít bez PINu (ručně; ověřeno v Chrome bez okna: dlaždice pod Konec nejdou, zavře ho až zámek, PIN a přidaný čas)

## Předpoklady
- Zarážky položek a plán dne (detsky-prehravac 010 – zarážka položky, detsky-prehravac 011 – plán dne) běží uvnitř celkového času.
