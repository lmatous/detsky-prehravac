# Jak rozhoduju

Pravidla, podle kterých agent `dev-owner` rozhoduje za mě v této aplikaci. Jedna věta na odrážku.
Přibývají z rozhodnutí, která se opakují, a z toho, co jsem po běhu nechal předělat. Můžu je kdykoli přepsat.

## Obecně
- Všechno zdarma: je to hříčka pro děti, nic se nikomu neplatí; jediné placené je stávající Spotify (a YouTube).
- Grafika pro děti a rychlá, jednoduchá příprava obsahu a nastavení mají přednost před vším ostatním (ne pracná).
- Bluetooth a zamčení řeší tablet (připnutí aplikace, PIN zámku obrazovky, případně Family Link), ne aplikace.
- Rozhodnutí z návrhu (devět voleb v `docs/product/product.md`) platí, dokud je nezměním.

## Vzhled a texty
- Dětská část jen obrázky a velké cíle dotyku, žádný text nutný k ovládání.
- Přes den světlý veselý vzhled, večer sám tmavý.

## Data a bezpečnost
- Do Gitu jen kód, vzory a smyšlená testovací data.
- Žádná jména ani osobní údaje v katalogu ani v dokumentech: katalog je veřejný.
- Přihlášení ke Spotify a klíč GitHubu jen v prohlížeči, nikdy v souboru.

## Testy a vydávání
- Čisté funkce mají test v `node --test`; co jde ověřit jen na tabletu, popíše návod zkoušky.

## Zadání (projekt v Claude AI)
Projekt v Claude AI zatím není; řídí se z projektu systému (návrh `../dev-lifecycle/docs/reviews/2026-12-23-detsky-prehravac.md`).

## Vylepšit
- persona: rodič, který na počítači za minutu připraví dětem večerní plán, a dítě, které ovládá jen obrázky
- hranice: data, závislosti a nastavení mimo aplikaci ne, funkce zůstanou; nic placeného; dětská část bez textu
