# Android – přejímka vývojového APK

Datum: 15. 12. 2026. Toto není schválení finálního vydání.

## Ověřené sestavení
- Zdrojový commit: d006d9972e9c6dac1f33a07a4947cd2681dcb36e
- GitHub Actions run 49551593084: build a šest emulátorových scénářů úspěšné.
- Jednotkové testy: HealthAggregateReaderTest 7/7, HealthSourceLabelTest 5/5, bez chyb a přeskočení (XML artefakt 16883942951).
- APK archiv 16884063015: SHA-256 0d64381663d91e42a2c2aecf15c867757410f5ec380f37251a19078b521285ef; kontrola ZIP a vnitřního APK bez chyb, 16 ilustrací a 5 obrázků trenéra.
- Jde o vývojové debug APK, nikoli stabilně podepsané vydání.

## Před finálním vydáním
- Ověřit dostupnost a běžné ovládání na kompatibilním fyzickém telefonu.
- Ověřit skutečnou výměnu šifrované zálohy mezi webem a Androidem pouze s umělými údaji, včetně nesprávného hesla a zrušení systémového dialogu.
- Ověřit aktualizaci APK se zachováním místních údajů, se stejnou identitou a podpisem.
- Health Connect: jen dobrovolný jednorázový náhled vlastníka údajů; ověřit zamítnutí, odvolání oprávnění a zánik náhledu po odchodu z obrazovky. Není nutné sdílet osobní hodnoty.
- Garmin: ověřit skutečný zdroj a dostupnost podporovaných údajů. Nepovažovat chybějící údaje za nulové.
- Ověřit webové regresní testy a dostupnost ručních funkcí bez Health Connect.
- Vyřešit správu stabilního vydavatelského podpisu bez zveřejnění klíčů nebo hesel.
- Ponechat zdravotní údaje mimo adaptivní trénink, dokud není samostatně ověřena ochrana soukromí a bezpečnost. Žádné automatické zvyšování zátěže.

Původní webová produkce nebyla změněna. Automatické testy nenahrazují fyzické ověření.
