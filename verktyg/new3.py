exec(open('tools/new.py').read().split("JOB={")[0])
def nuset():
    S=Sh();c=(.040,.040,.045);d=(.085,.080,.078)
    S.u(lambda p:ell(p,(0,.56,0),(.205,.190,.185)),c);S.u(lambda p:cap(p,(0,.46,-.005),(.015,.26,-.025),.150,.105),c,k=.07);S.u(lambda p:cap(p,(.015,.26,-.025),(.060,.10,-.045),.105,.048),c,k=.05);S.u(lambda p:cap(p,(.060,.10,-.045),(.135,.03,-.03),.048,.012),c,k=.04)
    S.u(lambda p:ell(p,(0,.535,.190),(.052,.046,.046)),(.13,.075,.065),k=.012)
    for s in(-1,1): S.u(lambda p,s=s:ell(p,(s*.125,.49,.115),(.050,.040,.040)),d,k=.03);S.c(lambda p,s=s:ell(p,(s*.078,.600,.178),(.046,.052,.042)),(.02,.01,.008),k=.012)
    S.c(lambda p:(lambda q:np.maximum(np.abs(np.sqrt(q[...,0]**2+(q[...,1]-.09)**2)-.150)-.016,np.maximum(q[...,1]+.0,-.0-(q[...,2]-.05))))(p-H([0,.535,0],f32))+np.maximum(0,-(p[...,2]-.08))*3,(.03,.008,.005),k=.006)
    m=(.30,.21,.07);S.u(lambda p:smax(ell(p,(0,.655,-.012),(.202,.150,.200)),-(p[...,1]-.668),.006),m,k=.004);S.u(lambda p:np.maximum(np.sqrt((p[...,0]/1.0)**2+((p[...,2]+.0)/1.08)**2)-.235,np.abs(p[...,1]-.668-.10*np.abs(p[...,0])**1.6)-.006),m,k=.006)
    S.u(lambda p:box(p,(0,.725,.185),(.036,.034,.020),.010,(-.25,0,0)),(.10,.09,.08),k=.004)
    dp=lambda p:np.where(p[...,1]<.66,.0085*noise(p,48,4)+.005*np.abs(noise(p,95,5)),.0015*noise(p,60,2))
    return S.mesh((-.27,-.02,-.28),(.27,.86,.27),.0052,7600,disp=dp,ao=(.015,.04,.09))
def nusarm():
    S=Sh();c=(.040,.040,.045);S.u(lambda p:cap(p,(0,0,0),(0,-.13,.02),.030,.022),c);S.u(lambda p:cap(p,(0,-.13,.02),(0,-.20,.07),.022,.026),c,k=.02)
    for i in range(3): S.u(lambda p,i=i:cap(p,(0,-.21,.085),((i-1)*.032,-.245,.125),.012,.007),c,k=.010)
    return S.mesh((-.07,-.28,-.05),(.07,.05,.16),.0045,900,disp=lambda p:.003*noise(p,90,4),ao=(.01,.03))
JOB={'nuset':(nuset,(),0),'nusarm':(nusarm,(),0)}
def run(k):
    j=JOB[k];m=j[0](*j[1]);return k,m,pack(m,False)
if __name__=='__main__':
    sys.path.insert(0,'tools');from chartest import rend;import cv2
    o=json.load(open('site/chars.json'));im=[]
    for k in JOB: k,m,pk=run(k);o[k]=pk;im+=[rend(m,520,.35),rend(m,520,-.9)]
    json.dump(o,open('site/chars.json','w'));cv2.imwrite('shots/nus.jpg',np.hstack(im))
