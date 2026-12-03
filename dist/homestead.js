'use strict';
const cabinParts=[['west','West room',8,3],['east','East room',8,3],['porch','Front porch',5,1],['roof','Slate roof',2,6],['window','Leadlight window',2,2]];
function carpentry(house){
 const body=menu('Cabin carpentry','Choose a piece to fit to this cabin. Added rooms have their own floor space for furniture.');
 const parts=house.parts??={};
 for(const [id,name,wood,stone] of cabinParts){
  const b=bagElement('button','',name+(parts[id]?' · fitted':' · '+wood+' wood, '+stone+' stone'));b.disabled=!!parts[id];body.append(b);
  b.onclick=()=>{
   if(parts[id])return;if(!affordable({wood,stone})){$('panelStatus').textContent='Bring '+wood+' wood and '+stone+' stone.';return;}
   if(['west','east'].includes(id)){
    const x=house.x+(id==='west'?-30:30),y=house.y;
    const blocked=nearbyBuilds(x,y,45).some(o=>o!==house&&Math.abs(o.x-x)<19+(blueprints.find(b=>b.id===o.type)?.rx||8)&&Math.abs(o.y-y)<15);
    if(blocked||(house.island?land(x,y):surface(x,y)).id===5||insideEntrance(x,y,13,6)||trailReserved(x,y,13,6)){$('panelStatus').textContent='That side needs clear, dry ground.';return;}
   }
   pay({wood,stone});parts[id]=true;hud();save();carpentry(house);
  };
 }
}
function wingDoors(){
 const side=state.room?.wing;if(side)return [{type:'wingDoor',wing:null,x:side==='west'?68:-68,y:0}];
 return ['west','east'].filter(k=>currentCabin.parts?.[k]).map(k=>({type:'wingDoor',wing:k,x:k==='west'?-68:68,y:0}));
}
function changeWing(o){
 const old=state.room.wing;resetMotion();state.room.wing=o.wing;state.room.x=o.wing==='west'?54:o.wing==='east'?-54:old==='west'?-51:51;
 state.room.y=0;uiAt=-1;save();$('region').textContent=o.wing?(o.wing==='west'?'West room':'East room'):'Timber cabin';say('Walk up to the side doorway to return.');
}
function drawWingDoors(g){
 for(const door of wingDoors()){
  const side=door.x<0?-1:1;const x=side*76;
  px(g,x-4,-16,8,28,'#473e32');px(g,x-3,-12,6,20,'#28372d');px(g,x-4,10,8,3,'#d7ae73');px(g,x-4,-17,8,2,'#d7ae73');
 }
 if(state.room.wing){px(g,-15,42,30,7,'#856744');px(g,-22,-32,44,11,state.room.wing==='west'?'#566c65':'#95684a');}
 if(currentCabin.parts?.window){for(const x of [-12,11])px(g,x,-59,2,12,'#afdfc5');}
}
function drawCabinExterior(house){
 const p=house.parts||{};
 for(const [id,face] of [['west',-1],['east',1]])if(p[id]){ctx.save();ctx.scale(-face,1);TrailArt.draw(ctx,'room',t);ctx.restore();}
 Art.structure(ctx,house,t);
 for(const id of ['porch','roof','window'])if(p[id])TrailArt.draw(ctx,id,t);
}
function occupiesWing(house,x,y,rx=0,ry=0){
 if(house.type!=='house')return false;
 return ['west','east'].some((k,i)=>house.parts?.[k]&&Math.abs(x-house.x-(i?28:-28))<15+rx&&Math.abs(y-house.y)<7+ry);
}
function displayMenu(o){
 const body=menu('Relic shelf','Choose a recovered relic for this shelf.');
 for(const d of dungeonPlans.filter(d=>!d.grotto&&state.expeditions[d.id]?.claimed))
  menuButton(body,d.relic+(o.relic===d.id?' · on display':''),()=>{
   for(const house of state.builds.filter(b=>b.type==='house')){
    for(const room of [house.furniture||[],...Object.values(house.wingFurniture||{})]){
     for(const shelf of room)if(shelf!==o&&shelf.relic===d.id)shelf.relic=null;
    }
   }
   o.relic=d.id;trailNotice(d.relic+' placed on the shelf.');});
 if(!dungeonPlans.some(d=>!d.grotto&&state.expeditions[d.id]?.claimed))body.append(bagElement('p','','Return with a relic from a dungeon.'));
 if(o.relic)menuButton(body,'Clear shelf',()=>{o.relic=null;trailNotice('Shelf cleared.');});
}
function prismLight(g,f){
 if(nightShade()<.2)return;
 for(const o of furnished(currentCabin))if(o.type==='display'&&o.relic==='vault'){
  g.save();g.translate(f.x+o.x*f.scale,f.y+(o.y-6)*f.scale);g.scale(f.scale,f.scale);g.globalAlpha=.26;
  for(const [i,c] of ['#8ef5d6','#afa4f8','#e5adaf'].entries())poly(g,[[0,-7],[19+i*6,-21],[36+i*5,-24],[10,0]],c);
  g.restore();
 }
}
function renderNewBuild(g,o){
 if(o.type==='sign'){TrailArt.draw(g,'sign',t);return true;}
 if(o.type==='garden'){
  TrailArt.draw(g,'garden',t,{stage:gardenStage(o),crop:o.crop==='berries'?'berries':'flowers'});const a=gardenVisitor(o);
  if(a){g.save();g.translate(9,-3);Art.animal(g,a,t,false);g.restore();}return true;
 }
 if(o.type==='display'){TrailArt.draw(g,'display',t,{relic:o.relic||null});return true;}
 return false;
}
