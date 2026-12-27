// Material, ljus, landskap och efterbehandling
import * as THREE from 'three';
import {build,PITCH,L,W,TOP} from './train.js';
export const TL=new THREE.TextureLoader();
const tex={};
export function loadTex(list,tick){return Promise.all(list.map(n=>new Promise((ok,no)=>TL.load('tex/'+n,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(!n.includes('_n'))t.colorSpace=THREE.SRGBColorSpace;tex[n.split('.')[0]]=t;tick?.();ok(t)},undefined,()=>no(new Error('Kunde inte läsa '+n))))))}
export const T=n=>tex[n];
export const common={uT:{value:0},uFxP:{value:new THREE.Vector4(0,0,0,1)},uFxC:{value:new THREE.Color(0,0,0)},uRefl:{value:null},uRes:{value:new THREE.Vector2(1,1)},uHaunt:{value:0},uFogD:{value:0},uFogC:{value:new THREE.Color(.040,.052,.080)}};
const LCHUNK=THREE.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )','#if 0').replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )','#if 0');
const P={wood:{map:'wood',n:.5,r:.36},floor:{map:'floor',n:.7,r:.42},velvet:{map:'velvet',n:.7,r:.95,rim:1.3},carpet:{map:'carpet',n:.8,r:.95,rim:.25},ceil:{map:'ceil',n:1.1,r:.75},iron:{map:'iron',n:1.0,r:.5,m:.35},linen:{map:'linen',n:.6,r:.95,ds:1,rim:.3},crate:{map:'crate',n:1,r:.82},leather:{map:'leather',n:.6,r:.48},coal:{map:'coal',n:1.4,r:.5},tile:{map:'tile',n:.6,r:.22},check:{map:'check',n:.5,r:.28},brass:{col:[.80,.55,.24],r:.3,m:1},silver:{col:[.75,.75,.75],r:.24,m:1},paint:{r:.32},glassy:{r:.06,col:[.5,.5,.5]},glow:{em:[5.2,3.1,1.45]},shade:{em:[1.5,.72,.30],ds:1}};
const FR=`
 vec3 irr=vB0*vB0*vB0*6.*uLamp;float mo=vB1.x*vB1.x*vB1.x*3.,ao=vB1.y;
 irr+=mo*uMoon+vB1.z*vB1.z*vB1.z*6.*uEm+ao*ao*uAmb;
 float nb=clamp(dot(normal,nonPerturbedNormal),0.,1.);irr*=mix(.35,1.,nb*nb);
 {vec3 l=(viewMatrix*vec4(uFxP.xyz,1.)).xyz+vViewPosition;float d2=dot(l,l);irr+=uFxC*max(0.,dot(normal,l)/sqrt(d2)*.8+.2)/(d2+.25)*smoothstep(uFxP.w*uFxP.w,0.,d2)*ao;}
 float li=dot(irr,vec3(.3,.5,.2));
 reflectedLight.indirectDiffuse=irr*material.diffuseColor;
 reflectedLight.indirectSpecular*=clamp(li*2.4,0.,1.6)*mix(vec3(1.),irr/(li+1e-4),.7);
 #ifdef RIM
 float rf=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse+=irr*(material.diffuseColor+.02)*rf*RIM;
 #endif
`;
export function staticMat(kind,U){
  const p=P[kind];
  if(p.em){const m=new THREE.ShaderMaterial({side:p.ds?2:0,uniforms:{uLamp:U.uLamp,c:{value:new THREE.Vector3(...p.em)}},vertexShader:'varying vec3 n,v;void main(){vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 uLamp,c;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c*uLamp*(.45+.55*f)+.012,1.);}'});return m}
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:p.r,metalness:p.m||0,side:p.ds?THREE.DoubleSide:THREE.FrontSide});
  if(p.map){m.map=T(p.map);m.normalMap=T(p.map+'_n');m.normalScale.set(p.n,p.n)}
  if(p.col)m.color.setRGB(...p.col);
  if(p.rim)m.defines={...m.defines,RIM:p.rim.toFixed(2)};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uFxP:common.uFxP,uFxC:common.uFxC});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 bk0,bk1;varying vec3 vB0,vB1;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB0=bk0;vB1=bk1;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB0,vB1;uniform vec3 uLamp,uMoon,uEm,uAmb,uFxC;uniform vec4 uFxP;')
     .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifndef USE_NORMALMAP_TANGENTSPACE\n#define NPN\n#endif')
     .replace('#include <lights_fragment_begin>',LCHUNK).replace('#include <aomap_fragment>',FR)};
  m.customProgramCacheKey=()=>'st'+(p.rim||0);m.envMapIntensity=kind=='wood'?.75:1;return m}
const RM={};
export function reflMat(kind,U){const p=P[kind],em=p.em||[0,0,0],c=p.col||[1,1,1];
  return new THREE.ShaderMaterial({side:p.ds?2:0,uniforms:{...U,map:{value:p.map?T(p.map):null},c:{value:new THREE.Vector3(...c)},em:{value:new THREE.Vector3(...em)}},defines:p.map?{MP:1}:{},
   vertexShader:'attribute vec3 bk0,bk1;attribute vec3 color;varying vec3 a,b,k;varying vec2 t;void main(){a=bk0;b=bk1;k=color;t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D map;uniform vec3 uLamp,uMoon,uEm,uAmb,c,em;varying vec3 a,b,k;varying vec2 t;void main(){vec3 d=c*k;\n#ifdef MP\nd*=texture2D(map,t).rgb;\n#endif\nvec3 i=a*a*a*6.*uLamp+b.x*b.x*b.x*3.*uMoon+b.z*b.z*b.z*6.*uEm+b.y*b.y*uAmb;gl_FragColor=vec4(d*i+em*uLamp,1.);}'})}
const b64=s=>{const r=atob(s),a=new Uint8Array(r.length);for(let i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a};
export {b64};
export function buildCars(light,tick){const cars=[];
  for(let i=0;i<7;i++){const c=build(i),U={uLamp:{value:new THREE.Vector3(1,1,1)},uMoon:{value:new THREE.Vector3(.05,.075,.13)},uEm:{value:new THREE.Vector3(0,0,0)},uAmb:{value:new THREE.Vector3(.006,.007,.010)}};
    c.U=U;c.i=i;c.g=new THREE.Group();c.g.position.z=i<6?-PITCH*i:0;c.r=new THREE.Group();c.mat={};c.mesh={};
    const q=b64(light['c'+i]),nv=q.length/6;let o=0;const rm={};
    for(const[pn,b]of Object.entries(c.parts)){const pg=new THREE.Group();pg.name=pn;c.g.add(pg);c.mesh[pn]=pg;const rg=new THREE.Group();rg.name=pn;c.r.add(rg);
      for(const[k,g]of Object.entries(b.m)){const n=g.p.length/3,ge=new THREE.BufferGeometry();
        ge.setAttribute('position',new THREE.BufferAttribute(new Float32Array(g.p),3));
        const nn=new Int8Array(n*4),cc=new Uint8Array(n*4),b0=new Uint8Array(n*4),b1=new Uint8Array(n*4);
        for(let v=0;v<n;v++){for(let e=0;e<3;e++){nn[v*4+e]=Math.round(g.n[v*3+e]*127);cc[v*4+e]=Math.min(255,g.c[v*3+e]*170);b0[v*4+e]=q[o+v+nv*e]}b1[v*4]=q[o+v+nv*3];b1[v*4+1]=q[o+v+nv*4];b1[v*4+2]=q[o+v+nv*5]}
        ge.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));ge.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.u),2));ge.setAttribute('color',new THREE.BufferAttribute(cc,4,true));ge.attributes.color.itemSize=4;
        // färg som vec3 i skuggaren: egen buffert med steg 4
        const ib=(a)=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a,4),3,0,true);ge.setAttribute('color',ib(cc));ge.setAttribute('normal',ib(nn));
        ge.setAttribute('bk0',ib(b0));ge.setAttribute('bk1',ib(b1));
        ge.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(g.i):new Uint16Array(g.i),1));o+=n;
        const m=c.mat[k]??=(()=>{const m=staticMat(k,U);if(m.color)m.color.multiplyScalar(1.5);return m})();const me=new THREE.Mesh(ge,m);me.castShadow=!['glow','shade','glassy'].includes(k)&&pn!='gang';me.receiveShadow=true;pg.add(me);
        if(pn=='main'||pn=='rack'){if(!['brass','silver','paint','glassy'].includes(k)){const m2=rm[k]??=(()=>{const m=reflMat(k,U);m.uniforms.c.value.multiplyScalar(1.5);return m})();rg.add(new THREE.Mesh(ge,m2))}}
        g.p=g.n=g.u=g.c=g.i=null}}
    if(i<6)cars.push(c);else cars.rum=c;tick?.()}
  return cars}
// ---------- fönsterglas ----------
export function glass(c){const g=new THREE.Group();const m=c.glassMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{r:common.uRefl,res:common.uRes,t:common.uT,frost:{value:.35},hand:{value:0},hm:{value:null},lamp:c.U.uLamp,sid:{value:0}},
  vertexShader:'varying vec2 u;varying vec3 v,w;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);v=q.xyz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:`uniform sampler2D r,hm;uniform vec2 res;uniform float t,frost,hand;uniform vec3 lamp;varying vec2 u;varying vec3 v,w;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 rf=texture2D(r,gl_FragCoord.xy/res).rgb;float e=min(min(u.x,1.-u.x)*1.3,min(u.y,1.-u.y));vec2 q=w.zy;
   float fr=n(q*14.)*.5+n(q*41.)*.3+n(q*97.)*.2;float f=(1.-smoothstep(-.02,.20,e-fr*.16))*frost*2.;f=clamp(f,0.,.9);
   float fres=.16+.5*pow(1.-abs(normalize(v).x)*.0-abs(dot(normalize(v),normalize(cross(dFdx(v),dFdy(v))))),4.);
   vec3 c=rf*fres*1.2;c+=f*(vec3(.10,.13,.19)*.5+lamp*vec3(.10,.065,.035));float a=max(f,.12);
   if(hand>0.){vec4 k=texture2D(hm,u);float s=smoothstep(1.-hand,1.05-hand,k.g)*k.r;c+=vec3(.16,.19,.23)*s*(.6+.6*lamp.x);a=max(a,s*.6);}
   gl_FragColor=vec4(c,a);}`,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
  for(const w of c.win){const p=new THREE.Mesh(new THREE.PlaneGeometry(w.w,w.y1-w.y0),m);p.position.set(w.s*(W+.062),(w.y0+w.y1)/2,w.z);if(c.flip)p.position.set(-p.position.x,TOP-p.position.y,p.position.z);p.rotation.y=(p.position.x>0?-1:1)*Math.PI/2;p.userData.w=w;g.add(p)}
  g.renderOrder=5;c.g.add(g);c.glassG=g;return g}
// ---------- landskapet ----------
export function outdoors(){const o={g:new THREE.Group(),off:0,speed:22,U:{off:{value:0},t:common.uT,fogc:{value:new THREE.Color(.030,.045,.080)},dawn:{value:0},haunt:common.uHaunt,mdir:{value:new THREE.Vector3(.80,.40,-.44).normalize()},gl:{value:new THREE.Vector4(0,0,0,0)},uFxP:common.uFxP,uFxC:common.uFxC,uFogD:common.uFogD,uFogC:common.uFogC}};const G=o.g;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:o.U,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
   fragmentShader:`varying vec3 d;uniform vec3 fogc;uniform float t,dawn,haunt,off,uFogD;uniform vec3 mdir,uFogC;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(fogc*1.5,vec3(.006,.011,.030),smoothstep(0.,.5,y));
   vec3 dw=mix(vec3(.95,.42,.22),mix(vec3(.55,.42,.55),vec3(.16,.26,.50),smoothstep(.1,.6,y)),smoothstep(-.02,.16,y))*.75;c=mix(c,dw,dawn);
   vec3 m=mdir;float a=dot(q,m);float disc=0.;
   c+=(1.-dawn)*(vec3(.20,.24,.34)*pow(max(a,0.),420.)*1.2+vec3(.06,.08,.13)*pow(max(a,0.),24.));
   vec3 g=floor(q*190.);float s=step(.9972,h(g))*(1.-disc);c+=s*(1.-dawn)*smoothstep(.03,.3,y)*(.35+.4*sin(t*2.+h(g+3.)*40.))*vec3(.8,.9,1.);
   float cl=n(vec2(q.x/(y+.12)*1.4+t*.01,q.z/(y+.12)*1.4))*.6+n(vec2(q.x/(y+.12)*3.4,q.z/(y+.12)*3.4+t*.02))*.4;c=mix(c,mix(vec3(.035,.045,.075)*(1.+3.*pow(max(a,0.),12.)),vec3(.85,.5,.45),dawn),smoothstep(.5,.9,cl)*.55*smoothstep(0.,.2,y));
   c=mix(c,c*vec3(1.5,.55,.6)+vec3(.02,0.,0.),haunt*(1.-dawn));c=mix(c,uFogC,clamp(uFogD*160.,0.,1.)*(1.-smoothstep(.05,.75,q.y)));gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;sky.frustumCulled=false;G.add(sky);
  // mark
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(500,400,100,60).rotateX(-Math.PI/2).translate(0,0,2.9),new THREE.ShaderMaterial({uniforms:{...o.U,map:{value:T('snow')}},vertexShader:'uniform float off;uniform vec4 gl;varying vec2 u;varying vec3 w;varying float dd,gm;float gla(vec2 p){return gl.w>0.?smoothstep(gl.x-1.,gl.x+1.,p.x)*(1.-smoothstep(gl.y-1.,gl.y+5.,p.x))*(1.-smoothstep(gl.w,gl.w+6.,abs(p.y-gl.z))):0.;}float hh(vec2 p){return sin(p.x*.06+p.y*.05)*sin(p.y*.071-p.x*.03);}void main(){vec4 q=modelMatrix*vec4(position,1.);float a=abs(q.x);gm=gla(q.xz);q.y+=smoothstep(6.,60.,a)*(3.+3.5*hh(vec2(q.x,q.z-off)))*(1.-gm)-smoothstep(2.4,4.5,a)*.5;u=vec2(q.x,q.z-off)*.12;w=q.xyz;vec4 v=viewMatrix*q;dd=-v.z;gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform sampler2D map;uniform vec3 fogc,uFxC,uFogC;uniform vec4 uFxP,gl;uniform float dawn,haunt,uFogD;varying vec2 u;varying vec3 w;varying float dd,gm;void main(){vec3 c=texture2D(map,u).rgb*mix(texture2D(map,u*.13).rgb,vec3(.8),.3);vec3 l=mix(vec3(.060,.082,.135),vec3(.85,.62,.58),dawn);c*=l*1.5;if(gm>.01&&gl.y<100.){float ro=.5+.5*cos(w.x*3.14159);float so=smoothstep(8.,10.,w.x)*gm*(1.-smoothstep(26.,27.5,w.x));c*=mix(1.,mix(.20,.62,ro)*(.6+.8*texture2D(map,u*.5).r),so);}vec3 fl=uFxP.xyz-w;c+=texture2D(map,u).rgb*uFxC*5.*max(0.,fl.y)/(dot(fl,fl)*sqrt(dot(fl,fl))+.6);float a=abs(w.x);float wl=exp(-pow((a-4.)/2.6,2.));c+=wl*vec3(.16,.085,.035)*(1.-dawn)*(1.-haunt*.8)*texture2D(map,u).g;c=mix(c,c*vec3(1.4,.5,.5),haunt*(1.-dawn));vec3 f=mix(fogc*1.25,vec3(.72,.50,.48),dawn);c=mix(c,f,1.-exp(-dd*dd*.00006));c=mix(c,uFogC,1.-exp(-dd*dd*uFogD));gl_FragColor=vec4(c,1.);}'}));gr.position.y=-1.25;gr.frustumCulled=false;G.add(gr);
  // granar
  const N=620,ig=new THREE.InstancedBufferGeometry(),pl=new THREE.PlaneGeometry(1,1).translate(0,.5,0);ig.index=pl.index;ig.setAttribute('position',pl.attributes.position);ig.setAttribute('uv',pl.attributes.uv);const A=new Float32Array(N*4),R2=new Float32Array(N);
  let sd=1;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};for(let i=0;i<N;i++){const s=i%2?1:-1,near=r();A[i*4]=s*(near<.30?7.5+r()*6:13+r()*r()*85);A[i*4+1]=r()*260;A[i*4+2]=5+r()*9;A[i*4+3]=(r()*4|0)+(r()<.5?.5:0);R2[i]=r()}
  ig.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));T('trees').wrapS=T('trees').wrapT=THREE.ClampToEdgeWrapping;
  const tm=new THREE.ShaderMaterial({side:2,uniforms:{...o.U,map:{value:T('trees')}},vertexShader:'attribute vec4 a;uniform float off;uniform vec4 gl;varying vec2 u;varying float dd,ax;float hh(vec2 p){return sin(p.x*.06+p.y*.05)*sin(p.y*.071-p.x*.03);}void main(){float z=mod(a.y+off,260.)-130.;vec3 o=vec3(a.x,-1.4,z);float b=abs(a.x);o.y+=smoothstep(6.,60.,b)*(3.+3.5*hh(vec2(a.x,z-off)))-.5;vec3 d=normalize(vec3(cameraPosition.x-o.x,0.,cameraPosition.z-o.z));vec3 rt=vec3(d.z,0.,-d.x);float k=floor(a.w),m=step(.25,fract(a.w));vec3 p=o+rt*position.x*a.z*.52+vec3(0.,position.y*a.z,0.);if(gl.w>0.&&o.x>gl.x&&o.x<gl.y+3.&&abs(o.z-gl.z)<gl.w+3.)p=vec3(0.,-90.,0.);float x=m>0.?1.-uv.x:uv.x;u=vec2((k+x)*.25,uv.y);vec4 v=viewMatrix*vec4(p,1.);dd=-v.z;ax=b;gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform sampler2D map;uniform vec3 fogc,uFogC;uniform float dawn,haunt,uFogD;varying vec2 u;varying float dd,ax;void main(){vec4 c=texture2D(map,u);if(c.a<.42)discard;vec3 k=c.rgb*c.rgb*mix(vec3(.75,.95,1.4)*.9,vec3(2.6,1.9,1.8),dawn);k+=c.rgb*exp(-pow((ax-6.)/4.5,2.))*vec3(.22,.12,.05)*(1.-dawn)*(1.-haunt*.8);k=mix(k,k*vec3(1.6,.4,.4),haunt*(1.-dawn));vec3 f=mix(fogc*1.15,vec3(.72,.50,.48),dawn);k=mix(k,f,1.-exp(-dd*dd*.00012));k=mix(k,uFogC,1.-exp(-dd*dd*uFogD));gl_FragColor=vec4(k,1.);}'});
  const tr=new THREE.Mesh(ig,tm);tr.frustumCulled=false;ig.instanceCount=N;G.add(tr);o.trees=tr;
  // telegrafstolpar
  const pm=new THREE.MeshBasicMaterial({color:0x0b0d12});o.poles=[];for(let i=0;i<5;i++){const p=new THREE.Group();const a=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,7.4,7),pm);a.position.y=2;p.add(a);for(const y of[5.1,4.6]){const c=new THREE.Mesh(new THREE.BoxGeometry(1.5,.09,.09),pm);c.position.y=y;p.add(c)}
    for(const x of[-.65,-.3,.3,.65]){const pts=[];for(let k=0;k<=8;k++){const t=k/8;pts.push(new THREE.Vector3(x,5.2-1.1*Math.sin(Math.PI*t)*.8,-t*48))}p.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x141a26})))}p.position.x=5.6;G.add(p);o.poles.push(p)}
  // snöfall
  const sn=900,sg=new THREE.BufferGeometry(),sp=new Float32Array(sn*3);for(let i=0;i<sn;i++){sp[i*3]=r();sp[i*3+1]=r();sp[i*3+2]=r()}sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...o.U,px:{value:1},on:{value:1}},vertexShader:'uniform float off,t,px;varying float a;void main(){vec3 p=position;float s=position.x<.5?-1.:1.;float X=fract(p.x*2.)*13.+2.0;vec3 w=vec3(s*X+sin(t+p.y*30.)*.3,fract(p.y-t*.10)*8.-1.5,mod(p.z*60.+off,60.)-30.+cameraPosition.z);vec4 v=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*22./-v.z,1.,14.);a=(1.-smoothstep(6.,30.,-v.z));}',fragmentShader:'varying float a;uniform float dawn;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.55,.62,.78)*(1.+dawn),a*.55*(1.-smoothstep(.1,.5,d)));}'});
  const sn2=new THREE.Points(sg,sm);sn2.frustumCulled=false;sn2.renderOrder=3;G.add(sn2);o.snow=sn2;
  o.step=(dt,cz)=>{o.off+=o.speed*dt;o.U.off.value=o.off;gr.position.z=cz;tr.position.z=0;o.poles.forEach((p,i)=>{p.position.z=((o.off+i*48)%240)-120+cz});sky.position.set(0,0,cz)};
  // granarna följer kameran i z
  tm.vertexShader=tm.vertexShader.replace('-130.;','-130.+cz;').replace('uniform float off;','uniform float off,cz;');tm.uniforms.cz={value:0};o.cz=tm.uniforms.cz;gr.material.vertexShader=gr.material.vertexShader;const st=o.step;o.step=(dt,cz)=>{st(dt,cz);tm.uniforms.cz.value=cz};
  return o}
// ---------- omgivning för blänk ----------
export function envMap(rd){const s=new THREE.Scene();const bx=(x,y,z,sx,sy,sz,c,i=1)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(i),side:sx>8?1:0}));m.position.set(x,y,z);s.add(m)};
  bx(0,0,0,10,10,30,[.05,.028,.018]);bx(0,-4.9,0,9.5,.1,29,[.035,.015,.012]);bx(0,4.8,0,9.5,.1,29,[.12,.09,.055]);for(const z of[-11,-4,4,11])bx(0,4,z,1,1,1,[1,.6,.3],22);for(const z of[-12,-7,-2,2,7,12])for(const q of[-1,1]){bx(q*4.9,1,z,.1,3,2.6,[.05,.075,.13],1.4);bx(q*4.4,1.5,z+2.4,.3,.5,.3,[1,.55,.25],9)}
  const g=new THREE.PMREMGenerator(rd),t=g.fromScene(s,.035).texture;g.dispose();return t}
// ---------- efterbehandling ----------
export class Post{
  constructor(rd,samples){this.rd=rd;this.s=samples;const o={type:THREE.HalfFloatType,depthBuffer:false};this.main=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples});this.refl=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});this.b=[];for(let i=0;i<5;i++)this.b.push(new THREE.WebGLRenderTarget(4,4,o));
    common.uRefl.value=this.refl.texture;this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.sc=new THREE.Scene();this.sc.add(this.q);
    const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';const M=(u,f,x={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false,...x});
    this.dn=M({t:{value:null},p:{value:new THREE.Vector2()},f:{value:0}},'uniform sampler2D t;uniform vec2 p;uniform float f;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+p*vec2(1.,1.)).rgb+texture2D(t,u+p*vec2(-1.,1.)).rgb+texture2D(t,u+p*vec2(1.,-1.)).rgb+texture2D(t,u-p).rgb;c/=8.;if(f>.5){if(!(c.r+c.g+c.b<1e5))c=vec3(0.);c=clamp(c,0.,12.);float l=max(c.r,max(c.g,c.b));c*=max(0.,l-.55)/(l+.001);}gl_FragColor=vec4(c,1.);}');
    this.up=M({t:{value:null},p:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);c+=texture2D(t,u+vec2(-2.*p.x,0.)).rgb+texture2D(t,u+vec2(2.*p.x,0.)).rgb+texture2D(t,u+vec2(0.,2.*p.y)).rgb+texture2D(t,u-vec2(0.,2.*p.y)).rgb;c+=2.*(texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(c/12.,1.);}',{blending:THREE.AdditiveBlending,transparent:true});
    this.f=M({t:{value:null},b:{value:null},time:common.uT,ex:{value:1.25},fear:{value:0},hurt:{value:0},fade:{value:0},cold:{value:0},asp:{value:1},paint:{value:0},res:common.uRes,fc:{value:new THREE.Color(0,0,0)}},`uniform sampler2D t,b;uniform float time,ex,fear,hurt,fade,cold,asp,paint;uniform vec2 res;uniform vec3 fc;
     vec3 kuw(vec2 q){vec2 px=vec2(1.)/res*max(1.,res.y/900.)*1.25;float a=sin(q.x*9.+q.y*5.)*.9;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));vec3 best=vec3(0.);float bv=1e9;for(int k=0;k<4;k++){vec2 s=vec2(k==0||k==2?1.:-1.,k<2?1.:-1.);vec3 m=vec3(0.),m2=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=min(texture2D(t,q+R*(vec2(float(i),float(j))*s*vec2(1.9,1.1))*px).rgb,vec3(4.));m+=c;m2+=c*c;}m/=16.;vec3 v=abs(m2/16.-m*m);float w=v.r+v.g+v.b;if(w<bv){bv=w;best=m;}}return best;}
     float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
     vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
     void main(){vec2 d=u-.5;float r2=dot(d,d);vec2 q=u;q+=d*r2*fear*.10*sin(time*3.1);q+=vec2(sin(u.y*22.+time*2.),cos(u.x*17.+time*1.7))*.0016*fear;
      float ca=(.0012+.007*fear+.012*hurt)*r2*4.;vec3 c=paint>.5?kuw(q):vec3(texture2D(t,q+d*ca).r,texture2D(t,q).g,texture2D(t,q-d*ca).b);if(!(c.r+c.g+c.b<1e5))c=vec3(0.);c=max(c,0.)+texture2D(b,q).rgb*.20;
      c*=ex;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(.72,.95,1.12),cold*.55);
      float v=(1.-smoothstep(.18,.95,length(d*vec2(1.,.92)*1.25)*(1.+fear*.35)));c*=mix(.22,1.,v);
      c=aces(c);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);if(paint>.5){vec2 g=u*res/vec2(2.6);float cv=.5+.25*sin(g.x*2.)+.25*sin(g.y*2.);float br=h(floor(u*res/vec2(26.,5.)+sin(u.yx*40.)*2.));c*=.94+.075*cv;c+=(br-.5)*.035;c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.12,.98,.80),.16);}
      c+=(h(gl_FragCoord.xy+fract(time)*917.)-.5)*(.030+.035*fear);c=mix(c,vec3(.42,.02,.02),hurt*smoothstep(.12,.55,r2*1.6));c=mix(c,fc,fade);gl_FragColor=vec4(c,1.);}`)}
  size(w,h){this.main.setSize(w,h);this.refl.setSize(Math.max(8,w*.5|0),Math.max(8,h*.5|0));common.uRes.value.set(w,h);let a=w,b=h;for(const t of this.b){a=Math.max(2,a>>1);b=Math.max(2,b>>1);t.setSize(a,b)}}
  pass(m,to,clear=true){this.q.material=m;this.rd.setRenderTarget(to);if(clear)this.rd.clear();this.rd.render(this.sc,this.cam)}
  render(scene,cam,rs){const r=this.rd;r.autoClear=false;if(rs){r.setRenderTarget(this.refl);r.setClearColor(0,1);r.clear();r.render(rs,cam)}
    r.setRenderTarget(this.main);r.setClearColor(0,1);r.clear();r.render(scene,cam);
    let s=this.main;this.b.forEach((t,i)=>{this.dn.uniforms.t.value=s.texture;this.dn.uniforms.p.value.set(1/s.width,1/s.height);this.dn.uniforms.f.value=i==0?1:0;this.pass(this.dn,t);s=t});
    for(let i=this.b.length-1;i>0;i--){const a=this.b[i];this.up.uniforms.t.value=a.texture;this.up.uniforms.p.value.set(1/a.width,1/a.height);this.pass(this.up,this.b[i-1],false)}
    this.f.uniforms.t.value=this.main.texture;this.f.uniforms.b.value=this.b[0].texture;this.pass(this.f,null)}
}
