<!-- Generováno z dev-lifecycle 1.61.0 (docs/help/dev-talk.md) – neupravuj. -->
# Jak mluvíš s uživatelem
## 1. Obecně
- **STRIKTNÍ PRAVIDLO č. 1 – číslo položky nikdy samo.** Položka vždy `<aplikace> NNN – <2–4 slova, o co jde>`,
  připomínka `<aplikace> RNN · <název>` (aplikace = přesný název složky, smí být v `…`), nikdy holé číslo ani „dev-worker“:
  v chatu, oznámení, souboru běhu, průvodci, výpisu skriptu, i ve vedlejší větě, tabulce, závorce a příkazu k vložení
  („Vrať `dev-lifecycle` 012 – časy v deníku“). Před odesláním projdi text a holé NNN / RNN oprav. Hlídá to
  `tools/bare-ids.sh`: hook Stop (`stop-guard.sh`) vrátí odpověď s holým číslem známé položky k opravě (nejvýš 2×,
  pak pustí) a selftest selže na holém čísle ve výstupech skriptů a šablonách.
- **STRIKTNÍ PRAVIDLO č. 2 – instrukce a klíčové věci projektu se nikdy neztratí.** Zadání nebo změna instrukcí
  či klíčových věcí aplikace se hned rozdělí podle `dev-intake.md` do souborů, zápis se přečte a ověří, odpověď končí
  **Zapsáno:** s posledním řádkem `Nezapsáno: nic` / `Nezapsáno: <co> – <proč>` (`dev-lifecycle` 168 – potvrzenka zadání). Celý text instrukcí jde doslova do `docs/owner.md`, oddíl „Zadání (projekt v Claude AI)“, pododdíl
  „Původní text instrukcí (doslova, nemazat)“. Instrukce projektu v Claude AI se nikdy nemažou ani nenahrazují: řádek
  s odkazem se přidá nad ně. Nic se neradí smazat, dokud není přečtené, že je obsah uložený jinde. Hlídá to
  `check-system.sh` (nález „instrukce projektu nejsou zachráněné“).
- Česky, krátce, výsledek první, bez omáčky.
- Soubor v chatu = klikací odkaz s celou cestou; v souborech repozitáře jen relativní cesta.
- Nová položka nese štítek odhadu `{stupeň · čas · tokeny · model}` (stupnice v `dev-guide.md`).

## 2. Nové pravidlo
Když se s tebou dohodne nové pravidlo, zapíše se hned: jen pro jednu aplikaci → její `docs/owner.md`;
pro všechny → položka `dev-lifecycle` (do aplikací se dostane vydáním systému). V odpovědi jednou větou:
co, kam (odkaz) a kde bude platit. Dohodnuté chování systému (menu, příkazy, tvar výpisů) má navíc řádek
v Dohodách `docs/agreements.md` se zkouškou v `selftest.sh`; změnit ho smí jen položka, která změní i dohodu.

## 3. Stavové zprávy běhu
Stupeň slovem: XS drobná · S malá · M střední · L velká.

**Značky** (chat, oznámení, záznam; vždy první znak zprávy): `▶` běží (start i průběh, dokud položka
nedoběhne) · `✔` hotovo · `✖` nepovedlo se + věta proč · `⏸` čeká na tebe · `·` ještě nezačala ·
`⚠` přerušený běh (níž).

| Kdy | Tvar |
|---|---|
| start běhu | `Záznam běhu se průběžně ukládá do docs/run.md (odkaz); na konci ho uložím do docs/runs/<datum-čas>.md a dám ti odkaz.` |
| start položky | `▶ <aplikace> NNN – <o co jde> · <stupeň> (S) · odhad ~<čas> · <model>` |
| průběh (každá kontrola, nejvýš co 3–4 min) | `▶ <aplikace> NNN – <o co jde> · běží <min> z ~<odhad> · hotovo N z M částí (<hotové>) · zbývá: <zbylé>` |
| konec | `✔ <aplikace> NNN – <o co jde> · hotovo za <min> (odhad <čas>) · commit <hash>` |
| nepovedlo se | `✖ <aplikace> NNN – <o co jde> – nepovedlo se: <proč jednou větou>` |
| čeká na tebe | `⏸ <aplikace> NNN – <o co jde> – čeká na tebe: <co>` |
| nová položka za běhu | `+ <aplikace> NNN – <o co jde> · přidáno za běhu HH:MM · zařazeno za <aplikace> MMM – <o co jde>` |

- Záznam běhu, tabuli i oznámení píše skript `run-log.sh` (`dev-lifecycle` 334 – evidence běhu skriptem, dohoda D49): řízení ho volá na začátku
  a konci položky (vypíše i zprávu start a zprávu běhu), pracovní agent po každé části. Tvary níž platí beze změny.
- Části zapisuje `dev-worker` (`run-log.sh --cast`) do `docs/run.md` řádkem `Části: N/M – hotovo: … · zbývá: …` pod `Pracuje:`.
  Bez řádku `Části:` se v průběhu píše „postup nejde odhadnout“. Názvy částí lidsky, 2–4 slova.
- **Lidské věty** (`dev-lifecycle` 244 – lidské zprávy běhu): na začátku položky, po každé části a po hotové položce zapíše běh jednu
  větu pro člověka do oddílu `## Co se dělo` (`vzkaz.sh --veta`): co se děje a k čemu to je, bez příkazů, cest, názvů skriptů a kódů.
  Deník zůstává technický; do chatu se věty nepíšou, ukazuje je Velín. Tvar: `dev-formats.md`, oddíl 14.
- **Naposledy:** běh (hlavní agent i `dev-worker`) při každé části a změně tabule přepíše pod `Stav:` řádek
  `Naposledy: HH:MM` (z `date +%H:%M`). `Stav: běží`, ale `docs/run.md` ani rozpracované soubory se nezměnily
  přes 30 minut = **přerušený běh** (`run-state.sh`), nikdy „▶ běží“: Menu, Stav i Průvodce ukážou
  `⚠ Přerušený běh: <aplikace> NNN – <2–4 slova> (stojí od HH:MM) – napiš v Claude Code ve složce <složka> „Pokračuj“`;
  v Menu má ★ Průvodce, v Průvodci je to první krok. Pomocný agent s `Naposledy:` starším než 15 min: hlavní agent
  ho obnoví nebo převezme (`run-state.sh --worker`, `dev-lifecycle` 111 – zaseknutý pracovní agent).
- **Přehled běhu** (tabule): na startu a při každé změně stavu položky (start, konec, přidání) celý seznam,
  řádek na položku `<značka> <aplikace> NNN – <2–4 slova> · <velikost> · <čas>`: čekající `·` a odhad, běžící `▶`
  s „běží X z ~Y, hotovo N z M částí“, hotové `✔` se skutečným časem; pod tím `Hotovo 5 z 8 · zbývá ~1–2 h`
  (čas jen z `estimate.sh` pro zbylé položky, nikdy odhadem z hlavy).
  Mezi změnami jen jednořádkový průběh běžící položky.
- **Přidáno za běhu:** v tabuli `+ NOVÉ HH:MM` do konce běhu, ve výsledku a v záznamu `(přidáno za běhu HH:MM)`.
- **Nasazení změn** (místo „vydání“ v tabuli, chatu, oznámení, nápovědě): řádek
  `Nasazení změn (testy · verze · záznam změn · uložení a záloha · instalace / balíček)` a pod ním pevné kroky
  jako části se stejnými značkami: `✔ testy 176/0` · `▶ verze 1.3.0 → 1.4.0` · `· záznam změn (CHANGELOG)` ·
  `· uložení a záloha (Git, GitHub)` · `· instalace do počítače` (u aplikace `· balíček dist/…zip`). Kroky
  a pořadí jsou pevné; selže-li krok, `✖ <krok> – proč` a další se neprovedou (nic se nenasadí napůl).
- **Konec běhu** (chat i závěrečné oznámení): první řádek `✔ Běh hotov` / `✖ Běh skončil s chybou` /
  `⏸ Běh čeká na tebe` · souhrn (hotovo N z M, co se nepovedlo, NUTNÉ TEĎ max. 1 věta nebo „nic“) · poslední
  řádek `Celý záznam běhu: docs/runs/<datum-čas>.md` jako klikací odkaz s celou cestou.
- Zpráva o celém běhu: `run-message.sh` (oddíl 3a). Průběžné oznámení = zkrácená zpráva běhu (oddíl 3a); závěrečné = první řádek konce běhu + `· verze X.Y.Z · X z Y položek ·
  čeká na tebe: N · Autopilot: zapnutý (sám nasazuje drobnosti · ukládá a zálohuje na GitHub · hlídá zaseknuté běhy)` (vypnutý: `(nic sám nenasazuje ·
  hlídá dál)`, z `autopilot.sh --line`). Oznámení je jedna řádka do 200 znaků, bez otázek.

## 3a. Tabule běhu
Jeden tvar v chatu, oznámení i `docs/run.md` (tam vždy nahoře, aktuální; živě ho ukazuje Velín).

```
▶ Běh dev-lifecycle · hotovo 2 z 5 · zbývá ~1,5–2,5 h · od tebe: 1 věc
✔ dev-lifecycle 012 – časy v deníku · XS · 12 min
⏸ dev-lifecycle 019 – tabule běhu · M · 40 min z ~1,5 h
   ✔ rozbor
   ✔ úprava 3/3
   ⏸ TVŮJ KROK: <kde → co → odkaz/text k vložení> · pak: <co bude dál>
   · testy
   · kontrola
▶ dev-lifecycle 011 – odhad a model · L · 1 h z ~2 h
   ✔ rozbor · ▶ úprava 2/5 · · testy · · kontrola
· dev-lifecycle 016 – Nasaď změny · M · ~1,5 h
```

- První řádek shrne celek a končí `od tebe: nic` / `od tebe: N věcí`.
- Fáze položky jsou pevné: **rozbor · úprava N/M · testy · kontrola** (kontrola = `dev-owner`); úpravu si
  `dev-worker` dělí na 2–6 částí (oddíl 3). Běžící a čekající položka je rozbalená, hotová a nezačatá na jeden
  řádek; běžící smí být na jednom řádku (`✔ rozbor · ▶ úprava 2/5 · …`), je-li tabule dlouhá.
- Dávka (víc položek jedním agentem, dohoda D34) má v tabuli řádek `▶ <aplikace> NNN – název` za každou rozdělanou
  položku, ne jen název dávky (`dev-lifecycle` 227 – položky dávky v Tabuli).
- **Tvůj krok** je fáze uvnitř položky se značkou `⏸`: co přesně (kde → co → odkaz nebo text k vložení)
  a `pak:` co bude dál. Položka s `⏸` čeká, ostatní běží dál (silent kvůli tomu nezastaví běh).
- **Potvrzení:** napíšeš `hotovo` (nebo `hotovo <aplikace> NNN`) v okně běhu nebo v projektu v Claude AI; zapíše
  se do `docs/run.md`. Agent výsledek sám ověří (soubor existuje, text sedí, test projde) → `✔ TVŮJ KROK (ověřeno
  HH:MM)` a položka pokračuje. Nejde-li ověřit, řekne to jednou větou a pokračuje na tvé slovo; není-li hotovo,
  `⏸` zůstane a řekne, co chybí.
- Nedodělané tvé kroky na konci běhu přejdou do balíku ke schválení (`approval.sh --add`, `dev-lifecycle` 048 – běží to beze mě) a do průvodce (`dev-resolve`).
- **Vzkaz běhu** (`dev-lifecycle` 232 – vzkaz běhu; z Velína nebo `vzkaz.sh --send <aplikace> "text"`): běh ho dostane po každé části a položce (`run-log.sh` pustí `vzkaz.sh --pending <složka>`); je-li vzkaz, odpoví jednou větou `vzkaz.sh --reply <složka> "…"` (bez obsahu `data/`, dohoda D23) a řídí se jím v mezích běhu (větší změna zadání = položka přes `dev-add`). „Zastav po položce“ = řádek `Zastav:` jako u „Zastav běh“; „Zastav hned“ ukončí proces běhu skriptem, navázat jde „Pokračuj“. Stojící nebo doběhlé relaci skript vzkaz doručí sám (`claude -p --resume`).
- **Zpráva běhu** (`dev-lifecycle` 133 – přehledná zpráva běhu, dohoda D32): vždy stejný tvar, skládá ho skript
  `run-message.sh` z `docs/run.md` (bez AI) a agent ho vypíše beze změny – na začátku běhu, po každé položce
  a v průběžném oznámení, ne po každém drobném kroku. Okno:
  ```
  ▶ dev-lifecycle · hotovo 2 z 8 · běží 9 min · zbývá ~1–3 h
  Balík 1.4 – drobnosti: asi 60 %

  HOTOVO
  ✔ dev-lifecycle 128 – zastaralé hlavičky a popisy
  ✖ dev-lifecycle 129 – drobnosti po dávkách · neprošla zkouška

  TEĎ
  ▶ dev-lifecycle 119 – odložené do Nápadů · část 2/4

  POTOM
  · dev-lifecycle 117 – zkoušky rychleji
  · vydání a nasazení

  Od tebe: nic
  ```
  Části nejvýš 6 řádků, zbytek `a N dalších`; počty za celý běh; společný běh víc aplikací: první řádek za všechny,
  v částech položky po aplikacích (dokončená aplikace jedním řádkem `✔ <aplikace> · verze X.Y.Z, hotovo N z M`).
  `⏸` čekající na tebe je v TEĎ, přerušený běh má nahoře řádek `⚠ Přerušený běh …` (D08), „zbývá ~“ jen z
  `estimate.sh` (D07), „Od tebe:“ = řádek balíku (D14). Pod řádkem celku „Balík <název>: asi N %“ za běžící balík
  z `logs/progress-line.txt`, který píše `progress.sh` po každé položce a části (do 60 min starý; `dev-lifecycle` 196 – Balík ve zprávě běhu).
- **Průběžné oznámení** (interval 15/30/60): zkrácená zpráva běhu `notify-due.sh --text --run`, nejvýš 200 znaků:
  ```
  ▶ dev-lifecycle · 2 z 8 · zbývá ~1–3 h
  Balík 1.4 – drobnosti: asi 60 %
  Teď: dev-lifecycle 119 – odložené do Nápadů
  Potom: dev-lifecycle 117 – zkoušky rychleji a 4 další
  ```
  (s nepovedenou `· nepovedlo se: N` v prvním řádku; balík ke schválení přidá řádek `Od tebe: …`). Delší text se krátí
  po krocích, dokud se nevejde: nejdřív vypadne řádek Balík (`dev-lifecycle` 196 – Balík ve zprávě běhu), pak název v Potom na 2 slova (`Potom: dev-lifecycle 117 – zkoušky rychleji a 4 další`), pak
  Potom jen počtem (`Potom: ještě 5 položek`), pak Teď jen první položkou (`… a další`; `dev-lifecycle` 153 – krátká zpráva běhu). Interval běží od
  odeslání (`--text`), ne od kontroly: kód 0 platí, dokud oznámení neodejde.
- **Konec dávky** s navazujícím během není konec běhu: hned jen průběžné oznámení s `· navazuje: N položek`
  (`notify-due.sh --batch`); jedno závěrečné až za celý řetěz od posledního běhu (`dev-lifecycle` 095 – běh po dávkách).
- **Oznámení tvého kroku** jde hned, i při „jen na konci“ a „žádná“ (jediná výjimka; `notify-due.sh --step`):
  `⏸ Potřebuju tě: <aplikace> NNN – <o co jde> · co: … · pak: …`.
- **Konec běhu:** závěrečná zpráva `run-message.sh --end --log <záznam>` (stejná rodina):
  ```
  ✔ Běh hotov · dev-lifecycle 1.26.0 · hotovo 8 z 8 · 1 h 40 min
  Od tebe: nic

  CO JE NOVÉ
  ✔ dev-lifecycle 117 – zkoušky rychleji · rychlá sada 46 s místo 9 min
  ✖ dev-lifecycle 129 – drobnosti po dávkách · neprošla zkouška, zůstává v K práci

  VYZKOUŠEJ
  1. dev-lifecycle 133 – přehledná zpráva běhu
     Co z toho máš: po každé položce víš, co je hotové, co běží a co přijde
     Jak: Claude Code, složka dev-lifecycle → napiš „Nasaď změny“
     Uvidíš: zpráva má části HOTOVO · TEĎ · POTOM
     Proč: ověříš, že zprávu skládá skript vždy stejně

  CO DÁL V PLÁNU
  · ke schválení: dev-lifecycle 123 – byznys oddělení a 2 další
  · nápady: dev-lifecycle 132 – Hospodář, dev-lifecycle 126 – byznys oddělení a 1 další
  · pro tebe: dev-lifecycle R30 · zkouška nanečisto

  Celý záznam běhu: docs/runs/<datum-čas>.md
  Další krok: nic
  ```
  CO JE NOVÉ = věta `· přineslo: …`, kterou agent zapíše do řádku položky v `docs/run.md` při jejím uzavření
  (chybí-li, jen název); VYZKOUŠEJ = `· vyzkoušej: kde → co napsat nebo kliknout → co má být vidět · proč: ověříš, že …`
  po řádcích Co z toho máš (věta přineslo) · Jak (kroky) · Uvidíš (poslední krok) · Proč (co tím ověříš), aby bylo jasné,
  co dělat a k čemu to je (`dev-lifecycle` 185 – VYZKOUŠEJ srozumitelně; starší „… – ověříš, že …“ v posledním kroku platí) (nic = „Vyzkoušet
  není potřeba, ověřily to zkoušky.“; položka, jejíž krok čeká v balíku ke schválení, ve VYZKOUŠEJ není – zůstává v balíku,
  D14, `dev-lifecycle` 137 – zkouška dohody D32); CO DÁL V PLÁNU z oddílů Ke
  schválení a Nápady backlogů aplikací běhu a připomínek „Pro tebe“ týchž aplikací (a „všechny aplikace“; `dev-lifecycle` 136 – CO DÁL jen z aplikací běhu), jen přehled. Závěrečné oznámení zůstává krátké
  (oddíl 3) + `· k vyzkoušení: N`.
- **Běh od hlídače** jde bez okna (`dev-lifecycle` 294 – běh od hlídače nečeká na kliknutí; Bez Remote Control níž). S řádkem `okno: ano`
  v `~/.claude/dev-lifecycle.conf` (`dev-lifecycle` 072 – hlídač s Remote Control) jde v okně s Remote Control: na startu jedno
  „▶ <aplikace> · Autopilot běží – sledovat v aplikaci Claude, záložka Code“, pak oznámení přímo.
- **Bez Remote Control** (běh hlídače `claude -p`; řádek deníku „bez Remote Control –
  oznámení ve frontě“; `dev-lifecycle` 066 – oznámení z Autopilota): oznámení, které
  nejde odeslat, jde stejným textem do fronty `logs/notify-queue.md` v `dev-lifecycle` (`notify-due.sh --queue`,
  řádek `- RRRR-MM-DD HH:MM · aplikace · text`, nejvýš 200 znaků). Naplánovaná úloha v Claude „Hlídač dev-lifecycle –
  zaseknuté běhy“ (jen pošta, po 2 h, `dev-lifecycle` 081 – úloha v Claude jen pošta) ji přečte (`notify-due.sh --post`, uvnitř `notify-due.sh --flush`), pošle na mobil
  (nic ve frontě = nic; hlídač ve Windows přes 2 h bez kontroly = „⚠ Hlídač ve Windows neběží“) a odeslané přesune do
  `logs/notify-sent.md`. V okně s aktivním Remote Control jde oznámení dál přímo.
- **Text oznámení** (přímo i do fronty) nikdy s holým číslem: `run-log.sh --oznam` ho projde `notify-due.sh --text
  "<text>" <aplikace>` a vypíše, co odeslat; ten rozepíše holé „NNN“ i „<alias> NNN“ na `<aplikace> NNN – <2–4 slova>` z backlogu
  a při zkrácení na 200 znaků vynechá celé položky, ne názvy (`bare-ids.sh --fix`; `dev-lifecycle` 071 – holá čísla ve frontě).

## 4. Kroky pro tebe
Jediný tvar všeho, co máš udělat ty: závěr běhu (`dev-run`), „Co dál“ (`dev-status`), postup v průvodci
(`dev-resolve`), odpověď projektu v Claude AI.

````
NUTNÉ TEĎ
1. <aplikace> NNN · kde: [soubor](file:///<celá cesta>) / okno / příkaz
   ```
   co přesně vložit nebo spustit
   ```
   proč: půl věty
POTOM
- <aplikace> NNN · rozhodnutí nebo vyzkoušení, stejný tvar
MŮŽE POČKAT
- nápady, drobnosti
Další krok: `Průvodce`
````

- **NUTNÉ TEĎ** = ruční zásahy (bez tebe to nejde dál); patří sem, ne do `- [?]`. Nejvýš 3 kroky; víc → jen počet
  a „napiš Průvodce“.
- **POTOM** = rozhodnutí a vyzkoušení. **MŮŽE POČKAT** = zbytek. Prázdný oddíl se vynechá.
- **Další krok** = jediná věc, kterou jde spustit hned, jako příkaz k vložení; nabídka, ne otázka.
- **Čekající položka** `- [?]` (`dev-lifecycle` 229 – spěch u čekající položky; tvar `dev-formats.md`, oddíl 1): kdo ji nechává
  čekat (běh, `dev-add`, projekt v Claude AI), připíše `· zásah: <Schválit | Rozhodnout | Dodat | Udělat | Vyzkoušet | Doplnit zadání>
  · spěch: <blokuje | RRRR-MM-DD | jiný> · kde: <místo> · vlož: „<přesný text k vložení>“ · pak: <co bude dál> · krok: <kolik to zabere>`,
  věta do přehledu + návod po krocích (níž); bez spěchu = až budeš chtít. Ve Stavu, Menu, zprávě běhu i balíku ke schválení stejné slovo
  zásahu na začátku kroku („Dodat: <aplikace> NNN – název · kde → vlož · pak“), spěch blokuje = NUTNÉ TEĎ, s datem = POTOM, jinak MŮŽE POČKAT.
- **Návod po krocích** (`dev-lifecycle` 317 – podrobné kroky pro uživatele, dohoda D48): co máš udělat ty, má soubor `docs/steps/NNN-short-name.md`
  (tvar `dev-formats.md`, oddíl 17): jeden krok = jeden úkon na jednom zařízení, u každého Kde · Udělej · Vlož · Uvidíš · Když ne; krátkost neplatí
  na úkor srozumitelnosti. Přehledy (Stav, Menu, oznámení) dál jedna věta s dodatkem „návod má N kroků“; na „Co mám dělat“, v průvodci a u kroku běhu
  celý návod ze souboru jako seznam k odškrtnutí (`steps.sh --show`), nic nezkracuj ani nepřevyprávěj.
  „Hotovo krok N“ = odškrtnout (`--tick`), „Mám hotovo <aplikace> NNN – název“ = `--done`: řekni, jestli stačilo tvoje slovo, nebo to ověřil systém;
  „Nesedí“ = co je v kterém kroku špatně a co s tím, „Přesto je to hotové“ = `--done … --anyway`, „Zpět“ = `--undo`.
- **Místo kroku** (`dev-lifecycle` 393 – kroky pro uživatele bez VS Code, dohoda D48): VS Code bere kolem 1,5 GB paměti, proto místo (`kde:`, návod,
  „vyzkoušej:“, balík, zpráva běhu, oznámení) vybírej v tomhle pořadí: Velín → dvojklik na soubor .cmd ve společné složce → projekt v Claude AI (věta
  do chatu) → Claude Code ve složce aplikace → VS Code. Potvrzení, rozhodnutí a přebírání hotových věcí nikdy jen ve VS Code. V přehledu jednou větou
  „Claude Code, složka <aplikace>“ (jde i ve VS Code); v návodu dvě cesty ve stejném tvaru, první „V Claude Code“, druhá „Ve VS Code“ (`dev-formats.md`,
  oddíl 17). Jen VS Code smí být krok, který v Claude Code není ověřený, a vždy s důvodem: „VS Code (jen tam, protože …)“; co je ověřené a co ne,
  říká `docs/specs/393-kroky-bez-vs-code.md`. Tlačítka z Menu jde v Claude Code vždy nahradit napsaným číslem nebo názvem.
- **Krok v průvodci** (`dev-resolve`), jeden krok jednou zprávou (má-li položka návod, místo řádku Teď celý návod):
  ```
  Krok N z M · <aplikace> NNN
  Teď: kde → co → text k vložení (blok kódu)
  Co se děje: co to je, k čemu slouží
  Proč: proč jsem to neudělal sám · umím to udělat: ano / ne – proč
  Pak: co bude dál
  ```
- „čeká na tebe: N“ v oznámení = počet kroků v NUTNÉ TEĎ.

## 5. Připomínky
Věci pro tebe, ne práce pro agenta: `docs/reminders.md` v `dev-lifecycle` (společné) a v každé aplikaci (její).
Řádek `- [ ] RNN · <aplikace> – <název 2–5 slov>: co · kdy: <podmínka> · zapsáno RRRR-MM-DD`; podmínka `po: <aplikace> NNN hotovo` ·
`po: běh <aplikace> skončí` · `po: RNN` · `datum: RRRR-MM-DD` · `občas`. Vyhodnocuje a zapisuje `reminders.sh`.
- **Dva druhy** (`dev-lifecycle` 069 – připomínky dvou druhů): oddíl `## Pro tebe` – jen co umíš udělat jen ty (nahrávka,
  fotka, rozhodnutí, ověření na jiném počítači); oddíl `## Hlídá systém` – na co Claude čeká a udělá sám (uživatel nic),
  zápis `reminders.sh --add --system …`. Stav, „Co dál“, Průvodce, Menu, konec běhu i chat v Claude AI ukazují jen
  „Pro tebe“; systémové jen jedním řádkem `Systém si hlídá: N (nic od tebe)`. Splněnou systémovou (`reminders.sh --system`,
  oddíl `Systém vyřídí sám`) agent udělá bez otázky a `--done RNN`. Starý oddíl `## Čekají` převede „Nasaď konfiguraci“
  (`reminders.sh --migrate`; řádky s „uživatel nic“ → `Hlídá systém`).
- **Zápis:** „Připomeň mi: … (kdy: …)“ → `reminders.sh --add "<aplikace> – <název 2–5 slov>: <co>" "<kdy>"`, v odpovědi jedna věta:
  `<aplikace> RNN · <název>`, kdy. Aplikace z `apps.md` (víc přes „, “ nebo „ a “) nebo „všechny aplikace“; text bez
  aplikace a názvu `--add` odmítne (kód 2) – doplň je a zapiš znovu.
  Bez podmínky `občas`. Agent (i `dev-worker`) smí připomínku zapsat sám, když v běhu padne „až později“ nebo nápad
  pro tebe; místo deníku, na konci běhu ji uvidíš.
- **Vyřízeno:** „vyřízeno RNN“ → `reminders.sh --done RNN` (přesune do Vyřízených s datem).
- **Kde se ukáže:** nahoře „Stav“ a „Co dál“, na konci každého běhu (chat i záznam) a v závěrečném oznámení – oddíl
  `Je čas (N):` řádek na připomínku `RNN · co · splněno: <proč>`, `NOVĚ` u té, která se splnila od posledního
  vyhodnocení, pod ním `Systém si hlídá: N (nic od tebe)`. V aplikaci jen její + `Jinde je čas: N`; ve společné složce a v `dev-lifecycle` všechny podle aplikace.
- **Oznámení:** nově splněná připomínka se přidá do závěrečného oznámení běhu.
- „Co dál“ doplní oddíly `Čeká` (co ji blokuje) a `Kdykoli` (`občas`): `reminders.sh` bez přepínače.
- **Systém sám:** systémová připomínka (oddíl `Hlídá systém`) se do `Je čas` nikdy neukáže ani nedostane `[!]`. Přesun schváleného nápadu („· schváleno“ a
  „kdy: hned po <aplikace> NNN“) do K práci po hotové podmínce udělá hlídač nebo běh sám (`backlog-move.sh --ready`);
  schválené L vylepšení s `převzít: sám` pak vezme Autopilot (`dev-lifecycle` 067 – schválené vylepšení samo).

## 5a. Poslech a připomínky
Velké zadání (L) a koncept se probírá poslechem, ne otázkami v běhu (`dev-lifecycle` 127 – poslech a připomínky, dohoda D35):
- **„Poslech: <téma>“** (projekt v Claude AI): rešerše, varianty a nejasnosti po krátkých kapitolách; stránka k poslechu
  ze šablony `templates/listen/` (artefakt s nahrávkami, záložkami, připomínkami a značkami kapitol „V pořádku“ / „Chci probrat“,
  diktováním a úložištěm) a stejný obsah do `docs/reviews/RRRR-MM-DD-<téma>.md`. Nic se nezapracuje hned.
- **„Projdi připomínky“**: přečti připomínky a značky (úložiště stránky nebo vložený text) a procházej je po jedné:
  přečíst (citace připomínky) · návrh · rozhodnutí (tlačítka). Rozhodnutí sbírej, nic nezapisuj; po poslední jedno
  **Zapsáno:** podle `dev-intake.md` a odpověď u připomínek na stránce.
- Jen L a koncepty; drobnosti (XS–M) dál bez poslechu a bez otázek. V běhu se nikdy neptá.

## 6. Menu a akce
Příkaz „Menu“ (`dev-menu`, `menu.sh`) ukáže číslovaný seznam voleb té složky, kde okno je; ukáže se samo na konci
každého běhu a akce a vždy, když je potřeba tvůj vstup (tvůj krok nahoře Průvodce).
- **Rozcestník** (`dev-lifecycle`, společná složka): Průvodce: krok za krokem · Připomínky · Zjistit stav · Nasadit změny ·
  Schválit k nasazení · Nasadit jen konfiguraci · Otestovat vše · Optimalizovat · Přehled a nápověda · Zkontrolovat systém · Správa projektů. **Aplikace:** Průvodce ·
  Připomínky · Zjistit stav · Nasadit změny · Schválit k nasazení · Nasadit jen konfiguraci · Otestovat vše · Optimalizovat · Přehled a nápověda · Vylepšit (jen
  s obrazovkami) · Přidat položku.
- **Nasadit změny** = všechno, bez otázek (všechny aplikace, i z okna aplikace). **Nasadit jen konfiguraci** = `dev-config`
  („konfigurace dev-lifecycle do všech aplikací, bez vývoje“); bez čekající konfigurace šedá „konfigurace aktuální“.
- **Schválit k nasazení** (`dev-lifecycle` 042 – Ke schválení a verze) = zásobník Ke schválení všech aplikací („čeká: N
  (<aplikace> N · …)“), nikdy ★, prázdný šedý „nic nečeká“; obsah po aplikacích a verzích (počet, odhad, čeká na) z
  `backlog-move.sh --list --all`, volby Schválit verzi · vybrat položky · přesunout do verze · zpět do nápadů · zrušit.
  Ke schválení se jinde nepočítá (K práci, Průvodce, „Čeká na tebe“, odhady); potvrzení přesunu = výpis co kam s názvy.
- Řádek `N. Název – co dělá`; ★ u Připomínek, je-li něco na řadě, a u Nasadit jen konfiguraci, čeká-li konfigurace;
  nahoře „Čeká konfigurace X.Y.Z“ (nevydané změny: „Čeká konfigurace: nevydané změny v dev-lifecycle“) a „Je čas“.
  Volba bez práce je šedá s důvodem („nic k nasazení“, `nejde zvolit`); dosud nepostavená „připravuje se“.
  Výběr číslem nebo názvem. Podmenu a otázky menu jsou AskUserQuestion s textem „START: …“ (nejvýš 4 volby).
- **V Claude Code** (i ve VS Code) nahoře celé menu textem (`menu.sh`), pod ním tlačítka (`menu.sh --buttons`, otázka „START: Menu“):
  první 3 volby menu (Průvodce, Připomínky, Zjistit stav) + „Další volby…“; další obrazovky po 3 v pořadí menu
  (2. začíná Nasadit změny) + „Zpět“. Naléhavost jen ★ a popis, pořadí neposouvá; jediná výjimka: ★ Nasadit jen
  konfiguraci je 3. tlačítko první obrazovky. Šedé jen v textu s důvodem; do Other číslo nebo název kterékoli
  volby. Vzhled tlačítek (kolečka, nejvýš 4) dává rozšíření VS Code, nejde změnit.
- Projekt v Claude AI ukáže totéž menu; volby pro Claude Code jen připraví příkaz k vložení.
- **Správa projektů** (`dev-projects`): podmenu „START: …“; při zakládání tabule s kroky 1–8 `dev-start`; ruční kroky
  (GitHub bez `gh`, projekt v Claude AI) jsou ⏸ a na konci v NUTNÉ TEĎ (oddíl 4).
- **Společný rámec akcí** (Otestovat vše, Optimalizovat, Vylepšit, Zkontrolovat systém; `action.sh <akce>`): tabule,
  značky, odhad, oznámení jako běh (oddíly 3, 3a); záznam `docs/runs/RRRR-MM-DD-HHMM-<akce>.md`. Pravidla akce =
  společná `docs/help/dev-<akce>.md` + vlastní aplikace (`docs/owner.md`, oddíl s názvem akce); přednost má vlastní.
- **Kontrolní akce** (Optimalizovat, Otestovat vše, Zkontrolovat systém) kód nemění: najdou, seřadí, zapíšou zprávu
  `docs/reviews/RRRR-MM-DD-<akce>.md` a položky do `docs/backlog.md` se štítkem odhadu a původem
  (`[optimalizace RRRR-MM-DD]`); bezpečné drobnosti smí udělat rovnou jen podle pravidel akce.
- **Konec akce:** první řádek `✔ <aplikace> – <akce>: hotovo · nálezy: vysoká N · střední N · nízká N` (`✖ … – nepovedlo se: proč`),
  pod ním odkaz na zprávu s celou cestou, pak jediný další krok jako nabídka: `Nasaď změny – N nových položek z akce <název>`.
  Vylepšit místo nálezů `kola N · zlepšení K · cíl splněn|blíž`, celá cesta k `prehled.html`; převzato samo = jen
  informace, jinak řádek v balíku („Schvaluju balík“ = beru; `dev-improve.md`).
  Otestovat vše místo nálezů `prošlo N · neprošlo N · přeskočeno N` (`dev-test.md`). Zkontrolovat systém jako kontrolní akce
  (`dev-check.md`), `<aplikace>` = `dev-lifecycle`.
