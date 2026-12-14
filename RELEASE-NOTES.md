# BANGER FIT – VĚRA

## 3.5.0 — BANGER COACH

- Dnes a trenérské centrum používají společné vysvětlené doporučení. Pět lokálních WebP ilustrací trenérky funguje i offline.
- V části „Co o mně trenér ví“ lze jednotlivě spravovat preference, zkušenosti a zpětnou vazbu. Týdenní ohlédnutí používá záznamy aktivit, deník a datum změny nastavení. Starší zálohy historii změn neobsahují.
- Návrh tréninku dodržuje původní počet dní a časový limit. Změny rozpisu vyžadují potvrzení.

## 1.0.0

První webové vydání. Česká, mobilní, lokální wellness aplikace: osobní plán, časovač, knihovna pohybu, deník, přehledy a záloha.

### Ověřený základ RC1
- GitHub Actions [49253250401](https://github.com/petrmalatnhl19/banger-fit-vera/actions/runs/49253250401): statické kontroly úspěšné; 60/60 regresních kontrol a 9/9 testů Chromium s mobilním viewportem. Offline načtení a export/import prošly.
- GitHub Pages [49253246587](https://github.com/petrmalatnhl19/banger-fit-vera/actions/runs/49253246587): úspěšné nasazení.
- Verze 1.0.0 mění pouze označení, cache a dokumentaci. Vlastní CI a produkční běh musí být potvrzeny nezávisle.

### Zbývající ruční validace vydání 1.0.0
- Android Chrome a případně iOS Safari: instalace na plochu, otevření offline, aktualizace po zavření všech instancí.
- Dostupnost místního českého hlasu a čitelnost na fyzickém telefonu.
- Před použitím zálohy ověřit bezpečné uložení exportu; lokální kopie nepřežije vymazání dat prohlížeče.

Bez cloudové synchronizace a odborně ověřených instruktážních animací. Nejde o zdravotnickou službu.
