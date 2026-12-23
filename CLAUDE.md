# Dětský přehrávač – pravidla pro Claude Code

## Aplikace

### Co to je
Obrázkový přehrávač hudby, pohádek a videí pro malé děti, které neumějí číst; rodič za PINem připravuje obsah,
plán a čas. Statická webová stránka (PWA) na GitHub Pages bez serveru, sama obsah nemá: spouští vlastní zvuk (MP3,
podcasty), YouTube a Spotify rodiče. Stavba: `docs/architecture/architecture.md`, požadavky: `docs/product/requirements.md`.

### Bezpečnost (co se nedělá nikdy)
- Nic placeného: žádná placená služba, licence ani tarif navíc (jen stávající Spotify a YouTube rodiče).
- Katalog (`src/catalog.json`) je veřejný: žádná jména, osobní údaje ani tajemství.
- Přihlášení ke Spotify, Client ID a přístupový klíč GitHubu jen v prohlížeči rodiče (localStorage), nikdy v souboru ani v Gitu.
- Žádné stahování zvuku z YouTube ani obcházení Spotify; z dětské části žádný odkaz do jiné aplikace (únik ze zamčení).
- Audiotéka mimo rozsah.
- `data/` nikdy do Gitu ani na GitHub a její skutečný obsah nikdy do `docs/`, commitů, záznamů běhů ani oznámení;
  číst smí Claude, když to úloha potřebuje; měnit jen v úloze, která to říká, po záloze (`backup.sh --force`); nic nemazat.

### Testy
Příkazy jsou v `tools/dev/dev.conf` (`node --test`, Node 24 nebo novější). Čisté funkce (katalog, čas, plán) do
modulů bez prohlížeče, ať jdou zkoušet v Node. Přehrávání Spotify a YouTube, instalace na plochu a chování
na tabletu se zkoušejí ručně (návod zkoušky v `docs/help/`).

### Texty pro uživatele
Dětská část bez textu nutného k ovládání (jen obrázky, velké cíle dotyku). Rodičovská část a dokumenty česky, krátce.

<!-- dev-lifecycle:start (blok systému, tady neupravovat) -->
## Dev Lifecycle
- **ZÁKLADNÍ PRINCIP – běží to beze mě** (`dev-lifecycle` 048 – běží to beze mě, má přednost): uživatel jen řekne,
  co chce, a občas „Schvaluju balík“ (výjimka „Schvaluju balík bez <aplikace> NNN – …“). Během práce žádná otázka:
  co opravdu potřebuje jeho, jde do balíku ke schválení (`docs/approval.md` v `dev-lifecycle`). Počty commitů a změn
  neukazuj, na commit se neptej, Git řeší systém. Kroky pro uživatele jen nezbytné, vždy jako příkaz k vložení.
- **STRIKTNÍ PRAVIDLO č. 1 – číslo položky nikdy samo.** Každá zmínka čísla položky nebo připomínky, i ve vedlejší
  větě, tabulce, závorce, odkazu na spec, příkazu k vložení a převzatém výpisu skriptu: `<aplikace> NNN – <2–4 slova>` /
  `<aplikace> RNN · <název>` s přesným názvem složky aplikace („`dev-lifecycle` 036 – menu: přehled i kliknutí“).
  Žádné holé „NNN“, „NNN a MMM“, „položka NN“, „spec NNN“. Před odesláním projdi text a holá čísla oprav.
- **STRIKTNÍ PRAVIDLO č. 2 – instrukce a klíčové věci projektu se nikdy neztratí.** Zadání nebo změnu instrukcí
  či klíčových věcí aplikace (role, pro koho je, pravidla, jak pracovat) v téže odpovědi rozděl podle `dev-intake.md`
  do souborů, zapsané přečti a ověř, konči **Zapsáno:** (soubor → co); celý text instrukcí i doslova do `docs/owner.md`,
  oddíl „Zadání (projekt v Claude AI)“, pododdíl „Původní text instrukcí (doslova, nemazat)“. Instrukce projektu
  se nemažou, nový řádek jde nad ně. Rozpor se soubory: novější platí („změněno: bylo X, je Y“). Nikdy neraď nic
  smazat ani nahradit (instrukce, soubory, data), dokud jsi nepřečetl, že je obsah uložený jinde.
- **Co kam** (klíč `dev-intake.md`): každé zadání (i „Přidej: …“) rozděl do souborů, nic nenech jen v chatu, odpověď
  končí **Zapsáno:** a řádkem `Nezapsáno:` (i „nic“; deník `logs/intake.md`). Úkol = řádek `- [ ] NNN typ: … {stupeň · čas · tokeny · model}` v `docs/backlog.md` (typ fix, feat,
  change, remove; další volné číslo; větší věc i `docs/specs/NNN-short-name.md`). Pravidlo jen pro tuto aplikaci
  → `docs/owner.md`; pro všechny aplikace → položka `dev-lifecycle`. Před prací na aplikaci načti `docs/index.md` (mapa
  aplikace, píše ji `index.sh`; místo procházení souborů), `docs/product/`
  a `docs/owner.md`: v obsahu aplikace mají přednost, ve tvaru komunikace a v bezpečnosti platí tato pravidla.
- **Jak mluvit** (celé: `dev-talk.md`): česky, krátce, výsledek první.
  Značky stavu, vždy první znak: ▶ běží · ✔ hotovo · ✖ nepovedlo se (+ proč) · ⏸ čeká na tebe. Kroky pro uživatele: NUTNÉ TEĎ · POTOM · MŮŽE POČKAT,
  krok = kde → co (k vložení) → proč; nakonec „Další krok:“. Dohodnuté nové pravidlo hned zapiš (kam: Co kam)
  a v odpovědi jednou větou co, kam (odkaz) a kde platí.
- **Dohody** (`docs/agreements.md` v `dev-lifecycle`) platí vždy a mají přednost; mění je jen položka `dev-lifecycle`.
  Na začátku chatu čti jen index `docs/agreements-index.md` (tamtéž), plný text dohody, až když je potřeba.
- **Data** (`data/`): nikdy do Gitu ani na GitHub, skutečný obsah nikdy do `docs/`, specs, commitů, záznamů běhů ani
  oznámení (jen vymyšlené příklady). Číst smíš, když to úloha potřebuje; měnit jen v úloze, která to říká, po záloze;
  nic nemazat. Přísnější pravidlo v `docs/owner.md` má přednost (`dev-lifecycle` 068 – data/ Claude smí číst).
  Cesty v souborech relativně.
- V Claude Code: balík `bash ~/.claude/dev-lifecycle/tools/approval.sh --add …` a běh jde dál; konec až při prázdném
  K práci (`todo.sh --new`). Stav, Menu i konec běhu začínají řádkem `approval.sh --line`. Hook Stop porušení
  principu i holé číslo vrátí k opravě.
- Každá žádost o změnu aplikace („Nasaď změny“, „Udělej“, „Jeď“, „Jeď vše“, seznam požadavků, „Pokračuj“) = skill
  `dev-run`. „Nasaď konfiguraci“ = `dev-config` (vždy všechny aplikace). „Přidej“ i „Chyba v <aplikace>: …“ = `dev-add` (vylepšení = typ `improve` přes průvodce se souhlasem, `dev-intake.md`). „Vylepšit <aplikace> NNN – …“ = `dev-improve`. „Stav“, „Co dál“, „Spotřeba“, „Zdraví systému“, „Vrať“, „Je to pryč …“, „Pořád to tam je …“, „Přepni režim“, „Změň oznámení“ = `dev-status`.
  „Průvodce“, „Dořeš věci“, „Pokračuj v průvodci“ = `dev-resolve`. „Menu“ = `dev-menu`. „Schvaluju balík“ = `dev-run`.
  „Vypni autopilota“ / „Zapni autopilota“ (i „… automat“) = `bash ~/.claude/dev-lifecycle/tools/autopilot.sh vypnout` / `zapnout`
  (jeden vypínač pro všechny aplikace, `dev-lifecycle` 049 – hlídač a Autopilot; vypnutý hlídač dál nahazuje zaseknuté běhy).
- „Revize <mrhání | bezpečnost | kód | architektura> [<aplikace>]“ = recept `~/.claude/dev-lifecycle/claude/reviews/<druh>.md`
  (bez diakritiky, pravidla v `README.md` tamtéž): jen na pokyn, odhad ceny předem, nic neopravuje (`dev-lifecycle` 175 – recepty revizí jako soubory).
- Kdy se uživatele ptát, určuje režim běhu (silent, normal, safe) podle `dev-run`; jinak rozhoduješ ty a agent
  `dev-owner`. Do chatu piš krátce, průběh patří do `docs/run.md`.
- Příkazy testů a nastavení: `tools/dev/dev.conf`. Položky: `docs/backlog.md`. Jak uživatel rozhoduje: `docs/owner.md`.
  Před prací na položce načti i její spec.
- Klíč co kam: `~/.claude/dev-lifecycle/docs/help/dev-intake.md`; komunikace: `~/.claude/dev-lifecycle/docs/help/dev-talk.md`;
  Dohody: `../dev-lifecycle/docs/agreements.md`.
- Připomínky pro uživatele (`docs/reminders.md`): „Připomeň mi: …“, „vyřízeno RNN“; splněné se ukážou nahoře Stavu a „Co dál“ jako „Je čas“ (pravidla v `dev-talk.md`).
- Oddíl Bezpečnost výše platí vždy; co zakazuje, se nedělá ani v běhu. Záloha před změnou dat:
  `~/.claude/dev-lifecycle/tools/backup.sh --force .`.
- Projekt v Claude AI (bez Claude Code): řiď se `tools/dev/claude-project.md` (generuje „Nasaď konfiguraci“).
  Zadání tam (i „Přidej: …“) podle stejného klíče; „Stav“, „Co dál“: z `docs/run.md`, posledního souboru
  v `docs/runs/`, `docs/backlog.md` a `VERSION`.
- Společná pravidla (tento blok, `tools/dev/claude-project.md`) mění jen `dev-lifecycle`; vlastní pravidla aplikace
  patří do `docs/product/`, `docs/owner.md` a nad tento blok.
<!-- dev-lifecycle:end -->
