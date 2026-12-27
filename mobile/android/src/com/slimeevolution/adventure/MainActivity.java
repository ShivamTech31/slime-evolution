package com.slimeevolution.adventure;

import android.app.Activity;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.MimeTypeMap;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/index.html";
    private WebView game;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(8, 32, 54));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);

        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        game.setWebChromeClient(new WebChromeClient());
        game.setWebViewClient(new BundleClient(getAssets()));

        setContentView(game);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        fullscreen();
        game.loadUrl(START);
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) fullscreen();
    }

    @SuppressWarnings("deprecation")
    private void fullscreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) {
                bars.setSystemBarsBehavior(
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        back();
    }

    private void back() {
        game.evaluateJavascript(
            "(function(){if(!window.inGame)return false;"
            + "for(const type of ['keydown','keyup'])document.dispatchEvent("
            + "new KeyboardEvent(type,{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));"
            + "return true})()", handled -> {
                if (!"true".equals(handled)) finish();
            });
    }

    @Override
    protected void onPause() {
        game.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        game.onResume();
    }

    @Override
    protected void onDestroy() {
        if (game.getParent() instanceof android.view.ViewGroup) {
            ((android.view.ViewGroup) game.getParent()).removeView(game);
        }
        game.destroy();
        super.onDestroy();
    }

    // A stable, private origin keeps module imports and localStorage working offline.
    // No INTERNET permission, file URLs, network fallback or JavaScript bridge.
    private static final class BundleClient extends WebViewClient {
        private final AssetManager assets;

        BundleClient(AssetManager assets) {
            this.assets = assets;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !START.equals(request.getUrl().toString());
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            String path = url.getPath();
            if (!"https".equals(url.getScheme()) || !HOST.equals(url.getAuthority())
                    || !"GET".equals(request.getMethod()) || path == null
                    || !path.startsWith("/") || path.contains("..") || path.contains("\\")
                    || path.contains("//") || path.indexOf(0) >= 0) {
                return missing();
            }
            try {
                String file = path.substring(1);
                return new WebResourceResponse(mimeType(file), null,
                    assets.open(file, AssetManager.ACCESS_STREAMING));
            } catch (IOException ex) {
                return missing();
            }
        }

        private static WebResourceResponse missing() {
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        private static String mimeType(String file) {
            String ext = file.substring(file.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
            switch (ext) {
                case "js": case "mjs": return "text/javascript";
                case "css": return "text/css";
                case "html": return "text/html";
                case "json": case "gltf": return "application/json";
                case "webmanifest": return "application/manifest+json";
                case "woff2": return "font/woff2";
                case "webp": return "image/webp";
                case "svg": return "image/svg+xml";
                case "glb": return "model/gltf-binary";
                case "wasm": return "application/wasm";
                default:
                    String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    return mime != null ? mime : "application/octet-stream";
            }
        }
    }
}
