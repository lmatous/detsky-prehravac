# Dětský přehrávač – návod pro rodiče
Version: 0.2.1
Updated: 2026-12-23

Zatím je hotová jen zkušební stránka (detsky-prehravac 001 – zkušební stránka šesti dlaždic): šest velkých
dlaždic, na kterých vyzkoušíš, co na tabletu opravdu hraje. Podle výsledku se postaví zbytek přehrávače.

## Co na stránce je
- Nahoře úzký pruh **Zkouška** pro tebe: kolik dlaždic hraje a kolik hrálo se zhasnutou obrazovkou.
  Ťuknutím se rozbalí tabulka výsledků a nastavení Spotify.
- Šest dlaždic (bez textu, jen obrázky; malý znak v rohu říká motor):
  - měsíc – pohádka MP3 (Český rozhlas, Klasické pohádky),
  - rádio – podcast Klasické pohádky, vždy nejnovější díl,
  - hvězda a rybka – dvě dětská videa z YouTube,
  - dvě noty – dvě alba Svěráka a Uhlíře na Spotify (jen s Premium). Dlaždice je celé album, ne jedna píseň:
    hraje od první písně alba. V tabulce u stavu „hraje“ uvidíš, která píseň a které album právě hraje.
- Dole velké tlačítko hraj/pauza a stop.
- Výsledek se zapisuje sám (hraje / chyba) a zůstává jen v tomto prohlížeči. Opravit ho jde tlačítky v tabulce.

## 1. Připrav tablet (jednou)
1. Tablet: Nastavení → Zamykací obrazovka → Typ zámku obrazovky → **PIN** (bez něj připnutí aplikace nejde zamknout).
2. Bluetooth reproduktor spáruj v Nastavení → Připojení → Bluetooth (přehrávač to neřeší).

## 2. Otevři stránku a přidej ji na plochu
1. V Chrome na tabletu otevři adresu stránky: `https://<účet>.github.io/detsky-prehravac/`
   (funguje, až bude repozitář veřejný a zapnuté GitHub Pages – to je v balíku ke schválení).
2. Menu Chrome (⋮) → **Přidat na plochu** → **Instalovat**. Na ploše přibude žlutá ikona s oranžovým kolečkem.
3. Dál otevírej přehrávač z ikony na ploše (běží bez lišty prohlížeče).

## 3. Spotify (jednou, na počítači a pak na tabletu)
1. Na počítači otevři `https://developer.spotify.com/dashboard`, přihlas se svým účtem Spotify a dej **Create app**.
2. Vyplň: název (např. Dětský přehrávač), popis libovolný, **Redirect URI** = adresa stránky přesně tak, jak ji
   stránka ukazuje v nastavení Spotify (např. `https://<účet>.github.io/detsky-prehravac/`), zaškrtni **Web Playback SDK**
   a **Web API**, ulož.
3. V nastavení aplikace zkopíruj **Client ID** (32 znaků). Client Secret nepotřebuješ a nikam ho nedávej.
4. Na tabletu ve stránce: pruh Zkouška → pole **Client ID** → vlož → **Uložit Client ID** → **Přihlásit ke Spotify**
   → povol přístup. Stránka se vrátí a ukáže „Stav: přihlášeno“.
   Neotevře-li se po přihlášení zpátky aplikace z plochy, ale Chrome, nevadí: přihlášení platí pro obě.
5. Přihlas se stejným účtem, kterým jsi aplikaci ve Spotify pro vývojáře založil (jiný účet přidej v User Management).
6. Client ID i přihlášení zůstanou jen v tomto prohlížeči. „Odhlásit a smazat Client ID“ je odstraní.

## 4. Co vyzkoušet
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

## 5. Kam napsat výsledek
V pruhu Zkouška ťukni **Kopírovat výsledek** a vlož ho do chatu s Claudem, třeba „Výsledek zkoušky přehrávače: …“,
a připiš, co ses dozvěděl v bodech 2–7 (reproduktor, připnutí, tah z okraje, odkazy ve videu, restart, bez internetu).
Podle toho se rozhodne, jak postavit Spotify a zbytek přehrávače.

## Když něco nejde
- Spotify ukáže „účet bez Premium“ nebo „prohlížeč nepodporuje“: to je výsledek zkoušky, zapiš ho.
- Spotify „přihlášení se nepovedlo“: zkontroluj, že Redirect URI ve Spotify pro vývojáře je přesně adresa ze stránky
  (i s lomítkem na konci).
- Podcast nehraje: nejnovější díl se načítá z RSS Českého rozhlasu; bez internetu nehraje.
