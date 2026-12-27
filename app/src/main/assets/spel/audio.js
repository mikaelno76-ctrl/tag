// Allt ljud skapas direkt i webbläsaren
export class Snd{
  constructor(){this.on=false;this.mute=false;this.v={speed:1,haunt:0,heart:0,fire:0,burn:0}}
  start(){if(this.on){this.c.resume?.();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C();this.on=true;const m=this.m=c.createGain();m.gain.value=this.mute?0:.85;const cp=c.createDynamicsCompressor();cp.threshold.value=-16;m.connect(cp);cp.connect(c.destination);
    const n=c.sampleRate*3,b=this.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){d[i]=Math.random()*2-1}const bb=this.bb=c.createBuffer(1,n,c.sampleRate),e=bb.getChannelData(0);for(let i=0;i<n;i++){p=(p+.02*(Math.random()*2-1))/1.02;e[i]=p*3.5}
    // efterklang
    const ir=c.createBuffer(2,c.sampleRate*2.2,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}this.rv=c.createConvolver();this.rv.buffer=ir;const rg=c.createGain();rg.gain.value=.5;this.rv.connect(rg);rg.connect(m);
    const loop=(buf,ty,f,q,g,rate=1)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;const l=c.createBiquadFilter();l.type=ty;l.frequency.value=f;l.Q.value=q;const a=c.createGain();a.gain.value=g;s.connect(l);l.connect(a);a.connect(m);s.start();return{s,l,a}};
    this.rum=loop(bb,'lowpass',130,.8,.55);this.air=loop(b,'bandpass',520,.5,.018);this.wind=loop(b,'bandpass',900,2.2,.0,.7);this.fire=loop(bb,'bandpass',420,.6,0,1.6);this.brn=loop(b,'highpass',2600,.7,0);
    this.dr=[41,61.8,43.7,92.6].map((f,i)=>{const o=c.createOscillator();o.type=i%2?'triangle':'sawtooth';o.frequency.value=f;const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=190;const a=c.createGain();a.gain.value=0;o.connect(l);l.connect(a);a.connect(m);a.connect(this.rv);o.start();return{o,a}});this.nx=c.currentTime+.3;this.hb=c.currentTime}
  setMute(x){this.mute=x;if(this.on)this.m.gain.setTargetAtTime(x?0:.85,this.c.currentTime,.05)}
  suspend(x){if(this.on)x?this.c.suspend():this.c.resume()}
  tick(){if(!this.on)return;const c=this.c,t=c.currentTime,v=this.v,g=(p,x,k=.3)=>p.setTargetAtTime(x,t,k);g(this.rum.a.gain,.10+.5*v.speed);g(this.air.a.gain,.006+.02*v.speed);g(this.wind.a.gain,.012+.035*v.haunt+(v.outside||0)*.03);this.wind.l.frequency.setTargetAtTime(700+500*Math.sin(t*.37)+260*Math.sin(t*1.1),t,.4);g(this.fire.a.gain,v.fire*.8);g(this.brn.a.gain,v.burn*.05,.05);this.dr.forEach((d,i)=>{g(d.a.gain,v.haunt*v.haunt*.055*(1+.5*Math.sin(t*(.2+i*.07))),.8);d.o.detune.value=Math.sin(t*(.13+i*.05))*30*v.haunt});
    while(this.nx<t+.25){const p=.62/Math.max(.25,v.speed);if(v.speed>.06){for(const[o,k]of[[0,1],[.115,.8],[p*.5,.55],[p*.5+.115,.45]])this.clk(this.nx+o,k*(.3+.7*v.speed))}this.nx+=p*1.35}
    if(v.heart>.02&&this.hb<t+.1){this.thump(this.hb+.02,.5*v.heart,52);this.thump(this.hb+.2,.35*v.heart,46);this.hb=Math.max(t,this.hb)+1.05-.45*v.heart}}
  env(a,t,at,pk,dc){a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(pk,t+at);a.gain.exponentialRampToValueAtTime(.0001,t+at+dc)}
  nz(t,ty,f,q,pk,at,dc,rv=0,f2){const c=this.c,s=c.createBufferSource();s.buffer=this.nb;const l=c.createBiquadFilter();l.type=ty;l.frequency.setValueAtTime(f,t);if(f2)l.frequency.exponentialRampToValueAtTime(f2,t+at+dc);l.Q.value=q;const a=c.createGain();this.env(a,t,at,pk,dc);s.connect(l);l.connect(a);a.connect(this.m);if(rv)a.connect(this.rv);s.start(t,Math.random()*2);s.stop(t+at+dc+.05)}
  os(t,ty,f,pk,at,dc,rv=0,f2,lp){const c=this.c,o=c.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+at+dc);const a=c.createGain();this.env(a,t,at,pk,dc);let q=o;if(lp){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;o.connect(l);q=l}q.connect(a);a.connect(this.m);if(rv)a.connect(this.rv);o.start(t);o.stop(t+at+dc+.05)}
  clk(t,k){this.nz(t,'bandpass',210,1.4,.20*k,.004,.09);this.nz(t,'bandpass',1500,2,.018*k,.002,.03)}
  thump(t,k,f=60){this.os(t,'sine',f*1.6,k,.006,.16,0,f)}
  get t(){return this.c.currentTime+.01}
  play(n,k=1){if(!this.on)return;const t=this.t,r=Math.random;const S={
    step:()=>{this.nz(t,'lowpass',330+r()*120,1,.10*k,.004,.07);this.thump(t,.05*k,80)},
    ring:()=>{for(let i=0;i<2;i++)for(let j=0;j<9;j++){const q=t+i*1.5+j*.085;this.os(q,'triangle',j%2?1180:1420,.055,.004,.09,1)}},
    pick:()=>{this.nz(t,'bandpass',2200,3,.10,.002,.04)},
    sting:()=>{for(const[f,g]of[[196,.09],[207.6,.09],[293.7,.06],[311,.06]])this.os(t,'sawtooth',f,g*k,.02,1.9,1,f*.985,1700);this.thump(t,.5*k,44)},
    find:()=>{this.os(t,'triangle',392,.09,.01,.9,1);this.os(t+.10,'triangle',466,.09,.01,1.0,1);this.os(t+.22,'triangle',369.9,.10,.01,1.6,1);this.thump(t,.35,50)},
    no:()=>{this.os(t,'triangle',180,.09,.01,.25,0,150)},
    scare:()=>{for(let i=0;i<7;i++)this.os(t,'sawtooth',330+i*47+r()*30,.075,.005,.9,1,190+i*20,3400);this.nz(t,'bandpass',1500,.8,.35,.004,.7,1,500);this.thump(t,.9,38)},
    whisper:()=>{for(let i=0;i<9;i++){const q=t+i*.13+r()*.06;this.nz(q,'bandpass',1800+r()*2600,5,.045*k,.03,.07+r()*.07,1)}},
    creak:()=>{const f=120+r()*120;this.os(t,'sawtooth',f,.018*k,.1,.7,1,f*(1.3+r()*.5),900)},
    door:()=>{this.nz(t,'bandpass',500,1,.10,.05,.28,0,900);this.thump(t+.26,.18,70)},
    slam:()=>{this.nz(t,'lowpass',900,1,.6,.002,.25,1);this.thump(t,.9,50)},
    whistle:()=>{for(const f of[523,659,784])this.os(t,'sawtooth',f,.022*k,.15,1.7,1,f*.97,1500);this.nz(t,'bandpass',2300,1,.03*k,.1,1.5,1)},
    roof:()=>{for(let i=0;i<6;i++){this.thump(t+i*.42+r()*.05,.32,72);this.nz(t+i*.42,'lowpass',260,1,.20,.005,.12,1)}},
    knock:()=>{for(let i=0;i<3;i++){this.nz(t+i*.30,'bandpass',700,3,.35,.002,.06,1);this.thump(t+i*.30,.2,120)}},
    snap:()=>{this.nz(t,'bandpass',900,1.2,.5,.002,.07);this.nz(t+.05,'bandpass',300,1,.35,.002,.12)},
    hop:()=>{this.thump(t,.28*k,85);this.nz(t,'bandpass',600,2,.09*k,.003,.07)},
    growl:()=>{for(let i=0;i<3;i++)this.os(t,'sawtooth',62+i*7+r()*6,.12*k,.08,.9,1,48+i*4,420);this.nz(t,'bandpass',340,1.4,.14*k,.08,.8,1)},
    bone:()=>{for(let i=0;i<5;i++)this.nz(t+i*.055+r()*.03,'bandpass',1300+r()*1300,6,.16*k,.001,.022,1)},
    laugh:()=>{for(let i=0;i<7;i++)this.os(t+i*.15,'sawtooth',250-i*13+r()*18,.05*k,.02,.10,1,200-i*13,1100)},
    burn:()=>{this.nz(t,'highpass',2000,1,.12,.02,.5)},
    die:()=>{this.os(t,'sawtooth',520,.10,.02,1.4,1,60,1900);this.nz(t,'bandpass',900,1,.28,.02,1.2,1,120)},
    hit:()=>{this.nz(t,'lowpass',700,1,.55,.002,.2);this.thump(t,.8,46)},
    steam:()=>{this.nz(t,'highpass',1700,.7,.34,.03,1.6,1)},
    wheel:()=>{this.os(t,'sawtooth',300+r()*160,.026,.03,.22,1,420,1500)},
    coal:()=>{this.nz(t,'bandpass',260,.8,.45,.01,.5,1,120);this.thump(t,.4,55)},
    fnitter:()=>{for(let i=0;i<8;i++)this.os(t+i*.095,'triangle',620+r()*260+(i%2)*120,.05*k,.006,.07,1,520)},
    glod:()=>{this.nz(t,'bandpass',900,.8,.22,.05,1.0,1,300);[262,330,392,523].forEach((f,i)=>this.os(t+i*.11,'triangle',f,.05,.01,1.1,1))},
    tick:()=>{this.nz(t,'bandpass',2600+r()*1800,7,.05*k,.001,.018)},
    fjarran:()=>{for(const f of[523,659,784])this.os(t,'sawtooth',f,.012*k,.2,1.5,1,f*.97,900)},
    msg:()=>{this.os(t,'sine',880,.05,.004,.12,1);this.os(t+.09,'sine',1174,.045,.004,.16,1)},
    punch:()=>{this.nz(t,'bandpass',480,1.1,.5*k,.002,.09);this.thump(t,.55*k,70)},
    swing:()=>{this.nz(t,'bandpass',700,1.4,.12*k,.04,.12,0,1700)},
    flush:()=>{this.nz(t,'bandpass',700,.7,.22*k,.15,2.4,1,260);this.nz(t+.2,'lowpass',500,1,.2*k,.3,2.0,1,140)},
    drip:()=>{this.os(t,'sine',900+r()*500,.05*k,.001,.09,1,1500)},
    pipa:()=>{for(let i=0;i<14;i++)this.os(t+i*.045,'square',i%2?2650:2380,.035,.004,.06,1);this.nz(t,'bandpass',2600,3,.10,.01,.6,1)},
    lull:()=>{[659,587,523,494,440,392].forEach((f,i)=>this.os(t+i*.42,'triangle',f,.045,.01,1.4,1))},
    moon:()=>{for(const f of[55,58.3,82.4,110.5])this.os(t,'sawtooth',f,.10*k,.25,2.6,1,f*.97,520);this.os(t,'sine',1244,.02*k,.4,2.4,1,1190)},
    blink:()=>{this.nz(t,'bandpass',240,1.2,.16*k,.05,.2,1,120)},
    brush:()=>{for(let i=0;i<8;i++)this.nz(t+i*.19,'highpass',2800,1,.05,.03,.10)},
    up:()=>{[392,494,587,784].forEach((f,i)=>this.os(t+i*.09,'triangle',f,.06,.005,.5,1))},
    brake:()=>{for(const f of[1870,2210,2640])this.os(t,'sawtooth',f,.012,.6,3.4,1,f*.8,4200);this.nz(t,'bandpass',2400,3,.09,.6,3.2,1)},
    clip:()=>{this.nz(t,'bandpass',3000,4,.3,.001,.03);this.nz(t+.09,'bandpass',2200,4,.22,.001,.03)},
    cup:()=>{this.os(t,'sine',2300,.05,.001,.25,1);this.os(t+.07,'sine',2750,.035,.001,.2,1)},
    bell:()=>{for(const[f,g]of[[523,.09],[1046,.05],[1318,.035]])this.os(t,'sine',f,g,.003,2.4,1)},
    tune:()=>{const N=[[0,659],[.5,784],[1,988],[1.5,880],[2.5,784],[3,659],[3.5,740],[4,784],[5.5,494],[6,659],[6.5,784],[7,740],[8,587],[8.5,659]];for(const[d,f]of N){this.os(t+d*.62,'triangle',f,.055,.006,1.5,1);this.os(t+d*.62,'sine',f*2,.02,.004,.8,1)}for(const[d,f]of[[0,164.8],[2,196],[4,130.8],[6,164.8],[8,146.8]])this.os(t+d*.62,'triangle',f,.07,.05,2.2,1)}};S[n]?.()}
  // mumlande röst, som i en gammal telefonlur
  talk(txt,who){if(!this.on)return;const c=this.c;let q=this.t;const b={morfar:[118,1],falsk:[86,.8],'morfar?':[100,.9],kypare:[150,1.1],kond:[104,.95],barn:[290,1.5],tag:[52,.6],toa:[132,.85],stirr:[96,.9],nuset:[265,1.35],kim:[215,1.2],van:[205,1.15],maja:[245,1.28],otto:[178,1.05],du:[220,1.22]}[who]||[140,1];const sy=Math.min(26,Math.ceil(txt.length/4.2));
    for(let i=0;i<sy;i++){const o=c.createOscillator();o.type='sawtooth';const f=b[0]*(1+.16*Math.sin(i*1.7)+.08*Math.random());o.frequency.setValueAtTime(f,q);o.frequency.linearRampToValueAtTime(f*(.9+.2*Math.random()),q+.12);const a=c.createGain(),l=c.createBiquadFilter(),l2=c.createBiquadFilter(),h=c.createBiquadFilter();l.type=l2.type='bandpass';l.frequency.value=(420+Math.random()*420)*b[1];l.Q.value=5;l2.frequency.value=(1050+Math.random()*1000)*b[1];l2.Q.value=6;h.type='highpass';h.frequency.value=who=='morfar'||who=='falsk'?380:90;a.gain.setValueAtTime(0,q);a.gain.linearRampToValueAtTime(.17,q+.025);a.gain.exponentialRampToValueAtTime(.001,q+.13);o.connect(l);o.connect(l2);l.connect(h);l2.connect(h);h.connect(a);a.connect(this.m);if(who=='falsk'||who=='tag')a.connect(this.rv);o.start(q);o.stop(q+.16);q+=.105+Math.random()*.05+(i%6==5?.12:0)}}
}
