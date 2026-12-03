'use strict';
const supplyNames={wood:'Wood',stone:'Stone',berries:'Berries'};
const firstFire=blueprints.find(recipe=>recipe.id==='fire');
let supplyTarget=null,searchAfter=0;
function supplyKind(){
 const tracked=state.trails.supply;
 if(tracked!=='camp')return supplyNames[tracked]?tracked:null;
 if(state.bag.wood<firstFire.wood)return 'wood';
 if(state.bag.stone<firstFire.stone)return 'stone';
 return null;
}
function readyNode(n,kind){
 return n.resource===kind&&n.type!=='bramble'&&!state.felled[n.id]&&!(state.spent[n.id]>Date.now());
}
function updateSupplyTarget(force=false){
 const kind=supplyKind();
 if(!kind||activeDungeon||currentCabin||state.island){if(supplyTarget)miniAt=-10;supplyTarget=null;return;}
 if(!force&&supplyTarget&&readyNode(supplyTarget,kind)&&t<searchAfter)return;
 if(!force&&!supplyTarget&&t<searchAfter)return;
 const prior=supplyTarget?.id;
 supplyTarget=null;let best=Infinity;
 for(const chunk of chunks)for(const n of chunk.objects){
  if(!readyNode(n,kind))continue;
  const d=distance(n,state.p);if(d<best){best=d;supplyTarget=n;}
 }
 if(supplyTarget?.id!==prior)miniAt=-10;
 searchAfter=t+.65;
}
function trackSupplies(id){
 state.trails.supply=id;updateSupplyTarget(true);miniAt=-10;
 $('panel').close();refreshRoute();save();
 if(id==='camp'&&!supplyKind()){say('Materials ready. Open First camp to place your fire.');return;}
 if(id)say(activeDungeon||currentCabin?'Tracking will resume outdoors.':'Follow the gold marker. Use a free hand or the matching tool to gather.');
}
function supplyHint(){
 const kind=supplyKind();
 if(!kind)return 'Campfire ready · open First camp';
 const prefix=state.trails.supply==='camp'?'First camp · ':'';
 if(!supplyTarget)return prefix+'Explore for '+supplyNames[kind].toLowerCase();
 const range=Math.round(distance(supplyTarget,state.p));
 if(range>22)return prefix+supplyNames[kind]+' · '+bearing(state.p,supplyTarget)+' '+range;
 const key={wood:'2',stone:'3',berries:'4'}[kind];
 return prefix+supplyNames[kind]+' · '+(selection==='hand'||selection===kind?'E / Use':'Equip '+key+' to gather');
}
function firstCampMenu(){
 const body=menu('Supplies & first camp','Follow a gold marker to nearby supplies. Use a free hand or the matching tool, then press E or Use to gather.');
 body.append(bagElement('h3','pocket-heading','Campfire'));
 const needs=bagElement('div','camp-stock');
 for(const [key,icon] of [['wood','woodpile'],['stone','pebble']]){
  const item=bagElement('span','');item.append(itemIcon(icon),bagElement('strong','',supplyNames[key]+' '+state.bag[key]+' / '+firstFire[key]));needs.append(item);
 }
 body.append(needs);
 if(activeDungeon||currentCabin)body.append(bagElement('p','','Return outdoors to gather and build.'));
 else if(affordable(firstFire))menuButton(body,'Place a campfire',()=>{state.trails.supply='camp';prepareRecipe(firstFire,true);refreshRoute();save();});
 else menuButton(body,'Track campfire materials',()=>trackSupplies('camp'));
 body.append(bagElement('h3','pocket-heading','Find supplies'));
 const row=bagElement('div','trail-buttons');body.append(row);
 for(const [key,label] of Object.entries(supplyNames))menuButton(row,label,()=>trackSupplies(key));
 if(state.trails.supply)menuButton(body,'Stop tracking supplies',()=>trackSupplies(null));
}
function supplyMapMark(g,w,h,x,y,scale){
 if(!supplyTarget||!state.trails.supply||currentCabin||activeDungeon)return;
 const mx=Math.round(w/2+(supplyTarget.x-x)/scale),my=Math.round(h/2+(supplyTarget.y-y)/scale);
 poly(g,[[mx,my-4],[mx+4,my],[mx,my+4],[mx-4,my]],'#5a4632');
 poly(g,[[mx,my-3],[mx+3,my],[mx,my+3],[mx-3,my]],'#ffdb76');
}
function drawSupplyMark(){
 const o=supplyTarget;if(!o||!state.trails.supply||!readyNode(o,supplyKind()))return;
 ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y-(isTree(o.type)?52:o.type==='crag'?31:o.type==='cactus'?28:14)));
 BattleArt.tracked(ctx,t,motionPreference?.matches);ctx.restore();
}
const quickOrder=['berries','provisions','cakes','broth','stew'];
function pocketFood(){
 const preference=state.journey.pocket;
 if(rations[preference])return preference;
 return quickOrder.find(key=>state.bag[key]>0)||null;
}
function pocketMenu(){
 const body=menu('Quick food','Press Q or tap Eat to use one ration from your bag. Auto uses berries first, then game meat, then a cooked meal.');
 const selected=state.journey.pocket||'auto';
 for(const key of ['auto',...quickOrder]){
  const name=key==='auto'?'Auto':rations[key].name+' · '+state.bag[key]+' in bag';
  const b=bagElement('button','',name+(selected===key?' · selected':''));b.setAttribute('aria-pressed',String(selected===key));
  b.onclick=()=>{state.journey.pocket=key;save();updateQuickActions();openBag();};body.append(b);
 }
}
function quickEat(){
 if(!playing||passage||$('panel').open)return;
 const key=pocketFood(),j=state.journey,max=capacity(j.level);
 if(!key||!state.bag[key]){say(key?'No '+rations[key].name.toLowerCase()+' left. Choose quick food in your bag.':'Your pack has no food. Track berries in First camp.');return;}
 if(Math.ceil(j.hp)>=max&&Math.ceil(j.hunger)>=max){say('Health and hunger are full.');return;}
 eatRation(key);
}
const dodgeSpan=.22,dodgePause=1.65;
let dodgeMotion=null,dodgeReady=0,dodgeGuard=0,actionDisplay='';
function dodge(){
 if(!playing||passage||$('panel').open||inputAirborne()||currentCabin||(!activeDungeon&&current===5)||state.time<dodgeReady)return;
 let {x:dx,y:dy}=movementDirection();
 const p=state.dungeon||state.p;
 if(!dx&&!dy&&point){dx=point.x-p.x;dy=point.y-p.y;}
 if(Math.hypot(dx,dy)<.01){dx=vertical?0:face;dy=vertical;}
 const length=Math.hypot(dx,dy)||1;
 dodgeMotion={x:dx/length,y:dy/length,left:dodgeSpan};dodgeGuard=state.time+.17;dodgeReady=state.time+dodgePause;
 if(dx)face=Math.sign(dx);vertical=Math.abs(dy)>Math.abs(dx)?Math.sign(dy):0;back=vertical===-1;
 point=null;vX=vY=0;updateQuickActions();
}
function inputAirborne(){return glide>0||jumpSpeed>0||jumpHeight>0;}
function cancelDodge(){dodgeMotion=null;dodgeGuard=0;foeReadout(null);}
function moveDodge(p,dt){
 const d=dodgeMotion,seconds=Math.min(dt,d.left),travel=seconds*145,steps=Math.ceil(travel/2);
 for(let i=0;i<steps;i++){
  const nx=p.x+d.x*travel/steps,ny=p.y+d.y*travel/steps;
  if(!canStand(nx,ny,0)||(!activeDungeon&&land(nx,ny).id===5))break;
  p.x=nx;p.y=ny;
 }
 d.left-=seconds;vX=vY=0;
 if(d.left<=.0001)dodgeMotion=null;
}
function updateQuickActions(){
 const food=pocketFood(),n=food?state.bag[food]:0;
 const wait=Math.max(0,Math.ceil((dodgeReady-state.time)*10)/10),unavailable=currentCabin||(!activeDungeon&&current===5);
 const key=[food,n,wait,!!unavailable].join('/');
 if(key===actionDisplay)return;actionDisplay=key;
 $('quickCount').textContent=n;$('quickEat').title=food?'Eat '+rations[food].name+' (Q)':'No food in your bag';
 $('dodgeAction').disabled=!!unavailable||wait>0;
 $('dodgeLabel').textContent=wait>0?wait.toFixed(1)+'s':'Dodge';
}
function controlsMenu(){
 const body=menu('Explorer controls','');
 const groups=[
  ['Movement',[['WASD / arrows','Move · drag the joystick on touchscreens'],['Shift / Space','Run while moving / jump'],['R','Dodge in your movement or facing direction'],['V','Change camera distance']]],
  ['Survival',[['E / Use','Gather, interact, or strike with the equipped tool'],['1–8','Equip a tool from the hotbar'],['Click / tap','Aim and shoot with a bow, or walk to a spot'],['Q / Eat','Eat the ration selected in your bag'],['F','Toggle an equipped torch']]],
  ['Camp and travel',[['I','Open your bag and choose quick food'],['C / B','Craft gear / choose a structure to place with E'],['Esc','Close a window or cancel placement'],['J','Open field notes, supply tracking, and treasure maps'],['M','Open the atlas for trailheads and dungeon entry levels']]]
 ];
 for(const [title,rows] of groups){
  body.append(bagElement('h3','pocket-heading',title));
  for(const [key,caption] of rows){const row=bagElement('div','control-row');row.append(bagElement('kbd','',key),bagElement('span','',caption));body.append(row);}
 }
 body.append(bagElement('h3','pocket-heading','World interactions'));
 for(const line of [
  'Meet wildlife with a free hand. Offer berries to befriend a creature.',
  'Walk through a cabin door, tend a campfire with a free hand, or use a bed to sleep until dawn. The atlas can take you home.',
  'Select the sky strip for the forecast. Select your level for XP rewards.',
  'Enter a dungeon with a free hand. Follow its objective, collect the relic and walk over dropped loot. Visit Willow Post for village requests.'
 ])body.append(bagElement('p','',line));
 body.append(bagElement('p','','On a phone, drag the joystick to move. A short drag walks slowly. Hold Run with your other thumb to sprint, or tap Jump, Use, or Dodge while steering.'));
 if(playing)menuButton(body,'Supplies & first camp',firstCampMenu);
}
