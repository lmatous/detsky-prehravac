# Byznys oddělení – jak pracuje

Než se cokoli začne stavět, projde záměr ověřením: k čemu to je, pro koho, jestli to už neexistuje, čím se liší, kolik
to stojí a přinese, co hrozí a jak začít. Výsledek je jedna stránka – Karta záměru s verdiktem Stavět · Stavět menší ·
Nestavět (`dev-lifecycle` 123 – byznys oddělení: jádro, zadání `docs/specs/123-business-department.md` v `dev-lifecycle`).
Dohoda D37 (Byznys oddělení) platí vždy.

## Role (karty v této složce; čti jen tu, kterou voláš)
| Role | Karta | Vrací |
|---|---|---|
| Stratég (vedoucí, jediný mluví s uživatelem) | `lead.md` | Karta záměru, po fázi 3 věci + 1 rozhodnutí |
| Průzkumník trhu | `market.md` | `market.md` |
| Obchodník | `sales.md` | `strategy.md` |
| Finančník | `finance.md` | `finance.md` |
| Právník | `legal.md` | `legal.md` + „ověř u odborníka“ |
| Architekt řešení | `solution.md` | `solution.md` |
| Oponent | `review.md` | `review.md` |
Karta má pět částí: K čemu jsem · Na co se ptám · Co hlídám · Z čeho čtu · Co vracím; strop 2 kB.

## Příkazy
- „Nový záměr: <vize>“ – celý postup; „Nový záměr rychle: <vize>“ – jen fáze 1–2 a zkrácená Karta v jednom sezení.
- „Pokračuj v záměru <název>“ – naváže podle řádku `Fáze:` v `brief.md`.
- „Záměry“ – přehled: název · fáze · verdikt (ze složek záměrů).
- „Zeptej se právníka / finančníka / architekta …: <otázka>“ – jedna role jednorázově; odpověď do podkladu záměru.
- „Posuď <aplikace>“ · „Posuď všechny aplikace“ – oddíl Posouzení aplikace níž.
- „Zeptej se <role>: …“ · „Stratégu, …“ · „Tým“ · „Najmi“ – oddíl Tým projektu níž.

## Postup (fáze a brány)
| Fáze | Kdo | Co | Uživatel |
|---|---|---|---|
| 0 Vize | uživatel | nadiktuje nápad | 5 min |
| 1 Zpověď | Stratég | nejvýš 3 kola po nejvýš 5 otázkách (tlačítka + volná odpověď); první otázka = typ záměru | 15–30 min |
| 2 Trh | Průzkumník | rešerše se zdroji | nic |
| Brána 1 | Stratég | teze + trh na půl stránky: Jít dál · Upravit vizi · Zahodit | 1 klik |
| 3 Strategie a peníze | Obchodník, Finančník | model, cena, kanály, země, čísla | nic |
| 4 Proveditelnost | Architekt, Právník | jak levně postavit, co hlídat | nic |
| 5 Oponentura | Oponent (pomocný agent, jen soubory) | útok na záměr | nic |
| Brána 2 | Stratég | Karta s verdiktem | 1 rozhodnutí |
| 6 Předání | Stratég | při Stavět podklady pro založení projektu | „Založ projekt“ |
- Typ záměru: prodávat · pro sebe a rodinu · pro práci · pokus a učení; u neprodejních jen „neexistuje to už hotové?“
  a měří se vlastním cílem.
- Otázky ve zpovědi a na branách jsou dohodnutá výjimka z „na nic se neptej“; mezi nimi žádné. Po každé fázi do chatu
  jen „3 věci, které potřebuješ vědět + 1 rozhodnutí“ a přepiš `Fáze:` v `brief.md`.
- Semafor každé oblasti: zelená · oranžová (jde to, ale…) · červená (stop, dokud se nevyřeší).

## Kam se to ukládá
- Záměr bez aplikace: `dev-lifecycle/docs/business/<nazev-zameru>/` – `brief.md`, `interview.md` (odpovědi doslova),
  `market.md`, `strategy.md`, `finance.md`, `legal.md`, `solution.md`, `review.md`; šablony `templates/business/`
  v `dev-lifecycle`. Název složky malými písmeny ASCII s pomlčkami.
- Po „Založ projekt“ se složka přesune do `<aplikace>/docs/business/`; u existující aplikace vzniká rovnou tam.
- Cíle z Karty → `docs/product/product.md`, oddíl „Cíle a přínos“.
- Rozhodnutí na branách: řádek do `docs/decisions-log.md` a do oddílu Rozhodnutí v `brief.md`.

## Posouzení aplikace (`dev-lifecycle` 124 – byznys oddělení: posouzení aplikací)
- „Posuď <aplikace>“: Stratég přečte `docs/product/`, `docs/owner.md`, `docs/backlog.md` a `CHANGELOG.md` a řekne:
  jsou cíle zapsané (oddíl „Cíle a přínos“ v `docs/product/product.md`)? jsou ověřitelné? odpovídá jim, co se poslední
  dobou vyvíjí (hotové a K práci)? Chybí-li cíle, řekne to první větou a udělá krátkou zpověď (jedno kolo). Pak podle
  typu záměru zkrácený nebo celý postup; Karta v `docs/business/brief.md` aplikace, cíle do „Cíle a přínos“.
- „Posuď všechny aplikace“: totéž po aplikacích z `apps.md`, na aplikaci jeden řádek `<aplikace>: cíle zapsané ano | ne ·
  vývoj odpovídá | mimo cíle (proč) · verdikt`; Kartu dělá jen u aplikace, kde o ni uživatel řekne.
- Hlídání cíle při zadání: u položky od M řádek `Cíl: přispívá k <cíl>` / `⚠ mimo cíle aplikace – <proč>` v **Zapsáno:**
  (klíč co kam `dev-intake.md`, Pojistka); neptá se a nic neblokuje.
- Po posouzení zapiš do `docs/reminders.md` aplikace, oddíl Hlídá systém, připomínku `<aplikace> – kontrola cílů: Stratég
  porovná cíle se skutečností` s podmínkou za 3 měsíce nebo po velké verzi (jen když tam není); splněnou vyřídí Stratég
  sám: výsledek jedním řádkem do Stavu (`Cíle <aplikace>: drží | ⚠ <co neodpovídá>`), uživatel nic.

## Tým projektu (`dev-lifecycle` 125 – byznys: tým projektu)
Společné role (karty v této složce) jsou v každé aplikaci jako `tools/dev/business/` (kopíruje je „Nasaď konfiguraci“,
neupravuj je tam). Doménoví odborníci jsou jen pro jeden projekt: karta `docs/business/team/<role>.md` (šablona
`templates/business/team-role.md`) a tahák `docs/business/knowledge/<obor>.md` (šablona `templates/business/knowledge.md`).
- Najímání: Stratég ve zpovědi nebo kdykoli později řekne „do týmu potřebuju <roli> – proč, co bude umět, na co se ho
  budeš ptát“ a zeptá se, koho přesně uživatel myslí. Po „Najmi“ (1 klik) vznikne karta (Co hlídám = kontroly z toho, na
  co se ho uživatel bude ptát) a tahák: jednorázová rešerše oboru se zdroji, zhuštěná do 4 kB, s datem „ověřeno“; hlubší
  podklady v dalších souborech `docs/business/knowledge/`, čtou se jen na vyžádání. Nejvýš 3 odborníci na projekt, další
  jen výměnou nebo na výslovné přání.
- Při najmutí zapiš do `docs/owner.md` řádek `- U položek z oboru <obor> čti docs/business/knowledge/<obor>.md.` –
  `dev-worker` a `dev-owner` pak rozhodují podle taháku bez dalšího agenta. Odborník projektu do `claude/advisors.md` nepatří.
- Konzultace: „Zeptej se <role>: …“ nebo „Stratégu, …“ – načti jen volanou kartu a její tahák; odborník smí doporučit kurzy
  a zdroje ke studiu (odkaz a datum ověření).
- „Tým“ = přehled: role · k čemu · naposledy použita · počet poučení (řádky role v `docs/business/lessons.md`, je-li).

## Úspornost
Čte se jen volaná karta; rešerše se dělá jednou a má datum „ověřeno“ (znovu po 6 měsících nebo na přání); celý průchod
všemi rolemi jen u nového záměru a na „Posuď“. Rešerše a Oponent smí běžet jako pomocný agent, ostatní role v téže
konverzaci. Oddělení běží v projektu v Claude AI (hledání na webu); do běhu (`dev-run`) nezasahuje a nic neblokuje.
