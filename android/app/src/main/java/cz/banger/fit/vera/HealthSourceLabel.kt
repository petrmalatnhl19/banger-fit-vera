package cz.banger.fit.vera

/** Display provenance only from the actual aggregate response, never device guesses. */
internal object HealthSourceLabel {
    private const val GARMIN = "com.garmin.android.apps.connectmobile"
    private val packagePattern = Regex("[A-Za-z0-9_]+(\\.[A-Za-z0-9_]+)+")

    fun describe(sources: Set<String>): String {
        val known = sources.filter { it.length <= 200 && packagePattern.matches(it) }.sorted()
        if (known.isEmpty()) return "Zdroj není uveden."
        val labels = known.take(5).map { if (it == GARMIN) "Garmin Connect" else it }
        val suffix = if (known.size > 5) " a další" else ""
        return "Zdroj souhrnu: " + labels.joinToString(", ") + suffix +
            if (known.size != sources.size) " (některé zdroje nelze zobrazit)." else "."
    }
}
