# Dětský přehrávač – produkt
Updated: 2026-12-23

Druh: aplikace
Zdroj: `../dev-lifecycle/docs/reviews/2026-12-23-detsky-prehravac.md` (návrh z chatu 2026-12-23, platná verze nahoře).

## Účel
Obrázkový přehrávač hudby, pohádek a videí pro předškolní děti, které neumějí číst ani psát: dítě si samo pustí,
co mu rodič připravil, a zvuk jde z tabletu přes Bluetooth do reproduktoru. Přehrávač sám žádný obsah nemá,
spouští vlastní zvuk (MP3, podcasty), YouTube a Spotify rodiče (Premium). Rodič má obsah připravit rychle
a jednoduše a hlídat čas: zarážky, plán dne, celkový čas.

## Uživatelé
- Děti (předškolní, neumějí číst): ovládají jen obrázky na tabletu.
- Rodič: za PINem přidává odkazy, kategorie, plán a čas, z tabletu i z počítače.
Typ záměru: pro sebe a rodinu. Jeden společný profil.

Kde běží: jedna veřejná stránka na GitHub Pages, stejná na tabletu (Android, Chrome, nainstalovaná na plochu,
připnutí aplikace), notebooku i dalších počítačích v prohlížeči.

## Hlavní funkce
Hotovo zatím: zkušební stránka šesti dlaždic (etapa 1) s výsledkem zkoušky pro rodiče, instalací na plochu
a připraveným nasazením na GitHub Pages. Návod zkoušky: `docs/help/user-guide.md`.
Dětská obrazovka Velké dlaždice (rozložení A): vlevo kategorie obrázkem, šest velkých dlaždic se šipkami stránek,
dole hraj/pauza a další, zámek v pravém dolním rohu mimo dlaždice (podržení asi 3 s a PIN otevře rodičovský pohled).
Rodičovský pohled za PINem (přes celou obrazovku): vložený odkaz YouTube, Spotify, MP3 nebo podcastu dotáhne název
a obrázek sám (oEmbed YouTube a Spotify, obrázek kanálu z RSS) a s volbou kategorie a druhu přidá dlaždici; dlaždice
skrýt, vrátit, smazat; kategorie přidat, přejmenovat, obrázek, pořadí, smazat prázdnou. Změny se drží v prohlížeči
jako neuložený koncept (dítě je hned vidí na tomto zařízení); v rodičovském pohledu je i nastavení Spotify a zkouška.
Uložení do GitHubu: tlačítko Uložit do GitHubu zapíše `src/catalog.json` přes rozhraní GitHubu (klíč jemně omezený na
repozitář, jen v prohlížeči rodiče); změnil-li se soubor mezitím jinde, nic nepřepíše a nabídne uložit přes novou verzi,
nebo ji vzít. Tablet stáhne katalog bez mezipaměti při načtení a po 10 minutách nečinnosti.
Katalog a kategorie: stránka čte kategorie a dlaždice z `src/catalog.json` (zatím tři kategorie se šesti
zkušebními dlaždicemi a zástupnými obrázky); chybný katalog ohlásí rodiči a dětská část jede s posledním dobrým.
Motor vlastní zvuk: MP3 a podcast (nejnovější díl) hrají prvkem audio, obrazovka Právě hraje (velký obrázek dlaždice,
ťuknutí = pauza, proužek přehrání), pauza a další i ze zamčené obrazovky; po dohrání se vrátí dlaždice.
Motor YouTube: video hraje ve stránce (youtube-nocookie, bez ovládání, celé obrazovky a cizích návrhů) pod štítem,
který odkazy ve videu nepustí; ťuknutí na video = pauza, po dohrání se vrátí dlaždice dřív, než YouTube nabídne další videa.
Motor Spotify: album, playlist i skladba hrají ve stránce (Web Playback SDK, přihlášení PKCE, Client ID a přihlášení jen
v prohlížeči); bez přihlášení mají dlaždice Spotify zámeček a po ťuknutí se zatřesou, rodičovský pohled nabídne přihlášení.
Slyšený příběh: doposlechnutá dlaždice druhu příběh zmizí z dětské nabídky (hudba zůstává; konec alba Spotify se pozná
ze stavu přehrávače); pamatuje se v zařízení, kde dítě poslouchalo. Rodič ji v rodičovském pohledu vrátí dítěti
(i všechny najednou), nebo skryje napořád.
Zarážka položky: rodič u dlaždice zvolí N minut (počítá se jen přehrávání) nebo „dohrát a konec“; po zarážce se
přehrávání zastaví a vrátí se dlaždice. Se zarážkou v minutách ukazuje proužek na obrazovce Právě hraje, kolik z ní
uběhlo; odpočet přežije obnovení stránky i nové ťuknutí na tutéž dlaždici.
Plán dne: rodič v rodičovském pohledu přidá dlaždice v pořadí (výběr po kategoriích), u každého kroku zarážku, pořadí
šipkami; vidí, kolik minut plán zabere. Dítě najde plán vlevo jako první obrázek (cesta s hvězdou); po zarážce
nebo dohrání jednoho kroku naskočí další, po posledním se přehrávání zastaví. Spustit ho jde i z rodičovského pohledu
(Spustit plán teď). Po obnovení stránky krok, kterým se pokračuje, jemně bliká. Plán je v katalogu (tablet ho dostane
s uložením do GitHubu).
Celkový čas na den: rodič v rodičovském pohledu zvolí čas na den (počítá se jen přehrávání, je v katalogu); dítě vidí
zbývající čas jako puntíky nahoře (bez čísel). Minutu před koncem přesýpací hodiny „Ještě chvilka“, pak ztišení,
zastavení a obrazovka Konec se spícím měsícem; zavře ji jen rodič zámkem a PINem a přidáním času (jen dnes, jen to
zařízení). Odpočet přežije obnovení stránky, další den začne znovu.
Večerní vzhled: od hodiny, kterou rodič zvolí v části Čas (výchozí 19:00, je v katalogu), je stránka sama tmavá
(tmavě modré pozadí, tlumenější dlaždice), ráno v 6:00 zase světlá; rodičovský pohled zůstává světlý.

- Dětská obrazovka jen z obrázků: vlevo kategorie, šest velkých dlaždic, dole hraj/pauza a další, zámek v rohu.
- Tři motory přehrávání: vlastní zvuk (prvek audio), YouTube (IFrame Player), Spotify (Web Playback SDK, přihlášení PKCE).
- Katalog jako jeden sdílený soubor (kategorie a dlaždice); tablet si změny načte sám.
- Rodičovský pohled za PINem: vložit odkaz (obrázek a název se dotáhnou samy, ≈ 20 s), kategorie, skrýt a vrátit,
  uložení katalogu do GitHubu (klíč jen v prohlížeči rodiče).
- Slyšený příběh (pohádky, vyprávění) zmizí z nabídky; rodič ho vrátí nebo skryje napořád; hudba zůstává.
- Čas: zarážka položky (N minut nebo „dohrát a konec“), plán dne (položky v pořadí), celkový čas na den, puntíky
  zbývajícího času, minutu předem přesýpací hodiny („Ještě chvilka“), pak ztišení a obrazovka Konec, odemkne jen PIN.
  Odpočet přežije obnovení stránky.
- Večerní vzhled: přes den světlý veselý, od 19 hodin sám tmavý (čas nastavitelný).
- Později: uložené plány jedním ťuknutím, sdílení odkazu z mobilu do přehrávače.

## Cíle a přínos
- Dítě si samo pustí připravený obsah jen obrázky, bez pomoci a bez čtení.
- Rodič přidá nový odkaz z počítače do ≈ 20 s.
- Čas na den drží přehrávač sám: po vypršení zastaví a zamkne se.
- Provoz nic nestojí (GitHub Pages, žádný server, žádné placené služby).

## Rozhodnutí (2026-12-23, doporučené volby; jdou změnit)
Uživatel spustil založení bez otázek, platí doporučení z průvodce návrhu. Změna: „Změň rozhodnutí N: …“.
1. Dětská obrazovka: A · Velké dlaždice (vlevo kategorie obrázkem, šest dlaždic, dole ovládání, zámek v rohu).
2. Vzhled: světlý veselý přes den, od 19 hodin sám tmavý; čas přepnutí nastavitelný.
3. Přidávání obsahu: vložením odkazu v rodičovské části i sdílením z mobilu; cesta přes chat „Přidej do přehrávače: <odkaz>“ zůstává.
4. Konec času: minutu předem přesýpací hodiny, pak ztišení a obrazovka Konec; odemkne jen PIN rodiče.
5. Uložené plány: ano, spuštění jedním ťuknutím.
6. Slyšený příběh (jen pohádky a vyprávění) zmizí z nabídky; rodič ho vrátí nebo skryje napořád. Hudba zůstává.
7. Stránka na veřejné adrese na GitHubu (GitHub Pages).
8. Nejdřív zkouška šesti dlaždic na tabletu, pak teprve zbytek.
9. Jeden společný profil.

## Etapy
1. Zkouška naostro na tabletu: šest dlaždic (2× MP3/podcast, 2× YouTube, 2× Spotify), instalace na plochu,
   připnutí aplikace. Rozhodne: hraje Spotify ve stránce i se zhasnutou obrazovkou?
2. Přehrávač po částech: katalog a kategorie, dětská obrazovka, tři motory, rodičovský pohled, uložení do GitHubu,
   slyšený příběh zmizí.
3. Čas a plán: zarážka položky, plán dne, celkový čas a obrazovka Konec, večerní vzhled.

## Co aplikace nedělá
- Neposílá data ven bez výslovného přání uživatele; nemá server ani účty.
- Nic placeného kromě stávajícího Spotify a YouTube rodiče (žádné služby, licence, tarify navíc).
- Žádná jména ani osobní údaje v katalogu (je veřejný); přihlášení ke Spotify a klíč GitHubu se do souboru neukládají.
- Žádný text nutný k ovládání dětmi; z dětské části žádný odkaz do jiné aplikace.
- Nestahuje zvuk z YouTube a neobchází Spotify.
- Neumí vypnout tablet: zastaví hraní a zamkne sebe. Bluetooth a zamčení tabletu řeší tablet (připnutí aplikace,
  Family Link), ne přehrávač.
- PIN rodiče chrání před dětmi, ne před dospělým útočníkem; nic cenného za ním není.
- Audiotéka mimo rozsah.

## Otevřené
- Hraje Spotify ve stránce na tabletu i se zhasnutou obrazovkou? Zkouška 2026-12-23: Spotify, YouTube i vlastní zvuk ve stránce hrají a osobní režim Spotify přehrávání pustí (`docs/reviews/2026-12-23-zkouska.md`); zhasnutá obrazovka zatím neověřena (detsky-prehravac 018 – zbytek zkoušky na tabletu)
- Jde sdílení z mobilu rovnou do stránky? (ukáže zkouška)
- Vlastní obrázky kategorií (zatím zástupné).

## Směr
Zkouška na tabletu → přehrávač po částech → čas a plán → uložené plány a sdílení z mobilu.

## Slovník
dlaždice – obrázek jedné věci k přehrání (písnička, album, pohádka, video)
katalog – jeden soubor s kategoriemi a dlaždicemi (`src/catalog.json`)
motor – způsob přehrávání: vlastní zvuk, YouTube, Spotify
zarážka – kdy se položka sama zastaví (N minut, nebo dohrát a konec)
plán dne – položky v pořadí, po zarážce jedné naskočí další
