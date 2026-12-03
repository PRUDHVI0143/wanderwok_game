'use strict';
const beastNames={brute:'Bramble brute',crawler:'Flint crawler',wisp:'Gloam wisp'};
const monsterKinds=Object.keys(beastNames);
let safeUntil=0,wildSpawnAt=0,nextNavigation=0,navCell='',navDungeon=null,navSteps=new Map();
function encounterFor(d){return state.journey.encounters[d.id]??={foes:[],drops:[],populated:false};}
function localEncounter(){return activeDungeon?encounterFor(activeDungeon):state.journey.wild;}
function monsterHealth(level,roll){
 if(roll<.76)return 250;
 return Math.min(10000,500+Math.round((level-1)/79*38)*250);
}
function makeFoe(x,y,dungeon){
 const level=state.journey.level,max=monsterHealth(level,Math.random());
 return {monster:true,kind:monsterKinds[Math.floor(Math.random()*monsterKinds.length)],x,y,hp:max,max,
  power:Math.round((dungeon?6:4)+level*.72+(max>250?3:0)),face:1,phase:Math.random()*6,nextHit:0};
}
function populateDungeon(d,onEntry=false){
 const enc=encounterFor(d);
 const repopulate=onEntry&&progressFor(d).claimed&&!enc.foes.length&&state.time>=(enc.nextPack||0);
 if(enc.populated&&!repopulate)return;
 const entry=cellCenter(d.entry),candidates=[...d.floor].map(s=>cellCenter(s.split(',').map(Number)))
  .filter(p=>distance(entry,p)>58&&distance(cellCenter(d.treasure),p)>10);
 const count=d.combat?3+Math.floor(d.level/27):d.grotto?1:2;
 for(let i=0;i<count&&candidates.length;i++){
  const index=Math.floor(Math.random()*candidates.length),p=candidates.splice(index,1)[0];enc.foes.push(makeFoe(p.x,p.y,true));
 }
 enc.populated=true;enc.nextPack=state.time+DAY_SECONDS;nextNavigation=0;navDungeon=null;
}
function dropTreasure(enc,x,y,count){
 const pool=[['berries',3],['provisions',2],['arrows',4],['stone',4],['wood',4],['cakes',1],['stew',1],['broth',1]];
 for(let i=0;i<count;i++){
  const [key,max]=pool[Math.floor(Math.random()*pool.length)],amount=1+Math.floor(Math.random()*max);
  const nearbyX=x+Math.round((Math.random()-.5)*9),nearbyY=y+Math.round(Math.random()*5);
  const walk=canStand(nearbyX,nearbyY,0);
  enc.drops.push({loot:true,x:walk?nearbyX:x,y:walk?nearbyY:y,key,amount});
 }
}
function takeDrops(enc,p){
 const found=enc.drops.filter(o=>distance(p,o)<13);if(!found.length)return;
 for(const o of found)state.bag[o.key]+=o.amount;
 enc.drops=enc.drops.filter(o=>!found.includes(o));hud();save();
 say(found.map(o=>'+'+o.amount+' '+(rations[o.key]?.name.toLowerCase()||o.key)).join(' · '));
}
function drawCombatSprite(g,o){
 if(o.loot){
  const bob=motionPreference?.matches?0:Math.round(Math.sin(t*3+o.x));disk(g,0,1,5,2,'#26302c81');g.translate(0,bob);
  poly(g,[[-4,-3],[-3,-6],[-1,-7],[-2,-9],[2,-9],[1,-7],[4,-5],[4,-2],[2,0],[-3,0]],'#d9a45f');px(g,-2,-7,5,1,'#755545');px(g,-2,-4,2,2,'#f9df9e');return;
 }
 MonsterArt.draw(g,o.kind,t+o.phase,{face:o.face,attacking:o.windup>0,hurt:o.flashUntil>state.time,moving:o.moving,elite:o.max>250,reducedMotion:motionPreference?.matches});
 const y=-32;px(g,-12,y,24,3,'#24292a');px(g,-11,y+1,Math.max(1,Math.ceil(o.hp/o.max*22)),1,o.max>250?'#f8ba72':'#ec8a79');
}
function clearLine(a,b){
 if(!activeDungeon)return true;
 const len=distance(a,b),steps=Math.max(1,Math.ceil(len/3));
 for(let i=1;i<steps;i++)if(!dungeonCanStand(lerp(a.x,b.x,i/steps),lerp(a.y,b.y,i/steps)))return false;
 return true;
}
function nearestFoe(p,range){
 let best=null;
 for(const m of localEncounter().foes){const d=distance(p,m);if(d<range&&clearLine(p,m)){range=d;best=m;}}
 return best;
}
function hitFoe(m,damage){
 const enc=localEncounter();if(!enc.foes.includes(m))return;
 m.hp=Math.max(0,m.hp-damage);m.flashUntil=state.time+.18;
 if(m.hp===0){
  enc.foes.splice(enc.foes.indexOf(m),1);dropTreasure(enc,m.x,m.y,m.max>250?2:1);gainXp('monster');
  say(beastNames[m.kind]+' defeated. Walk over its loot.');if(activeDungeon)updateDungeonHud();
 }else say(beastNames[m.kind]+' · '+m.hp+' / '+m.max+' HP');
 save();
}
function damageFor(kind){const level=state.journey.level;return kind==='bow'?48+level*6:kind==='sword'?60+level*8:20+level*3;}
function meleeFoe(kind){
 const p=state.dungeon||state.p,m=nearestFoe(p,kind==='sword'?28:19);
 if(!m)return false;
 if(kind==='hand'){if(t-lastSword<.45)return true;lastSword=swingStart=t;}
 face=m.x>=p.x?1:-1;back=m.y<p.y;vertical=Math.abs(m.y-p.y)>Math.abs(m.x-p.x)?Math.sign(m.y-p.y):0;
 ping(kind==='sword'?260:180);hitFoe(m,damageFor(kind));return true;
}
function spawnNightFoe(enc,p){
 if(state.time<wildSpawnAt||enc.foes.length>=4)return;
 wildSpawnAt=state.time+10+Math.random()*12;
 for(let i=0;i<20;i++){
  const a=Math.random()*Math.PI*2,r=52+Math.random()*62,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
  if(land(x,y).id===5||!canStand(x,y,0)||insideEntrance(x,y))continue;
  enc.foes.push(makeFoe(x,y,false));break;
 }
}
function dungeonDirections(p){
 const d=activeDungeon,col=Math.floor(p.x/dungeonTile),row=Math.floor(p.y/dungeonTile),key=cellKey(col,row);
 if(navDungeon===d&&navCell===key&&state.time<nextNavigation)return;
 navDungeon=d;navCell=key;nextNavigation=state.time+.8;navSteps=new Map([[key,[col,row]]]);
 const queue=[[col,row]],gate=cellKey(...d.gate),locked=!gateOpen(d);
 for(let n=0;n<queue.length;n++){
  const [x,y]=queue[n];
  for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+ox,ny=y+oy,k=cellKey(nx,ny);if(navSteps.has(k)||!d.floor.has(k)||(k===gate&&locked))continue;
   navSteps.set(k,[x,y]);queue.push([nx,ny]);
  }
 }
}
const monsterAttacks={
 brute:{time:.72,radius:22,name:'Ground slam',recovery:.85},
 crawler:{time:.48,radius:16,name:'Claw strike',recovery:.55},
 wisp:{time:.96,radius:29,name:'Gloam pulse',recovery:.75}
};
function paintAttackTells(foes,visible){
 for(const m of foes){
  if(!(m.windup>0)||(visible&&!visible(m)))continue;
  const attack=monsterAttacks[m.kind];
  ctx.save();ctx.translate(Math.round(m.x),Math.round(m.y));
  BattleArt.tell(ctx,m.kind,1-m.windup/attack.time,attack.radius,motionPreference?.matches);
  ctx.restore();
 }
}
let foeDisplay='';
function foeReadout(m){
 const el=$('foeReadout');
 if(!m){el.hidden=true;foeDisplay='';return;}
 const attack=monsterAttacks[m.kind],winding=m.windup>0;
 const phase=winding?attack.name+' · move clear':m.recoverUntil>state.time?'Recovering':'Approaching';
 const key=[m.kind,m.hp,m.max,phase].join('/');
 if(foeDisplay===key)return;
 foeDisplay=key;el.hidden=false;el.classList.toggle('warning',winding);
 $('foeName').textContent=beastNames[m.kind];$('foeHealth').textContent=m.hp+' / '+m.max+' HP';
 $('foePhase').textContent=phase;
}
function showNearbyFoe(foes,p){
 let best=null,score=Infinity;
 for(const m of foes){
  const gap=distance(m,p);if(gap>58||!clearLine(m,p))continue;
  const priority=gap+(m.windup>0?0:60);
  if(priority<score){score=priority;best=m;}
 }
 foeReadout(best);
}
function tickCombat(dt,p){
 if(currentCabin||(state.island&&!activeDungeon)){foeReadout(null);return true;}
 const enc=localEncounter();takeDrops(enc,p);
 if(activeDungeon){populateDungeon(activeDungeon);dungeonDirections(p);}
 else{
  if(!nightOut()){enc.foes.length=0;wildSpawnAt=0;foeReadout(null);return true;}
  enc.foes=enc.foes.filter(m=>distance(p,m)<320);spawnNightFoe(enc,p);
 }
 for(const m of enc.foes){
  const gap=distance(p,m);m.moving=false;
  const attack=monsterAttacks[m.kind];
  if(m.windup>0){
   m.windup=Math.max(0,m.windup-dt);
   if(!m.windup){
    m.nextHit=state.time+1.8;m.recoverUntil=state.time+attack.recovery;
    if(gap<=attack.radius&&jumpHeight<9&&glide<=0&&state.time>=dodgeGuard&&state.time>=safeUntil&&clearLine(p,m)){
     state.journey.hp=Math.max(0,state.journey.hp-m.power);safeUntil=state.time+.7;updateMeters();ping(115);
     if(!state.journey.hp){foeReadout(null);recoverExplorer();return false;}
    }
   }
   continue;
  }
  if(gap>140||m.recoverUntil>state.time)continue;
  if(gap<=attack.radius-3&&clearLine(p,m)){
   if(state.time>=m.nextHit&&state.time>=safeUntil){m.windup=attack.time;m.face=p.x>=m.x?1:-1;}
   continue;
  }
  let aim=p;
  if(activeDungeon&&!clearLine(m,p)){
   const node=navSteps.get(cellKey(Math.floor(m.x/dungeonTile),Math.floor(m.y/dungeonTile)));if(!node)continue;aim=cellCenter(node);
  }
  const len=distance(m,aim);if(len<1)continue;
  const step=Math.min(len,dt*(m.kind==='wisp'?28:m.kind==='crawler'?24:19));const nx=m.x+(aim.x-m.x)/len*step,ny=m.y+(aim.y-m.y)/len*step;
  const walk=(x,y)=>canStand(x,y,0)&&(activeDungeon||land(x,y).id!==5);
  if(walk(nx,m.y))m.x=nx;if(walk(m.x,ny))m.y=ny;m.face=p.x>=m.x?1:-1;m.moving=true;
 }
 showNearbyFoe(enc.foes,p);
 return true;
}
