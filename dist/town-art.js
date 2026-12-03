'use strict';

const TownArt=(()=>{
 const {px,poly,disk}=Art;
 const ink='#41433f',wood='#70533e',beam='#937251',stone='#929186',lightStone='#c2bdaa';
 const palettes={
  sky:{wall:'#dec69a',side:'#b29c79',roofs:[['#b97d50','#dfa36c','#8e5e46'],['#709397','#a1b6a5','#4b7176'],['#b9a063','#e0c484','#8a784f']],leaf:'#718752',flower:'#f2c785',flag:'#c86e51'},
  reef:{wall:'#d9d2b4',side:'#aaa99c',roofs:[['#678e8c','#a0bcb1','#496968'],['#a27578','#cf9994','#755e6c'],['#778a9a','#a9b8bc','#586777']],leaf:'#4e8a7b',flower:'#f0a49a',flag:'#cb817d'},
  court:{wall:'#e8cc98',side:'#bbad89',roofs:[['#9f6553','#d68b65','#744c46'],['#648a83','#8eb2a2','#466969'],['#997b67','#c2a28a','#736253']],leaf:'#67855c',flower:'#e4b780',flag:'#ae5a63'}
 };
 const cottages=new Map(),structures=new Map();

 // Cache the static pixel layers so a busy street only draws its animated details each frame.
 function stamp(g,cache,key,paint){
  let cv=cache.get(key);
  if(!cv){cv=document.createElement('canvas');cv.width=96;cv.height=94;
   const tile=cv.getContext('2d');tile.translate(48,85);paint(tile);cache.set(key,cv);
  }
  g.drawImage(cv,-48,-85);
 }
 function facade(g,x,y,w,h,p){
  px(g,x,y,w,h,ink);px(g,x+1,y+1,w-2,h-2,p.wall);
  px(g,x+w-6,y+1,5,h-2,p.side);px(g,x+1,y+1,w-2,3,'#604c4266');
  px(g,x+1,y+h-4,w-2,3,'#8e8978');
  for(let i=1;i<w-3;i+=7)px(g,x+i,y+h-3,4,1,'#c0b49a');
  px(g,x+1,y+4,2,h-8,wood);px(g,x+w-7,y+4,2,h-8,wood);
 }
 function windowPane(g,x,y,w=6,h=7){
  px(g,x,y,w,h,wood);px(g,x+1,y+1,w-2,h-2,'#57797b');
  px(g,x+1,y+1,w-2,2,'#a6c6b7');px(g,x+2,y+3,1,1,'#c9dbbf');
  px(g,x+Math.floor(w/2),y+1,1,h-2,beam);px(g,x-1,y+h,w+2,1,wood);
 }
 function frontDoor(g,x,y,h=12){
  px(g,x+1,y,6,2,wood);px(g,x,y+2,8,h-2,wood);px(g,x+1,y+3,6,h-4,'#9c7953');
  px(g,x+2,y+3,1,h-4,'#b39063');px(g,x+5,y+3,1,h-4,'#806144');
  px(g,x+5,y+h-5,1,1,'#f5c974');px(g,x-1,y+h,10,2,'#bab6a0');
 }
 function flowers(g,x,y,p){
  px(g,x,y,9,3,wood);px(g,x,y,9,1,beam);px(g,x+1,y-2,7,2,p.leaf);
  px(g,x+2,y-3,2,2,p.flower);px(g,x+6,y-3,1,1,'#e8d9b2');
 }
 function chimney(g,x,y){
  px(g,x,y+1,5,12,'#6d5d53');px(g,x+1,y+1,3,11,'#b38b79');
  px(g,x+1,y+3,2,1,'#deaf8a');px(g,x-1,y,7,2,'#74665b');
 }
 function pitched(g,left,right,eave,ridge,peak,colors){
  const [tile,sun,shade]=colors;
  poly(g,[[left,eave-1],[ridge-1,peak],[ridge+1,peak],[right,eave-1],[right,eave+2],[left,eave+2]],ink);
  poly(g,[[left+2,eave],[ridge,peak+1],[ridge+1,peak+1],[right-2,eave]],tile);
  poly(g,[[ridge+1,peak+2],[right-2,eave],[ridge+6,eave]],shade);
  const h=eave-peak;
  for(let by=peak+5,row=0;by<eave;by+=4,row++){
   const frac=(by-peak)/h,l=Math.ceil(ridge+(left-ridge)*frac)+1,r=Math.floor(ridge+(right-ridge)*frac)-1;
   for(let bx=l+(row%2)*2;bx+2<r;bx+=5){
    px(g,bx,by,3,1,bx<ridge+1?sun:tile);
    if(bx%2===0)px(g,bx+2,by+1,1,1,shade);
   }
  }
  px(g,left+2,eave,right-left-3,1,sun);px(g,left+4,eave+2,right-left-7,1,wood);
 }
 function hipRoof(g,left,right,eave,top,colors){
  const [tile,sun,shade]=colors;
  poly(g,[[left,eave],[left+7,top],[right-7,top-1],[right,eave],[right,eave+2],[left,eave+2]],ink);
  poly(g,[[left+2,eave],[left+8,top+1],[right-8,top],[right-2,eave]],tile);
  poly(g,[[right-9,top+1],[right-7,top],[right-2,eave],[right-11,eave]],shade);
  px(g,left+8,top+1,right-left-17,1,sun);
  for(let y=top+4,row=0;y<eave;y+=3,row++){
   const inset=Math.ceil(7*(eave-y)/(eave-top))+2;
   for(let x=left+inset+row%2*2;x<right-inset-2;x+=5)px(g,x,y,3,1,(x+y)%3?sun:shade);
  }
  px(g,left+1,eave,right-left-2,1,sun);
 }
 function drawHouse(g,p,v,kind){
  const roof=p.roofs[v%3];disk(g,1,0,19,4,'#293e3c54');
  switch(v){
   case 0: // The weaver's steep-gabled home and its little dye garden.
    facade(g,-14,-19,28,19,p);chimney(g,6,-36);
    pitched(g,-18,17,-19,-4,-40,roof);frontDoor(g,-3,-13);
    windowPane(g,-12,-14);windowPane(g,6,-13);flowers(g,5,-5,p);
    break;
   case 1: // Two-storey inn with a dormer, timber braces and a hanging bed sign.
    facade(g,-17,-31,33,31,p);chimney(g,8,-43);hipRoof(g,-20,18,-28,-39,roof);
    facade(g,-10,-32,10,5,p);pitched(g,-12,2,-32,-5,-39,p.roofs[0]);px(g,-7,-32,3,4,'#735c43');
    windowPane(g,-13,-23,6,6);windowPane(g,0,-23,7,6);
    px(g,-15,-16,29,2,wood);poly(g,[[-14,-14],[-11,-14],[-5,-8],[-5,-6]],beam);
    frontDoor(g,-5,-13);windowPane(g,5,-11,6,6);
    px(g,12,-19,9,2,wood);px(g,17,-17,1,3,ink);px(g,13,-14,9,8,wood);px(g,14,-13,7,6,'#eed391');
    px(g,15,-12,1,4,'#54746a');px(g,16,-10,4,2,'#54746a');
    break;
   case 2: // A low cottage on a raised timber sill, with a shingled porch.
    facade(g,-16,-18,31,17,p);hipRoof(g,-20,17,-19,-32,roof);
    px(g,-15,-2,30,2,wood);
    windowPane(g,-12,-13,7,6);flowers(g,-13,-5,p);frontDoor(g,3,-13);
    poly(g,[[0,-17],[12,-17],[16,-12],[-3,-12]],ink);px(g,-1,-14,15,2,roof[0]);
    px(g,-1,-11,2,11,wood);px(g,13,-11,2,11,wood);
    break;
   case 3: // The baker's divided roof and attached round bread oven.
    facade(g,-16,-20,29,19,p);chimney(g,-13,-39);
    pitched(g,-20,10,-19,-8,-36,roof);frontDoor(g,-10,-13);windowPane(g,0,-13);
    disk(g,10,-4,8,6,'#726658');disk(g,10,-5,7,5,'#c09a76');px(g,5,-5,11,4,'#ae8566');
    disk(g,10,-3,3,3,wood);px(g,7,-3,7,3,'#654e43');px(g,9,-2,3,1,'#ecaa67');
    break;
   case 4: // The toolmaker lives under two adjoining gables.
    facade(g,-16,-23,30,23,p);
    pitched(g,-19,13,-23,-4,-41,roof);pitched(g,0,19,-17,11,-29,p.roofs[2]);
    px(g,-7,-29,4,4,ink);px(g,-6,-28,2,2,'#c2cfb7');
    windowPane(g,-12,-15,7,7);frontDoor(g,2,-13);
    px(g,-15,-4,12,2,wood);px(g,-14,-2,2,2,beam);px(g,-5,-2,2,2,beam);
    break;
   default: // A round watch-house with an upper gallery and a pennant.
    facade(g,-12,-25,25,25,p);
    px(g,-14,-24,27,5,wood);
    for(const x of [-12,-7,-2,3,8])px(g,x,-23,2,4,p.wall);
    hipRoof(g,-16,16,-25,-31,roof);pitched(g,-14,14,-29,-1,-42,roof);
    px(g,-1,-47,1,6,wood);poly(g,[[0,-47],[7,-45],[0,-43]],p.flag);
    frontDoor(g,-3,-13);windowPane(g,-10,-17,5,6);windowPane(g,6,-17,5,6);break;
  }
  if(kind==='reef'){
   for(const [x,y] of [[-15,-3],[13,-3]]){
    px(g,x,y,3,4,'#796d5c');px(g,x+1,y-3,1,3,p.leaf);px(g,x,y-2,3,1,p.leaf);
   }
  }
 }
 function cottage(g,kind,variant=0){
  const n=((Math.trunc(variant)||0)%6+6)%6,p=palettes[kind]||palettes.court;
  stamp(g,cottages,kind+n,tile=>drawHouse(tile,p,n,kind));
 }
 function masonry(g,x,y,w,h){
  px(g,x,y,w,h,'#626d6b');px(g,x+1,y+1,w-2,h-2,'#a6a99a');
  px(g,x+w-5,y+1,4,h-2,'#838c84');
  for(let by=y+4,row=0;by<y+h-2;by+=5,row++){
   px(g,x+1,by,w-2,1,'#92998e');
   for(let bx=x+3+(row%2)*5;bx<x+w-3;bx+=10){
    px(g,bx,by-3,1,3,'#92998e');px(g,bx+1,by-3,2,1,'#c1c3ae');
   }
  }
 }
 function turret(g,tall){
  const base=tall?44:29;
  masonry(g,-8,-base,17,base);px(g,-10,-base+1,21,5,'#737f79');
  for(const x of [-8,-3,2,7])px(g,x,-base+5,2,2,'#707771');
  pitched(g,-12,13,-base,-1,-base-16,palettes.court.roofs[1]);
  px(g,-1,-base-8,2,4,'#687e73');
  px(g,-3,-base+10,6,13,'#bcc0a8');px(g,-1,-base+10,2,10,'#526361');
  px(g,-9,-3,20,3,'#899488');px(g,-9,-3,19,1,lightStone);
 }
 function keep(g){
  disk(g,1,0,39,6,'#2b413e5a');
  // The recessed hall rises behind its gatehouse.
  masonry(g,-21,-46,42,33);hipRoof(g,-25,25,-46,-60,palettes.court.roofs[0]);
  for(const x of [-14,-1,12]){
   px(g,x-2,-40,7,12,'#d6cfaf');px(g,x,-39,3,9,'#58716f');
   px(g,x,-38,1,6,'#97b6aa');
  }
  for(const x of [-29,29]){g.save();g.translate(x,-1);turret(g,true);g.restore();}
  masonry(g,-22,-26,45,26);
  for(let x=-22;x<22;x+=9){px(g,x,-30,6,6,'#717d75');px(g,x+1,-30,4,4,'#c5c5ae');}
  px(g,-22,-24,45,2,'#d0c8aa');
  for(const x of [-17,13]){px(g,x-1,-20,5,11,'#ac5961');poly(g,[[x-1,-9],[x+4,-9],[x+1,-5]],'#ac5961');px(g,x,-19,2,3,'#f0c779');}
  disk(g,0,-11,9,9,'#c7c5ac');px(g,-9,-11,19,11,'#c7c5ac');
  disk(g,0,-11,7,7,'#655b4e');px(g,-7,-11,15,11,'#6a5a46');
  for(let x=-5;x<7;x+=3)px(g,x,-12,1,11,'#846d52');
  px(g,-6,-8,13,2,'#475555');px(g,-6,-3,13,2,'#475555');px(g,-1,-12,1,12,'#4b4840');
  px(g,-10,-1,21,2,stone);px(g,-12,1,25,2,lightStone);
 }
 function booth(g,v){
  const colors=[['#ae5c58','#df8774'],['#508880','#8bb9a3'],['#767599','#a7a4bd']];
  const [canopy,lip]=colors[v%3];disk(g,0,1,15,3,'#34423c51');
  for(const x of [-13,11]){px(g,x,-24,3,25,wood);px(g,x+1,-23,1,23,beam);}
  px(g,-12,-23,25,12,'#8b704e');px(g,-11,-20,22,7,'#604c3c');
  poly(g,[[-13,-27],[12,-27],[16,-17],[-17,-17]],ink);
  for(let i=0;i<6;i++){const x=-13+i*4,b=-16+i*5;
   poly(g,[[x,-26],[x+4,-26],[b+5,-17],[b,-17]],i%2?'#e7d2a4':canopy);
   px(g,b,-17,5,3,i%2?'#f1dcb0':lip);px(g,b+1,-14,3,1,i%2?'#d6c292':canopy);
  }
  px(g,-14,-7,28,7,wood);px(g,-15,-8,30,2,'#bf9a67');
  px(g,-11,-5,7,4,'#96724d');px(g,0,-5,9,4,'#96724d');
  for(let i=0;i<4;i++){
   const x=-10+i*6;
   if(v%3===0){disk(g,x,-10,3,2,i%2?'#cf9a57':'#aa6954');px(g,x,-12,1,1,'#86975b');}
   else if(v%3===1){px(g,x-1,-13,3,5,'#9eb8ac');px(g,x,-15,1,2,'#bb8a65');px(g,x-1,-10,3,2,'#7f9f94');}
   else{poly(g,[[x-2,-8],[x,-13],[x+3,-11],[x+2,-8]],i%2?'#bebaaa':'#8a9993');}
  }
 }
 function fountain(g){
  disk(g,1,0,12,4,'#2b433f55');disk(g,0,-3,12,5,'#7c8580');
  disk(g,0,-5,12,4,'#c9c7b2');disk(g,0,-5,10,3,'#609697');
  disk(g,0,-5,6,2,'#85b7ab');px(g,-2,-12,4,7,'#878f83');px(g,-2,-11,1,5,'#ccd0b7');
  disk(g,0,-13,6,2,'#aeb5a1');disk(g,0,-14,5,1,'#79aca3');
 }
 function structure(g,type,variant=0,time=0){
  const v=Math.abs(Math.trunc(variant)||0),keepType=type==='keep'||type==='manor';
  if(!keepType&&!['turret','stall','fountain'].includes(type))return;
  stamp(g,structures,type+(type==='stall'?v%3:''),tile=>{
   if(keepType)keep(tile);
   else if(type==='turret'){disk(tile,1,0,12,3,'#2b413e58');turret(tile,false);}
   else if(type==='stall')booth(tile,v);
   else fountain(tile);
  });
  if(keepType){
   const wave=Math.round(Math.sin(time*3)*2);
   px(g,-1,-73,2,14,wood);
   poly(g,[[1,-73],[11,-72+wave],[17,-69+wave],[10,-67+wave],[1,-68]],'#ab5962');
   px(g,2,-72,3,3,'#e7bf78');px(g,4,-69,3,1,'#e7bf78');
  }else if(type==='fountain'){
   const arc=Math.floor(time*5)%3;
   px(g,-1,-19,2,5,'#d3eeee');px(g,-3,-19,2,1,'#9ecec6');px(g,1,-19,2,1,'#9ecec6');
   px(g,-5,-18+arc,1,2,'#c5e3d9');px(g,4,-17+(arc+1)%3,1,2,'#dfebd6');
   px(g,-8,-8+arc,2,1,'#bbe1cf');px(g,5,-6+(arc+1)%2,3,1,'#afd4c8');
  }
 }
 return {cottage,structure};
})();
