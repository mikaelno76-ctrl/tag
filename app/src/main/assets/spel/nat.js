// I Android-appen talar två telefoner på samma wifi direkt med varandra (Lank.java).
// Det här ser ut som Claudes rum, så att resten av spelet inte märker någon skillnad.
export function natRum(){const T=window.TagNat;if(!T)return null;
  return{async join(namn){const andra=new Map(),id=T.join(namn);if(!id)throw{code:'wifi'};
    const jag={peer:id,sameTab:true,kind:'viewer',presence:{}};
    window.tagNat=(fran,text)=>{let p;try{p=JSON.parse(text)}catch{return}if(p&&typeof p=='object'&&!Array.isArray(p)&&fran!=id)andra.set(String(fran),{peer:String(fran),sameTab:false,kind:'viewer',presence:p,t:performance.now()})};
    return{
      peers(){const nu=performance.now();for(const[k,o]of andra)if(nu-o.t>6000)andra.delete(k);return[jag,...andra.values()]},
      async presence(p){Object.assign(jag.presence,p);T.send(JSON.stringify(jag.presence))},
      async leave(){window.tagNat=null;T.leave()}}}}}
