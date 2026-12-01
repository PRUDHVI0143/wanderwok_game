'use strict';
// All scenery is drawn on the same pixel grid as the explorer, with (0, 0) at the feet.
const TrailArt=(()=>{
 const {px,poly,disk,hash}=Art;
 const ink='#35453e',leaf='#567a51',paleLeaf='#a5b875',timber='#765440',bark='#aa8055',gold='#e6bd75',sand='#e3cf95';
 const shadow=(g,r)=>disk(g,2,1,r,Math.max(2,Math.floor(r*.23)),'#27372e53');
 function line(g,x0,y0,x1,y1,c){
  x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
  const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;
  let error=dx+dy;
  while(true){
   px(g,x0,y0,1,1,c);if(x0===x1&&y0===y1)break;
   const twice=error*2;if(twice>=dy){error+=dy;x0+=sx;}if(twice<=dx){error+=dx;y0+=sy;}
  }
 }
 function sparkle(g,x,y,c){px(g,x-2,y,5,1,c);px(g,x,y-2,1,5,c);}
 function ribbon(g,x,y,time){
  const flap=Math.round(Math.sin(time*3));
  poly(g,[[x,y],[x+8,y+flap],[x+5,y+3+flap],[x+8,y+5+flap],[x,y+5]],'#b5654f');
  px(g,x+1,y+1,4,1,'#e5a06b');
 }
 function parchment(g,time){
  shadow(g,8);const bob=Math.round(Math.sin(time*2));g.translate(0,bob);
  poly(g,[[-9,-8],[-4,-11],[7,-9],[10,-6],[7,0],[-4,-1],[-9,-4]],'#76553d');
  poly(g,[[-8,-8],[-4,-10],[7,-8],[7,-6],[4,-2],[-6,-3]],'#e6c381');
  line(g,-5,-8,1,-7,'#9b8050');line(g,-2,-5,3,-4,'#b19159');
  px(g,-6,-10,3,6,'#f5d99c');px(g,6,-8,3,5,'#e8c88d');px(g,-1,-9,2,7,'#b06c50');
  if(Math.sin(time*2)>.2)sparkle(g,6,-14,'#ffdf92');
 }
 function keeper(g,time){
  shadow(g,25);px(g,-19,-26,3,27,timber);px(g,17,-27,3,28,timber);
  px(g,-18,-26,1,25,bark);px(g,18,-27,1,25,bark);
  poly(g,[[-23,-24],[-14,-34],[13,-34],[24,-23],[19,-20],[-22,-20]],'#455f58');
  poly(g,[[-21,-25],[-13,-32],[12,-32],[20,-25],[8,-24],[-6,-25]],'#829989');
  for(const x of [-16,-6,4,14]){px(g,x,-25,5,6,'#d0b689');px(g,x+1,-24,2,3,'#e5cc9c');}
  line(g,-21,-26,1,-31,'#a2ae8b');ribbon(g,16,-32,time);
  px(g,-4,-16,9,11,'#925248');px(g,-5,-8,12,7,'#526b65');px(g,-4,-2,4,3,ink);px(g,2,-2,4,3,ink);
  px(g,-2,-24,6,7,'#7c5949');px(g,-3,-21,8,7,'#bd8866');px(g,-2,-20,7,4,'#e7b488');px(g,2,-18,1,1,ink);
  px(g,-5,-22,11,2,'#53635b');px(g,-2,-25,6,4,'#71837a');px(g,-3,-14,8,2,gold);
  px(g,-14,-8,13,9,'#79513d');px(g,-15,-10,17,4,'#bf9768');px(g,-13,-9,12,1,'#e4bd82');
  px(g,-12,-12,5,3,'#f0dfb7');px(g,-6,-14,3,5,'#74908c');px(g,10,-10,4,11,timber);
  px(g,8,-16,9,8,'#a2794f');px(g,9,-15,7,4,'#f4d98e');px(g,11,-14,2,2,'#fff1ad');
 }
 function fork(g){
  shadow(g,20);
  poly(g,[[-12,1],[-5,-5],[-6,-18],[-13,-27],[-14,-37],[-11,-39],[-9,-29],[-3,-22],[0,-19],[4,-24],[9,-32],[10,-44],[14,-46],[15,-33],[11,-24],[4,-14],[4,-4],[10,1],[1,0],[-4,3],[-6,0]],'#514c38');
  poly(g,[[-7,-1],[-4,-6],[-5,-19],[-12,-28],[-12,-36],[-10,-29],[-3,-22],[1,-18],[4,-22],[11,-32],[12,-42],[14,-44],[13,-32],[8,-23],[2,-14],[1,-3]],bark);
  line(g,-1,-16,-2,-4,'#c49864');line(g,7,-26,12,-34,'#d1a075');
  for(const [x,y,r] of [[-15,-34,7],[-12,-41,8],[-18,-40,7],[7,-43,7],[16,-43,8],[13,-49,5]]){
   disk(g,x,y,r,Math.max(4,r-2),'#425e47');disk(g,x-1,y-2,r-1,Math.max(2,r-4),leaf);
   px(g,x-3,y-4,4,2,'#93a965');px(g,x+1,y-2,2,1,paleLeaf);
  }
  // A cloth band makes this particular tree recognizable at a distance.
  px(g,-4,-13,8,3,'#b7634c');px(g,-4,-13,5,1,'#e5a06e');ribbon(g,2,-11,0);
 }
 function cairn(g){
  shadow(g,12);
  for(const [x,y,w,h,col] of [[0,-2,12,4,'#6e7a6d'],[-1,-7,9,4,'#879383'],[1,-12,6,3,'#8b9784'],[0,-17,5,3,'#99a08b'],[-1,-20,3,2,'#b2b197']]){
   disk(g,x,y,w,h,'#4e6059');disk(g,x-1,y-1,w-1,Math.max(1,h-1),col);px(g,x-w+2,y-h+1,Math.max(2,w-2),1,'#c7c5a3');
  }
  px(g,-2,-14,5,1,'#c7875c');px(g,2,-14,2,5,'#b86e50');
 }
 function cache(g,time,o){
  shadow(g,9);
  for(const [x,y] of [[-7,1],[-1,2],[5,1],[7,-2]])px(g,x,y,3,1,'#806745');
  px(g,-7,-7,14,7,'#6a503c');px(g,-6,-6,12,5,'#a97f4e');
  if(o.opened){px(g,-7,-12,14,6,'#826245');px(g,-6,-11,12,4,'#554637');px(g,-5,-7,10,3,'#4b4232');}
  else{
   poly(g,[[-8,-7],[-6,-12],[5,-12],[8,-8],[7,-5],[-7,-5]],'#bf965b');
   px(g,-5,-12,2,11,'#786f59');px(g,3,-12,2,11,'#786f59');px(g,-1,-7,3,3,'#f1cf80');
   if(Math.sin(time*2)>.55)sparkle(g,6,-15,'#f6df91');
  }
 }
 function cave(g,time,o){
  const low=!!o.low;shadow(g,26);
  poly(g,[[-27,0],[-24,-12],[-15,-24],[-4,-30],[11,-27],[22,-17],[27,-3],[23,1]],'#58695e');
  poly(g,[[-24,-5],[-21,-13],[-13,-22],[-4,-26],[4,-25],[-8,-19],[-16,-11],[-17,-5]],'#97a48a');
  poly(g,[[2,-25],[10,-25],[20,-16],[23,-8],[14,-13],[9,-20]],'#798d7f');
  poly(g,[[-15,0],[-13,-12],[-5,-20],[5,-20],[12,-14],[15,0]],'#394947');
  poly(g,[[-11,0],[-9,-12],[-3,-16],[4,-16],[9,-12],[11,0]],'#253936');
  for(const [x,y] of [[-22,-6],[-19,-7],[-16,-6],[16,-6],[19,-7],[21,-6]]){px(g,x,y,2,2,'#d3d2a9');px(g,x+1,y,1,1,'#ece0b4');}
  const level=low?2:-4;
  disk(g,0,level+1,low?14:24,low?2:4,low?'#bbab7e':'#6dadad');
  for(let i=0;i<4;i++){const x=-15+i*9+Math.round(Math.sin(time*2+i)*2);px(g,x,level+i%2,3+i%3,1,low?'#d7c597':'#cde4cf');}
 }
 function waterfall(g,time){
  shadow(g,27);
  poly(g,[[-27,0],[-25,-19],[-17,-30],[10,-33],[23,-24],[25,-7],[21,0]],'#576d63');
  poly(g,[[-25,-8],[-22,-18],[-16,-27],[-8,-29],[-15,-20],[-16,-7]],'#809783');
  poly(g,[[7,-30],[13,-28],[21,-20],[18,-11],[12,-18]],'#829587');
  disk(g,-2,0,21,5,'#78a8a1');
  poly(g,[[-10,-29],[7,-30],[9,-12],[13,0],[-15,0],[-9,-16]],'#85c8c1');
  for(let i=0;i<7;i++){
   const x=-10+i*3,y=-28+(Math.floor(time*13)+i*11)%24;
   px(g,x,y,1+i%2,4+i%3,i%2?'#ceedda':'#a4d8ce');
  }
  for(let i=0;i<6;i++){const x=-14+5*i,y=Math.round(Math.sin(i+time*3));disk(g,x,y,3,1,'#d5eee0');}
  px(g,-20,-24,7,2,leaf);px(g,11,-27,8,2,paleLeaf);
 }
 function lookout(g){
  shadow(g,18);
  for(const [x,y] of [[-16,-4],[14,-3],[-13,2],[12,2]]){px(g,x,y-13,3,16,timber);px(g,x,y-12,1,14,bark);}
  line(g,-12,0,12,-11,bark);line(g,12,0,-13,-12,bark);
  poly(g,[[-18,-15],[-11,-20],[13,-20],[18,-16],[14,-12],[-17,-12]],'#c6a176');
  px(g,-18,-13,35,2,timber);px(g,-12,-25,2,8,timber);px(g,11,-25,2,8,timber);px(g,-11,-24,24,2,bark);
  px(g,13,-40,2,25,timber);ribbon(g,15,-39,0);
  for(let i=0;i<4;i++){px(g,-4,-9+i*3,9,1,'#cca476');}
  px(g,-5,-12,2,14,timber);px(g,4,-12,2,14,timber);
 }
 function boat(g,time,o){
  const moving=!!o.sailing,face=o.face===-1?-1:1;g.scale(face,1);
  g.translate(0,Math.round(Math.sin(time*(moving?3:1.4))*(moving?1:.7)));
  disk(g,2,2,19,3,'#467d85');px(g,-16,2,13,1,'#b5d5c3');px(g,8,3,8,1,'#c6dfcc');
  if(moving){const wave=Math.round(Math.sin(time*4));px(g,-25,-1+wave,7,1,'#d8ead7');px(g,-21,3-wave,6,1,'#a9d3c9');}
  px(g,0,-29,2,26,timber);
  poly(g,[[2,-28],[4,-26],[14,-11],[9,-8],[2,-8]],'#ead6a7');
  poly(g,[[2,-25],[5,-23],[11,-14],[6,-14],[2,-21]],'#b66550');
  poly(g,[[-1,-22],[-2,-10],[-12,-9]],'#e3bc80');line(g,-14,-7,0,-29,'#ae966b');
  ribbon(g,1,-29,time);
  poly(g,[[-20,-6],[-13,-4],[9,-4],[19,-8],[16,-2],[9,2],[-10,2],[-16,0]],'#654b3a');
  poly(g,[[-16,-4],[-7,-3],[11,-3],[15,-5],[11,-1],[-9,0]],'#b98b57');
  px(g,-11,-4,23,1,'#e4be83');
 }
 function glider(g,time,o){
  g.scale(o.face===-1?-1:1,1);
  const tip=Math.round(Math.sin(time*3));
  poly(g,[[-25,-22+tip],[-5,-31],[3,-31],[24,-20-tip],[11,-19],[1,-22],[-7,-19]],'#4e675c');
  poly(g,[[-22,-23+tip],[-4,-29],[-1,-29],[-7,-21]],'#dbc18c');
  poly(g,[[1,-29],[4,-29],[21,-21-tip],[10,-21]],'#a5b690');
  poly(g,[[-2,-30],[1,-31],[9,-21],[1,-24],[-5,-21]],'#bd7960');
  line(g,-18,-22,-5,-14,'#947a58');line(g,17,-21,4,-14,'#947a58');px(g,-6,-14,12,2,'#c59d6e');
 }
 function beacon(g,time){
  shadow(g,10);px(g,-6,-4,12,5,'#77847a');px(g,-4,-22,8,19,'#d2c9a8');px(g,-4,-13,8,5,'#a96f55');
  px(g,-6,-25,12,5,ink);px(g,-5,-32,10,8,'#ad8053');px(g,-3,-31,6,5,'#ffe39a');
  if(Math.sin(time*2)>.4)px(g,-2,-31,4,3,'#fff4c6');
  poly(g,[[-7,-32],[-1,-38],[2,-38],[7,-32]],'#526e60');px(g,-7,-33,15,2,'#536a5f');
 }
 function sign(g){
  shadow(g,8);px(g,-2,-16,4,17,timber);px(g,-1,-14,1,14,bark);
  poly(g,[[-9,-20],[6,-20],[11,-16],[6,-12],[-9,-12]],'#74553f');
  poly(g,[[-8,-19],[6,-19],[9,-16],[5,-14],[-8,-14]],'#cd9d65');
  px(g,-6,-17,9,1,'#8b653e');px(g,-5,-15,4,1,'#b18250');px(g,-2,-17,1,1,'#e6c68b');
 }
 function garden(g,time,o){
  shadow(g,16);
  poly(g,[[-17,-5],[-12,-13],[13,-13],[18,2],[14,4],[-15,4]],'#765c45');
  poly(g,[[-15,-5],[-11,-11],[12,-11],[15,1],[-13,1]],'#997451');
  for(const y of [-8,-4,0])px(g,-12,y,25,1,'#70583f');
  const growth=Math.max(0,Math.min(3,Math.floor(o.stage||0)));
  for(const [x,y] of [[-7,-7],[1,-7],[9,-7],[-4,-1],[5,-1]]){
   if(!growth){px(g,x,y,2,1,'#c29a63');continue;}
   const h=growth*2+1;px(g,x,y-h,1,h,'#54734d');px(g,x-2,y-h+1,2,2,'#81a361');px(g,x+1,y-h+2,2,1,paleLeaf);
   if(growth>=2){disk(g,x-1,y-h,3,2,'#64884e');px(g,x-2,y-h-1,2,1,paleLeaf);}
   if(growth===3){
    if(o.crop==='flowers'){px(g,x-2,y-h-2,4,2,'#ecc18e');px(g,x-1,y-h-3,2,4,'#de9d7d');px(g,x-1,y-h-2,1,1,'#ffe3a7');}
    else{px(g,x-2,y-h-1,2,2,'#bf6a70');px(g,x+1,y-h+1,2,2,'#e29582');}
   }
  }
  if(o.visitor){
   const bob=Math.round(Math.max(0,Math.sin(time*3)));g.save();g.translate(13,-3+bob);
   poly(g,[[-9,-4],[-7,-4],[-4,-2],[-4,-5],[-1,-7],[2,-6],[3,-4],[1,-1],[-4,0]],'#66746c');
   px(g,-6,-4,5,3,'#c9a06c');px(g,-2,-6,3,2,'#efc981');px(g,1,-6,1,1,ink);
   px(g,2,-5,3,1,gold);px(g,-3,0,1,2,timber);g.restore();
  }
 }
 function tracks(g,time,o){
  g.scale(o.face===-1?-1:1,1);const depth=o.snow?'#738c91':'#785e47',edge=o.snow?'#dfebe0':'#bc9a71';
  for(const [x,y] of [[-4,1],[3,-2]]){
   px(g,x-1,y,3,2,depth);px(g,x-2,y-1,1,1,depth);px(g,x+1,y-2,1,1,depth);px(g,x+2,y-1,1,1,depth);
   px(g,x-1,y+2,2,1,edge);
  }
 }
 function porch(g){
  poly(g,[[-19,1],[17,1],[20,7],[17,9],[-20,9],[-22,7]],'#7d604b');
  for(let i=0;i<3;i++)px(g,-19-i,2+i*2,37+i*2,1,'#c69d6b');
  for(const x of [-18,17]){px(g,x,-11,3,17,timber);px(g,x,-10,1,14,'#d3ac74');px(g,x-1,-12,5,2,bark);}
  px(g,-18,-7,10,2,bark);px(g,9,-7,10,2,bark);px(g,-6,8,14,2,'#cdaa7d');
 }
 function roof(g){
  poly(g,[[-25,-16],[-7,-40],[7,-42],[26,-18],[23,-15]],'#574c43');
  poly(g,[[-23,-18],[-6,-38],[7,-40],[22,-18]],'#a56f58');
  for(let row=0;row<5;row++){const y=-37+row*4,r=4+row*3.5;px(g,-r,y,Math.round(r*2),1,'#c78b64');
   for(let x=-r+3+(row%2)*2;x<r-1;x+=6)px(g,x,y+1,1,2,'#8d5a48');}
  px(g,-21,-17,43,2,'#c6a477');px(g,-5,-41,13,2,'#e2b884');
 }
 function windowUpgrade(g){
  for(const x of [-12,12]){
   px(g,x-6,-14,12,9,timber);px(g,x-4,-13,8,7,'#f1d58f');
   px(g,x-1,-13,1,7,'#8e775c');px(g,x-4,-10,8,1,'#a68d64');px(g,x-7,-5,14,2,'#d8ae79');
   px(g,x-7,-13,2,8,'#6c8b79');px(g,x+5,-13,2,8,'#6c8b79');
  }
 }
 function room(g){
  // This wing extends left of the original cabin and meets its wall under the eaves.
  px(g,-39,-17,23,18,timber);px(g,-37,-15,20,15,'#af8961');
  for(let y=-13;y<0;y+=4)px(g,-37,y,19,1,'#8c6b4e');
  poly(g,[[-43,-15],[-33,-30],[-18,-30],[-13,-15]],'#466456');
  poly(g,[[-41,-17],[-32,-28],[-19,-28],[-15,-17]],'#75927a');px(g,-39,-17,24,2,'#aac19b');
  px(g,-32,-12,9,8,'#775b42');px(g,-31,-11,7,5,'#efce91');px(g,-28,-11,1,5,'#ab8e64');px(g,-32,-6,9,1,'#d5ab7b');
 }
 function display(g,time,o){
  shadow(g,11);px(g,-10,-8,3,11,timber);px(g,7,-8,3,11,timber);
  px(g,-10,-10,20,4,bark);px(g,-9,-11,18,2,'#d3ae7d');
  if(!o.relic)return;
  const y=-15;
  if(o.relic==='vault'){
   poly(g,[[-5,y],[-1,y-8],[4,y-4],[5,y+2],[0,y+5]],'#629db2');
   poly(g,[[-5,y],[-1,y-8],[0,y+3]],'#a6dcd7');px(g,0,y-4,2,7,'#e9dff0');
  }else if(o.relic==='orrery'){
   disk(g,0,y,6,5,'#ab784c');disk(g,0,y-1,5,4,'#e2b970');px(g,-3,y-1,5,1,'#ae8150');px(g,0,y-4,1,4,'#fce0a0');
  }else{
   poly(g,[[-5,y+2],[-5,y-1],[-2,y-5],[4,y-6],[4,y-2],[1,y+1],[-3,y+3]],'#85a86b');
   line(g,-4,y+3,3,y-5,'#e9cf87');px(g,1,y-6,3,1,'#c7c989');
  }
 }
 const sprites={parchment,keeper,fork,cairn,cache,cave,waterfall,lookout,boat,glider,beacon,sign,garden,tracks,porch,roof,window:windowUpgrade,room,display};
 function draw(g,kind,time=0,opts={}){
  const paint=sprites[kind];if(!paint)return;
  g.save();paint(g,time,opts);g.restore();
 }
 function chart(g,w,h,stage=0){
  const paper='#e7d6a6',crease='#cbb788',faded='#ad9c76',pencil='#776d52',red='#ab6950';
  g.save();g.scale(w/182,h/83);
  px(g,0,0,182,83,'#544e3c');px(g,1,1,180,81,'#b2996d');px(g,3,3,176,77,paper);
  // Ink and grain stay fixed as the explorer unfolds the map again.
  for(let i=0;i<230;i++){
   const x=4+Math.floor(hash(i,604)*173),y=4+Math.floor(hash(i,605)*75);
   px(g,x,y,i%7===0?2:1,1,i%5===0?'#d9c697':'#e0ce9d');
  }
  for(const [x,y] of [[0,21],[179,35],[1,57],[178,65],[120,0],[53,80]]){
   px(g,x,y,4,2,'#8e805e');px(g,x+1,y+2,2,1,crease);
  }
  line(g,59,5,61,77,'#d4c294');line(g,62,77,61,47,'#ecdfb8');
  line(g,118,5,120,76,'#d4c294');line(g,120,8,121,37,'#ecdfb8');
  // A river bend and its contour bands give each section a recognizable silhouette.
  const river=[[19,3],[15,12],[17,23],[13,32],[10,38],[12,50],[9,57],[14,68],[12,81]];
  for(let i=1;i<river.length;i++)for(let k=-1;k<=1;k++)line(g,river[i-1][0]+k,river[i-1][1],river[i][0]+k,river[i][1],k?'#a3b2a0':'#83a59d');
  for(const [x,y,r] of [[24,16,8],[41,10,6],[125,14,8],[137,16,6],[139,64,6],[18,64,5]]){
   line(g,x-r,y+4,x,y-r,crease);line(g,x,y-r,x+r,y+4,crease);
   line(g,x+1,y-r+3,x+3,y-1,faded);line(g,x-2,y-r+4,x,y-r+5,faded);
  }
  // Compass rose, with a narrow red north point.
  const cx=163,cy=17;
  line(g,cx-7,cy,cx+7,cy,pencil);line(g,cx,cy-8,cx,cy+7,pencil);
  poly(g,[[cx,cy-9],[cx+2,cy],[cx,cy+1],[cx-2,cy]],red);
  poly(g,[[cx,cy+7],[cx-1,cy+1],[cx+1,cy+1]],pencil);
  px(g,cx-2,cy-13,1,3,pencil);px(g,cx+1,cy-13,1,3,pencil);line(g,cx-2,cy-13,cx+1,cy-10,pencil);
  const route=[[146,27],[132,38],[117,41],[101,55],[80,65],[69,62],[56,56],[41,56],[27,47],[22,43],[26,36],[36,32],[39,24],[54,17]];
  for(let i=1;i<route.length;i++){
   const [ax,ay]=route[i-1],[bx,by]=route[i],len=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)/3));
   for(let j=0;j<len;j+=2){const u=j/len,v=Math.min(1,(j+1)/len);line(g,ax+(bx-ax)*u,ay+(by-ay)*u,ax+(bx-ax)*v,ay+(by-ay)*v,stage>=(i<5?1:i<10?2:3)?'#778058':red);}
  }
  poly(g,[[140,28],[146,19],[153,28]],pencil);poly(g,[[144,27],[146,22],[150,27]],paper);
  line(g,80,63,80,55,pencil);line(g,80,57,74,51,pencil);line(g,80,57,85,50,pencil);
  for(const [x,y] of [[73,50],[76,49],[85,49],[87,48]])disk(g,x,y,3,2,'#8c9c71');px(g,79,56,4,2,red);
  for(const [y,r] of [[43,6],[40,4],[37,3],[35,2]]){disk(g,22,y,r,1,pencil);px(g,22-r+1,y-1,Math.max(2,r),1,'#a6a58a');}
  line(g,50,13,58,21,red);line(g,58,13,50,21,red);
  const spots=[[80,65],[22,43],[54,17]];
  spots.forEach(([x,y],i)=>{
   if(stage===i){for(const [dx,dy] of [[-7,-7],[4,-7],[-7,7],[4,7]])px(g,x+dx,y+dy,4,1,red);}
   if(stage>i){line(g,x+4,y+3,x+6,y+5,'#5c7852');line(g,x+6,y+5,x+10,y,'#5c7852');}
  });
  g.restore();
 }
 return {draw,chart};
})();
