'use strict';
let fireside=null;
function seatedExplorer(g,time,rest){
 g.save();g.translate(0,Math.round(Math.sin(time*1.7)*.6)+(rest?2:0));
 px(g,-10,-2,24,4,'#805f47');px(g,-10,-3,24,2,'#b58b62');
 Art.explorer(g,1,false,time,false,false,0,0,true);g.restore();
}
function crackle(){
 if(!audio||muted||audio.state!=='running')return;
 const length=Math.ceil(audio.sampleRate*.045),noise=audio.createBuffer(1,length,audio.sampleRate);
 const samples=noise.getChannelData(0);
 for(let i=0;i<length;i++)samples[i]=(Math.random()*2-1)*(1-i/length)**4;
 const source=audio.createBufferSource(),gain=audio.createGain();
 source.buffer=noise;gain.gain.value=.055;source.connect(gain).connect(audio.destination);
 source.onended=()=>{source.disconnect();gain.disconnect();};source.start();
}
function renderFireside(scene){
 const g=scene.canvas.getContext('2d'),fire=scene.fire,rest=scene.rest!==null;
 const tick=motionPreference?.matches?1.8:t-scene.start;
 const progress=rest?sizeClamp((t-scene.rest)/2.8,0,1):0;
 const clock=rest?lerp(scene.beforeRest,state.time,mix(progress)):state.time;
 const daylight=1-nightShade(clock)/.60;
 const sky=g.createLinearGradient(0,0,0,85);
 const [top,bottom]=skyPaint(clock);sky.addColorStop(0,top);sky.addColorStop(1,bottom);
 g.fillStyle=sky;g.fillRect(0,0,256,108);
 if(daylight<.8)for(let i=0;i<21;i++)px(g,hash(i,43)*256,hash(i,52)*42,1,1,'#dfd5ae');
 const body=celestial(dayClock(clock).hour);
 disk(g,Math.round(20+body.arc*216),Math.round(49-33*Math.sin(body.arc*Math.PI)),7,7,body.day?'#f5d998':'#e6d9bc');
 for(let i=0;i<3;i++){
  const x=Math.round((tick*.75+i*93)%310)-24,y=24+i*6;g.save();g.globalAlpha=.32;
  disk(g,x,y,11,2,'#e6d5bd');disk(g,x+7,y-2,6,3,'#e6d5bd');g.restore();
 }
 for(let row=0;row<2;row++){
  const base=52+row*13,pts=[[0,90],[0,base]];
  for(let i=0;i<=16;i++)pts.push([i*16,Math.round(base+Math.sin(i*.82+row)*7+hash(i,row)*8)]);
  pts.push([256,90]);poly(g,pts,row?'#516b67':'#738582');
 }
 for(let i=0;i<34;i++){
  const x=i*8-3,h=8+hash(i,27)*13;
  poly(g,[[x-6,73],[x,Math.round(73-h)],[x+6,73]],'#384f49');
 }
 poly(g,[[0,75],[43,70],[96,75],[148,70],[202,71],[256,66],[256,108],[0,108]],'#42584a');
 poly(g,[[0,90],[41,82],[86,79],[135,85],[190,74],[256,83],[256,108],[0,108]],'#34483c');
 for(let i=0;i<76;i++){const x=hash(i,11)*256,y=83+hash(i,14)*23;px(g,x,y,2,1,i%3?'#637055':'#717455');}
 for(const [x,size] of [[5,56],[22,38],[244,42],[255,54]]){
  px(g,x-1,78-size,3,size,'#3a413b');for(let j=0;j<3;j++){const h=size*(1-j*.20),w=(size*.26)*(1-j*.24),y=77-j*size*.19;poly(g,[[Math.round(x-w),Math.round(y)],[x,Math.round(y-h*.7)],[Math.round(x+w),Math.round(y)]],j===2?'#3b5748':'#304b40');}
 }
 if(!fire.unlit)fireGlow(g,137,82,39+fireStrength(fire)*7,.55);
 g.save();g.translate(100,84);seatedExplorer(g,tick,rest);g.restore();
 const companion=state.friends.find(f=>!f.post&&!f.stay);
 if(companion){g.save();g.translate(166,86);Art.animal(g,{...companion,face:-1,moving:false},tick,true);g.restore();}
 g.save();g.translate(137,85);g.scale(1.35,1.35);fireSprite(g,fire,tick,fireStrength(fire));g.restore();
 const burst=t-scene.stokedAt;
 if(!motionPreference?.matches&&!fire.unlit&&burst>=0&&burst<1.1){
  for(let i=0;i<11;i++){
   const vx=(hash(i,21)-.5)*25,vy=14+hash(i,34)*21;
   px(g,137+vx*burst,76-vy*burst+7*burst*burst,1,1,i%2?'#ffe093':'#f7ae60');
  }
 }
 paintWeather(g,256,108,skyAt(current,clock),tick);
 if(rest){
  // Quiet letterbox and a thin progress indicator for the time skip.
  const bar=Math.round(Math.sin(progress*Math.PI)*4);
  px(g,0,0,256,bar,'#202c29');px(g,0,108-bar,256,bar,'#202c29');
 }
}
function campfireMenu(fire){
 const body=menu('Campfire','');$('panel').classList.add('fireside');
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=108;canvas.className='fire-film';
 canvas.setAttribute('aria-label','Explorer resting beside the campfire');body.append(canvas);
 const actions=document.createElement('div');actions.className='fire-actions';body.append(actions);
 const make=(label)=>{const b=document.createElement('button');b.textContent=label;actions.append(b);return b;};
 const rest=make('Rest one hour'),stoke=make('Stoke · 1 wood'),toggle=make('Extinguish');
 const scene={fire,canvas,rest:null,start:t,stokedAt:-100,beforeRest:state.time,nextCrackle:t+.5};fireside=scene;
 function refresh(){
  const watching=scene.rest!==null;
  rest.textContent=watching?'Finish rest':'Rest one hour';rest.disabled=fire.unlit;
  stoke.disabled=watching||fire.unlit||state.bag.wood<1;
  toggle.textContent=fire.unlit?'Light fire':'Extinguish';toggle.disabled=watching;
 }
 scene.finish=()=>{scene.rest=null;refresh();$('panelStatus').textContent='One hour later. You feel rested.';};
 rest.onclick=()=>{
  if(scene.rest!==null){scene.finish();return;}
  if(fire.unlit)return;
  scene.beforeRest=state.time;state.time+=DAY_SECONDS/24;refreshSkyHud();save();scene.rest=t;refresh();$('panelStatus').textContent='Resting by the fire…';
  if(motionPreference?.matches)scene.finish();
 };
 stoke.onclick=()=>{
  if(scene.rest!==null||fire.unlit||state.bag.wood<1)return;
  scene.stokedAt=t;state.bag.wood--;fire.stokedUntil=Math.max(state.time,fire.stokedUntil||0)+60;save();hud();ping(165);refresh();
  $('panelStatus').textContent='The flames burn brighter. Wood in bag · '+state.bag.wood;
 };
 toggle.onclick=()=>{
  if(scene.rest!==null)return;fire.unlit=!fire.unlit;fire.stokedUntil=0;save();refresh();
  $('panelStatus').textContent=fire.unlit?'The embers go dark.':'The fire catches.';
 };
 const cook=make('Cook a meal');cook.onclick=()=>{if(fire.unlit){$('panelStatus').textContent='Light the fire first.';return;}cookMenu(fire);};
 refresh();renderFireside(scene);
}
function tickFireside(){
 if(!fireside)return;
 if(!$('panel').open){fireside=null;return;}
 if(fireside.rest!==null&&t-fireside.rest>=2.8)fireside.finish();
 if(!fireside.fire.unlit&&t>=fireside.nextCrackle){crackle();fireside.nextCrackle=t+.5+Math.random()*.85;}
 renderFireside(fireside);
}
