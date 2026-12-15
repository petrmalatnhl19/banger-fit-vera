package cz.banger.fit.vera;

import android.webkit.WebView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class AndroidDiagnosticTest {
    @Test public void runnerWithoutWebView() throws Exception {
        android.util.Log.i("BangerDiagnostic", "runner-only start");
        assertEquals("cz.banger.fit.vera",
            InstrumentationRegistry.getInstrumentation().getTargetContext().getPackageName());
        Thread.sleep(70000);
        android.util.Log.i("BangerDiagnostic", "runner-only done");
    }
    @Test public void minimalWebView() throws Exception {
        android.util.Log.i("BangerDiagnostic", "minimal webview start");
        var instrumentation = InstrumentationRegistry.getInstrumentation();
        var result = new AtomicReference<String>();
        var viewRef = new AtomicReference<WebView>();
        var done = new CountDownLatch(1);
        try {
            instrumentation.runOnMainSync(() -> {
                WebView web = new WebView(instrumentation.getTargetContext());
                viewRef.set(web);
                web.getSettings().setJavaScriptEnabled(true);
                web.setWebViewClient(new android.webkit.WebViewClient() {
                    @Override public void onPageFinished(WebView v, String url) {
                        v.evaluateJavascript("document.getElementById('probe').textContent",
                            value -> { result.set(value); done.countDown(); });
                    }
                });
                web.loadDataWithBaseURL("https://appassets.androidplatform.net/",
                    "<html><body><p id='probe'>synthetic-ok</p></body></html>",
                    "text/html", "UTF-8", null);
            });
            assertTrue("Minimal WebView callback timeout", done.await(30, TimeUnit.SECONDS));
            assertEquals("\"synthetic-ok\"", result.get());
            android.util.Log.i("BangerDiagnostic", "minimal webview callback passed");
            Thread.sleep(70000);
        } finally {
            instrumentation.runOnMainSync(() -> {
                WebView web = viewRef.get();
                if (web != null) web.destroy();
            });
        }
    }
}
