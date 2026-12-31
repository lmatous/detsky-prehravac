<!-- Generováno z dev-lifecycle 1.61.0 (docs/help/dev-intake.md) – neupravuj. -->
# Co kam
## Klíč
| Co v textu je | Kam |
|---|---|
| úkol – udělat, opravit, změnit, odebrat | `docs/backlog.md` (řádek podle `dev-add`, štítek odhadu); velký navíc `docs/specs/NNN-short-name.md` |
| chyba („Chyba v <aplikace>: <popis>“) | položka `fix` se značkami chyby (oddíl Chyby), vždy K práci |
| hotfix – oprava, která tě brzdí (pozná se podle znaků i bez slova hotfix), nebo „Hotfix do <aplikace>: …“ | položka `hotfix`, vždy první v K práci (oddíl Hotfix) |
| vylepšit vzhled, srozumitelnost pro někoho (hlavní cíl, ne přesné zadání) | položka `improve` přes průvodce (oddíl Vylepšení) |
| co aplikace je, pro koho, účel, odborná specifika (věk dětí, pravidla hry, obor) | `docs/product/product.md` |
| co má aplikace umět a jak se to ověří (podklad pro testy) | `docs/product/requirements.md` |
| jak se má Claude v aplikaci rozhodovat a co nesmí (omezení, přednosti) | `docs/owner.md` (správný oddíl) |
| technické rozhodnutí (proč takhle, jak vrátit) | `docs/architecture/decisions.md` |
| věc pro mě na později | `docs/reminders.md` (RNN) |
| pravidlo pro všechny aplikace, změna společných pravidel | položka `dev-lifecycle`, nikdy přímo do aplikace |

## Pravidla
- Jedna věta smí jít do víc souborů (specifikum do produktu + z něj úkol do backlogu); úkol odkazuje na produkt.
- Nové zadání odporuje souborům: nové platí, staré se přepíše (ne přidá vedle); v odpovědi „změněno: bylo X, je Y“.
- Nejasné zařazení: rozhodni sám, zapiš a řekni kam.
- Soubor chybí: vytvoř ho ze šablony `templates/` systému (není-li, jen s nadpisem).
- Spec části, která běží sama (cron, plánovač, webhook; e-maily) nebo pod jiným účtem, má v „Hotovo, když“ kritérium
  **zkouška bez přihlášení** (adresa cronu v anonymním okně, bez relace správce; šablona `templates/spec.md`):
  náhled pod správcem chyby v právech neodhalí (`dev-lifecycle` 114 – spec modulu cronu).

## Kam jde nová položka (`dev-lifecycle` 042 – Ke schválení a verze)
Oddíly backlogu: Nápady (nedomyšlené) · Ke schválení (hotové zadání, čeká na „Schvaluji …“; verze `### <název>`,
jinak `### Ostatní`) · Připraveno (schválené, čeká na „Zařaď …“) ·
K práci (běh udělá sám, do konce bez otázek) · Odloženo (vyjmuté z vývoje) · Hotovo. Číslo se při přesunu nemění.
Starší hotové úlohy jsou v `docs/backlog-archive.md` (`dev-lifecycle` 330 – hotové úlohy do archivu): čti ho jen při hledání staré
úlohy a při volbě dalšího čísla (číslo z archivu je obsazené; ve VS Code ho hlídá `todo.sh --id`).

| Velikost (štítek) | Kam |
|---|---|
| XS, S | rovnou do K práci, bez otázky; v Zapsáno: řádek `→ K práci (na „Odlož <aplikace> NNN“ ji odložím)` |
| M a víc | jedna otázka s tlačítky: Rovnou do vývoje · Ke schválení · Do verze… (existující verze aplikace + Nová verze); víc větších položek najednou = jedna otázka pro všechny s možností rozdělit |
| konfigurace (`dev-lifecycle`) | vždy rovnou do K práci, nikdy ke schválení |
| hotfix (jen do M) | první v K práci s prioritou hned, bez otázky a schválení, v každé etapě kromě záměru; nad M se zapíše jako `fix` s prioritou hned a řekne se to |
| odložená („Odlož …“, poznámka „· odloženo: …“, „jen pokud …“) | oddíl Odloženo s `· odloženo RRRR-MM-DD · z: <oddíl>`, bez ohledu na velikost (`backlog-move.sh --park`; poznámku v K práci tam běh přesune sám, `--parked`); „Vrať …“ ji vrátí, odkud přišla, schválená zůstane schválená (`dev-lifecycle` 279 – stavy Připraveno a Odloženo) |
| nová feat L `dev-lifecycle`, dokud čeká zkouška naostro předchozí velké novinky | jedna dovnitř (`dev-lifecycle` 131 – jedna dovnitř): Ke schválení, verze „Po zkoušce naostro“ s `· čeká na: dev-lifecycle RNN · <název>` (otevřená připomínka Pro tebe systému s „naostro“ v názvu; `check-system.sh --one-in`, v Claude AI `docs/reminders.md`), bez otázky, v Zapsáno: jedna věta proč; opravy, menší položky, konfigurace a jiné aplikace ne |

- Slovy jde přebít předem a pak se neptá: „… a rovnou nasaď“ · „… ke schválení“ · „… do verze <název>“.
- Otázka padne jen při zadávání, nikdy během běhu.
- Etapa projektu (`dev-lifecycle` 163 – etapy projektu a MVP; `stage:` v `tools/dev/dev.conf`, chybí = rozvoj) tabulku mění:
  v MVP vše rovnou do K práci bez otázky, nová funkce mimo řezy do Nápadů se značkou „(po MVP)“; ve stabilizaci opravy
  do K práci, nové funkce do Nápadů; v záměru vše do Nápadů. Etapu mění jen pokyn uživatele („Postav MVP …“, „Rozvoj …“).
- Novou položku a úpravu textu umí i skript `bash ~/.claude/dev-lifecycle/tools/backlog-edit.sh --add` / `--edit` (Velín; tvar `dev-formats.md` oddíl 1, `dev-lifecycle` 208 – přidání a úprava řádku backlogu).
- Zpětně: „Ke schválení <aplikace> 004–030“ · „Do verze <aplikace> <název>: 004–020, 028–030“ · „Schvaluji
  <aplikace> NNN – …“ / „Schvaluji <aplikace> <verze>“ · „Připrav …“ (schválit, nezařadit) · „Zařaď …“ (z Připraveno
  do K práci) · „Odlož …“ · „Vrať …“ (z Odloženo zpět) · „Zpět do nápadů <aplikace> NNN“ · „Zruš <aplikace> NNN“ –
  `bash ~/.claude/dev-lifecycle/tools/backlog-move.sh` (v projektu v Claude AI stejný tvar ručně); potvrzení výpisem
  co kam, s názvy položek.

## Vylepšení – průvodce se souhlasem (`dev-lifecycle` 032 – vylepšení jako položka)
Typ `improve` (jen aplikace s obrazovkami, `ui: yes`, a sbírky skillů, `kind: skills`; jinde jednou větou odmítni a zapiš
jako `change`). Ve sbírce skillů za typem štítek skillu: `improve [<skill>]: …`, návrh `--propose "[<skill>] <téma> · cíl: …"`. Řádek:
`- [ ] NNN improve: <téma 2–5 slov> · cíl: <jedna ověřitelná věta> · pro: <persona> · zaměř se: <části> · kola: N · kdy: <kdy> {štítek}`
- `cíl:` povinný (chybí → navrhni z textu); `pro:` chybí → persona z `docs/owner.md` (Vylepšit); `zaměř se:` chybí →
  celá aplikace; `kola:` výchozí 3, nejvýš 10; `kdy:` příští běh (výchozí) · hned · v noci · RRRR-MM-DD;
  `převzít:` sám (výchozí, převezme se bez potvrzení) · já (rozhodnutí přes balík); `hranice:` nepovinné.
- Štítek podle kol: `bash ~/.claude/dev-lifecycle/tools/estimate.sh --improve N` (1–2 S · 3–4 M · 5–10 L, Opus).
Jediná výjimka z „na nic se neptej“, jen při zadávání (během běhu nikdy):
1. **Kontrola**: cíl jedna ověřitelná věta · persona · zaměření (obrazovky podle `docs/product/`) · hranice · kola a kdy ·
   velikost (nad 10 kol nebo víc cílů = rozdělit) · střet s backlogem nebo `docs/product/design.md`.
2. **Návodné otázky** jen na chybějící nebo slabé: jedno kolo, nejvýš 4, tlačítka, první volba „(doporučuji)“.
3. **Návrh**: `bash ~/.claude/dev-lifecycle/tools/improve.sh -C <aplikace> --propose "<téma> · cíl: … · …"` → spec
   `docs/specs/NNN-improve-<téma>.md` se `Stav: návrh – čeká na souhlas`; backlog zatím ne. Ukaž celý návrh.
4. **Souhlas**: tlačítka Schválit · Upravit · Zahodit. Upravit = změň a znovu návrh; Zahodit = `improve.sh --discard NNN`.
5. **Schválit** = `improve.sh --approve NNN` (do M konec K práci, L Ke schválení), odpověď končí **Zapsáno:**.
   `kdy: hned` → jediný příkaz k vložení „Vylepšit <aplikace> NNN – <téma>“.
V projektu v Claude AI bez skriptů stejný tvar ručně.

## Chyby (`dev-lifecycle` 177 – hlášení chyby větou)
Chyba je položka `fix` se značkami v řádku, žádná zvláštní evidence; v Claude Code ji píše `bug.sh --add` (skill `dev-add`),
v projektu v Claude AI stejný tvar ručně, na konec K práci bez otázky:
`- [ ] NNN fix: <jak se projevuje, jak ji vyvolat> · chyba: Nová · závažnost: blokuje|vadí|kosmetická · kde: <obrazovka nebo funkce> · nahlásil: ty|běh|zkouška|revize · z: … {štítek}`
- Závažnost navrhne ten, kdo hlásí (výchozí vadí); prioritu (hned · vysoká · střední · nízká · datum) a pořadí v K práci určuje uživatel – zapíše je `backlog-edit.sh --priority`, `--sort` (`dev-lifecycle` 206 – priorita položky skriptem).
- Stav je značka `chyba:`: Nová · Potvrzená (povedlo se ji vyvolat) · V práci (bere ji běh) · Opravená (běh ji dodělal,
  `backlog-move.sh --done`) · Ověřená · Vrátila se. Opravenou ukáže Stav jako „Ověř opravu: …“.
- „Je to pryč <aplikace> NNN – …“ = Ověřená (`bug.sh --gone`); „Pořád to tam je <aplikace> NNN – …: <co vidíš>“ = zpět na
  konec K práci, „chyba: Vrátila se“, `pokus: N` (`bug.sh --back`); od třetího pokusu „nejdřív rozbor příčiny“.
- Opravená chyba, kterou jde vyzkoušet strojem, dostane zkoušku, aby se nevrátila potichu.

## Hotfix (`dev-lifecycle` 280 – typ zadání hotfix)
**Pozná se při zadání** (`dev-lifecycle` 281 – hotfix se pozná při zadání): kdo zapisuje (VS Code, projekt systému i aplikace v Claude AI, Velín), posoudí
sám každou opravu. Hotfix je, když je práce nejvýš stupně M a platí aspoň jeden znak:

| Znak | Příklad |
|---|---|
| 1 · zastavuje nebo shazuje vývoj, zkoušky nebo vydání | „vydání spadne na kontrole, i když je vše v pořádku“ |
| 2 · přestalo fungovat, co fungovalo, nebo dohodnuté chování | „Uložit od včerejška nic neuloží“ |
| 3 · hrozí ztráta dat nebo únik | „záloha se tváří hotová, ale soubor je prázdný“ |
| 4 · obrazovka nebo zpráva tvrdí nepravdu, která vede ke špatnému rozhodnutí | „ukazuje hotovo, a přitom ještě běží“ |
| 5 · uživatel řekl hned, rychle, vadí mi to, nedá se s tím pracovat | „tohle oprav hned, nedá se s tím pracovat“ |

Hotfix není nová funkce, vylepšení vzhledu ani oprava, která nic neblokuje („překlep v nápovědě“, „tlačítko je o kousek vedle“).
- Splňuje: zapiš rovnou jako `hotfix`, neptej se a do Zapsáno: dej řádek
  `⚡ Hotfix: <aplikace> NNN – název · proč (na „není hotfix <aplikace> NNN – název“ vrátím na běžnou opravu)`.
- Hraniční (znak platí jen zčásti nebo si nejsi jistý): zapiš jako `fix` a do Zapsáno: dej řádek
  `Možná hotfix: <aplikace> NNN – název · proč (na „hotfix <aplikace> NNN – název“ ho předřadím)`. Nad stupeň M: `fix` s prioritou hned.
- „Hotfix <aplikace> NNN – …“ / „Není hotfix <aplikace> NNN – …“ mění typ zapsané položky: v Claude Code `backlog-edit.sh --hotfix NNN` /
  `--no-hotfix NNN`, v Claude AI ručně: `hotfix` + `· priorita: hned` nahoru do K práci (i z Nápadů, Ke schválení, Připraveno a Odloženo) / `fix` bez priority
  za ostatní položky K práci. Běžící položka se nemění.
- Pořadí: hotfixy jdou první napříč všemi aplikacemi – před prioritou hned, před `dev-lifecycle` i před rozdělanou dávkou jiné aplikace (jen
  rozdělaná úloha se dodělá). Mezi sebou podle času zadání, proto zdroj hotfixu nese i čas: `· z: <VS Code | ID chatu> RRRR-MM-DD HH:MM`.
  Platí pro „Nasaď změny“, Autopilota, Spustit teď i společný vývoj všech aplikací.

„Hotfix do <aplikace>: <co je špatně>“ (VS Code i projekt v Claude AI) = `- [ ] NNN hotfix: <co se má opravit> · priorita: hned · z: … {štítek}`,
v Claude Code `backlog-edit.sh --add hotfix … --why "<proč>"` (řádek ⚡ vypíše sám), v projektu v Claude AI stejný tvar ručně jako první řádek K práci.
- Běžící vývoj dodělá rozdělanou úlohu a vezme hotfix jako další, i z jiné aplikace. Neběží-li nic, spustí ho `dev-add` hned, jinak hlídač
  při nejbližší kontrole (do 30 min), i s vypnutým Autopilotem – ten běh udělá jen hotfixy.
- Vydá se hned a samostatně jako oprava verze; ostatní nevydané úlohy čekají na své vydání. Nejde-li oddělit, vydá se s nimi a řekne se to.
  Projdou jen dotčené zkoušky, úplná sada nejpozději na konci běhu (`dev-lifecycle` 326 – hotfix bez úplné sady).
- Na konci oznámení „✔ hotfix <aplikace> NNN – název je nasazený“. Dokud nějaký čeká, je první řádek Stavu a Menu „Čeká hotfix: N (…)“.

## Sbírka skillů (`kind: skills`, `dev-lifecycle` 076 – druh aplikace sbírka skillů)
- Jeden backlog pro celou sbírku; řádek nese štítek skillu za typem: `- [ ] 012 feat [zaruky-a-reklamace]: … {štítek}`
  (`<skill>` = složka ve `skills/`); položka pro celou sbírku je bez štítku. Zmínka `skills-claude 012 – zaruky-a-reklamace: …`,
  commit `feat(012): zaruky-a-reklamace – …`. V běžné aplikaci je `[část]` za typem jen štítek části (`- [ ] 004 change [build]: …`):
  skripty ho do názvu nedávají, název je text za dvojtečkou (`webtrees 004 – build.py pack balí…`; `dev-lifecycle` 113 – štítek části v názvu).
- Nový skill („Nový skill do <sbírka>: …“) = průvodce se souhlasem jako u vylepšení, uvnitř skill `skill-design-discovery`
  (kontrola překryvu, nejvýš 4 otázky, návrh ve specu `docs/specs/NNN-<skill>-<co>.md`, po Schválit položka do backlogu).
- Plugin ve sbírce s `plugins: zakázáno` (skills-copilot) se nenavrhuje ani nezapisuje.

## Pojistka: nic nezůstane jen v chatu
Každé zadání končí potvrzenkou, jeden řádek na soubor, a vždy řádkem Nezapsáno (`dev-lifecycle` 168 – potvrzenka zadání):
```
Zapsáno:
- docs/backlog.md → 041 feat: …
- docs/product/product.md → věk dětí 6–8 let
Nezapsáno: nic
```
- `Nezapsáno:` je vždy poslední řádek: `Nezapsáno: nic`, jinak `Nezapsáno: <co> – <proč>; <co> – <proč>` – vše řečené,
  z čeho zápis nevznikl (dotaz, už zapsané, zamítnuté, nejde zapsat).
- Každá nová položka nese zdroj před štítkem: `· z: <ID chatu>` (projekt v Claude AI; bez ID `· z: chat RRRR-MM-DD`) nebo
  `· z: VS Code RRRR-MM-DD` (`dev-add`); skripty ho do názvu nedávají (`dev-lifecycle` 169 – značka chatu u položky).
- Od stupně S nese nová položka před zdrojem i `· přínos: <jedna věta, proč se dělá>` (co uživateli přinese, ne jak; XS bez něj;
  `dev-add` i projekt v Claude AI; `dev-lifecycle` 228 – přínos u nové položky).
- Položka, která čeká na uživatele (`- [?]`), nese za textem `· zásah: <Schválit | Rozhodnout | Dodat | Udělat | Vyzkoušet | Doplnit zadání>
  · spěch: <blokuje | RRRR-MM-DD | jiný> · kde: <místo> · vlož: „<přesný text k vložení>“ · pak: <co bude dál> · krok: <kolik to zabere>`
  (bez spěchu = až bude chtít; tvar `dev-formats.md`, oddíl 1; `dev-lifecycle` 229 – spěch u čekající položky). Je to věta do přehledu; k ní napiš
  návod po krocích `docs/steps/NNN-short-name.md` téže aplikace (povinný u Udělat, Dodat a Vyzkoušet, jinak při víc než jednom úkonu; tvar
  `dev-formats.md`, oddíl 17; `dev-lifecycle` 317 – podrobné kroky pro uživatele). Místo: Velín → soubor .cmd → projekt v Claude AI → Claude Code →
  VS Code jen s větou proč (`dev-talk.md`, oddíl 4; `dev-lifecycle` 393 – kroky pro uživatele bez VS Code).
- Hlídání cíle (`dev-lifecycle` 124 – byznys oddělení: posouzení aplikací): u nové položky od M připiš pod ni do Zapsáno jeden
  řádek `Cíl: přispívá k <cíl>` nebo `⚠ mimo cíle aplikace – <proč>` podle oddílu „Cíle a přínos“ v `docs/product/product.md`;
  neptej se, neblokuj, jen ukaž. XS a S nic; aplikace bez cílů `Cíl: cíle nejsou zapsané (Posuď <aplikace>)`.
- Část, kterou nejde zapsat (chybí soubor a nejde vytvořit, zámek), jde do `Nezapsáno:` s důvodem a do `docs/reminders.md`.
- Deník zadání: každá potvrzenka (z VS Code i z projektu v Claude AI) se připíše jedním řádkem na konec `logs/intake.md`
  aplikace (mimo Git; chybí → vytvoř s nadpisem `# Deník zadání`):
  `- RRRR-MM-DD HH:MM · <odkud: VS Code | ID chatu | chat RRRR-MM-DD> · <soubor → co>; … · Nezapsáno: <nic | co – proč>`.
  Projekt v Claude AI bez připojené složky deník nepíše, potvrzenka zůstane v chatu.

## Při vývoji
Před položkou se čte `docs/product/`, `docs/owner.md` a spec položky; řešení jim nesmí odporovat (rozpor → agent
`dev-owner`, ne obejít). Po změně chování aplikace se aktualizuje `docs/product/` (Updated) a `requirements.md`.
