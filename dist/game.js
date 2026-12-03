'use strict';
const $=id=>document.getElementById(id);
const {hash,px,disk,poly}=Art,world=$('world'),ctx=world.getContext('2d',{alpha:false}),mini=$('mini').getContext('2d');
const habitats=[
 {name:'Mossfall Meadow',base:['#8da656','#95ad5c','#9eb562','#a9bc69'],map:'#99b25e'},
 {name:'Dewglass Grove',base:['#527e53','#5f8955','#679459','#789c5a'],map:'#588556'},
 {name:'Copperfern Ridge',base:['#a68358','#b28e60','#bd9964','#c6a36b'],map:'#bc9361'},
 {name:'Cloudcap Peaks',base:['#828c88','#97a19a','#b1bab0','#cbd4c8'],map:'#abb7b1'},
 {name:'Sundrift Desert',base:['#cead72','#d6b67b','#e1c287','#eacb91'],map:'#dcb979'},
 {name:'Tideglass Ocean',base:['#407d8d','#448da0','#539eab','#68b3b5'],map:'#559da9'},
 {name:'Shellstrand',base:['#d1b77b','#dcc58c','#e4d198','#ecdaa4'],map:'#ddd099'}
];
// Kind indices are stored in companions and sketchbooks. Retired kinds keep their slots.
const species=[
 ['Pipfern','fox','#b8cb6e','#758f4b','#f1dea5','#d7c27b',2],
 ['Dewmoth','moth','#90cfc2','#588e83','#def1c3','#a5dbb7',3],
 ['Embertuft','fox','#d98650','#9b5943','#ffe0a9','#f2b576',4],
 ['Bramblehart','deer','#bd9562','#8c694d','#efcb92','#705944',3],
 ['Saffron jay','bird','#efbd54','#96763c','#fff0a1','#d48f42',2],
 ['Mistwing','bird','#9fc2d1','#526f86','#e5ede2','#7795aa',2],
 ['Tide gull','bird','#eef1dd','#7c8b89','#fff9e7','#a3b4b3',2],
 ['Duneburrow','fox','#cca271','#a97c52','#f8ddb0','#e2bb7a',3],
 ['Pebbleback','shell','#95ad74','#586e60','#d6c999','#a3ad81',3],
 ['Frosthart','deer','#cab9a0','#8c8881','#f0e8d7','#665f58',4],
 ['Reef paddler','shell','#6bc5b1','#488a84','#d9e5ad','#91b99b',3],
 ['Rosefinch','bird','#dfa193','#975e64','#f4d7a6','#b76d6c',2],
 ['Moonlace moth','moth','#92cdd6','#616997','#e3ffc4','#ecda90',3],
 ['Lantern fox','fox','#8e88b3','#5e576f','#faf0b4','#bce1a1',4],
 ['Sandstep hare','hare','#d8ae79','#92744f','#fff0ce','#c9898c',2],
 ['Copperbristle boar','boar','#996648','#60493c','#f3dfb0','#c88c6b',4],
 ['Hollow owl','owl','#9596af','#575b74','#eae4cf','#efbd60',3],
 ['Harbor seal','seal','#99b7ba','#627f89','#e7e9d9','#526c72',3]
].map(([name,form,color,dark,light,accent,cost])=>({name,form,color,dark,light,accent,cost}));
const habitatFauna=[
 [0,3,4,14], [0,3,12,15,16], [4,8,15], [3,14,16], [8,14], [17], [4,8,17]
];
const wildRoster=[...new Set(habitatFauna.flat())];
const waypoints=[[0,0,0],[1,-545,-410],[2,355,680],[3,150,-770],[4,-820,310],[5,700,-80],[6,0,0]];
const CH=128, cache=new Map(), sizeClamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t;
const mix=t=>t*t*(3-2*t),sqr=(x,y)=>x*x+y*y;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function noise(x,y,scale,salt){
 const gx=Math.floor(x/scale),gy=Math.floor(y/scale),dx=mix(x/scale-gx),dy=mix(y/scale-gy);
 return lerp(lerp(hash(gx,gy,salt),hash(gx+1,gy,salt),dx),lerp(hash(gx,gy+1,salt),hash(gx+1,gy+1,salt),dx),dy);
}
function surface(x,y){
 const coastal=trailGround(x,y);if(coastal)return coastal;
 // A hand-shaped first coastline blends into a seeded continental elevation field.
 const rough=noise(x,y,82,7)-.5, broad=noise(x,y,700,17),e=broad*.77+noise(x,y,210,33)*.23;
 let elevation=e-.36,biome;
 const coast=116+Math.sin(y/73)*21+Math.sin(y/25)*4+y*.23;
 let strength=sizeClamp((560-Math.hypot(x*.72,y))/200,0,1);
 elevation=lerp(elevation,sizeClamp((coast-x)/140,-.7,.7),mix(strength));
 let anchored=false;
 for(let i=1;i<5;i++){
  const [,ax,ay]=waypoints[i],d=Math.hypot(x-ax,y-ay)+rough*50;
  if(d<210){elevation=Math.max(elevation,(210-d)/310);biome=i;anchored=true;break;}
 }
 if(elevation<0)return {id:5,level:elevation};
 if(elevation<.047)return {id:6,level:elevation};
 if(!anchored){
 const climate=noise(x,y,440,53),warm=noise(x,y,615,92);
 biome=e>.72?3:warm>.64?4:climate>.63?2:climate<.42?1:0;
 if(Math.hypot(x,y)<250)biome=0;
 }
 return {id:biome,level:elevation};
}
const trailY=x=>23+Math.sin(x/60)*11-x*.37;
function pathAt(x,y){return Math.abs(y-trailY(x))<5+noise(x,y,22,44)*4 && Math.abs(x)<320;}
function fresh(){return {p:{x:0,y:0},bag:{wood:0,stone:0,berries:0,arrows:0,provisions:0,cakes:0,stew:0,broth:0},trails:trailSave(),friends:[],builds:[],tools:{},gathered:0,spent:{},felled:{},hunted:{},entrances:{},expeditions:{},dungeon:null,room:null,island:null,torchLit:true,view:0,visited:[0],time:0};}
function load(){
 const r=Account.world;
 if(!r)return fresh();
 return {...fresh(),...r,trails:{...trailSave(),...r.trails},bag:{...fresh().bag,...r.bag}};
}
const state=load();state.journey=loadJourney(state.journey,state.p);seasonIndex=seasonAt(state.time);lowWater=tideLow(state.time);
const campChunks=new Map();
const blockRecipes=new Map(blueprints.filter(r=>r.tool).map(r=>[r.id,r]));
let nextBuildId=0;
function buildKey(x,y){return Math.floor(x/CH)+','+Math.floor(y/CH);}
function indexBuild(build){
 const key=buildKey(build.x,build.y);
 if(!campChunks.has(key))campChunks.set(key,new Set());
 campChunks.get(key).add(build);
}
for(const b of state.builds){
 indexBuild(b);
 const match=/^camp-(\d+)$/.exec(b.id);if(match)nextBuildId=Math.max(nextBuildId,Number(match[1])+1);
}
function nearbyBuilds(x,y,r){
 const found=[];
 for(let j=Math.floor((y-r)/CH);j<=Math.floor((y+r)/CH);j++){
  for(let i=Math.floor((x-r)/CH);i<=Math.floor((x+r)/CH);i++){
   const group=campChunks.get(i+','+j);if(group)for(const b of group)if(Math.abs(x-b.x)<=r&&Math.abs(y-b.y)<=r)found.push(b);
  }
 }return found;
}
function reclaimBlock(b){
 const r=blockRecipes.get(b.type),index=state.builds.indexOf(b);
 if(!r||index<0)return;
 state.builds.splice(index,1);const key=buildKey(b.x,b.y),group=campChunks.get(key);
 group.delete(b);if(!group.size)campChunks.delete(key);
 state.bag.wood+=r.wood;state.bag.stone+=r.stone;swingStart=t;miniAt=-10;
 say('Recovered '+recipeCost(r)+'.');
}
function save(){
 if(!playing)return;
 const snapshot={...state,equipped:selection,friends:state.friends.map(({id,x,y,kind,post,phase,stay})=>({id,x,y,kind,post,phase,stay}))};
 Account.saveWorld(snapshot);
}
function land(x,y){
 const isle=villageFor(state.island)?.isle;if(isle&&Math.abs(x-isle.x)<1500&&Math.abs(y-isle.y)<1500)return islandShape(x-isle.x,y-isle.y)<=1?{id:isle.kind==='sky'?0:6,level:.22}:{id:5,level:-.2};
 const base=surface(x,y);
 if((base.id===5||base.id===6)&&nearbyBuilds(x,y,15).some(b=>sqr(x-b.x,y-b.y)<15*15))return {id:6,level:.03};
 return base;
}
const starters=[
 [-55,-32,'oak'],[-72,-36,'birch'],[-83,-22,'oak'],[-99,30,'pine'],[-105,45,'oak'],[-120,49,'birch'],
 [64,-44,'oak'],[82,-48,'birch'],[71,57,'oak'],[88,69,'oak'],[102,65,'birch'],
 [-34,64,'pine'],[-50,71,'pine'],[-65,70,'birch'],[20,-68,'pine'],[37,-72,'pine'],[-6,-83,'oak'],
 [-29,7,'berries'],[32,14,'stone'],[43,13,'stone'],[-68,15,'berries'],[42,-39,'berries'],[-19,24,'bramble']
];
const starterAnimals=[[32,-18,3,11],[56,37,0,14]];
function isTree(type){return type==='oak'||type==='birch'||type==='pine';}
function fellTree(tree){
 state.felled[tree.id]=true;delete state.spent[tree.id];
 const c=cache.get(buildKey(tree.x,tree.y));
 if(c)c.objects=c.objects.filter(node=>node.id!==tree.id);
}
function classify(type){if(['oak','birch','pine','cactus'].includes(type))return 'wood';if(['stone','crag'].includes(type))return 'stone';return 'berries';}
function chunkWildlife(cx,cy,rnd){
 const x0=cx*CH,y0=cy*CH;
 const fauna=[];
 function addAnimal(x,y,kind,i){fauna.push({id:cx+','+cy+'a'+i,homeX:x,homeY:y,x,y,kind,s:species[kind],phase:rnd(i,29)*7,face:1,moving:false});}
 for(const [x,y,kind,id] of starterAnimals){
  if(Math.floor(x/CH)===cx&&Math.floor(y/CH)===cy)addAnimal(x,y,kind,id);
 }
 if(!fauna.length&&rnd(0,81)<.74){
  const x=x0+rnd(0,22)*CH,y=y0+rnd(0,23)*CH;
  if((Math.abs(x)>=108||Math.abs(y)>=76)&&!townAt(x,y)){
   const options=habitatFauna[land(x,y).id];
   addAnimal(x,y,options[Math.floor(rnd(0,24)*options.length)],0);
  }
 }
 return fauna;
}
function makeChunk(cx,cy){
 const x0=cx*CH,y0=cy*CH,cv=document.createElement('canvas');cv.width=cv.height=CH;
 const g=cv.getContext('2d',{alpha:false}),objects=[],waves=[];
 const rnd=(i,k)=>hash(cx*103+i,cy*79+k,k+171);
 const tiles=[];
 // Sample climate on a coarse grid, then decorate at pixel resolution.
 const tile=4,N=CH/tile;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=x0+i*tile,y=y0+j*tile,at=land(x+2,y+2),v=noise(x,y,28,22)*.72+noise(x,y,10,71)*.28;
  const p=habitats[at.id].base,idx=Math.min(3,Math.floor(v*4));
  let col=p[idx];
  if(at.id===5)col=at.level>-.027?'#a6d5c6':at.level>-.07?'#83c7bf':at.level>-.16?'#64b2b5':p[Math.min(idx,1)];
  if(at.id===0&&pathAt(x,y))col=['#beac79','#c6b27e','#d2bc83','#d9c58b'][idx];
  if(at.id===3&&v>.56)col=v>.66?'#e4e6d4':'#d4d9ca';
  tiles.push(at.id);px(g,i*tile,j*tile,tile,tile,at.ice?'#9dbec5':col);
  seasonDecor(g,i*tile,j*tile,at,rnd(i+j*N,105));
 }
 function tileId(x,y){return tiles[Math.floor(y/tile)*N+Math.floor(x/tile)];}
 for(let i=0;i<390;i++){
  const x=Math.floor(rnd(i,2)*CH),y=Math.floor(rnd(i,3)*CH),b=tileId(x,y),v=rnd(i,4),wx=x+x0,wy=y+y0;
  if(b===5){if(v<.25){px(g,x,y,3+Math.floor(v*19),1,'#c8e5d653');if(v<.03)waves.push({x:wx,y:wy,phase:v*270});}continue;}
  if(b>=3&&b<=4||b===6){px(g,x,y,2+Math.floor(v*4),1,b===3?'#75828460':'#a48e6857');if(v>.95)px(g,x+2,y-1,3,1,'#fff4c172');continue;}
  if(b===0&&pathAt(wx,wy)){px(g,x,y,v>.65?2:1,1,v>.4?'#af996d':'#e1c994');continue;}
  if(v<.62){px(g,x,y,2,1,'#526e433c');px(g,x+2,y-1,1,2,'#57794166');if(v<.3)px(g,x-1,y-2,1,2,'#c9ce786e');}
  else if(v>.90){const flower=rnd(i,7)>.4?'#f4d477':'#f5ecd0';px(g,x,y,1,2,'#668245');px(g,x-1,y-1,2,2,flower);if(v>.96){px(g,x+3,y+2,1,2,'#62814a');px(g,x+3,y+1,2,1,flower);}}
  else px(g,x,y,2,1,'#baca777d');
 }
 function addNode(x,y,type,variant,id,b){
  if(insideEntrance(x,y,4,5)||trailReserved(x,y,1,1))return;
  if(isTree(type)){
   if(state.spent[id]>Date.now()){state.felled[id]=true;delete state.spent[id];}
   if(state.felled[id])return;
  }
  objects.push({x,y,type,variant,id,biome:b,resource:classify(type)});}
 for(let i=0;i<24;i++){
  const x=x0+rnd(i,11)*CH,y=y0+rnd(i,12)*CH,b=land(x,y).id;
  if(b===5||(Math.abs(x)<124&&Math.abs(y)<84)||(b===0&&pathAt(x,y)))continue;
  const forest=noise(x,y,63,71),v=rnd(i,13);let type;
  if(v<.16)type='stone';
  else if(b===3)type=v>.7?'crag':v>.5?'pine':null;
  else if(b===4)type=v>.72?'cactus':v>.64?'crag':null;
  else if(b===6)type=v>.93?'berries':null;
  else if(v<.29)type='berries';
  else if(forest>(b===1?.3:.43))type=v>.72?'pine':v>.54?'oak':'birch';
  if(type==='berries'&&i%4===0)type='bramble';
  if(type)addNode(x,y,type,Math.floor(v*16000),cx+','+cy+'n'+i,b);
 }
 for(const [i,[x,y,type]] of starters.entries())if(Math.floor(x/CH)===cx&&Math.floor(y/CH)===cy)addNode(x,y,type,i*13,'start'+i,land(x,y).id);
 const fauna=chunkWildlife(cx,cy,rnd);
 return {cx,cy,cv,objects,fauna,waves};
}
let chunks=[],chunkBounds='',W,H,zoom=3,cam={...state.p},vX=0,vY=0,face=1,back=false,vertical=1,stride=0,point=null,t=0,clock=0,current=land(state.p.x,state.p.y).id,selection=equipment().some(item=>item.slot===state.equipped)?state.equipped:'hand',near=null,muted=true,audio=null,noticeTimer;
const keys=new Set(),bonded=new Set(state.friends.map(f=>f.id));
state.friends.forEach(f=>{f.s=species[f.kind]||species[0];f.phase=f.phase||0;});
const views=['Trail','Panorama','Close'];
function resize(){
 const rect=world.getBoundingClientRect(),small=rect.width<600;
 const index=views[state.view]?state.view:0;
 zoom=(small?[1.65,1.3,2.2]:[2.25,1.65,3])[index];
 const width=Math.max(1,Math.ceil(rect.width/zoom)),height=Math.max(1,Math.ceil(rect.height/zoom));
 if(W!==width||H!==height){W=width;H=height;world.width=W;world.height=H;chunkBounds='';}
 $('viewName').textContent='View · '+views[index];
}
function changeView(){state.view=(state.view+1)%views.length;resize();save();}
function stream(){
 if(state.island){chunks=[];return;}
 const l=Math.floor((cam.x-W/2-64)/CH),r=Math.floor((cam.x+W/2+64)/CH),u=Math.floor((cam.y-H/2-64)/CH),b=Math.floor((cam.y+H/2+82)/CH),key=[l,r,u,b].join('/');
 if(chunkBounds===key)return;chunkBounds=key;chunks=[];
 const keep=new Set();
 for(let j=u;j<=b;j++)for(let i=l;i<=r;i++){const id=i+','+j;keep.add(id);let c=cache.get(id);if(!c){c=makeChunk(i,j);cache.set(id,c);}chunks.push(c);}
 if(cache.size>Math.max(64,chunks.length*2))for(const id of cache.keys())if(!keep.has(id))cache.delete(id);
}
function say(msg){$('notice').textContent=msg;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,2800);}
function ping(freq){if(!audio||muted)return;const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.07,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.15);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.16);}
function target(slot='hand'){
 let best=null,d=25;
 function check(o){const next=distance(o,state.p);if(next<d){best=o;d=next;}}
 const all=slot==='hand';
 if(supplyTarget&&(all||slot===supplyTarget.resource)&&readyNode(supplyTarget,supplyKind())&&distance(state.p,supplyTarget)<=22)return supplyTarget;
 if(all||slot==='torch'){
  const door=nearbyBuilds(state.p.x,state.p.y,25).find(b=>b.type==='house'&&Math.abs(state.p.x-b.x)<=12&&state.p.y>=b.y&&state.p.y-b.y<=22);
  if(door)return door;
  const mouth=dungeonLandmarks.find(m=>Math.abs(m.x-state.p.x)<=17&&Math.abs(m.y+4-state.p.y)<=16);
  if(mouth)return mouth;
  for(const o of communityActors())if(!o.scenery&&(o.type!=='cottage'||o.variant===1)&&distance(o,state.p)<20)check(o);
  for(const o of trailPlaces)if(placeVisible(o)&&distance(o,state.p)<16)check(o);
 }
 for(const c of chunks){
  if(Math.abs((c.cx+.5)*CH-state.p.x)>CH/2+30||Math.abs((c.cy+.5)*CH-state.p.y)>CH/2+30)continue;
  for(const n of c.objects)if(n.type!=='bramble'&&(all||n.resource===slot)&&!(state.spent[n.id]>Date.now()))check(n);
  if(all||slot==='berries')for(const a of c.fauna)if(isWild(a))check(a);
 }
 for(const b of nearbyBuilds(state.p.x,state.p.y,25)){
  const block=blockRecipes.get(b.type);
  if(!block){if((all&&b.type!=='house')||(slot==='torch'&&b.type==='bed'))check(b);continue;}
  if(slot!==block.tool)continue;
  const forward=vertical?vertical*(b.y-state.p.y):face*(b.x-state.p.x);
  if(forward>=-2)check(b);
 }
 if(all)for(const f of state.friends)if(!best||distance(f,state.p)<10)check(f);
 return best;
}
function actionText(o){
 if(o.community)return communityActionText(o);
 if(o.type==='trail'&&(o.id==='fall'||o.id==='cave'))return 'Inspect '+o.name+' · Level '+entryRequirement(grottoPlan);
 if(o.type==='trail')return o.id==='lost'?'Call Copperbell':'Inspect '+o.name;
 if(o.type==='wingDoor')return o.wing?'Enter '+o.wing+' room':'Return to main room';
 if(o.type==='display')return 'Arrange relic shelf';
 if(o.type==='sign')return o.label||'Name trail sign';
 if(o.type==='garden')return 'Tend garden';
 if(o.type==='dungeon')return o.dungeon.name+' · Level '+entryRequirement(o.dungeon);
 if(o.s)return selection==='berries'?'Offer '+o.s.cost+' berries · '+o.s.name:'Meet '+o.s.name;
 if(o.type==='chest')return 'Open storage chest';
 if(blockRecipes.has(o.type))return 'Reclaim '+blockRecipes.get(o.type).name.toLowerCase();
 if(o.type==='house')return 'Enter timber cabin';
 if(o.type==='door')return 'Step outside';
 if(o.type==='bench')return 'Use workbench';
 if(o.type==='bed')return 'Sleep until dawn';
 if(o.type==='lantern')return o.unlit?'Light lantern':'Extinguish lantern';
 if(o.resource)return {wood:'Gather wood',stone:'Gather stone',berries:'Pick berries'}[o.resource];
 return o.type==='fire'?'Tend campfire':state.friends.some(f=>f.post===o.id)?'Recall companion':'Assign a forager';
}
function interact(slot=selection){
 if(dodgeMotion||$('panel').open||passage)return;
 if(activeDungeon){
  if(slot==='sword'){swingSword();return;}if(slot==='bow'){fireBow();return;}
  if(slot==='hand'&&!dungeonTarget()&&meleeFoe('hand'))return;
  dungeonUse();return;
 }
 if(currentCabin){roomAction();return;}
 if(slot==='build'){if(blueprint)placeStructure();else buildMenu();return;}
 if(slot==='sword'){swingSword();return;}
 if(slot==='bow'){fireBow();return;}
 if(slot==='hand'&&meleeFoe('hand'))return;
 const o=target(slot);if(!o){if(slot==='hand'&&closestPrint()){say(closestPrint().name+' tracks cross the trail.');return;}if(slot==='torch'){toggleTorch();return;}say(slot==='hand'?'Move closer to wildlife or supplies.':'Move closer to '+slot+' or select Free hand.');return;}
 if(o.community){communityUse(o);return;}
 if(o.type==='trail'){trailAction(o);return;}
 if(o.type==='garden'){gardenMenu(o);return;}
 if(o.type==='sign'){pinMenu(o);return;}
 if(o.s){
  if(slot==='berries')befriend(o);else animalMenu(o);return;
 }else if(o.type==='dungeon'){enterDungeon(o);return;}
 else if(o.resource){const n=o.resource==='wood'?(slot==='wood'&&state.tools.axe?5:3):o.resource==='stone'&&slot==='stone'&&state.tools.pick?4:2;
 if(slot==='wood'||slot==='stone')swingStart=t;state.bag[o.resource]+=n;state.gathered+=n;if(isTree(o.type)){fellTree(o);gainXp('tree');}else{state.spent[o.id]=Date.now()+35000;if(o.resource==='stone')gainXp('stone');}say('+'+n+' '+o.resource);}
 else if(o.type==='chest'){openChest(o);return;}
 else if(blockRecipes.has(o.type)){reclaimBlock(o);}
 else if(o.type==='house'){enterCabin(o);return;}
 else if(o.type==='bed'){startBedSleep();return;}
 else if(o.type==='lantern'){o.unlit=!o.unlit;say(o.unlit?'Lantern extinguished.':'Lantern lit.');}
 else if(o.type==='fire'){campfireMenu(o);return;}
 else{const worker=state.friends.find(f=>f.post===o.id);if(worker){worker.post=null;say(worker.s.name+' is following you.');}else{const f=state.friends.find(f=>f.post==null);if(!f){say('Befriend a creature to staff this post.');return;}f.post=o.id;say(f.s.name+' is foraging.');}}
 ping(480);hud();save();
}
function hud(){
 updateMeters();updateQuickActions();
 for(const k of ['wood','stone','berries','arrows'])$(k).textContent=state.bag[k];
 const quests=[['Gather supplies',state.gathered>0],['Befriend a creature',state.friends.length>0],['Build a campfire',state.builds.some(b=>b.type==='fire')]];
 quests.forEach(([label,done],i)=>{const el=$('q'+(i+1));el.textContent=label;el.classList.toggle('done',done);});
 world.classList.toggle('aiming',selection==='bow'&&!currentCabin);
 const item=equipment().find(e=>e.slot===selection);
 $('barlabel').textContent=item?.name||'Free hand';document.querySelectorAll('[data-slot]').forEach(el=>{el.classList.toggle('selected',el.dataset.slot===selection);el.classList.toggle('locked',['sword','bow','torch'].includes(el.dataset.slot)&&!state.tools[el.dataset.slot]);});
}
let jumpHeight=0,jumpSpeed=0,landing=null,swingStart=-10,lastSword=-10;
function jump(){
 if(dodgeMotion||passage)return;
 if(!$('panel').open&&!passage&&!activeDungeon&&!currentCabin&&current===3&&jumpHeight>2&&state.trails.gear.glider){launchGlider();return;}
 if($('panel').open||jumpHeight>0||jumpSpeed>0||(!currentCabin&&!activeDungeon&&current===5))return;
 jumpSpeed=88;landing={...(state.dungeon||state.room||state.p)};ping(330);
}
function swingSword(){
 if(!state.tools.sword){recipeMenu();return;}
 if(t-lastSword<.32)return;
 lastSword=swingStart=t;ping(225);
 meleeFoe('sword');if(activeDungeon)return;
 let cut=0,scared=0;
 function inReach(o){const dx=o.x-state.p.x,dy=o.y-state.p.y;
  return dx*dx+dy*dy<25*25&&(vertical?dy*vertical:dx*face)>=-3;}
 for(const c of chunks){
  for(const n of c.objects)if(n.type==='bramble'&&!(state.spent[n.id]>Date.now())&&inReach(n)){
   state.spent[n.id]=Date.now()+35000;cut++;
  }
  for(const a of c.fauna)if(isWild(a)&&inReach(a)){
   const dx=a.x-state.p.x,dy=a.y-state.p.y,len=Math.hypot(dx,dy)||1;
   a.flee={start:t,x:dx/len,y:dy/len};scared++;
  }
 }
 if(cut){state.bag.wood+=cut;state.bag.berries+=2*cut;state.gathered+=3*cut;say('Thorns cleared · +'+cut+' wood, +'+2*cut+' berries');hud();save();}
 else if(scared)say('Wildlife scattered.');
}
function canStand(x,y,height=jumpHeight){
 if(activeDungeon)return dungeonCanStand(x,y);
 if(currentCabin)return roomCanStand(x,y);
 if(!canWalkCommunity(x,y))return false;
 if(glide>0&&height>0)return true;
 for(const b of nearbyBuilds(x,y,50)){
  if(occupiesWing(b,x,y))return false;
  if(b.type==='house'&&Math.abs(x-b.x)<19&&Math.abs(y-b.y)<8)return false;
  if(blockRecipes.has(b.type)&&Math.abs(x-b.x)<=8&&Math.abs(y-b.y)<=8)return false;
 }
 const cx=Math.floor(x/CH),cy=Math.floor(y/CH);
 for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){
  const c=cache.get(i+','+j);if(!c)continue;
  for(const n of c.objects){
   const dx=x-n.x,dy=y-n.y;
   if(Math.abs(dx)>17||Math.abs(dy)>8||n.resource==='berries'||state.spent[n.id]>Date.now())continue;
   if(height>=5&&n.type==='stone')continue;
   const rx=n.type==='crag'?16:n.resource==='stone'?6:4,ry=n.type==='crag'?7:3;
   if(dx*dx/(rx*rx)+dy*dy/(ry*ry)<1)return false;
  }
 }return true;
}
function slowAt(id){return id===5?.52:id===3?.82:1;}
let movementSpeed=0,forageTime=0,savedAt=0,uiAt=-1,miniAt=-10,miniX=Infinity,miniY=Infinity;
function update(dt){
 if(!playing)return;
 t+=dt;if(!currentCabin&&!activeDungeon){refreshTrailTerrain(state.time);stream();}
 if(passage){
  if(t-passage.start<.72)return;
  clearPassage();
 }
 if($('panel').open){tickFireside();tickBedSleep();tickRide();return;}
 fireside=null;bedScene=null;journeyRide=null;
 state.time+=dt;if(!tickSurvival(dt))return;
 forageTime+=dt;if(forageTime>=12){forageTime=0;const n=state.friends.filter(f=>f.post!=null).length;if(n){state.bag.berries+=n;hud();}}
 if(t-savedAt>4){savedAt=t;for(const key in state.spent)if(state.spent[key]<=Date.now())delete state.spent[key];save();}
 const p=state.dungeon||state.room||state.p;
 if(glide>0){if(canStand(p.x,p.y,0))landing={...p};glide=Math.max(0,glide-dt);jumpHeight=4+13*glide/6;if(!glide){jumpSpeed=-5;}}
 else if(jumpSpeed||jumpHeight){
  jumpHeight+=jumpSpeed*dt-150*dt*dt;jumpSpeed-=300*dt;
  if(jumpHeight<=0){jumpHeight=jumpSpeed=0;if(!currentCabin&&!activeDungeon)groundEffect(p.x,p.y,current===5?'water':'land');if(landing&&!canStand(p.x,p.y,0))Object.assign(p,landing);landing=null;}
  else if(canStand(p.x,p.y,0))landing={...p};
 }
 const previousX=p.x,previousY=p.y;
 if(dodgeMotion)moveDodge(p,dt);
 else{
  let {x:dx,y:dy}=movementDirection();
  if(point){dx=point.x-p.x;dy=point.y-p.y;if(Math.hypot(dx,dy)<3){point=null;dx=dy=0;}}
  const terrainSpeed=currentCabin||activeDungeon ? .85 : trailSpeed(current);
  const length=Math.hypot(dx,dy),speed=(running()?91:55)*terrainSpeed*(point?1:Math.min(1,length)),smooth=1-Math.exp(-dt*(length?13:22));
  vX=lerp(vX,length?dx/length*speed:0,smooth);vY=lerp(vY,length?dy/length*speed:0,smooth);
  const nextX=p.x+vX*dt,nextY=p.y+vY*dt;
  if(!jumpHeight&&length){
   if(currentCabin&&dy>0&&nextY>=42&&Math.abs(nextX)<9){if(!state.room.wing)leaveCabin();return;}
   if(!currentCabin&&!activeDungeon&&dy<0){
    const door=nearbyBuilds(p.x,p.y,16).find(b=>b.type==='house'&&Math.abs(nextX-b.x)<6&&p.y>=b.y+7&&nextY<=b.y+8);
    if(door){enterCabin(door);return;}
   }
  }
  if(canStand(nextX,p.y))p.x=nextX;
  if(canStand(p.x,nextY))p.y=nextY;
  // A trailhead or an older save may start inside a newly generated obstacle.
  if(!currentCabin&&!activeDungeon&&length&&!canStand(p.x,p.y)){p.x=nextX;p.y=nextY;}
  if(length){if(Math.abs(dx)>.04)face=Math.sign(dx);back=dy<0&&Math.abs(dy)>Math.abs(dx)*.55;vertical=Math.abs(dy)>Math.abs(dx)?Math.sign(dy):0;}
 }
 updateQuickActions();
 const travelled=Math.hypot(p.x-previousX,p.y-previousY);
 movementSpeed=dt>0?travelled/dt:0;footsteps(p,travelled);stride+=travelled*.22;
 if(!tickCombat(dt,p))return;
 if(activeDungeon){flyArrows(dt);updateDungeonView(p,dt);return;}
 if(currentCabin){
  if(t-uiAt>.12){uiAt=t;near=roomTarget();$('context').textContent=blueprint?usePrompt('Place '+blueprint.name):near?usePrompt(actionText(near)):selection==='torch'?usePrompt('Toggle torch'):'';refreshSkyHud();}
  return;
 }
 discoverPlace(state.island?'island:'+state.island:sectorId(p));
 const ahead=state.view===2?.10:.23;
 cam.x=lerp(cam.x,p.x+vX*ahead,1-Math.exp(-dt*5));cam.y=lerp(cam.y,p.y+vY*ahead-3,1-Math.exp(-dt*5));
 const id=land(p.x,p.y).id;if(current!==id||uiAt<0){current=id;if(!state.visited.includes(id))state.visited.push(id);}
 if(t-uiAt>.16||uiAt<0){const place=villageFor(state.island)?.isle||townAt(p.x,p.y);$('region').textContent=place?.name||habitats[id].name;}
 for(const c of chunks)for(const a of c.fauna){
  if(!isWild(a))continue;
  const fly=flies(a.s.form);
  const phase=t*(fly?.62:.32)+a.phase,active=fly||Math.sin(phase*.6)>-.2;
  const time=fly?phase:phase+1.6667*Math.sin(phase*.6);
  let x=a.homeX+Math.sin(time)*(fly?12:5),y=a.homeY+Math.cos(time*.8)*(fly?7:4);
  if(a.flee){const age=t-a.flee.start;if(age>=3)delete a.flee;else{const offset=24*Math.min(1,age*4,(3-age)/1.5);x+=a.flee.x*offset;y+=a.flee.y*offset;}}
  if(fly||a.s.form==='seal'||(land(x,y).id===5)===(a.kind===10)){a.face=Math.cos(time)<0?-1:1;a.x=x;a.y=y;}a.moving=active;
 }
 tickNaturalist();flyArrows(dt);
 state.friends.forEach((f,i)=>{if(f.stay&&!f.post){f.moving=false;return;}const post=f.post!=null?state.builds.find(b=>b.id===f.post):null;
 const aim=scoutAim(f)||(post?{x:post.x+12,y:post.y+4}:{x:p.x-16*face+Math.sin(i*2.4)*Math.sqrt(i)*10,y:p.y+7+Math.cos(i*2.4)*Math.sqrt(i)*9});
 const d=distance(f,aim);f.moving=d>3;
 if(d>3){f.face=aim.x>=f.x?1:-1;const step=Math.min(d,Math.max(100,d*4)*dt);f.x+=(aim.x-f.x)*step/d;f.y+=(aim.y-f.y)*step/d;}
 });
 if(t-uiAt>.16){uiAt=t;refreshRoute();near=target(selection);$('context').textContent=blueprint?usePrompt('Place '+blueprint.name)+(touchLayout?.matches?'':'  /  Esc · Cancel'):selection==='build'?usePrompt('Choose blueprint'):selection==='sword'?usePrompt('Swing trailblade'):selection==='bow'?aimPrompt():near?usePrompt(actionText(near)):selection==='torch'?usePrompt('Toggle torch'):'';$('coords').textContent='X '+Math.round(p.x)+'  /  Y '+Math.round(p.y);refreshSkyHud();}
}
const artCache=new Map();
function stamp(o){
 const spent=state.spent[o.id]>Date.now(),type=o.type,key=type+'/'+o.variant%8+'/'+spent+'/'+(o.biome===4);
 let cv=artCache.get(key);if(!cv){
 cv=document.createElement('canvas');cv.width=88;cv.height=86;const g=cv.getContext('2d');g.translate(42,75);
 const n={...o,spent,variant:o.variant%8};
 if(['oak','birch','pine'].includes(type))Art.tree(g,n);
 else if(type==='stone'||type==='crag')Art.rock(g,n);else Art.bush(g,n);
 artCache.set(key,cv);}
 ctx.drawImage(cv,-42,-75);
}
function drawMap(g,w,h,x,y,scale,step){
 const isle=villageFor(state.island)?.isle;
 for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step){
  const wx=x+(i-w/2)*scale,wy=y+(j-h/2)*scale,b=isle?null:surface(wx,wy);let color;
  if(isle)color=islandShape(wx-isle.x,wy-isle.y)>1?(isle.kind==='sky'?'#9bbac7':'#376b78'):(isle.kind==='sky'?'#99af78':'#83a99b');
  else if(b.ice)color='#b4d4da';else if(b.id===5&&b.level<-.16)color='#487e91';
  else if(b.id===0&&noise(wx,wy,65,71)>.55)color='#7d9957';else color=habitats[b.id].map;
  px(g,i,j,step,step,color);
 }
 for(const b of state.builds)if((b.island||null)===(state.island||null))px(g,(b.x-x)/scale+w/2,(b.y-y)/scale+h/2,2,2,'#f5c76f');
 if(!isle)for(const m of dungeonLandmarks){
  const mx=Math.round((m.x-x)/scale+w/2),my=Math.round((m.y-y)/scale+h/2);
  px(g,mx-3,my-3,7,6,'#293c38');px(g,mx-2,my-2,5,4,'#efce89');px(g,mx-1,my,3,3,'#293c38');
 }
 trailMapMarks(g,w,h,x,y,scale);supplyMapMark(g,w,h,x,y,scale);
 const mx=Math.round((state.p.x-x)/scale+w/2),my=Math.round((state.p.y-y)/scale+h/2);
 poly(g,[[mx,my-4],[mx-3,my+3],[mx,my+2],[mx+3,my+3]],'#273a33');poly(g,[[mx,my-2],[mx-2,my+2],[mx,my+1],[mx+2,my+2]],'#fff2ba');
}
function explorerMotion(swimming=false){
 const speed=Math.min(movementSpeed,Math.hypot(vX,vY));
 return {face,back,stride,swimming,moving:speed>3,vertical,jumpHeight,speed,running:running(),reduced:!!motionPreference?.matches,time:t};
}
function drawExplorer(swimming){
 if(dodgeMotion)BattleArt.evade(ctx,dodgeMotion,1-dodgeMotion.left/dodgeSpan,motionPreference?.matches);
 MotionArt.explorer(ctx,explorerMotion(swimming));
 if(['wood','stone','sword','build','bow','torch'].includes(selection)){
  const phase=selection==='torch'?(state.torchLit?2:-1):(t-swingStart)/.28;
  Art.heldTool(ctx,selection,face,vertical,jumpHeight,phase);
 }
}
function draw(){
 if(activeDungeon){renderDungeon();return;}
 if(currentCabin){renderCabin();return;}
 const l=Math.round(cam.x-W/2),u=Math.round(cam.y-H/2);
 ctx.save();ctx.translate(-l,-u);
 const sprites=[];
 const visible=o=>o.x>=l-35&&o.x<=l+W+35&&o.y>=u-8&&o.y<=u+H+78;
 const isle=villageFor(state.island)?.isle;
 if(isle)IslandArt.draw(ctx,isle,l,u,W,H,motionPreference?.matches?0:t);
 for(const c of chunks){
  ctx.drawImage(c.cv,c.cx*CH,c.cy*CH);
  const group=campChunks.get(c.cx+','+c.cy);
  if(group)for(const b of group)if(visible(b))sprites.push(b);
  for(const a of c.waves){const s=Math.sin(t*1.5+a.phase);if(s>.25)px(ctx,a.x+Math.round(s*2),a.y,4,1,'#c3e6db');}
  for(const n of c.objects)if(visible(n))sprites.push(n);
  for(const a of c.fauna)if(isWild(a)&&visible(a))sprites.push(a);
 }
 if(isle)sprites.push(...nearbyBuilds(cam.x,cam.y,Math.max(W,H)/2+78).filter(visible));
 else drawVillagePaths(ctx,visible);
 sprites.push(...communityActors().filter(visible));
 paintPrints(visible);drawFootsteps();paintAttackTells(state.journey.wild.foes,visible);sprites.push(...state.journey.wild.foes.filter(visible),...state.journey.wild.drops.filter(visible),...trailPlaces.filter(o=>placeVisible(o)&&visible(o)),...dungeonLandmarks.filter(visible),...state.friends.filter(visible),state.p);
 sprites.sort((a,b)=>a.y-b.y);
 for(const o of sprites){
  ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));
  if(o===state.p){
   if(current===5){disk(ctx,0,1,11,3,'#a6d4c5');disk(ctx,0,1,8,2,'#66adb0');}
   if(current===5&&state.trails.gear.sail){MotionArt.boat(ctx,explorerMotion());}
   else {drawExplorer(current===5);if(glide>0){ctx.translate(0,-jumpHeight);TrailArt.draw(ctx,'glider',t,{face});}}
  }else if(o.community){drawCommunityObject(o);}
  else if(o.monster||o.loot){drawCombatSprite(ctx,o);}
  else if(o.s){Art.animal(ctx,o,t,bonded.has(o.id));if(isNightWild(o)){px(ctx,5*(o.face||1),-10,2,2,'#edffb5');if(Math.sin(t*2+o.phase)>.1)px(ctx,-6,-14,1,1,'#a6edc7');}if(o.happyUntil>t){px(ctx,-3,-23,2,2,'#f4a5a0');px(ctx,0,-23,2,2,'#f4a5a0');px(ctx,-2,-21,3,1,'#f4a5a0');px(ctx,-1,-20,1,1,'#f4a5a0');}}else if(o.resource){
   const p=state.p;
   if(o.resource==='wood'&&o.type!=='cactus'&&Math.abs(o.x-p.x)<20&&o.y>p.y&&o.y-p.y<55)ctx.globalAlpha=.55;
   stamp(o);
  }else if(o.type==='dungeon')drawMouth(ctx,o);
  else if(o.type==='trail')trailSymbol(o);else if(o.type==='house')drawCabinExterior(o);else if(!renderNewBuild(ctx,o))Art.structure(ctx,o,t);
  ctx.restore();
 }
 drawSupplyMark();drawAimGuide();drawArrows();ghost();if(isle)IslandArt.atmosphere(ctx,isle,l,u,W,H,motionPreference?.matches?0:t);ctx.restore();
 lightScene(ctx,W,H,nightShade(),state.p.x-l+face*6,state.p.y-u-18-jumpHeight,58);worldFirelight(l,u);if(isle?.kind!=='reef')worldAtmosphere();
 if(t-miniAt>.5&&(Math.hypot(state.p.x-miniX,state.p.y-miniY)>2||miniAt<0)){
  miniAt=t;miniX=state.p.x;miniY=state.p.y;drawMap(mini,96,67,state.p.x,state.p.y,3,2);
 }
}
function menu(title,intro){
 clearAtlas?.();
 resetTouchControls();fireside=null;bedScene=null;journeyRide=null;$('panel').classList.remove('recipes','inventory','fireside','atlas');keys.clear();point=null;vX=vY=0;$('panelTitle').textContent=title;$('panelStatus').textContent='';
 const body=$('panelBody');body.replaceChildren();
 if(intro){const p=document.createElement('p');p.textContent=intro;body.append(p);}
 if(!$('panel').open)$('panel').showModal();return body;
}
function menuButton(body,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;body.append(b);}
function buildMenu(){recipeMenu('build');}
const destinations=new Map();
function destination(id){
 if(destinations.has(id))return destinations.get(id);
 const [,x,y]=waypoints[id];
 for(let r=0;r<=2800;r+=16)for(let j=0;j<(r===0?1:24);j++){
  const a=j*Math.PI/12,p={x:Math.round(x+Math.cos(a)*r),y:Math.round(y+Math.sin(a)*r)};
  if(land(p.x,p.y).id===id){destinations.set(id,p);return p;}
 }
 return null;
}
function travel(p,island=null){state.island=island;resetTouchControls();cancelDodge();glide=0;scout=null;clearPassage();if(activeDungeon){state.dungeon=null;syncDungeon();resetMotion();}footprints.length=0;stepDistance=0;if(currentCabin){state.room=null;syncCabin();}shots.length=0;jumpHeight=jumpSpeed=0;landing=null;blueprint=null;Object.assign(state.p,p);cam={...state.p};for(const f of state.friends)if(f.post==null&&!f.stay){f.x=p.x-12;f.y=p.y+4;}
 vX=vY=0;point=null;chunkBounds='';uiAt=-1;miniAt=-10;near=null;save();$('panel').close();}
function atlas(){
 const panelBody=menu(activeDungeon?activeDungeon.name+' · Map':state.island?villageFor(state.island).isle.name+' · Atlas':'World atlas','');
 const body=showAtlasMap(panelBody);
 trailAtlas(body);dungeonAtlas(body);
 const trails=document.createElement('h3');trails.textContent='Regional trailheads';body.append(trails);
 for(const id of [0,1,2,3,4,6,5]){const d=destination(id);if(d)menuButton(body,habitats[id].name,()=>roadTrip(habitats[id].name,d));}
 const cabin=state.builds.find(b=>b.type==='house');if(cabin)menuButton(body,'Return to cabin',()=>travel({x:cabin.x,y:cabin.y+16},cabin.island));
 if(cabin&&!currentCabin)menuButton(body,'Enter home cabin',()=>{
  travel({x:cabin.x,y:cabin.y+16},cabin.island);enterCabin(cabin,true);
 });
 if(state.builds.length)menuButton(body,'Return to camp',()=>travel({x:state.builds[0].x,y:state.builds[0].y+16},state.builds[0].island));
}
function guide(){controlsMenu();}
function choose(slot){
 blueprint=null;
 if(['sword','bow','torch'].includes(slot)&&!state.tools[slot]){recipeMenu();$('panelStatus').textContent='Craft the '+({bow:'Glade bow',sword:'Trailblade',torch:'Hand torch'}[slot])+' to equip it.';return;}
 selection=slot;hud();save();
}
document.querySelectorAll('[data-icon]').forEach(Art.icon);
document.querySelectorAll('[data-slot]').forEach(b=>bindTapAction(b,()=>choose(b.dataset.slot)));
$('notesButton').onclick=fieldNotes;$('minimap').onclick=atlas;$('guideButton').onclick=guide;$('close').onclick=()=>$('panel').close();
$('viewButton').onclick=changeView;$('skyForecast').onclick=showForecast;
$('bagButton').onclick=openBag;
$('supplyButton').onclick=firstCampMenu;
$('trailRoute').onclick=()=>{if(state.trails.supply)firstCampMenu();else pinMenu();};
bindTapAction($('quickEat'),quickEat);
bindTapAction($('dodgeAction'),dodge);
$('craftButton').onclick=()=>recipeMenu();
bindTapAction($('touchUse'),()=>interact());bindTapAction($('touchJump'),jump);
bindTouchControls();
$('journalHead').onclick=()=>{const open=$('tasks').hidden;$('tasks').hidden=!open;$('fold').textContent=open?'−':'+';$('journalHead').setAttribute('aria-expanded',String(open));};
if(innerWidth<=700)$('journalHead').click();
const iconSvg=(paths)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
function soundIcon(){$('sound').innerHTML=iconSvg('<path d="M3 9h4l5-4v14l-5-4H3z"/>'+(muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M15 8q5 4 0 8m3-11q8 7 0 14"/>'));$('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');}
$('sound').onclick=async()=>{try{audio=audio||new AudioContext();await audio.resume();muted=!muted;soundIcon();ping(620);}catch{say('Sound is unavailable in this browser.');}};
soundIcon();$('full').innerHTML=iconSvg('<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>');
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{say('Full screen is unavailable in this browser.');}};
const moveKeys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'];
addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(e.target?.matches?.('input, textarea, [contenteditable="true"]'))return;
 if(!playing||e.ctrlKey||e.metaKey||e.altKey||passage)return;
 if($('panel').open){
  if(k==='i'&&!e.repeat){e.preventDefault();if($('panel').classList.contains('inventory')&&$('panelTitle').textContent==='Explorer’s bag')$('panel').close();else openBag();}
  return;
 }
 if((k==='q'||k==='r')&&!e.repeat){e.preventDefault();if(k==='q')quickEat();else dodge();return;}
 if(k==='j'&&!e.repeat){e.preventDefault();fieldNotes();return;}
 if(k==='i'&&!e.repeat){e.preventDefault();openBag();return;}
 if(k===' '||e.code==='Space'){e.preventDefault();if(!e.repeat)jump();return;}
 if(moveKeys.includes(k)){e.preventDefault();keys.add(k);if(k!=='shift')point=null;return;}
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(k==='escape'&&blueprint){blueprint=null;say('Placement cancelled.');}else if(k==='f'&&selection==='torch'){toggleTorch();}else if(k==='v'&&!currentCabin){changeView();}else if(k==='c'){recipeMenu();}else if(k==='e'){interact();}else if(k==='m')atlas();else if(k==='b')buildMenu();else if(k==='?')guide();else if(/^[1-8]$/.test(k))choose(['hand','wood','stone','berries','build','sword','bow','torch'][Number(k)-1]);
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
world.onpointerdown=e=>{
 if(!playing||passage||$('panel').open||(stick.pointer!==null&&selection!=='bow'))return;
 const r=world.getBoundingClientRect();
 if(activeDungeon){
  const offset=dungeonCamera(),aim={x:offset.x+(e.clientX-r.left)*W/r.width,y:offset.y+(e.clientY-r.top)*H/r.height};
  if(selection==='bow'){fireBow(aim);return;}point=aim;return;
 }
 if(currentCabin){
  const f=roomFrame();
  point={x:sizeClamp(((e.clientX-r.left)*W/r.width-f.x)/f.scale,-73,73),y:sizeClamp(((e.clientY-r.top)*H/r.height-f.y)/f.scale,-35,43)};
  return;
 }
 const aim={x:Math.round(cam.x-W/2)+(e.clientX-r.left)*W/r.width,y:Math.round(cam.y-H/2)+(e.clientY-r.top)*H/r.height};
 if(selection==='bow'){fireBow(aim);return;}
 if(selection==='hand'){
  let nearest=null,best=12;
  function check(a){const d=distance(aim,aimPoint(a));if(d<best&&distance(a,state.p)<28){nearest=a;best=d;}}
  for(const c of chunks)for(const a of c.fauna)if(isWild(a))check(a);
  for(const f of state.friends)check(f);
  if(nearest){animalMenu(nearest);return;}
 }
 point=aim;
};
function pauseInputs(){resetTouchControls();keys.clear();point=null;vX=vY=0;save();}
addEventListener('blur',pauseInputs);
addEventListener('pagehide',pauseInputs);
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)pauseInputs();});
addEventListener('resize',()=>{resetTouchControls();resize();});
if(typeof ResizeObserver==='function')new ResizeObserver(()=>resize()).observe(world);
let last=performance.now();function frame(now){const dt=Math.min(.055,(now-last)/1000);last=now;if(playing){update(dt);draw();drawPassage();}requestAnimationFrame(frame);}
setupDungeonLandmarks();setupTrails();setupTrials();setupSettlements();syncCabin();syncDungeon();resize();hud();refreshSkyHud();startExplorer();requestAnimationFrame(frame);
