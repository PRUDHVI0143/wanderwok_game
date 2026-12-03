'use strict';
const MAX_LEVEL=80;
const xpRules={explore:['Discover a place',5],tree:['Cut a tree',2],stone:['Mine an outcrop',2],hunt:['Hunt an animal',3],dungeon:['Clear a dungeon',6],monster:['Defeat a monster',5]};
const rations={
 berries:{name:'Berries',hp:4,hunger:8},provisions:{name:'Game meat',hp:10,hunger:18},
 cakes:{name:'Berry trailcakes',hp:12,hunger:22},stew:{name:'Hearth stew',hp:25,hunger:32},broth:{name:'Sailor’s broth',hp:16,hunger:24}
};
let playing=false;
let lastMeterUpdate='',eventUntil=0;
function requiredXp(level){return 50n<<(BigInt(level)-1n);}
function capacity(level){return 50+(level-1)*10;}
function newJourney(){return {level:1,xp:'0',hp:50,hunger:50,seen:{},encounters:{},wild:{foes:[],drops:[]}};}
function sectorId(p){return 'field:'+Math.floor((p.x+80)/160)+','+Math.floor((p.y+80)/160);}
function loadJourney(raw,p){
 const j={...newJourney(),...raw};
 j.level=Math.min(MAX_LEVEL,Math.max(1,Math.trunc(Number(j.level)||1)));
 j.xp=/^\d+$/.test(String(j.xp))?String(j.xp):'0';
 if(j.level===MAX_LEVEL)j.xp='0';
 const max=capacity(j.level);
 j.hp=Number.isFinite(j.hp)?Math.max(1,Math.min(max,j.hp)):max;
 j.hunger=Number.isFinite(j.hunger)?Math.max(0,Math.min(max,j.hunger)):max;
 j.seen[sectorId(p)]=true;
 return j;
}
function journalEvent(message){
 $('survivalEvent').textContent=message;eventUntil=t+3.4;$('survivalEvent').hidden=false;
}
function gainXp(kind){
 const j=state.journey,[label,amount]=xpRules[kind];if(j.level===MAX_LEVEL)return;
 let xp=BigInt(j.xp)+BigInt(amount);const before=j.level;
 while(j.level<MAX_LEVEL&&xp>=requiredXp(j.level)){xp-=requiredXp(j.level);j.level++;}
 j.xp=j.level===MAX_LEVEL?'0':String(xp);
 if(j.level!==before){const extra=10*(j.level-before);j.hp+=extra;j.hunger+=extra;ping(760);}
 journalEvent(j.level!==before?'Level '+j.level+' · '+capacity(j.level)+' maximum HP and hunger':label+' · +'+amount+' XP');
 updateMeters();
}
function discoverPlace(key){
 const j=state.journey;if(j.seen[key])return;
 j.seen[key]=true;gainXp('explore');save();
}
function compactXp(n){const s=String(n);return s.length<=6?s:s[0]+'.'+s.slice(1,3)+'e'+(s.length-1);}
function updateMeters(){
 const j=state.journey,max=capacity(j.level),hp=Math.ceil(j.hp),food=Math.ceil(j.hunger),key=[j.level,j.xp,hp,food].join('/');
 if(key===lastMeterUpdate)return;lastMeterUpdate=key;
 $('levelValue').textContent='Lv. '+j.level;
 for(const [id,val] of [['hp',hp],['hunger',food]]){
  $(id+'Value').textContent=val+' / '+max;$(id+'Meter').max=max;$(id+'Meter').value=val;
 }
 const limit=requiredXp(j.level),capped=j.level===MAX_LEVEL;
 $('xpValue').textContent=capped?'MAX':compactXp(j.xp)+' / '+compactXp(limit);
 $('xpMeter').max=1000;$('xpMeter').value=capped?1000:Number(BigInt(j.xp)*1000n/limit);
 $('vitals').title=capped?'Maximum level reached':j.xp+' / '+limit+' XP';
}
function progressionMenu(){
 const j=state.journey,max=capacity(j.level),body=menu('Explorer level '+j.level,j.level===MAX_LEVEL?'Maximum level reached.':BigInt(j.xp).toLocaleString()+' / '+requiredXp(j.level).toLocaleString()+' XP toward level '+(j.level+1)+'.');
 body.append(bagElement('p','','Health and hunger each hold '+max+'. Food restores both. Each level adds 10 to both capacities.'));
 for(const [name,n] of Object.values(xpRules)){const row=bagElement('div','forecast-row');row.append(bagElement('strong','',name),bagElement('span','','+'+n+' XP'));body.append(row);}
}
function eatRation(key){
 const food=rations[key],j=state.journey,max=capacity(j.level);if(!food||state.bag[key]<1)return;
 if(!mealRecipes[key]&&j.hp>=max&&j.hunger>=max){$('panelStatus').textContent='Your health and hunger are full.';return;}
 const oldHp=Math.ceil(j.hp),oldFood=Math.ceil(j.hunger);
 state.bag[key]--;j.hp=Math.min(max,j.hp+food.hp);j.hunger=Math.min(max,j.hunger+food.hunger);
 if(mealRecipes[key])state.trails.meal={type:key,until:state.time+90};
 trailNotice(food.name+' · +'+(Math.ceil(j.hp)-oldHp)+' HP, +'+(Math.ceil(j.hunger)-oldFood)+' hunger'+(mealRecipes[key]?' · '+mealRecipes[key].detail:''));
}
function tickSurvival(dt){
 const j=state.journey,pace=running()&&Math.hypot(vX,vY)>20?1.7:1;
 j.hunger=Math.max(0,j.hunger-dt*pace/11);
 if(j.hunger===0){j.hp-=dt/4;if(j.hp<=0){recoverExplorer();return false;}}
 if(t>eventUntil)$('survivalEvent').hidden=true;
 updateMeters();return true;
}
function recoverExplorer(){
 const house=state.builds.find(b=>b.type==='house'),p=house?{x:house.x,y:house.y+17}:{x:0,y:0};
 const j=state.journey;j.hp=j.hunger=capacity(j.level);j.wild.foes=[];
 shots.length=0;resetMotion();travel(p,house?.island);safeUntil=state.time+8;
 updateMeters();save();say('You recovered '+(house?'at your cabin.':'in Mossfall Meadow.')+' Your pack and XP are safe.');
}
function clearDungeonReward(d){
 const enc=encounterFor(d),p=state.dungeon;
 gainXp('dungeon');dropTreasure(enc,p.x,p.y,2);
}
function startExplorer(){
 playing=true;
 document.querySelector('header').inert=false;document.querySelector('main').inert=false;
 $('vitals').onclick=progressionMenu;
 $('playerName').textContent=Account.profile.name;
 $('playerCard').onclick=()=>{
  const body=menu(Account.profile.name,'Player account');
  const status=bagElement('p','','');status.id='accountSaveStatus';body.append(status);Account.refreshStatus();
  menuButton(body,'Save now',()=>{save();Account.flush();});
  menuButton(body,'Save and sign out',async()=>{save();if(await Account.flush())location.assign('/signout-with-chatgpt?return_to=%2F');});
  if(Account.blocked)menuButton(body,'Reload account',()=>location.reload());
 };
 last=performance.now();world.focus?.();save();
}
