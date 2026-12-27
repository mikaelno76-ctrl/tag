exec(open('tools/tex.py').read().split("n=1024; Y,X")[0])
n=1024; Y,X=np.mgrid[0:n,0:n].astype(np.float32)/n
def tile(cnt,brick):
    v=Y*cnt;r=np.floor(v).astype(int);u=X*cnt+(r%2)*.5*brick;q=np.floor(u).astype(int)%cnt
    e=np.minimum(np.minimum(u%1,1-u%1),np.minimum(v%1,1-v%1));return q,r%cnt,ss(.02,.075,e),ss(.0,.05,e)
q,r,h,g=tile(10,1);rnd=rng.random((10,10));tn=rnd[r,q];gr=ss(.3,1.9,fn(n,2.5));cr=ss(.985,1.0,1-np.abs(fn(n,2.2,seed=8))*.12)*(tn>.72)
c=mix([.50,.58,.50],[.66,.70,.60],tn)*(1-.10*gr[...,None])*(1-.6*cr[...,None]);c=c*g[...,None]+np.array([.20,.17,.12])*(1-g[...,None]);c=c*(1-gr[...,None]*[.20,.30,.42]*(.4+.6*(1-h[...,None])))
save('tile',c,h*1.6-cr*.6+(tn-.5)*.02,1.0)
q,r,h,g=tile(8,0);w=((q+r)%2).astype(np.float32);tn=rng.random((8,8))[r,q]
c=mix([.055,.06,.06],[.60,.57,.48],w)*(.85+.3*tn[...,None])*(1-.5*gr[...,None]*[.6,.8,1]);c=c*g[...,None]+np.array([.10,.085,.06])*(1-g[...,None])
save('check',c,h*1.1,1.0)
