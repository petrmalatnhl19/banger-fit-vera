# Archiv návrhu cloudové infrastruktury – neaktivní

Stav 1.5.0: pouze lokální aplikace a volitelný šifrovaný přenosný soubor. Žádné cloudové přihlašování, synchronizace ani přenos wellness záznamů. Existující projekt databáze se nepoužívá.

Před aktivací:
- Samostatný schválený projekt s vlastním uživatelským účtem; ověřené náklady a region. Žádné sdílení s jinou aplikací.
- Výslovný opt-in, oddělení účtů a zařízení; žádný automatický upload lokální historie po přihlášení.
- Pouze veřejný klientský klíč, žádné administrátorské tajemství ve frontendu. Přístupová pravidla po jednotlivých uživatelích, zakázaný anonymní přístup.
- Navrhnout synchronizaci pouze šifrovaného obsahu, s ověřením konfliktů a výslovným výběrem při obnově. Zvážit samostatný návrh správy klíčů a obnovy. Nepoužívat bez bezpečnostní revize.
- Ověřit dvě testovací identity, zákaz cizího přístupu, smazání cloudové kopie, odhlášení, obnovu na druhém zařízení a offline režim. Používat syntetické záznamy, ne skutečný deník.

Teprve poté lze aktivovat synchronizaci. Ručně vytvořený šifrovaný soubor z verze 1.5.0 není automatická synchronizace.

## Rozhodnutí 1.6.0
Aktuální směr je lokální aplikace bez Supabase. Návrh výše je archiv, nikoli plán aktivního nasazení. Pro přenos mezi zařízeními zůstává ruční šifrovaná záloha.
