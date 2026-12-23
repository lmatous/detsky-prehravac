# detsky-prehravac – index

<!-- Píše tools/index.sh (`dev-lifecycle` 172 – společný index aplikace), obnovuje ho vydání; ručně neupravuj. -->
Mapa aplikace pro Clauda i pro tebe: čti ji místo procházení souborů. Verze 0.1.0.

## Co to je
Druh: aplikace Zdroj: `../dev-lifecycle/docs/reviews/2026-12-23-detsky-prehravac.md` (návrh z chatu 2026-12-23, platná verze nahoře).

## Kde co je
- Zadání a položky: `docs/backlog.md`, `docs/specs/`
- Co aplikace je a umí: `docs/product/product.md`, `docs/product/requirements.md`
- Pravidla: `CLAUDE.md`, `docs/owner.md`
- Stavba a rozhodnutí: `docs/architecture/architecture.md`
- Nápověda: `README.md`, `docs/help/`
- Testy a nastavení: `tools/dev/dev.conf`, `tests/`
- Verze a změny: `VERSION`, `CHANGELOG.md`

## Mapa složek a hlavních souborů
- `.gitattributes`
- `.gitignore`
- `CHANGELOG.md` – Changelog
- `CLAUDE.md` – Dětský přehrávač – pravidla pro Claude Code
- `README.md` – Dětský přehrávač
- `VERSION`
- `package.json`
- `.githooks/` – souborů: 1
  - `pre-push`
- `docs/` – dokumenty: zadání, produkt, pravidla, běhy, rozbory · souborů: 12
  - podsložky: `architecture/`, `help/`, `product/`, `specs/`
- `src/` – zdrojový kód · souborů: 7
  - podsložky: `css/`, `js/`
  - `catalog.json`
  - `index.html` – Dětský přehrávač
  - `manifest.webmanifest`
  - `sw.js` – Service worker: zatím jen umožní instalaci na plochu; ukládání do mezipaměti přidá položka backlogu.
- `tests/` – testy · souborů: 1
  - `catalog.test.js` – Zkoušky katalogu: node --test (bez knihoven). Data jsou vymyšlená.
- `tools/` – skripty · souborů: 2
  - podsložky: `dev/`
