# 008 – Uložení katalogu do GitHubu
Stav: k práci (2026-12-23)

## Cíl
Katalog jde upravit z kteréhokoli počítače a tablet si změnu načte sám, bez serveru a zdarma.

## Chování
- Rodičovský pohled zapíše `src/catalog.json` přes rozhraní GitHubu (obsah souboru, commit). Přístupový klíč
  (jemně omezený na tento repozitář, jen obsah) zadá rodič jednou, uloží se jen v `localStorage`.
- Před zápisem se katalog zkontroluje (`validateCatalog`); chybný se neuloží.
- Souběh: změnil-li se soubor mezitím, stránka načte novou verzi a nabídne uložit znovu (nic se nepřepíše potichu).
- Tablet při načtení a jednou za čas (např. po 10 minutách nečinnosti) stáhne katalog bez mezipaměti.

## Hotovo, když
- [ ] sestavení požadavku na zápis a řešení souběhu mají test (bez sítě, podvržená odpověď)
- [ ] klíč není v souboru ani v Gitu (`check.sh` čisté)
- [ ] změna z počítače se na tabletu ukáže po obnovení (ručně)

## Předpoklady
- Návod, jak klíč na GitHubu vytvořit, přibude do `docs/help/user-guide.md`; vytvoření je krok uživatele.
