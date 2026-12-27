import numpy as np,base64,json,sys,math
from skimage.measure import marching_cubes
import fast_simplification as fs
f32=np.float32
def rot(p,r):
    if r is None: return p
    cx,cy,cz=np.cos(r);sx,sy,sz=np.sin(r)
    Rx=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Rz=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    return p@(Ry@Rx@Rz).astype(f32)
def cap(p,a,b,ra,rb):
    a=np.array(a,f32);b=np.array(b,f32);ab=b-a;t=np.clip(((p-a)@ab)/max(ab@ab,1e-9),0,1);q=p-a-t[...,None]*ab
    return np.sqrt((q*q).sum(-1))-(ra+(rb-ra)*t)
def ell(p,c,r,ro=None):
    q=rot(p-np.array(c,f32),ro);r=np.array(r,f32);k0=np.sqrt(((q/r)**2).sum(-1));k1=np.sqrt(((q/(r*r))**2).sum(-1));return k0*(k0-1)/np.maximum(k1,1e-6)
def box(p,c,h,rd,ro=None):
    q=np.abs(rot(p-np.array(c,f32),ro))-(np.array(h,f32)-rd);return np.sqrt((np.maximum(q,0)**2).sum(-1))+np.minimum(q.max(-1),0)-rd
def cone(p,a,b,ra,rb,sx=1.,sz=1.): # lodrät rock/kappa, elliptisk
    y=p[...,1];t=np.clip((y-b)/(a-b),0,1);r=rb+(ra-rb)*t;q=np.sqrt((p[...,0]/sx)**2+(p[...,2]/sz)**2)-r;return np.maximum(q*min(sx,sz),np.maximum(y-a,b-y))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
rg=np.random.default_rng(2)
def noise(p,fr,seed=0):
    r=np.random.default_rng(seed);o=0
    for k in range(5):
        d=r.standard_normal(3);d/=np.linalg.norm(d);o=o+np.sin((p@d.astype(f32))*fr*(1+.35*k)+r.random()*6.28+1.3*np.sin((p@r.standard_normal(3).astype(f32))*fr*.35))
    return o/5
class Sh:
    """lista av former: ('u',fn,k,color,bone) eller ('s',fn,k,color)"""
    def __init__(s): s.o=[]
    def u(s,fn,col,bone=0,k=.02): s.o.append(('u',fn,k,col,bone));return s
    def c(s,fn,col=None,k=.01): s.o.append(('s',fn,k,col,0));return s
    def ev(s,p,full=False):
        d=None;W=[];C=[];Bn=[]
        for t,fn,k,col,b in s.o:
            x=fn(p).astype(f32)
            if t=='u':
                if full: W.append(x);C.append(col);Bn.append(b)
                d=x if d is None else smin(d,x,k)
            else:
                if full and col is not None: W.append(np.abs(np.maximum(-x,-9))+0*(x));C.append(col);Bn.append(-1)
                d=smax(d,-x,k)
        return (d,W,C,Bn) if full else d
    def mesh(s,lo,hi,h,tris,disp=None,nb=1,bk=9.,ao=(.03,.08,.18)):
        lo=np.array(lo,f32);hi=np.array(hi,f32);n=np.ceil((hi-lo)/h).astype(int)+1
        g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1).astype(f32)
        ev=lambda q:s.ev(q)+(disp(q) if disp else 0)
        D=ev(g);v,f,_,_=marching_cubes(D,0,spacing=(h,h,h));v=(v+lo).astype(f32);f=f[:,::-1].astype(np.int32) if False else f.astype(np.int32)
        if len(f)>tris: v,f=fs.simplify(v,f,target_count=tris,agg=3);v=v.astype(f32)
        e=h*.6;N=np.stack([ev(v+np.eye(3,dtype=f32)[i]*e)-ev(v-np.eye(3,dtype=f32)[i]*e) for i in range(3)],-1);N/=np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-9)
        fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);
        if (fn*N[f].mean(1)).sum()<0: f=f[:,::-1]
        A=np.ones(len(v),f32)
        for a in ao: A*=np.clip(.45+.55*(ev(v+N*a)/a),0.12,1)
        _,W,C,Bn=s.ev(v,True);W=np.stack(W,-1);C=np.array(C,f32);w=np.exp(-np.clip(W-W.min(-1,keepdims=True),0,1)/.0025);col=(w[...,None]*C).sum(1)/w.sum(1)[:,None]
        Bn=np.array(Bn);ok=Bn>=0;bw=np.zeros((len(v),nb),f32);Wb=np.exp(-np.clip(W-W[:,ok].min(-1,keepdims=True),0,1)*bk*8)
        for i,b in enumerate(Bn):
            if b>=0: bw[:,b]=np.maximum(bw[:,b],Wb[:,i])
        bw/=bw.sum(1,keepdims=True);return v,N,f,col,np.clip(A,0,1),bw
def pack(m,bones=False):
    v,N,f,c,a,bw=m;lo=v.min(0);sc=(v.max(0)-lo).max();q=np.round((v-lo)/sc*65535).astype(np.uint16)
    rgb=np.clip(c*(.25+.75*a[:,None]),0,1);rgb=(np.sqrt(rgb)*255).astype(np.uint8)
    b=lambda x:base64.b64encode(x.tobytes()).decode();o=dict(n=len(v),lo=lo.tolist(),sc=float(sc),p=b(q),q=b(np.round(N*127).astype(np.int8)),c=b(rgb),i=b(f.astype(np.uint16 if len(v)<65536 else np.uint32)),f=len(f))
    if bones:
        ix=np.argsort(-bw,1)[:,:4].astype(np.uint8);w=np.take_along_axis(bw,ix.astype(int),1);w/=w.sum(1,keepdims=True)
        if ix.shape[1]<4: ix=np.pad(ix,((0,0),(0,4-ix.shape[1])));w=np.pad(w,((0,0),(0,4-w.shape[1])))
        o['bi']=b(ix);o['bw']=b(np.round(w*255).astype(np.uint8))
    return o
# ------------- huvud -------------  (origo i nackled, ansikte mot +z, ca 0.25 högt)
def head(skin=(.62,.42,.31),hair=(.08,.05,.03),st='kort',old=0.,fat=0.,nose=1.,beard=None,hat=None,hatc=(.05,.05,.06),band=(.2,.03,.03),brow=1.,eyes='open',mouth=0.,fem=0.,grin=None,face=True,jaw=1.,lips=(.45,.18,.15),glas=False,sunk=0.,ears=1.,long=1.):
    S=Sh();H=np.array
    lp=(.055*(1),) ;Y=.135
    S.u(lambda p:cap(p,(0,-.10,-.012),(0,.05,-.005),.052-.006*fem,.050-.006*fem),skin)
    S.u(lambda p:ell(p,(0,Y+.035*long,-.012),(.076,.098*long,.094)),skin,k=.03)
    S.u(lambda p:ell(p,(0,Y-.030,.022),(.060+.012*fat,.078*long,.066)),skin,k=.03)
    S.u(lambda p:ell(p,(0,Y-.085*long*jaw,.044),(.030+.012*fat,.022,.028)),skin,k=.03)
    if fat>.3: S.u(lambda p:ell(p,(0,Y-.09,.012),(.058,.035,.05)),skin,k=.03)
    for s in(-1,1):
        S.u(lambda p,s=s:ell(p,(s*.040,Y-.022,.055),(.022+.005*fat,.020,.020)),tuple(H(skin)*H([1.08,.92,.9])),k=.022)
        S.u(lambda p,s=s:ell(p,(s*.077,Y-.004,-.012),(.010*ears,.030,.019),(0,s*.35,0)),tuple(H(skin)*H([1.1,.85,.8])),k=.006)
    if face:
        S.u(lambda p:cap(p,(0,Y+.030,.074),(0,Y-.022,.096+.010*nose),.0075,.0125*nose),skin,k=.016)
        for s in(-1,1): S.u(lambda p,s=s:ell(p,(s*.011*nose,Y-.026,.092),(.0085*nose,.0075,.0095)),tuple(H(skin)*H([1.05,.88,.85])),k=.007)
        S.u(lambda p:cap(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1),(.012,Y+.036,.074),(.050,Y+.036,.050),.0085*brow,.007*brow),skin,k=.014)
        for s in(-1,1): S.c(lambda p,s=s:ell(p,(s*.031,Y+.012,.083),(.0195+.004*sunk,.0135+.006*sunk,.020+.008*sunk)),tuple(H(skin)*(.75-.45*sunk)),k=.012)
        if eyes!='none':
            for s in(-1,1):
                ld=lambda p,s=s:smax(np.sqrt(((p-H([s*.031,Y+.011,.0605],f32))**2).sum(-1))-.0150,-ell(p,(s*.031,Y+.010,.078),(.0140,.0078 if eyes=='open' else(.0115 if eyes=='wide' else .001),.014)),.002)
                S.u(ld,tuple(H(skin)*H([.95,.80,.78])),k=.0035)
                # inre håla så att ögat syns
                S.c(lambda p,s=s:ell(p,(s*.031,Y+.010,.080),(.0133,.0072 if eyes=='open' else(.0108 if eyes=='wide' else .0001),.013)),(.05,.02,.02),k=.0015)
                S.u(lambda p,s=s:cap(p,(s*.014,Y+.041,.0790),(s*.049,Y+.043-.004*old,.062),.0042*brow,.0026*brow),tuple(H(hair)*.8),k=.003)
        my=Y-.052
        if grin is None:
            S.u(lambda p:cap(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1),(0,my+.0045,.0885),(.023,my+.002,.076),.0040+.001*fem,.0016),lips,k=.005)
            S.u(lambda p:cap(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1),(0,my-.0055,.0870),(.017,my-.002,.078),.0046+.0012*fem,.0016),lips,k=.005)
            S.c(lambda p:cap(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1),(0,my,.0940),(.023,my+.001+mouth*.006,.083),.0013,.0008),(.12,.03,.03),k=.0015)
        else: # brett leende med tänder
            gw,gh=grin;ab=lambda p:np.stack([np.abs(p[...,0]),p[...,1]-np.abs(p[...,0])**2*gh*26,p[...,2]+p[...,0]**2*7.5],-1)
            S.c(lambda p:ell(ab(p),(0,my-.002,.090),(gw,.0125+gh*.20,.030)),(.10,.01,.01),k=.004)
            n=int(gw/.0064)
            for j in(0,1):
                S.u(lambda p,j=j:(lambda q:np.maximum(box(np.stack([(q[...,0]/.0092-np.floor(q[...,0]/.0092)-.5)*.0092,q[...,1],q[...,2]],-1),(0,my+(.0060 if j else -.0092)+gh*(.04 if j else -.04),.0745),(.0041,.0082+gh*.05,.004),.0022),np.abs(q[...,0])-gw*.86))(np.stack([p[...,0],p[...,1]-np.abs(p[...,0])**2*gh*26,p[...,2]+p[...,0]**2*7.5],-1)),(.78,.70,.50),k=.0008)
    if old>0:
        for s in(-1,1): S.c(lambda p,s=s:cap(p,(s*.017,Y-.020,.094),(s*.031,Y-.055,.074),.0022*old,.0016*old),tuple(H(skin)*.75),k=.006);S.c(lambda p,s=s:cap(p,(s*.018,Y-.004,.080),(s*.042,Y-.010,.066),.0018*old,.001),tuple(H(skin)*.72),k=.006)
        for y in(.062,.074): S.c(lambda p,y=y:cap(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1),(0,Y+y,.0835),(.042,Y+y+.002,.066),.0013*old,.0007),tuple(H(skin)*.78),k=.004)
    hn=lambda p,a=.0025,fq=(260,40,260):a*np.sin(p[...,0]*fq[0]+3*np.sin(p[...,1]*45))*np.cos(p[...,2]*190+p[...,1]*fq[1])
    cut=lambda p,d,y,z:smax(d,-(np.maximum((p[...,2]-z)*.8-(p[...,1]-y)*.6,-9)*-1)*-1,.01)
    if st in('kort','tunn','lang','bob','knut','pojk'):
        base=lambda p:ell(p,(0,Y+.043*long,-.018),(.083,.100*long,.098))+hn(p)
        def hr(p):
            d=base(p);y=p[...,1]-Y;z=p[...,2]
            line={'kort':.060,'tunn':.105,'lang':.058,'bob':.060,'knut':.064,'pojk':.050}[st]
            front=(z-(.030 if st!='tunn' else -.02))*1.0-(y-line)*1.3   # >0 = ansikte
            d=smax(d,front*.6,.012);side=-(y+ (.02 if st in('kort','tunn','pojk') else .3)) ; d=smax(d,side,.01);return d
        S.u(hr,hair,k=.003)
        if st=='bob':
            S.u(lambda p:smax(ell(p,(0,Y-.005,-.026),(.094,.095,.088))+hn(p),(p[...,2]-.012),.012),hair,k=.008)
            S.u(lambda p:smax(ell(p,(0,Y+.075,.040),(.075,.04,.052))+hn(p),-(p[...,1]-Y-.052),.008),hair,k=.01)
        if st=='lang': S.u(lambda p:smax(ell(p,(0,Y-.06,-.040),(.095,.17,.075))+hn(p),(p[...,2]-.002),.012),hair,k=.01)
        if st=='knut': S.u(lambda p:ell(p,(0,Y+.115,-.075),(.042,.038,.042))+hn(p),hair,k=.008)
    if beard is not None:
        S.u(lambda p:smax(ell(p,(0,Y-.075,.034),(.064,.075,.064))+hn(p,.003),(p[...,1]-(Y-.040+np.abs(p[...,0])*.55)),.008),beard,k=.008)
        S.u(lambda p:cap(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1),(.004,Y-.037,.097),(.034,Y-.052,.076),.0085,.004)+hn(p,.0015),beard,k=.006)
    if glas:
        for s in(-1,1): S.u(lambda p,s=s:(lambda q:np.sqrt((np.sqrt(q[...,0]**2+q[...,1]**2)-.0185)**2+(q[...,2])**2)-.0016)(p-H([s*.0315,Y+.010,.0895],f32)),(.55,.40,.12),k=.0005)
        S.u(lambda p:cap(p,(-.013,Y+.014,.0905),(.013,Y+.014,.0905),.0016,.0016),(.55,.40,.12),k=.0005)
        for s in(-1,1): S.u(lambda p,s=s:cap(p,(s*.050,Y+.014,.088),(s*.082,Y+.012,-.01),.0014,.0014),(.55,.40,.12),k=.0005)
    top=Y+.075*long
    if hat=='fedora':
        S.u(lambda p:smax(cone(p-H([0,0,-.012],f32),top+.115,top-.005,.072,.092,.92,1.1),-ell(p,(0,top+.135,-.012),(.022,.045,.10)),.02)-.004,hatc,k=.004)
        S.u(lambda p:(lambda q:np.maximum(np.sqrt((q[...,0]/1.0)**2+(q[...,2]/1.14)**2)-.142,np.abs(q[...,1]-top+.002+q[...,2]*.10-(q[...,0]**2)*1.6)-.0035))(p-H([0,0,-.008],f32)),hatc,k=.006)
        S.u(lambda p:cone(p-H([0,0,-.012],f32),top+.030,top+.002,.0935,.0965,.92,1.1),band,k=.001)
    if hat=='cap':
        S.u(lambda p:ell(p,(0,top+.062,-.016),(.118,.030,.122),(-.12,0,0)),hatc,k=.012)
        S.u(lambda p:cone(p-H([0,0,-.012],f32),top+.050,top-.004,.094,.088,.94,1.08),band,k=.006)
        S.u(lambda p:smax(np.abs(ell(p,(0,top-.015,.055),(.082,.040,.075),(.25,0,0)))-.003,-(p[...,2]-.060),.004)+np.maximum(0,p[...,1]-top-.004)*2,(.012,.012,.014),k=.002)
        S.u(lambda p:ell(p,(0,top+.034,.093),(.016,.015,.006)),(.75,.52,.16),k=.001)
    if hat=='keps':
        S.u(lambda p:ell(p,(0,top+.020,-.012),(.096,.052,.104),(-.05,0,0)),hatc,k=.006);S.u(lambda p:ell(p,(0,top+.004,.080),(.062,.007,.050),(.16,0,0)),hatc,k=.006)
    if hat=='mossa':
        S.u(lambda p:ell(p,(0,top+.022,-.014),(.092,.078,.104))+.002*np.sin(p[...,1]*330),hatc,k=.004);S.u(lambda p:cone(p-H([0,0,-.012],f32),top+.020,top-.022,.095,.094,.95,1.08)-.004+.002*np.sin(np.arctan2(p[...,0],p[...,2])*44),band,k=.004);S.u(lambda p:ell(p,(0,top+.110,-.02),(.030,.028,.030))+.004*noise(p,230,4),(.75,.72,.68),k=.004)
    if hat=='toque': S.u(lambda p:cone(p-H([0,0,-.012],f32),top+.10,top-.01,.090,.086,.95,1.05)-.004,hatc,k=.004)
    return S
def mhead(tris=5200,h=.0026,top=.40,**k):
    S=head(**k);return S.mesh((-.165,-.115,-.175),(.165,top,.175),h,tris,ao=(.012,.03,.07))
