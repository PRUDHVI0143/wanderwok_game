'use strict';
const VoyageArt=(()=>{
 const {px,poly,disk,hash}=Art;
 const palettes=[
  ['#725d49','#cc946d','#527983','#a9c2b2'],['#523c37','#996748','#885c42','#ebbb69'],
  ['#80574a','#e6ba91','#68758f','#d8a68b'],['#443a40','#a76f52','#407b72','#a3cbb0'],
  ['#b6a999','#dcac89','#82596a','#dab48a'],['#544940','#c18a65','#576e45','#cba673']
 ];
 function person(g,style,time,face,moving){
  const [hair,skin,coat,trim]=palettes[style%palettes.length],ink='#33423c';
  const swing=moving?Math.round(Math.sin(time*7)*1.5):0;
  disk(g,0,1,6,2,'#293b424c');g.save();g.scale(face||1,1);
  for(const [x,step] of [[-4,swing],[1,-swing]]){px(g,x,-5+step,3,5,ink);px(g,x,-1+step,4,2,'#695345');}
  g.translate(0,moving?Math.abs(swing)%2:0);
  poly(g,[[-4,-14],[3,-14],[5,-11],[4,-4],[-5,-4],[-5,-11]],ink);
  px(g,-3,-13,6,8,coat);px(g,-4,-12,2,5,trim);px(g,3,-11,2,4,coat);px(g,3,-7,2,2,skin);
  px(g,-3,-7,7,1,'#724c39');px(g,1,-7,1,1,'#eac27e');px(g,-3,-15,7,2,trim);
  px(g,-4,-21,8,6,ink);px(g,-2,-20,6,5,skin);px(g,2,-19,1,1,ink);px(g,-4,-21,3,5,hair);
  if(style%3===0){px(g,-5,-23,9,3,trim);px(g,-6,-21,12,2,'#70573e');px(g,-4,-24,7,2,coat);}
  else if(style%3===1){px(g,-4,-23,7,4,hair);px(g,-6,-21,3,3,hair);px(g,-5,-18,2,4,hair);px(g,-5,-15,2,1,trim);}
  else{px(g,-4,-23,7,4,coat);px(g,-5,-21,10,2,trim);px(g,-5,-22,2,2,coat);}
  g.restore();
 }
 function cottage(g,kind,variant){
  const reef=kind==='reef',roof=reef?'#82717c':'#867043',edge=reef?'#594f63':'#574a36',trim=reef?'#aaa3a3':'#ccac6c';
  disk(g,1,0,19,5,'#38473956');px(g,-15,-20,30,21,'#514b3d');px(g,-13,-19,26,18,reef?'#c8c1a0':'#c4a67f');
  for(const x of [-13,-2,11])px(g,x,-17,2,16,'#735f49');
  poly(g,[[-20,-17],[-12,-33],[6,-35],[18,-21],[19,-17]],edge);
  poly(g,[[-18,-19],[-11,-32],[6,-33],[16,-20]],roof);
  for(let i=0;i<4;i++){const x=-12+i*6;px(g,x,-23-i%2*3,4,1,trim);}
  px(g,-18,-19,35,2,trim);px(g,-8,-12,7,12,'#514438');px(g,-7,-11,5,10,'#886a4d');px(g,-4,-6,1,1,'#e7bf70');
  px(g,3,-14,7,7,'#63523d');px(g,4,-13,5,5,'#b8d4be');px(g,6,-13,1,5,'#806d52');
  if(variant===1){
   px(g,9,-36,4,9,edge);px(g,8,-37,6,2,trim);
   px(g,13,-16,10,2,'#684e3c');px(g,20,-14,1,3,edge);px(g,16,-12,10,8,'#684e3c');px(g,17,-11,8,6,'#edd198');
   px(g,18,-10,1,4,'#667d70');px(g,19,-8,5,2,'#667d70');
  }
  if(reef){px(g,-15,-6,3,6,'#41695f');px(g,-16,-8,5,3,'#af775e');}
  else{px(g,1,-42,1,10,edge);poly(g,[[2,-42],[10,-40],[2,-38]],'#b66f51');}
 }
 const islandBases={};
 function base(kind){
  if(islandBases[kind])return islandBases[kind];
  const cv=document.createElement('canvas');cv.width=260;cv.height=215;const g=cv.getContext('2d');g.translate(130,88);
  const sky=kind==='sky';
  poly(g,[[-104,-3],[-90,34],[-69,53],[-48,65],[-39,90],[-28,73],[-11,80],[3,111],[18,86],[30,85],[45,65],[73,59],[96,36],[107,5]],sky?'#616c76':'#355a69');
  for(const [x,y,w,h] of [[-65,41,13,22],[-41,50,16,31],[-13,61,13,18],[3,61,15,40],[34,49,14,27],[62,38,12,22]])poly(g,[[x-w,y],[x+w,y],[x+3,y+h]],sky?'#878b88':'#52797b');
  disk(g,0,4,108,68,sky?'#aca689':'#669390');disk(g,0,0,106,66,sky?'#a7bb82':'#d7c99b');
  disk(g,-3,-3,99,59,sky?'#8ca56e':'#bcbf96');
  for(let i=0;i<98;i++){
   const a=hash(i,49)*Math.PI*2,r=Math.sqrt(hash(i,33)),x=Math.cos(a)*r*98,y=Math.sin(a)*r*57;
   px(g,x,y,2+hash(i,4)*4,1,i%3?sky?'#7b9c69':'#a4b598':sky?'#d1ce91':'#e2d3a0');
  }
  for(const [x,y] of [[-73,-25],[-49,-46],[15,-44],[73,7],[-60,34],[41,38]]){
   if(sky){px(g,x,y-4,1,4,'#6b8554');px(g,x-2,y-6,4,3,'#f3d7a0');px(g,x+3,y-4,2,2,'#dfab91');}
   else{const h=8+Math.round(hash(x,y)*9);px(g,x,y-h,3,h,'#bb7968');px(g,x-4,y-h+5,5,2,'#cc8770');px(g,x-5,y-h+1,2,6,'#df9b82');px(g,x+2,y-h+6,5,2,'#c18178');px(g,x+5,y-h+2,2,6,'#edb295');}
  }
  // Lay an irregular trail between the landing and the survey site.
  for(let n=0;n<180;n++){
   const along=hash(n,82),x=-42+along*84,y=13-along*19+Math.sin(along*5)*4+(hash(n,14)-.5)*7;
   px(g,x,y,2+hash(n,47)*3,1,sky?'#c5bc8d':'#d6c7a1');
  }
  for(let i=0;i<22;i++){
   const a=i*.83,r=53+hash(i,9)*35,x=Math.cos(a)*r,y=Math.sin(a)*r*.57;
   if(sky){
    px(g,x-2,y-2,1,3,'#638855');px(g,x+1,y-4,1,4,'#658754');px(g,x+1,y-5,2,2,i%2?'#d3b2ad':'#e5c883');
   }else{
    disk(g,x,y,4,1,'#839f88');
    for(let k=0;k<3;k++){const dx=x-3+k*3,dy=3+hash(i,k)*6;poly(g,[[dx,y],[dx-1,y-dy+2],[dx+2,y-dy],[dx+1,y-2]],k===1?'#69917e':'#789c83');}
   }
  }
  if(sky){
   // Windworn stones and a spring flowing over the southern ledge.
   for(const [rx,ry,r] of [[-69,-28,10],[-59,-33,7],[58,-29,9],[67,-26,5]]){
    poly(g,[[rx-r,ry],[rx-r/2,ry-r],[rx+1,ry-r-3],[rx+r,ry-2],[rx+r-2,ry+1]],'#7e8978');
    poly(g,[[rx-r,ry],[rx-r/2,ry-r],[rx+1,ry-r-3],[rx+4,ry-5]],'#b2ae95');
   }
   for(let n=0;n<36;n++){const y=32+n,x=-24+Math.sin(n*.11)*7;px(g,x,y,9,2,'#7fb4b2');px(g,x+2,y,3,1,'#bbd3bf');}
   poly(g,[[-29,64],[-17,65],[-20,110],[-24,117],[-26,97]],'#b7d7d6b9');
   px(g,-24,69,2,31,'#d2e6dda8');
   for(const [x,y,h] of [[-72,50,14],[-54,62,21],[30,66,16],[56,59,18]]){
    px(g,x,y,2,h,'#658370');for(let j=1;j<h;j+=5)px(g,x+(j%2?1:-2),y+j,3,2,'#899f74');
   }
   px(g,7,-62,2,17,'#705e47');poly(g,[[9,-61],[22,-59],[16,-57],[10,-58]],'#c77f5e');
  }else{
   // The remains of a tide arch rise above the reef.
   for(const x of [-34,-9]){
    px(g,x,-54,7,16,'#768e84');px(g,x+1,-52,2,12,'#a2ad93');
    px(g,x-1,-54,9,2,'#a9b299');px(g,x-2,-39,11,3,'#859a87');
   }
   px(g,-34,-58,31,4,'#829b8b');px(g,-32,-59,27,2,'#bfbea2');px(g,-22,-57,2,3,'#617f77');
   for(const [x,y] of [[-79,7],[71,-12],[25,42],[-35,-35]]){
    for(let k=0;k<7;k++){const a=k*.44-2.9,dx=Math.cos(a)*8,dy=Math.sin(a)*8;poly(g,[[x-2,y],[x+dx-1,y+dy],[x+dx+1,y+dy-2],[x+1,y]],k%2?'#b78ba0':'#dbabb1');}
   }
   // A broken glint traces the glass canopy without obscuring the paths.
   for(let i=0;i<74;i++){const a=Math.PI*(1.04+i/90);px(g,Math.cos(a)*100,-8+Math.sin(a)*59,3,1,'#d1e9d573');}
  }
  return islandBases[kind]=cv;
 }
 function island(g,isle,left,top,w,h,time){
  const sky=isle.kind==='sky',x=isle.x,y=isle.y;
  const grad=g.createLinearGradient(0,top,0,top+h);grad.addColorStop(0,sky?'#7aa6bd':'#3b9194');grad.addColorStop(.58,sky?'#b1cdd1':'#326e80');grad.addColorStop(1,sky?'#dfd3bd':'#234a61');g.fillStyle=grad;g.fillRect(left,top,w,h);
  for(let i=0;i<15;i++){
   const a=((hash(i,11)*1200+time*(sky?1.4:1)+1200)%1200)/1200,xx=left-40+a*(w+80),yy=top+hash(i,14)*h;
   if(sky){disk(g,xx,yy,31,4,'#deebe2');disk(g,xx-7,yy-3,16,5,'#e6efe3');}
   else{poly(g,[[xx,top],[xx+7,top],[xx-21,top+h*.7],[xx-33,top+h*.8]],'#bedfd416');}
  }
  if(sky){
   for(let i=0;i<4;i++){
    const dx=left+((i*.31+.08)*w)%(w+20),dy=top+h*(.17+.62*hash(i,14));
    poly(g,[[dx-23,dy],[dx+20,dy],[dx+9,dy+7],[dx+4,dy+15],[dx,dy+9],[dx-9,dy+10]],'#819da5');
    disk(g,dx-1,dy,22,4,'#a2b6aa');px(g,dx-9,dy-7,3,5,'#819b99');px(g,dx-10,dy-8,5,2,'#b4c1ac');
   }
  }else{
   for(let i=0;i<13;i++){
    const dx=left+((hash(i,42)*(w+30)+time*(2+i%3))%(w+30))-15,dy=top+h*hash(i,27)+Math.sin(time*.5+i)*2;
    disk(g,dx,dy,3,1.5,'#97c1b39c');poly(g,[[dx-2,dy],[dx-6,dy-2],[dx-6,dy+2]],'#7ea895');
   }
   for(let i=0;i<5;i++){
    const dx=left+hash(i,23)*w,dy=top+h,tip=dy-12-hash(i,28)*28;
    poly(g,[[dx-5,dy],[dx-2,tip+13],[dx-6,tip+4],[dx-3,tip],[dx+1,tip+12],[dx+4,tip+7],[dx+7,tip+9],[dx+2,tip+18],[dx+4,dy]],'#245e68');
   }
  }
  g.drawImage(base(isle.kind),x-130,y-88);
  for(let i=0;i<16;i++){
   const px0=left+hash(i,48)*w,py0=top+((hash(i,22)*h-time*(sky?2:6))%h+h)%h;
   if(sky){if(i%3===0){px(g,px0,py0,3,1,'#516875');px(g,px0+3,py0+1,2,1,'#516875');}}
   else {px(g,px0,py0,3,1,'#a4d6cb');px(g,px0,py0+1,1,2,'#83b9bc');}
  }
 }
 function marker(g,kind,transport,time){
  const sky=kind==='sky';disk(g,0,1,11,3,'#334c4c66');
  if(transport&&sky){
   disk(g,0,-35,13,14,'#775447');disk(g,0,-36,12,13,'#da9568');disk(g,0,-36,7,13,'#edd09a');px(g,-1,-48,3,26,'#c98462');
   for(const x of [-7,6])px(g,x,-23,1,14,'#5b5743');px(g,-9,-10,18,10,'#725842');px(g,-8,-9,16,7,'#b68a59');px(g,-10,-11,20,3,'#e1bf83');
  }else if(transport){
   px(g,-1,-33,2,11,'#796b50');disk(g,0,-15,10,10,'#535e55');disk(g,0,-15,8,9,'#bd985e');px(g,-10,-15,20,12,'#bc945c');px(g,-12,-4,24,4,'#746248');disk(g,0,-13,5,5,'#776a51');disk(g,0,-13,3,3,'#94d0c7');
  }else if(sky){
   px(g,-8,-24,2,24,'#765c46');px(g,-10,-25,22,3,'#c1a06c');
   for(let i=0;i<3;i++){const off=Math.round(Math.sin(time*2+i));px(g,-3+i*5,-22,1,5,'#795f41');px(g,-4+i*5+off,-17,2,5+i*2,'#dabe86');}
  }else{
   poly(g,[[-12,-3],[-9,-12],[-4,-10],[0,-14],[4,-10],[9,-12],[12,-4],[5,0],[-6,0]],'#977a8e');disk(g,0,-4,8,3,'#ceb1a5');disk(g,1,-7,4,4,'#f1dfba');px(g,0,-9,2,1,'#fff8d7');
  }
 }
 return {person,cottage,island,marker};
})();
