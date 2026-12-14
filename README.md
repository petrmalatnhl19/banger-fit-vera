# BANGER FIT – VĚRA

Verze 0.1.0: samostatná česká mobilní wellness aplikace. Bez serveru, externích knihoven a sledování. Profil, plán, historie, 13 pohybových aktivit, časovač, dobrovolné hlasové pokyny a export/import. Nejde o zdravotnickou aplikaci. Cviky nejsou individuálně odborně posouzené. Ikony cviků jsou symboly, nikoli instruktážní animace.

## Spuštění
`python -m http.server 8000` v adresáři projektu. Otevři http://localhost:8000. Pro PWA na telefonu je nutné HTTPS. Na GitHub Pages zvol Settings → Pages → Deploy from a branch → main → / (root). Po zveřejnění ověř instalaci na skutečném zařízení. Při aktualizaci změň název cache v sw.js. Data zůstávají v prohlížeči; používej export pro zálohu.

## Testy
`node --check app.js` a `node --check sw.js`.
