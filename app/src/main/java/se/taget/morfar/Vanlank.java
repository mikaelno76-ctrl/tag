package se.taget.morfar;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.WifiManager;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.net.DatagramSocket;
import java.util.LinkedHashMap;
import java.util.Map;
import org.json.JSONObject;

/** Kopplar ihop spelet (nat.js) med Lank. Syns i spelet som window.TagNat. */
final class Vanlank {
    private final Context ctx;
    private final WebView web;
    private final Handler huvud = new Handler(Looper.getMainLooper());
    private final Map<String, String> vantar = new LinkedHashMap<>();
    private Lank lank;
    private WifiManager.MulticastLock las;

    Vanlank(Context ctx, WebView web) { this.ctx = ctx.getApplicationContext(); this.web = web; }

    /** Ger telefonens namn på nätet, eller en tom text om det inte finns något wifi. */
    @JavascriptInterface
    public synchronized String join(String kod) {
        leave();
        if (Lank.allaPaNatet().isEmpty()) return "";
        try {
            Lank l = new Lank(kod, this::fran);
            l.lagg(Lank.nyttUttag(Lank.PORT));                 // når också den egna surfzonen
            for (Network n : wifi()) {                         // annars kan paketen ta vägen via mobilnätet
                DatagramSocket s = Lank.nyttUttag(Lank.PORT);
                try { n.bindSocket(s); l.lagg(s); } catch (Exception e) { s.close(); }
            }
            WifiManager w = (WifiManager) ctx.getSystemService(Context.WIFI_SERVICE);
            if (w != null) {
                las = w.createMulticastLock("taget-till-morfar");
                las.setReferenceCounted(false);
                las.acquire();
            }
            l.starta();
            lank = l;
            return l.id();
        } catch (Exception e) {
            Log.w("TagSpel", "Länken startade inte", e);
            leave();
            return "";
        }
    }

    @JavascriptInterface
    public synchronized void send(String text) { if (lank != null) lank.skicka(text); }

    @JavascriptInterface
    public synchronized void leave() {
        if (lank != null) { lank.stang(); lank = null; }
        if (las != null && las.isHeld()) las.release();
        las = null;
        synchronized (vantar) { vantar.clear(); }
    }

    @SuppressWarnings("deprecation")
    private java.util.List<Network> wifi() {
        java.util.List<Network> l = new java.util.ArrayList<>();
        ConnectivityManager c = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
        if (c != null) for (Network n : c.getAllNetworks()) {
            NetworkCapabilities k = c.getNetworkCapabilities(n);
            if (k != null && k.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) && !k.hasTransport(NetworkCapabilities.TRANSPORT_VPN)) l.add(n);
        }
        return l;
    }

    /** Bara det senaste läget räknas, så en långsam telefon får aldrig en lång kö. */
    private void fran(String id, String text) {
        synchronized (vantar) {
            boolean tom = vantar.isEmpty();
            vantar.put(id, text);
            if (tom) huvud.post(this::lamna);
        }
    }

    private void lamna() {
        StringBuilder js = new StringBuilder();
        synchronized (vantar) {
            for (Map.Entry<String, String> e : vantar.entrySet())
                js.append("window.tagNat&&tagNat('").append(e.getKey()).append("',").append(JSONObject.quote(e.getValue())).append(");");
            vantar.clear();
        }
        if (js.length() > 0) web.evaluateJavascript(js.toString(), null);
    }
}
