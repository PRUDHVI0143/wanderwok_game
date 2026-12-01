'use strict';
const MonsterArt=(()=>{
 const {px,poly,disk}=Art;
 const colors={
  brute:{outline:'#353b38',shade:'#535b4d',body:'#78806a',plate:'#a4a285',light:'#d6ca9e',accent:'#dc9b59',eye:'#ffdc86'},
  wisp:{outline:'#344056',shade:'#586184',body:'#8199b5',plate:'#a1c9c7',light:'#dfefe0',accent:'#8cdcd6',eye:'#f3f3ac'},
  crawler:{outline:'#3d373a',shade:'#68504c',body:'#996650',plate:'#bd8666',light:'#e2be8b',accent:'#dfab6c',eye:'#f7de82'}
 };
 const hurtColors={outline:'#4e4950',shade:'#9e7e77',body:'#d09c86',plate:'#f3c2a0',light:'#fff0cd',accent:'#ffe990',eye:'#fff8d8'};

 function path(g,points,color){
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[xx,yy]=points[i],length=Math.max(1,Math.abs(xx-x),Math.abs(yy-y));
   for(let k=0;k<=length;k++)px(g,x+(xx-x)*k/length,y+(yy-y)*k/length,1,1,color);
  }
 }

 function sparks(g,x,y,t,c){
  for(let i=0;i<3;i++){
   const phase=(t*.9+i/3)%1;
   px(g,x+(i-1)*4+Math.round(phase*2),y-Math.round(phase*7),1,1,i===1?c.light:c.accent);
  }
 }

 function brute(g,t,a,c){
  const step=a.moving?Math.round(Math.sin(t*7)*2):0;
  const wind=a.attacking?Math.round(Math.cos(t*8)*2):0;
  const punch=a.attacking?5+wind:0;
  disk(g,1,1,13,3,'#15212477');
  for(const [x,off] of [[-7,step],[3,-step]]){
   px(g,x,-8+off,6,8,c.outline);px(g,x+1,-7+off,4,4,c.shade);
   px(g,x,-3+off,7,4,c.outline);px(g,x+2,-2+off,5,2,c.body);
  }
  const bob=a.moving?Math.round(Math.abs(Math.sin(t*7))):0;
  g.save();g.translate(0,bob);
  // A split slate cuirass and thick knuckles make the brute easy to read edge-on.
  poly(g,[[-8,-8],[-12,-13],[-10,-19],[-5,-23],[2,-23],[7,-20],[9,-12],[6,-7]],c.outline);
  poly(g,[[-8,-10],[-10,-15],[-6,-20],[-1,-21],[5,-18],[6,-11],[3,-8]],c.body);
  poly(g,[[-7,-11],[-6,-16],[-2,-17],[1,-15],[1,-10],[-3,-8]],c.plate);
  path(g,[[-6,-15],[-3,-16],[0,-14]],c.light);px(g,-7,-8,12,2,c.shade);px(g,0,-8,3,2,c.accent);
  poly(g,[[-8,-22],[-12,-21],[-15,-16],[-15,-11],[-12,-9],[-8,-11],[-7,-17]],c.outline);
  poly(g,[[-9,-20],[-12,-18],[-14,-14],[-10,-13],[-8,-15]],c.plate);px(g,-13,-12,4,2,c.shade);
  poly(g,[[-4,-21],[-4,-27],[-1,-30],[6,-29],[10,-26],[10,-22],[12,-20],[10,-17],[4,-16],[0,-17]],c.outline);
  poly(g,[[-2,-24],[-1,-28],[5,-27],[8,-25],[8,-22],[10,-20],[7,-18],[3,-18],[0,-21]],c.body);
  poly(g,[[-3,-25],[-4,-29],[-2,-32],[0,-27]],c.light);
  poly(g,[[5,-27],[6,-32],[8,-31],[8,-27]],c.plate);
  px(g,4,-23,5,2,c.shade);px(g,6,-23,2,1,c.eye);
  px(g,8,-20,3,1,c.outline);px(g,8,-20,1,2,c.light);
  g.save();g.translate(punch,a.attacking?-3:0);
  poly(g,[[4,-19],[8,-20],[12,-17],[13,-13],[15,-11],[14,-6],[10,-5],[6,-8],[6,-13]],c.outline);
  poly(g,[[5,-18],[8,-19],[11,-17],[11,-14],[8,-13],[6,-15]],c.plate);
  px(g,7,-18,3,1,c.light);poly(g,[[8,-12],[12,-13],[14,-10],[12,-7],[9,-8]],c.body);
  px(g,10,-10,3,1,c.light);
  if(a.attacking){px(g,14,-10,2,1,c.accent);sparks(g,17,-7,t,c);}
  g.restore();
  if(a.elite){
   poly(g,[[-11,-19],[-12,-28],[-10,-27],[-5,-21]],c.accent);
   px(g,0,-26,3,2,c.accent);px(g,1,-27,1,4,c.light);
  }
  g.restore();
 }

 function wisp(g,t,a,c){
  const bob=Math.round(Math.sin(t*(a.moving?4:2))*2),wave=Math.round(Math.sin(t*3)*2);
  disk(g,0,0,7,2,'#242c3b67');
  g.save();g.translate(a.attacking?2:0,-6+bob);
  for(let i=0;i<3;i++){
   const x=-6+i*4,v=Math.round(Math.sin(t*3+i)*2);
   poly(g,[[x-2,-7],[x+2,-7],[x+2,-3],[x+v,3-i],[x-2+v,4-i],[x-1,-2]],i===1?c.body:c.shade);
   px(g,x+v,-1,1,2,c.plate);
  }
  // The bell is mostly empty, with a floating star for a face.
  poly(g,[[-11,-8],[-9,-13],[-7,-14],[-6,-20],[-2,-24],[3,-24],[7,-21],[8,-16],[11,-13],[12,-9],[9,-8],[6,-9],[3,-7],[0,-9],[-3,-7],[-7,-9]],c.outline);
  poly(g,[[-9,-10],[-7,-15],[-4,-17],[-4,-21],[-1,-23],[3,-22],[5,-19],[5,-16],[8,-15],[10,-11],[6,-12],[3,-10],[-1,-11],[-4,-9],[-6,-11]],c.body);
  poly(g,[[-5,-16],[-3,-21],[-1,-22],[1,-20],[0,-15],[-3,-13]],c.plate);
  poly(g,[[0,-15],[3,-17],[7,-15],[8,-12],[5,-10],[1,-11],[-1,-13]],c.shade);
  px(g,2,-14,5,1,c.eye);px(g,4,-16,1,4,c.eye);px(g,4,-14,1,1,c.light);
  path(g,[[-6,-13],[-8,-11],[-9,-10]],c.light);
  px(g,-4,-8,2,1,c.accent);px(g,6,-9,2,1,c.accent);
  if(a.attacking){
   const x=13+wave;
   disk(g,x,-14,4,2,c.accent);px(g,x-1,-18,2,8,c.light);px(g,x-5,-14,10,1,c.light);
  }else{
   px(g,-11,-13+wave,1,1,c.accent);px(g,9,-19-wave,1,2,c.light);
  }
  if(a.elite){
   for(const [x,y] of [[-5,-24],[0,-28],[5,-25]]){
    poly(g,[[x-1,y],[x,y-3],[x+2,y],[x,y+2]],c.accent);
   }
  }
  g.restore();
 }

 function crawler(g,t,a,c){
  const step=a.moving?Math.round(Math.sin(t*7)*2):0;
  const head=a.attacking?3+Math.round(Math.sin(t*8)):0;
  disk(g,0,0,15,3,'#231c2470');
  for(const [x,s] of [[-10,step],[-4,-step],[3,step],[8,-step]]){
   path(g,[[x,-7],[x-4,-4],[x-6+s,0],[x-7+s,0]],c.outline);
   px(g,x-4,-5,2,2,c.plate);path(g,[[x+1,-6],[x+3,-4],[x+4-s,-1]],c.shade);
  }
  poly(g,[[-9,-6],[-15,-6],[-18,-10],[-18,-13],[-15,-12],[-14,-9],[-8,-10]],c.shade);
  for(const [i,[x,y,rx,ry]] of [[-8,-8,6,5],[-1,-10,7,6],[5,-11,6,6]].entries()){
   disk(g,x,y,rx,ry,c.outline);disk(g,x-1,y-1,rx-1,ry-1,c.body);
   poly(g,[[x-rx+1,y-1],[x-rx+3,y-ry+1],[x+1,y-ry+1],[x+3,y-2],[x,y-3],[x-2,y]],c.plate);
   px(g,x-2,y-ry+1,3,1,c.light);
   if(a.elite||i===2){
    const tip=a.elite?6:3;
    poly(g,[[x-2,y-ry+1],[x-2,y-ry-tip],[x+2,y-ry+1]],a.elite?c.accent:c.shade);
   }
  }
  g.save();g.translate(head,a.attacking?-1:0);
  poly(g,[[6,-13],[9,-16],[13,-15],[15,-12],[15,-8],[12,-5],[7,-6],[5,-9]],c.outline);
  poly(g,[[7,-12],[10,-15],[13,-13],[13,-10],[10,-8],[7,-9]],c.body);
  px(g,11,-12,4,2,c.shade);px(g,12,-12,2,1,c.eye);
  path(g,[[9,-15],[11,-19],[15,-20]],c.plate);px(g,15,-20,2,1,c.light);
  const gap=a.attacking?2:0;
  poly(g,[[12,-8],[16,-10-gap],[18,-11-gap],[17,-8-gap],[14,-6]],c.light);
  poly(g,[[11,-6],[14,-6],[17,-7+gap],[16,-5+gap],[12,-4]],c.plate);
  g.restore();
 }

 const sprites={brute,wisp,crawler};
 function draw(g,kind,time=0,options={}){
  const painter=sprites[kind];if(!painter)return;
  const t=options.reducedMotion?0:time,c=options.hurt?hurtColors:colors[kind];
  g.save();g.scale(options.face<0?-1:1,1);
  painter(g,t,options,c);g.restore();
 }
 return {draw};
})();
