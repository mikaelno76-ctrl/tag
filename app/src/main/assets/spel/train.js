// Tågets geometri. Samma kod körs i spelet och när ljuset räknas ut i förväg.
import * as THREE from 'three';
export const W=1.6,L=15,H=2.12,TOP=2.55,PITCH=16.4,GW=.62,DOORW=.46;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export class B{
  constructor(){this.m={};this.M=new THREE.Matrix4();this.st=[];this.t=[1,1,1]}
  g(k){return this.m[k]??={p:[],n:[],u:[],c:[],i:[]}}
  tint(r,g,b,f){const o=this.t;this.t=[r,g,b];f();this.t=o}
  at(x,y,z,ry,f,s,rx=0,rz=0){this.st.push(this.M.clone());const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry||0,rz,'YXZ')),typeof s=='number'?V(s,s,s):s?V(...s):V(1,1,1));this.M.multiply(m);f();this.M=this.st.pop()}
  grid(k,nu,nv,f,flip){ // f(u,v)->[x,y,z,s,t]
    const g=this.g(k),b=g.p.length/3,P=[],n1=nu+1;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));
    const nm=new THREE.Matrix3().getNormalMatrix(this.M),a=V(),c=V(),n=V(),q=V(),det=this.M.determinant()<0;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const o=P[j*n1+i];let i0=Math.max(0,i-1),i1=Math.min(nu,i+1),j0=Math.max(0,j-1),j1=Math.min(nv,j+1);
      const A=P[j*n1+i0],A2=P[j*n1+i1],C=P[j0*n1+i],C2=P[j1*n1+i];
      a.set(A2[0]-A[0],A2[1]-A[1],A2[2]-A[2]);c.set(C2[0]-C[0],C2[1]-C[1],C2[2]-C[2]);
      if(a.lengthSq()<1e-12){const jj=j?j-1:j+1;const D=P[jj*n1+i0],D2=P[jj*n1+i1];a.set(D2[0]-D[0],D2[1]-D[1],D2[2]-D[2])}
      n.crossVectors(a,c);if(flip)n.negate();n.applyMatrix3(nm).normalize();
      q.set(o[0],o[1],o[2]).applyMatrix4(this.M);
      g.p.push(q.x,q.y,q.z);g.n.push(n.x,n.y,n.z);g.u.push(o[3]??i/nu,o[4]??j/nv);g.c.push(...this.t)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=b+j*n1+i,r=p+1,s=p+n1,t=s+1;(!!flip!==det)?g.i.push(p,s,r,r,s,t):g.i.push(p,r,s,r,t,s)}
  }
  quad(k,o,u,v,o2={}){const lu=Math.hypot(...u),lv=Math.hypot(...v),c=o2.c||.13,s=o2.uv||1.2,nu=Math.max(1,Math.round(lu/c)),nv=Math.max(1,Math.round(lv/c)),su=o2.su||0,sv=o2.sv||0;
    this.grid(k,nu,nv,(a,b)=>{const S=a*lu/s+su,T=b*lv/s+sv;return[o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b,o2.rot?T:S,o2.rot?S:T]},o2.flip)}
  box(k,x0,y0,z0,x1,y1,z1,o={}){const X=x1-x0,Y=y1-y0,Z=z1-z0,s=o.skip||'',q=(...a)=>this.quad(k,a[0],a[1],a[2],{...o,su:(x0+z0)*.7,sv:y0*.6});
    s.includes('R')||q([x1,y0,z1],[0,0,-Z],[0,Y,0]);s.includes('L')||q([x0,y0,z0],[0,0,Z],[0,Y,0]);
    s.includes('T')||q([x0,y1,z1],[X,0,0],[0,0,-Z]);s.includes('D')||q([x0,y0,z0],[X,0,0],[0,0,Z]);
    s.includes('F')||q([x0,y0,z1],[X,0,0],[0,Y,0]);s.includes('K')||q([x1,y0,z0],[-X,0,0],[0,Y,0])}
  rbox(k,cx,cy,cz,sx,sy,sz,r,o={}){ // rundad låda / dyna
    const hx=sx/2,hy=sy/2,hz=sz/2,n=o.n||5,puff=o.puff||0,s=o.uv||1;
    const f=(ax,bx,sg,ha,hb,hc)=>this.grid(k,o.nu||n,o.nv||n,(u,v)=>{const e=t=>{t=t*2-1;return Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.5))};
      const a=e(u)*ha,b=e(v)*hb,p=[0,0,0];const cxx=3-ax-bx;p[ax]=a;p[bx]=b;p[cxx]=sg*hc;const h=[hx,hy,hz],q=[0,1,2].map(i=>Math.min(h[i]-r,Math.max(r-h[i],p[i])));
      const d=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],l=Math.hypot(...d)||1;const pf=puff*(1-(a/ha)**2)*(1-(b/hb)**2);
      const w=q.map((x,i)=>x+d[i]/l*r);w[cxx]+=sg*pf;return[cx+w[0],cy+w[1],cz+w[2],(a+ha)/s,(b+hb)/s]},((sg>0)!==((ax+1)%3===bx)));
    f(0,1,1,hx,hy,hz);f(0,1,-1,hx,hy,hz);f(0,2,1,hx,hz,hy);f(0,2,-1,hx,hz,hy);f(2,1,1,hz,hy,hx);f(2,1,-1,hz,hy,hx)}
  tube(k,pts,r,o={}){const c=pts.length>2?new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',o.ten??.5):new THREE.LineCurve3(V(...pts[0]),V(...pts[1]));const n=o.n||(pts.length>2?pts.length*4:Math.max(1,Math.round(c.getLength()/(o.c||.3)))),m=o.s||6;
    const fr=c.computeFrenetFrames(n),ln=c.getLength();this.grid(k,m,n,(u,v)=>{const p=c.getPointAt(v),i=Math.round(v*n),a=u*Math.PI*2,R=typeof r=='function'?r(v):r,N=fr.normals[i],Bn=fr.binormals[i];return[p.x+(N.x*Math.cos(a)+Bn.x*Math.sin(a))*R,p.y+(N.y*Math.cos(a)+Bn.y*Math.sin(a))*R,p.z+(N.z*Math.cos(a)+Bn.z*Math.sin(a))*R,u*.3,v*ln]})}
  lathe(k,x,y,z,pr,o={}){const n=o.s||12;let ar=0;for(let i=1;i<pr.length;i++)ar+=(pr[i][0]+pr[i-1][0])*(pr[i][1]-pr[i-1][1]);const fl=ar<-1e-6;this.at(x,y,z,o.ry||0,()=>this.grid(k,n,pr.length-1,(u,v)=>{const p=pr[Math.round(v*(pr.length-1))],a=-u*Math.PI*2;return[Math.cos(a)*p[0],p[1],Math.sin(a)*p[0],u*(o.u||1),p[1]*(o.v||1)]},fl),1,o.rx||0,o.rz||0)}
  ball(k,x,y,z,r,o={}){const pr=[];const m=o.m||6;for(let i=0;i<=m;i++){const a=-Math.PI/2+Math.PI*i/m;pr.push([Math.max(1e-4,Math.cos(a)*r),Math.sin(a)*r*(o.sy||1)])}this.lathe(k,x,y,z,pr,o)}
}
const WOOD=[.62,.60,.58];
// ---------- gemensamt skal ----------
function shell(b,car,o){
  const {win=[],winL,winR,wall='wood',floor='floor',ceil='ceil',tw=WOOD,tc=[1,1,1],sill=.92,head=1.84,ww=1.2,carpet=true,aisle=[-.56,.56],dy=[0,2.02]}=o;
  b.quad(floor,[-W,0,L/2],[2*W,0,0],[0,0,-L],{c:.11,uv:1.6});
  if(carpet)b.tint(...(o.tcar||[1,1,1]),()=>b.grid('carpet',12,Math.round(L/.1),(u,v)=>[aisle[0]+(aisle[1]-aisle[0])*u,.012,L/2-.05-v*(L-.1),u,v*(L-.1)/2.2]));
  const arch=x=>H+(TOP-H)*Math.sqrt(Math.max(0,1-(x/W)**2)*.82+.18*(1-Math.abs(x/W)));
  b.tint(...tc,()=>b.grid(ceil,26,Math.round(L/.13),(u,v)=>{const x=-W+2*W*u;return[x,arch(x),-L/2+v*L,x/1.3,v*L/1.3]}));
  b.tint(...tw,()=>{
    for(const s of[-1,1]){
      const ws=(s<0?winL:winR)||win,x=s*W;let z=-L/2;
      const wq=(z0,z1,y0,y1,k=wall)=>{if(z1-z0<.005)return;s>0?b.quad(k,[x,y0,z0],[0,0,z1-z0],[0,y1-y0,0],{c:.11,su:z0/1.2,sv:y0/1.2}):b.quad(k,[x,y0,z0],[0,0,z1-z0],[0,y1-y0,0],{c:.11,su:z0/1.2,sv:y0/1.2,flip:true})};
      for(const w of ws){const a=w.z-w.w/2,c=w.z+w.w/2;wq(z,a,0,H);wq(a,c,0,w.y0);wq(a,c,w.y1,H);z=c;
        const xo=s*(W+.13);
        // smyg
        b.quad(wall,[x,w.y0,a],[0,0,w.w],[xo-x,0,0],{c:.15,flip:s>0?false:true});b.quad(wall,[x,w.y1,a],[0,0,w.w],[xo-x,0,0],{c:.15,flip:s>0});
        b.quad(wall,[x,w.y0,a],[xo-x,0,0],[0,w.y1-w.y0,0],{c:.15,flip:s<0});b.quad(wall,[x,w.y0,c],[xo-x,0,0],[0,w.y1-w.y0,0],{c:.15,flip:s>0});
        // karm
        const f=(z0,z1,y0,y1)=>{const x0=s>0?x-.028:x,x1=s>0?x:x+.028;b.box(wall,x0,y0,z0,x1,y1,z1,{skip:s>0?'R':'L',rot:z1-z0>y1-y0})};
        f(a-.055,a+.012,w.y0-.05,w.y1+.05);f(c-.012,c+.055,w.y0-.05,w.y1+.05);f(a-.055,c+.055,w.y1-.012,w.y1+.06);
        b.box(wall,s>0?x-.07:x,w.y0-.045,a-.08,s>0?x:x+.07,w.y0+.004,c+.08,{rot:true});
        if(!w.small)b.tint(1,1,1,()=>b.box('brass',s>0?W+.05:-W-.075,(w.y0+w.y1)/2+.16,a,s>0?W+.075:-W-.05,(w.y0+w.y1)/2+.185,c));
      }
      wq(z,L/2,0,H);
      if(o.panel!==false){ // bröstpanel, lister
        const st=o.pz||1.88,n=Math.round((L-.6)/st);
        for(let i=0;i<n;i++){const z0=-L/2+.3+i*(L-.6)/n+.07,z1=-L/2+.3+(i+1)*(L-.6)/n-.07,x0=s>0?x-.018:x,x1=s>0?x:x+.018,k={skip:s>0?'R':'L',c:.2};
          b.box(wall,x0,.16,z0,x1,.2,z1,{...k,rot:true});b.box(wall,x0,.76,z0,x1,.80,z1,{...k,rot:true});b.box(wall,x0,.2,z0,x1,.76,z0+.04,k);b.box(wall,x0,.2,z1-.04,x1,.76,z1,k)}
        b.box(wall,s>0?x-.03:x,0,-L/2,s>0?x:x+.03,.11,L/2,{rot:true,c:.2,skip:s>0?'R':'L'});
        b.box(wall,s>0?x-.05:x,H-.07,-L/2,s>0?x:x+.05,H+.02,L/2,{rot:true,c:.2});
        b.tint(1,1,1,()=>b.box('brass',s>0?x-.012:x,H-.10,-L/2,s>0?x:x+.012,H-.085,L/2,{c:.3}));
      }
    }
    // gavlar
    for(const s of[-1,1]){const z=s*L/2,fl=s>0;
      const eq=(x0,x1,y0,y1)=>b.grid(wall,Math.max(1,Math.round((x1-x0)/.12)),Math.max(2,Math.round((y1(0)-y0)/.12)),(u,v)=>{const x=x0+(x1-x0)*u,yt=y1(x);return[x,y0+(yt-y0)*v,z,x/1.2,(y0+(yt-y0)*v)/1.2]},fl);
      eq(-W,-DOORW,0,arch);eq(DOORW,W,0,arch);if(dy[0]>0)eq(-DOORW,DOORW,0,()=>dy[0]);eq(-DOORW,DOORW,dy[1],arch);
      const zz=s>0?[z-.03,z]:[z,z+.03];
      b.box(wall,-DOORW-.09,dy[0],zz[0],-DOORW,dy[1]+.09,zz[1]);b.box(wall,DOORW,dy[0],zz[0],DOORW+.09,dy[1]+.09,zz[1]);b.box(wall,-DOORW-.12,dy[1],zz[0],DOORW+.12,dy[1]+.1,zz[1],{rot:true});
      if(o.panel!==false)for(const q of[-1,1]){const a=q>0?DOORW+.2:-W+.12,c=q>0?W-.12:-DOORW-.2,k={skip:s>0?'F':'K'};const e=s>0?[z-.016,z]:[z,z+.016];for(const[y0,y1]of[[.16,.8],[.95,1.95]]){b.box(wall,a,y0,e[0],c,y0+.04,e[1],{...k,rot:true});b.box(wall,a,y1-.04,e[0],c,y1,e[1],{...k,rot:true});b.box(wall,a,y0,e[0],a+.04,y1,e[1],k);b.box(wall,c-.04,y0,e[0],c,y1,e[1],k)}}
    }
  });
  car.arch=arch;
}
function gangway(b){for(const s of[-1,1]){const z0=s*L/2,z1=s*PITCH/2,n=10;
  b.quad('iron',[-GW,0,Math.max(z0,z1)],[2*GW,0,0],[0,0,-Math.abs(z1-z0)],{c:.12});
  const pr=(u)=>{const p=[[-GW,0],[-GW,2.1],[GW,2.1],[GW,0]],t=u*3,i=Math.min(2,Math.floor(t)),f=t-i;return[p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f]};
  b.tint(.34,.3,.28,()=>b.grid('leather',24,n*2,(u,v)=>{const[x,y]=pr(u),k=1+.055*Math.cos(v*n*Math.PI*2)*.9;return[x*k,Math.min(2.1,y)*(y>0?1:1)*(y>2?k*.99:1),z0+(z1-z0)*v,u*4,v*.8]},s<0))}}
function door(b,s){const z=s*(L/2+.04),t=.018,w=DOORW+.03;b.tint(...WOOD,()=>{
  const bx=(x0,x1,y0,y1)=>b.box('wood',x0,y0,z-t,x1,y1,z+t,{c:.13});
  bx(-w,-w+.13,0,2.04);bx(w-.13,w,0,2.04);bx(-w+.13,w-.13,0,.95);bx(-w+.13,w-.13,1.72,2.04);
  for(const q of[-1,1]){b.box('wood',-w+.2,.2,z+q*t-(q<0?.012:0),w-.2,.8,z+q*t+(q>0?.012:0))}});
  for(const q of[-1,1]){b.tube('brass',[[w-.07,.92,z+q*.03],[w-.07,.95,z+q*.07],[w-.07,1.15,z+q*.07],[w-.07,1.18,z+q*.03]],.011,{n:10})}}
// ---------- möbler ----------
function bench(b,w,col,o={}){ // rygg mot z=0, blickar mot +z, x centrerad
  b.tint(...WOOD,()=>{b.box('wood',-w/2,0,.02,w/2,.30,.44);});
  b.tint(...col,()=>{b.rbox('velvet',0,.38,.27,w,.17,.52,.06,{n:6,puff:.018,uv:.62});
    // knappstoppad rygg
    const nx=Math.round(w/.155),ny=5,h=.74;
    b.grid('velvet',30,20,(u,v)=>{const x=(u-.5)*w,y=.44+v*h,e=Math.min(1,Math.min(u,1-u)*w/.05)*Math.min(1,Math.min(v,1-v)*h/.06);
      const a=u*nx,c=v*ny,d1=Math.min(...[[0,0],[1,0],[0,1],[1,1],[.5,.5]].map(([i,j])=>Math.hypot((a%1)-i,((c%1)-j)*.95)));
      const q=Math.abs(Math.sin(Math.PI*(a+c)))*Math.abs(Math.sin(Math.PI*(a-c)));
      const D=.10+.045*Math.sqrt(sm(0,.55,d1))+.012*q;return[x,y,.015+(D*Math.sqrt(e))-v*.07+.03,u*w/.62,v*h/.62]});
    b.rbox('velvet',0,1.19,.045,w,.10,.13,.045,{n:4,uv:.62})});
  b.tint(...WOOD,()=>{b.box('wood',-w/2,.0,-.028,w/2,1.17,.0);
    for(const s of o.ends||[-1,1])b.grid('wood',3,12,(u,v)=>{const x=s*(w/2)+(u<.17||u>.84?0:s*.03);const y=v*1.24;const d=y<.48?.50:.50-.40*sm(.48,.80,y)+.02*sm(.8,1.24,y);return[x,y,(u<.5?-.03:d),u*.4,y/1.2]},s>0)});
  if(o.ends)for(const s of o.ends)b.tube('brass',[[s*(w/2+.03),1.12,.0],[s*(w/2+.055),1.18,.03],[s*(w/2+.05),1.27,.07],[s*(w/2-.06),1.28,.07],[s*(w/2-.1),1.22,.05]],.011,{n:9});
}
export function suitcase(b,x,y,z,ry,sx,sy,sz,col){b.at(x,y,z,ry,()=>{b.tint(...col,()=>{b.rbox('leather',0,sy/2,0,sx,sy,sz,.022,{n:4,puff:.006,uv:.5})});
  b.tint(col[0]*.55,col[1]*.5,col[2]*.5,()=>{for(const s of[-1,1]){b.box('leather',s*sx*.28-.018,-.001,-sz/2-.006,s*sx*.28+.018,sy+.005,sz/2+.006,{c:.2,uv:.3})}
    for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1])b.rbox('leather',i*(sx/2-.02),sy/2+j*(sy/2-.02),k*(sz/2-.02),.055,.055,.055,.018,{n:2,uv:.3});
    b.tube('leather',[[-.07,sy*.62,sz/2],[-.06,sy*.62,sz/2+.035],[.06,sy*.62,sz/2+.035],[.07,sy*.62,sz/2]],.010,{n:10})});
  for(const s of[-1,1])b.box('brass',s*sx*.28-.02,sy*.52,sz/2+.004,s*sx*.28+.02,sy*.62,sz/2+.014)})}
const CASES=[[.62,.36,.20],[.42,.22,.13],[.25,.30,.22],[.55,.50,.40],[.36,.13,.12],[.20,.22,.30]];
function curtain(b,s,zc,w,y0,y1,col){b.tint(...col,()=>{for(const q of[-1,1]){const z0=zc+q*(w/2+.05);
  b.grid('linen',26,8,(u,v)=>{const y=y0+(y1-y0)*v,tie=1-.45*Math.exp(-(((y-(y0+.28))/.16)**2)),wd=.26*tie;const z=z0-q*(u*wd)+q*.03,x=s*(W-.055-.026*(1+Math.cos(u*Math.PI*2*5+Math.sin(v*4)*.3))*(.6+.4*tie));return[x,y,z,u*.8,v*1.1]},(s*q)>0)}
  b.grid('linen',36,3,(u,v)=>{const y=y1+.05-v*(.13+.05*Math.abs(Math.sin(u*Math.PI*3))),z=zc-(w/2+.1)+u*(w+.2);return[s*(W-.085-.012*(1+Math.cos(u*Math.PI*2*17))),y,z,u*1.6,v*.2]},s>0)});
  b.tube('brass',[[s*(W-.07),y1+.045,zc-w/2-.14],[s*(W-.07),y1+.045,zc+w/2+.14]],.011)}
function globe(b,x,y,z,lamps,c,I,r=.10){b.lathe('brass',x,y,z,[[.002,.30],[.075,.295],[.085,.27],[.03,.24],[.018,.20],[.02,.13],[.055,.11],[.062,.085],[.05,.08]],{s:14});b.ball('glow',x,y,z,r,{s:14,m:8});b.lathe('brass',x,y,z,[[.012,-r-.035],[.022,-r-.015],[.012,-r+.004]],{s:8});lamps.push({p:[x,y,z],r:r*.8,c,I})}
function sconce(b,s,z,y,lamps,c,I){b.tube('brass',[[s*(W-.02),y-.10,z],[s*(W-.08),y-.13,z],[s*(W-.13),y-.09,z],[s*(W-.13),y-.02,z]],.009,{n:12});b.lathe('brass',s*(W-.02),y-.10,z,[[.001,-.05],[.03,-.035],[.03,.035],[.001,.05]],{s:8});
  b.lathe('glow',s*(W-.13),y,z,[[.018,-.02],[.034,0],[.04,.03],[.05,.075],[.062,.095]],{s:12});b.lathe('brass',s*(W-.13),y,z,[[.001,-.035],[.024,-.028],[.026,-.012]],{s:10});lamps.push({p:[s*(W-.14),y+.05,z],r:.045,c,I})}
function cup(b,x,y,z){b.tint(.9,.88,.82,()=>{b.lathe('paint',x,y,z,[[.001,.004],[.06,.008],[.07,.014],[.062,.013],[.03,.008],[.024,.014],[.034,.05],[.038,.07],[.034,.068],[.028,.05]],{s:12})});b.tint(.13,.06,.03,()=>b.lathe('paint',x,y,z,[[.034,.056],[.001,.057]],{s:10}))}
function book(b,x,y,z,ry,c){b.at(x,y,z,ry,()=>{b.tint(...c,()=>b.box('paint',-.07,0,-.1,.07,.03,.1));b.tint(.8,.75,.6,()=>b.box('paint',-.062,.004,-.103,.073,.026,.103))})}
// ---------- vagnar ----------
const WARM=[1,.66,.34],AMB=[1,.56,.26],GREEN=[.62,.95,.55];
function seatCar(o){const car={lamps:[],col:[],seats:[],win:[],parts:{}},b=new B(),r=rng(o.seed||5);car.parts.main=b;
  const n=7,p=(L-1.9)/n,zs=[...Array(n)].map((_,i)=>-L/2+.95+p*(i+.5)),wins=zs.map(z=>({z,w:1.2,y0:.94,y1:1.84}));car.win=[...wins.map(w=>({...w,s:-1})),...wins.map(w=>({...w,s:1}))];car.zs=zs;
  const flip=!!o.flip;if(flip){b.M.makeRotationZ(Math.PI).setPosition(0,TOP,0)}
  shell(b,car,{win:wins,pz:p,tw:o.tw,tc:o.tc,tcar:o.tcar,dy:flip?[.51,2.53]:[0,2.02]});
  const bw=.93,bx=1.6-bw/2-.03;const rack=o.old?b:(car.parts.rack=new B());
  for(const s of[-1,1]){zs.forEach((z,i)=>{
    for(const q of[-1,1])b.at(s*bx,0,z-q*(p/2-.035),q>0?0:Math.PI,()=>bench(b,bw,o.vel,{ends:[(q>0?1:-1)*-s]}));
    b.tint(...(o.tw||WOOD),()=>{b.box('wood',s>0?1.13:-1.58,.70,z-.2,s>0?1.58:-1.13,.725,z+.2,{c:.09});b.tube('wood',[[s*1.55,.35,z],[s*1.3,.68,z]],.016)});b.tube('brass',[[s*1.125,.712,z-.2],[s*1.125,.712,z+.2]],.014);
    curtain(b,s,z,1.2,.98,1.86,o.cur);
    // hylla
    for(const x of[1.18,1.30,1.42,1.54])b.tube('brass',[[s*x,1.965,z-p/2],[s*x,1.965,z+p/2]],.008,{c:.6});b.tube('brass',[[s*1.17,2.03,z-p/2],[s*1.17,2.03,z+p/2]],.008,{c:.6});
    b.tube('brass',[[s*1.58,1.83,z-p/2],[s*1.45,1.90,z-p/2],[s*1.2,1.95,z-p/2],[s*1.17,2.03,z-p/2]],.012,{n:12});
    if(r()<.8){const c=CASES[r()*6|0];suitcase(rack,s*1.36,1.975,z-.3+r()*.15,Math.PI/2*s+(r()-.5)*.1,.52+r()*.12,.2+r()*.05,.32,c)}
    if(r()<.6){const c=CASES[r()*6|0];suitcase(rack,s*1.37,1.975,z+.38+r()*.1,Math.PI/2*s+(r()-.5)*.14,.40+r()*.08,.17+r()*.06,.30,c)}
    if(!o.old){if(r()<.5)cup(b,s*1.3,.725,z+.08);if(r()<.45)book(b,s*1.36,.726,z-.08,r()*3,[.1+r()*.3,.08,.06+r()*.2])}
    if(!flip){for(const q of[-1,1])car.seats.push({x:s*1.02,z:z-q*(p/2-.40),dir:q,s,bay:i});}
  });
  if(!flip)for(let i=0;i<=n;i++){const z=-L/2+.95+p*i;const a=i==0?-.03:-.5,c=i==n?.03:.5;car.col.push([s>0?.64:-1.6,z+a,s>0?1.6:-.64,z+c])}
  if(!flip)for(const z of zs)car.col.push([s>0?1.1:-1.6,z-.22,s>0?1.6:-1.1,z+.22]);
  if(!o.old||1)for(let i=1;i<n;i++)if(o.sc?o.sc.includes(i*s):i%2==(s>0?1:0))sconce(b,s,-L/2+.95+p*i,1.55,car.lamps,o.lc||AMB,(o.li||1)*.45)}
  for(const z of[-5.2,-1.75,1.75,5.2]){if(o.dead?.includes(z))globe(b,0,2.22,z,[],WARM,0,.09);else globe(b,0,2.22,z,car.lamps,o.lc||WARM,2.3*(o.li||1));if(flip)car.col.push([-.13,z-.13,.13,z+.13])}
  if(flip)for(const l of car.lamps){l.p=[-l.p[0],TOP-l.p[1],l.p[2]]}
  if(flip)for(const s of[-1,1])car.col.push([s>0?1.32:-1.6,-7.5,s>0?1.6:-1.32,7.5]);
  car.flip=flip;return car}
function diner(){const car={lamps:[],col:[],win:[],parts:{},seats:[]},b=new B();car.parts.main=b;
  const zs=[6-.1,3.75,1.6,-.55,-2.7],w=zs.map(z=>({z,w:1.35,y0:.94,y1:1.84})).reverse(),wl=w.slice(1),wr=w;
  car.win=[...wl.map(q=>({...q,s:-1})),...wr.map(q=>({...q,s:1}))];
  shell(b,car,{winL:wl,winR:wr,tc:[1,.96,.86],pz:2.15,tcar:[.75,.95,1.2]});
  const cl=[.92,.90,.84],cur=[.10,.20,.17];
  for(const s of[-1,1])(s<0?wl:wr).forEach((q,i)=>{const z=q.z;curtain(b,s,z,1.35,.98,1.86,cur);
    const cx=s*1.12,hx=.42,hz=.36;b.tint(...cl,()=>{b.quad('linen',[cx-hx,.765,z+hz],[2*hx,0,0],[0,0,-2*hz],{c:.06,uv:.5});
      b.grid('linen',88,7,(u,v)=>{const P=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz],[-hx,-hz]],t=u*4,k=Math.min(3,t|0),f=t-k,x=P[k][0]+(P[k+1][0]-P[k][0])*f,zz=P[k][1]+(P[k+1][1]-P[k][1])*f,l=Math.hypot(x,zz),cr=Math.pow(Math.abs(2*(f-.5)),4),o=v*(.015+.018*Math.sin(u*Math.PI*2*18)+.05*cr);return[cx+x*(1+o/l),.765-v*(.26+.05*cr),z+zz*(1+o/l),u*6,v*.6]})});
    b.lathe('brass',cx,0,z,[[.001,.02],[.17,.015],[.18,.03],[.05,.07],[.032,.2],[.032,.74]],{s:12});
    const lx=s*1.44;b.lathe('brass',lx,.766,z,[[.055,0],[.055,.012],[.018,.03],[.012,.09],[.02,.12],[.01,.15],[.01,.24]],{s:12});b.lathe('shade',lx,.766,z,[[.105,.15],[.10,.17],[.075,.24],[.058,.285]],{s:18});car.lamps.push({p:[lx,.96,z],r:.045,c:[1,.58,.30],I:.50});
    for(const q of[-1,1]){b.tint(.9,.88,.84,()=>b.lathe('paint',s*1.05,.767,z+q*.21,[[.001,.004],[.06,.006],[.10,.016],[.105,.019],[.10,.021],[.06,.011],[.001,.009]],{s:18}));
      b.box('silver',s*1.05-.13,.768,z+q*.21-.07,s*1.05-.12,.773,z+q*.21+.07);b.box('silver',s*1.05+.12,.768,z+q*.21-.08,s*1.05+.128,.772,z+q*.21+.08);
      b.lathe('glassy',s*.86,.766,z+q*.12,[[.03,.002],[.004,.01],[.004,.07],[.026,.095],[.03,.13],[.025,.15]],{s:10});
      // stol
      b.at(s*1.05,0,z+q*.72,q>0?Math.PI:0,()=>{b.tint(...WOOD,()=>{for(const i of[-1,1]){b.tube('wood',[[i*.19,0,.19],[i*.18,.43,.18]],.018);b.tube('wood',[[i*.18,0,-.22],[i*.18,.45,-.18],[i*.19,.8,-.22],[i*.15,1.0,-.25]],.018,{n:12})}
        b.tube('wood',[[-.15,1.0,-.25],[0,1.05,-.265],[.15,1.0,-.25]],.024,{n:8});b.box('wood',-.21,.38,-.2,.21,.43,.21)});b.tint(.45,.75,.95,()=>{b.rbox('velvet',0,.455,.0,.42,.09,.42,.04,{n:5,puff:.02,uv:.6});b.rbox('velvet',0,.78,-.22,.29,.36,.05,.022,{n:4,puff:.015,uv:.6})})});
      car.col.push([s*1.05-.22,z+q*.72-.24,s*1.05+.22,z+q*.72+.24])}
    car.col.push([s>0?.66:-1.6,z-.38,s>0?1.6:-.66,z+.38])});
  // bar till vänster fram
  b.tint(.5,.46,.44,()=>{b.box('wood',-1.02,0,-6.9,-.66,1.02,-3.75,{c:.1});for(let i=0;i<5;i++){const z=-6.75+i*.62;b.box('wood',-.66,.14,z,-.645,.86,z+.48)}});
  b.tint(.75,.72,.7,()=>b.rbox('wood',-.84,1.045,-5.32,.46,.05,3.25,.02,{n:4,nu:4,nv:22,uv:1.2}));b.tube('brass',[[-.60,.18,-6.85],[-.60,.18,-3.8]],.018);
  car.col.push([-1.08,-7.0,-.58,-3.65]);
  b.tint(...WOOD,()=>{b.box('wood',-1.6,0,-6.95,-1.38,.9,-3.7,{c:.12});for(const y of[1.25,1.6])b.box('wood',-1.6,y,-6.95,-1.42,y+.025,-3.7,{c:.12});for(const z of[-6.95,-5.35,-3.73])b.box('wood',-1.6,.9,z,-1.41,2.0,z+.03)});
  const r=rng(9);for(const y of[.9,1.275,1.625])for(let z=-6.8;z<-3.85;z+=.105+r()*.05){if(Math.abs(z+5.34)<.06)continue;const h=.2+r()*.09,k=[[.10,.22,.08],[.25,.10,.03],[.05,.10,.14],[.35,.28,.12],[.3,.03,.03]][r()*5|0];b.tint(...k,()=>b.lathe('glassy',-1.5+r()*.03,y,z,[[.001,.001],[.034,.002],[.036,h*.55],[.030,h*.66],[.013,h*.76],[.012,h],[.001,h+.003]],{s:9}))}
  cup(b,-.82,1.07,-4.5);cup(b,-.78,1.07,-4.7);b.lathe('silver',-.86,1.07,-5.9,[[.09,.0],[.10,.02],[.11,.12],[.10,.26],[.05,.33],[.02,.36],[.03,.38],[.001,.40]],{s:16});b.tint(.4,.2,.08,()=>b.lathe('paint',-.84,1.07,-6.35,[[.001,.10],[.10,.10],[.13,.06],[.05,.02],[.09,0]],{s:14}));
  for(const z of[-6.3,-5.2,-4.1]){b.lathe('brass',-.84,1.72,z,[[.004,.75],[.004,.14],[.03,.12],[.035,.09]],{s:8});b.lathe('shade',-.84,1.72,z,[[.11,-.03],[.09,.05],[.035,.095]],{s:16});car.lamps.push({p:[-.84,1.72,z],r:.04,c:[1,.62,.32],I:.62})}
  for(const z of[5.0,1.6,-1.9])globe(b,0,2.24,z,car.lamps,WARM,1.35);
  return car}
function sleeper(){const car={lamps:[],col:[],win:[],parts:{},comp:[],seats:[]},b=new B();car.parts.main=b;
  const n=4,z0=-6.2,cl=3.1,cz=[...Array(n)].map((_,i)=>z0+cl*(i+.5));car.comp=cz;
  const wl=cz.slice(0,3).map(z=>({z,w:.9,y0:.98,y1:1.80})),wr=[-5.2,-3.1,-1,1,3.1,5.2].map(z=>({z,w:1.15,y0:.94,y1:1.84}));car.win=[...wl.map(q=>({...q,s:-1})),...wr.map(q=>({...q,s:1}))];
  shell(b,car,{winL:wl,winR:wr,aisle:[.47,1.57],pz:2.1,tcar:[.62,.62,.8],tc:[.92,.95,.9]});
  const px=.42,t=.03;b.tint(...WOOD,()=>{const ytop=x=>car.arch(x);
    for(let i=0;i<n;i++){const c=cz[i],a=c-cl/2,e=c+cl/2,dw=.42;
      for(const x of[px-t,px+t]){const fl=x>px;const q=(zA,zB,y0,y1)=>b.quad('wood',[x,y0,zA],[0,0,zB-zA],[0,y1-y0,0],{c:.11,su:zA/1.2,sv:y0/1.2,flip:fl});q(a,c-dw,0,ytop(x));q(c+dw,e,0,ytop(x));q(c-dw,c+dw,2.0,ytop(x))}
      b.box('wood',px-t,0,c-dw-.02,px+t,2.0,c-dw);b.box('wood',px-t,0,c+dw,px+t,2.0,c+dw+.02);b.box('wood',px-t-.012,1.98,c-dw-.07,px+t+.012,2.05,c+dw+.07,{rot:true});
      for(const s of[-1,1]){const zz=c+s*(dw+.045);b.box('wood',px+t,0,zz-.045,px+t+.014,2.0,zz+.045)}
      car.col.push([px-.05,a,px+.05,c-dw],[px-.05,c+dw,px+.05,e])}
    for(let i=0;i<=n;i++){const z=z0+cl*i;for(const s of[-1,1])b.grid('wood',18,20,(u,v)=>{const x=-W+(px+W)*u;return[x,car.arch(x)*v,z+s*.025,x/1.2,car.arch(x)*v/1.2]},s<0);b.quad('wood',[px+t,0,z+.025],[0,0,-.05],[0,car.arch(px),0]);car.col.push([-1.6,z-.04,px,z+.04])}});
  cz.forEach((c,i)=>{if(i==3)return toilet(b,car,c,cl,px,t);const bl=[[.32,.06,.06],[.08,.15,.24],[.10,.20,.10],[.34,.24,.10]][i];
    for(const s of[-1,1]){const z=c+s*(cl/2-.42);for(const[y,up]of[[.40,0],[1.42,1]]){b.tint(...WOOD,()=>{b.box('wood',-1.58,y-.12,z-.38,.22,y,z+.38,{c:.13});if(up)b.box('wood',-1.3,y,z-s*.38-.012,-.1,y+.16,z-s*.38+.012);if(!up)b.box('wood',-1.58,0,z-s*.36-.01,.22,y-.12,z-s*.36+.01,{c:.14})});
      b.tint(.8,.78,.72,()=>{b.rbox('linen',-.68,y+.07,z,1.76,.14,.72,.05,{n:8,puff:.01,uv:.7});b.rbox('linen',-1.33,y+.18,z,.36,.13,.56,.06,{n:7,puff:.03,uv:.5})});
      b.tint(...bl,()=>b.grid('linen',22,18,(u,v)=>{const x=-1.05+u*1.25,q=(v-.5)*2,zz=z+q*.385,yy=y+.155-Math.pow(Math.abs(q),7)*.17+.018*Math.sin(u*9+q*4+i)*Math.cos(q*5+u*6)+(u>.9?-.15*sm(.9,1,u):0);return[x,yy,zz,u*2.2,v*1.4]},true))}
      car.col.push([-1.6,Math.min(c+s*(cl/2),c+s*(cl/2-.82)),.26,Math.max(c+s*(cl/2),c+s*(cl/2-.82))]);
      if(s>0){b.tube('brass',[[.26,.1,z-.4],[.26,1.9,z-.4]],.013);b.tube('brass',[[.26,.1,z-.12],[.26,1.9,z-.12]],.013);for(let y=.35;y<1.8;y+=.3)b.tube('brass',[[.26,y,z-.4],[.26,y,z-.12]],.011)}}
    b.tint(...WOOD,()=>b.box('wood',-1.58,.70,c-.26,-1.22,.735,c+.26));b.tint(.85,.84,.8,()=>b.lathe('paint',-1.4,.735,c,[[.03,.0],[.06,.02],[.13,.07],[.14,.08],[.125,.078],[.05,.03],[.001,.025]],{s:18}));
    car.col.push([-1.6,c-.28,-1.2,c+.28]);curtain(b,-1,c,.9,1.02,1.82,bl.map(q=>q*.8));
    b.lathe('brass',-.6,car.arch(-.6)-.04,c,[[.05,.04],[.045,.01],[.02,-.01]],{s:10});b.ball('glow',-.6,car.arch(-.6)-.09,c,.055,{s:12});car.lamps.push({p:[-.6,car.arch(-.6)-.1,c],r:.045,c:AMB,I:i==2?.45:1.0});
    // dörrdraperi
    b.tint(...bl,()=>b.grid('linen',30,10,(u,v)=>[px-.06-.02*Math.cos(u*Math.PI*14),.06+v*1.92,c-.42+u*.24,u,v*1.6],true));b.tube('brass',[[px-.07,1.985,c-.45],[px-.07,1.985,c+.45]],.01);
  });
  wr.forEach(q=>curtain(b,1,q.z,1.15,.98,1.86,[.30,.22,.10]));b.tube('brass',[[1.54,.90,-6.2],[1.54,.90,6.2]],.014,{c:.4});
  for(const z of[-6.75,-3.1,0,3.1,6.75]){const x=Math.abs(z)>6.5?0:1.0,y=car.arch(x)-.24;globe(b,x,y,z,car.lamps,WARM,Math.abs(z)>6.5?.8:1.05,.075)}
  for(let i=0;i<n;i++)b.at(px+t+.004,1.55,cz[i]+.52,Math.PI/2,()=>b.box('brass',-.05,-.05,0,.05,.05,.008));
  return car}
// toaletten: två bås, handfat och spegel
function toilet(b,car,c,cl,px,t){const a=c-cl/2+.03,e=c+cl/2-.03,X0=-W,X1=px-t-.004,GR=[.20,.33,.26],H1=.16,H2=1.96;
  b.quad('check',[X0+.002,.008,e],[X1-X0,0,0],[0,0,a-e],{c:.09,uv:1.0});
  b.quad('tile',[X0+.006,0,a],[0,0,e-a],[0,1.5,0],{c:.10,uv:1.0,flip:true});for(const s of[-1,1])b.quad('tile',[X0,0,s<0?a+.004:e-.004],[X1-X0,0,0],[0,1.5,0],{c:.10,uv:1.0,flip:s>0});
  for(const s of[-1,1])b.quad('tile',[X1,0,s<0?a:c+.46],[0,0,c-.46-a],[0,1.5,0],{c:.10,uv:1.0});
  b.tint(...GR,()=>{b.box('paint',X0,1.5,a,X0+.03,1.54,e,{c:.2})});
  car.stalls=[];
  for(const s of[-1,1]){const zf=c+s*.62,zw=s<0?a:e,xs=-.26,bx=(x0,y0,z0,x1,y1,z1)=>b.box('paint',Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),{c:.12});
    b.tint(...GR,()=>{bx(X0,H1,zf-.014,-1.28,H2,zf+.014);bx(-.58,H1,zf-.014,xs,H2,zf+.014);bx(xs-.014,H1,zw,xs+.014,H2,zf);bx(X0,H2,zf-.02,xs+.014,H2+.04,zf+.02);bx(xs-.02,H2,zw,xs+.02,H2+.04,zf)});
    for(const x of[-1.28,-.58,xs])b.tube('brass',[[x,0,zf],[x,H1+.03,zf]],.013);
    // stol, sits, cistern, kedja
    const z=zw-s*.34,k=-.93;b.tint(.86,.85,.80,()=>{b.at(k,0,z,0,()=>b.lathe('paint',0,0,0,[[.13,0],[.125,.05],[.095,.14],[.12,.26],[.185,.37],[.200,.40],[.195,.415],[.165,.41],[.13,.30],[.05,.22],[.001,.21]],{s:22}),[1,1,1.18]);
      b.box('paint',k-.23,1.55,zw,k+.23,1.86,zw-s*.17,{c:.12});});
    b.tint(...WOOD,()=>b.at(k,.425,z,0,()=>b.grid('wood',26,6,(u,v)=>{const q=u*Math.PI*2,r=v*Math.PI*2,R=.170+.033*Math.cos(r);return[Math.cos(q)*R,.014*Math.sin(r),Math.sin(q)*R*1.18,u*2,v*.2]},true)));
    b.tube('brass',[[k,1.55,zw-s*.09],[k,.42,zw-s*.07]],.02);b.tube('brass',[[k+.19,1.60,zw-s*.17],[k+.19,1.60,zw-s*.22],[k+.19,1.05,zw-s*.22]],.004,{n:12,s:4});b.tint(.8,.78,.7,()=>b.lathe('paint',k+.19,1.0,zw-s*.22,[[.001,-.05],[.014,-.04],[.017,-.01],[.009,.03],[.001,.05]],{s:10}));
    b.tint(.92,.90,.84,()=>b.at(X0+.10,.78,zw-s*.42,0,()=>b.lathe('paint',0,0,0,[[.02,-.055],[.055,-.055],[.055,.055],[.02,.055]],{s:14}),1,Math.PI/2));
    car.stalls.push({z:zf,s,x0:-1.28,x1:-.58,k,bz:z,y0:H1,y1:H2-.02});car.col.push([X0,Math.min(zf,zw),xs+.02,Math.max(zf,zw)])}
  // handfat och kran
  b.tint(.88,.87,.83,()=>{b.at(-1.36,.80,c,0,()=>b.lathe('paint',0,0,0,[[.05,-.14],[.13,-.10],[.20,-.02],[.225,.03],[.215,.045],[.19,.03],[.12,-.04],[.03,-.07],[.001,-.07]],{s:26}),[1,1,1.25]);b.lathe('paint',-1.40,0,c,[[.10,0],[.075,.06],[.055,.4],[.07,.68]],{s:16})});
  b.tube('brass',[[-1.56,.90,c],[-1.52,.98,c],[-1.43,.99,c],[-1.40,.93,c]],.013,{n:14});for(const s of[-1,1])b.lathe('brass',-1.54,.90,c+s*.11,[[.012,-.02],[.012,.03],[.03,.035],[.03,.05],[.001,.055]],{s:8});
  const mw=.36;for(const[y0,y1,z0,z1]of[[1.12,1.16,-mw,mw],[1.90,1.94,-mw,mw],[1.12,1.94,-mw,-mw+.04],[1.12,1.94,mw-.04,mw]])b.box('brass',X0+.006,y0,c+z0,X0+.045,y1,c+z1,{c:.2});car.mirror={x:X0+.016,y:1.53,z:c,w:mw*2-.08,h:.74};
  car.col.push([-1.6,c-.27,-1.14,c+.27]);
  b.tint(.9,.88,.8,()=>b.grid('linen',12,8,(u,v)=>[X1-.05-.012*Math.cos(u*20),1.35-v*.55,c+.60+u*.30,u*.6,v],false));b.tube('brass',[[X1-.05,1.355,c+.56],[X1-.05,1.355,c+.94]],.008);
  b.tube('brass',[[X0+.01,2.03,c],[X0+.10,2.06,c],[X0+.14,2.02,c]],.010,{n:8});b.ball('glow',X0+.14,1.985,c,.045,{s:12});car.lamps.push({p:[X0+.14,1.985,c],r:.04,c:[.88,.95,.72],I:.95});
  b.tint(.25,.17,.12,()=>{b.lathe('wood',-.45,0,c+.40,[[.09,0],[.10,.02],[.115,.24],[.10,.245],[.09,.03],[.001,.03]],{s:14})});b.tube('wood',[[-.45,.05,c+.40],[-.36,1.25,c+.50]],.012);
}
function crate(b,x,y,z,ry,sx,sy,sz){b.at(x,y,z,ry,()=>{b.box('crate',-sx/2+.015,.01,-sz/2+.015,sx/2-.015,sy-.01,sz/2-.015,{c:.12,uv:.9});b.tint(.8,.78,.74,()=>{const w=.07;for(const s of[-1,1]){for(const q of[-1,1]){b.box('crate',-sx/2,q>0?sy-w:0,s>0?sz/2-.02:-sz/2,sx/2,q>0?sy:w,s>0?sz/2:-sz/2+.02,{rot:true});b.box('crate',q>0?sx/2-w:-sx/2,w,s>0?sz/2-.02:-sz/2,q>0?sx/2:-sx/2+w,sy-w,s>0?sz/2:-sz/2+.02);
    b.box('crate',s>0?sx/2-.02:-sx/2,q>0?sy-w:0,-sz/2,s>0?sx/2:-sx/2+.02,q>0?sy:w,sz/2,{rot:true});b.box('crate',s>0?sx/2-.02:-sx/2,w,q>0?sz/2-w:-sz/2,s>0?sx/2:-sx/2+.02,sy-w,q>0?sz/2:-sz/2+w)}}})})}
function barrel(b,x,z,h=.8,r=.3){b.lathe('crate',x,0,z,[[r*.82,0],[r*.93,h*.2],[r,h*.5],[r*.93,h*.8],[r*.82,h],[r*.78,h-.02],[.001,h-.02]],{s:18,u:2,v:1});for(const y of[.08,.3,.7,.92])b.lathe('iron',x,0,z,[[r*(.83+.17*(1-(2*y-1)**2))+.006,h*y-.02],[r*(.83+.17*(1-(2*y-1)**2))+.006,h*y+.02]],{s:18})}
function baggage(){const car={lamps:[],col:[],win:[],parts:{},seats:[]},b=new B();car.parts.main=b;
  const w=[-4.6,0,4.6].map(z=>({z,w:.7,y0:1.5,y1:1.88,small:1}));car.win=[...w.map(q=>({...q,s:-1})),...w.map(q=>({...q,s:1}))];
  shell(b,car,{win:w,wall:'crate',ceil:'crate',carpet:false,panel:false,tw:[.75,.72,.7],tc:[.6,.58,.55]});
  b.tint(1.2,1.2,1.2,()=>{for(let z=-6.6;z<7;z+=1.65){for(const s of[-1,1])b.box('iron',s>0?W-.05:-W,0,z-.03,s>0?W:-W+.05,H,z+.03);b.grid('iron',16,1,(u,v)=>{const x=-W+u*2*W;return[x,car.arch(x)-.045,z-.03+v*.06,u*3,v*.06]})}
    for(const q of car.win)for(const i of[-1,0,1])b.tube('iron',[[q.s*(W+.03),q.y0,q.z+i*.18],[q.s*(W+.03),q.y1,q.z+i*.18]],.01)});
  const C=(x,y,z,ry,sx,sy,sz)=>{crate(b,x,y,z,ry,sx,sy,sz);if(y<.5){const e=Math.max(sx,sz)/2+Math.abs(ry)*.1;car.col.push([x-sx/2-.02,z-sz/2-.02,x+sx/2+.02,z+sz/2+.02])}};
  const r=rng(21),S=(x,y,z,ry,k,big=1)=>{const c=CASES[k];suitcase(b,x,y,z,ry,.66*big,.24*big,.42*big,c)};
  C(-1.15,0,6.3,.04,.8,.75,.9);C(-1.2,.75,6.25,-.1,.6,.55,.6);C(1.12,0,6.4,-.03,.85,.6,.8);S(1.1,.6,6.4,.2,0);S(1.12,.84,6.38,-.1,4,.85);
  C(1.1,0,4.9,.02,.8,.9,1.1);S(1.1,.9,4.9,1.5,1);barrel(b,-1.2,5.1);barrel(b,-1.18,4.4,.78,.29);car.col.push([-1.52,4.08,-.88,5.42]);
  C(-1.15,0,3.2,0,.8,.6,1.1);C(1.15,0,3.2,.03,.75,.5,.8);S(1.12,.5,3.2,1.4,2,1.1);S(1.1,.76,3.2,1.65,3);S(1.13,1.0,3.2,1.5,5,.8);
  // hylla med väskor
  for(const s of[1]){b.tint(1,1,1,()=>{for(const y of[.1,.85,1.55])b.box('crate',.98,y,-1.6,1.58,y+.04,1.9,{c:.13,rot:true});for(const z of[-1.6,.12,1.86])b.box('crate',.98,0,z,1.03,2.0,z+.05)});car.col.push([.94,-1.64,1.6,1.94]);
    let k=0;for(const y of[.14,.89,1.59])for(let z=-1.2;z<1.7;z+=.78){if(y>1.5&&r()<.4)continue;S(1.27,y,z,Math.PI/2+(r()-.5)*.15,(k++*5+2)%6,.92);if(r()<.6&&y<1.4)S(1.27,y+.222,z,Math.PI/2+(r()-.5)*.2,(k*3)%6,.8)}}
  C(-1.05,0,1.1,.02,1.0,.95,1.3);C(-1.15,.95,1.2,.2,.7,.5,.8);
  C(1.1,0,-2.9,-.02,.85,.8,1.0);C(1.12,.8,-2.9,.12,.6,.6,.6);C(-1.1,0,-3.4,.0,.9,1.15,1.2);C(1.1,0,-4.6,.05,.8,.55,.9);barrel(b,1.18,-5.6);barrel(b,1.2,-6.3,.8,.29);car.col.push([.86,-6.62,1.52,-5.28]);C(-1.15,0,-5.9,.03,.85,.7,1.1);S(-1.12,.7,-5.9,1.7,0,1.05);
  // öppen plats för väskan som andas
  car.breath={x:-1.12,y:0,z:-1.35};car.col.push([-1.5,-1.75,-.78,-.95]);
  // fågelbur
  b.lathe('brass',1.1,.55,-4.6,[[.001,0],[.16,.0],[.165,.02],[.15,.025]],{s:16});for(let i=0;i<14;i++){const a=i/14*Math.PI*2,c=Math.cos(a),s=Math.sin(a);b.tube('brass',[[1.1+c*.15,.57,-4.6+s*.15],[1.1+c*.15,.82,-4.6+s*.15],[1.1+c*.09,.95,-4.6+s*.09],[1.1,.99,-4.6]],.0035,{n:9,s:4})}b.tube('brass',[[1.1,.99,-4.6],[1.1,1.04,-4.6]],.006);
  for(const z of[5.6,.3,-4.9]){b.lathe('iron',0,2.08,z,[[.004,.45],[.004,.10],[.03,.10],[.17,.0],[.175,-.01],[.03,.08]],{s:18});b.ball('glow',0,2.05,z,.045,{s:10});car.lamps.push({p:[0,2.03,z],r:.04,c:[1,.62,.30],I:z==.3?1.0:1.5})}
  car.lantern={x:-1.12,y:.6,z:3.2};return car}
function loco(){const car={lamps:[],col:[],win:[],parts:{},seats:[],valves:[]},b=new B();car.parts.main=b;
  shell(b,car,{win:[],wall:'iron',floor:'iron',ceil:'iron',carpet:false,panel:false,tw:[1,1,1],tc:[.8,.8,.8]});
  // koltender
  const r=rng(4);for(const s of[-1,1]){b.tint(1.2,1.2,1.2,()=>{b.box('iron',s>0?.62:-.68,0,2.2,s>0?.68:-.62,1.05,7.4,{c:.13})});
    b.grid('coal',22,52,(u,v)=>{const x=.66+u*.94,z=2.2+v*5.2;const n=.09*Math.sin(x*17+z*9)*Math.sin(z*13-x*5)+.07*Math.sin(x*31+z*23)*Math.sin(z*29);return[s*x,.95+.65*sm(0,.9,u)+n,z,u*2.2,v*11]},s>0?true:false);car.col.push([s>0?.6:-1.6,2.1,s>0?1.6:-.6,7.5]);b.quad('iron',[s>0?.62:-1.6,0,2.2],[.98,0,0],[0,1.6,0],{flip:true})}
  for(let i=0;i<46;i++){const s=r()<.5?-1:1;b.at(s*(.2+r()*.42),.03,2+r()*5.2-(i>30?5:0),r()*6,()=>b.rbox('coal',0,0,0,.05+r()*.08,.05+r()*.05,.05+r()*.07,.012,{n:2,uv:.2}))}
  // eldstad: ringar runt hål
  const fz=-7.0,cy=1.2;b.tint(1.3,1.3,1.35,()=>{b.grid('iron',48,10,(u,v)=>{const a=u*Math.PI*2,R0=.62,k=1/Math.max(Math.abs(Math.cos(a))/1.58,Math.abs(Math.sin(a))/(Math.sin(a)>0?1.33:1.2)),R=R0+(k-R0)*v;return[Math.cos(a)*R,cy+Math.sin(a)*R,fz+.0,Math.cos(a)*R/1.2,Math.sin(a)*R/1.2]},true);
    b.grid('iron',48,8,(u,v)=>{const a=u*Math.PI*2,t=v*Math.PI;return[Math.cos(a)*(.70-.09*Math.cos(t)),cy+Math.sin(a)*(.70-.09*Math.cos(t)),fz+.12*Math.sin(t),u*6,v*.3]},true);
    b.grid('iron',48,6,(u,v)=>{const a=u*Math.PI*2;return[Math.cos(a)*.62,cy+Math.sin(a)*.62,fz-v*.45,u*4,v*.5]})});
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;b.ball('iron',Math.cos(a)*.92,cy+Math.sin(a)*.86,fz+.01,.035,{s:8,m:4})}
  // rör och manometrar
  const pipe=(pts,R)=>b.tube('brass',pts,R,{n:pts.length*6,s:10,ten:.2});
  pipe([[-1.5,2.2,2],[-1.5,2.2,-3],[-1.5,2.15,-5.5],[-1.3,1.9,-6.6],[-1.0,1.8,-6.95]],.05);pipe([[1.5,2.1,2],[1.5,2.1,-3.5],[1.48,1.9,-6],[1.2,1.75,-6.9]],.06);pipe([[1.52,1.75,2],[1.52,1.75,-6.9]],.03);pipe([[-1.52,1.0,2],[-1.52,1.0,-2],[-1.52,.6,-2.6],[-1.52,.6,-6.9]],.045);pipe([[.4,2.42,2],[.4,2.42,-4],[.3,2.3,-6],[.25,2.1,-6.95]],.045);pipe([[-.5,2.4,2],[-.5,2.4,-5],[-.4,2.2,-6.95]],.035);
  for(const[x,y,z,s]of[[1.55,1.45,-1,1],[1.55,1.45,-1.35,1],[-1.55,1.5,-4.4,-1],[-1.55,1.5,-4.8,-1]])b.at(x,y,z,-s*Math.PI/2,()=>{b.lathe('brass',0,0,0,[[.13,0],[.14,.03],[.13,.05],[.115,.045]],{s:20,rx:Math.PI/2});b.tint(.85,.8,.66,()=>b.lathe('paint',0,0,0,[[.115,.035],[.001,.035]],{s:20,rx:Math.PI/2}));b.at(0,0,.04,0,()=>b.tint(.3,.02,.02,()=>b.box('paint',-.006,-.02,0,.006,.09,.004)),1,0,-1.9)});
  car.valves=[{x:-1.42,y:1.25,z:-1.6,s:-1},{x:1.42,y:1.25,z:-3.2,s:1},{x:-1.42,y:1.25,z:-5.4,s:-1}];
  for(const v of car.valves){b.tube('iron',[[v.s*1.6,v.y,v.z],[v.s*1.45,v.y,v.z]],.03);b.lathe('iron',v.s*1.57,v.y,v.z,[[.001,-.0],[.12,.0],[.12,.03],[.05,.05]],{s:14,rz:v.s*Math.PI/2})}
  crate(b,1.2,0,.9,.1,.6,.5,.6);car.col.push([.88,.56,1.52,1.24]);barrel(b,-1.2,1.3,.75,.28);car.col.push([-1.5,1.0,-.9,1.6]);
  car.lamps.push({p:[0,2.1,5],r:.05,c:[1,.55,.25],I:.55});b.ball('glow',0,2.12,5,.05,{s:10});
  car.lamps.push({p:[0,1.2,-6.6],r:.5,c:[1,1,1],I:7,set:1});car.fire={y:cy,z:fz,r:.62};car.col.push([-1.6,-7.5,1.6,-6.85]);return car}

// ---------- rummet bakom sista dörren ----------
function klockrum(){const car={lamps:[],col:[],win:[],parts:{},clocks:[],seats:[]},b=new B();car.parts.main=b;const Z0=PITCH/2,Z1=12.9,LZ=Z1-Z0,arch=x=>H+(TOP-H)*Math.sqrt(Math.max(0,1-(x/W)**2)*.82+.18*(1-Math.abs(x/W))),GR=[.26,.46,.40],K={c:.10};car.arch=arch;
  b.quad('floor',[-W,0,Z1],[2*W,0,0],[0,0,-LZ],{c:.10,uv:1.6});b.tint(.8,.9,1.25,()=>b.grid('carpet',14,Math.round(LZ/.1),(u,v)=>[-.75+1.5*u,.012,Z1-.25-v*(LZ-.4),u,v*2.1]));
  b.tint(.75,.7,.66,()=>b.grid('ceil',26,40,(u,v)=>{const x=-W+2*W*u;return[x,arch(x),Z0+v*LZ,x/1.3,v*LZ/1.3]}));
  for(const s of[-1,1]){const x=s*W;b.tint(...GR,()=>b.quad('ceil',[x,.95,Z0],[0,0,LZ],[0,H-.95,0],{c:.10,uv:.9,flip:s<0}));b.tint(...WOOD,()=>{b.quad('wood',[x,0,Z0],[0,0,LZ],[0,.95,0],{c:.10,flip:s<0});b.box('wood',s>0?x-.05:x,.93,Z0,s>0?x:x+.05,.99,Z1,{rot:true,c:.2});b.box('wood',s>0?x-.03:x,0,Z0,s>0?x:x+.03,.12,Z1,{rot:true,c:.2});b.box('wood',s>0?x-.05:x,H-.07,Z0,s>0?x:x+.05,H+.02,Z1,{rot:true,c:.2});for(let z=Z0+.15;z<Z1-.6;z+=.78){const k={skip:s>0?'R':'L',c:.2},x0=s>0?x-.016:x,x1=s>0?x:x+.016;b.box('wood',x0,.18,z,x1,.22,z+.66,{...k,rot:true});b.box('wood',x0,.82,z,x1,.86,z+.66,{...k,rot:true});b.box('wood',x0,.22,z,x1,.82,z+.04,k);b.box('wood',x0,.22,z+.62,x1,.82,z+.66,k)}})}
  const gv=(z,fl,ho)=>{const eq=(k,x0,x1,y0,y1,t)=>b.tint(...t,()=>b.grid(k,Math.max(1,Math.round((x1-x0)/.1)),Math.max(1,Math.round((y1(0)-y0)/.1)),(u,v)=>{const x=x0+(x1-x0)*u,yt=y1(x);return[x,y0+(yt-y0)*v,z,x/(k=='ceil'?.9:1.2),(y0+(yt-y0)*v)/(k=='ceil'?.9:1.2)]},fl));const[hx,h0,h1]=ho;
    for(const[a,c]of[[-W,-hx],[hx,W]]){eq('wood',a,c,0,()=>.95,WOOD);eq('ceil',a,c,.95,arch,GR)}if(h0>0)eq('wood',-hx,hx,0,()=>h0,WOOD);eq('ceil',-hx,hx,h1,arch,GR)};
  gv(Z0,false,[GW,0,2.1]);gv(Z1,true,[.78,.95,1.86]);b.tint(...WOOD,()=>{for(const q of[-1,1]){b.box('wood',q>0?GW:-GW-.09,0,Z0,q>0?GW+.09:-GW,2.18,Z0+.03);b.box('wood',q>0?.76:-.84,.88,Z1-.03,q>0?.84:-.76,1.93,Z1)}b.box('wood',-GW-.09,2.1,Z0,GW+.09,2.19,Z0+.03,{rot:true});b.box('wood',-.88,.88,Z1-.07,.88,.95,Z1,{rot:true});b.box('wood',-.84,1.86,Z1-.03,.84,1.94,Z1,{rot:true});b.box('wood',-.02,.95,Z1-.01,.02,1.86,Z1+.02)});
  // klockor på väggarna
  const r=rng(1956),ok=[];const ring=(x,y,z,R,ry,rz,rx)=>b.at(x,y,z,0,()=>b.lathe('brass',0,0,0,[[R*.90,.012],[R*.95,.030],[R*1.05,.034],[R*1.12,.020],[R*1.12,0]],{s:22}),1,rx||0,rz||0);
  for(let t=0;t<420;t++){const s=r()<.5?-1:1,R=.055+.13*r()*r()+(r()<.12?.06:0),z=Z0+.30+r()*(LZ-.55),y=1.08+r()*.92;if(y+R>2.03||y-R<1.02)continue;if(s<0&&z>11.65-R&&z<12.4+R)continue;if(ok.some(o=>o.s==s&&Math.hypot(o.y-y,o.z-z)<(o.R+R)*1.16))continue;ok.push({s,y,z,R});ring(s*W,y,z,R,0,s*Math.PI/2);car.clocks.push({x:s*(W-.014),y,z,R:R*.92,s,h:r()*12,k:.3+r()*1.6})}
  // golvur
  b.at(-1.40,0,12.02,Math.PI/2,()=>{b.tint(.52,.48,.46,()=>{b.box('wood',-.27,0,-.19,.27,.42,.19);b.box('wood',-.21,.42,-.16,-.13,1.42,.15);b.box('wood',.13,.42,-.16,.21,1.42,.15);b.box('wood',-.21,.42,-.16,.21,1.42,-.14);b.box('wood',-.25,1.42,-.18,.25,1.98,.17);b.box('wood',-.30,1.98,-.21,.30,2.04,.20)});b.lathe('brass',0,1.70,.172,[[.18,0],[.20,.012],[.21,.02],[.20,.03],[.185,.02]],{s:28,rx:Math.PI/2});for(const q of[-1,1])b.lathe('brass',q*.23,2.04,.12,[[.02,0],[.03,.03],[.012,.07],[.001,.11]],{s:8})});car.golvur={x:-1.40,y:1.70,z:12.02};car.col.push([-1.6,11.72,-1.18,12.34]);
  // fåtölj och bord
  b.at(.98,0,11.75,-2.35,()=>{b.tint(.55,.85,.9,()=>{b.rbox('velvet',0,.36,.02,.62,.20,.60,.07,{n:7,puff:.03,uv:.6});b.rbox('velvet',0,.82,-.29,.66,.86,.17,.075,{n:8,puff:.03,uv:.6});for(const q of[-1,1])b.rbox('velvet',q*.36,.46,.0,.15,.38,.66,.07,{n:6,uv:.6})});b.tint(...WOOD,()=>{b.box('wood',-.38,.12,-.33,.38,.28,.32);for(const q of[-1,1])for(const w of[-1,1])b.lathe('wood',q*.32,0,w*.26,[[.02,0],[.03,.06],[.035,.12]],{s:8})})});car.col.push([.50,11.3,1.6,12.35]);
  b.tint(...WOOD,()=>{b.lathe('wood',1.10,0,10.55,[[.20,0],[.17,.03],[.05,.08],[.035,.35],[.05,.62],[.30,.67],[.31,.70],[.001,.70]],{s:24})});car.col.push([.86,10.3,1.6,10.8]);const lx=1.26,lz=10.45;b.lathe('brass',lx,.70,lz,[[.06,0],[.06,.012],[.02,.03],[.012,.10],[.02,.14],[.01,.18],[.01,.27]],{s:12});b.lathe('shade',lx,.70,lz,[[.13,.17],[.12,.20],[.085,.29],[.06,.33]],{s:20});car.lamps.push({p:[lx,.92,lz],r:.05,c:[1,.62,.32],I:1.25});car.foto={x:1.0,y:.70,z:10.62};
  for(const[s,z]of[[-1,9.35],[1,9.35]])sconce(b,s,z,1.55,car.lamps,AMB,.55);
  book(b,1.18,.70,10.72,.4,[.12,.05,.05]);
  return car}
export const NAMES=['Vagn 1','Restaurangvagnen','Sovvagnen','Bagagevagnen','Vagn 13','Loket'];
export function build(i){
  const car=[()=>seatCar({seed:5,vel:[1,1,1],cur:[.09,.17,.12]}),diner,sleeper,baggage,()=>seatCar({seed:11,old:1,flip:1,vel:[.42,.62,.5],cur:[.10,.09,.07],tw:[.34,.36,.33],tc:[.42,.5,.42],tcar:[.4,.45,.4],lc:GREEN,li:.62,dead:[-1.75],sc:[1,-4,6]}),loco,klockrum][i]();
  if(i==6)return car;
  const g=car.parts.gang=new B();gangway(g);car.doors=[];
  const d0=car.parts.doorB=new B();door(d0,1);if(i<5){const d1=car.parts.doorF=new B();door(d1,-1)}
  car.lamps.push({p:[0,1.95,L/2+.4],r:.03,c:[1,.5,.25],I:.10,gang:1},{p:[0,1.95,-L/2-.4],r:.03,c:[1,.5,.25],I:.10,gang:1});
  // nödljus längs golvet
  if(i!=5)for(const z of[-6,-2,2,6])car.lamps.push({p:[i==2?1.45:(z%4?-.6:.6),i==4?2.0:.35,z],r:.03,c:[1,1,1],I:.55,set:1});
  return car}
export const NOOCC=new Set(['glow','shade','glassy']);
export const ALB={wood:[.30,.12,.055],floor:[.21,.125,.072],velvet:[.34,.03,.04],carpet:[.19,.05,.04],ceil:[.5,.42,.30],iron:[.10,.075,.065],linen:[.8,.8,.8],crate:[.28,.19,.115],leather:[.5,.45,.4],coal:[.03,.03,.03],brass:[.55,.38,.16],silver:[.6,.6,.6],paint:[1,1,1],glow:[.8,.7,.6],shade:[.8,.6,.4],glassy:[.3,.3,.3],tile:[.55,.60,.52],check:[.30,.30,.28]};
