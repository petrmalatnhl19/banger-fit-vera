package cz.banger.fit.vera;

import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.graphics.Color;
import android.webkit.*;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import android.content.Intent;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;
import org.json.JSONTokener;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private static final int EXPORT_BACKUP = 6101, IMPORT_BACKUP = 6102;
    private static final int MAX_FILE = 3_000_000;
    private final ExecutorService backupIo = Executors.newSingleThreadExecutor();
    private JavaScriptReplyProxy pendingBackup;
    private String pendingEncrypted;
    private int pendingRequest;
    private boolean backupReading;
    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
            && uri.getPort() == -1 && uri.getPath() != null
            && uri.getPath().startsWith("/assets/www/");
    }
    private static WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",
            java.util.Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(23,16,34));
        root.setOnApplyWindowInsetsListener((view,insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            return insets;
        });
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(23,16,34));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        WebView.setWebContentsDebuggingEnabled(false);
        CookieManager.getInstance().setAcceptCookie(false);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!local(request.getUrl())) return blocked();
                WebResourceResponse response = loader.shouldInterceptRequest(request.getUrl());
                return response == null ? blocked() : response;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !local(request.getUrl());
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "BangerBackup",
                Collections.singleton("https://" + HOST),
                (view, message, origin, isMainFrame, reply) -> {
                    if (!isMainFrame || !"https".equals(origin.getScheme())
                        || !HOST.equals(origin.getHost())
                        || (origin.getPort() != -1 && origin.getPort() != 443)) return;
                    beginBackup(message.getData(), reply);
                });
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "BangerHealthStatus",
                Collections.singleton("https://" + HOST),
                (view, message, origin, isMainFrame, reply) -> {
                    if (!isMainFrame || !"https".equals(origin.getScheme())
                        || !HOST.equals(origin.getHost())
                        || (origin.getPort() != -1 && origin.getPort() != 443)) return;
                    if ("open".equals(message.getData())) {
                        if (hasWindowFocus() && !isFinishing() && !isDestroyed()) {
                            startActivity(new Intent(this, HealthPreviewActivity.class));
                        }
                        return;
                    }
                    if (!"status".equals(message.getData())) return;
                    String status = "unknown";
                    try {
                        int sdk = androidx.health.connect.client.HealthConnectClient.getSdkStatus(
                            this, "com.google.android.apps.healthdata");
                        if (sdk == androidx.health.connect.client.HealthConnectClient.SDK_AVAILABLE)
                            status = "available";
                        else if (sdk == androidx.health.connect.client.HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED)
                            status = "provider_update";
                        else if (sdk == androidx.health.connect.client.HealthConnectClient.SDK_UNAVAILABLE)
                            status = "unavailable";
                    } catch (Exception | LinkageError ignored) {
                        // Availability is optional and must never block the offline app.
                    }
                    try { reply.postMessage(status); } catch (Exception ignored) {}
                });
        }
        root.addView(web,new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        web.loadUrl("https://"+HOST+"/assets/www/index.html");
    }
    // Only the encrypted envelope crosses the bridge. No passwords or plaintext.
    private static JSONObject checkedEnvelope(String raw) throws Exception {
        if (raw == null || raw.length() > MAX_FILE) throw new IllegalArgumentException();
        JSONTokener tokener = new JSONTokener(raw);
        Object value = tokener.nextValue();
        if (!(value instanceof JSONObject) || tokener.nextClean() != 0) throw new IllegalArgumentException();
        JSONObject e = (JSONObject)value;
        Object rounds = e.opt("rounds");
        if (e.length() != 7 || !"banger-fit-vera-encrypted-v1".equals(e.opt("format"))
            || !"PBKDF2-SHA256".equals(e.opt("kdf")) || !"AES-GCM-256".equals(e.opt("cipher"))
            || !(rounds instanceof Number) || ((Number)rounds).doubleValue() != 600000
            || !(e.opt("salt") instanceof String) || !(e.opt("iv") instanceof String)
            || !(e.opt("data") instanceof String)) throw new IllegalArgumentException();
        String salt = e.getString("salt"), iv = e.getString("iv"), data = e.getString("data");
        if (!salt.matches("[A-Za-z0-9+/]{22}==") || !iv.matches("[A-Za-z0-9+/]{16}")
            || data.length() < 24 || data.length() > 2666688 || data.length() % 4 != 0
            || !data.matches("[A-Za-z0-9+/]+={0,2}")) throw new IllegalArgumentException();
        return e;
    }
    private void beginBackup(String raw, JavaScriptReplyProxy reply) {
        if (pendingBackup != null || isDestroyed()) return;
        try {
            if (raw == null || raw.length() > MAX_FILE) throw new IllegalArgumentException();
            JSONObject request = new JSONObject(raw);
            String mode = request.getString("mode");
            Intent intent;
            if ("export".equals(mode)) {
                pendingEncrypted = checkedEnvelope(request.getJSONObject("envelope").toString()).toString();
                pendingRequest = EXPORT_BACKUP;
                intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.setType("application/json");
                intent.putExtra(Intent.EXTRA_TITLE, "banger-fit-vera-zaloha.banger.json");
                intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            } else if ("import".equals(mode)) {
                pendingRequest = IMPORT_BACKUP;
                intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.setType("*/*"); // .banger files may have no recognized MIME type.
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } else {
                throw new IllegalArgumentException();
            }
            pendingBackup = reply;
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            startActivityForResult(intent, pendingRequest);
        } catch (Exception error) {
            pendingBackup = null;
            pendingEncrypted = null;
            pendingRequest = 0;
            sendBackupReply(reply, "error", null);
        }
    }
    private static void sendBackupReply(JavaScriptReplyProxy reply, String status, JSONObject envelope) {
        if (reply == null) return;
        try {
            JSONObject result = new JSONObject();
            result.put("status", status);
            if (envelope != null) result.put("envelope", envelope);
            reply.postMessage(result.toString());
        } catch (Exception ignored) {
            // The original document may have been destroyed; never log backup data.
        }
    }
    private void finishBackup(String status, JSONObject envelope) {
        JavaScriptReplyProxy reply = pendingBackup;
        pendingBackup = null;
        pendingEncrypted = null;
        pendingRequest = 0;
        backupReading = false;
        if (!isDestroyed()) sendBackupReply(reply, status, envelope);
    }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent result) {
        super.onActivityResult(requestCode, resultCode, result);
        if (pendingBackup == null || requestCode != pendingRequest || backupReading) return;
        if (resultCode != RESULT_OK) {
            finishBackup("cancelled", null);
            return;
        }
        Uri uri = result == null ? null : result.getData();
        if (uri == null || !"content".equals(uri.getScheme())) {
            finishBackup("error", null);
            return;
        }
        backupReading = true;
        final String encrypted = pendingEncrypted;
        pendingEncrypted = null;
        backupIo.execute(() -> {
            try {
                JSONObject restored = null;
                if (requestCode == EXPORT_BACKUP) {
                    if (encrypted == null) throw new IllegalStateException();
                    try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                        if (out == null) throw new IllegalStateException();
                        out.write(encrypted.getBytes(StandardCharsets.UTF_8));
                    }
                } else {
                    try (InputStream in = getContentResolver().openInputStream(uri);
                         ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                        if (in == null) throw new IllegalStateException();
                        byte[] buffer = new byte[8192];
                        int n;
                        while ((n = in.read(buffer)) != -1) {
                            if (out.size() + n > MAX_FILE) throw new IllegalArgumentException();
                            out.write(buffer, 0, n);
                        }
                        String raw = StandardCharsets.UTF_8.newDecoder()
                            .decode(ByteBuffer.wrap(out.toByteArray())).toString();
                        restored = checkedEnvelope(raw);
                    }
                }
                final JSONObject envelope = restored;
                runOnUiThread(() -> finishBackup("ok", envelope));
            } catch (Exception ignored) {
                runOnUiThread(() -> finishBackup("error", null));
            }
        });
    }
    @Override protected void onDestroy() {
        pendingBackup = null;
        pendingEncrypted = null;
        backupIo.shutdownNow();
        if (web != null) {
            ((ViewGroup)web.getParent()).removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
