'use strict';
// Room rectangles are inclusive. A single sealed passage leads into each vault.
const dungeonTile=20;
const dungeonPlans=[
 {id:'barrow',name:'Briarroot Barrow',region:0,x:-94,y:-62,relic:'Fernheart Brooch',sigil:'leaf',inscription:'A bronze fern curled around a seed that still feels warm.',reward:{berries:12,wood:6},
  colors:{void:'#162526',wall:'#4c6252',edge:'#8a9873',floor:'#56695b',joint:'#465c50',bright:'#b9dfa0',glow:'#77cc91'},
  rooms:[[8,10,12,13],[9,5,11,11],[2,7,10,8],[2,4,5,9],[10,6,17,7],[15,4,18,8],[8,1,12,3],[10,4,10,4]],
  entry:[10,12],stones:[[3,5],[17,5]],gate:[10,4],treasure:[10,2]},
 {id:'vault',name:'Frostglass Vault',region:3,x:182,y:-812,relic:'Aurora Prism',sigil:'star',inscription:'Turn the crystal and a ribbon of northern lights moves inside.',reward:{stone:12,berries:6},
  colors:{void:'#192331',wall:'#4d6578',edge:'#a5beca',floor:'#5e7484',joint:'#506575',bright:'#c2f4f3',glow:'#83dbe3'},
  rooms:[[1,9,5,13],[4,11,12,12],[8,6,10,12],[3,5,10,6],[2,2,5,6],[10,8,17,9],[15,8,18,12],[8,1,12,3],[9,4,9,4],[9,5,9,5]],
  entry:[3,12],stones:[[3,3],[17,11]],gate:[9,4],treasure:[10,2]},
 {id:'orrery',name:'Sunken Orrery',region:4,x:-862,y:281,relic:'Amber Sun Dial',sigil:'sun',inscription:'A pocket-sized sky chart engraved with seven desert stars.',reward:{stone:8,provisions:4},
  colors:{void:'#2b2225',wall:'#926e56',edge:'#caa47a',floor:'#947858',joint:'#81674f',bright:'#ffe4a1',glow:'#ffbe68'},
  rooms:[[2,5,5,9],[4,6,10,7],[8,3,10,11],[5,2,10,4],[4,1,6,4],[9,10,15,11],[13,9,16,13],[11,6,13,6],[14,4,18,7]],
  entry:[3,7],stones:[[5,2],[15,12]],gate:[13,6],treasure:[16,6]}
];
dungeonPlans.push(grottoPlan,tideTemple,...deepSites.map((site,i)=>makeDeepSite(site,140+i)));
const cellKey=(x,y)=>x+','+y;
const cellCenter=([x,y])=>({x:(x+.5)*dungeonTile,y:(y+.5)*dungeonTile});
for(const d of dungeonPlans){
 d.floor=new Set();
 for(const [left,top,right,bottom] of d.rooms)
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++)d.floor.add(cellKey(x,y));
 d.markers=[{kind:'exit',...cellCenter(d.entry)},...d.stones.map((v,index)=>({kind:'stone',index,...cellCenter(v)})),{kind:'gate',...cellCenter(d.gate)},{kind:'relic',...cellCenter(d.treasure)}];
}
let activeDungeon=null;
const dungeonLandmarks=[];
function setupDungeonLandmarks(){
 for(const d of dungeonPlans){
  if(d.grotto||d.temple)continue;
  let mouth=state.entrances[d.id];
  if(!mouth){
   for(let r=0;r<=256&&!mouth;r+=16){
    for(let i=0;i<(r?12:1);i++){
     const a=i*Math.PI/6,x=Math.round(d.x+r*Math.cos(a)),y=Math.round(d.y+r*Math.sin(a));
     if(surface(x,y).id!==d.region||nearbyBuilds(x,y,45).length)continue;
     mouth={x,y};break;
    }
   }
   mouth??={x:d.x,y:d.y};state.entrances[d.id]=mouth;
  }
  dungeonLandmarks.push({type:'dungeon',dungeon:d,...mouth});
 }
}
function insideEntrance(x,y,rx=0,ry=0){
 return dungeonLandmarks.some(m=>Math.abs(m.x-x)<19+rx&&Math.abs(m.y+2-y)<13+ry);
}
function drawMouth(g,m){
 const c=m.dungeon.colors;
 disk(g,0,2,20,5,'#26382f74');
 poly(g,[[-20,1],[-18,-11],[-12,-19],[-5,-24],[6,-24],[15,-19],[20,-4],[19,2]],c.wall);
 poly(g,[[-11,1],[-11,-10],[-7,-16],[0,-19],[7,-16],[11,-10],[11,1]],c.void);
 for(const [x,y,w,h] of [[-18,-9,6,10],[-16,-16,5,6],[-12,-21,8,5],[-4,-24,8,5],[5,-21,7,4],[11,-16,5,6],[13,-9,5,10]]){
  px(g,x,y,w,h,c.wall);px(g,x,y,w,2,c.edge);
 }
 dungeonGlyph(g,0,-21,m.dungeon.sigil,c.bright,1);
 for(let i=0;i<3;i++){px(g,-8-i,i*2-2,17+i*2,2,i===1?c.wall:c.edge);}
 px(g,-16,0,2,5,'#5b5342');px(g,-18,-4,5,5,c.glow);px(g,-17,-4,2,2,c.bright);
}
function dungeonGlyph(g,x,y,kind,color,size){
 const pattern=kind==='leaf'?['001','011','110']:kind==='star'?['010','111','010']:['111','101','111'];
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)if(pattern[j][i]==='1')px(g,x+(i-1)*size,y+(j-1)*size,size,size,color);
}
function progressFor(d){return state.expeditions[d.id]??={stones:[false,false],claimed:false};}
function gateOpen(d){return d.combat||d.grotto||progressFor(d).stones.every(Boolean);}
function syncDungeon(){
 activeDungeon=dungeonPlans.find(d=>d.id===state.dungeon?.id)||null;
 if(activeDungeon&&state.journey.level<entryRequirement(activeDungeon))activeDungeon=null;
 if(!activeDungeon)state.dungeon=null;
 document.querySelector('main').classList.toggle('underground',!!activeDungeon);
 $('worldMode').textContent=activeDungeon?'DUNGEON':'OVERWORLD';
 $('mapName').textContent=activeDungeon?'DUNGEON MAP':'WORLD MAP';
 if(activeDungeon){
  cam={x:state.dungeon.x,y:state.dungeon.y};current=activeDungeon.region;
  $('region').textContent=activeDungeon.name;
  $('coords').textContent='◆ Waystone  ·  ✦ Relic';
  updateDungeonHud();
 }
 uiAt=-1;miniAt=-10;hud();refreshRoute();
}
function enterDungeon(m){
 if(!m||activeDungeon||!allowDungeon(m.dungeon))return false;
 beginPassage(m);resetMotion();
 state.dungeon={id:m.dungeon.id,...cellCenter(m.dungeon.entry)};
 populateDungeon(m.dungeon,true);syncDungeon();back=true;vertical=-1;
 discoverPlace('dungeon:'+m.dungeon.id);save();say(m.dungeon.temple?'Explore the east and west chambers to open the tide gate.':m.dungeon.combat?'Clear the halls, then open the reliquary.':'Wake both waystones to open the relic chamber.');return true;
}
function leaveDungeon(){
 if(!activeDungeon)return;
 const m=activeDungeon.temple?{...state.p}:activeDungeon.grotto?placeById(state.dungeon.source||'cave'):dungeonLandmarks.find(e=>e.dungeon===activeDungeon);
 beginPassage(m);resetMotion();state.dungeon=null;syncDungeon();
 cam={...state.p};chunkBounds='';$('region').textContent=habitats[current].name;save();say('Back at the dungeon entrance.');
}
function dungeonCanStand(x,y){
 const d=activeDungeon;
 for(const [dx,dy] of [[-3,-2],[3,-2],[-3,2],[3,2]]){
  const col=Math.floor((x+dx)/dungeonTile),row=Math.floor((y+dy)/dungeonTile);
  if(!d.floor.has(cellKey(col,row))||(col===d.gate[0]&&row===d.gate[1]&&!gateOpen(d)))return false;
 }
 return true;
}
function dungeonTarget(){
 const p=state.dungeon,d=activeDungeon;let best=null,range=17;
 for(const marker of d.markers){
  if(marker.kind==='gate'&&(d.grotto||gateOpen(d)))continue;
  if(marker.kind==='secretCache'&&!progressFor(d).secret)continue;
  const n=distance(marker,p);if(n<range){best=marker;range=n;}
 }
 return best;
}
function dungeonPrompt(marker){
 const progress=progressFor(activeDungeon);
 if(marker.kind==='exit')return 'Return to the surface';
 if(activeDungeon.temple)return marker.kind==='stone'?'Read the chamber seal':marker.kind==='gate'?'Inspect the tide gate':progress.claimed?'Inspect the plinth':'Recover the astrolabe';
 if(activeDungeon.combat)return progress.claimed?'Inspect empty reliquary':'Open the reliquary';
 if(marker.kind==='secretWall')return progress.secret?'Inspect opened passage':'Tap hollow carving';
 if(marker.kind==='secretCache')return progress.secretLoot?'Inspect empty coffer':'Search hidden coffer';
 if(activeDungeon.grotto)return progress.claimed?'Inspect empty pearl bed':'Gather cave pearls';
 if(marker.kind==='gate')return 'Inspect sealed gate';
 if(marker.kind==='stone')return progress.stones[marker.index]?'Revisit waystone puzzle':'Wake waystone';
 return progress.claimed?'Revisit the relic chamber':progress.guardian?'Collect '+activeDungeon.relic:'Meet the '+trialInfo[activeDungeon.id].guardian;
}
function updateDungeonHud(){
 const p=progressFor(activeDungeon),n=p.stones.filter(Boolean).length;
 $('dungeonGoal').textContent=activeDungeon.grotto?(p.claimed?'Pearl bed gathered':'Explore the pearl bed'):p.claimed?'Relic recovered':n===2?(p.guardian?'Claim the relic':'Meet the guardian'):n+' / 2 waystones lit';
 if(activeDungeon.temple)$('dungeonGoal').textContent=p.claimed?'Astrolabe recovered':n===2?'Recover the astrolabe in the north hall':n+' / 2 tide seals open';
 if(activeDungeon.combat){const n=encounterFor(activeDungeon).foes.length;$('dungeonGoal').textContent=p.claimed?'Relic recovered':n?n+' monsters remaining':'Reliquary unlocked';}
 const m=dungeonTarget();
 $('context').textContent=selection==='sword'?usePrompt('Swing trailblade'):selection==='bow'?aimPrompt():m?usePrompt(dungeonPrompt(m)):'';
}
function dungeonUse(){
 const d=activeDungeon,marker=dungeonTarget(),progress=progressFor(d);
 if(!marker){if(selection==='torch')toggleTorch();else say('Approach a waystone, the relic, or the stairs.');return;}
 if(d.temple){templeUse(marker);return;}
 if(d.combat){deepVaultUse(d,marker);return;}
 if(d.grotto){grottoUse(marker);return;}
 if(marker.kind==='secretWall'||marker.kind==='secretCache'){sideRoomUse(d,marker);return;}
 if(marker.kind==='exit'){leaveDungeon();return;}
 if(marker.kind==='gate'){say('Two sleeping waystones hold this gate shut.');return;}
 if(marker.kind==='stone'){
  if(progress.stones[marker.index]){
   const body=menu('Lit waystone','This waystone is lit and your progress is saved.');menuButton(body,'Replay this puzzle',()=>waystoneGame(d,marker.index));return;
  }
  waystoneGame(d,marker.index);return;
 }else{
  if(!gateOpen(d)){say('Wake both waystones first.');return;}
  if(progress.claimed){
   const body=menu(d.name,'Your '+d.relic+' is recorded in the collection.');
   menuButton(body,'Challenge the '+trialInfo[d.id].guardian,()=>guardianGame(d,true));return;
  }
  if(!progress.guardian){guardianGame(d);return;}
  progress.claimed=true;clearDungeonReward(d);for(const [key,n] of Object.entries(d.reward))state.bag[key]+=n;
  ping(840);say(d.relic+' recovered · '+Object.entries(d.reward).map(([k,n])=>'+'+n+' '+k).join(' · '));
 }
 updateDungeonHud();hud();save();
}
function dungeonCamera(){
 return {x:Math.round(cam.x-W/2),y:Math.round(cam.y-H/2)};
}
function updateDungeonView(p,dt){
 const smooth=1-Math.exp(-dt*7);cam.x=lerp(cam.x,p.x,smooth);cam.y=lerp(cam.y,p.y-4,smooth);
 if(t-uiAt>.13){uiAt=t;updateDungeonHud();drawDungeonMap(mini,96,67);}
}
function drawDungeonMap(g,w,h,view){
 const d=activeDungeon,c=d.colors,s=view?dungeonTile/view.scale:Math.min(w/21,h/15);
 const ox=view?w/2-view.x/view.scale:(w-s*21)/2,oy=view?h/2-view.y/view.scale:(h-s*15)/2;
 px(g,0,0,w,h,c.void);
 for(const key of d.floor){const [x,y]=key.split(',').map(Number);px(g,ox+x*s,oy+y*s,Math.ceil(s),Math.ceil(s),c.wall);}
 for(const m of d.markers){
  const x=ox+m.x/dungeonTile*s,y=oy+m.y/dungeonTile*s;
  if(m.kind==='stone'){disk(g,Math.round(x),Math.round(y),2,2,progressFor(d).stones[m.index]?c.bright:'#d4ac67');}
  else if(m.kind==='relic'&&!progressFor(d).claimed)dungeonGlyph(g,Math.round(x),Math.round(y),'star','#ffdf8b',1);
  else if(m.kind==='exit')px(g,x-2,y-2,4,4,'#d0ddc1');
 }
 const p=state.dungeon,mx=ox+p.x/dungeonTile*s,my=oy+p.y/dungeonTile*s;
 px(g,mx-2,my-2,5,5,'#15272c');px(g,mx-1,my-1,3,3,'#fff7e2');
}
function dungeonTerrain(d){
 if(d.art)return d.art;
 const s=dungeonTile,cv=document.createElement('canvas');cv.width=21*s;cv.height=15*s;
 const g=cv.getContext('2d'),c=d.colors;px(g,0,0,cv.width,cv.height,c.void);
 for(let y=0;y<15;y++)for(let x=0;x<21;x++){
  const X=x*s,Y=y*s,rand=hash(x,y,321);
  if(!d.floor.has(cellKey(x,y))){
   if(rand>.62){
    g.save();g.globalAlpha=.20;
    poly(g,[[X+2,Y+12],[X+6,Y+6],[X+12,Y+5],[X+17,Y+12]],c.wall);
    px(g,X+6,Y+7,4,1,c.edge);px(g,X+13,Y+14,3,1,c.wall);g.restore();
   }
   continue;
  }
  px(g,X,Y,s,s,c.floor);
  for(let i=0;i<3;i++){
   const xx=X+Math.floor(hash(x,y,322+i)*15),yy=Y+Math.floor(hash(y,x,341+i)*18);
   px(g,xx,yy,2+Math.floor(rand*3),1,c.joint);
  }
  if(rand>.74){px(g,X+4,Y+9,5,1,c.joint);px(g,X+8,Y+10,3,1,c.joint);}
  if(!d.floor.has(cellKey(x-1,y)))px(g,X,Y,2,s,c.joint);
  if(!d.floor.has(cellKey(x+1,y)))px(g,X+s-2,Y,2,s,c.joint);
  if(!d.floor.has(cellKey(x,y+1))){px(g,X,Y+s-3,s,3,c.joint);px(g,X,Y+s,s,2,c.wall);}
  if(d.floor.has(cellKey(x,y-1)))continue;
  px(g,X,Y-10,s,10,c.wall);px(g,X,Y-12,s,2,c.edge);px(g,X,Y-7,s,1,c.joint);
  px(g,X+10,Y-10,1,3,c.joint);px(g,X+4,Y-6,1,5,c.joint);px(g,X,Y,s,2,c.joint);
  if(rand<.50)continue;
  if(d.sigil==='leaf'){
   for(let j=0;j<3;j++){const xx=X+3+4*j;px(g,xx,Y-11,1,5+j*2,'#78966c');px(g,xx+1,Y-8+j,2,2,'#a2ae78');}
  }else if(d.sigil==='star'){
   for(let j=0;j<2;j++){const xx=X+3+j*6;poly(g,[[xx,Y-11],[xx+4,Y-11],[xx+1,Y-3+j*2]],c.bright);}
  }else{dungeonGlyph(g,X+9,Y-5,'sun',c.edge,1);}
 }
 // An inlaid seal identifies the relic chamber before the plinth is lit.
 const center=cellCenter(d.treasure);g.save();g.translate(center.x,center.y);
 g.strokeStyle=c.edge;g.lineWidth=1;
 for(const radius of [13,16]){g.beginPath();g.ellipse(0,0,radius,radius*.7,0,0,Math.PI*2);g.stroke();}
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;px(g,Math.cos(a)*18,Math.sin(a)*13,2,2,c.bright);
 }
 g.restore();if(d.temple)templeInlay(g,d);d.art=cv;return cv;
}
function drawDungeonMarker(g,m,d){
 const c=d.colors,progress=progressFor(d);
 if(d.temple&&templeFixture(g,m))return;
 if(d.grotto&&m.kind==='relic'){
  disk(g,0,1,9,4,c.joint);for(let i=0;i<5;i++)disk(g,-6+i*3,Math.abs(i-2)-2,3,2,c.edge);
  if(!progress.claimed){disk(g,0,-4,4,3,'#e8ddc1');px(g,-1,-6,2,2,'#fff8e0');}return;
 }
 if(d.combat&&m.kind==='relic'){
  px(g,-8,-5,16,7,c.wall);px(g,-9,-8,18,4,c.edge);
  if(!progress.claimed)dungeonGlyph(g,0,-10,d.sigil,c.bright,2);return;
 }
 if(m.kind==='gate'&&(d.grotto||d.combat))return;
 if(m.kind==='secretWall'||m.kind==='secretCache'){
  if(m.kind==='secretWall'||progress.secret)VaultArt.draw(g,m.kind,d.id,t,{open:m.kind==='secretWall'?progress.secret:progress.secretLoot,reducedMotion:motionPreference?.matches});return;
 }
 if(m.kind==='stone'&&!progress.stones[m.index]){VaultArt.draw(g,'puzzle',d.id,t,{reducedMotion:motionPreference?.matches});return;}
 if(m.kind==='relic'&&!d.grotto&&!progress.claimed&&!progress.guardian){VaultArt.draw(g,'guardian',d.id,t,{awake:gateOpen(d),reducedMotion:motionPreference?.matches});return;}
 if(m.kind==='exit'){
  for(let i=0;i<4;i++){px(g,-8+i,-8+i*4,16-i*2,3,c.joint);px(g,-8+i,-9+i*4,16-i*2,1,c.bright);}
  return;
 }
 if(m.kind==='gate'){
  px(g,-10,-9,3,18,c.edge);px(g,7,-9,3,18,c.edge);
  if(!gateOpen(d)){
   for(let x=-7;x<8;x+=4){px(g,x,-10,2,18,c.void);px(g,x,-10,1,15,c.edge);}
   px(g,-8,-5,16,2,c.wall);dungeonGlyph(g,0,-5,d.sigil,c.bright,1);
  }
  return;
 }
 const stone=m.kind==='stone',lit=stone?progress.stones[m.index]:gateOpen(d)&&!progress.claimed;
 disk(g,0,2,9,3,c.joint);px(g,-7,-2,14,4,c.wall);px(g,-6,-3,12,2,c.edge);
 if(stone){
  poly(g,[[-5,-3],[-4,-14],[0,-18],[4,-14],[5,-3]],lit?c.glow:c.wall);
  px(g,-3,-13,1,9,lit?c.bright:c.edge);dungeonGlyph(g,1,-10,d.sigil,lit?c.void:c.bright,1);
 }else if(!progress.claimed){
  const y=lit&&!motionPreference?.matches?Math.round(Math.sin(t*2)*2):0;
  poly(g,[[0,-17+y],[5,-11+y],[0,-5+y],[-5,-11+y]],'#dca65f');
  dungeonGlyph(g,0,-11+y,d.sigil,'#fff2ba',1);
 }
 if(lit){for(let i=0;i<3;i++){
  const f=motionPreference?.matches?i/3:(t*.35+i/3)%1;
  px(g,-7+i*5,-5-f*17,1,1,c.bright);
 }}
}
function renderDungeon(){
 const d=activeDungeon,offset=dungeonCamera(),p=state.dungeon;
 px(ctx,0,0,W,H,d.colors.void);ctx.save();ctx.translate(-offset.x,-offset.y);ctx.drawImage(dungeonTerrain(d),0,0);
 const enc=encounterFor(d);paintAttackTells(enc.foes);
 for(const o of [...d.markers,...enc.drops,...enc.foes,p].sort((a,b)=>a.y-b.y)){
  ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));
  if(o===p)drawExplorer(false);else if(o.monster||o.loot)drawCombatSprite(ctx,o);else drawDungeonMarker(ctx,o,d);
  ctx.restore();
 }
 drawAimGuide();drawArrows();ctx.restore();
 lightScene(ctx,W,H,.18,p.x-offset.x+face*6,p.y-offset.y-14-jumpHeight,65);
}
function dungeonAtlas(body){
 const heading=document.createElement('h3');heading.textContent='Dungeon entrances';body.append(heading);
 for(const m of dungeonLandmarks){
  const d=m.dungeon,progress=state.expeditions[d.id];
  menuButton(body,d.name+' · '+habitats[d.region].name+' · Lv. '+entryRequirement(d)+(progress?.claimed?' · Cleared':''),()=>{
   travel({x:m.x,y:m.y+12});choose('hand');say(state.journey.level<entryRequirement(d)?'Entrance locked · level '+entryRequirement(d)+' required.':'Approach the stone arch and press E or Use.');
  });
 }
}
