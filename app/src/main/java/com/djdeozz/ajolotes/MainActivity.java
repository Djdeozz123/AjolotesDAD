package com.djdeozz.ajolotes;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.util.Log;
import android.view.Gravity;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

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
    private boolean rendererRecreated = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Pantalla encendida mientras se juega y sin bordes.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideSystemBars();

        try {
            crearWebView(savedInstanceState);
        } catch (Throwable t) {
            // WebView ausente/deshabilitado o roto (pasa en gama baja si
            // se deshabilitó Android System WebView): en vez de cerrarse
            // sin decir nada, se muestra el error y cómo arreglarlo.
            Log.e("Ajolotes", "No se pudo crear el WebView", t);
            mostrarError("No se pudo abrir el juego en este teléfono.\n\n"
                    + "Actualiza «Android System WebView» en Play Store y vuelve a intentarlo.\n\n"
                    + "Detalle: " + t);
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void crearWebView(Bundle savedInstanceState) {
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
        settings.setTextZoom(100);
        // Sin red no hay navegación segura que revisar; y el renderer
        // con prioridad importante para que Android no lo mate en
        // gama baja mientras se juega (eso cerraba la app).
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(false);
            webView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        }
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        // Gama baja (Galaxy A10): sin capas extra ni scrollbars.
        webView.setScrollbarFadingEnabled(true);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

        webView.addJavascriptInterface(new SaveBridge(this), "AjoloteSave");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage msg) {
                Log.d("AjolotesWeb", msg.message() + " (" + msg.sourceId() + ":" + msg.lineNumber() + ")");
                return true;
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // El juego no navega fuera: cualquier URL que no sea el
                // propio asset se ignora (no hay internet que abrir).
                String url = request.getUrl() == null ? "" : request.getUrl().toString();
                return !url.startsWith("file:///android_asset/");
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request != null && request.isForMainFrame()) {
                    mostrarError("No se pudo cargar el juego.\n\nDetalle: "
                            + (error == null ? "desconocido" : error.getDescription()));
                }
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // El proceso que dibuja el WebView murió (memoria/GPU en
                // gama baja). Sin esto Android cierra la app entera.
                // Se recrea una vez; si vuelve a morir, error visible.
                Log.e("Ajolotes", "Renderer del WebView terminado, didCrash="
                        + (detail != null && detail.didCrash()));
                if (webView != null) {
                    try { webView.destroy(); } catch (Throwable ignored) { }
                    webView = null;
                }
                if (!rendererRecreated) {
                    rendererRecreated = true;
                    try {
                        crearWebView(null);
                        return true;
                    } catch (Throwable t) {
                        Log.e("Ajolotes", "No se pudo recrear el WebView", t);
                    }
                }
                mostrarError("El juego se quedó sin memoria en este teléfono.\n\n"
                        + "Cierra otras apps y vuelve a abrirlo. Tu partida guardada no se pierde.");
                return true;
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
        try {
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
                // Clase aparte: en Android 9/10 ni se carga, así el
                // verificador de ART no tropieza con WindowInsetsController.
                Api30Bars.hide(getWindow());
            } else {
                getWindow().getDecorView().setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
            }
        } catch (Throwable ignored) {
            // Ocultar barras jamás debe tumbar el arranque.
        }
    }

    /** Solo se carga en Android 11+ (API 30). */
    private static class Api30Bars {
        static void hide(android.view.Window window) {
            android.view.WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                controller.hide(android.view.WindowInsets.Type.statusBars()
                        | android.view.WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(
                        android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        }
    }

    /** Pantalla de error visible en vez de cerrarse sin explicación. */
    private void mostrarError(String mensaje) {
        try {
            TextView tv = new TextView(this);
            tv.setText("Ajolotes de Deozz y Danthe\n\n" + mensaje);
            tv.setTextColor(Color.WHITE);
            tv.setTextSize(17);
            tv.setGravity(Gravity.CENTER);
            int pad = (int) (24 * getResources().getDisplayMetrics().density);
            tv.setPadding(pad, pad, pad, pad);
            tv.setBackgroundColor(Color.parseColor("#1B2340"));
            setContentView(tv);
        } catch (Throwable ignored) { }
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
            SimpleDateFormat fmt = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
            fmt.setTimeZone(TimeZone.getTimeZone("UTC"));
            String updatedAt = fmt.format(new Date());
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
