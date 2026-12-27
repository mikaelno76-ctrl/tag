exec(open('tools/bodies.py').read().split("MF=dict(")[0])
def spokhead():
    sk=(.50,.58,.60);S=head(st='lang',skin=sk,hair=(.025,.030,.035),eyes='none',sunk=1.15,long=1.08,brow=.7,lips=(.2,.2,.25),nose=.8,fem=1)
    S.c(lambda p:ell(p,(0,.075,.090),(.021,.036,.045)),(.02,.01,.02),k=.010)
    for i in range(16):
        r=np.random.default_rng(i);x=(-1 if i%2 else 1)*(.028+.05*r.random());z=.090-abs(x)*.55
        S.u(lambda p,x=x,z=z,i=i,q=r.random():cap(p,(x*.75,.235,.055),(x*1.05+.01*q,.13,z),.0048,.0045)+.001*np.sin(p[...,1]*200),(.025,.03,.035),k=.004)
        S.u(lambda p,x=x,z=z,i=i,q=r.random():cap(p,(x*1.05+.01*q,.13,z),(x*1.25+.02*(q-.5),-.09-.09*q,z-.015),.0045,.0015)+.001*np.sin(p[...,1]*200),(.025,.03,.035),k=.004)
    return S.mesh((-.165,-.23,-.175),(.165,.36,.175),.0028,7500,disp=lambda p:.0010*noise(p,140,6),ao=(.012,.03,.07))
def spokbody():
    c=(.50,.58,.62);sk=(.50,.58,.60);S=Sh()
    S.u(lambda p:ell(p,(0,1.28,0),(.145,.20,.095)),c,1,k=.05);S.u(lambda p:cap(p,(-.115,1.425,-.008),(.115,1.425,-.008),.046,.046),c,1,k=.05);S.u(lambda p:cap(p,(0,1.45,-.012),(0,1.53,-.008),.045,.045),sk,1,k=.02)
    fr=lambda p:cone(p,1.22,.30,.115,.27,1.1,.85)+.030*np.sin(np.arctan2(p[...,0],p[...,2])*7+p[...,1]*5)*np.clip((1.15-p[...,1])*1.6,0,1)
    S.u(lambda p:np.maximum(fr(p),.30+.10*np.sin(np.arctan2(p[...,0],p[...,2])*9)+.05*np.sin(np.arctan2(p[...,0],p[...,2])*23)-p[...,1]),c,0,k=.04)
    for s,b in((1,2),(-1,5)):
        f=lambda v,s=s:(v[0]*s,v[1],v[2])
        S.u(lambda p,f=f:cap(p,f((.18,1.415,-.005)),f((.235,1.15,-.02)),.045,.040),c,b,k=.03);S.u(lambda p,f=f:cap(p,f((.235,1.15,-.02)),f((.258,.93,.015)),.040,.066)+.008*np.sin(p[...,2]*110),c,b+1,k=.02);S.u(lambda p,f=f:cap(p,f((.258,.98,.01)),f((.262,.895,.02)),.020,.018),sk,b+1,k=.004)
        hand(S,f((.262,.895,.02)),(s*.06,-1,.04),s,b+2,sk,1.35,claw=1)
    return S.mesh((-.40,.12,-.32),(.40,1.60,.32),.0100,7500,disp=lambda p:.004*noise(p,36,5)*np.clip((1.40-p[...,1])*3,0,1),nb=12)
def moon():
    S=Sh();c=(.66,.64,.57);S.u(lambda p:np.sqrt((p*p).sum(-1))-1.0,c);r=np.random.default_rng(14)
    E=[H([s*.33,.10,.94])/np.linalg.norm([.33,.10,.94]) for s in(-1,1)]
    for s in E: S.u(lambda p,s=s:(lambda q:np.sqrt((np.sqrt(np.maximum((q*q).sum(-1)-(q@H(s,f32))**2,0))-.225)**2+(q@H(s,f32))**2)-.050)(p-H(s*.985,f32)),(.55,.52,.46),k=.07)
    for s in E: S.c(lambda p,s=s:np.sqrt(((p-H(s*1.02,f32))**2).sum(-1))-.205,(.05,.02,.02),k=.02)
    n=0
    while n<62:
        d=r.standard_normal(3);d/=np.linalg.norm(d);R=.035+.17*r.random()**3
        if min(np.linalg.norm(d-e) for e in E)<.30+R: continue
        n+=1;S.u(lambda p,d=d,R=R:(lambda q:np.sqrt((np.sqrt(np.maximum((q*q).sum(-1)-(q@H(d,f32))**2,0))-R)**2+(q@H(d,f32))**2)-R*.17)(p-H(d*(1-.02*R),f32)),(.72,.70,.63),k=R*.35);S.c(lambda p,d=d,R=R:ell(p,d*(1+R*.55),(R*.95,)*3),(.42,.40,.36),k=R*.22)
    for s in(-1,1):
        for j in(0,1): S.c(lambda p,s=s,j=j:cap(p,(s*.16,-.20-.06*j,.96),(s*.48,-.17-.07*j,.84),.012,.008),(.38,.36,.32),k=.035)
    for s in(-1,1): S.c(lambda p,s=s:cap(p,(s*.14,.36,.93),(s*.50,.46,.75),.020,.010),(.35,.33,.30),k=.05)
    return S.mesh((-1.13,)*3,(1.13,)*3,.0165,26000,disp=lambda p:.006*noise(p,11,3)+.0028*noise(p,42,4),ao=(.03,.08,.2))
def fist():
    S=Sh();c=(.05,.12,.26);sk=(.68,.48,.38);S.u(lambda p:cap(p,(.02,-.10,.46),(0,-.004,.085),.062,.043)+.003*np.sin(p[...,2]*75),c);S.u(lambda p:cap(p,(0,-.003,.090),(0,-.002,.066),.045,.044),(.55,.42,.10),k=.004)
    S.u(lambda p:cap(p,(0,0,.08),(0,0,.03),.028,.027),sk,k=.004);S.u(lambda p:box(p,(0,.002,-.012),(.041,.024,.038),.018),sk,k=.012)
    for i in range(4):
        x=(i-1.5)*.0205;S.u(lambda p,x=x:cap(p,(x,.012,-.036),(x,.006,-.064),.0125,.0120),sk,k=.004);S.u(lambda p,x=x:cap(p,(x,.006,-.064),(x,-.022,-.056),.0118,.0108),sk,k=.003);S.u(lambda p,x=x:cap(p,(x,-.022,-.056),(x,-.024,-.030),.0105,.0100),sk,k=.003)
    S.u(lambda p:cap(p,(-.040,-.006,.006),(-.036,-.024,-.036),.0135,.0115),sk,k=.008);S.u(lambda p:cap(p,(-.036,-.024,-.036),(-.006,-.032,-.058),.0112,.0095),sk,k=.004)
    return S.mesh((-.09,-.18,-.09),(.10,.07,.52),.0042,3200,ao=(.008,.02,.04))
JOB={'h_stirr':(lambda k:mhead(6500,**k),(dict(st='kort',hair=(.10,.07,.05),hat='keps',hatc=(.13,.12,.10),eyes='wide',sunk=.25,brow=1.1,mouth=1.0,skin=(.66,.52,.44),old=.5,long=1.05),),0),
 'h_res':(lambda k:mhead(6500,**k),(dict(st='pojk',hair=(.20,.12,.06),skin=(.70,.50,.40),nose=.75,brow=.8,jaw=.88,hat='mossa',hatc=(.05,.12,.28),band=(.55,.42,.10)),),0),
 's_res':(stand,(),1,dict(coat=(.05,.12,.26),trou=(.09,.08,.07),hem=.86,flare=.20,scarf=(.55,.42,.10),lap=False,wd=.94,skin=(.70,.50,.40),btn=None)),
 'h_spoke':(spokhead,(),0),'b_spoke':(spokbody,(),1),'moon':(moon,(),0),'fist':(fist,(),0)}
def run(k):
    j=JOB[k];m=j[0](*j[1],**(j[3] if len(j)>3 else {}));return k,m,pack(m,bool(j[2]))
if __name__=='__main__':
    sys.path.insert(0,'tools');from chartest import rend;import cv2
    o=json.load(open('site/chars.json'));im=[]
    with Pool(2) as P:
        for k,m,pk in P.imap(run,sys.argv[1].split(',') if len(sys.argv)>1 else list(JOB)): o[k]=pk;im.append(cv2.putText(rend(m,420,.3),k,(6,410),0,.7,(255,255,255),1))
    json.dump(o,open('site/chars.json','w'));print(os.path.getsize('site/chars.json')/1e6 if 'os' in globals() else '')
    while len(im)%4: im.append(im[0]*0)
    cv2.imwrite('shots/new.jpg',np.vstack([np.hstack(im[i:i+4]) for i in range(0,len(im),4)]))
