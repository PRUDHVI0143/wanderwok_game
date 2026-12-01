'use strict';
const motionPreference=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
let passage=null;
function doorwayScreenPoint(house){
 if(activeDungeon){const entry=cellCenter(activeDungeon.entry),offset=dungeonCamera();return {x:entry.x-offset.x,y:entry.y-offset.y};}
 if(currentCabin){const f=roomFrame();return {x:f.x,y:f.y+doorway.y*f.scale};}
 return {x:house.x-Math.round(cam.x-W/2),y:house.y-6-Math.round(cam.y-H/2)};
}
function beginPassage(house,fromAtlas=false){
 if(motionPreference?.matches)return;
 const previous=document.createElement('canvas');previous.width=W;previous.height=H;
 previous.getContext('2d').drawImage(world,0,0);
 const focus=fromAtlas?{x:W/2,y:H/2}:doorwayScreenPoint(house);
 passage={previous,house,start:t,x:sizeClamp(focus.x/W,0,1),y:sizeClamp(focus.y/H,0,1)};
 document.querySelector('main').classList.add('in-passage');
}
function clearPassage(){
 passage=null;document.querySelector('main').classList.remove('in-passage');
}
function drawPassage(){
 if(!passage)return;
 const progress=sizeClamp((t-passage.start)/.72,0,1);
 const closing=progress<.5;
 const open=closing?1-progress*2:(progress-.5)*2;
 const f=closing?{x:passage.x*W,y:passage.y*H}:doorwayScreenPoint(passage.house);
 const radius=Math.hypot(Math.max(f.x,W-f.x),Math.max(f.y,H-f.y))*mix(open);
 ctx.save();
 if(closing)ctx.drawImage(passage.previous,0,0,W,H);
 ctx.fillStyle='#192423';ctx.beginPath();ctx.rect(0,0,W,H);
 ctx.moveTo(f.x+radius,f.y);ctx.arc(f.x,f.y,radius,0,Math.PI*2);
 ctx.fill('evenodd');ctx.restore();
}
const footprints=[];
let stepDistance=0;
function groundEffect(x,y,kind){
 if(motionPreference?.matches)return;
 if(footprints.length>=24)footprints.shift();
 footprints.push({x,y,kind,start:t});
}
function footsteps(p,travelled){
 if(currentCabin||activeDungeon||jumpHeight>0)return;
 stepDistance+=travelled;
 if(stepDistance<12)return;stepDistance%=12;
 groundEffect(p.x,p.y,current===5?'water':'dust');
}
function drawFootsteps(){
 for(const f of footprints){
  const age=t-f.start;if(age>.58)continue;
  ctx.save();ctx.globalAlpha=(1-age/.58)*.62;
  if(f.kind==='water'){
   ctx.strokeStyle='#d5f3df';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(f.x,f.y,3+age*16,1+age*6,0,0,Math.PI*2);ctx.stroke();
  }else{
   for(let i=0;i<(f.kind==='land'?7:3);i++){
    const a=(i+1)*2.4;px(ctx,f.x+Math.cos(a)*(2+age*10),f.y+Math.sin(a)*2-age*6,2,1,'#ded19c');
   }
  }
  ctx.restore();
 }
}
function fireGlow(g,x,y,r,alpha){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,'rgba(255,170,69,'+alpha+')');grad.addColorStop(.4,'rgba(253,141,50,'+alpha*.55+')');grad.addColorStop(1,'rgba(245,125,47,0)');
 g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
}
function fireSprite(g,fire,time,boost=0){
 const phase=motionPreference?.matches?2:time;
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;disk(g,Math.round(Math.cos(a)*8),Math.round(Math.sin(a)*3),2,1,i%3?'#8d9180':'#b6ab8c');}
 poly(g,[[-7,-1],[6,-5],[8,-3],[-5,1]],'#684a38');poly(g,[[-5,-5],[7,-2],[5,1],[-7,-3]],'#82583d');
 if(fire.unlit)return;
 for(let i=0;i<3;i++){
  const x=i*3-3,wave=Math.sin(phase*5+i*2);
  const top=-Math.round(7+boost*5+(i===1?5:0)+wave*2);
  poly(g,[[x-3,0],[x-4,-4],[x-1,-8],[x+Math.round(wave*2),top],[x+3,-6],[x+4,-2],[x+2,0]],i===1?'#ffac4d':'#e77943');
 }
 poly(g,[[-3,-1],[-3,-5],[0,-10],[1,-6],[3,-7],[3,-2],[1,0]],'#ffe891');
 for(let i=0;i<4;i++){
  const a=(phase*(.29+i*.045)+i*.23)%1;
  px(g,Math.sin(a*6+i)*4+a*4,-7-a*(17+boost*7),1,1,a<.7?'#f6b65d':'#d58a50');
 }
 for(let i=0;i<3;i++){
  const a=(phase*.24+i/3)%1;g.save();g.globalAlpha=(1-a)*.28;
  disk(g,Math.round(2+6*a+2*Math.sin(a*5+i)),Math.round(-15-a*21),2+Math.floor(a*4),1+Math.floor(a*3),'#c5bbaa');g.restore();
 }
}
function fireStrength(fire){return (fire.stokedUntil||0)>state.time?1:0;}
function worldFirelight(l,u){
 for(const fire of nearbyBuilds(cam.x,cam.y,Math.max(W,H)/2+60)){
  if(fire.type!=='fire'||fire.unlit)continue;
  const pulse=motionPreference?.matches?0:1.5*Math.sin(t*5+fire.x);
  fireGlow(ctx,fire.x-l,fire.y-u-4,31+fireStrength(fire)*15+pulse,.15+nightShade()*.45);
 }
}
