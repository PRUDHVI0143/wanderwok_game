'use strict';
let bedScene=null;
function finishBedSleep(scene){
 if(bedScene!==scene||!$('panel').open)return;
 bedScene=null;$('panel').close();sleepToMorning();
}
function startBedSleep(indoors=!!currentCabin){
 const body=menu('Sleep until dawn','');
 const canvas=document.createElement('canvas');canvas.width=224;canvas.height=88;canvas.className='fire-film';
 canvas.setAttribute('aria-label','Your explorer climbs into bed, sleeps, and wakes as the sky brightens.');body.append(canvas);
 const scene={canvas,indoors,start:t,reduced:!!motionPreference?.matches};bedScene=scene;
 menuButton(body,'Skip to dawn',()=>finishBedSleep(scene));tickBedSleep();
}
function tickBedSleep(){
 const s=bedScene;if(!s)return;
 const progress=Math.min(1,(t-s.start)/(s.reduced?.7:3.6));
 if(progress>=1){finishBedSleep(s);return;}
 const g=s.canvas.getContext('2d'),p=s.reduced?.6:progress;
 const sunrise=Math.max(0,Math.min(1,(p-.56)/.35));
 function sky(x,y,w,h){
  px(g,x,y,w,h,'#283951');g.save();g.globalAlpha=sunrise;px(g,x,y,w,h,'#e6ac83');g.restore();
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  disk(g,x+w*.64,y+5+sunrise*28,4,4,'#f5e1ad');disk(g,x+w*.28,y+h+6-sunrise*17,6,6,'#ffe6a7');
  poly(g,[[x,y+h],[x+w*.2,y+h-5],[x+w*.38,y+h-2],[x+w*.65,y+h-8],[x+w,y+h-2],[x+w,y+h]],'#526863');g.restore();
 }
 if(s.indoors){
  px(g,0,0,224,88,'#664f41');for(let j=0;j<6;j++)px(g,0,j*8+2,224,6,j%2?'#88674e':'#916b50');
  for(const x of [14,92,204])px(g,x,0,5,50,'#59483b');
  px(g,140,4,47,36,'#493e34');sky(143,7,41,30);
  px(g,162,7,3,31,'#75563e');px(g,143,20,42,2,'#75563e');px(g,136,39,54,4,'#b18a60');
  px(g,0,48,224,40,'#8d6e52');for(let i=0;i<7;i++)px(g,0,49+i*6,224,1,'#735742');
 }else{
  sky(0,0,224,59);px(g,0,57,224,31,'#697b59');
  for(let i=0;i<35;i++)px(g,Art.hash(i,43)*224,58+Art.hash(i,62)*29,3,1,'#526b4e');
 }
 disk(g,122,74,39,4,'#463f3966');
 px(g,95,63,63,7,'#684e3b');px(g,96,67,4,8,'#574638');px(g,153,67,4,8,'#574638');
 px(g,94,53,5,15,'#88694a');px(g,155,58,4,11,'#88694a');
 px(g,100,57,55,6,'#dbc19a');px(g,102,55,16,5,'#f0dfb6');
 const approach=Math.min(1,p/.22),lie=Math.max(0,Math.min(1,(p-.22)/.15, (1-p)/.17));
 const eased=lie*lie*(3-2*lie);
 const walk=approach<1,x=61+approach*42+eased*28,y=70-eased*10;
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(-Math.PI/2*eased);
 Art.explorer(g,1,false,p*32,false,walk,0,0);g.restore();
 const blanket=Math.min(1,lie*1.8);px(g,118,58-blanket*4,36,6+blanket*4,'#637e7c');px(g,118,58-blanket*4,4,6+blanket*4,'#a9bd9a');
 for(let i=0;i<4;i++)px(g,126+i*7,59-blanket*2,3,1,'#c2be91');
 if(p>.39&&p<.71){
  const y=42-Math.floor((p-.39)*16);px(g,105,y,4,1,'#f2e4c4');px(g,107,y+1,1,1,'#f2e4c4');px(g,106,y+2,1,1,'#f2e4c4');px(g,105,y+3,4,1,'#f2e4c4');
 }
 const label=progress<.22?'Settling in…':progress<.78?'Sleeping…':'Waking at dawn…';
 if($('panelStatus').textContent!==label)$('panelStatus').textContent=label;
}
