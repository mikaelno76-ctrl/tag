package se.taget.morfar;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.InetSocketAddress;

/** Provar Lank på en dator: rad in = mitt läge, rad ut = "id<tab>vännens läge". Args: kod [egen port] [vännens värd:port] */
public final class LankProv {
    public static void main(String[] a) throws Exception {
        Lank l = new Lank(a[0], (id, text) -> { synchronized (System.out) { System.out.println(id + "\t" + text); System.out.flush(); } });
        System.out.println("ID\t" + l.id()); System.out.flush();
        l.lagg(Lank.nyttUttag(a.length > 1 ? Integer.parseInt(a[1]) : Lank.PORT));
        if (a.length > 2) { int k = a[2].lastIndexOf(':'); l.lagg(new InetSocketAddress(a[2].substring(0, k), Integer.parseInt(a[2].substring(k + 1)))); }
        l.starta();
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in, "UTF-8"));
        for (String r; (r = in.readLine()) != null; ) l.skicka(r);
        l.stang();
    }
}
