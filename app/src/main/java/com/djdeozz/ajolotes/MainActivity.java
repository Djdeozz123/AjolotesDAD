package com.djdeozz.ajolotes;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.time.Instant;

/**
 * Ajolotes de Deozz y Danthe — APK offline.
 *
 * Todo el juego viaja empaquetado en assets/game/index.html (un solo
 * archivo, sin red). La partida se guarda en el teléfono con el puente
 * {@link SaveBridge} sobre SharedPreferences privadas: equivale a las
 * acciones loadSave/saveGame/resetSave que el Space hacía en servidor.
 * La app no declara permiso INTERNET.
 */
public class MainActivity extends Activity {

    private static final String GAME_URL = "file:///android_asset/game/index.html";
    private static final long DOUBLE_BACK_MS = 2500;

    private WebView webView;
    private long lastBackAt = 0;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Pantalla encendida mientras se juega y sin bordes.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideSystemBars();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#1B2340"));
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        // DOM storage persistente: respaldo del guardado si el puente
        // nativo no estuviera (ver web/src/api.ts).
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        // Solo assets locales: nada de contenido web ni archivos del teléfono.
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        // Gama baja (Galaxy A10): sin capas extra ni scrollbars.
        webView.setScrollbarFadingEnabled(true);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

        webView.addJavascriptInterface(new SaveBridge(this), "AjoloteSave");

        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // El juego no navega fuera: cualquier URL que no sea el
                // propio asset se ignora (no hay internet que abrir).
                String url = request.getUrl() == null ? "" : request.getUrl().toString();
                return !url.startsWith("file:///android_asset/");
            }
        });

        if (savedInstanceState == null) {
            webView.loadUrl(GAME_URL);
        } else {
            webView.restoreState(savedInstanceState);
        }
    }

    /** Inmersivo pegajoso: sin barra de estado ni de navegación. */
    private void hideSystemBars() {
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    /**
     * Atrás = botón B del juego (cancelar/cerrar diálogos), igual que
     * Escape en teclado. Dos veces seguidas sale de la app; la partida
     * ya va guardada sola y también con el botón 💾 Guardar.
     */
    @Override
    public void onBackPressed() {
        long now = System.currentTimeMillis();
        if (now - lastBackAt < DOUBLE_BACK_MS) {
            super.onBackPressed();
            return;
        }
        lastBackAt = now;
        if (webView != null) {
            webView.evaluateJavascript(
                    "window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));"
                            + "window.dispatchEvent(new KeyboardEvent('keyup',{key:'Escape'}));",
                    null);
        }
        Toast.makeText(this, "Atrás otra vez para salir (tu partida se guarda sola)",
                Toast.LENGTH_SHORT).show();
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
        hideSystemBars();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("AjoloteSave");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    /**
     * Puente de guardado local que usa web/src/api.ts.
     * SharedPreferences privadas de la app + commit() síncrono: si el
     * teléfono mata la app justo después de guardar, la partida queda.
     * Se conserva al actualizar el APK (mismo applicationId) y solo se
     * borra si se desinstala o se borran los datos de la app.
     */
    public static class SaveBridge {
        private static final String PREFS = "ajolotes_save";
        private static final String KEY_STATE = "state";
        private static final String KEY_UPDATED_AT = "updated_at";

        private final SharedPreferences prefs;

        SaveBridge(Context context) {
            prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        }

        /** @return JSON {"state":...,"updatedAt":...} o "" si no hay partida. */
        @JavascriptInterface
        public String load() {
            String state = prefs.getString(KEY_STATE, null);
            if (state == null || state.isEmpty()) return "";
            try {
                JSONObject json = new JSONObject();
                json.put("state", state);
                json.put("updatedAt", prefs.getString(KEY_UPDATED_AT, ""));
                return json.toString();
            } catch (Exception e) {
                return "";
            }
        }

        /** @return fecha ISO del guardado, o "" si falló. */
        @JavascriptInterface
        public String save(String state) {
            if (state == null || state.length() < 2) return "";
            try {
                // Igual que el servidor: no persistir JSON corrupto.
                new JSONObject(state);
            } catch (Exception e) {
                return "";
            }
            String updatedAt = Instant.now().toString();
            boolean ok = prefs.edit()
                    .putString(KEY_STATE, state)
                    .putString(KEY_UPDATED_AT, updatedAt)
                    .commit();
            return ok ? updatedAt : "";
        }

        @JavascriptInterface
        public void reset() {
            prefs.edit().remove(KEY_STATE).remove(KEY_UPDATED_AT).commit();
        }
    }
}
