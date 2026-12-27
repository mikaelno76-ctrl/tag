"""Installerar appen i emulatorn och spelar den som en människa: tryck på skärmen, titta, läs loggen."""
import glob, json, os, re, subprocess, sys, time
os.makedirs('prov', exist_ok=True)
APP = 'se.taget.morfar'
fel = []


def adb(*a, t=60):
    try:
        return subprocess.run(['adb', *a], capture_output=True, timeout=t).stdout.decode('utf8', 'replace')
    except subprocess.TimeoutExpired:
        return ''


def bild(n):
    r = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True, timeout=90).stdout
    open(f'prov/{n}.png', 'wb').write(r)


def logg():
    return adb('logcat', '-d', '-s', 'TagSpel:V', 'AndroidRuntime:E')


def vanta(ord_, sek):
    t = time.time()
    while time.time() - t < sek:
        if ord_ in logg():
            print(f'OK    {ord_}  ({time.time() - t:.0f} s)', flush=True)
            return True
        time.sleep(2)
    print('SAKNAS', ord_, flush=True)
    return False


def kolla(ok, vad):
    print('OK   ' if ok else 'FEL  ', vad, flush=True)
    if not ok:
        fel.append(vad)


def skarm():
    adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml', t=90)
    return adb('exec-out', 'cat', '/sdcard/ui.xml')


def tryck(text, forsok=6, klass=None):
    for _ in range(forsok):
        x = skarm()
        for n in re.findall(r'<node [^>]*>', x):
            if klass and f'class="{klass}"' not in n:
                continue
            if klass or re.search(r'(text|content-desc)="[^"]*' + re.escape(text), n):
                a, b, c, d = map(int, re.search(r'bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', n).groups())
                if c > a and d > b:
                    adb('shell', 'input', 'tap', str((a + c) // 2), str((b + d) // 2))
                    print('tryck', text or klass, (a + c) // 2, (b + d) // 2, flush=True)
                    return True
        time.sleep(3)
    print('hittar inte', text or klass, flush=True)
    open('prov/ui.xml', 'w').write(x)
    return False


def starta():
    adb('shell', 'am', 'force-stop', APP)
    adb('logcat', '-c')
    print(adb('shell', 'am', 'start', '-W', '-n', APP + '/.MainActivity'))
    return vanta('SPELET ÄR IGÅNG', 240)


kolla('Success' in adb('install', '-r', 'Taget-till-morfar.apk', t=300), 'installeras')
adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed')
adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0')
adb('shell', 'cmd', 'overlay', 'enable', 'com.android.internal.display.cutout.emulation.tall')
W, H = map(int, re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1])

print('--- 1. helt utan nät', flush=True)
adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable')
adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable'); time.sleep(4)
kolla('1 received' not in adb('shell', 'ping', '-c', '1', '-W', '2', '8.8.8.8'), 'nätet är av')
kolla(starta(), 'spelet startar utan nät')
time.sleep(5); bild('1-start')
kolla(tryck('Spela två'), 'Spela två går att trycka'); time.sleep(3)
tryck('En vän på en annan'); time.sleep(3); tryck('Gå till perrongen'); time.sleep(8); bild('2-utan-wifi')
kolla('Hittar inget wifi' in skarm(), 'säger till att wifi saknas')
adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(3)
kolla(tryck('Stig ombord'), 'Stig ombord går att trycka')
kolla(vanta('KLIVER PÅ', 40), 'resan börjar'); time.sleep(8); bild('3-biljetten')
tryck('Stoppa i fickan'); time.sleep(15); bild('4-vagnen')
adb('shell', 'input', 'swipe', str(W * 25 // 100), str(H * 70 // 100), str(W * 25 // 100), str(H * 62 // 100), '9000', t=90); time.sleep(3); bild('5-gatt')
adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(6); bild('6-paus')
kolla('Fortsätt' in skarm(), 'bakåtknappen pausar')
adb('shell', 'settings', 'put', 'system', 'user_rotation', '1'); time.sleep(12)
adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(10); bild('7-liggande')
adb('shell', 'input', 'keyevent', 'KEYCODE_HOME'); time.sleep(4)
adb('shell', 'am', 'start', '-n', APP + '/.MainActivity'); time.sleep(8); bild('8-tillbaka')
kolla('Fortsätt' in skarm(), 'pausar när man lämnar appen')
adb('shell', 'settings', 'put', 'system', 'user_rotation', '0'); time.sleep(4)
l1 = logg(); open('prov/logg-1.txt', 'w').write(l1)
kolla(not re.search(r'ERROR|FATAL|E AndroidRuntime', l1), 'inga fel i loggen, del 1')

print('--- 2. två spelare', flush=True)
adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'disable')
adb('shell', 'svc', 'wifi', 'enable'); adb('shell', 'svc', 'data', 'enable'); time.sleep(20)
print(adb('shell', 'ip', '-br', 'addr'))
# en låtsasvän som kör samma Lank-kod i telefonen
d8 = sorted(glob.glob(os.environ.get('ANDROID_HOME', '/usr/local/lib/android/sdk') + '/build-tools/*/d8'))[-1]
os.makedirs('/tmp/k', exist_ok=True)
subprocess.run(['javac', '-source', '11', '-target', '11', '-d', '/tmp/k', 'app/src/main/java/se/taget/morfar/Lank.java', 'test/LankProv.java'], check=True)
subprocess.run([d8, '--min-api', '26', '--output', '/tmp/k', *glob.glob('/tmp/k/se/taget/morfar/*.class')], check=True)
adb('push', '/tmp/k/classes.dex', '/data/local/tmp/van.dex')
kolla(starta(), 'spelet startar med nät')
time.sleep(4); tryck('Spela två'); time.sleep(3); tryck('En vän på en annan'); time.sleep(4)
tryck('', klass='android.widget.EditText'); time.sleep(4); bild('9-tangentbord')
adb('shell', 'input', 'keycombination', '113', '29'); time.sleep(1)
adb('shell', 'input', 'text', 'KOLA24'); time.sleep(3); bild('10-kod')
adb('shell', 'input', 'keyevent', 'KEYCODE_ENTER'); time.sleep(6); bild('11-perrongen')
kolla('KOLA24' in skarm(), 'väntar på perrongen med rätt kod')
van = subprocess.Popen(['adb', 'shell', 'CLASSPATH=/data/local/tmp/van.dex app_process / se.taget.morfar.LankProv tag-KOLA24 41966 127.0.0.1:41956'],
                       stdin=subprocess.PIPE, stdout=open('prov/van.txt', 'wb'), stderr=subprocess.STDOUT)
time.sleep(4)
j = int(time.time() * 1000) + 60000
for _ in range(20):
    van.stdin.write((json.dumps({'v': 1, 'j': j, 's': {'md': 0}}) + '\n').encode()); van.stdin.flush(); time.sleep(1)
kolla(vanta('VÄNNEN ÄR HÄR', 20), 'appen hittar vännen'); time.sleep(2); bild('12-vannen-ar-har')
van.kill()
svar = open('prov/van.txt', encoding='utf8', errors='replace').read(); print(svar[-600:])
kolla(re.search(r'\t\{.*"v":1', svar), 'vännen hör appen')
l2 = logg(); open('prov/logg-2.txt', 'w').write(l2)
kolla(not re.search(r'ERROR|FATAL|E AndroidRuntime', l2), 'inga fel i loggen, del 2')
print(adb('shell', 'dumpsys', 'meminfo', APP)[:900])
print(l1[-2500:]); print(l2[-2500:])
print('FEL: ' + ', '.join(fel) if fel else 'ALLT GRÖNT')
sys.exit(1 if fel else 0)
