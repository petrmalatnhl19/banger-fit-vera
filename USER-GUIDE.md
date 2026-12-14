# Jak používat BANGER FIT – VĚRA

Aplikace je dobrovolná pomůcka pro pohyb a pohodu, nikoliv lékařská služba.

1. Otevři https://petrmalatnhl19.github.io/banger-fit-vera/ v prohlížeči.
2. V Profilu zvol oslovení, délku aktivity a případné hlasové pokyny.
3. V Plánu si vyber oblíbené aktivity nebo volno pro jednotlivé dny.
4. V Tréninku vyber aktivitu podle pocitu. Časovač můžeš spustit, zastavit, přeskočit část nebo ukončit. Při bolesti či neobvyklých potížích necvič.
5. Na obrazovce Dnes otevři Můj deník a návyky, pokud si chceš zaznamenat pocity.
6. V Pokroku najdeš souhrny uložených záznamů.

## Přidání na plochu

V mobilním Chrome použij nabídku prohlížeče a možnost instalace aplikace nebo přidání na plochu (dostupnost závisí na zařízení). V Safari použij Sdílet → Přidat na plochu. První načtení vyžaduje internet. Pro aktualizaci zavři všechny otevřené instance a znovu aplikaci otevři s připojením.

## Soukromí a záloha

Záznamy jsou uloženy v prohlížeči, ne v GitHubu. Export z Profilu si ulož na bezpečné místo. Při vymazání dat prohlížeče zanikne hlavní záznam i místní kopie. Import nahrazuje existující záznamy až po potvrzení. Místní úložiště není šifrovaný trezor; na sdíleném zařízení může být dostupné dalším uživatelům.

## Stav vydání

1.4.0 – sjednocený fialový vzhled, dobrovolné preference prostředí a rychlé odkazy z hlavní obrazovky. Knihovna má 16 položek, vyhledávání a oblíbené položky. Základ 1.0.0 prošel automatickými regresními a Chromium testy. Skutečné mobilní zařízení, instalaci, hlas a použitelnost je stále nutné ověřit. Cloudová synchronizace ani odborně ověřené animace nejsou zahrnuty.

## Šifrovaná přenosná záloha (1.5.0)
V Profilu zvol samostatné heslo nejméně 14 znaků, bezpečně si ho ulož a vytvoř šifrovaný soubor. Pro obnovu vyber tento soubor, zadej stejné heslo a potvrď nahrazení místních údajů. Zapomenuté heslo nelze obnovit. Soubor si můžeš bezpečně uložit mimo prohlížeč; cloudový účet zatím není aktivní. Běžné místní úložiště zůstává nešifrované.

## Pohodlnější trénink (1.6.0)
Před aktivitou se zobrazí pomůcky a čas. Můžeš zvolit kratší variantu, aniž se změní profil. V časovači lze zapnout pauzu po každé části. Novou část spustíš až podle vlastního pocitu. Aplikace zůstává bez cloudového účtu a bez Supabase.

## Nová sekce Dnes (1.7.0)
Náladu lze zaznamenat přímo na domovské obrazovce. Zrušení nálady neodstraní poznámku ani údaj o spánku. Rychlé odkazy vedou do deníku, oblíbených, relaxace a plánu. Preference najdeš v profilu přes ikonu nastavení.

## Detaily domovské obrazovky (1.7.1)
Klepnutím na den v kalendáři otevřeš přehled plánované aktivity a případných záznamů. Opakovaným klepnutím nebo křížkem jej zavřeš. Zobrazení nemění plán ani automaticky nespouští aktivitu.

## Nová sekce Trénink (1.8.0)
Přepínačem nahoře zvol Aktivity nebo Knihovnu. V Aktivitách je kontrola energie a bolesti, klepnutím na kartu otevřeš přípravu. Knihovna má vyhledávání, filtry a rozbalitelné karty s pomůckami. Zkratky z domovské obrazovky otevřou příslušnou kategorii přímo.

## Knihovna 1.8.1
Výsledky se mění při psaní. Hvězdička vedle karty přidává nebo odebírá oblíbené, šipka rozbaluje popis. Kategorie mají vlastní jemné odstíny.

## Týdenní plán 1.9.0
Přehled sedmi dnů používá stejné ilustrace jako Trénink. Dnešní den je zvýrazněný a případné záznamy jsou zobrazené odděleně od plánu. Chceš-li změnit opakující se týdenní rozpis, rozbal Upravit týdenní plán a potvrď Uložit plán. Délka se mění v Profilu. Odpočinek zůstává plnohodnotnou volbou.

## Pokrok a deník 2.0.0
Přehled obsahuje samostatné karty nálady, pocitu po spánku, posledních poznámek a historie pohybu s ilustracemi. Období lze přepnout na týden, měsíc nebo celou historii. Chybějící záznamy se nehodnotí. Záznamy jsou dobrovolné, žádná skóre ani cílové hodnoty nejsou přidány.

## Profil 2.1.0
Osobní karta a nastavení zůstávají na hlavní obrazovce Profilu. Běžné i šifrované zálohy a smazání místních dat najdeš v rozbalitelné sekci Soukromí a zálohy. Pokud aplikace nalezne obnovitelnou místní kopii, sekce se otevře automaticky. Exportované soubory musíš případně odstranit samostatně. Bez účtu a bez cloudové databáze.

## Spolehlivost 2.2.0
Při neúspěšném zápisu profilu zůstává původní nastavení a aplikace zobrazí chybu. Běžný import ověřuje, že uživatel mezitím nepřešel jinam ani nezměnil data. Neplatný soubor ani zrušený import nenahradí záznamy. Aktualizovány prohlížečové testy rozbalitelného bloku záloh.

## Trenér 3.0.0
Na obrazovce Dnes nebo v Profilu otevři Můj trenér. Pět dobrovolných otázek lze zodpovědět nebo přeskočit. Odpovědi se uloží pouze po potvrzení, zůstávají místně a jsou součástí exportu. Lze je upravit či odstranit. Dotazník není posouzení kondice a nemění plán ani tréninkovou zátěž. Generování plánu a adaptace nejsou v této verzi součástí.

## Seznamovací aktivity 3.1.0
V centru Můj trenér je dobrovolný přehled čtyř běžných druhů pohybu. Zaznamenává pouze vlastní dosavadní zkušenosti, nikoliv výkon, počet opakování nebo kondici. Každou položku lze vynechat. Záznamy se ukládají lokálně, jsou součástí záloh a lze je samostatně odstranit. Uložení nemění plán ani tréninkovou zátěž.

## Osobní plán 3.2.0
Po uložení dotazníku trenér zobrazí návrh opakujícího se týdenního rozpisu. Využívá pouze stávající dny, preference prostředí a pohybu, zkušenosti a časovou volbu. Nezvyšuje délku ani počet dnů. Při nepohodlí nebo zaznamenané bolesti nabízí odpočinek. Návrh lze upravit nebo odmítnout; změna plánu a případné zkrácení preferované délky nastanou jen po výslovném potvrzení. Nejde o zdravotní posouzení.

## Adaptivní trenér 3.3.0
Dnešní doporučení využívá aktuální energii, záznam bolesti, dnešní náladu a pocit po spánku, dnešní zpětnou vazbu a uložené preference. Týdenní návrh navíc vynechává aktivity s nepohodlím zaznamenaným během posledních 14 kalendářních dnů. Chybějící údaje nejsou hodnoceny. Trenér neprovádí zdravotní posouzení, nezvyšuje zátěž a nemění plán bez potvrzení. Původní kalendář zůstává zachovaný i při doporučení odpočinku na Dnes.

## Trenérské centrum 3.4.0
Na Dnes je trenér první kartou a nálada je její součástí. Dnešní doporučení používá stejná pravidla jako centrum trenéra. V centru jsou oddělené podsekce Přehled, Osobní plán, Preference a Zkušenosti. Návrh upřednostní oblíbenou aktivitu na jednom stávajícím dni a zachová další vhodné naplánované druhy pohybu. Nepřidává dny ani délku. Ilustrace návrhu reagují na výběr. Používá se nový grafický znak trenéra, nikoliv nový portrét.

## Trenérské centrum 3.4.1
Rozpracovaný návrh zůstává při přepínání podsekcí trenéra v paměti. Při změně vstupních údajů se neplatný návrh nepoužije. Tlačítko Obnovit původní návrh ruší rozpracované změny. Opuštění trenéra nebo obnovení stránky neuložené změny zruší. Uložení vyžaduje potvrzení.
