'use strict';
const grottoPlan={id:'hollow',name:'Tidewater Grotto',region:6,x:210,y:36,sigil:'star',grotto:true,
 colors:{void:'#132a32',wall:'#3c6370',edge:'#96bdad',floor:'#517d79',joint:'#416a69',bright:'#f3dc9a',glow:'#9ee5c2'},
 rooms:[[3,8,7,12],[6,8,12,9],[11,5,13,9],[12,3,17,5]],entry:[4,11],stones:[],gate:[-5,-5],treasure:[16,4]};
const trialInfo={
 barrow:{guardian:'Burrow Warden',secret:[2,8],tunnel:[[1,8],[0,8],[0,9],[1,9],[0,10],[1,10]],chest:[0,10]},
 vault:{guardian:'Chime Owl',secret:[17,12],tunnel:[[17,13],[17,14],[18,14],[19,14],[19,13],[18,13]],chest:[19,14]},
 orrery:{guardian:'Solar Scarab',secret:[16,12],tunnel:[[17,12],[18,12],[18,11],[19,11],[19,12],[19,13]],chest:[19,12]}
};
function setupTrials(){
 for(const d of dungeonPlans){
  if(d.grotto||d.combat||d.temple)continue;
  const s=trialInfo[d.id];d.markers.push({kind:'secretWall',...cellCenter(s.secret)},{kind:'secretCache',...cellCenter(s.chest)});
  if(state.expeditions[d.id]?.secret)openSecret(d);
 }
}
function openSecret(d){
 const info=trialInfo[d.id];for(const [x,y] of info.tunnel)d.floor.add(cellKey(x,y));
 d.art=null;progressFor(d).secret=true;
}
function enterGrotto(o){
 if(!enterDungeon({...o,dungeon:grottoPlan}))return;state.dungeon.source=o.id;current=land(state.p.x,state.p.y).id;save();say('Follow the salt lamps into the grotto.');
}
function trialPlate(body,d,mode,stage){
 const cv=document.createElement('canvas');cv.width=168;cv.height=64;cv.className='trail-chart';cv.setAttribute('aria-label',d.name+' '+mode);VaultArt.plate(cv,d.id,mode,stage);body.append(cv);
}
function awakenStone(d,index){
 const p=progressFor(d);p.stones[index]=true;save();updateDungeonHud();ping(gateOpen(d)?720:510);$('panel').close();say(gateOpen(d)?'The gate opens. A guardian stirs beside the relic.':'The waystone shines.');
}
const stoneGames={
 barrow:{names:['Root bridge','Root well'],choices:['Leaf','Branch','Root'],orders:[[0,1,2],[2,1,0]],clues:['Trace the tree downward, from its leaves to the water.','Follow water upward, from the buried roots to the canopy.']},
 vault:{names:['East chimes','Glacier bells'],choices:['Low','Middle','High'],orders:[[0,2,1],[2,0,2]],clues:['The ice remembers three notes. Listen or read their order.','The owl has etched a second three-note call.']},
 orrery:{names:['Dawn mirror','Dusk mirror'],choices:['North','East','South','West'],orders:[[1,0],[3,2]],clues:['Catch sunrise in the first mirror. Send its light north through the second.','Catch sunset in the first mirror. Send its light south through the second.']}
};
function waystoneGame(d,index){
 const data=stoneGames[d.id],seq=data.orders[index];let sequence=[],mirrors=[0,0];
 function show(feedback=''){
  const body=menu(data.names[index],data.clues[index]);trialPlate(body,d,'puzzle',sequence.length);
  if(d.id==='orrery'){
   for(let i=0;i<2;i++)menuButton(body,(i?'Exit mirror':'Sky mirror')+' · '+data.choices[mirrors[i]],()=>{mirrors[i]=(mirrors[i]+1)%4;show();});
   menuButton(body,'Cast the beam',()=>{if(mirrors.every((n,i)=>n===seq[i]))awakenStone(d,index);else show('The beam misses the receiver. Rotate the mirrors and try again.');});
  }else{
   if(d.id==='vault'){
    const tones=[330,440,660];const play=()=>{seq.forEach((v,i)=>setTimeout(()=>{if($('panel').open&&$('panelTitle').textContent===data.names[index])ping(tones[v]);},i*240));};
    body.append(bagElement('p','puzzle-line','Inscription · '+seq.map(n=>data.choices[n]).join(' / ')));menuButton(body,'Play the chimes',play);
   }
   body.append(bagElement('div','puzzle-line',sequence.length?sequence.map(n=>data.choices[n]).join(' · '):'Touch the first '+(d.id==='vault'?'chime':'carving')+'.'));
   const row=bagElement('div','trail-buttons');body.append(row);
   data.choices.forEach((label,n)=>menuButton(row,label,()=>{
    if(n!==seq[sequence.length]){sequence=[];show('The pattern faded. Try again from the beginning.');return;}
    sequence.push(n);ping([330,440,660][n]);if(sequence.length===seq.length)awakenStone(d,index);else show();
   }));
  }
  $('panelStatus').textContent=feedback;
 }
 show();
}
const guardianTrials={
 barrow:[['Three ripples move west, middle, then east. Where will the burrower surface?',['West burrow','Middle burrow','East burrow'],2],['The next trail circles east, then ends beneath the western fern. Where will you wait?',['Western fern','Eastern stone','Middle pool'],0]],
 vault:[['The owl calls low, low, high. Echo the final note.',['Low note','Middle note','High note'],2],['The owl answers high, middle, low. Give its call back in reverse.',['High, middle, low','Low, middle, high','Middle, high, low'],1]],
 orrery:[['The scarab faces sunrise. Put its sun disc on the side where its shadow falls.',['West socket','East socket','North socket'],0],['The light now falls from the north. Where does the shadow point?',['North socket','West socket','South socket'],2]]
};
function guardianGame(d,replay=false,step=0){
 const p=progressFor(d),round=replay?step:Math.min(1,p.guardianRound||0),[clue,labels,answer]=guardianTrials[d.id][round];
 const body=menu(trialInfo[d.id].guardian,clue);trialPlate(body,d,'guardian',round);
 labels.forEach((label,i)=>menuButton(body,label,()=>{
  if(i!==answer){$('panelStatus').textContent='The guardian waits. Watch the clue and try again.';ping(180);return;}
  ping(620);if(!replay)p.guardianRound=round+1;
  if(round===1){p.guardian=true;save();updateDungeonHud();$('panel').close();say(replay?'The guardian bows. Trial complete.':'The guardian yields. Use the plinth to claim your relic.');}
  else{save();guardianGame(d,replay,round+1);}
 }));
}
function sideRoomUse(d,m){
 const p=progressFor(d);
 if(m.kind==='secretWall'){
  if(p.secret){say('The hollow passage stands open.');return;}
  openSecret(d);save();ping(280);say('The carving slides aside. A hidden room opens.');return;
 }
 if(p.secretLoot){say('The hidden coffer is empty.');return;}
 p.secretLoot=true;state.bag.provisions+=2;state.bag.stone+=4;
 if(d.id==='barrow'&&state.trails.quests.heirloom===1)state.trails.quests.heirloom=2;
 hud();save();say(d.id==='barrow'?'Hidden coffer · a stonecutter’s locket, 2 provisions and 4 stone.':'Hidden coffer · 2 provisions and 4 stone.');
}
function grottoUse(m){
 if(m.kind==='exit'){leaveDungeon();return;}
 if(m.kind!=='relic')return;
 const p=progressFor(grottoPlan);
 if(p.claimed){say('The pearl bed is empty.');return;}
 p.claimed=true;clearDungeonReward(grottoPlan);state.bag.stone+=8;state.bag.provisions+=3;save();hud();updateDungeonHud();say('Pearl bed gathered · 8 stone and 3 provisions.');
}
