'use strict';
const Account=(()=>{
 const get=id=>document.getElementById(id);
 const defaults={avatar:0,skin:0,hair:0,coat:0,scarf:0,headwear:0};
 const labels={avatar:'Avatar',skin:'Skin',hair:'Hair',coat:'Coat',scarf:'Scarf',headwear:'Headwear'};
 const read=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
 const remove=key=>{try{localStorage.removeItem(key);}catch{}};
 const uid=()=>crypto.randomUUID();
 let tab;
 try{tab=sessionStorage.getItem('wanderwok-tab')||uid();sessionStorage.setItem('wanderwok-tab',tab);}catch{tab=uid();}
 let owner,slot,remote,profile,world,draft,turn=0,legacy,revision=0,pending=null,inFlight=null,uncertain=null,timer=null,blocked=false,staticMode=false;
 let cloudMessage='Saved to your account',gameLoaded=false,loading=false,retained=false;
 const staticKey='wanderwok:static-account';
 function readStatic(){return read(staticKey)||{owner:'local-browser',revision:0,writeId:null,profile:null,world:null};}
 function refreshStatus(){
  const dot=get('cloudMark');dot.dataset.state=blocked?'attention':pending?'pending':'saved';
  get('playerCard').title=(profile?.name||'Explorer')+' · '+cloudMessage;
  const line=get('accountSaveStatus');if(line)line.textContent=cloudMessage;
 }
 function report(message){cloudMessage=message;refreshStatus();}
 function validWorld(value){return value&&Number.isFinite(value.p?.x)&&Number.isFinite(value.p?.y)&&value.bag&&Array.isArray(value.friends)&&Array.isArray(value.builds);}
 function oldAdventure(){
  if(read('wanderwok-imported-by'))return null;
  const recent=read('fernwake-endless-v2');if(validWorld(recent))return recent;
  const old=read('fernwake-v1');if(!old?.p||!old.bag)return null;
  const migrate=o=>({...o,x:(o.x-690)*.5,y:(o.y-620)*.5});
  return {p:migrate(old.p),bag:old.bag,gathered:old.gathered||0,builds:(old.builds||[]).map(migrate),friends:(old.friends||[]).map(f=>({...migrate(f),id:'legacy-'+f.id,phase:0}))};
 }
 function page(id){
  for(const p of ['loginPage','welcome','creator'])get(p).hidden=p!==id;
 }
 function recoverPending(){
  const prefix='wanderwok:pending:'+owner+':';slot=prefix+tab;
  let records=[];
  try{for(const key of Object.keys(localStorage))if(key.startsWith(prefix)){const rec=read(key);if(rec?.owner===owner&&rec.profile)records.push({key,rec});}}catch{}
  records.sort((a,b)=>Number(b.key===slot)-Number(a.key===slot)||b.rec.at-a.rec.at);
  for(const {key,rec} of records){
   if(rec.id===remote.writeId){remove(key);continue;}
   if(rec.base!==revision&&!(rec.prev===remote.writeId&&rec.base+1===revision))continue;
   pending={...rec,base:revision,prev:null};profile=pending.profile;world=pending.world;
   retained=write(slot,pending);
   if(key!==slot&&retained)remove(key);
   break;
  }
 }
 async function boot(){
  if(loading)return;loading=true;get('accountRetry').hidden=true;get('signInLink').hidden=true;
  try{
   if(location.protocol==='file:')throw new Error('Run the local server from the project README to use accounts and saves.');
   const r=await fetch('/api/player',{credentials:'same-origin',cache:'no-store'});
   if(r.status===404||r.status===405){
    staticMode=true;remote=readStatic();cloudMessage='Saved in browser';
    const signout=document.querySelector('.welcome-account a');if(signout)signout.hidden=true;
   }else{
    if(r.status===401){get('loginStatus').textContent='';get('signInLink').hidden=false;return;}
    if(!r.ok)throw new Error('Your account could not be loaded. Check your connection and try again.');
    remote=await r.json();
   }
   owner=remote.owner;revision=remote.revision;profile=remote.profile;world=remote.world;
   recoverPending();legacy=revision===0?oldAdventure():null;
   get('welcomeSave').textContent=profile?profile.name+' · Level '+(world?.journey?.level||1):'Mossfall Meadow · Level 1';
   get('startGame').textContent=profile?'Continue adventure':'Start adventure';page('welcome');get('startGame').focus();
  }catch(e){get('loginStatus').textContent=e.message;get('accountRetry').hidden=false;}finally{loading=false;}
 }
 function preview(){
  Art.dress(draft);
  const g=get('portrait').getContext('2d');g.clearRect(0,0,92,88);
  Art.disk(g,46,71,23,6,'#52654d');Art.disk(g,46,70,21,4,'#92a279');
  g.save();g.translate(46,69);g.scale(2,2);
  Art.explorer(g,turn===3?-1:1,turn===2,0,false,false,turn===0?1:turn===2?-1:0);g.restore();
 }
 function choices(){
  const groups=get('lookChoices');groups.replaceChildren();
  for(const [kind,options] of Object.entries(Art.looks)){
   const group=document.createElement('fieldset'),legend=document.createElement('legend');
   const textOptions=kind==='avatar'||kind==='headwear';
   legend.textContent=labels[kind]+' · '+options[draft[kind]][0];group.append(legend);
   options.forEach(([label,color],i)=>{
    const b=document.createElement('button');b.type='button';b.className=textOptions?'wardrobe-option':'color-option';
    b.title=label;b.setAttribute('aria-label',labels[kind]+' · '+label);b.setAttribute('aria-pressed',String(draft[kind]===i));
    if(textOptions)b.textContent=label;else b.style.setProperty('--swatch',color);
    b.onclick=()=>{draft[kind]=i;legend.textContent=labels[kind]+' · '+label;
     Array.from(group.querySelectorAll('button')).forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)));preview();};
    group.append(b);
   });groups.append(group);
  }
 }
 function customize(){
  draft={...defaults,...profile?.look};get('explorerName').value=profile?.name||'';
  get('legacyOption').hidden=!legacy;get('creatorStatus').textContent='';page('creator');
  choices();preview();get('creatorTitle').focus();
 }
 function queue(p,w){
  const id=uid();pending={owner,base:revision,prev:inFlight?.id||uncertain||pending?.prev||null,id,at:Date.now(),profile:p,world:w};
  retained=write(slot,pending);
  if(!blocked)report(retained?'On this device · waiting to sync':'Waiting to sync · keep this tab open');
 }
 function schedule(){
  if(timer!==null||blocked||!pending)return;
  timer=setTimeout(()=>{timer=null;flush();},12000);
 }
 function saveWorld(snapshot){
  if(!owner||!profile)return;
  // Snapshot mutable game objects before an asynchronous write or retry.
  world=JSON.parse(JSON.stringify(snapshot));queue(profile,world);schedule();
 }
 function showConflict(status){
  blocked=true;report(status===401?'Sign in again to sync.':'Another session saved first. Reload to open the cloud save.');
  const back=()=>{if(pending){const k='wanderwok:backup:'+owner+':'+Date.now();if(write(k,pending))remove(slot);}location.reload();};
  if(gameLoaded){
   const b=menu('Cloud save paused',cloudMessage);
   menuButton(b,'Download this device’s save',downloadPending);
   if(status===401)menuButton(b,'Sign in again',()=>location.assign('/signin-with-chatgpt?return_to=%2F'));
   else menuButton(b,'Use cloud save',back);
  }else{
   const p=get('creatorStatus');p.textContent=cloudMessage+' ';
   const button=document.createElement('button');button.type='button';button.textContent='Reload account';button.onclick=back;p.append(button);
  }
 }
 function downloadPending(){
  if(!pending)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify({profile:pending.profile,world:pending.world})],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='wanderwok-device-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 async function send(record,keepalive,reconcile=true){
  if(staticMode){
   const nextRev=record.base+1;
   if(!write(staticKey,{owner,revision:nextRev,writeId:record.id,profile:record.profile,world:record.world})){
    report('Browser storage is full.');return false;
   }
   revision=nextRev;uncertain=null;
   if(pending?.id===record.id){pending=null;remove(slot);}
   else if(pending){pending.base=revision;pending.prev=null;retained=write(slot,pending);}
   report(pending?'Waiting to save':'Saved in browser');return true;
  }
  try{
   const body=JSON.stringify({owner,base:record.base,writeId:record.id,profile:record.profile,world:record.world});
   const response=await fetch('/api/player',{method:'PUT',headers:{'Content-Type':'application/json'},credentials:'same-origin',body,keepalive:!!keepalive&&new Blob([body]).size<60000});
   if(response.status===409&&record.prev&&reconcile){
    const check=await fetch('/api/player',{credentials:'same-origin',cache:'no-store'});
    if(check.ok){
     const latest=await check.json();
     if(latest.owner===owner&&latest.revision===record.base+1&&latest.writeId===record.prev){
      revision=record.base=latest.revision;record.prev=null;uncertain=null;
      if(pending){pending.base=revision;retained=write(slot,pending);}
      return send(record,keepalive,false);
     }
    }
   }
   if(response.status===409||response.status===401){showConflict(response.status);return false;}
   if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.message||'Cloud save unavailable.');}
   const ack=await response.json();if(ack.writeId!==record.id||ack.revision!==record.base+1)throw new Error('Cloud save could not be confirmed.');
   revision=ack.revision;uncertain=null;
   if(pending?.id===record.id){pending=null;remove(slot);}
   else if(pending){pending.base=revision;pending.prev=null;retained=write(slot,pending);}
   report(pending?'Waiting to sync':'Saved to your account');return true;
  }catch(e){uncertain=record.id;report((retained?'This device has your changes. ':'Keep this tab open. ')+e.message);return false;}
 }
 async function flush(all=false,keepalive=false){
  if(timer!==null){clearTimeout(timer);timer=null;}
  if(blocked)return false;
  if(inFlight){const ok=await inFlight.promise;return all&&ok&&pending?flush(true,keepalive):ok;}
  if(!pending)return true;
  const record=pending;const promise=send(record,keepalive);inFlight={id:record.id,promise};
  const ok=await promise;inFlight=null;
  if(all&&ok&&pending)return flush(true,keepalive);
  if(pending)schedule();return ok;
 }
 async function enter(e){
  e.preventDefault();if(loading||blocked)return;
  const name=get('explorerName').value.trim(),status=get('creatorStatus');
  if(!/^\p{L}[\p{L}\p{M}\p{N} _'-]{1,23}$/u.test(name)){status.textContent='Use 2–24 characters. Start with a letter; spaces, numbers, hyphens, apostrophes and underscores are welcome.';get('explorerName').focus();return;}
  loading=true;get('enterWorld').disabled=get('creatorBack').disabled=true;status.textContent='Saving your explorer…';
  const importing=!!(legacy&&get('importLegacy').checked),next={name,look:{...draft}};
  try{
   const selected=importing?legacy:world;
   if(!profile||pending||JSON.stringify(next)!==JSON.stringify(profile)||importing){
    queue(next,selected);if(!await flush(true)){if(!blocked)status.textContent=cloudMessage;return;}
   }
   profile=next;world=selected;if(importing)write('wanderwok-imported-by',owner);Art.dress(next.look);
   await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='game.js';script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('Game could not load. Try again.'));};document.body.append(script);});
   gameLoaded=true;page(null);get('world').focus();refreshStatus();
  }catch(e){status.textContent=e.message;}finally{loading=false;get('enterWorld').disabled=get('creatorBack').disabled=false;}
 }
 get('accountRetry').onclick=boot;get('startGame').onclick=customize;get('creatorBack').onclick=()=>{page('welcome');get('startGame').focus();};
 get('turnPortrait').onclick=()=>{turn=(turn+1)%4;preview();};get('creatorForm').onsubmit=enter;
 get('welcomeControls').onclick=()=>get('entryGuide').showModal();get('closeEntryGuide').onclick=()=>get('entryGuide').close();
 addEventListener('online',()=>flush());addEventListener('pagehide',()=>{if(gameLoaded){save();flush(true,true);}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&gameLoaded){save();flush(true,true);}});
 boot();
 return {get world(){return world;},get profile(){return profile;},get blocked(){return blocked;},saveWorld,flush:()=>flush(true),refreshStatus};
})();
