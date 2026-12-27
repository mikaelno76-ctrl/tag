// Två spelare: varje skärm berättar bara hur den själv har det, och läser den andres läge.
const num=(x,d=0)=>typeof x=='number'&&isFinite(x)?x:d;
import {natRum} from './nat.js';
export class Net{
  constructor(){this.room=null;this.r=null;this.on=false;this.j=0;this.q=null;this.lost=0;this.st='';this.cb=()=>{}}
  get app(){return !!window.TagNat}
  async init(){try{this.room=natRum()||await window.claude?.use?.('room')||null}catch{this.room=null}return this.room}
  others(){return this.r?this.r.peers().filter(p=>!p.sameTab&&p.kind!='agent'&&p.presence&&p.presence.v===1).sort((a,b)=>num(a.presence.j)-num(b.presence.j)||(a.peer<b.peer?-1:1)):[]}
  // bara de som skrivit samma kod hamnar på samma tåg
  async join(kod){if(this.r)return true;if(!this.room&&!await this.init())return false;this.j=Date.now();this.st='';
    let r;try{r=await this.room.join('tag-'+kod)}catch(e){this.st=e?.code||'fel';return false}this.r=r;await r.presence({v:1,j:this.j}).catch(()=>{});await new Promise(k=>setTimeout(k,1300));
    if(this.others().filter(p=>num(p.presence.j)<this.j).length>=2){await r.leave().catch(()=>{});this.r=null;this.st='fullt';return false}return true}
  partner(){return this.others()[0]||null}
  host(){const p=this.partner();if(!p)return true;const j=num(p.presence.j);if(j!==this.j)return this.j<j;const me=this.r.peers().find(q=>q.sameTab);return !me||me.peer<p.peer}
  send(s,m){if(this.r)this.r.presence({s,m:m||null}).catch(()=>{})}
  leave(){this.r?.leave().catch(()=>{});this.r=null;this.on=false}
}
const TK='ABCDEFGHJKLMNPRSTUVXYZ23456789';
export const nyKod=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(b=>TK[b%TK.length]).join('');
export const rensaKod=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
export {num};
