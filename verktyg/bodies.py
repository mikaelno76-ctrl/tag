exec(open('tools/chars.py').read())
from multiprocessing import Pool
H=np.array
def hand(S,w,d,side,bone,col,L=1.,claw=0,k=.006,curl=.2):
    w=H(w,float);d=H(d,float)/np.linalg.norm(d);x=np.cross(d,[0,0,1.]);x/=np.linalg.norm(x);z=np.cross(x,d);n=claw
    S.u(lambda p:ell(p,w+d*.045*L**.3,(.017+.004,.045*L**.3,.036)) if abs(d[1])>.6 else ell(p,w+d*.045,(.036,.018,.045)),col,bone,k=.012)
    ax=z if abs(d[1])>.6 else H([1.,0,0]);nm=np.cross(ax,d)*side*-1
    for i in range(4):
        b=w+d*.075*L**.3+ax*(i-1.5)*.0175;l=(.070+.012*(1-abs(i-1.4)/2))*L;m=b+d*l*.5+nm*curl*l*.12;e=b+d*l*(1-curl*.18)+nm*curl*l*.45
        S.u(lambda p,b=b,m=m:cap(p,b,m,.0090,.0080),col,bone,k=k);S.u(lambda p,m=m,e=e:cap(p,m,e,.0080,.0062 if not n else .0035),col,bone,k=k)
        if n: S.u(lambda p,e=e,m=m:cap(p,e,e+(e-m)*.7,.004,.0008),(.04,.035,.03),bone,k=.002)
    b=w+d*.025+ax*.030;S.u(lambda p,b=b:cap(p,b,b+d*.045*L+ax*.028+nm*.012,.0105,.0075),col,bone,k=k)
def stand(coat=(.05,.06,.12),trou=(.035,.035,.045),skin=(.62,.42,.31),hem=.72,flare=.235,wd=1.,btn=None,shirt=(.75,.72,.66),tie=(.25,.02,.03),apron=None,glove=None,scarf=None,belt=None,shoe=(.02,.017,.015),lap=True):
    S=Sh();J=dict(sh=(.180*wd,1.415,-.005),el=(.235*wd,1.150,-.02),wr=(.262*wd,.895,.02),hi=(.085,.90,0),kn=(.092,.50,.012),an=(.095,.075,-.012))
    S.u(lambda p:ell(p,(0,1.26,0),(.170*wd,.21,.112*wd)),coat,1,k=.05);S.u(lambda p:ell(p,(0,1.06,.004),(.152*wd,.20,.112*wd)),coat,0,k=.05)
    S.u(lambda p:cap(p,(-.125*wd,1.425,-.008),(.125*wd,1.425,-.008),.056,.056),coat,1,k=.05)
    if hem<.95: S.u(lambda p:cone(p,1.08,hem,.125*wd,flare*wd,1.18,.86)+.012*np.sin(np.arctan2(p[...,0],p[...,2])*9+p[...,1]*4)*np.clip((1.05-p[...,1])*2.2,0,1),coat,0,k=.03)
    S.u(lambda p:cap(p,(0,1.45,-.012),(0,1.52,-.008),.066,.060),shirt if scarf is None else scarf,1,k=.01)
    if scarf is not None:
        S.u(lambda p:(lambda q:np.sqrt((np.sqrt(q[...,0]**2+(q[...,2]*1.1)**2)-.072)**2+(q[...,1]*.75)**2)-.030)(p-H([0,1.505,-.004],f32))+.004*np.sin(np.arctan2(p[...,0],p[...,2])*16),scarf,1,k=.006);S.u(lambda p:box(p,(.05,1.36,.128),(.034,.13,.013),.010,(.10,0,.06)),scarf,1,k=.006)
    if lap:
        S.u(lambda p:smax(ell(p,(0,1.40,.088),(.046,.13,.030)),-(p[...,2]-.02),.005),shirt,1,k=.002)
        S.u(lambda p:box(p,(0,1.40,.121),(.015,.085,.006),.004,(-.16,0,0)),tie,1,k=.002)
        for s in(-1,1): S.u(lambda p,s=s:box(p,(s*.056,1.375,.100),(.022,.105,.011),.007,(-.18,s*.35,s*.24)),tuple(H(coat)*1.25),1,k=.004)
    if btn is not None:
        for s in(-1,1):
            for i in range(4): S.u(lambda p,s=s,i=i:ell(p,(s*.052,1.30-i*.085,.1165-.002*i),(.0115,.0115,.007)),btn,1 if i<2 else 0,k=.001)
        for s in(-1,1): S.u(lambda p,s=s:box(p,(s*.165*wd,1.478,-.005),(.045,.006,.030),.005,(0,0,-s*.35)),btn,1,k=.002)
    if belt is not None: S.u(lambda p:cone(p,1.115,1.070,.150*wd,.150*wd,1.05,.80)-.004,belt,0,k=.002)
    if apron is not None: S.u(lambda p:smax(cone(p,1.12,.50,.125*wd,(flare+.012)*wd,1.18,.90)-.006,-(p[...,2]-.03),.004),apron,0,k=.003)
    for s,b in((1,2),(-1,5)):
        f=lambda v,s=s:(v[0]*s,v[1],v[2])
        S.u(lambda p,f=f:cap(p,f(J['sh']),f(J['el']),.058*wd**.5,.046),coat,b,k=.03);S.u(lambda p,f=f:cap(p,f(J['el']),f(J['wr']),.046,.037),coat,b+1,k=.012)
        S.u(lambda p,f=f:cap(p,H(f(J['wr']))+[0,.010,0],H(f(J['wr']))+[0,-.012,0],.033,.031),shirt,b+1,k=.003)
        hand(S,f(J['wr']),(s*.06,-1,.04),s,b+2,glove or skin)
        c2=lambda p,f=f:cap(p,f(J['hi']),f(J['kn']),.080,.057);S.u(c2,trou,8 if s>0 else 10,k=.03);S.u(lambda p,f=f:cap(p,f(J['kn']),f(J['an']),.057,.046),trou,9 if s>0 else 11,k=.02)
        S.u(lambda p,s=s:smax(ell(p,(s*.098,.045,.045),(.047,.060,.128)),-p[...,1],.004),shoe,9 if s>0 else 11,k=.004)
    folds=lambda p:.0045*noise(p,34,5)*np.clip((1.40-p[...,1])*3,0,1)
    return S.mesh((-.42,-.01,-.30),(.42,1.60,.30),.0100,8200,disp=folds,nb=12)
def sit(coat=(.10,.07,.05),trou=(.04,.04,.05),skin=(.62,.42,.31),shirt=(.7,.68,.62),fem=0,skirt=False,scarf=None,wd=1.,lap=True,tie=(.05,.10,.2),kid=1.,hands='knä',btn=None):
    S=Sh();S.u(lambda p:ell(p,(0,.38,-.035),(.165*wd,.21,.110*wd)),coat,k=.05);S.u(lambda p:ell(p,(0,.17,-.02),(.160*wd,.18,.130*wd)),coat,k=.05)
    S.u(lambda p:cap(p,(-.12*wd,.545,-.045),(.12*wd,.545,-.045),.054,.054),coat,k=.05)
    S.u(lambda p:cap(p,(0,.57,-.045),(0,.645,-.035),.064,.057),shirt if scarf is None else scarf,k=.01)
    if fem: S.u(lambda p:ell(p,(0,.42,.045),(.125,.075,.062)),coat,k=.04)
    if scarf is not None: S.u(lambda p:(lambda q:np.sqrt((np.sqrt(q[...,0]**2+(q[...,2]*1.1)**2)-.072)**2+(q[...,1]*.75)**2)-.028)(p-H([0,.625,-.034],f32))+.004*np.sin(np.arctan2(p[...,0],p[...,2])*16),scarf,k=.006);S.u(lambda p:box(p,(-.045,.49,.090),(.034,.12,.012),.010,(.16,0,-.05)),scarf,k=.006)
    if lap:
        S.u(lambda p:smax(ell(p,(0,.52,.050),(.045,.12,.032)),-(p[...,2]+.02),.005),shirt,k=.002)
        if tie: S.u(lambda p:box(p,(0,.52,.084),(.014,.080,.006),.004,(-.18,0,0)),tie,k=.002)
        for s in(-1,1): S.u(lambda p,s=s:box(p,(s*.055,.50,.060),(.022,.100,.011),.007,(-.18,s*.35,s*.24)),tuple(H(coat)*1.25),k=.004)
    if btn: 
        for i in range(3): S.u(lambda p,i=i:ell(p,(0,.36-i*.08,.082+.014*i),(.010,.010,.006)),btn,k=.001)
    if skirt:
        S.u(lambda p:smax(box(p,(0,.075,.22),(.205*wd,.105,.30),.09)+.008*np.sin(p[...,0]*70),-1-p[...,1]*0,.01),trou,k=.03);S.u(lambda p:box(p,(0,-.13,.475),(.185*wd,.20,.075),.06)+.010*np.sin(p[...,0]*70+p[...,1]*4),trou,k=.04)
    else: S.u(lambda p:smax(box(p,(0,.085,.14),(.205*wd,.075,.21),.06),-1-p[...,1]*0,.01)+.006*np.sin(p[...,0]*50+p[...,2]*20),coat,k=.02)
    for s in(-1,1):
        q=lambda x,y,z,s=s:(s*x,y,z)
        S.u(lambda p,q=q:cap(p,q(.085,.075,.0),q(.100,.090,.46),.083,.060),trou,k=.03);S.u(lambda p,q=q:cap(p,q(.100,.085,.46),q(.100,-.36,.475),.058,.044),trou,k=.02)
        S.u(lambda p,s=s:smax(ell(p,(s*.10,-.405,.535),(.046,.058,.125)),-(p[...,1]+.45),.004),(.02,.017,.015),k=.004)
        S.u(lambda p,q=q:cap(p,q(.182*wd,.525,-.045),q(.245*wd,.275,.01),.055,.045),coat,k=.03);wr=(s*.115,.195,.25) if hands=='knä' else(s*.085,.27,.27)
        S.u(lambda p,q=q,wr=wr:cap(p,q(.245*wd,.275,.01),wr,.045,.036),coat,k=.012);hand(S,wr,(-s*.45,-.12,1),s,0,skin,.92,curl=.6)
    fold=lambda p:.004*noise(p,38,6)
    return S.mesh((-.38,-.47,-.24),(.38,.70,.68),.0105,6800,disp=fold)
def tall(): # Långarmen
    sk=(.50,.47,.40);dk=(.22,.19,.17);S=Sh()
    S.u(lambda p:ell(p,(0,1.62,0),(.150,.20,.100)),sk,1,k=.05);S.u(lambda p:cap(p,(0,1.06,-.02),(0,1.50,-.01),.060,.075),sk,0,k=.05);S.u(lambda p:ell(p,(0,1.05,-.01),(.115,.085,.080)),sk,0,k=.04)
    S.u(lambda p:cap(p,(-.17,1.77,-.02),(.17,1.77,-.02),.035,.035),sk,1,k=.05);S.u(lambda p:cap(p,(0,1.78,-.02),(0,1.96,.03),.036,.036),sk,1,k=.03)
    for i in range(7):
        y=1.70-i*.042;w=.140-.007*abs(i-2)
        for s in(-1,1): S.u(lambda p,y=y,w=w,s=s:cap(p,(s*.02,y-.012,.092-.003*i),(s*w,y+.018,.020),.0075,.0075),tuple(H(sk)*1.08),1,k=.012);S.c(lambda p,y=y,w=w,s=s:cap(p,(s*.03,y-.033,.100),(s*w*1.0,y-.003,.030),.0085,.0085),dk,k=.012)
    for i in range(12): S.u(lambda p,i=i:ell(p,(0,1.14+i*.055,-.078+.02*math.sin(i*.3)),(.012,.016,.018)),tuple(H(sk)*1.05),0 if i<6 else 1,k=.014)
    for s,b in((1,2),(-1,5)):
        q=lambda x,y,z,s=s:(s*x,y,z)
        S.u(lambda p,q=q:cap(p,q(.19,1.75,-.02),q(.27,1.17,-.03),.040,.026),sk,b,k=.03);S.u(lambda p,q=q:ell(p,q(.27,1.17,-.035),(.034,.04,.036)),sk,b+1,k=.02);S.u(lambda p,q=q:cap(p,q(.27,1.17,-.03),q(.30,.54,.03),.028,.019),sk,b+1,k=.012)
        hand(S,q(.30,.54,.03),(s*.05,-1,.08),s,b+2,dk,2.6,claw=1,curl=.5)
        S.u(lambda p,q=q:cap(p,q(.07,1.03,0),q(.10,.54,.03),.052,.034),sk,8 if s>0 else 10,k=.03);S.u(lambda p,q=q:ell(p,q(.10,.54,.035),(.040,.045,.042)),sk,9 if s>0 else 11,k=.02);S.u(lambda p,q=q:cap(p,q(.10,.54,.03),q(.11,.07,-.02),.034,.022),sk,9 if s>0 else 11,k=.02);S.u(lambda p,s=s:smax(ell(p,(s*.115,.03,.06),(.036,.034,.13)),-p[...,1],.004),dk,9 if s>0 else 11,k=.02)
    dp=lambda p:.0025*noise(p,70,3)
    return S.mesh((-.46,-.01,-.20),(.46,2.02,.30),.0105,10500,disp=dp,nb=12)
def tallhead():
    sk=(.56,.53,.46);S=Sh();S.u(lambda p:cap(p,(0,-.06,-.015),(0,.05,-.01),.034,.036),sk);S.u(lambda p:ell(p,(0,.20,-.012),(.080,.130,.096)),sk,k=.03);S.u(lambda p:ell(p,(0,.10,.020),(.056,.100,.060)),sk,k=.03);S.u(lambda p:ell(p,(0,.005,.036),(.036,.05,.034)),sk,k=.03)
    for s in(-1,1): S.u(lambda p,s=s:ell(p,(s*.050,.120,.050),(.020,.014,.024)),sk,k=.02);S.c(lambda p,s=s:ell(p,(s*.033,.160,.080),(.024,.032,.040),(0,0,s*.25)),(.004,.003,.003),k=.010)
    for s in(-1,1): S.c(lambda p,s=s:ell(p,(s*.008,.100,.088),(.0045,.013,.02),(0,0,-s*.3)),(.02,.01,.01),k=.004)
    S.c(lambda p:ell(p,(0,.030,.080),(.027,.066,.055)),(.03,.004,.004),k=.006)
    for i in range(9):
        a=(i-4)*.0062
        for u in(0,1): S.u(lambda p,a=a,u=u,i=i:cap(p,(a,(.078 if u else -.022)+abs(i-4)*(-.006 if u else .006),.066),(a*1.05,(.052 if u else .004)+abs(i-4)*(-.006 if u else .006)+.006*((i*7)%3-1),.071),.0033,.0008),(.62,.55,.38),k=.0012)
    for i in range(9):
        x=(i-4)*.016;S.u(lambda p,x=x,i=i:cap(p,(x,.30-abs(x)*.5,-.03),(x*1.7+.01*((i*5)%3-1),.05,-.095),.004,.0022)+.001*np.sin(p[...,1]*160),(.05,.045,.04),k=.004)
    dp=lambda p:.0014*noise(p,130,8)
    return S.mesh((-.13,-.10,-.15),(.13,.36,.15),.0026,8000,disp=dp,ao=(.012,.03,.07))
def handm(): S=Sh();S.u(lambda p:cap(p,(0,.0,0),(0,-.05,0),.026,.028),(.50,.44,.38));hand(S,(0,-.05,0),(0,-1,.0),1,0,(.50,.44,.38),1.25,claw=1,curl=.9);return S.mesh((-.08,-.28,-.09),(.08,.04,.09),.0035,1300,ao=(.01,.03))
def tongue():
    S=Sh();n=9
    for i in range(n): t=i/(n-1);S.u(lambda p,t=t:ell(p,(.02*math.sin(t*6),.02+.05*math.sin(t*3.2),t*.42),(.062*(1-.55*t),.018,.050)),(.42,.05,.07),k=.03)
    S.c(lambda p:cap(p,(0,.09,0),(.0,.055,.40),.010,.006),(.25,.02,.03),k=.02);return S.mesh((-.09,-.03,-.06),(.09,.12,.48),.005,1500,disp=lambda p:.0014*noise(p,260,9),ao=(.012,.03))
def morh(k): return mhead(6500,**k)
MF=dict(st='tunn',hair=(.72,.71,.68),beard=(.78,.76,.73),old=1,fat=.5,nose=1.25,skin=(.68,.45,.36),hat='mossa',hatc=(.30,.045,.045),band=(.36,.34,.31))
UN=(.028,.036,.085);JOB={
 'h_man':(morh,(dict(st='kort',hair=(.07,.05,.03),beard=(.09,.06,.04),old=.4,hat='fedora',hatc=(.045,.035,.03),band=(.16,.03,.03)),),0),
 'h_tant':(morh,(dict(st='knut',hair=(.64,.62,.60),old=1,fem=.6,glas=True,skin=(.66,.47,.39),lips=(.45,.20,.18)),),0),
 'h_kvinna':(morh,(dict(st='bob',hair=(.13,.045,.02),fem=1,skin=(.66,.45,.36),lips=(.46,.06,.07)),),0),
 'h_farbror':(morh,(dict(st='tunn',hair=(.33,.31,.29),beard=(.38,.35,.32),old=.9,fat=.8,nose=1.3,skin=(.66,.42,.33)),),0),
 'h_ung':(morh,(dict(st='kort',hair=(.28,.17,.07),hat='keps',hatc=(.16,.13,.09),nose=.95,skin=(.66,.46,.36)),),0),
 'h_pojk':(morh,(dict(st='pojk',hair=(.36,.21,.09),skin=(.70,.50,.40),nose=.65,brow=.7,ears=1.15,jaw=.8),),0),
 'h_kypare':(morh,(dict(st='kort',hair=(.02,.017,.015),skin=(.64,.47,.39),long=1.06,old=.3),),0),
 'h_kond':(morh,(dict(st='kort',hair=(.12,.10,.09),hat='cap',hatc=UN,band=(.12,.02,.025),old=.7,skin=(.60,.45,.38),long=1.04),),0),
 'h_kond0':(morh,(dict(st='kort',hair=(.05,.045,.04),hat='cap',hatc=UN,band=(.12,.02,.025),face=False,skin=(.54,.48,.43),long=1.04),),0),
 'h_grin':(morh,(dict(st='none',skin=(.52,.49,.43),eyes='wide',sunk=1,grin=(.050,.16),hat='fedora',hatc=(.018,.017,.02),band=(.05,.045,.05),long=1.12,old=1),),0),
 'h_morfar':(morh,(MF,),0),'h_falsk':(morh,(dict(MF,eyes='wide',sunk=.9,beard=None,grin=(.052,.17),skin=(.56,.50,.44)),),0),
 'b_man':(sit,(),0,dict(coat=(.060,.050,.045),trou=(.045,.045,.055),tie=(.20,.03,.03))),'b_tant':(sit,(),0,dict(coat=(.16,.10,.17),trou=(.07,.05,.08),skirt=True,fem=1,scarf=(.52,.47,.40),lap=False,skin=(.66,.47,.39),hands='stick')),
 'b_kvinna':(sit,(),0,dict(coat=(.04,.13,.12),trou=(.035,.10,.095),skirt=True,fem=1,tie=None,shirt=(.72,.66,.56),skin=(.66,.45,.36),wd=.92)),'b_farbror':(sit,(),0,dict(coat=(.17,.12,.07),trou=(.09,.07,.05),wd=1.18,tie=(.06,.12,.06),skin=(.66,.42,.33),btn=(.05,.03,.02))),
 'b_ung':(sit,(),0,dict(coat=(.10,.11,.13),trou=(.10,.075,.05),lap=False,scarf=(.30,.24,.10),skin=(.66,.46,.36),btn=(.5,.35,.12))),'b_pojk':(sit,(),0,dict(coat=(.12,.18,.30),trou=(.16,.13,.09),lap=False,scarf=(.45,.07,.06),skin=(.70,.50,.40),btn=(.6,.5,.3))),
 's_kond':(stand,(),1,dict(coat=UN,trou=(.022,.025,.05),btn=(.72,.50,.16),belt=(.02,.016,.014),glove=(.62,.60,.56))),'s_kypare':(stand,(),1,dict(coat=(.022,.022,.026),hem=.98,apron=(.74,.72,.68),tie=(.02,.02,.02))),
 's_grin':(stand,(),1,dict(coat=(.030,.028,.030),hem=.42,flare=.27,skin=(.50,.47,.41),shirt=(.35,.33,.30),wd=.95)),'s_morfar':(stand,(),1,dict(coat=(.16,.115,.07),hem=.66,scarf=(.10,.17,.28),lap=False,wd=1.10,btn=None,trou=(.05,.05,.055),glove=(.28,.10,.08))),
 'tall':(tall,(),1),'h_tall':(tallhead,(),0),'hand':(handm,(),0),'tongue':(tongue,(),0)}
def run(k):
    j=JOB[k];m=j[0](*j[1],**(j[3] if len(j)>3 else {}));return k,m,pack(m,bool(j[2]))
if __name__=='__main__':
    sys.path.insert(0,'tools');from chartest import rend;import cv2
    ks=sys.argv[1].split(',') if len(sys.argv)>1 else list(JOB)
    try: o=json.load(open('site/chars.json'))
    except Exception: o={}
    with Pool(2) as P:
        im=[]
        for k,m,pk in P.imap(run,ks): o[k]=pk;im.append(cv2.putText(rend(m,300),k,(6,290),0,.6,(255,255,255),1))
    json.dump(o,open('site/chars.json','w'));print(sum(len(json.dumps(v)) for v in o.values())/1e6,'MB',sum(v['f'] for v in o.values()))
    while len(im)%6: im.append(im[0]*0)
    cv2.imwrite('shots/bodies.jpg',np.vstack([np.hstack(im[i:i+6]) for i in range(0,len(im),6)]))
