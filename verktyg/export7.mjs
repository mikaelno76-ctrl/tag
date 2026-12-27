import {build,NOOCC,ALB,L} from '../site/train.js';import fs from 'fs';
let tot=0;for(let i=0;i<7;i++){const c=build(i);const T=[],P=[],N=[];let nv=0;const lin=x=>x;
 for(const[pn,b]of Object.entries(c.parts))for(const[k,g]of Object.entries(b.m)){const nn=g.p.length/3;
  for(let v=0;v<nn;v++)P.push(g.p[v*3],g.p[v*3+1],g.p[v*3+2]),N.push(g.n[v*3],g.n[v*3+1],g.n[v*3+2]);
  if(!NOOCC.has(k))for(let t=0;t<g.i.length;t+=3){const a=g.i[t],b2=g.i[t+1],d=g.i[t+2];for(const q of[a,b2,d])T.push(g.p[q*3],g.p[q*3+1],g.p[q*3+2]);const al=ALB[k];for(let e=0;e<3;e++)T.push(Math.min(.9,(al[e])*g.c[a*3+e]))}
  nv+=nn}
 const bad=N.filter(x=>!isFinite(x)).length;const Ls=c.lamps.flatMap(l=>[...l.p,l.r,...l.c.map(x=>x*l.I),l.set||0]);
 const h=new Int32Array([T.length/12,nv,c.lamps.length]);fs.writeFileSync(`/tmp/car${i}.bin`,Buffer.concat([Buffer.from(h.buffer),Buffer.from(new Float32Array(T).buffer),Buffer.from(new Float32Array(P).buffer),Buffer.from(new Float32Array(N).buffer),Buffer.from(new Float32Array(Ls).buffer)]));
 console.log(i,'tris',T.length/12,'verts',nv,'lamps',c.lamps.length,'badN',bad);tot+=nv}
console.log(tot)
const c=build(0),o={};for(const[pn,b]of Object.entries(c.parts))for(const[k,g]of Object.entries(b.m))o[pn+'.'+k]=g.p.length/3;console.log(JSON.stringify(o));
