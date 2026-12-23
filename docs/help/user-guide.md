# Dětský přehrávač – návod pro rodiče
Version: 0.5.0
Updated: 2026-12-23

Hotová je dětská obrazovka Velké dlaždice s obsahem z katalogu a za zámkem a PINem rodičovský pohled: přidáš
v něm odkaz, upravíš kategorie a dlaždice, nastavíš Spotify a najdeš zkoušku šesti dlaždic
(detsky-prehravac 001 – zkušební stránka šesti dlaždic), na které vyzkoušíš, co na tabletu opravdu hraje.

## Co na stránce je
- **Dětská obrazovka** (bez textu, jen obrázky):
  - vlevo velké obrázky kategorií: kniha s měsícem = pohádky, televize = videa, kytara = písničky;
  - vpravo šest velkých dlaždic vybrané kategorie (malý znak v rohu říká motor). Je-li jich víc, objeví se dole
    po stranách fialové šipky na další a předchozí dlaždice;
  - dole velké hraj/pauza a **další** (pustí další dlaždici téže kategorie);
  - pohádka nebo písnička: místo dlaždic obrazovka **Právě hraje** – velký obrázek dlaždice (když hraje, jemně se
    nadechuje; ťuknutí na něj = pauza) a pod ním žlutý proužek, kolik je přehráno. Ťuknutí na kategorii ukáže dlaždice
    a hraje dál; ťuknutí na hrající dlaždici vrátí Právě hraje. Po dohrání se vrátí dlaždice. Pauza a další jdou i ze
    zamčené obrazovky tabletu a z tlačítek sluchátek či reproduktoru;
  - Spotify hraje stejně přes Právě hraje. Má-li dlaždice Spotify uprostřed **zámeček**, Spotify není přihlášené (nebo
    přihlášení vypršelo): dlaždice se po ťuknutí jen zatřese. Podrž zámek v rohu a v nastavení Spotify ťukni zeleně
    svítící **Přihlásit ke Spotify** (v rodičovském pohledu);
  - u videa se místo dlaždic ukáže video; ťuknutí na video = pauza a znovu hraj (na odkazy ve videu ťuknout nejde),
    ťuknutí na kategorii ho zastaví a vrátí dlaždice. Po dohrání se vrátí dlaždice dřív, než YouTube nabídne další videa.
- Dlaždice teď: měsíc – pohádka MP3 (Český rozhlas, Klasické pohádky), rádio – podcast Klasické pohádky (vždy
  nejnovější díl), hvězda a rybka – dvě dětská videa z YouTube, dvě noty – dvě alba Svěráka a Uhlíře na Spotify
  (jen s Premium). Dlaždice Spotify je celé album, ne jedna píseň: hraje od první písně alba. V tabulce u stavu
  „hraje“ uvidíš, která píseň a které album právě hraje.
- **Zámek v pravém dolním rohu** (malé šedé kolečko vedle ovládání, mimo dlaždice): podrž ho asi 3 s a zadej PIN.
  Otevře se **rodičovský pohled** přes celou obrazovku (víc v části „Rodičovský pohled“). **Zavřít pro děti** ho
  zase zamkne; po zavření chce zámek znovu PIN.
- Chybný katalog stránku neshodí: rodičovský pohled nahoře ukáže chybu a dětská část jede s posledním dobrým katalogem.

## Rodičovský pohled
- **PIN** (4 číslice): poprvé ho nastavíš (zadat a zopakovat), pak ho stránka chce při každém otevření. V prohlížeči
  zůstane jen otisk, ne PIN. Chrání před dětmi, ne před dospělým. Zapomenutý PIN: v Chrome Nastavení → Nastavení webu
  → tato stránka → Vymazat data (smaže i přihlášení Spotify a neuložené změny).
- **Přidat odkaz** (asi 20 s): zkopíruj odkaz (YouTube video, Spotify album, playlist nebo skladba, MP3 soubor,
  podcast RSS) a vlož ho do pole nahoře. Název a obrázek se dotáhnou samy (podcast: obrázek kanálu; MP3: název
  ze jména souboru a zástupný obrázek). Ťukni kategorii, zvol **Hudba** (zůstává) nebo **Příběh** (po poslechu
  zmizí) a **Přidat dlaždici**. Nejde-li název dotáhnout, napiš ho sám. Kategorie se pamatuje pro další odkaz.
- **Dlaždice**: u každé **Skrýt** (dítě ji nevidí, zůstane v katalogu), **Vrátit** a **Smazat** (z katalogu pryč).
  U kategorie vidíš, kolik dlaždic dítě vidí.
- **Slyšený příběh**: pohádka (druh Příběh) po doposlechnutí sama zmizí z nabídky dítěte, hudba zůstává. V seznamu
  dlaždic má štítek „slyšená“: **Vrátit dítěti** ji vrátí, **Skrýt napořád** ji skryje (i pro tablet po uložení).
  **Vrátit všechny slyšené** vrátí všechny najednou. Slyšené se pamatují v zařízení, kde dítě poslouchalo (tablet):
  vracej je tam. Zastavený nebo nedohraný příběh nezmizí.
- **Zarážka** (výběr u každé dlaždice): **bez zarážky**, **dohrát a konec**, nebo **5–60 min**. Počítá se jen čas,
  kdy hraje (pauza ne). Po zarážce se přehrávání zastaví a vrátí se dlaždice. Na obrazovce Právě hraje ukazuje žlutý
  proužek, kolik ze zarážky uběhlo. Obnovení stránky ani nové ťuknutí na tutéž dlaždici odpočet nevynuluje; jiná
  dlaždice začne svůj. Zarážka je v katalogu: ulož ji do GitHubu, ať platí i na tabletu.
- **Plán dne** (hned pod Přidat odkaz): ve výběru **+ přidat…** vyber dlaždice v pořadí, jak mají hrát; u každého
  kroku zvol zarážku (**dohrát a konec** nebo **5–60 min**), pořadí změníš šipkami ↑ ↓, **✕** krok vyndá. Pod plánem
  vidíš, kolik minut zabere. Dítě najde plán vlevo jako první obrázek (žlutá cesta s hvězdou) a ťukne na první
  dlaždici; po zarážce nebo dohrání jedné naskočí další, po poslední se přehrávání zastaví. **Spustit plán teď**
  zavře rodičovský pohled a pustí první krok. Další (tlačítko dole) v plánu přeskočí na další krok. Ťukne-li dítě
  na dlaždici mimo plán, plán skončí; po obnovení stránky jemně bliká krok, kterým se pokračuje. Skrytá dlaždice se
  v plánu přeskočí, smazaná z plánu zmizí. Plán je v katalogu: ulož ho do GitHubu, ať ho má i tablet.
- **Čas** (pod Plánem dne): **Na den** zvol celkový čas (**bez limitu**, 30 min až 3 h). Počítá se jen čas, kdy hraje.
  Dítě vidí nahoře uprostřed žluté puntíky – každý asi 5 minut, plné ještě zbývají (bez čísel). Minutu před koncem se
  vpravo nahoře otáčejí **přesýpací hodiny** („Ještě chvilka“), pak se zvuk během pár sekund ztiší, přehrávání se
  zastaví a ukáže se tmavá obrazovka **Konec** se spícím měsícem. Zavřeš ji jen ty: podrž zámek v pravém dolním rohu
  asi 3 s, zadej PIN a ťukni **Přidat dnes 10 min** (nebo 30 min). Bez přidaného času zůstane Konec i po zavření
  rodičovského pohledu a po obnovení stránky. Další den začne odpočet znovu. Vedle výběru vidíš, kolik dnes zbývá.
  **Večer tmavě od**: od té hodiny (výchozí 19:00) je dětská obrazovka sama tmavá a klidnější, ráno v 6:00 zase
  světlá. Přidaný čas platí jen dnes a jen na tom zařízení; čas na den i hodina večera jsou v katalogu: ulož je
  do GitHubu, ať platí i na tabletu.
- **Kategorie**: název (jen pro tebe, dítě vidí obrázek), obrázek (kresba ze seznamu, nebo adresa obrázku https://…),
  pořadí šipkami ↑ ↓, **Přidat kategorii**, smazat jde jen prázdná.
- **Uložit** (hned pod Přidat odkaz): změny jsou nejdřív **neuložené** (nahoře štítek „neuložené změny“) – dítě je
  hned vidí na tomhle zařízení, ostatní ne. **Uložit do GitHubu** je zapíše do katalogu na GitHubu (potřebuje klíč,
  část „Klíč GitHubu“). Stránka se pak sama nasadí asi za 1–2 minuty a tablet si nový katalog stáhne sám po 10 minutách,
  kdy nic nehraje, nebo hned po obnovení stránky. **Zahodit neuložené změny** vrátí katalog ze souboru.
- Změnil-li někdo katalog mezitím jinde (jiný počítač), nic se nepřepíše: stránka nabídne **Uložit moje změny přes
  novou verzi** (to, co se změnilo jinde, zmizí) nebo **Vzít novou verzi** (tvoje neuložené změny zmizí).
- **Spotify**: Client ID a přihlášení (část 4).
- **Zkouška** (rozbal): kolik dlaždic hraje a kolik hrálo se zhasnutou obrazovkou, tabulka výsledků (tlačítko
  **pustit** u každé zkušební dlaždice, opravy výsledku ručně), **Kopírovat výsledek**, **Zastavit přehrávání**.
  Výsledek se zapisuje sám (hraje / chyba) a zůstává jen v tomto prohlížeči.

## 1. Připrav tablet (jednou)
1. Tablet: Nastavení → Zamykací obrazovka → Typ zámku obrazovky → **PIN** (bez něj připnutí aplikace nejde zamknout).
2. Bluetooth reproduktor spáruj v Nastavení → Připojení → Bluetooth (přehrávač to neřeší).

## 2. Otevři stránku a přidej ji na plochu
1. V Chrome na tabletu otevři adresu stránky: `https://<účet>.github.io/detsky-prehravac/`
   (funguje, až bude repozitář veřejný a zapnuté GitHub Pages – to je v balíku ke schválení).
2. Menu Chrome (⋮) → **Přidat na plochu** → **Instalovat**. Na ploše přibude žlutá ikona s oranžovým kolečkem.
3. Dál otevírej přehrávač z ikony na ploše (běží bez lišty prohlížeče).

## 3. Klíč GitHubu (jednou, jen na počítači, kde upravuješ katalog)
Klíč dovolí stránce zapsat katalog do repozitáře přehrávače na GitHubu – a nic jiného. Tablet ho nepotřebuje.
1. Na počítači otevři `https://github.com/settings/personal-access-tokens/new` (GitHub → tvůj obrázek vpravo nahoře →
   Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → **Generate new token**).
2. **Token name**: Dětský přehrávač · **Expiration**: 1 rok (pak vytvoříš nový) · **Resource owner**: tvůj účet.
3. **Repository access** → **Only select repositories** → vyber jen **detsky-prehravac**.
4. **Permissions** → **Repository permissions** → **Contents**: **Read and write**. Nic dalšího nezapínej
   (Metadata: Read-only se přidá samo).
5. **Generate token** a klíč (začíná `github_pat_`) hned zkopíruj – GitHub ho ukáže jen jednou.
6. V přehrávači: podrž zámek v rohu → PIN → **Uložit** → rozbal **Klíč GitHubu** → vlož → **Uložit klíč**. Stránka
   ho hned zkusí a napíše „Klíč funguje“.
7. Klíč zůstane jen v tomto prohlížeči, nikdy v souboru ani v katalogu. **Smazat klíč** ho z prohlížeče odstraní;
   při ztrátě počítače klíč na GitHubu na stejné stránce smaž (**Delete**).

Tablet uvidí uložený katalog, až bude stránka na GitHub Pages zapnutá (repozitář veřejný, Pages ze zdroje GitHub Actions).

## 4. Spotify (jednou, na počítači a pak na tabletu)
1. Na počítači otevři `https://developer.spotify.com/dashboard`, přihlas se svým účtem Spotify a dej **Create app**.
2. Vyplň: název (např. Dětský přehrávač), popis libovolný, **Redirect URI** = adresa stránky přesně tak, jak ji
   stránka ukazuje v nastavení Spotify (např. `https://<účet>.github.io/detsky-prehravac/`), zaškrtni **Web Playback SDK**
   a **Web API**, ulož.
3. V nastavení aplikace zkopíruj **Client ID** (32 znaků). Client Secret nepotřebuješ a nikam ho nedávej.
4. Na tabletu ve stránce: podrž zámek v rohu → PIN → rodičovský pohled → Spotify → pole **Client ID** → vlož → **Uložit Client ID** → **Přihlásit ke Spotify**
   → povol přístup. Stránka se vrátí a ukáže „Stav: přihlášeno“.
   Neotevře-li se po přihlášení zpátky aplikace z plochy, ale Chrome, nevadí: přihlášení platí pro obě.
5. Přihlas se stejným účtem, kterým jsi aplikaci ve Spotify pro vývojáře založil (jiný účet přidej v User Management).
6. Client ID i přihlášení zůstanou jen v tomto prohlížeči. „Odhlásit a smazat Client ID“ je odstraní.

## 5. Co vyzkoušet
Na každou dlaždici ťukni a nech chvíli hrát; v tabulce uvidíš „hraje“ nebo chybu.
1. **Zhasnutá obrazovka**: když hraje, zhasni tablet tlačítkem, počkej aspoň 30 s, rozsviť. Sloupec
   „Zhasnutá obrazovka“ se vyplní sám (ano = hrálo dál). Zkus u každého motoru (zvuk, YouTube, Spotify).
2. **Bluetooth reproduktor**: hraje zvuk z reproduktoru? Jde hlasitost tlačítky tabletu?
3. **Připnutí aplikace**: Nastavení → Zabezpečení a soukromí → Další nastavení zabezpečení → **Připnout aplikace**
   → zapnout a „Před uvolněním žádat PIN“. Pak v přehledu otevřených aplikací (čtvereček dole) ťukni na ikonu
   přehrávače → **Připnout tuto aplikaci**. Uvolnění: podržet Zpět a Přehled, pak PIN.
4. **Tah z okraje**: v připnuté aplikaci zkus táhnout prstem ze spodního a horního okraje a z boku. Odejde dítě
   z přehrávače? Rozbalí se lišta s oznámeními?
5. **Odkazy ve videu**: u videa ťukej na obraz, název a rohy. Stránka má přes video štít; nesmí se otevřít YouTube
   ani jiná aplikace.
6. **Restart**: vypni a zapni tablet, otevři přehrávač z plochy. Jsou výsledky pořád v tabulce? Hraje Spotify bez
   nového přihlášení?
7. **Bez internetu**: zapni režim Letadlo a otevři přehrávač z plochy. Stránka se má otevřít (hrát nebude nic,
   co potřebuje síť).

## 6. Kam napsat výsledek
Podrž zámek v rohu, zadej PIN, rozbal **Zkouška** a ťukni **Kopírovat výsledek** a vlož ho do chatu s Claudem, třeba „Výsledek zkoušky přehrávače: …“,
a připiš, co ses dozvěděl v bodech 2–7 (reproduktor, připnutí, tah z okraje, odkazy ve videu, restart, bez internetu).
Podle toho se rozhodne, jak postavit Spotify a zbytek přehrávače.

## Když něco nejde
- Uložení: „klíč GitHubu neplatí“ = vypršel nebo je špatně zkopírovaný (vytvoř nový, část 3); „klíč nesmí zapisovat“
  = u klíče chybí Contents: Read and write; „repozitář nenalezen“ = klíč nemá vybraný repozitář detsky-prehravac.
  Neuložené změny zůstávají v prohlížeči, nic se neztratí.
- Spotify ukáže „účet bez Premium“ nebo „prohlížeč nepodporuje“: to je výsledek zkoušky, zapiš ho.
- Spotify „přihlášení se nepovedlo“: zkontroluj, že Redirect URI ve Spotify pro vývojáře je přesně adresa ze stránky
  (i s lomítkem na konci).
- Podcast nehraje: nejnovější díl se načítá z RSS Českého rozhlasu; bez internetu nehraje.
