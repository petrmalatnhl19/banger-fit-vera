# Android 3.6.0 – stav ověření a plán Health Connect 3.7.0

## Výchozí stav (15. 12. 2026)

- Vývojová větev: engineering/android-health-connect; produkční main zatím neslučovat.
- Android CI 49536994569: build a lint PASS, emulátor API 34 FAIL (ADB se odpojilo během prvního testu). Diagnostický artefakt 16878675930.
- Ve staženém archivu: ADB offline; host 15983 MiB RAM, 10367 MiB dostupných před testem; bez jednoznačného důkazu OOM hosta. Kernel obsahuje varování KVM Unhandled WRMSR(0xc0010007), samo o sobě neprokazuje příčinu.
- CI 49538138860 (9c87327437d36593fb2353f0d244663a00873e55): build PASS, čtyři nezávislé emulátorové úlohy v běhu/frontě v okamžiku zápisu. Žádné tvrzení o PASS bez dokončeného výsledku.
- Při selhání izolovaných testů rozlišit selhání infrastruktury a aserce; uchovat výsledky. Pokud se emulátor opakovaně odpojí, zvážit AOSP image nebo fyzické zařízení se syntetickými údaji. Nepovolovat reálný import ani produkční release před ověřením.

## Navazující implementační kontrakt 3.7.0 (zatím pouze plán)

1. Ověřit dostupnost Health Connect pomocí oficiálního SDK status API. Android 14+ používá systémovou komponentu, starší kompatibilní zařízení samostatnou aplikaci. Nedostupnost nesmí blokovat běžné offline funkce.
2. Po samostatném informovaném souhlasu vlastníka dat požadovat pouze čtení SleepSessionRecord a ExerciseSessionRecord; nejdříve ověřit, že přenos těchto konkrétních záznamů Garmin skutečně poskytuje. Žádné oprávnění k zápisu, historii nad standardní limit, pozadí, poloze, trasám, hmotnosti, složení těla, kaloriím ani citlivým doplňkovým metrikám.
3. Ručně spuštěná synchronizace, znovu ověřit oprávnění při každém čtení, lokální uložení minimálního souhrnu. Oddělit chybějící údaje od nulových hodnot. Zachovat původ, čas záznamu, čas importu a deduplikaci. Při chybě nezničit ruční údaje.
4. Výslovný stav propojení, poslední synchronizace, odvolání oprávnění a samostatná možnost odstranit importované záznamy. Žádný server ani automatické přidávání pohybu, žádná zdravotní diagnostika. Údaje zůstávají volitelné; odpočinek a subjektivní pohoda mají přednost.
5. Testy: nedostupný provider, zamítnutí/částečné schválení, odvolání, prázdný výsledek, duplicitní a překrývající se záznamy, chyba čtení, smazání, ruční funkce bez oprávnění. Pouze syntetické fixture; před reálným přístupem souhlas vlastníka. Nezaměňovat syntetický test s reálnou integrací Garmin.
6. Garmin Connect -> Health Connect -> lokální Banger Fit: nevynucovat heslo ani přímý přístup k účtu. Přesná dostupnost dat závisí na zařízení, verzi aplikací a oprávnění. ETA/VITAL BODY PLUS a tělesné metriky zůstávají mimo tuto etapu.

## Oficiální reference
- https://developer.android.com/health-and-fitness/health-connect/get-started
- https://developer.android.com/health-and-fitness/health-connect/migration/android-13-to-14
- https://developer.android.com/health-and-fitness/health-connect/features/sleep-sessions
- https://support.garmin.com/en-GB/?faq=JToBEy0jfe6pIygark2Ui5

Tento dokument nepřidává žádnou runtime závislost, oprávnění ani import zdravotních údajů. Implementace a ověření jsou samostatné kroky.
