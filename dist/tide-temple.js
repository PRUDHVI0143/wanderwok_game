'use strict';
const tideTemple={
 id:'tide-temple',name:'Temple of the Turning Tide',relic:'Tidekeeper’s Astrolabe',region:6,level:7,sigil:'star',temple:true,
 inscription:'A brass star wheel from the chambers beneath Pearlwake. The marks on its rim once guided ships above the drowned city.',
 colors:{void:'#102733',wall:'#426370',edge:'#94b9ac',floor:'#476d70',joint:'#35555e',bright:'#ffdc9b',glow:'#88dcc2'},
 rooms:[[8,10,12,13],[10,6,10,10],[3,7,17,7],[2,5,6,9],[14,5,18,9],[9,5,11,7],[10,4,10,5],[7,1,13,3]],
 entry:[10,12],stones:[[3,6],[17,6]],gate:[10,4],treasure:[10,2]
};
const tideLocks=[
 {name:'West chamber · The flood wheel',clue:'A carving shows a wave climbing the stairs, reaching the bell, then running back down. A brass arrow points to the instant the bell rings.',choices:['Low tide','High tide','Falling tide'],answer:1},
 {name:'East chamber · The moon dial',clue:'The mural shows a round moon reflected in a circle of still water. Turn the dial to the matching moon.',choices:['Crescent','Half moon','Full moon'],answer:2}
];
function templeUse(m){
 const p=progressFor(tideTemple);
 if(m.kind==='exit'){leaveDungeon();return;}
 if(m.kind==='gate'){say('Two brass seals hold the inner gate. Search the east and west chambers.');return;}
 if(m.kind==='stone'){
  const lock=tideLocks[m.index],body=menu(lock.name,p.stones[m.index]?'Water runs through the open seal.':lock.clue);
  if(!p.stones[m.index])lock.choices.forEach((label,i)=>menuButton(body,label,()=>{
   if(p.stones[m.index])return;
   if(i!==lock.answer){$('panelStatus').textContent='The wheel settles back. Look again at the carving.';return;}
   p.stones[m.index]=true;ping(590);updateDungeonHud();trailNotice(gateOpen(tideTemple)?'Both seals open. Water drains from the gate in the north hall.':'The seal opens. A channel carries water toward the inner gate.');
  }));return;
 }
 if(!gateOpen(tideTemple)){say('Open the two chamber seals first.');return;}
 if(p.claimed){say('The astrolabe is recorded in your bag.');return;}
 p.claimed=true;clearDungeonReward(tideTemple);state.trails.crowns+=18;ping(760);hud();updateDungeonHud();save();
 say('Tidekeeper’s Astrolabe recovered · 18 crowns and 6 XP.');
}
function templeFixture(g,m){
 const p=progressFor(tideTemple);
 if(m.kind==='stone'){
  const lit=p.stones[m.index];disk(g,0,1,11,4,'#264752');px(g,-7,-15,14,16,'#55777a');px(g,-8,-15,16,2,'#c7ab7a');
  disk(g,0,-11,7,7,'#746a55');disk(g,0,-11,5,5,lit?'#80d7bd':'#d5b774');
  dungeonGlyph(g,0,-11,m.index?'star':'sun','#386368',1);return true;
 }
 if(m.kind==='relic'){
  disk(g,0,1,13,5,'#39585d');px(g,-7,-7,14,8,'#709090');px(g,-9,-8,18,3,'#c5bb99');
  if(!p.claimed){
   g.save();g.translate(0,-15);g.rotate(-.4);g.strokeStyle='#efc478';g.lineWidth=2;g.beginPath();g.ellipse(0,0,7,5,0,0,Math.PI*2);g.stroke();px(g,-1,-7,2,14,'#ffe2a3');g.restore();
  }return true;
 }
 return false;
}
function templeInlay(g,d){
 const c=d.colors;
 for(const [x,y] of [[2,5],[6,5],[14,5],[18,5],[7,1],[13,1],[8,10],[12,10]]){
  const p=cellCenter([x,y]);px(g,p.x-5,p.y-13,10,15,c.wall);px(g,p.x-6,p.y-15,12,3,c.edge);px(g,p.x-4,p.y-11,2,11,'#79968c');px(g,p.x-6,p.y+1,12,2,'#a5aa91');
 }
 for(let x=3;x<=17;x++){const p=cellCenter([x,7]);px(g,p.x-10,p.y+4,20,2,'#72aca2');px(g,p.x-6,p.y+4,5,1,'#afc8aa');}
}
