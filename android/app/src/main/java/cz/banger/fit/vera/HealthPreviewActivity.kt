package cz.banger.fit.vera

import android.os.Bundle
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.CheckBox
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

/**
 * Foreground-only preview. Explicit consent and a separate read button.
 * No disk, network, WebView messages, background work or saved health values.
 */
class HealthPreviewActivity : ComponentActivity() {
    private val provider = "com.google.android.apps.healthdata"
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var readJob: Job? = null
    private var foreground = false
    private var requesting = false
    private var generation = 0
    private lateinit var consent: CheckBox
    private lateinit var sleep: CheckBox
    private lateinit var activity: CheckBox
    private lateinit var permissionButton: Button
    private lateinit var readButton: Button
    private lateinit var status: TextView
    private lateinit var summary: TextView

    private val permissionLauncher = registerForActivityResult(
        PermissionController.createRequestPermissionResultContract()
    ) {
        requesting = false
        if (::status.isInitialized) {
            status.text = "Oprávnění byla zpracována. Pro náhled zvol Načíst souhrn."
            refreshButtons()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        val column = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            val p = (20 * resources.displayMetrics.density).toInt()
            setPadding(p,p,p,p)
        }
        fun text(value: String, size: Float = 16f): TextView =
            TextView(this).apply { text = value; textSize = size; isSaveEnabled = false }
                .also { column.addView(it) }
        fun check(value: String, id: String): CheckBox =
            CheckBox(this).apply { text = value; tag = id; isSaveEnabled = false }
                .also { column.addView(it) }
        fun button(value: String, id: String, action: () -> Unit): Button =
            Button(this).apply { text = value; tag = id; setOnClickListener { action() } }
                .also { column.addView(it) }
        text("Health Connect", 24f)
        text(HealthPrivacyActivity.POLICY)
        text("Garmin Connect: sdílení s Health Connect podporuje Android 14 a novější. Dostupnost jednotlivých údajů závisí na zdroji a oprávnění. Chybějící záznam neznamená nulovou aktivitu nebo nulový spánek.")
        consent = check("Souhlasím s jednorázovým náhledem vlastních údajů.", "health-consent")
        sleep = check("Spánek", "health-sleep")
        activity = check("Zaznamenané aktivity", "health-activity")
        permissionButton = button("Spravovat oprávnění", "health-permissions") { requestAccess() }
        readButton = button("Načíst souhrn", "health-read") { readPreview() }
        status = text("Zvol údaje, které chceš zobrazit.")
        summary = text("").apply { tag = "health-summary" }
        button("Zavřít", "health-close") { finish() }
        listOf(consent, sleep, activity).forEach {
            it.setOnCheckedChangeListener { _, _ ->
                clearPreview()
                refreshButtons()
            }
        }
        val scroll = ScrollView(this).apply {
            addView(column)
            setOnApplyWindowInsetsListener { view, insets ->
                view.setPadding(insets.systemWindowInsetLeft, insets.systemWindowInsetTop,
                    insets.systemWindowInsetRight, insets.systemWindowInsetBottom)
                insets
            }
        }
        setContentView(scroll)
        refreshButtons()
    }

    private fun available(): Boolean = try {
        HealthConnectClient.getSdkStatus(this, provider) == HealthConnectClient.SDK_AVAILABLE
    } catch (_: Exception) { false } catch (_: LinkageError) { false }

    private fun ready(): Boolean = foreground && !requesting && consent.isChecked &&
        (sleep.isChecked || activity.isChecked) && available()

    private fun refreshButtons() {
        val allowed = ready() && readJob?.isActive != true
        permissionButton.isEnabled = allowed
        readButton.isEnabled = allowed
    }

    private fun selectedPermissions(): Set<String> = buildSet {
        if (sleep.isChecked) add(HealthSyncPolicy.READ_SLEEP)
        if (activity.isChecked) add(HealthSyncPolicy.READ_EXERCISE)
    }

    private fun requestAccess() {
        if (!ready() || readJob?.isActive == true) return
        val permissions = selectedPermissions()
        if (permissions.isEmpty()) return
        clearPreview()
        requesting = true
        refreshButtons()
        try {
            permissionLauncher.launch(permissions)
        } catch (_: Exception) {
            requesting = false
            status.text = "Oprávnění se nepodařilo otevřít. Ruční funkce aplikace zůstávají dostupné."
            refreshButtons()
        }
    }

    private fun choice() = HealthAggregateReader.Choice(
        manualRequest = true, foreground = foreground, ownerConsent = consent.isChecked,
        sleep = sleep.isChecked, activity = activity.isChecked
    )

    private fun readPreview() {
        if (!ready() || readJob?.isActive == true) return
        clearPreview()
        val token = generation
        status.text = "Ověřuji oprávnění a načítám souhrn…"
        permissionButton.isEnabled = false
        readButton.isEnabled = false
        // Default dispatch queues execution after the job has been assigned.
        readJob = scope.launch(Dispatchers.Main) {
            try {
                val reader = HealthAggregateReader(HealthConnectClient.getOrCreate(this@HealthPreviewActivity, provider))
                val snapshot = reader.read({ choice() })
                if (!isActive || !foreground || !consent.isChecked || token != generation) return@launch
                fun line(label: String, observation: HealthAggregateReader.Observation?): String {
                    if (observation == null) return "$label: Nepovoleno nebo nevybráno."
                    val sec = observation.seconds ?: return "$label: Žádný dostupný záznam."
                    return "$label: ${sec / 3600} h ${(sec % 3600) / 60} min.\n" + HealthSourceLabel.describe(observation.sources)
                }
                summary.text = "Souhrn posledních 7 dní (není to cíl ani doporučení).\n" +
                    listOf(line("Spánek", snapshot.sleep), line("Aktivity", snapshot.activity)).joinToString("\n")
                status.text = "Náhled je pouze na této obrazovce. Neukládá se."
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (_: Exception) {
                if (foreground && token == generation) {
                    summary.text = ""
                    status.text = "Údaje nejsou dostupné nebo oprávnění již neplatí."
                }
            } finally {
                if (token == generation) {
                    readJob = null
                    refreshButtons()
                }
            }
        }
    }

    private fun clearPreview() {
        generation++
        readJob?.cancel()
        readJob = null
        summary.text = ""
    }

    override fun onResume() {
        super.onResume()
        foreground = true
        if (!available()) status.text = "Health Connect není dostupný nebo potřebuje aktualizaci."
        refreshButtons()
    }

    override fun onPause() {
        foreground = false
        clearPreview()
        refreshButtons()
        super.onPause()
    }

    override fun onDestroy() {
        scope.cancel()
        super.onDestroy()
    }
}
