package cz.banger.fit.vera;

import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class AndroidSmokeTest {
    private static WebView web(View view) {
        if (view instanceof WebView) return (WebView)view;
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup)view;
            for (int i=0;i<group.getChildCount();i++) {
                WebView found = web(group.getChildAt(i));
                if (found != null) return found;
            }
        }
        return null;
    }
    private static String js(ActivityScenario<MainActivity> scenario, String script) throws Exception {
        CountDownLatch done = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        scenario.onActivity(activity -> {
            WebView view = web(activity.findViewById(android.R.id.content));
            assertNotNull(view);
            view.evaluateJavascript(script, value -> { result.set(value); done.countDown(); });
        });
        assertTrue("WebView response timeout", done.await(10, TimeUnit.SECONDS));
        return result.get();
    }
    private static void waitTrue(ActivityScenario<MainActivity> scenario, String expression) throws Exception {
        long end = android.os.SystemClock.elapsedRealtime() + 45000;
        while (android.os.SystemClock.elapsedRealtime() < end) {
            if ("true".equals(js(scenario, expression))) return;
            Thread.sleep(250);
        }
        fail("WebView assertion timed out: " + expression);
    }
    private static void ready(ActivityScenario<MainActivity> scenario) throws Exception {
        waitTrue(scenario, "document.readyState==='complete' && document.querySelectorAll('#nav button').length===5 && typeof encryptBackup==='function'");
    }
    private static void verifyHealthSyncPolicy() {
        var grants = new java.util.HashSet<String>();
        grants.add(HealthSyncPolicy.READ_SLEEP);
        var scope = HealthSyncPolicy.allowed(true, true, true, true, true, grants);
        assertTrue(scope.sleep);
        assertFalse(scope.exercise);
        for (boolean[] gate : new boolean[][]{{false,true,true},{true,false,true},{true,true,false}}) {
            scope = HealthSyncPolicy.allowed(gate[0], gate[1], gate[2], true, true, grants);
            assertFalse(scope.sleep);
            assertFalse(scope.exercise);
        }
        grants.clear();
        scope = HealthSyncPolicy.allowed(true, true, true, true, true, grants);
        assertFalse(scope.sleep);
        assertFalse(scope.exercise);
        grants.add(HealthSyncPolicy.READ_EXERCISE);
        scope = HealthSyncPolicy.allowed(true, true, true, true, false, grants);
        assertFalse(scope.exercise);
        var end = java.time.Instant.parse("2026-01-08T00:00:00Z");
        var start = HealthSyncPolicy.windowStart(end);
        assertEquals(java.time.Instant.parse("2026-01-01T00:00:00Z"), start);
        assertNull(HealthSyncPolicy.checkedDurationSeconds(null, start, end));
        assertEquals(Long.valueOf(0), HealthSyncPolicy.checkedDurationSeconds(java.time.Duration.ZERO, start, end));
        assertEquals(Long.valueOf(3600), HealthSyncPolicy.checkedDurationSeconds(java.time.Duration.ofHours(1), start, end));
        for (var invalid : new java.time.Duration[]{java.time.Duration.ofSeconds(-1), java.time.Duration.ofDays(8)}) {
            try {
                HealthSyncPolicy.checkedDurationSeconds(invalid, start, end);
                fail("Invalid aggregate accepted");
            } catch (IllegalArgumentException expected) {}
        }
        try {
            HealthSyncPolicy.checkedDurationSeconds(null, end, start);
            fail("Invalid window accepted");
        } catch (IllegalArgumentException expected) {}
    }
    @Test public void healthAvailabilityPermissionBoundary() throws Exception {
        verifyHealthSyncPolicy();
        android.content.Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        android.content.pm.PackageInfo info = context.getPackageManager().getPackageInfo(
            context.getPackageName(), android.content.pm.PackageManager.GET_PERMISSIONS);
        java.util.Set<String> healthPermissions = new java.util.HashSet<>();
        if (info.requestedPermissions != null) {
            for (String permission : info.requestedPermissions) {
                if (permission.startsWith("android.permission.health.")) healthPermissions.add(permission);
                assertFalse("Unexpected internet permission", permission.equals("android.permission.INTERNET"));
            }
        }
        assertEquals(new java.util.HashSet<>(java.util.Arrays.asList(
            HealthSyncPolicy.READ_SLEEP, HealthSyncPolicy.READ_EXERCISE)), healthPermissions);
        try (ActivityScenario<HealthPreviewActivity> preview = ActivityScenario.launch(HealthPreviewActivity.class)) {
            preview.onActivity(activity -> {
                android.view.View root = activity.findViewById(android.R.id.content);
                android.widget.CheckBox consent = root.findViewWithTag("health-consent");
                android.widget.CheckBox sleep = root.findViewWithTag("health-sleep");
                android.widget.Button read = root.findViewWithTag("health-read");
                android.widget.Button permissions = root.findViewWithTag("health-permissions");
                android.widget.TextView summary = root.findViewWithTag("health-summary");
                assertFalse(consent.isChecked());
                assertFalse(read.isEnabled());
                assertFalse(permissions.isEnabled());
                sleep.setChecked(true);
                assertFalse(read.isEnabled());
                assertFalse(permissions.isEnabled());
                assertEquals("", summary.getText().toString());
                consent.setChecked(true);
                consent.setChecked(false);
                assertFalse(read.isEnabled());
                assertFalse(permissions.isEnabled());
                assertEquals("", summary.getText().toString());
            });
        }
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario);
            js(scenario, "document.querySelector('[data-page=profile]').click()");
            waitTrue(scenario, "!!document.querySelector('#health-status-check') && !document.querySelector('#health-status-check').disabled");
            js(scenario, "document.querySelector('#health-status-check').click()");
            waitTrue(scenario, "['Health Connect je dostupný. Údaje se načtou pouze na tvůj pokyn.','Health Connect chybí nebo potřebuje aktualizaci.','Health Connect není v tomto zařízení dostupný.'].includes(document.querySelector('#health-status-result')?.textContent)");
        }
    }
    @Test public void offlineShellAndProfile() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario);
            assertEquals("true", js(scenario, "location.origin==='https://appassets.androidplatform.net' && isSecureContext && encryptionAvailable()"));
            assertEquals("true", js(scenario, "nativeBackupAvailable()"));
            // The pause is a voluntary recommendation override, not a stored plan change.
            js(scenario, "window.__beforeCoachPause=JSON.stringify(state);window.__beforePauseStorage=JSON.stringify(Object.entries(localStorage).sort());");
            waitTrue(scenario, "!!document.querySelector('[data-act=coachpause]')");
            js(scenario, "document.querySelector('[data-act=coachpause]').click()");
            waitTrue(scenario, "coachPauseDay===localDay() && !!document.querySelector('[data-act=coachunpause]') && !document.querySelector('[data-act=preparecoach]')");
            assertEquals("true", js(scenario, "JSON.stringify(state)===window.__beforeCoachPause && JSON.stringify(Object.entries(localStorage).sort())===window.__beforePauseStorage"));
            js(scenario, "document.querySelector('[data-act=\\\"page:coach\\\"]').click()");
            waitTrue(scenario, "page==='coach' && !!document.querySelector('[data-act=coachunpause]')");
            assertEquals("true", js(scenario, "!document.querySelector('[data-act=preparecoach]')"));
            js(scenario, "document.querySelector('[data-act=coachunpause]').click()");
            waitTrue(scenario, "coachPauseDay===null && !!document.querySelector('[data-act=coachpause]')");
            assertEquals("true", js(scenario, "JSON.stringify(state)===window.__beforeCoachPause && JSON.stringify(Object.entries(localStorage).sort())===window.__beforePauseStorage"));
            js(scenario, "document.querySelector('[data-act=coachpause]').click()");
            scenario.recreate();
            ready(scenario);
            waitTrue(scenario, "coachPauseDay===null && !!document.querySelector('[data-act=coachpause]')");
            js(scenario, "document.querySelector('[data-page=profile]').click()");
            waitTrue(scenario, "!!document.querySelector('#encryptedform') && !document.querySelector('#importfile')");
            assertEquals("true", js(scenario, "document.documentElement.scrollWidth <= innerWidth+2"));
        }
    }
    @Test public void encryptedFormatRoundTripAndWrongPassword() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario);
            js(scenario, "window.__androidCrypto='pending'; (async()=>{try{const synthetic=JSON.parse(JSON.stringify(state));synthetic.profile.name='SYNTHETIC ANDROID';const pass='synthetic-test-password';const e=await encryptBackup(synthetic,pass);const restored=await decryptBackup(e,pass);let bad=false;try{await decryptBackup(e,'incorrect-test-password')}catch{bad=true}window.__androidCrypto=validEnvelope(e)&&restored.profile.name==='SYNTHETIC ANDROID'&&bad?'pass':'fail'}catch{window.__androidCrypto='fail'}})();");
            waitTrue(scenario, "window.__androidCrypto==='pass'");
        }
    }
    @Test public void localStorageSurvivesActivityRecreation() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario);
            js(scenario, "localStorage.setItem('__banger_android_test','synthetic')");
            scenario.recreate();
            ready(scenario);
            assertEquals("true", js(scenario, "localStorage.getItem('__banger_android_test')==='synthetic'"));
            js(scenario, "localStorage.removeItem('__banger_android_test')");
        }
    }
    @Test public void seedUpgradeFixture() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario);
            assertEquals("true", js(scenario, "(()=>{state.profile.name='SYNTHETIC UPGRADE';state.profile.duration=10;state.profile.favorites=['breath'];state.notes='synthetic upgrade fixture';return save()&&localStorage.getItem(KEY)===localStorage.getItem(BACKUP_KEY)})()"));
        }
    }
    @Test public void verifyUpgradeFixture() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario);
            assertEquals("true", js(scenario, "state.profile.name==='SYNTHETIC UPGRADE'&&state.profile.duration===10&&state.profile.favorites.includes('breath')&&state.notes==='synthetic upgrade fixture'&&storageKind==='primary'&&localStorage.getItem(KEY)===localStorage.getItem(BACKUP_KEY)"));
            assertEquals(390L, InstrumentationRegistry.getInstrumentation().getTargetContext().getPackageManager().getPackageInfo("cz.banger.fit.vera",0).getLongVersionCode());
            js(scenario, "document.querySelector('[data-page=profile]').click()");
            waitTrue(scenario, "document.querySelector('.profile-about .pill')?.textContent==='Verze 3.9.0-dev'");
        }
    }
    @Test public void malformedNativeRequestRejected() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario);
            js(scenario, "window.__androidInvalid='pending'; nativeBackupRequest('export',{format:'invalid'}).then(()=>window.__androidInvalid='fail',()=>window.__androidInvalid='pass');");
            waitTrue(scenario, "window.__androidInvalid==='pass'");
        }
    }
}
