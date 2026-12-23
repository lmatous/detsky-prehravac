# detsky-prehravac – index

<!-- Píše tools/index.sh (`dev-lifecycle` 172 – společný index aplikace), obnovuje ho vydání; ručně neupravuj. -->
Mapa aplikace pro Clauda i pro tebe: čti ji místo procházení souborů. Verze 0.4.0.

## Co to je
Druh: aplikace Zdroj: `../dev-lifecycle/docs/reviews/2026-12-23-detsky-prehravac.md` (návrh z chatu 2026-12-23, platná verze nahoře).

## Kde co je
- Zadání a položky: `docs/backlog.md`, `docs/specs/`
- Co aplikace je a umí: `docs/product/product.md`, `docs/product/requirements.md`
- Pravidla: `CLAUDE.md`, `docs/owner.md`
- Rozbory a zprávy: `docs/reviews/`
- Stavba a rozhodnutí: `docs/architecture/architecture.md`, `docs/decisions-log.md`
- Běhy: `docs/run.md`, `docs/runs/`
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
- `.github/` – nastavení GitHubu · souborů: 1
  - podsložky: `workflows/`
- `docs/` – dokumenty: zadání, produkt, pravidla, běhy, rozbory · souborů: 16
  - podsložky: `architecture/`, `help/`, `product/`, `reviews/`, `runs/`, `specs/`
- `src/` – zdrojový kód · souborů: 18
  - podsložky: `css/`, `icons/`, `js/`
  - `catalog.json`
  - `index.html` – Dětský přehrávač
  - `manifest.webmanifest`
  - `sw.js` – Service worker: instalace na plochu a otevření stránky i bez internetu.
- `tests/` – testy · souborů: 8
  - podsložky: `data/`
  - `catalog.test.js` – Zkoušky katalogu: node --test (bez knihoven). Data jsou vymyšlená.
  - `kids.test.js` – Zkoušky dětské obrazovky: logika výběru a stránek (node --test) a kontrola stránky bez textu a s velkými cíli.
  - `pkce.test.js` – Zkoušky pomocných funkcí přihlášení PKCE: node --test (bez knihoven). Data jsou vymyšlená.
  - `player.test.js` – Zkoušky přehrávání na dětské obrazovce (player.js): obrazovka, ťuknutí, proužek a popis pro systém.
  - `playing.test.js` – Zkoušky textu „co hraje“: node --test (bez knihoven). Data jsou vymyšlená.
  - `pwa.test.js` – Zkoušky instalace na plochu: manifest, ikony a soubory service workeru existují. node --test, bez knihoven.
  - `trial.test.js` – Zkoušky katalogu zkoušky a uložení výsledků: node --test (bez knihoven). Data jsou vymyšlená.
- `tools/` – skripty · souborů: 15
  - podsložky: `dev/`
