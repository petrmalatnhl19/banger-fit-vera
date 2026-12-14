# BANGER FIT – VĚRA

Verze 1.8.0: samostatná česká mobilní wellness aplikace. Bez serveru, externích knihoven a sledování. Profil, plán, historie, 16 položek knihovny pohybu, časovač, dobrovolné hlasové pokyny a export/import. Nejde o zdravotnickou aplikaci. Cviky nejsou individuálně odborně posouzené. Ikony cviků jsou symboly, nikoli instruktážní animace.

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

## 0.6.0
Dobrovolný lokální deník nálady, pocitu po spánku a poznámek, inspirace na jídlo a regeneraci. Bez kalorických cílů. Deník je součástí exportu, importu a celkového resetu; staré zálohy bez deníku se normalizují na prázdný deník. Limit 1000 dnů, 500 znaků na poznámku, na obrazovce 14 starších záznamů.

## 0.7.0
Přehled tohoto týdne, měsíce a celé historie; souhrn skutečných záznamů nálady a pocitu po spánku, poznámky z deníku a stránkovaná historie aktivit. Bez skóre výkonu, žebříčků nebo povinných cílů. Chybějící záznamy se nehodnotí. Formát lokálních dat zůstává stejný.

## 0.8.0
Lokální zrcadlo posledního úspěšného zápisu (nikoli historie verzí), potvrzení obnovy po poškození primárních dat, blokace automatického přepisu nečitelných záznamů a detekce změny v jiné kartě před zápisem. Zrcadlo se maže při resetu a před novým zápisem. Kopie není nezávislá na úložišti prohlížeče; export mimo prohlížeč zůstává důležitý. PWA používá verzovaný cache-first shell, nový worker přebírá řízení po zavření starých klientů. Skutečné offline nasazení je nutné ověřit na zařízení.
Při obnově z jediné čitelné kopie se tato kopie ponechá až do úspěšného zápisu hlavního záznamu.

## 0.9.0
Vlastní týdenní plán s volbou aktivity nebo volna pro každý den. Starší zálohy jsou kompatibilní a jejich rozložení se zachová. Volitelný český hlas s opakováním pokynu využívá pouze místní hlas, pokud ho zařízení nabízí; textový popis funguje vždy. Instruktážní animace nejsou součástí tohoto vydání.

## 1.0.0-rc.1
Kandidát stabilního vydání. Přidán [uživatelský návod](USER-GUIDE.md) a CI pro statické kontroly, regresní testy v Node.js a prohlížečové testy Chromium přes Playwright. GitHub Pages stále nasazuje z main nezávisle na CI. Úspěch skutečných CI běhů musí být ověřen; samotná přítomnost workflow neprokazuje funkčnost. Bez synchronizace a odborně ověřených animací.

## 1.0.0
První webové vydání po ověření RC1. [CI RC1](https://github.com/petrmalatnhl19/banger-fit-vera/actions/runs/49253250401): statické kontroly PASS, 60/60 Node regresních kontrol, 9/9 Chromium kontrol včetně offline načtení. [Nasazení RC1](https://github.com/petrmalatnhl19/banger-fit-vera/actions/runs/49253246587): success. Vydání mění označení verze, cache a dokumentaci, nikoli funkční logiku. Nový CI běh a nasazení se ověřují samostatně. Fyzický telefon, instalace a skutečný český hlas dosud nebyly ověřeny; cloudová synchronizace ani odborně ověřené animace nejsou zahrnuty. GitHub Pages z main není blokován výsledkem CI.

## 1.1.0
Vyhledávání v knihovně bez ohledu na diakritiku, kombinace hledání s kategoriemi, přehled prostředí a pomůcek u všech 13 existujících položek a rozbalitelné popisy před zahájením. Bez změny tréninkových časů nebo datového formátu. Odborně ověřené vizuální ukázky zatím nejsou zahrnuty.

## 1.2.0
Tři nové volitelné položky knihovny (dlaně, zápěstí, předloktí), oblíbené položky s filtrem a bezpečným lokálním ukládáním v profilu. Oblíbené jsou zahrnuty do záloh, starší zálohy jsou kompatibilní. Tréninkové sestavy ani délky nejsou změněné. Odborně ověřené animace zatím nejsou zahrnuty.

## 1.3.0
Dobrovolné úvodní nastavení prostředí (doma, venku, bez preference), změna v profilu a rychlé odkazy z hlavní obrazovky na odpovídající filtr knihovny a oblíbené položky. Preference nemění tréninkovou zátěž ani plán. Starší zálohy jsou kompatibilní. Bez nové serverové služby či přenosu dat.

## 1.4.0
Sjednocený fialový vizuální systém, značka se SVG symbolem, datum na hlavní obrazovce, nové karty a navigace, vylepšené kontrasty a ovládání na malých displejích. Respektuje nastavení omezeného pohybu. Bez změny datového formátu nebo tréninkových sestav. CI doplněno o šířky 320, 390 a 768 px a režim omezeného pohybu; výsledek nového CI je třeba ověřit.

## 1.5.0
Přenosná heslem chráněná záloha: Web Crypto, AES-256-GCM, PBKDF2-SHA256 (600 000 iterací), náhodná sůl a IV. Heslo ani nešifrovaný obsah se nepřenášejí. Import vyžaduje platný formát, autentizované dešifrování, validaci dat a potvrzení. Místní data zůstávají nešifrovaná. Cloudová synchronizace zatím není nasazená; viz CLOUD-SECURITY.md. Testy skutečného šifrování jsou součástí nového Chromium CI, jeho výsledek je nutné ověřit.

## 1.6.0
Lokální trenérka: seznam pomůcek před aktivitou, dobrovolná kratší pětiminutová varianta (nemění uložený plán), pomůcky u aktuální části a možnost ručně zahajovat následující části. Bez navýšení zátěže. Supabase a automatická cloudová synchronizace nejsou součástí aktuálního směru projektu; šifrované ruční zálohy zůstávají. Formát dat beze změny.

## 1.7.0
Přepracovaná domovská obrazovka podle snímků telefonu: kompaktní záhlaví, grafika hlavní karty, menší kalendář, rychlé odkazy a dobrovolný výběr nálady přímo do deníku. Tři volby odpovídají existujícímu datovému formátu; poznámky a spánek se zachovají. Preference jsou v profilu. Bez nové databáze nebo změny tréninkového plánu.

## 1.7.1
Doladění domovské obrazovky podle snímků telefonu: ozubené kolečko, fialové SVG nálady, rozbalitelný detail dne v týdenním kalendáři, jednotná dekorativní grafika čtyř druhů pohybu a volna, české datum bez automatické kapitalizace. Grafika není instruktážní animace. Data a plán se nemění.

## 1.8.0
Redesign Tréninku: oddělené přepínání Aktivity/Knihovna, kompaktní karty s rozbalením, grafické ukazatele energie, jednotné dekorativní ikony a stručný přehled pomůcek v knihovně. Zachované vyhledávání, filtry, oblíbené, ochrana při bolesti, časovač a místní data. Knihovna má stále 16 položek, bez změny délky či náročnosti aktivit.

## 1.8.1
Okamžité vyhledávání bez ztráty fokusu, 16 unikátních dekorativních SVG symbolů, jemné barvy kategorií, oblíbené přímo na kartě a větší symbol v detailu. Počet výsledků se zobrazuje pouze jednou v knihovně. Bez změny tréninkového plánu nebo dat. Symboly nejsou instruktážní ilustrace.
