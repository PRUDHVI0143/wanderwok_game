'use strict';
const MotionArt=(()=>{
 const {px,poly,disk,hash}=Art;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const round=Math.round;
 function line(g,x0,y0,x1,y1,color,width=1){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
  for(let j=0;j<=steps;j++)px(g,x0+(x1-x0)*j/steps,y0+(y1-y0)*j/steps,width,width,color);
 }
 function explorer(g,o){
  if(o.onBoat){boat(g,o);return;}
  const moving=!!o.moving,quiet=!!o.reduced,t=o.time||0;
  const pace=clamp((o.speed||0)/60,.32,o.running?1.65:1);
  const breath=!moving&&!quiet&&Math.sin(t*2)>0.78?-1:0;
  Art.explorer(g,o.face||1,!!o.back,quiet?0:o.stride||0,!!o.swimming,moving&&!quiet,o.vertical??1,o.jumpHeight||0,false,{pace,breath});
 }
 function uprightHull(g,heading,t){
  const bow=heading>0?13:-17,stern=heading>0?-16:10,join=heading>0?4:-7;
  disk(g,1,0,10,15,'#477e88');
  poly(g,[[0,bow],[-6,join],[-8,-2],[-5,stern],[4,stern],[8,-2],[6,join]],'#594b3e');
  poly(g,[[0,bow-heading*3],[-4,join],[-5,-2],[-3,stern+heading*2],[3,stern+heading*2],[5,-2],[4,join]],'#c49662');
  px(g,-4,-7,9,2,'#805b43');px(g,-4,3,9,2,'#805b43');
  px(g,3,-32,2,27,'#785d45');poly(g,[[5,-30],[11,-24],[15,-13],[6,-12]],'#e6d4a9');
  poly(g,[[5,-26],[9,-22],[11,-19],[6,-21]],'#b86b56');
  const flag=Math.sin(t*3)>.1?1:0;
  poly(g,[[4,-33],[15,-33+flag],[12,-30+flag],[5,-30]],'#bf715c');
 }
 function boat(g,o){
  const face=o.face<0?-1:1,dir=Math.sign(o.vertical||0),moving=!!o.moving;
  const t=o.reduced?0:o.time||0;
  const speed=clamp((o.speed||0)/72,0,1.6);
  const phase=moving&&!o.reduced?(o.stride||0)*.40:0;
  const pull=moving&&!o.reduced?Math.sin(phase):0;
  const grip=round(2+pull*3),lean=round(pull*2),bob=o.reduced?0:round(Math.sin(timeWave(t,moving))*.75);
  g.save();g.scale(face,1);
  if(moving&&!o.reduced){
   for(let i=0;i<4;i++){
    const trail=(i+(phase/3.7)%1)*5+8,spread=3+Math.round(trail*.21);
    const color=i%2?'#a7d4cb':'#d4e7d3';
    if(dir){
     line(g,-spread,-dir*trail,-spread-1,-dir*(trail+2),color);
     line(g,spread,-dir*(trail+1),spread+1,-dir*(trail+3),color);
    }else{
     line(g,-trail-9,-spread+2,-trail-12,-spread+1,color);
     line(g,-trail-9,spread-2,-trail-13,spread-1,color);
    }
   }
  }
  if(dir){g.save();g.translate(0,bob);uprightHull(g,dir,t);g.restore();}
  else TrailArt.draw(g,'boat',t,{sailing:moving&&!o.reduced,face:1});
  const seatX=dir?-1:-4,seatY=(dir?-1:-4)+bob;
  g.save();g.translate(seatX,seatY);
  Art.explorer(g,1,dir<0,0,false,false,dir,0,true,{aboard:true,rowLean:lean,grip,pace:0});g.restore();
  if(dir){px(g,-4,5+bob,8,2,'#98764d');}
  else{px(g,-12,-3+bob,23,2,'#9d734a');px(g,-8,-3+bob,14,1,'#dbb47a');}
  const handX=seatX+grip+lean,handY=seatY-5;
  const bladeX=dir?13+round(pull*4):handX+round(7-pull*8);
  const bladeY=dir?round(4+pull*5):round(3+2*Math.cos(phase));
  line(g,handX-2,handY-3,bladeX,bladeY,'#70543d',2);
  line(g,handX-2,handY-3,bladeX,bladeY,'#cda370');
  poly(g,[[bladeX-1,bladeY-1],[bladeX+1,bladeY-1],[bladeX+4,bladeY+2],[bladeX+3,bladeY+4],[bladeX,bladeY+3]],'#825f43');
  px(g,bladeX+1,bladeY+1,2,2,'#c29a65');
  if(moving&&!o.reduced&&Math.cos(phase)>.45&&speed>.15){
   px(g,bladeX-3,bladeY+3,4,1,'#d1ebdd');px(g,bladeX+4,bladeY+2,2,1,'#d1ebdd');
  }
  g.restore();
 }
 function timeWave(t,moving){return t*(moving?3:1.4);}
 function gradient(g,w,h,top,mid,base){
  const fill=g.createLinearGradient(0,0,0,h);
  fill.addColorStop(0,top);fill.addColorStop(.55,mid);fill.addColorStop(1,base);g.fillStyle=fill;g.fillRect(0,0,w,h);
 }
 function cloud(g,x,y,r,shade,light){
  disk(g,x,y,r,Math.max(2,round(r*.21)),shade);
  disk(g,x-r*.26,y-r*.14,Math.max(2,round(r*.43)),Math.max(2,round(r*.21)),light);
  disk(g,x+r*.21,y-r*.12,Math.max(2,round(r*.35)),Math.max(2,round(r*.17)),light);
  px(g,x-r*.63,y-1,r*1.16,2,light);
 }
 function mountain(g,w,h,offset,color,base,peaks){
  const points=[[0,h],[0,base]];
  for(let i=-1;i<=peaks+1;i++){
   const x=(i-offset)*w/peaks;
   points.push([round(x),round(base-6-hash(i+7,peaks)*h*.12)]);
   points.push([round(x+w/peaks*.53),round(base-hash(i+17,peaks)*h*.04)]);
  }
  points.push([w,h]);poly(g,points,color);
 }
 function airborne(g,w,h,p,t){
  gradient(g,w,h,'#6f97b8','#b2cbd1','#ecd6b7');
  disk(g,w*.77,h*.23,12,12,'#f6dfab');
  mountain(g,w,h,p*.52,'#97a9ae',h*(.70+.14*p),7);
  mountain(g,w,h,p*.33,'#839b94',h*(.94+.10*p),5);
  for(let i=0;i<7;i++){
   const dx=((hash(i,28)*w*1.2-p*27+w*1.3)%(w*1.2))-w*.1;
   cloud(g,dx,h*(.09+.58*hash(i,51))+p*11,10+i%4*3,'#cedbd0','#e5e7d7');
  }
  const x=round(w*(.23+.49*p)),y=round(h*(.81-.31*p)+Math.sin(t*1.7)*1.4);
  g.save();g.translate(x,y);
  for(const a of [-10,10])line(g,a,-21,a*.6,-5,'#755a45');
  disk(g,0,-37,19,19,'#865d4f');disk(g,0,-38,17,18,'#c77e60');
  disk(g,0,-38,11,18,'#e9b77e');disk(g,0,-38,4,18,'#c78368');
  px(g,-12,-50,4,2,'#ecd097');px(g,-16,-43,2,5,'#dbad82');
  px(g,-4,-20,8,2,'#786449');
  g.save();g.translate(0,-2);g.scale(.48,.48);Art.explorer(g,1,false,0,false,false,1,0,true,{aboard:true,grip:1});g.restore();
  poly(g,[[-8,-7],[8,-7],[7,2],[5,4],[-5,4],[-7,2]],'#76573e');
  px(g,-6,-5,12,6,'#b18b5f');px(g,-8,-7,16,2,'#d1ab78');px(g,-4,-4,1,5,'#94714e');
  g.restore();
  for(let i=0;i<4;i++)cloud(g,(i*.32-.05)*w-p*18,h*(.91+.04*hash(i,31))+p*9,23+i*3,'#c4d2c7','#dfe3d2');
 }
 function submerged(g,w,h,p,t){
  gradient(g,w,h,'#70b5b0','#3a8590','#274f68');
  for(let i=0;i<7;i++){
   const x=round(w*(i+.4)/7+Math.sin(t*.33+i)*3);
   poly(g,[[x,0],[x+7,0],[x-17,round(h*.8)],[x-25,round(h*.86)]],'#c6eac124');
  }
  mountain(g,w,h,p*.38,'#427e81',h*.94,8);
  for(let i=0;i<15;i++){
   const xx=round(w*hash(i,54)-p*9),yy=round(h*(.2+.53*hash(i,37))+Math.sin(t+i)*2);
   disk(g,xx,yy,3,1,'#8fbab0');poly(g,[[xx-2,yy],[xx-5,yy-2],[xx-5,yy+2]],'#7eaaa3');
  }
  const archX=round(w*.75),floor=round(h*.95);
  for(let i=0;i<3;i++){const x=archX+i*12;px(g,x,floor-19-i%2*2,5,19,'#557b79');px(g,x+1,floor-16,1,14,'#789589');}
  px(g,archX-2,floor-23,30,4,'#75958b');px(g,archX-3,floor-24,32,2,'#a1b39b');
  const x=round(w*(.24+.36*p)),y=round(h*(.3+.44*p)+Math.sin(t)*1.7);
  line(g,x+2,0,x,y-17,'#698984');px(g,x-2,y-17,5,5,'#5c665a');
  disk(g,x,y-3,13,12,'#526b62');disk(g,x,y-4,11,10,'#b99a63');px(g,x-12,y-4,25,12,'#bd9d67');
  px(g,x-14,y+7,29,3,'#726c51');px(g,x-12,y+7,24,1,'#deba78');disk(g,x,y-2,6,6,'#777352');
  disk(g,x,y-2,4,4,'#69a6a6');px(g,x-2,y-4,2,2,'#cfddd0');
  for(const dx of [-9,8])px(g,x+dx,y+2,2,2,'#e1c78a');
  for(let i=0;i<12;i++){
   const rise=((t*.7+hash(i,10)*7)%7)/7,xx=x+15+hash(i,73)*7+Math.sin(rise*6+i)*2,yy=y+4-rise*34;
   px(g,xx,yy,2,1,'#c3e2d3');px(g,xx-1,yy+1,1,2,'#91c4bf');
  }
  for(let i=0;i<10;i++){
   const dx=round(i*w/9+hash(i,71)*4),tip=h-4-Math.round(hash(i,52)*13);
   poly(g,[[dx-2,h],[dx,tip+5],[dx-3,tip],[dx,tip+1],[dx+2,tip+7],[dx+5,tip+2],[dx+3,h]],'#285f65');
  }
 }
 function crossing(g,w,h,p,t,back){
  gradient(g,w,h,'#98b8cf','#e8cfac','#ddb77d');
  disk(g,w*.71,h*.25,10,10,'#f1dfac');
  cloud(g,w*.3-p*7,h*.21,19,'#c1d1ca','#e2e3d3');
  const horizon=round(h*.50);mountain(g,w,h,p*.25,'#809b96',horizon+4,6);
  px(g,0,horizon,w,h-horizon,'#55949a');px(g,0,horizon,w,2,'#9fc5b7');
  for(let i=0;i<55;i++){
   const x=(hash(i,27)*w*1.2-t*(1+i%3)+w*3)%(w+12)-6,y=horizon+2+hash(i,46)*(h-horizon-3);
   px(g,x,y,2+i%8,1,i%3?'#6fa9a5':'#c7cfac');
  }
  const landingX=round(w*.85),landingY=horizon+6;
  disk(g,landingX,landingY,20,3,'#c5b478');
  for(let i=0;i<4;i++){const x=landingX-11+i*6;poly(g,[[x-4,landingY-1],[x,landingY-8-i%2*3],[x+5,landingY-1]],'#638270');}
  g.save();g.translate(round(w*(.2+.56*p)),round(h*(.74-.08*p)));
  boat(g,{face:back?-1:1,vertical:0,moving:true,time:t,stride:t*9,speed:65});g.restore();
 }
 function carriage(g,w,h,p,t,back){
  gradient(g,w,h,'#91b5b8','#dce0b8','#e9c797');
  mountain(g,w,h,p*.28,'#99a88f',h*.57,7);mountain(g,w,h,p*.6,'#7e987f',h*.70,5);
  const ground=round(h*.7),road=round(h*.83);px(g,0,ground,w,h-ground,'#94a276');px(g,0,road-4,w,10,'#cdb286');
  for(let i=0;i<18;i++){const x=(hash(i,64)*(w+16)-p*35+w+16)%(w+16)-8;px(g,x,road+2+i%3,6,1,'#b19a79');}
  for(let i=0;i<8;i++){
   const x=round(((i+.4)*w/7-p*12+w)%(w+8))-4,ht=10+round(hash(i,80)*8);
   const base=ground+round(hash(i,71)*4);px(g,x,base-6,2,6,'#735f46');
   poly(g,[[x-6,base-4],[x,base-ht],[x+7,base-4]],'#61836c');poly(g,[[x-3,base-9],[x,base-ht+1],[x+3,base-8]],'#93a77a');
  }
  g.save();g.translate(round(w*(.16+.63*p)),road);if(back)g.scale(-1,1);
  for(const x of [-10,5]){
   disk(g,x,0,4,4,'#574d3e');disk(g,x,0,2,2,'#b08a5e');px(g,x,0,1,1,'#dec088');
  }
  const bump=round(Math.sin(t*6)*.6);g.translate(0,bump);
  px(g,-15,-9,25,7,'#9e734f');px(g,-16,-10,27,2,'#d2ae76');
  disk(g,-5,-14,11,8,'#d7c097');px(g,-16,-14,23,5,'#d7c097');
  for(const x of [-11,-4,3])px(g,x,-18,1,7,'#9e8c70');
  line(g,8,-5,21,-8,'#926c4a');disk(g,23,-8,7,3,'#986c4e');
  px(g,27,-13,4,6,'#a17a54');px(g,29,-14,6,4,'#a17a54');px(g,28,-16,2,4,'#715846');
  for(const [x,side] of [[19,1],[24,-1],[28,1]])line(g,x,-7,x+side*round(Math.sin(t*6)*2),0,'#735942',2);
  g.restore();
 }
 function travel(g,w,h,kind,back,progress,time){
  if(!(w>0&&h>0))return;
  const amount=clamp(progress,0,1),eased=amount*amount*(3-2*amount),p=back?1-eased:eased;
  // Drawing in world-sized pixels keeps the character readable on portrait screens.
  const unit=Math.min(w/228,h/102),width=Math.ceil(w/unit),height=Math.ceil(h/unit);
  g.save();g.scale(unit,unit);
  if(kind==='sky'||kind==='balloon')airborne(g,width,height,p,time||0);
  else if(kind==='reef'||kind==='bell')submerged(g,width,height,p,time||0);
  else if(kind==='boat')crossing(g,width,height,p,time||0,back);
  else carriage(g,width,height,p,time||0,back);
  g.restore();
 }
 return {explorer,boat,travel};
})();
