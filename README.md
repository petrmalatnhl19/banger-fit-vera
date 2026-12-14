# BANGER FIT – VĚRA

Verze 0.5.0: samostatná česká mobilní wellness aplikace. Bez serveru, externích knihoven a sledování. Profil, plán, historie, 13 pohybových aktivit, časovač, dobrovolné hlasové pokyny a export/import. Nejde o zdravotnickou aplikaci. Cviky nejsou individuálně odborně posouzené. Ikony cviků jsou symboly, nikoli instruktážní animace.

## Spuštění
`python -m http.server 8000` v adresáři projektu. Otevři http://localhost:8000. Pro PWA na telefonu je nutné HTTPS. Na GitHub Pages zvol Settings → Pages → Deploy from a branch → main → / (root). Po zveřejnění ověř instalaci na skutečném zařízení. Při aktualizaci změň název cache v sw.js. Data zůstávají v prohlížeči; používej export pro zálohu.

## Testy
`node --check app.js` a `node --check sw.js`.

## 0.2.0
Opravy časovače při hranicích fází, přeskakování a pozastavení; ochrana proti duplicitním intervalům; výchozí prázdné oslovení. Regresní test: `node tests/timer.cjs` (simulované hodiny, DOM a úložiště).

## 0.3.0
Kategorie knihovny, přehled před zahájením, následující část aktivity, ochrana před spuštěním neexistující nebo souběžné aktivity. Stále bez instruktážních animací a individuálního odborného posouzení.

## 0.4.0
Týdenní kalendář s místním datem, plánem a skutečnými záznamy pohybu; zpětná vazba podle posledního pocitu. Bez automatického zvyšování zátěže. Formát lokálních dat zůstává stejný.

## 0.5.0
Nová vizuální identita, vlastní abstraktní SVG symboly aktivit a navigace, mobilní úpravy a indikátor zbývajícího času. Symboly nejsou instruktážními ilustracemi. Formát dat se nemění.
