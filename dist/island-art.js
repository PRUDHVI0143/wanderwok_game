'use strict';

const IslandArt=(()=>{
 const {px,disk,poly,hash}=Art;
 const R=440,S=290,centerX=502,centerY=333;
 const ground=new Map(),clouds=[],tau=Math.PI*2;
 const sites={
  sky:[[-238,-94],[156,-139],[268,84]],
  reef:[[-230,45],[77,-179],[246,112],[-155,165]]
 };
 function localCanvas(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  return canvas;
 }
 function mod(x,n){return (x%n+n)%n;}
 function islandEdge(a){
  // Keep the rock shelf outside the playable ellipse, including its smallest notches.
  const ledge=7+4*Math.sin(a*11)+2*Math.sin(a*27);
  return [Math.round((R+ledge)*Math.cos(a)),Math.round((S+ledge)*Math.sin(a))];
 }
 function area(g,cx,cy,rx,ry,seed,color){
  const ring=[];
  for(let i=0;i<26;i++){
   const a=tau*i/26,r=.91+.14*hash(seed,i);
   ring.push([Math.round(cx+rx*Math.cos(a)*r),Math.round(cy+ry*Math.sin(a)*r)]);
  }
  poly(g,ring,color);
 }
 function roughStone(g,x,y,width,height,sky){
  const e=sky?'#6f8077':'#637f7d',face=sky?'#99a18c':'#8fa895',light=sky?'#bec3a6':'#c0c1a3';
  const w=Math.round(width/2),h=Math.round(height);
  disk(g,x+1,y+1,w+2,2,sky?'#7b956b':'#91a893');
  poly(g,[[x-w,y],[x-w+2,y-h+3],[x-2,y-h],[x+w-2,y-h+2],[x+w,y-1],[x+2,y+1]],e);
  poly(g,[[x-w+1,y-1],[x-w+3,y-h+3],[x-2,y-h+1],[x+1,y-h+2],[x-1,y-1]],face);
  px(g,x-w+4,y-h+2,Math.max(2,w-3),1,light);
 }
 function coral(g,x,y,n,tone){
  const palettes=[['#ac7774','#d4897d','#f0b19b'],['#926d86','#c28aa1','#e6aab0'],['#709387','#82afa0','#acd0ad']];
  const [dark,body,tip]=palettes[tone%3],h=7+n%9;
  disk(g,x,y+1,6,2,'#698e876d');
  for(let side=-1;side<=1;side++){
   const height=side===0?h:h-3-(n+side)%3,dx=x+side*3,yy=y-height;
   px(g,dx,yy,2,height,dark);px(g,dx,yy+1,1,height-1,body);px(g,dx,yy,2,2,tip);
   if(side){px(g,dx-Math.max(0,-side*3),yy+3,4,2,body);px(g,dx+side*3,yy+1,2,4,body);px(g,dx+side*3,yy+1,2,1,tip);}
  }
 }
 function flower(g,x,y,n){
  const bloom=['#f1deb0','#dca3b2','#c3c9de'][n%3];
  px(g,x,y-3,1,4,'#658755');px(g,x-2,y-2,2,1,'#819d63');
  px(g,x-1,y-5,3,2,bloom);px(g,x,y-5,1,1,'#f8dc89');
 }
 function fern(g,x,y,sky,n){
  const shades=sky?['#779867','#9cb276']:['#68988b','#9eba9a'];
  for(let k=-1;k<=1;k++){
   const dx=3*k,hh=3+(k+n+2)%4;
   poly(g,[[x,y],[x+dx-2,y-hh+1],[x+dx,y-hh-1],[x+dx+1,y-2]],shades[k===1?1:0]);
  }
 }
 function trail(g,points,sky,route){
  const outline=sky?'#a4a777':'#a6ac92',fill=sky?'#c9bd8e':'#d7c7a6';
  for(let pass=0;pass<2;pass++){
   const r=pass===0?8:6;
   for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-1],[bx,by]=points[i],length=Math.hypot(bx-ax,by-ay);
    const n=Math.ceil(length/3);
    for(let k=0;k<=n;k++){
     const v=k/n,x=ax+(bx-ax)*v,y=ay+(by-ay)*v;
     disk(g,x,y,r,pass?4:5,pass?fill:outline);
     if(pass&&k%3===0){const a=hash(k+i*91,route);px(g,x-3+a*6,y-2+hash(i+k,99)*3,2,1,sky?'#afac82':'#beb69a');}
    }
   }
  }
 }
 function spring(g,sky){
  const x=sky?-100:171,y=sky?114:-70,pool=sky?'#78adab':'#6a9993',rim=sky?'#bec299':'#a6baaa';
  area(g,x,y,51,20,3,rim);area(g,x+1,y,46,17,8,pool);area(g,x-7,y-2,30,9,7,sky?'#689d9f':'#5c8989');
  for(let i=0;i<25;i++){
   const dx=(hash(i,28)-.5)*75,dy=(hash(i,31)-.5)*23;
   px(g,x+dx,y+dy,3+Math.floor(hash(i,70)*4),1,i%4?'#b2cfc0':'#e0deba');
  }
  for(let i=0;i<11;i++){
   const a=i/11*Math.PI*2;roughStone(g,x+Math.cos(a)*46,y+Math.sin(a)*17,5+hash(i,80)*6,3,sky);
  }
 }
 function buildGround(kind){
  if(ground.has(kind))return ground.get(kind);
  const canvas=localCanvas(1006,812),g=canvas.getContext('2d'),sky=kind==='sky';
  g.translate(centerX,centerY);
  const ring=Array.from({length:152},(_,i)=>islandEdge(i*tau/152)),lower=ring.slice(0,77);
  for(let i=1;i<lower.length;i++){
   const [x1,y1]=lower[i-1],[x2,y2]=lower[i],h1=19+Math.round(hash(i-1,2)*40),h2=19+Math.round(hash(i,2)*40);
   poly(g,[[x1,y1-2],[x2,y2-2],[Math.round(x2*.94),y2+h2],[Math.round(x1*.94),y1+h1]],
    (sky?['#717c80','#8e948a','#7c8587','#a1a18d']:['#426e75','#547f7d','#658b83','#4b7678'])[i%4]);
   if(i%3===0)poly(g,[[x2,y2],[x1,y1+3],[Math.round(x1*.95),y1+h1+7]],sky?'#b5b399':'#74978d');
  }
  poly(g,ring,sky?'#a1b17c':'#77a99f');
  g.save();g.beginPath();ring.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
  const terrainColors=sky?['#93ad7b','#a9b882','#a9bc89','#90a978','#a6b383','#bad095']:['#78a69c','#90b3a4','#73a498','#acc1a2','#78a9a3','#b5c3a2'];
  for(let i=0;i<110;i++){
   const x=(hash(i,1)-.5)*930,y=(hash(i,2)-.5)*650;
   area(g,x,y,23+hash(i,32)*61,11+hash(i,64)*30,i,terrainColors[i%6]);
  }
  const decorations=sky?['#869f70','#c0c894','#91a679','#d0cea0']:['#73a294','#c4cba9','#91b4a9','#d1cfaf'];
  for(let i=0;i<6400;i++){
   const x=(hash(i,55)-.5)*900,y=(hash(i,17)-.5)*605;
   if((x/R)**2+(y/S)**2>1.04)continue;
   px(g,x,y,1+Math.floor(hash(i,51)*4),1,decorations[i%4]);
   if(i%13===0)px(g,x+1,y-1,1,1,decorations[i%4]);
  }
  const routes=sky?[
   [[-40,16],[-90,1],[-115,-43],[-183,-49],[-238,-87]],
   [[-5,1],[51,-43],[86,-46],[103,-100],[156,-132]],
   [[20,5],[111,36],[153,28],[205,64],[268,90]],
   [[-10,10],[-23,65],[-68,99],[-85,126],[-109,158],[-99,223]]
  ]:[
   [[-40,16],[-98,10],[-128,42],[-184,28],[-230,50]],
   [[-6,-4],[-24,-63],[10,-98],[27,-145],[77,-172]],
   [[23,2],[80,39],[113,32],[168,88],[209,91],[246,118]],
   [[-23,17],[-59,79],[-116,102],[-121,140],[-155,171]]
  ];
  for(const [i,road] of routes.entries())trail(g,road,sky,i);
  trail(g,[[-43,16],[-12,6],[16,1],[43,-5]],sky,4);
  for(const [i,[x,y]] of sites[kind].entries()){area(g,x,y+2,i===3?23:18,8+i,43+i,sky?'#c4c098':'#cebea0');}
  spring(g,sky);
  // Avoid planting into paths, destination clearings, the landing and the pool.
  const protectedSpot=(x,y)=>Math.hypot(x,y)<59||sites[kind].some(p=>Math.hypot(x-p[0],y-p[1])<28)||
   ((x-(sky?-100:171))/52)**2+((y-(sky?114:-70))/21)**2<1||
   routes.some(route=>route.slice(1).some(([bx,by],i)=>{
    const [ax,ay]=route[i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
    return Math.abs(x-ax-t*dx)<9&&Math.abs(y-ay-t*dy)<7;
   }));
  for(let i=0;i<390;i++){
   const x=Math.round((hash(i,47)-.5)*875),y=Math.round((hash(i,53)-.5)*574);
   if((x/R)**2+(y/S)**2>.96||protectedSpot(x,y))continue;
   const district=sky?x< -120||y< -80:x< -115||x>180;
   if(i%9===0)roughStone(g,x,y,7+hash(i,42)*10,3+hash(i,48)*4,sky);
   else if(district&&i%3===0){
    if(sky){for(let j=0;j<4;j++)flower(g,x+hash(i,j)*10-5,y+hash(j,i)*5-2,i+j);}
    else coral(g,x,y,i,i%5===0?2:i%2);
   }else fern(g,x,y,sky,i);
  }
  if(sky){
   // A narrow stream cuts through the southern rim. Its falls continue down the cliff.
   for(let y=123;y<=306;y++){const x=-101+Math.round(11*Math.sin(y*.045));px(g,x,y,9,1,'#7caba6');px(g,x+2,y,2,1,'#c0d4bf');}
  }else{
   for(let i=0;i<31;i++){
    const x=-190+Math.sin(i*.7)*17+Math.floor(i/5)*6,y=219-i*2;roughStone(g,x,y,6+hash(i,12)*7,3,false);
   }
  }
  g.restore();
  if(sky){poly(g,[[-113,286],[-102,287],[-104,347],[-107,369],[-111,350]],'#adcecaaf');px(g,-108,290,2,49,'#d4e9dacf');}
  ground.set(kind,canvas);return canvas;
 }
 function cloud(index){
  if(clouds[index])return clouds[index];
  const canvas=localCanvas(124,47),g=canvas.getContext('2d');
  disk(g,60,32,53,7,'#9ab6bd');disk(g,69,34,44,6,'#aac1c4');
  for(let i=0;i<8;i++){
   const x=14+i*12,cy=27-Math.round(Math.sin(i*Math.PI/7)*6),r=10+Math.floor(hash(i,index)*7);
   disk(g,x,cy+3,r+3,Math.ceil(r*.60),'#c1d2d0');
   disk(g,x-1,cy,r+1,Math.ceil(r*.57),'#e0e7db');
   disk(g,x-3,cy-2,r-2,Math.ceil(r*.44),'#eff0df');
  }
  for(let i=0;i<7;i++)px(g,19+hash(i,index+4)*80,31+hash(i,52)*4,7+hash(i,42)*11,1,'#cfddd6');
  return clouds[index]=canvas;
 }
 function cloudField(g,x,y,w,h,time,foreground){
  const stepX=foreground?162:154,stepY=foreground?78:78,speed=foreground?3.7:1.4;
  const scroll=time*speed,firstCol=Math.floor((x-scroll-125)/stepX),firstRow=Math.floor((y-60)/stepY);
  for(let j=firstRow;j<=(y+h+32)/stepY;j++)for(let i=firstCol;i<=(x+w-scroll+24)/stepX;i++){
   const offs=hash(i,j,3),cx=Math.round(i*stepX+scroll+offs*54),cy=Math.round(j*stepY+hash(i,j,29)*33);
   if(cx>x+w||cx+124<x||cy>y+h||cy+46<y)continue;
   const edge=((cx+61)/R)**2+((cy+23)/S)**2;
   const alpha=foreground?(edge>.83?.65:.23+offs*.14):.86;
   g.globalAlpha=alpha;g.drawImage(cloud(Math.floor(offs*4)),cx,cy);
  }g.globalAlpha=1;
 }
 function draw(g,isle,left,top,w,h,time=0){
  const sky=isle.kind==='sky',x=left-isle.x,y=top-isle.y;
  g.save();g.translate(isle.x,isle.y);
  const color=g.createLinearGradient(0,y,0,y+h);
  color.addColorStop(0,sky?'#82aac1':'#377d89');color.addColorStop(.57,sky?'#bed2d3':'#295e78');color.addColorStop(1,sky?'#e5dbc0':'#244761');
  g.fillStyle=color;g.fillRect(x,y,w,h);
  if(sky)cloudField(g,x,y,w,h,time,false);
  else{
   for(let i=0;i<9;i++){
    const xx=x+(i-1)*w/7+Math.sin(time*.10+i)*5;
    poly(g,[[xx,y],[xx+5+i%4,y],[xx-43,y+h],[xx-56,y+h]],'#b5dcce14');
   }
  }
  g.drawImage(buildGround(isle.kind),-centerX,-centerY);
  g.restore();
 }
 function bubble(g,x,y,r,bright){
  const outline=bright?'#9bdbdba8':'#8acbc461',high=bright?'#e4f9e9cf':'#c6e7d7a0';
  if(r<2){px(g,x,y,2,1,high);px(g,x+1,y+1,1,1,outline);return;}
  // A broken lower rim and one specular glint keep the water clear through each bubble.
  px(g,x-r+1,y-r,2*r-2,1,outline);px(g,x-r,y-r+1,1,2*r-2,outline);
  px(g,x+r-1,y-r+1,1,2*r-2,outline);px(g,x-r+1,y+r-1,r+1,1,outline);
  px(g,x-r+1,y-r+1,2,1,high);if(r>3)px(g,x-r+1,y-r+2,1,2,high);
 }
 function atmosphere(g,isle,left,top,w,h,time=0){
  const x=left-isle.x,y=top-isle.y;
  g.save();g.translate(isle.x,isle.y);
  if(isle.kind==='sky')cloudField(g,x,y,w,h,time,true);
  else{
   // Refracted shafts cross the seabed and stay anchored as the camera moves.
   const stripe=110;
   for(let col=Math.floor((x+y*.18)/stripe)-1;col<=Math.ceil((x+w+(y+h)*.18)/stripe)+1;col++){
    const ray=col*stripe+Math.sin(time*.23+col)*6,top=ray-y*.18,end=ray-(y+h)*.18;
    poly(g,[[top,y],[top+8,y],[end+19,y+h],[end,y+h]],'#c7efe416');
    poly(g,[[top+11,y],[top+13,y],[end+25,y+h],[end+20,y+h]],'#d3f2e315');
   }
   // Tiny distant trails and a few broad foreground bubbles rise at different speeds.
   for(let layer=0;layer<2;layer++){
    const step=layer?96:56;
    for(let ix=Math.floor(x/step)-1;ix<=(x+w)/step;ix++){
     const rise=(layer?11:6)+hash(ix,15,layer)*8,offset=time*rise;
     for(let iy=Math.floor((y+offset)/step)-1;iy<=(y+h+offset)/step;iy++){
      const seed=hash(ix,iy,layer),by=iy*step+hash(iy,ix,4)*step-offset;
      const bx=ix*step+seed*step+Math.sin(time*.85+ix+iy)*3.5;
      if(bx<x-5||bx>x+w+5||by<y-8||by>y+h+10)continue;
      bubble(g,bx,by,layer?3+Math.floor(seed*2):1+Math.floor(seed*2),!!layer);
      if(seed>.62)bubble(g,bx+4,by+8,1,false);
     }
    }
   }
   for(let i=0;i<5;i++){
    const bx=x+mod(hash(i,9)*(w+42)+time*(i%2?1:-1)*(3+i),w+42)-21,by=y+hash(i,39)*h+Math.sin(time+i)*2;
    if(((bx/R)**2+(by/S)**2)<.60)continue;
    disk(g,bx,by,4,2,'#7faeaaa6');poly(g,[[bx-3,by],[bx-7,by-2],[bx-7,by+2]],'#84aaa5');px(g,bx+2,by-1,1,1,'#416976');
   }
  }
  g.restore();
 }
 function landmark(g,kind,index,time=0){
  const sky=kind==='sky',gold='#d4b577',light='#f0d49c',wood='#745f49',stone=sky?'#839885':'#739890',edge=sky?'#626f68':'#567a78';
  disk(g,1,2,22,5,sky?'#64846570':'#678e876d');
  if(sky&&index===0){
   disk(g,0,1,18,5,edge);disk(g,0,-2,16,4,'#bdc0a0');
   for(const [dx,h] of [[-11,18],[10,16]]){px(g,dx,-h,4,h-1,wood);px(g,dx+1,-h,1,h-2,gold);}
   const beam=[[-16,-21],[-12,-26],[13,-42],[19,-35],[-8,-17]];poly(g,beam,'#515d59');
   poly(g,[[-14,-22],[-11,-25],[14,-40],[16,-36],[-9,-19]],'#a3845f');poly(g,[[9,-37],[14,-41],[19,-34],[15,-32]],gold);
   px(g,-1,-23,4,9,edge);disk(g,1,-23,4,4,gold);px(g,0,-25,2,2,light);
  }else if(sky&&index===1){
   px(g,-20,-3,39,5,wood);px(g,-18,-5,35,3,gold);
   for(let i=0;i<7;i++){
    const dx=-15+i*5,h=16+(i%4)*4+(i>2?7:0);px(g,dx,-h,4,h-5,'#927a56');px(g,dx+1,-h+2,1,h-7,gold);px(g,dx,-h-1,4,2,light);px(g,dx+1,-h+1,2,1,edge);
   }
   px(g,-17,-13,33,3,wood);
  }else if(sky){
   px(g,-9,-3,19,5,edge);poly(g,[[-7,-2],[-5,-27],[6,-27],[8,-2]],stone);px(g,-2,-25,3,20,'#b5b99a');
   px(g,-9,-30,18,3,wood);px(g,-6,-40,2,11,wood);px(g,5,-40,2,11,wood);
   disk(g,0,-34,4,5,'#e5b86f');px(g,-1,-36,2,4,'#ffe3a0');
   poly(g,[[-10,-40],[0,-47],[10,-40]],'#8a6c54');px(g,-10,-40,20,2,gold);
  }else if(index===0){
   for(const [x,y,n,tone] of [[-13,-2,8,2],[-6,0,11,1],[3,-5,8,0],[11,1,10,0],[-16,3,3,1]])coral(g,x,y,n,tone);
   px(g,-6,-28,4,26,'#a96773');px(g,-5,-29,3,17,'#db8c8d');px(g,-13,-20,7,3,'#d18487');px(g,-13,-25,3,7,'#eca19b');px(g,-3,-22,8,3,'#d18487');px(g,3,-27,3,8,'#eca19b');
  }else if(index===1){
   for(const x of [-15,10]){px(g,x,-22,6,23,edge);px(g,x+1,-20,3,19,stone);px(g,x-2,-23,10,3,'#b9bd9e');}
   poly(g,[[-19,-24],[-19,-28],[-8,-31],[-3,-30],[0,-32],[20,-28],[20,-24]],stone);
   px(g,-10,-2,18,3,edge);px(g,-8,-15,14,14,'#8ea99b');for(let i=0;i<3;i++)px(g,-6,-13+i*3,7+i%2*3,1,'#527875');
   px(g,9,-27,3,8,'#719782');px(g,11,-23,3,3,'#8eab89');
  }else{
   for(const [dx,dy] of [[-13,0],[3,-5],[13,2]]){
    poly(g,[[dx-8,dy-2],[dx-9,dy-9],[dx-4,dy-14],[dx,dy-11],[dx+4,dy-15],[dx+9,dy-8],[dx+7,dy-2]],'#a38299');
    disk(g,dx,dy-2,8,3,'#d7afa9');disk(g,dx,dy-5,3,3,'#e9d8bd');px(g,dx-1,dy-7,1,1,'#fff2d4');
   }
   if(Math.sin(time*2)>.4){px(g,3,-14,1,5,'#faf5d9');px(g,1,-12,5,1,'#faf5d9');}
  }
 }
 return {draw,atmosphere,landmark};
})();
