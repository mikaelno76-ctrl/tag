import numpy as np, cv2, math
rng=np.random.default_rng(7)
O='site/tex/'
def fn(n,beta=2.0,ax=1.0,ay=1.0,lo=0,seed=None):
    r=np.random.default_rng(seed) if seed is not None else rng
    f=np.fft.rfft2(r.standard_normal((n,n)))
    ky=np.fft.fftfreq(n)[:,None]*n*ay; kx=np.fft.rfftfreq(n)[None]*n*ax
    k=np.sqrt(kx*kx+ky*ky); k[0,0]=1
    a=k**(-beta/2)*(k>=lo); a[0,0]=0
    x=np.fft.irfft2(f*a,s=(n,n)); x-=x.mean(); x/=x.std(); return x.astype(np.float32)
def nrm(h,s):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s
    n=np.stack([-dx,dy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); return n*.5+.5
def save(name,rgb,h=None,s=1,q=86):
    cv2.imwrite(O+name+'.jpg',(np.clip(rgb,0,1)*255).astype(np.uint8)[...,::-1],[1,q])
    if h is not None: cv2.imwrite(O+name+'_n.jpg',(np.clip(nrm(h,s),0,1)*255).astype(np.uint8)[...,::-1],[1,88])
def mix(a,b,t): return np.asarray(a,np.float32)*(1-t[...,None])+np.asarray(b,np.float32)*t[...,None]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
n=1024; Y,X=np.mgrid[0:n,0:n].astype(np.float32)/n
# mahogny: ådring längs Y
warp=fn(n,3,1,3)*.035
g=np.sin((X+warp+fn(n,3.4,1,4)*.03)*2*np.pi*14)*.5+.5
fine=fn(n,1.2,.25,6); pores=ss(1.1,2.2,fn(n,.8,.3,10))
t=np.clip(.5*g+.18*fine+.35,0,1)
c=mix([.17,.058,.026],[.42,.17,.075],t); c*=(1+.10*fn(n,2.6)[...,None]); c*=(1-.55*pores[...,None])
save('wood',c,fine*.10-pores*.5,.5)
# golvplank
pl=8; px=X*pl; pi=np.floor(px).astype(int); gap=ss(.0,.03,np.minimum(px%1,1-px%1))
tone=np.array([.85,1.05,.92,1.12,.8,1.0,.95,1.08])[pi%8]
f2=fn(n,1.6,.35,7)
c=mix([.12,.066,.038],[.30,.18,.105],np.clip(.5+.2*f2+.12*fn(n,2.2),0,1))*tone[...,None]*(.25+.75*gap[...,None])
wear=ss(.4,1.8,fn(n,2.6)); c=c*(1-wear[...,None]*.25)
save('floor',c,f2*.1+gap*1.2,.9)
# sammet med damastmönster
def damask(n,rep):
    u=(X*rep)%1-.5; v=(Y*rep)%1-.5; r=np.hypot(u,v*0.8); a=np.arctan2(v,u)
    m=ss(.02,-.02,r-(.23+.10*np.cos(4*a)+.05*np.cos(8*a)))
    m-=ss(.015,-.015,r-(.10+.04*np.cos(4*a+math.pi)))
    u2=(X*rep+.5)%1-.5; v2=(Y*rep+.5)%1-.5; r2=np.hypot(u2,v2); a2=np.arctan2(v2,u2)
    m+=ss(.02,-.02,r2-(.12+.06*np.cos(6*a2)))
    return np.clip(m,0,1)
d=damask(n,4); nap=fn(n,.6); big=fn(n,2.4)
c=mix([.30,.022,.035],[.44,.045,.055],d)*(1+.10*nap[...,None]+.10*big[...,None])
save('velvet',c,nap*.12+d*.5+big*.2,1.0)
# matta (löpare): U=bredd, V=längd
u=np.abs(X-.5)*2; v=(Y*2)%1-.5
base=mix([.20,.02,.03],[.10,.012,.03],ss(.72,.74,u))
r=np.hypot((X-.5)*1.0,v*.5*1.0)*2; a=np.arctan2(v*.5,(X-.5))
med=ss(.02,-.02,np.abs(r-(.34+.10*np.cos(8*a)))-.018)+ss(.02,-.02,np.abs(r-(.16+.05*np.cos(6*a)))-.02)+ss(.02,-.02,r-.05)
bord=ss(.012,-.012,np.abs(u-.73)-.012)+ss(.012,-.012,np.abs(u-.93)-.012)
zig=ss(.03,-.03,np.abs(((Y*16)%1-.5))-np.clip((.09-np.abs(u-.83))*4,0,.4))*(np.abs(u-.83)<.085)
blue=ss(.02,-.02,r-(.30+.09*np.cos(8*a)))
c=mix(np.array([.05,.07,.13]),np.array([.05,.07,.13]),X); c=base*(1-blue[...,None])+c*blue[...,None]
gold=np.clip(med+bord+zig,0,1); c=c*(1-gold[...,None])+np.array([.46,.30,.11])*gold[...,None]
w=fn(n,.4); c*=1+.16*w[...,None]; c*=(1-.35*ss(.3,1.6,fn(n,2.4))[...,None]*(1-ss(.2,.6,u))[...,None])
save('carpet',c,w*.35+gold*.6,1.0)
# lincrusta-tak
u=(X*4)%1-.5; v=(Y*4)%1-.5; r=np.hypot(u,v); a=np.arctan2(v,u)
h=ss(.03,-.01,np.abs(r-.36)-.03)+ss(.05,-.03,r-(.20+.09*np.cos(8*a)))*.9+ss(.02,-.02,r-.05)*.6
e=ss(.0,.045,np.minimum(.5-np.abs(u),.5-np.abs(v))); h=h+e*.8
stain=ss(.5,2.2,fn(n,2.6))
c=mix([.62,.53,.40],[.40,.29,.17],stain*.6)*(1+.03*fn(n,1)[...,None])*(.72+.28*e[...,None])
save('ceil',c,cv2.GaussianBlur(h,(0,0),1.6)*2.2,1.2)
# lackat järn med nitar och rost
rust=ss(.2,1.5,fn(n,2.0)); f=fn(n,1.0)
seam=ss(0,.012,np.minimum((X*2)%1,1-(X*2)%1)/2)*ss(0,.012,np.minimum((Y*2)%1,1-(Y*2)%1)/2)
ru=((X*16)%1-.5)/16; rv=(np.minimum((Y*2)%1,1-(Y*2)%1)/2-.03); riv=ss(.011,.006,np.hypot(ru,rv))
rv2=((Y*16)%1-.5)/16; ru2=(np.minimum((X*2)%1,1-(X*2)%1)/2-.03); riv=np.maximum(riv,ss(.011,.006,np.hypot(ru2,rv2)))
c=mix([.075,.078,.082],[.22,.085,.035],rust*.75)*(1+.12*f[...,None])*(.4+.6*seam[...,None])*(1+riv[...,None]*.35)
save('iron',c,seam*1.5+riv*3+rust*.5+f*.08,1.0)
# linne
wv=(np.sin(X*2*np.pi*160)*np.sin(Y*2*np.pi*160)); fold=fn(n,2.8)
save('linen',np.ones((n,n,3))*.80*(1+.05*wv[...,None]+.03*fold[...,None]),wv*.35+fold*1.4,.8)
# grova plank
pl=5; py=X*pl; gi=np.floor(py).astype(int); gap=ss(0,.05,np.minimum(py%1,1-py%1))
f3=fn(n,1.5,.3,7,seed=3); kn=ss(1.7,2.6,fn(n,2.4,1,1.6,seed=5)); tone=np.array([.9,1.1,.8,1.0,1.15])[gi%5]
c=mix([.17,.105,.06],[.40,.28,.17],np.clip(.5+.23*f3,0,1))*tone[...,None]*(.18+.82*gap[...,None])*(1-.6*kn[...,None])
save('crate',c,f3*.25+gap*1.8,1.0)
# läder
from scipy.spatial import cKDTree
p=rng.random((2600,2)); P=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)])
m=512; yy,xx=np.mgrid[0:m,0:m]/m; dd,_=cKDTree(P).query(np.stack([xx,yy],-1).reshape(-1,2),k=2)
e=(dd[:,1]-dd[:,0]).reshape(m,m).astype(np.float32); e=np.clip(e*90,0,1); 
sc=fn(m,2.2); c=np.ones((m,m,3))*np.array([.62,.56,.5])*(.6+.4*e[...,None])*(1+.14*sc[...,None])
save('leather',c,e*1.0,1.0)
# kol
p=rng.random((260,2)); P=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)])
dd,ii=cKDTree(P).query(np.stack([xx,yy],-1).reshape(-1,2),k=2); e=np.clip((dd[:,1]-dd[:,0]).reshape(m,m)*22,0,1).astype(np.float32)
tn=rng.random(260)[ii[:,0]%260].reshape(m,m)
save('coal',np.ones((m,m,3))*(.03+.05*tn[...,None])*(.3+.7*e[...,None]),e*3+tn*1.5+fn(m,1.4)*.2,1.2)
# snö
s=fn(n,2.2); save('snow',np.array([.74,.80,.92])*(1+.05*s[...,None]),s*.8,1.0)
