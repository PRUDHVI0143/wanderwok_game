'use strict';

const BattleArt=(()=>{
 const {px,disk}=Art;
 const colors={
  brute:{wash:'#c979422c',rim:'#bb8059',charge:'#ffda94'},
  wisp:{wash:'#82b8dd27',rim:'#82b1cf',charge:'#dbffff'},
  crawler:{wash:'#cb6e5e29',rim:'#bc8272',charge:'#ffe3ac'}
 };
 const outlines=new Map();
 function circle(radius){
  if(outlines.has(radius))return outlines.get(radius);
  const points=[],count=Math.ceil(2*Math.PI*radius*2);
  let lastX,lastY;
  for(let i=0;i<count;i++){
   const angle=i/count*Math.PI*2;
   const x=Math.round(radius*Math.sin(angle)),y=-Math.round(radius*Math.cos(angle));
   if(x!==lastX||y!==lastY)points.push([x,y,i/count]);
   lastX=x;lastY=y;
  }
  outlines.set(radius,points);
  return points;
 }

 // The outermost pixel marks the attack's world-space reach. The bright rim
 // fills clockwise from twelve o'clock as the hit approaches.
 function tell(g,kind,fraction,radius,reduced=false){
  if(!Number.isFinite(radius)||radius<1)return;
  const r=Math.round(radius),f=Math.max(0,Math.min(1,fraction)),c=colors[kind]||colors.brute;
  const charge=reduced?Math.floor(f*4)/4:f;
  g.save();
  disk(g,0,0,r,r,c.wash);
  for(const [x,y] of circle(Math.max(1,r-1)))px(g,x,y,1,1,'#493e3eaa');
  for(const [x,y,part] of circle(r))px(g,x,y,1,1,part<=charge?c.charge:c.rim);

  // Each creature leaves a different silhouette even in monochrome.
  const inset=Math.max(2,r-3),sign=f>=.77?c.charge:c.rim;
  for(let i=0;i<4;i++){
   g.save();g.rotate(i*Math.PI/2);
   if(kind==='wisp'){
    px(g,0,-inset-1,1,4,sign);px(g,-1,-inset,3,1,sign);
   }else if(kind==='crawler'){
    px(g,-2,-inset,1,2,sign);px(g,2,-inset,1,2,sign);
    px(g,-1,-inset+2,1,1,sign);px(g,1,-inset+2,1,1,sign);px(g,0,-inset+3,1,1,sign);
   }else{
    px(g,-2,-inset,5,2,sign);px(g,-1,-inset+2,3,1,sign);px(g,0,-inset+3,1,1,sign);
   }
   g.restore();
  }
  g.restore();
 }

 // face can also be a movement vector for vertical or diagonal dodges.
 function evade(g,face,fraction,reduced=false){
  const f=Math.max(0,Math.min(1,fraction));
  if(f>=1)return;
  const dx=typeof face==='object'?face.x:face,dy=typeof face==='object'?face.y:0;
  g.save();g.rotate(Math.atan2(dy||0,dx||0));
  if(reduced){
   px(g,-8,-1,3,1,'#dbcfa5');px(g,-6,1,2,1,'#8faca1');
  }else{
   const drift=Math.round(6*f),tail=Math.max(2,Math.round(8*(1-f)));
   g.globalAlpha*=1-f*f;
   px(g,-8-tail-drift,-4,tail,1,'#e4debc');
   px(g,-13-tail-drift,-2,tail+2,1,'#a9c1ad');
   px(g,-9-drift,0,5,1,'#d6c9a4');
   px(g,-13-drift,2,2,1,'#a4ae93');px(g,-17-drift,0,1,1,'#d5d6b3');
  }
  g.restore();
 }

 function tracked(g,time=0,reduced=false){
  const y=reduced?0:Math.round(Math.sin(time*2)*.75);
  g.save();g.translate(0,y);
  px(g,-2,-7,5,1,'#463b2b');px(g,-3,-6,7,3,'#463b2b');
  px(g,-2,-3,5,1,'#463b2b');px(g,-1,-2,3,1,'#463b2b');px(g,0,-1,1,1,'#463b2b');
  px(g,-2,-6,5,2,'#f4c76c');px(g,-1,-4,3,1,'#e8ab48');px(g,0,-3,1,1,'#e8ab48');
  px(g,-1,-6,2,1,'#fff0b5');g.restore();
 }
 return {tell,evade,tracked};
})();
