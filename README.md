# Dětský přehrávač
Obrázkový přehrávač hudby, pohádek a videí pro malé děti, které neumějí číst; obsah připravuje rodič.

Spuštění: otevřít stránku na GitHub Pages a v prohlížeči tabletu „Přidat na plochu“; ve vývoji `npx serve src` nebo jiný statický server nad `src/`.
Nápověda: `docs/help/user-guide.md` (návod pro rodiče) · co umí a pro koho: `docs/product/product.md`.

## Co umí
- Zatím kostra stránky (verze 0.1.0); co přibude, je v `docs/backlog.md`.

## Spuštění
Statická stránka bez buildu a bez serveru: obsah složky `src/` nasadí GitHub Pages. Na tabletu (Android, Chrome)
stránku otevřít, „Přidat na plochu“ a připnout aplikaci v nastavení tabletu.

## Data a nastavení
- `src/catalog.json` – katalog (kategorie a dlaždice), veřejný: bez jmen a osobních údajů.
- Stav poslechu, odpočet, PIN, přihlášení ke Spotify a klíč GitHubu jsou jen v prohlížeči zařízení, nikdy v souboru.

## Nápověda
`docs/help/user-guide.md` – návod pro rodiče.

## Vývoj
Systém Dev Lifecycle: položky `docs/backlog.md`, testy a vydání `tools/dev/dev.conf`, stavba `docs/architecture/architecture.md`.

## Verze
`VERSION`, změny v `CHANGELOG.md`.
