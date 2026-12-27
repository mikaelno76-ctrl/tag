package se.taget.morfar;

import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.SocketAddress;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * Låter två telefoner på samma wifi (eller surfzon) spela ihop, utan internet och utan server.
 *
 * Varje telefon skickar hela tiden sitt eget läge, först till alla på nätet och sedan rakt till vännen.
 * Allt låses med tågets kod: den som inte har samma kod kan varken läsa eller hoppa in.
 * Klassen är ren Java utan Android, så att den går att testa på en vanlig dator.
 */
final class Lank {
    interface Mottagare { void fran(String id, String text); }

    static final int PORT = 41956;
    private static final byte[] MARKE = {'T', 'A', 'G', '1'};
    private static final int NONCE = 12, HUVUD = MARKE.length + NONCE, ID = 8, MAX = 16000;
    private static final long BORTA_MS = 5000, PULS_MS = 500;

    private static final class Kompis { volatile SocketAddress adress; volatile long nr, sedd; }

    private final SecureRandom slump = new SecureRandom();
    private final SecretKeySpec nyckel;
    private final byte[] mittId = new byte[ID];
    private final Mottagare ut;
    private final List<DatagramSocket> uttag = new CopyOnWriteArrayList<>();
    private final Map<String, Kompis> kompisar = new ConcurrentHashMap<>();
    private final ScheduledExecutorService ko = Executors.newSingleThreadScheduledExecutor(r -> trad(r, "tag-skicka"));
    private final List<SocketAddress> extra = new CopyOnWriteArrayList<>();
    private volatile byte[] lage;
    private volatile boolean stopp;
    private long nr, senastTillAlla;

    Lank(String kod, Mottagare ut) throws GeneralSecurityException {
        this.ut = ut;
        slump.nextBytes(mittId);
        // Koden är kort, så den tuggas många varv för att bli dyr att gissa.
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        byte[] salt = ("taget-till-morfar|" + kod).getBytes(StandardCharsets.UTF_8), k = sha.digest(salt);
        for (int i = 0; i < 60000; i++) { sha.update(k); k = sha.digest(salt); }
        nyckel = new SecretKeySpec(k, "AES");
    }

    String id() { return hex(mittId); }

    /** Ett öppet uttag, på telefoner alltid på PORT. Android kan behöva binda det till wifi innan det används. */
    static DatagramSocket nyttUttag(int port) throws java.io.IOException {
        DatagramSocket s = new DatagramSocket(null);
        s.setReuseAddress(true);
        s.setBroadcast(true);
        s.bind(new InetSocketAddress(port));
        return s;
    }

    void lagg(DatagramSocket s) {
        uttag.add(s);
        trad(() -> lyssna(s), "tag-lyssna").start();
    }

    /** Fast adress att också skicka till. Används i testerna. */
    void lagg(SocketAddress a) { extra.add(a); }

    void starta() { ko.scheduleWithFixedDelay(() -> skickaNu(true), 50, PULS_MS, TimeUnit.MILLISECONDS); }

    void skicka(String text) {
        byte[] b = text.getBytes(StandardCharsets.UTF_8);
        if (b.length > MAX) return;
        lage = b;
        try { ko.execute(() -> skickaNu(false)); } catch (RejectedExecutionException ignored) { }
    }

    void stang() {
        stopp = true;
        ko.shutdownNow();
        for (DatagramSocket s : uttag) s.close();
    }

    private void skickaNu(boolean puls) {
        byte[] b = lage;
        if (b == null || stopp) return;
        long nu = nu();
        boolean ensam = true;
        for (Map.Entry<String, Kompis> e : kompisar.entrySet()) {
            if (nu - e.getValue().sedd > BORTA_MS) kompisar.remove(e.getKey()); else ensam = false;
        }
        boolean alla = puls && (ensam || nu - senastTillAlla > 2000);
        if (ensam && !alla) return;
        byte[] p;
        try { p = las(b); } catch (GeneralSecurityException e) { return; }
        for (Kompis k : kompisar.values()) for (DatagramSocket s : uttag) till(s, k.adress, p); // ett av uttagen hittar vägen
        if (alla) {
            senastTillAlla = nu;
            for (SocketAddress a : extra) for (DatagramSocket s : uttag) till(s, a, p);
            for (InetAddress a : allaPaNatet()) for (DatagramSocket s : uttag) till(s, new InetSocketAddress(a, PORT), p);
        }
    }

    private static void till(DatagramSocket s, SocketAddress a, byte[] p) {
        try { s.send(new DatagramPacket(p, p.length, a)); } catch (Exception ignored) { /* nätet kan vara borta en stund */ }
    }

    private void lyssna(DatagramSocket s) {
        byte[] buf = new byte[65535];
        while (!stopp) {
            DatagramPacket d = new DatagramPacket(buf, buf.length);
            try { s.receive(d); } catch (Exception e) { if (s.isClosed()) return; continue; }
            try { ta(d); } catch (Exception ignored) { /* fel kod eller skräp på nätet */ }
        }
    }

    private void ta(DatagramPacket d) throws GeneralSecurityException {
        int n = d.getLength();
        if (n < HUVUD + ID + 8 + 16) return;
        byte[] p = Arrays.copyOfRange(d.getData(), d.getOffset(), d.getOffset() + n);
        for (int i = 0; i < MARKE.length; i++) if (p[i] != MARKE[i]) return;
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, nyckel, new GCMParameterSpec(128, p, MARKE.length, NONCE));
        ByteBuffer in = ByteBuffer.wrap(c.doFinal(p, HUVUD, n - HUVUD));
        byte[] fran = new byte[ID];
        in.get(fran);
        if (Arrays.equals(fran, mittId)) return;
        long deras = in.getLong();
        String id = hex(fran);
        Kompis k;
        synchronized (kompisar) {
            k = kompisar.get(id);
            if (k == null) { if (kompisar.size() >= 8) return; k = new Kompis(); k.nr = -1; }
            if (deras <= k.nr) return;                 // redan sett, eller gammalt
            k.nr = deras; k.adress = d.getSocketAddress(); k.sedd = nu();
            kompisar.put(id, k);
        }
        ut.fran(id, new String(in.array(), in.position(), in.remaining(), StandardCharsets.UTF_8));
    }

    private byte[] las(byte[] text) throws GeneralSecurityException {
        byte[] nonce = new byte[NONCE];
        slump.nextBytes(nonce);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, nyckel, new GCMParameterSpec(128, nonce));
        byte[] l = c.doFinal(ByteBuffer.allocate(ID + 8 + text.length).put(mittId).putLong(++nr).put(text).array());
        return ByteBuffer.allocate(HUVUD + l.length).put(MARKE).put(nonce).put(l).array();
    }

    /** Adresserna som når alla på varje nät telefonen är med i, även den egna surfzonen. */
    static List<InetAddress> allaPaNatet() {
        List<InetAddress> l = new ArrayList<>();
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp() || n.isLoopback() || n.isPointToPoint()) continue;
                for (InterfaceAddress a : n.getInterfaceAddresses())
                    if (a.getBroadcast() != null && !l.contains(a.getBroadcast())) l.add(a.getBroadcast());
            }
        } catch (Exception ignored) { }
        return l;
    }

    private static long nu() { return System.nanoTime() / 1_000_000; }
    private static Thread trad(Runnable r, String namn) { Thread t = new Thread(r, namn); t.setDaemon(true); return t; }
    private static String hex(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format("%02x", x)); return s.toString(); }
}
