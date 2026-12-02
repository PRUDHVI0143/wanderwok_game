'use strict';
const doorway={type:'door',x:0,y:45};
const roomSizes={bed:[9,10],chest:[10,5],bench:[14,6],lantern:[4,3],display:[8,4]};
let currentCabin=null;
function furnished(house){
 if(currentCabin===house&&state.room?.wing){const rooms=house.wingFurniture??={};return rooms[state.room.wing]??=[];}
 if(!house.furniture)house.furniture=[
  {type:'bed',x:-52,y:-14},{type:'bench',x:47,y:-19},
  {type:'chest',x:53,y:15,contents:{}}
 ];
 return house.furniture;
}
function syncCabin(){
 currentCabin=state.room?state.builds.find(b=>b.id===state.room.houseId&&b.type==='house'):null;
 if(!currentCabin)state.room=null;
 if(currentCabin)furnished(currentCabin);
 document.querySelector('main').classList.toggle('inside',!!currentCabin);
 if(currentCabin){$('region').textContent=state.room.wing?(state.room.wing==='west'?'West room':'East room'):'Timber cabin';}refreshRoute();
 uiAt=-1;
}
function resetMotion(){
 resetTouchControls();cancelDodge();glide=0;footprints.length=0;stepDistance=0;keys.clear();point=null;vX=vY=0;jumpHeight=jumpSpeed=0;landing=null;near=null;blueprint=null;shots.length=0;
}
function enterCabin(house,fromAtlas=false){
 beginPassage(house,fromAtlas);resetMotion();state.room={houseId:house.id,x:0,y:32};back=true;vertical=-1;
 syncCabin();save();say('Inside the timber cabin. Approach furniture and press E or Use.');
}
function leaveCabin(){
 beginPassage(currentCabin);resetMotion();state.room=null;syncCabin();cam={...state.p};miniAt=-10;save();say('Back outside.');
}
function sleepToMorning(){
 state.time=(Math.floor(state.time/DAY_SECONDS)+1)*DAY_SECONDS;save();ping(520);
 refreshSkyHud();say('You wake at dawn on day '+dayClock(state.time).day+'.');
}
function toggleTorch(){
 if(!state.tools.torch)return;
 state.torchLit=!state.torchLit;save();hud();say(state.torchLit?'Torch lit.':'Torch extinguished.');
}
function roomTarget(){
 let best=null,d=22;
 for(const f of [...furnished(currentCabin),...wingDoors(),...(state.room.wing?[]:[doorway])]){const n=distance(f,state.room);if(n<d){d=n;best=f;}}
 return best;
}
function roomAction(){
 if(blueprint){placeStructure();return;}
 const o=roomTarget();
 if(o?.type==='wingDoor'){changeWing(o);return;}
 if(o?.type==='display'){displayMenu(o);return;}
 if(o?.type==='door'){leaveCabin();return;}
 if(o?.type==='bed'){sleepToMorning();return;}
 if(o?.type==='chest'){openChest(o);return;}
 if(o?.type==='bench'){recipeMenu();return;}
 if(o?.type==='lantern'){o.unlit=!o.unlit;save();return;}
 if(selection==='torch'){toggleTorch();return;}
 if(selection==='build'){buildMenu();return;}
 say('Approach the bed, chest, workbench, or doorway.');
}
function roomPlacement(x,y,r){
 if((Math.abs(x)>53-r.rx&&Math.abs(y)<r.ry+10))return false;
 if(Math.abs(x)+r.rx>73||y-r.ry< -35||y+r.ry>42)return false;
 if(Math.abs(x)<r.rx+14&&y+r.ry>24)return false;
 return furnished(currentCabin).every(f=>{const [rx,ry]=roomSizes[f.type];return Math.abs(x-f.x)>rx+r.rx+2||Math.abs(y-f.y)>ry+r.ry+2;});
}
function roomCanStand(x,y){
 if(Math.abs(x)>73||y< -35||y>43)return false;
 return furnished(currentCabin).every(f=>{const [rx,ry]=roomSizes[f.type];return Math.abs(x-f.x)>rx+1||Math.abs(y-f.y)>ry+1;});
}
function roomFrame(){
 const scale=Math.min(W/181,H/154,2.6);
 return {scale,x:Math.round(W/2),y:Math.round(H*.50+7*scale)};
}
function nightShade(clock=state.time){
 const hour=dayClock(clock).hour;
 if(hour>=6&&hour<17)return 0;
 if(hour>=17&&hour<20)return .60*mix((hour-17)/3);
 if(hour>=4&&hour<6)return .60*(1-mix((hour-4)/2));
 return .60;
}
function lightScene(g,width,height,shade,lightX,lightY,radius){
 if(selection!=='torch'||!state.torchLit){
  if(shade>.001){g.fillStyle='rgba(17,24,49,'+shade+')';g.fillRect(0,0,width,height);}
  return;
 }
 const pulse=radius*(1+.018*Math.sin(t*8)+.009*Math.sin(t*17));
 const light=g.createRadialGradient(lightX,lightY,0,lightX,lightY,pulse);
 light.addColorStop(0,'rgba(255,192,90,.20)');light.addColorStop(.28,'rgba(255,201,108,.08)');
 light.addColorStop(.50,'rgba(50,45,49,'+shade*.18+')');light.addColorStop(1,'rgba(17,24,49,'+shade+')');
 g.fillStyle=light;g.fillRect(0,0,width,height);
}
function roomShell(g){
 px(g,-85,-73,170,126,'#151f1e');px(g,-81,-69,162,118,'#49372f');
 // Timber wall, posts and the framed window.
 for(let j=0;j<5;j++){const y=-67+j*6;px(g,-78,y,156,5,j%2?'#8f6748':'#a4764f');px(g,-76,y,152,1,'#ba9062');}
 for(const x of [-77,-29,25,74]){px(g,x,-67,4,31,'#634c3a');px(g,x,-67,1,31,'#bf966a');}
 px(g,-18,-63,36,20,'#554536');px(g,-16,-61,32,16,'#d7b780');
 g.save();g.translate(-14,-59);g.beginPath();g.rect(0,0,28,12);g.clip();
 drawSkyStrip(g,28,12,state.time,skyAt(current,state.time),t);g.restore();
 px(g,-2,-60,2,14,'#806046');px(g,-15,-54,30,2,'#806046');px(g,-20,-46,40,3,'#d0a16a');
 // Offset floorboards and a woven rug.
 for(let j=0;j<14;j++){
  const y=-38+j*6;px(g,-78,y,156,6,'#77583e');px(g,-78,y+1,156,5,j%3===0?'#ab8054':'#b68b5d');
  for(let x=-78+(j%3)*12;x<78;x+=37){px(g,x,y+1,1,5,'#846246');if(x<66)px(g,x+4,y+3,6,1,'#a07850');}
 }
 px(g,-76,-39,152,3,'#5e4937');px(g,-28,-17,55,43,'#75503d');px(g,-27,-18,53,42,'#985746');
 px(g,-25,-16,49,38,'#d5ab77');px(g,-23,-14,45,34,'#667d6d');px(g,-20,-11,39,28,'#4c685d');
 poly(g,[[-11,3],[-1,-6],[10,3],[-1,12]],'#d0a66e');poly(g,[[-7,3],[-1,-2],[6,3],[-1,8]],'#ae7053');
 for(let x=-24;x<25;x+=4){px(g,x,24,2,2,'#d4ae7b');}
 for(const x of [-81,77]){px(g,x,-40,5,86,'#70563e');px(g,x,-40,2,86,'#ad8255');}
 px(g,-80,45,67,5,'#705541');px(g,13,45,67,5,'#705541');px(g,-13,43,26,5,'#d2ac7c');px(g,-12,49,24,2,'#a17d58');
}
function renderCabin(){
 const f=roomFrame(),p=state.room;
 ctx.fillStyle='#202d28';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.scale,f.scale);
 roomShell(ctx);drawWingDoors(ctx);
 for(const o of [...furnished(currentCabin),p].sort((a,b)=>a.y-b.y)){
  ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));
  if(o===p)drawExplorer(false);
  else if(o.type==='bench'){
   px(ctx,-13,-9,26,8,'#705139');px(ctx,-12,-12,24,5,'#d2a36b');px(ctx,-11,-2,3,5,'#674d36');px(ctx,8,-2,3,5,'#674d36');
   px(ctx,-7,-15,9,3,'#899387');px(ctx,4,-14,5,2,'#d8c28b');
  }else if(!renderNewBuild(ctx,o))Art.structure(ctx,o,t);
  ctx.restore();
 }
 ghost();ctx.restore();
 lightScene(ctx,W,H,.24+nightShade()*.46,f.x+(p.x+6*face)*f.scale,f.y+(p.y-17)*f.scale,54*f.scale);prismLight(ctx,f);
}
