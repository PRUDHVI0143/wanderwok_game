'use strict';
function flies(form){return form==='bird'||form==='moth'||form==='owl';}
// Artwork is rendered on a low-resolution pixel grid and enlarged at display time.
const Art=(()=>{
const floor=Math.floor;
function hash(a,b,c=0){let n=Math.imul(a^0x79a3,0x45d9f3b)^Math.imul(b^0xb42f,0x27d4eb2d)^Math.imul(c+61,0x165667b1);n=Math.imul(n^(n>>>15),0x85ebca6b);return ((n^(n>>>13))>>>0)/4294967296;}
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
function poly(g,pts,c){g.fillStyle=c;const ys=pts.map(p=>p[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y++){const cross=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],s=y+.5;if((a[1]>s)!==(b[1]>s))cross.push(a[0]+(s-a[1])/(b[1]-a[1])*(b[0]-a[0]));}cross.sort((a,b)=>a-b);for(let k=0;k<cross.length;k+=2){const x=Math.round(cross[k]);g.fillRect(x,y,Math.max(1,Math.round(cross[k+1])-x),1);}}}
function disk(g,x,y,rx,ry,c){g.fillStyle=c;for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));g.fillRect(Math.round(x-w),Math.round(y+j),2*w+1,1);}}
function sprite(g,rows,palette,x,y){rows.forEach((row,j)=>{[...row].forEach((v,i)=>{if(palette[v])px(g,x+i,y+j,1,1,palette[v]);});});}
function shadow(g,r=10){disk(g,3,0,r,Math.max(2,Math.round(r/3)), '#253b3653');}
function tree(g,n){
const v=n.variant, h=hash(v,1),pine=n.type==='pine',birch=n.type==='birch';
shadow(g,pine?16:21);
const trunk=birch?'#cbd7b5':'#9f7950';
poly(g,[[-6,1],[-3,-5],[-3,-19],[4,-19],[5,-3],[9,2],[1,1],[-1,3],[-2,1]],'#484938');
px(g,-1,-21,4,21,trunk);px(g,2,-19,2,17,birch?'#87917a':'#725736');px(g,-2,-10,3,2,'#6a624a');
if(n.spent){px(g,-4,-5,9,4,'#9a774f');px(g,-3,-5,7,2,'#d6b478');return;}
if(pine){
const P=['#344e45','#3e6752','#50855c','#77a669','#9ab876'];
for(let j=0;j<3;j++){
 const w=17-j*4,y=-13-j*12;
 poly(g,[[0,y-29],[-w+5,y-9],[-w+8,y-9],[-w-2,y],[ -w+2,y+1],[-w+6,y],[ -w+6,y+3],[0,y+5],[6,y+2],[11,y+2],[w+2,y-2],[w-3,y-6]],P[0]);
 poly(g,[[0,y-26],[-w+8,y-11],[-w+10,y-11],[-w+1,y-2],[-4,y-4],[-5,y-1],[1,y-3],[w-2,y-2],[w-6,y-9]],P[1]);
 poly(g,[[-1,y-24],[-w+8,y-10],[-w+10,y-10],[-w+3,y-4],[-5,y-6],[-7,y-3],[0,y-7],[3,y-6]],P[2]);
 for(let k=0;k<5;k++){const a=hash(v+j,k),x=Math.round((a-.7)*w),yy=y-4-Math.round(hash(v,k+30)*8);px(g,x,yy,3,1,P[3]);}
}return;}
const P=birch?['#465f40','#647d48','#8fa856','#b2c96c','#dbe295']:['#354d3c','#457047','#619048','#8cad52','#bdd275'];
if(birch){
 const bx=Math.round(h*4)-2;
 for(const [x,y,w,r] of [[-6,-22,8,10],[6,-23,9,10],[-8,-31,9,10],[5,-34,10,11],[-2,-41,10,12],[bx,-48,7,8]]){
  disk(g,x,y,w,r,'#4d6849');disk(g,x,y-2,w-1,r-1,'#76904e');disk(g,x-2,y-4,w-3,r-3,'#9eb25d');
  for(let i=0;i<8;i++){const xx=x+(hash(i+v,y)-.5)*w,yy=y+(hash(i+v,54+y)-.6)*r;px(g,xx,yy,3,1,i%3?'#b9c86c':'#6d8b4e');}
 }return;
}
const clumps=[[-9,-16,11,8],[7,-17,13,9],[-15,-25,11,10],[14,-27,11,11],[0,-29,17,13],[-8,-37,12,10],[6,-40,11,10],[1,-46,9,8]];
for(let i=0;i<clumps.length;i++){
 let [x,y,w,r]=clumps[i];x+=Math.round((hash(v,i)-.5)*5);y-=Math.floor(h*5);
 disk(g,x,y,w,r,P[0]);disk(g,x-1,y-2,w-1,r-1,P[1]);disk(g,x-2,y-4,w-3,r-3,P[2]);disk(g,x-4,y-5,w-6,Math.max(2,r-5),P[3]);
 for(let k=0;k<9;k++){const vx=x+(hash(v+i,k)-.5)*w*1.35,vy=y+(hash(v+i,k+19)-.6)*r*1.3;px(g,vx,vy,2+Math.floor(hash(v,k)*2),1,k%3===0?P[4]:P[1]);}
}
}
function rock(g,n){
 const m=n.type==='crag'?2.7:1;g.scale(m,m);shadow(g,9);
 if(n.spent){px(g,-3,-1,4,2,'#7e836d');return;}
 const P=n.biome===4?['#644e45','#ac7857','#d7a170','#ebc18b']:['#515e58','#80908b','#adb8a7','#d2d4b7'];
 poly(g,[[-10,-1],[-9,-6],[-5,-10],[1,-12],[7,-9],[9,-5],[10,-1],[4,2],[-5,2]],P[0]);
 poly(g,[[-9,-2],[-7,-7],[-3,-9],[2,-9],[4,-6],[1,-2],[-4,0]],P[2]);
 poly(g,[[2,-10],[7,-8],[9,-3],[4,0],[0,-1],[4,-6]],P[1]);
 px(g,-5,-8,4,1,P[3]);px(g,-7,-6,3,1,P[3]);px(g,3,-3,2,1,P[0]);px(g,-11,1,3,1,P[1]);
}
function bush(g,n){
 shadow(g,8);
 if(n.type==='bramble'){
  px(g,-5,-2,11,3,'#6d6240');if(n.spent)return;
  for(const [x,y,h] of [[-7,-1,8],[-2,-1,12],[3,-1,9],[7,-1,6]]){
   poly(g,[[x,y],[x-2,y-4],[x-3,y-h],[x-1,y-h+1],[x,y-6],[x+3,y-9],[x+3,y-6],[x+1,y-3],[x+2,y]],'#67584b');
   px(g,x-3,y-h,1,2,'#d9ca99');px(g,x+2,y-8,2,1,'#e3d2a5');px(g,x,y-4,3,2,'#bb6977');
  }return;
 }
 if(n.type==='cactus'){
 poly(g,[[-2,0],[-3,-10],[-8,-11],[-9,-19],[-6,-19],[-6,-14],[-3,-13],[-3,-24],[0,-27],[3,-25],[3,-16],[6,-17],[6,-22],[9,-21],[9,-15],[4,-12],[3,0]],'#456d55');
 px(g,-1,-24,2,22,'#88ab70');px(g,-7,-18,1,5,'#9ab479');px(g,0,-28,3,3,'#d18b77');return;}
 for(const [x,y,r] of [[-4,-3,5],[3,-4,6],[-1,-8,5]]){disk(g,x,y,r,r-1,'#406042');disk(g,x-1,y-2,r-1,r-2,'#749347');px(g,x-2,y-3,3,1,'#adc464');}
 if(!n.spent)for(const [x,y] of [[-5,-6],[1,-9],[4,-4],[-2,-3]]){px(g,x,y,3,3,'#9b4a55');px(g,x,y,2,2,'#f19885');}
}
// A shared hat silhouette ties the three directional head drawings together.
const rangerHat=[
 '............ee....','...........eEl....','......kkkbEll.....','.....kttlltkk.....',
 '....ktlllltlbk....','....klttttttbk....','....krrcyrcrrk....','..kkttttttttbbkk..',
 '.klllllltttttttbk.','..kkkkhhhhhkkkkk..'
];
const rangerFaces={
 front:['khfffsshhk','khsfffshhk','khdkffdkhk','.ksffffsk.','..kssffk..','...kkssk..'],
 side: ['khhffffsk.','khhssffsk.','khhhfkdffk','.khhffffk.','..khsssk..','...kkssk..'],
 back: ['khhHbHHhhk','kHhhHbHhhk','khHHhhHhhk','.khhHhhhk.','..khhhhk..','...ksssk..']
};
const femaleFaces={
 front:['khHhhffhhk','khHfffffhk','khdkffkdhk','khfsfffshk','.ksfffssk.','..kssssk..'],
 side: ['khHhhffssk','khHhhffffk','khhhhfkdsk','khHhhfffsk','.khhsffsk.','..khsssk..'],
 back: ['khHHhhhhhk','khhHHhHHhk','khhhHhHhhk','.khHhhHhk.','..khHHhk..','...khhk...']
};
// Each overlapping link follows the previous one, keeping the braid attached as the explorer moves.
function drawBraid(g,p,x,y,drift){
 for(let link=0;link<3;link++){
  const left=x+Math.round(drift*link/2),top=y+3*link;
  px(g,left+1,top,3,4,p.k);px(g,left,top+1,5,2,p.k);
  px(g,left+1,top+1,3,2,p.h);px(g,left+1+(link%2),top+1,1,1,p.H);
 }
 const tip=x+drift;
 px(g,tip+1,y+9,3,2,p.c);px(g,tip+2,y+11,2,2,p.h);
}
const rangerColors={k:'#303a35',t:'#c49857',l:'#f2d394',b:'#916640',r:'#954d42',c:'#dd7957',y:'#f4d496',e:'#567a64',E:'#a9cc96',h:'#77513f',H:'#aa7653',s:'#c88e6a',f:'#f3c69b',d:'#343e38'};
const looks={
 avatar:[['Male'],['Female']],
 skin:[['Honey','#f3c69b','#c88e6a'],['Umber','#ad765a','#77513e'],['Chestnut','#cc9370','#935e49'],['Porcelain','#f4d5c4','#cd9d90']],
 hair:[['Walnut','#77513f','#aa7653'],['Midnight','#393847','#686276'],['Copper','#985337','#c48858'],['Silver','#abb5ad','#dbd9c9']],
 coat:[['Moss','#46716a','#79a18a','#355953'],['Tide','#426c8a','#79a5bc','#2d4a68'],['Mulberry','#845672','#b98aa4','#5e3f58'],['Ochre','#aa7850','#d9aa72','#79563d']],
 scarf:[['Ember','#954d42','#dd7957'],['Saffron','#b1813c','#f4c55f'],['Glacier','#568a9a','#9bd2d5'],['Heather','#805e98','#b899d5']],
 headwear:[['Trail hat','#c49857'],['Hood','#6e887c'],['Bare head','#ba8c6a']]
};
let dressed,headwear=0,female=false;
function dress(look={}){
 const pick=key=>(looks[key][look[key]]||looks[key][0]);
 const [,f,s]=pick('skin'),[,h,H]=pick('hair'),[,coat,light,shade]=pick('coat'),[,r,c]=pick('scarf');
 dressed={...rangerColors,f,s,h,H,coat,light,shade,r,c};headwear=look.headwear||0;female=look.avatar===1;
}
dress();
function explorer(g,face,back,step,swim,moving,vertical,height=0,seated=false,motion=null){
 const p=dressed,swing=moving?Math.sin(step):0,leg=Math.round(swing*2);
 const airborne=height>2,side=!back&&vertical===0;
 const walking=motion&&moving&&!airborne&&!seated&&!swim;
 const pace=motion?.pace||0;
 const bob=walking?-Math.round(Math.abs(Math.cos(step))*(pace>1?2:1)):moving&&!seated&&!airborne?Math.round(Math.abs(swing)):0;
 const bodyY=(seated?3:0)+(swim?5:0)+bob+(motion?.breath||0);
 const lean=side&&walking?Math.round(pace):seated?(motion?.rowLean||0):0;
 if(!motion?.aboard)shadow(g,airborne?6:8);
 g.save();g.translate(0,-Math.round(height));g.scale(face<0?-1:1,1);
 if(swim){g.beginPath();g.rect(-20,-40,40,40);g.clip();}
 if(seated){
  px(g,-4,-5,9,4,'#435d61');px(g,3,-4,5,3,'#33464c');
  px(g,6,-3,3,5,p.k);px(g,7,0,5,2,'#966846');px(g,6,2,6,1,p.k);
 }else if(walking){
  for(let i=0;i<2;i++){
   const phase=step+i*Math.PI,reach=Math.sin(phase),lift=Math.max(0,Math.cos(phase));
   const hip=side?(i?0:-3):(i?2:-4),hipY=-7+bob;
   const toe=side?hip+Math.round(reach*(2+2*pace)):hip;
   const toeY=Math.round(side?-lift*(2+pace):reach*2-lift*pace);
   const knee=side?Math.round((hip+toe)/2+lift*(1+pace)):hip;
   const kneeY=Math.round((toeY+hipY)/2)-1;
   poly(g,[[hip-1,hipY-1],[hip+3,hipY],[knee+3,kneeY],[toe+2,toeY],[toe-1,toeY],[knee-1,kneeY]],i?'#485d60':'#364b4d');
   px(g,knee,kneeY,2,2,i?'#647777':'#536467');
   px(g,toe-1,toeY-2,4,3,p.k);px(g,toe,toeY-2,3,2,'#956c4e');
   px(g,toe-1,toeY,side?6:5,2,p.k);px(g,toe+1,toeY,side?4:3,1,'#ba9068');
  }
 }else if(!swim){
  for(const [x,off] of [[-4,airborne?-2:leg],[2,airborne?0:-leg]]){
   px(g,x,-7+off,4,6,'#384b4d');px(g,x+1,-6+off,2,3,'#53676a');
   px(g,x-1,-3+off,5,4,p.k);px(g,x,-3+off,3,2,'#8f6247');px(g,x+1,-1+off,4,1,'#b48a61');
  }
 }
 g.translate(lean,bodyY);
 // Split coat hem retains the leg silhouette while the cross-body strap catches light.
 if(female){
  poly(g,[[-4,-16],[0,-17],[4,-16],[5,-14],[3,-10],[6,-5],[5,-4],[0,-5],[-5,-4],[-6,-5],[-3,-10],[-5,-14]],p.k);
  poly(g,[[-3,-15],[1,-16],[4,-15],[2,-10],[4,-6],[0,-7],[-4,-6],[-2,-10]],p.coat);
  px(g,-3,-14,2,4,p.light);px(g,2,-13,1,3,p.shade);
 }else{
  poly(g,[[-5,-16],[-1,-17],[4,-16],[6,-13],[5,-8],[5,-5],[1,-5],[0,-7],[-2,-5],[-6,-5],[-5,-12]],p.k);
  poly(g,[[-4,-15],[0,-16],[4,-15],[4,-10],[3,-7],[1,-7],[0,-9],[-3,-7],[-5,-7]],p.coat);
  px(g,-4,-14,3,5,p.light);px(g,2,-13,2,5,p.shade);
 }
 const handMotion=airborne?-1:Math.round(swing);
 if(back){
  px(g,-5,-16,10,9,p.k);px(g,-4,-15,8,7,'#ad8051');px(g,-4,-15,8,3,'#d1a36c');
  px(g,-3,-11,6,3,'#8a6348');px(g,0,-14,2,6,'#6f5941');px(g,0,-12,2,2,p.y);
  px(g,-5,-17,10,2,'#728471');px(g,-3,-17,1,2,p.y);px(g,3,-17,1,2,p.y);
 }else{
  for(let i=0;i<5;i++)px(g,3-i,-15+i,2,2,i%2?'#ae8259':'#cfaa76');
  px(g,-4,-9,9,2,'#664c3c');px(g,-1,-9,3,2,p.y);
  px(g,-6,-11,4,4,'#805a42');px(g,-6,-11,4,1,'#c99863');
 }
 if(walking||motion?.aboard){
  for(let i=0;i<2;i++){
   const shoulder=i?3:-5,stroke=swing*(i?-1:1);
   let handX=shoulder+(side?Math.round(stroke*(2+pace)):0);
   let handY=-8+Math.round(side?-Math.abs(stroke)*pace:stroke*(1+pace));
   if(motion.aboard){handX=i?motion.grip:motion.grip-4;handY=i?-8:-11;}
   const elbow=Math.round((shoulder+handX)/2)-(side?1:0),elbowY=Math.round((handY-15)/2)+1;
   poly(g,[[shoulder-1,-15],[shoulder+2,-14],[elbow+2,elbowY],[handX+2,handY],[handX-1,handY],[elbow-1,elbowY]],p.shade);
   px(g,shoulder-1,-14,3,3,p.light);px(g,handX-1,handY-1,3,3,'#956f4d');px(g,handX,handY,2,2,p.f);
  }
 }else for(const [x,off] of [[-6,handMotion],[4,-handMotion]]){
  px(g,x,-14+off,3,4,p.shade);px(g,x,-14+off,3,2,p.light);
  px(g,x,-10+off,3,3,'#956f4d');px(g,x+1,-9+off,2,2,p.f);
 }
 // The rust-coloured scarf reads from above even with the backpack showing.
 const flutter=airborne?-2:moving?Math.round(Math.sin(step*.8)*2):0;
 poly(g,[[-3,-17],[-7,-15],[-10,-13+flutter],[-12,-14+flutter],[-11,-11+flutter],[-7,-12+flutter],[-3,-15]],p.r);
 px(g,-11,-13+flutter,3,1,p.c);px(g,-4,-18,9,3,p.r);px(g,-3,-17,7,1,p.c);px(g,2,-15,2,2,p.c);
 const faces=female?femaleFaces:rangerFaces;
 if(female)drawBraid(g,p,back?-2:side?-8:-6,back?-20:-21,(side?-2:0)+Math.round(swing));
 const head=back?faces.back:side?faces.side:faces.front;
 sprite(g,head,p,-5,-22);
 if(headwear===0)sprite(g,rangerHat,p,-9,-30);
 else if(headwear===1){
  poly(g,[[-6,-20],[-6,-25],[-2,-28],[3,-27],[6,-23],[6,-18],[4,-17],[3,-22],[-3,-23],[-4,-18]],p.k);
  poly(g,[[-5,-21],[-5,-25],[-1,-27],[3,-26],[5,-23],[5,-19],[3,-23],[-3,-24]],p.coat);
  px(g,-3,-26,4,1,p.light);
 }else{
  poly(g,[[-5,-21],[-5,-24],[-2,-26],[2,-26],[5,-24],[5,-20],[3,-21],[1,-23],[-1,-22],[-3,-22]],p.h);
  px(g,-3,-25,4,1,p.H);px(g,-4,-24,2,1,p.H);
 }
 if(swim){px(g,-5,-5,3,1,'#c0dac9');px(g,4,-6,3,1,'#c0dac9');}
 g.restore();
}
const beastRows=['...............','..........kk...','.....kkkkkppk..','...kkbbpppbbkk.','..kbbbbbbpppfpk','..kbpbbbbbfffk.','..kpbppppffkk..','...kkpppkkk....'];
const birdRows=['.......kk.....','......kppk....','..k..kpbfak...','..kpkbbppktt..','...kbwwppk....','....kpwwfk....','.....kffk.....'];
function fieldAnimal(g,s,v,moving){
 const phase=Math.sin(v),dark=s.dark,fur=s.color,belly=s.light;
 if(s.form==='moth'){
  const span=5+Math.round((1+Math.cos(v))*2);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   poly(g,[[0,-7],[span-1,-15],[span+2,-14],[span,-7],[4,-5],[6,-3],[4,0],[1,-3]],dark);
   poly(g,[[1,-7],[span-1,-13],[span,-12],[span-2,-8],[2,-5]],fur);
   px(g,span-3,-11,2,2,belly);px(g,3,-5,2,2,s.accent);g.restore();
  }
  px(g,-1,-9,2,7,dark);px(g,-2,-11,1,2,belly);px(g,1,-11,1,2,belly);return;
 }
 if(s.form==='owl'){
  const up=phase>0;
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   poly(g,[[2,-9],[8,up?-10:-3],[12,up?-14:0],[10,up?-7:2],[4,-1]],dark);
   px(g,5,up?-8:-5,4,2,fur);g.restore();
  }
  disk(g,0,-5,5,6,dark);disk(g,0,-5,4,4,fur);px(g,-1,-3,2,1,belly);
  poly(g,[[-5,-9],[-5,-16],[-2,-13],[2,-13],[5,-16],[5,-9]],dark);
  disk(g,0,-10,5,4,fur);for(const x of [-2,2]){disk(g,x,-10,2,2,belly);px(g,x,-10,2,1,s.accent);px(g,x,-11,1,2,'#3b3f49');}
  px(g,0,-9,1,2,'#bd9255');return;
 }
 const stride=moving?Math.round(phase*1.5):0;
 if(s.form==='hare'){
  g.translate(0,moving?-Math.round(Math.max(0,phase)*3):0);
  disk(g,-1,-4,6,4,dark);disk(g,-2,-5,5,4,fur);disk(g,-7,-5,2,2,belly);
  disk(g,3,-9,4,3,fur);px(g,4,-10,1,1,'#373c39');px(g,6,-8,2,1,belly);
  poly(g,[[1,-10],[-3,-17],[-2,-19],[1,-17],[3,-11]],dark);
  px(g,3,-20,2,10,fur);px(g,3,-18,1,6,s.accent);
  disk(g,-3,-3,3,3,fur);px(g,-4,-1,6,2,belly);px(g,4,-2,2,2+Math.max(0,stride),dark);return;
 }
 if(s.form==='boar'){
  for(const x of [-6,3]){px(g,x,-5,3,6+stride,dark);px(g,x+2,-5,2,5-stride,'#534840');}
  disk(g,-2,-7,9,6,dark);disk(g,-3,-8,8,5,fur);px(g,-11,-9,2,4,dark);
  for(let j=0;j<5;j++)poly(g,[[-8+j*2,-11],[-7+j*2,-15+(j%2)],[-5+j*2,-11]],dark);
  disk(g,5,-7,5,4,fur);px(g,5,-12,2,3,dark);px(g,7,-8,1,1,'#302e2c');
  px(g,8,-6,5,3,s.accent);px(g,11,-6,1,1,dark);px(g,7,-5,2,3,belly);px(g,8,-6,1,2,belly);return;
 }
 if(s.form==='seal'){
  const lift=moving?Math.round(phase):0;
  poly(g,[[-7,-4],[-13,-8+lift],[-16,-7+lift],[-13,-3],[-16,0],[-12,0],[-5,-2]],dark);
  disk(g,-2,-4,8,4,dark);disk(g,-2,-5,7,3,fur);
  disk(g,5,-8,4,4,fur);px(g,6,-9,1,1,'#30484e');disk(g,8,-6,3,2,belly);px(g,9,-8,2,1,dark);
  for(let i=0;i<4;i++)px(g,-6+i*2,-6+(i%2),1,1,s.accent);
  poly(g,[[-2,-3],[3,-2],[2,1+lift],[-2,0]],dark);return;
 }
}
function animal(g,c,t,friend){
 const s=c.s, flying=flies(s.form),isFox=s.form==='fox',isDeer=s.form==='deer',turtle=s.form==='shell';
 const flip=c.face||1, v=t*(flying?6:4)+c.phase, lift=flying?Math.round(6+Math.sin(v*.5)*3):0;
 shadow(g,flying?6:8);g.scale(flip,1);g.translate(0,-lift);
 const P={k:'#424b40',b:s.dark,p:s.color,f:s.light,a:'#2a3433',w:s.accent,t:'#d99f61'};
 if(['moth','owl','hare','boar','seal'].includes(s.form)){
  fieldAnimal(g,s,v,c.moving);
 }else if(flying){
  sprite(g,birdRows,P,-7,-9);
  if(Math.sin(v)>.1){poly(g,[[-2,-4],[-8,-12],[-7,-14],[-3,-12],[1,-7],[1,-4]],s.dark);px(g,-6,-12,3,2,s.accent);}
  else{px(g,-4,-5,5,2,s.accent);px(g,-3,-3,4,1,s.light);}
 }else{
  const dy=Math.round(Math.max(0,Math.sin(v))*(c.moving?1:0));g.translate(0,-dy);
  const leg=c.moving?Math.round(Math.sin(v)*1.5):0;
  for(let i=0;i<2;i++){px(g,i*7-5,-3,2,4+(i?leg:-leg),P.k);}
  sprite(g,beastRows,P,-7,-10);
  if(isFox){poly(g,[[-4,-4],[-9,-3],[-14,-7],[-15,-11],[-11,-11],[-7,-8],[-4,-7]],s.dark);px(g,-14,-11,4,3,s.light);}
  if(isDeer){for(const off of [0,4]){px(g,off+1,-15,1,5,s.accent);px(g,off-1,-15,2,1,s.accent);px(g,off-1,-17,1,2,s.accent);}}
  else if(turtle){disk(g,-2,-8,7,5,s.dark);disk(g,-3,-9,5,3,s.accent);px(g,-4,-11,3,1,s.light);}
  else{poly(g,[[0,-8],[-1,-13],[2,-12],[4,-8]],s.dark);poly(g,[[4,-8],[4,-13],[7,-11],[7,-8]],s.color);}
  px(g,4,-7,1,2,P.a);
 }
 if(friend){px(g,0,-19,1,3,'#fff19b');px(g,-1,-18,3,1,'#fff19b');}
}
function structure(g,n,t){
 shadow(g,11);
 if(n.type==='woodblock'||n.type==='stoneblock'){
  const wood=n.type==='woodblock',dark=wood?'#674f39':'#586560',mid=wood?'#997348':'#88968a',light=wood?'#cfa268':'#b7c0ac';
  px(g,-8,-11,16,14,dark);px(g,-7,-6,14,8,mid);
  poly(g,[[-8,-11],[-5,-15],[8,-15],[8,-10],[5,-7],[-8,-7]],light);
  if(wood){
   for(const y of [-5,-2,1])px(g,-7,y,14,1,dark);
   px(g,-4,-13,9,1,'#ae814d');px(g,-5,-10,6,1,'#ab8454');
  }else{
   px(g,-7,-2,14,1,dark);px(g,-2,-5,1,3,dark);px(g,3,-1,1,3,dark);
   px(g,-5,-13,5,1,'#d2d6bd');px(g,3,-10,2,1,'#94a18d');
  }return;
 }
 if(n.type==='chest'){
  px(g,-10,-11,21,13,'#503f34');px(g,-9,-10,19,10,'#946c47');
  poly(g,[[-10,-11],[-7,-15],[8,-15],[11,-12],[11,-8],[-10,-8]],'#c6975c');
  px(g,-9,-8,19,2,'#684a35');px(g,-7,-13,2,13,'#74644c');px(g,6,-13,2,13,'#74644c');
  px(g,-1,-9,4,5,'#664d30');px(g,-1,-9,3,3,'#ebc472');return;
 }
 if(n.type==='bed'){
  px(g,-10,-18,20,22,'#694d38');px(g,-10,-20,20,4,'#bb8a57');px(g,-8,-16,16,17,'#e1c698');
  px(g,-7,-16,14,5,'#f4dfb5');px(g,-7,-11,14,12,'#926152');px(g,-6,-10,12,8,'#bc7860');
  px(g,-7,-4,14,2,'#dfb987');px(g,-10,1,20,3,'#9e744c');px(g,-10,3,3,3,'#634d38');px(g,7,3,3,3,'#634d38');return;
 }
 if(n.type==='house'){
  disk(g,3,0,24,6,'#21372959');
  px(g,-19,-20,38,21,'#654833');px(g,-17,-19,34,18,'#b08a5c');
  for(let y=-17;y<0;y+=4){px(g,-16,y,32,1,'#8c6748');px(g,-15,y+1,12,1,'#c5a16d');}
  px(g,8,-36,5,14,'#6e7467');px(g,7,-37,7,3,'#b7b59a');
  poly(g,[[-24,-17],[-5,-38],[10,-38],[25,-17],[23,-14],[-23,-14]],'#3d4d43');
  poly(g,[[-22,-18],[-5,-36],[9,-36],[22,-18]],'#537b69');
  for(let i=0;i<4;i++){const w=8+i*4;px(g,-w,-33+i*5,2*w+2,1,'#88a385');}
  px(g,-20,-16,41,2,'#d3ac75');px(g,-4,-13,9,14,'#644b3d');px(g,-2,-11,5,12,'#80583d');px(g,2,-6,1,1,'#f4c866');
  for(const x of [-13,8]){px(g,x-1,-12,8,8,'#755638');px(g,x,-11,6,5,'#f6ce83');px(g,x+2,-11,1,5,'#977a50');px(g,x-1,-6,8,1,'#ddbe82');}
  px(g,-6,1,13,2,'#acaa8c');return;
 }
 if(n.type==='lantern'){px(g,-2,-19,3,20,'#785c43');px(g,-1,-20,10,2,'#a7875c');px(g,6,-18,1,3,'#594b3e');px(g,3,-15,7,7,'#665744');px(g,4,-14,5,4,n.unlit?'#777e6f':'#f9d176');if(!n.unlit)px(g,5,-13,2,2,'#fff1a6');return;}
 if(n.type==='fire'){
  fireSprite(g,n,t,n.stokedUntil?fireStrength(n):0);
 }else{px(g,-8,-14,3,15,'#774d34');px(g,6,-14,3,15,'#774d34');poly(g,[[-12,-11],[-7,-20],[7,-20],[12,-11]],'#c28d55');px(g,-7,-8,14,6,'#936144');px(g,-4,-9,4,2,'#e89378');}
}
function heldTool(g,slot,face,vertical,height,phase){
 const swing=phase>=0&&phase<=1;
 g.save();g.translate(5*face,-8-Math.round(height));g.scale(face,1);
 if(swing){const angle=(phase-.5)*2.7+(vertical<0?-.7:vertical>0?.7:0);g.rotate(angle);}
 if(slot==='torch'){
  px(g,1,-8,3,10,'#96714a');px(g,0,-10,5,4,'#5e503e');
  if(phase!==-1){poly(g,[[0,-9],[-1,-13],[1,-17],[2,-14],[4,-19],[6,-13],[4,-9]],'#e7934d');px(g,1,-13,3,5,'#ffe29a');}
 }else if(slot==='bow'){
  poly(g,[[2,-10],[5,-8],[8,-4],[9,0],[8,4],[4,8],[2,9],[6,3],[7,-1],[5,-5]],'#d6a265');px(g,2,-9,1,18,'#d9d8b4');
 }else if(slot==='sword'){
  poly(g,[[1,-2],[12,-13],[16,-15],[15,-11],[4,0]],'#adc4bb');
  poly(g,[[3,-2],[15,-14],[14,-11],[4,-1]],'#e1eed9');px(g,0,-4,2,5,'#d6af64');px(g,0,-1,4,2,'#d6af64');
 }else{
  poly(g,[[0,0],[6,-10],[8,-10],[2,1]],'#c5935b');
  if(slot==='wood')poly(g,[[5,-11],[8,-13],[12,-11],[11,-6],[8,-7]],'#a3b7a4');
  else if(slot==='stone')poly(g,[[2,-12],[6,-13],[11,-10],[13,-7],[9,-9],[5,-11]],'#bbcbba');
  else poly(g,[[4,-12],[7,-14],[12,-10],[9,-7]],'#a9b7a7');
 }
 g.restore();
}
function icon(canvas){
 const g=canvas.getContext('2d'),id=canvas.dataset.icon;
 if(id==='crest'){
 poly(g,[[1,23],[9,9],[13,15],[18,4],[31,24],[19,19],[13,21],[9,17]],'#eac36b');poly(g,[[6,27],[17,21],[26,25],[21,28],[16,26],[10,29]],'#98b786');return;}
 if(id==='sun'){disk(g,8,8,3,3,'#f6ce70');for(const [x,y] of [[7,1],[7,13],[1,7],[13,7],[2,2],[12,12],[12,2],[2,12]])px(g,x,y,2,2,'#e6b85b');return;}
 if(id==='bag'){
  px(g,8,2,9,3,'#bc945c');px(g,8,4,2,3,'#77543a');px(g,15,4,2,3,'#77543a');
  px(g,4,6,16,15,'#584b3a');px(g,3,10,3,9,'#ad7a49');px(g,19,10,3,9,'#9d7148');
  px(g,6,7,13,13,'#b9854f');px(g,5,7,15,6,'#d3a260');px(g,7,14,10,5,'#8c6846');
  px(g,8,12,2,5,'#5c523c');px(g,15,12,2,5,'#5c523c');px(g,8,13,2,2,'#f3cf80');px(g,15,13,2,2,'#f3cf80');return;
 }
 if(id==='woodpile'){
  for(const [x,y] of [[2,13],[8,16],[6,9]]){poly(g,[[x,y],[x+9,y-5],[x+13,y-4],[x+14,y],[x+4,y+5],[x+1,y+4]],'#946941');px(g,x+1,y,4,4,'#e1b57c');px(g,x+2,y+1,2,2,'#b28350');}return;
 }
 if(id==='pebble'){g.save();g.translate(12,17);rock(g,{type:'stone',biome:0});g.restore();return;}
 if(['chest','woodblock','stoneblock'].includes(id)){g.save();g.translate(12,18);g.scale(.9,.9);structure(g,{type:id},0);g.restore();return;}
 if(id==='bow'){
  poly(g,[[5,2],[12,4],[17,8],[19,14],[18,19],[15,22],[16,16],[15,11],[11,7]],'#d1a36a');
  poly(g,[[5,2],[16,20],[15,21],[4,3]],'#d4d5b8');return;
 }
 if(id==='arrow'){poly(g,[[4,19],[17,5],[19,6],[6,21]],'#d5af72');px(g,3,17,3,3,'#f1e3b7');px(g,5,20,3,2,'#f1e3b7');poly(g,[[15,5],[21,2],[20,8]],'#c2d3c6');return;}
 if(id==='provisions'){px(g,5,7,15,12,'#875b46');px(g,6,6,13,11,'#bb8157');px(g,7,7,10,4,'#d9a675');px(g,10,6,2,12,'#f1d199');px(g,5,11,14,2,'#e5be81');return;}
 if(id==='torch'){px(g,10,10,4,11,'#a47c51');px(g,9,9,6,4,'#65513c');poly(g,[[8,11],[7,7],[10,3],[11,6],[14,1],[16,7],[14,11]],'#eb994f');px(g,10,7,4,4,'#ffe5a4');return;}
 if(id==='bed'){g.save();g.translate(12,18);g.scale(.8,.8);structure(g,{type:'bed'},0);g.restore();return;}
 if(id==='book'){px(g,3,5,17,15,'#89633d');px(g,3,3,16,15,'#c69356');px(g,5,3,2,15,'#76573c');px(g,9,6,7,6,'#eccc86');px(g,4,18,15,2,'#eee0ae');return;}
 if(id==='house'||id==='lantern'||id==='fire'||id==='post'){g.save();g.translate(12,20);g.scale(id==='house'?.43:.85,id==='house'?.43:.85);structure(g,{type:id},0);g.restore();return;}
 if(id==='sword'){poly(g,[[7,16],[16,5],[21,2],[20,8],[10,18]],'#809f9e');poly(g,[[9,15],[18,5],[20,4],[10,17]],'#d5e5ce');poly(g,[[5,12],[12,18],[11,20],[4,14]],'#e4b56b');poly(g,[[3,19],[7,15],[9,17],[5,21]],'#ac794e');return;}
 if(id==='hand'){sprite(g,['...kk..kk...','..kffkkffk..','..kffkkffkk.','..kffkkffkfk','.kfffssffkfk','kfsfffffffsk','kfsffffffssk','.ksfffffssk.','..ksssss sk.','...kbbbbkk..','...kttttk...'],{k:'#423e33',f:'#f2c89a',s:'#d79970',b:'#946b44',t:'#adc1a5'},6,6);return;}
 if(id==='berry'){for(const [x,y] of [[10,10],[16,12],[9,15],[13,17]]){disk(g,x,y,3,3,'#713b4b');disk(g,x-1,y-1,2,2,'#d46b72');px(g,x-1,y-2,1,1,'#f6a58c');}poly(g,[[9,10],[6,5],[10,6],[12,8],[16,5],[18,5],[15,9]],'#96b56a');return;}
 poly(g,[[4,19],[16,5],[19,7],[7,21],[4,21]],'#71503a');poly(g,[[5,18],[16,6],[17,7],[6,19]],'#d4a56a');
 if(id==='axe'){poly(g,[[12,5],[14,3],[17,4],[20,4],[22,9],[19,12],[15,10],[15,7]],'#839c9b');px(g,18,7,3,3,'#c6d6bd');}
 if(id==='pick'){poly(g,[[9,4],[14,3],[18,5],[21,9],[21,14],[18,10],[15,7],[9,5],[6,6]],'#bac8b5');px(g,13,5,4,2,'#6f8986');}
 if(id==='hammer'){poly(g,[[12,3],[16,2],[22,8],[18,12],[10,6]],'#83948c');px(g,12,3,4,3,'#d0d1ab');}
}
return {looks,dress,hash,px,disk,poly,tree,rock,bush,explorer,animal,structure,heldTool,icon};
})();
