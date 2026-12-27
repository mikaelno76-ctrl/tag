import cairocffi as C,numpy as np,cv2,math,random
W,H=2048,1024;s=C.ImageSurface(C.FORMAT_ARGB32,W,H);c=C.Context(s);c.set_line_cap(C.LINE_CAP_ROUND)
random.seed(3)
def tree(cx,base,h,w,snow):
    c.set_source_rgba(.05,.045,.05,1);c.move_to(cx-h*.012,base);c.line_to(cx,base-h);c.line_to(cx+h*.012,base);c.fill()
    n=int(h/9)
    for pas in(0,1):
        for i in range(n):
            t=i/n; y=base-h*.05-(h*.94)*t; L=w*(1-t)**.85*(random.uniform(.72,1.08))+4
            if random.random()<.08 and t<.4: continue
            for sd in(-1,1):
                l=L*random.uniform(.75,1.05); droop=l*random.uniform(.25,.5); k=int(l/3)+2
                x0,y0=cx,y; px=[(x0+sd*l*q/k, y0+droop*(q/k)**1.4-(6 if q==k else 0)) for q in range(k+1)]
                for q,(x,yy) in enumerate(px):
                    f=q/k; lit=.5+.5*sd*f
                    for _ in range(3 if pas==0 else 1):
                        nl=random.uniform(6,17)*(1-.35*f)*(1 if t<.8 else .6); a=random.uniform(.3,1.25)
                        b=(.020+.030*lit+random.uniform(0,.018))*(1 if pas==0 else 1.5)
                        c.set_source_rgba(b*.75,b*1.05,b*1.25,1);c.set_line_width(random.uniform(1.4,2.8));c.move_to(x,yy);c.line_to(x+sd*nl*math.cos(a)*random.uniform(.2,1),yy+nl*math.sin(a));c.stroke()
                    if pas==1 and random.random()<snow*(.35+.65*f):
                        g=random.uniform(.30,.44)+.22*lit;c.set_source_rgba(g*.80,g*.90,g*1.08,.95);c.set_line_width(random.uniform(2.5,6.5)*(1-.4*t));c.move_to(x-sd*4,yy-2);c.line_to(x+sd*random.uniform(3,9),yy+random.uniform(-1,3));c.stroke()
tree(256,1018,1000,205,.75);tree(768,1018,930,150,.55);tree(1280,1018,860,215,.95);tree(1792,1018,980,170,.35)
a=np.frombuffer(s.get_data(),np.uint8).reshape(H,W,4).copy()
al=a[...,3:4].astype(np.float32)/255;rgb=np.where(al>0,a[...,:3]/np.maximum(al,1e-3),0).clip(0,255).astype(np.uint8)
# fyll ut färg bakom kanterna
m=(a[...,3]<8).astype(np.uint8);bl=cv2.GaussianBlur(a[...,:3].astype(np.float32),(0,0),6)/np.maximum(cv2.GaussianBlur(al[...,0],(0,0),6),1e-3)[...,None];rgb=np.where(m[...,None]>0,bl.clip(0,255),rgb).astype(np.uint8)
cv2.imwrite('site/tex/trees.webp',np.dstack([rgb,a[...,3]]),[cv2.IMWRITE_WEBP_QUALITY,84])
bg=np.full((H,W,3),(70,45,35),np.float32);cv2.imwrite('shots/trees.jpg',cv2.resize(rgb*al+bg*(1-al),(1024,512)))
