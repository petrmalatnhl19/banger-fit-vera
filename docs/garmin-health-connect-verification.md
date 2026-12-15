# Garmin Connect – ověření kompatibility

Stav k 15. 12. 2026. Jedná se o vývojový náhled, nikoli ověřený přenos z fyzických hodinek.

Garmin oficiálně uvádí jednosměrné sdílení z Garmin Connect do Health Connect na Androidu 14 a novějším po synchronizaci hodinek. Mezi uváděnými údaji jsou fáze spánku. Přenos typu ExerciseSessionRecord a agregace EXERCISE_DURATION_TOTAL není ve zveřejněném seznamu výslovně potvrzen. Ani přesný formát SleepSessionRecord není v seznamu doložen. Obojí je nutné ověřit na zařízení se souhlasem vlastníka údajů.

BANGER FIT žádá pouze READ_SLEEP a READ_EXERCISE, nic nezapisuje do Health Connect. Souhrn vzniká pouze po explicitním souhlasu a ručním načtení, v popředí, bez trvalého ukládání a bez předání trenérovi. Žádné tělesné metriky ani další oprávnění.

## Přejímací kontrola na fyzickém telefonu
- Android 14+, aktuální Garmin Connect, synchronizované kompatibilní hodinky.
- V Health Connect povolit pouze sdílení vybraných podporovaných údajů z Garmin Connect, s vědomím vlastníka.
- V BANGER FIT otevřít Profil / Propojená zařízení a ověřit dostupnost.
- Vlastník může vybrat spánek, případně zaznamenané aktivity a samostatně povolit čtení v systémovém dialogu. Načtení vyžaduje další ruční pokyn.
- Zkontrolovat, zda se zobrazí skutečný zdroj agregace Garmin Connect, jiný zdroj, více zdrojů nebo informace o chybějícím záznamu. Nezaměňovat údaje jiného poskytovatele za Garmin. Pro tento test není potřeba sdílet osobní hodnoty.
- Odvolat souhlas nebo opustit obrazovku a ověřit vymazání náhledu; odebrat systémové oprávnění a znovu ověřit přístup.
- Pokud záznamy aktivit Garmin neposkytuje, ponechat ruční funkce. Nepřidávat další oprávnění ani neoficiální přístup k účtu.

## Oficiální zdroje
- https://support.garmin.com/en-GB/?faq=JToBEy0jfe6pIygark2Ui5
- https://developer.android.com/health-and-fitness/health-connect/aggregate-data
- https://play.google.com/store/apps/details?id=com.garmin.android.apps.connectmobile

Přesná generace hodinek a fyzická kompatibilita zatím nepotvrzeny.
