"""Installerar appen i emulatorn och spelar den som en människa: tryck på skärmen, titta, läs loggen."""
import base64, glob, io, json, os, re, subprocess, sys, time, urllib.request
os.makedirs('prov', exist_ok=True)
APP = 'se.taget.morfar'
fel = []


def adb(*a, t=60):
    try:
        return subprocess.run(['adb', *a], capture_output=True, timeout=t).stdout.decode('utf8', 'replace')
    except subprocess.TimeoutExpired:
        return ''


def bild(n):
    if sida:
        try: sida.js('__rita()'); time.sleep(3)
        except Exception as e: print('kunde inte rita', e)
    r = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True, timeout=90).stdout
    open(f'prov/{n}.png', 'wb').write(r)
    try:                                               # liten kopia i loggen
        from PIL import Image
        im = Image.open(io.BytesIO(r)).convert('RGB'); im.thumbnail((760, 760)); o = io.BytesIO(); im.save(o, 'JPEG', quality=70)
        t = base64.b64encode(o.getvalue()).decode()
        for i in range(0, len(t), 3000): print(f'@@{n}@{t[i:i + 3000]}')
    except Exception as e: print('ingen bild', n, e)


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


class Sida:
    """Frågar sidan var saker finns. Själva trycken görs på skärmen, precis som av ett finger."""
    def __init__(o):
        import websocket
        for _ in range(20):
            pid = adb('shell', 'pidof', APP).split()
            if pid: break
            time.sleep(1)
        pid = pid[0]
        adb('forward', '--remove-all'); adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid)
        for _ in range(20):
            try:
                l = json.load(urllib.request.urlopen('http://127.0.0.1:9222/json', timeout=20))
                if 'index.html' in l[0]['url']: break
            except Exception: pass
            time.sleep(1)
        o.ws = websocket.create_connection(l[0]['webSocketDebuggerUrl'], timeout=60, suppress_origin=True); o.n = 0

    def js(o, kod):
        o.n += 1
        o.ws.send(json.dumps({'id': o.n, 'method': 'Runtime.evaluate', 'params': {'expression': kod, 'returnByValue': True, 'awaitPromise': True}}))
        while True:
            m = json.loads(o.ws.recv())
            if m.get('id') == o.n:
                r = m['result']
                if 'exceptionDetails' in r: print('JS-fel', kod[:80], r['exceptionDetails'].get('exception', {}).get('description', '')[:200])
                return r['result'].get('value')


sida = None
# Regler och knappar går som vanligt, men bilden ritas sällan så att emulatorn hinner med
LUGN = "window.__stop=1;setInterval(()=>{const g=__g;if(!g.S.pause&&!document.hidden)for(let i=0;i<4;i++)g.step(.05,performance.now())},200);window.__rita=()=>{__g.draw(.05);return 1};1"


def tryck(id_):
    r = sida.js(f"(()=>{{const e=document.getElementById('{id_}');if(!e)return null;const b=e.getBoundingClientRect(),d=devicePixelRatio,x=b.left+b.width/2,y=b.top+b.height/2,t=document.elementFromPoint(x,y);return b.width?[Math.round(x*d),Math.round(y*d),e.contains(t),e.textContent.slice(0,30)]:null}})()")
    print('tryck', id_, r, flush=True)
    if not r: return False
    adb('shell', 'input', 'tap', str(r[0]), str(r[1])); time.sleep(4)
    return r[2]


def text(id_): return sida.js(f"document.getElementById('{id_}').textContent") or ''
def syns(id_): return bool(sida.js(f"document.getElementById('{id_}').getBoundingClientRect().width>0"))


def starta(kor=True):
    """Startar appen. Emulatorns Google-tjänster uppdaterar sig när nätet kommer på och kan då ta med sig appen, så prova några gånger."""
    global sida
    for forsok in range(4):
        sida = None
        adb('shell', 'am', 'force-stop', APP); adb('logcat', '-c')
        print(adb('shell', 'am', 'start', '-W', '-n', APP + '/.MainActivity'))
        try:
            if kor: time.sleep(2); sida = Sida(); sida.js('window.__stop=1')
            if vanta('SPELET ÄR IGÅNG', 90):
                if kor: sida.js(LUGN)
                time.sleep(5)
                if adb('shell', 'pidof', APP).split(): return True
        except Exception as e: print('startade inte:', e)
        dott(); time.sleep(25)
    return False


W, H = map(int, re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1])
adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed')
adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0')
# Emulatorn har inget grafikkort: mindre skärm och inga "svarar inte"-rutor
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
adb('shell', 'wm', 'size', '720x1440'); adb('shell', 'wm', 'density', '320'); W, H = 720, 1440
adb('shell', 'cmd', 'overlay', 'enable', 'com.android.internal.display.cutout.emulation.tall')


def nat(pa):
    adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'disable' if pa else 'enable')
    for x in ('wifi', 'data'): adb('shell', 'svc', x, 'enable' if pa else 'disable')
    time.sleep(20 if pa else 4)


def prov():
    print('--- 0. den riktiga APK:n, utan nät', flush=True)
    nat(False)
    kolla('1 received' not in adb('shell', 'ping', '-c', '1', '-W', '2', '8.8.8.8'), 'nätet är av')
    kolla('Success' in adb('install', '-r', 'Taget-till-morfar.apk', t=300), 'riktiga APK:n installeras')
    kolla(starta(False), 'riktiga APK:n startar utan nät'); time.sleep(4); bild('0-riktig')
    kolla('Success' in adb('install', '-r', 'prov.apk', t=300), 'provversionen installeras ovanpå')

    print('--- 1. ensam, utan nät', flush=True)
    kolla(starta(), 'spelet startar utan nät'); time.sleep(4); bild('1-start')
    print('kanter', sida.js("['--st','--sr','--sb','--sl','--kb'].map(k=>document.documentElement.style.getPropertyValue(k)).join()+' '+innerWidth+'x'+innerHeight+' '+devicePixelRatio+' '+navigator.userAgent"))
    kolla(tryck('tva') and tryck('tvas') and tryck('tvkg'), 'Spela två går att trycka'); time.sleep(4); bild('2-utan-wifi')
    kolla('Hittar inget wifi' in text('tvat'), 'säger till att wifi saknas')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(3)
    kolla(not syns('tvap'), 'bakåtknappen stänger rutan')
    kolla(tryck('tva') and tryck('tvak'), 'ta med datorvännerna')
    kolla(vanta('KLIVER PÅ', 40), 'resan börjar'); time.sleep(6); bild('3-biljetten')
    if syns('tkok'): tryck('tkok')
    time.sleep(8); bild('4-vagnen')
    z = sida.js('__g.pl.z'); x0, y0 = W * 25 // 100, H * 70 // 100
    adb('shell', 'input', 'swipe', str(x0), str(y0), str(x0), str(y0 - H // 12), '9000', t=90); time.sleep(2); bild('5-gatt')
    kolla(abs(sida.js('__g.pl.z') - z) > .3, f"tummen styr: {z:.1f} -> {sida.js('__g.pl.z'):.1f}")
    kolla(tryck('pra'), 'Prata går att trycka'); bild('6-chatt')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(2)
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(3)
    if not syns('meny'): adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(3)
    kolla(syns('meny'), 'bakåtknappen pausar')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); time.sleep(3)
    adb('shell', 'wm', 'user-rotation', 'lock', '1'); time.sleep(10); bild('7-liggande')
    print(adb('shell', 'settings', 'get', 'system', 'user_rotation'), re.findall(r'mRotation=\S+|mUserRotation=\S+|mCurrentRotation=\S+', adb('shell', 'dumpsys', 'window', 'displays'))[:6])
    print('kanter', sida.js("['--st','--sr','--sb','--sl','--kb'].map(k=>document.documentElement.style.getPropertyValue(k)).join()+' '+innerWidth+'x'+innerHeight"))
    kolla(sida.js('innerWidth>innerHeight'), 'vrider sig')
    adb('shell', 'input', 'keyevent', 'KEYCODE_HOME'); time.sleep(4)
    adb('shell', 'am', 'start', '-n', APP + '/.MainActivity'); time.sleep(6); bild('8-tillbaka')
    kolla(syns('meny'), 'pausar när man lämnar appen')
    adb('shell', 'wm', 'user-rotation', 'lock', '0'); time.sleep(4)
    sida.js('window.__stop=0'); time.sleep(20)      # till sist: som på riktigt en stund
    print('tid per bild ms, grafik:', sida.js("new Promise(k=>{let n=0,t=performance.now();const f=()=>++n>20?k(Math.round((performance.now()-t)/20)):requestAnimationFrame(f);f()})"), sida.js('__g.rd.getPixelRatio()')); sida.js('window.__stop=1')
    felkoll(1)

    print('--- 2. två spelare', flush=True)
    nat(True)
    # en låtsasvän som kör samma Lank-kod i telefonen
    d8 = sorted(glob.glob(os.environ.get('ANDROID_HOME', '/usr/local/lib/android/sdk') + '/build-tools/*/d8'))[-1]
    os.makedirs('/tmp/k', exist_ok=True)
    subprocess.run(['javac', '-source', '11', '-target', '11', '-d', '/tmp/k', 'app/src/main/java/se/taget/morfar/Lank.java', 'test/LankProv.java'], check=True)
    subprocess.run([d8, '--min-api', '26', '--output', '/tmp/k', *glob.glob('/tmp/k/se/taget/morfar/*.class')], check=True)
    print(adb('push', '/tmp/k/classes.dex', '/data/local/tmp/van.dex'))
    kolla(starta(), 'spelet startar med nät'); time.sleep(3)
    tryck('tva'); tryck('tvas'); tryck('tvki'); time.sleep(3); bild('9-tangentbord')
    print('tangentbord', sida.js("document.documentElement.style.getPropertyValue('--kb')+' '+document.documentElement.className"))
    adb('shell', 'input', 'keycombination', '113', '29'); time.sleep(1)
    adb('shell', 'input', 'text', 'KOLA24'); time.sleep(2); print('kod', sida.js("document.getElementById('tvki').value"))
    adb('shell', 'input', 'keyevent', 'KEYCODE_ENTER'); time.sleep(6); bild('10-perrongen')
    kolla('KOLA24' in text('tvat'), 'väntar på perrongen med rätt kod: ' + text('tvat')[:60])
    van = subprocess.Popen(['adb', 'shell', 'CLASSPATH=/data/local/tmp/van.dex app_process / se.taget.morfar.LankProv tag-KOLA24 41966 127.0.0.1:41956'],
                           stdin=subprocess.PIPE, stdout=open('prov/van.txt', 'wb'), stderr=subprocess.STDOUT)
    time.sleep(5); j = int(time.time() * 1000) + 60000
    try:
        for _ in range(12):
            van.stdin.write((json.dumps({'v': 1, 'j': j, 's': {'md': 0}}) + '\n').encode()); van.stdin.flush(); time.sleep(1)
    except BrokenPipeError: print('vännen dog')
    kolla(vanta('VÄNNEN ÄR HÄR', 10), 'appen hittar vännen'); bild('11-vannen-ar-har')
    van.kill(); svar = open('prov/van.txt', encoding='utf8', errors='replace').read(); print(svar[-700:])
    kolla(re.search(r'\t\{.*"v":1', svar), 'vännen hör appen')
    felkoll(2); print(adb('shell', 'dumpsys', 'meminfo', APP)[-1500:])


def dott():
    """Varför dog appen, om den dog?"""
    l = adb('logcat', '-d', '-b', 'all')
    v = [r for r in l.splitlines() if re.search(r'ANR in|Killing \d+:se.taget|se.taget.morfar.*(died|crash)|F DEBUG|lowmemorykiller|am_kill.*taget|am_proc_died.*taget|am_anr|Fatal signal', r)]
    print('dödsorsaker:', *v[-25:], sep='\n  ')


def felkoll(n):
    l = logg(); open(f'prov/logg-{n}.txt', 'w').write(l); print(l[-3500:])
    dott(); kolla(not re.search(r'ERROR|FATAL|E AndroidRuntime', l), f'inga fel i loggen, del {n}')


try: prov()
except Exception:
    import traceback; traceback.print_exc(); fel.append('testet dog'); dott(); print(logg()[-3500:]); bild('99-sist')
print('FEL: ' + ', '.join(fel) if fel else 'ALLT GRÖNT')
sys.exit(1 if fel else 0)
