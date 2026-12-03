'use strict';
const seasons=['Spring','Summer','Autumn','Winter'];
function trailSave(){return {crowns:0,map:0,islandMap:0,quests:{},requests:{},observed:{},pins:[],pinSerial:0,cargo:{},meal:null,gear:{},goal:null,anchors:{}};}
function seasonAt(clock){return Math.floor((dayClock(clock).day-1)/3)%4;}
function tideLow(clock){return Math.cos(clock/DAY_SECONDS*4*Math.PI)>.15;}
let seasonIndex=0,lowWater=true,trailEpoch='',glide=0;
const trailPlaces=[
 ['map','Weathered map','parchment',-36,-55],['fork','Forked beech','fork',-95,6],['cairn','Riverbend cairn','cairn',-152,-24],['cache','Briarroot cache','cache',-122,-72],
 ['village','Willow Post','keeper',65,103],['lost','Copperbell','lost',-142,45],['dock','Shellstrand landing','boat',136,43],
 ['cave','Barnacle Hollow','cave',210,36],['fall','Veil Falls','waterfall',-172,111],['climb','Cloudcap ascent','lookout',106,-746],['summit','Cloudcap lookout','lookout',92,-886],
 ['isle','Lantern Key','beacon',353,-84],['isleCache','Mariner’s cache','cache',515,-164]
].map(([id,name,art,x,y])=>({id,name,art,type:'trail',x,y}));
function placeById(id){return trailPlaces.find(o=>o.id===id);}
function setupTrails(){
 for(const o of trailPlaces){
  const saved=state.trails.anchors[o.id];if(saved){Object.assign(o,saved);continue;}
  if(!nearbyBuilds(o.x,o.y,26).length)continue;
  const start={...o},biome=surface(o.x,o.y).id;
  for(let i=0;i<64;i++){
   const r=24+12*Math.floor(i/8),a=i*Math.PI/4,x=Math.round(start.x+r*Math.cos(a)),y=Math.round(start.y+r*Math.sin(a));
   if(surface(x,y).id===biome&&!nearbyBuilds(x,y,25).length&&!insideEntrance(x,y)&&!trailPlaces.some(p=>p!==o&&distance(p,{x,y})<22)){
    o.x=x;o.y=y;state.trails.anchors[o.id]={x,y};break;
   }
  }
 }
}
function trailGround(x,y){
 const community=communityGround(x,y);if(community)return community;
 if(x< -143&&x> -209&&y> -72&&y<94){
  const center=-162+Math.sin(y/22)*8-Math.max(y,0)*.28;
  const width=Math.min(5,(y+72)*.4);
  if(Math.abs(x-center)<width)return seasonIndex===3?{id:3,level:.1,ice:true}:{id:5,level:-.035};
 }
 if(x>-237&&x< -157&&y>67&&y<119){
  const lake=((x+197)/39)**2+((y-93)/24)**2;
  if(lake<1)return seasonIndex===3?{id:3,level:.2,ice:true}:{id:5,level:-.1};
 }
 if(x>121&&x<560&&y>-210&&y<75){
  const shore=Math.min(Math.hypot((x-353)/1.3,y+84)-26,Math.hypot((x-515)/1.2,y+164)-23);
  if(shore<0)return {id:shore< -6?0:6,level:.2};
  if(shore<12)return {id:5,level:-.02-shore*.01};
  if(x>135&&x<223&&Math.abs(y-(41-(x-135)*.06))<8)return lowWater?{id:6,level:.03}:{id:5,level:-.13};
 }
 return null;
}
function refreshTrailTerrain(clock){
 const season=seasonAt(clock),low=tideLow(clock),epoch=season+'/'+low;
 if(epoch===trailEpoch)return;
 seasonIndex=season;lowWater=low;trailEpoch=epoch;cache.clear();chunkBounds='';miniAt=-10;destinations.clear();
}
function placeVisible(o){
 if(o.id==='map')return !state.trails.map;
 if(o.id==='lost')return state.trails.quests.bell===1;
 if(o.id==='cache')return state.trails.map>=3;
 if(o.id==='isleCache')return state.trails.islandMap>0;
 return true;
}
function trailReserved(x,y,rx=0,ry=0){return islandReserved(x,y,rx,ry)||!!townAt(x,y,rx,ry)||trailPlaces.some(o=>Math.abs(x-o.x)<8+rx&&Math.abs(y-o.y)<6+ry);}
function trailSymbol(o){
 if(o.art==='lost'){Art.animal(ctx,{s:species[0],face:1,moving:false,phase:0},t,false);px(ctx,2,-7,2,3,'#f5c45d');return;}
 TrailArt.draw(ctx,o.art,t,{low:lowWater,opened:o.id==='cache'?state.trails.map===4:state.trails.islandMap===2,active:seasonIndex===0,sailing:false});
}
function bearing(a,b){
 const names=['east','southeast','south','southwest','west','northwest','north','northeast'];
 return names[(Math.round(Math.atan2(b.y-a.y,b.x-a.x)/(Math.PI/4))+8)%8];
}
function markGoal(o,name=o.name){state.trails.supply=null;supplyTarget=null;miniAt=-10;state.trails.goal={x:o.x,y:o.y,name,island:state.island||null};save();refreshRoute();}
function refreshRoute(){
 const el=$('trailRoute'),g=state.trails.goal;
 updateSupplyTarget();
 if(state.trails.supply&&!activeDungeon&&!currentCabin&&!state.island){el.hidden=false;el.textContent=supplyHint();return;}
 el.hidden=!g||!!activeDungeon||!!currentCabin||(g.island||null)!==(state.island||null);
 if(g&&!el.hidden){const n=Math.round(distance(g,state.p));el.textContent=g.name+' · '+(n<12?'here':bearing(state.p,g)+' '+n);}
}
function trailNotice(message){$('panel').close();hud();save();say(message);}
function trailAction(o){
 const a=state.trails;
 switch(o.id){
  case 'map':a.map=1;save();showMap();return;
  case 'fork':if(a.map===1){a.map=2;save();say('A cairn is carved into the west-facing branch.');}else say('The beech splits into two trunks above the trail.');return;
  case 'cairn':if(a.map===2){a.map=3;save();say('Three stones point northeast toward the barrow.');}else say('Flat river stones mark an old crossing.');return;
  case 'cache':if(a.map===3){a.map=4;state.bag.wood+=6;state.bag.stone+=4;state.bag.berries+=5;trailNotice('Cache found · 6 wood, 4 stone and 5 berries. The barrow arch is just east.');}else say('The cache is empty.');return;
  case 'village':villageMenu();return;
  case 'lost':a.quests.bell=2;save();say('Copperbell recognizes your whistle and heads back to Willow Post.');return;
  case 'dock':dockMenu();return;
  case 'isle':a.islandMap=Math.max(1,a.islandMap);save();showMap(true);return;
  case 'isleCache':if(a.islandMap===1){a.islandMap=2;state.bag.provisions+=4;state.bag.stone+=6;trailNotice('Mariner’s cache · 4 provisions and 6 stone.');}else say('The mariner’s cache is empty.');return;
  case 'cave':if(!lowWater){say('The barnacle line is submerged. Return around 06:00 or 18:00.');return;}enterGrotto(o);return;
  case 'fall':if(seasonIndex!==0){say('The passage behind the falls opens in spring.');return;}enterGrotto(o);return;
  case 'climb':if(!a.gear.rope){outfitter();return;}climbingWall();return;
  case 'summit':if(!a.gear.glider){outfitter();return;}launchGlider();return;
 }
}
function placeByIdPoint(id){const o=placeById(id);return {x:o.x,y:o.y+7};}
function showMap(island=false){
 const a=state.trails,stage=island?a.islandMap:a.map;
 const clues=island?['Sail to the beacon on Lantern Key.','From Lantern Key, sail northeast to the smaller crescent island. Search its stone cache.','The mariner’s cache is marked in your log.']:
 ['A rolled parchment lies northwest of the Mossfall trailhead.','From the parchment, go west and a little south to the beech with two trunks.','From the forked beech, head northwest to three stacked river stones.','From the cairn, head northeast. Search the buried cache just west of the barrow entrance.','Briarroot cache recovered. The old stone arch beside it leads underground.'];
 const body=menu(island?'The lantern chart':'The wayfarer’s map',clues[stage]);
 if(!stage){menuButton(body,'Back to field notes',fieldNotes);return;}
 const cv=document.createElement('canvas');cv.width=250;cv.height=100;cv.className='trail-chart';cv.setAttribute('aria-label',clues[stage]);
 if(island)paintSeaChart(cv);else TrailArt.chart(cv.getContext('2d'),250,100,Math.max(0,stage-1));body.append(cv);
 menuButton(body,'Back to field notes',fieldNotes);
}
function paintSeaChart(cv){
 const g=cv.getContext('2d');px(g,0,0,250,100,'#b9c6aa');
 for(let i=0;i<52;i++)px(g,Art.hash(i,9)*240,Art.hash(i,42)*96,5,1,'#8daaa0');
 for(const [x,y,r] of [[25,85,25],[118,58,15],[207,26,11]]){disk(g,x,y,r+3,r*.6+3,'#e5cb91');disk(g,x,y,r,r*.6,'#8eaa73');}
 for(let i=0;i<14;i++)px(g,36+i*12,81-i*4,4,1,'#79604e');
 g.fillStyle='#624f42';g.font='bold 10px monospace';g.fillText('LANDING',4,98);g.fillText('LANTERN KEY',81,79);g.fillText('CRESCENT',176,50);
}
function villageMenu(){
 const a=state.trails,body=menu('Willow Post','“I’m Wren, keeper of this post. If you have a moment on your travels, two things have gone missing.”');
 for(const [key,title,clue,wood,berries] of [
  ['bell','The missing Pipfern','Copperbell wears a brass bell. Check the grass southwest of the forked beech.',3,8],
  ['heirloom','The stonecutter’s locket','My grandmother tapped hollow stones in Briarroot Barrow. Try the western wall in its west chamber.',8,4]
 ]){
  const stage=a.quests[key]||0;body.append(bagElement('h3','pocket-heading',title),bagElement('p','',clue));
  if(stage===3){body.append(bagElement('small','','Request complete'));continue;}
  menuButton(body,stage===0?'Accept · '+title:stage===2?'Return to Wren · '+title:'Read clue · '+title,()=>{
   if(stage===2){a.quests[key]=3;state.bag.wood+=wood;state.bag.berries+=berries;hud();save();villageMenu();$('panelStatus').textContent='Wren gave you '+wood+' wood and '+berries+' berries.';}
   else if(stage===0){a.quests[key]=key==='heirloom'&&state.expeditions.barrow?.secretLoot?2:1;save();villageMenu();}
   else $('panelStatus').textContent=clue;
  });
 }
}
function dockMenu(){
 const body=menu('Shellstrand landing','Lantern Key lies northeast across the bay. A second island sits beyond its beacon. At low tide, a sandbar leads east to Barnacle Hollow.');
 if(state.trails.gear.sail)menuButton(body,'Launch sailboat',()=>rideTo('open water','boat',false,()=>{travel({x:165,y:6});say('Steer with the movement controls. Landing on shore docks the boat.');}));
 else menuButton(body,'Make a sailboat',outfitter);
}
const expeditionGear=[
 ['rope','Climbing rope',4,2,'Use at the Cloudcap ascent to reach the lookout.'],
 ['glider','Canvas glider',6,2,'Use at the lookout or press Jump again while airborne in the peaks. Steer as you descend.'],
 ['sail','Folding sailboat',10,3,'Unfolds on open water and docks when you reach land.']
];
function outfitter(){
 const body=menu('Expedition gear','Make travel gear from the materials in your bag.');
 for(const [id,name,wood,stone,detail] of expeditionGear){
  body.append(bagElement('p','',detail));const owned=state.trails.gear[id];
  const b=bagElement('button','',owned?name+' · packed':'Make '+name+' · '+wood+' wood, '+stone+' stone');body.append(b);b.disabled=!!owned;
  b.onclick=()=>{if(state.trails.gear[id])return;if(!affordable({wood,stone})){$('panelStatus').textContent='Need '+wood+' wood and '+stone+' stone.';return;}pay({wood,stone});state.trails.gear[id]=true;hud();save();outfitter();};
 }
}
function climbingWall(){
 const body=menu('Cloudcap ascent','Clip your rope into the three gold rings, one ledge at a time.');
 const cv=document.createElement('canvas');cv.width=168;cv.height=82;cv.className='trail-chart';body.append(cv);
 const holds=[[[27,57],[72,52],[127,61]],[[35,35],[82,37],[135,30]],[[32,15],[80,13],[123,16]]];
 const route=[1,2,0];let step=0;
 function paint(){
  const g=cv.getContext('2d');px(g,0,0,168,82,'#344b54');
  for(let i=0;i<67;i++)px(g,hash(i,4)*164,hash(i,9)*80,3+Math.floor(hash(i,23)*8),1,'#52696d');
  const line=[[73,81],...holds.slice(0,step).map((row,i)=>row[route[i]])];g.strokeStyle='#e2bc73';g.lineWidth=2;g.beginPath();
  line.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  holds.forEach((row,r)=>row.forEach(([x,y],i)=>{px(g,x-9,y,18,4,'#819691');px(g,x-8,y,16,1,'#c7cebb');if(i===route[r]){disk(g,x,y-4,3,3,r<=step?'#f6d480':'#b9a77b');px(g,x-1,y-5,3,3,'#4a5c5d');}}));
  const pos=line.at(-1);g.save();g.translate(pos[0],pos[1]);Art.explorer(g,1,true,0,false,false,-1,0);g.restore();
  cv.setAttribute('aria-label','Gold anchor on the next ledge is '+['left','middle','right'][route[step]]+'.');
 }
 const row=bagElement('div','trail-buttons');body.append(row);
 for(const [i,label] of ['Left','Middle','Right'].entries())menuButton(row,label+' hold',()=>{
  if(i!==route[step]){$('panelStatus').textContent='Loose rock. Your last anchor holds.';return;}
  if(++step===route.length){travel(placeByIdPoint('summit'));say('You reach the lookout. Use it to launch your glider.');return;}
  ping(420+step*80);paint();$('panelStatus').textContent=step+' / 3 anchors clipped.';
 });
 paint();
}
function launchGlider(){
 if(activeDungeon||currentCabin||!state.trails.gear.glider||glide>0)return;
 glide=6;jumpHeight=17;jumpSpeed=0;landing={...state.p};say('Gliding · steer until touchdown.');
}
function trailSpeed(id){
 const meal=state.trails.meal,boost=meal&&meal.until>state.time?meal.type:'';
 if(glide>0)return 2.15;
 if(id===5&&state.trails.gear.sail)return 1.70;
 if(id===3&&boost==='stew')return 1.18;
 if(id===5&&boost==='broth')return .88;
 return slowAt(id)*(boost==='cakes'?1.23:1);
}
function fieldNotes(){
 const a=state.trails,body=menu('Field notes',seasons[seasonIndex]+' · '+(lowWater?'low tide':'high tide')+' · Day '+dayClock(state.time).day);
 menuButton(body,'Supplies & first camp',firstCampMenu);
 menuButton(body,a.map?'Read the wayfarer’s map':'Find the meadow parchment',()=>showMap());
 if(a.islandMap)menuButton(body,'Read the lantern chart',()=>showMap(true));
 menuButton(body,'Creature sketchbook · '+wildRoster.filter(kind=>a.observed[kind]).length+' / '+wildRoster.length,sketchbook);
 menuButton(body,'Expedition gear',outfitter);
 menuButton(body,'Pins and trail signs',pinMenu);
 menuButton(body,'Village jobs & island routes',communityJournal);
 menuButton(body,'Willow Post requests',()=>{const b=menu('Village requests','Visit Wren at Willow Post, southeast of Mossfall trailhead.');for(const [k,title] of [['bell','The missing Pipfern'],['heirloom','The stonecutter’s locket']])b.append(bagElement('p','',title+' · '+(['Ask Wren',k==='bell'?'Search southwest of the forked beech':'Search the west wall of Briarroot Barrow','Return to Wren','Complete'][a.quests[k]||0])));menuButton(b,'Mark Willow Post',()=>{markGoal(placeById('village'));trailNotice('Willow Post marked.');});});
 if(a.meal&&a.meal.until>state.time)body.append(bagElement('p','',mealRecipes[a.meal.type].name+' · '+Math.ceil(a.meal.until-state.time)+' seconds remaining'));
}
function pinMenu(sign){
 const a=state.trails,body=menu(sign?'Trail sign':'Map pins',sign?'Name this sign to mark it in your atlas.':'Name your current position or follow a saved marker.');
 if(!activeDungeon&&!currentCabin){
  const input=document.createElement('input');input.type='text';input.maxLength=32;input.placeholder=sign?'Trail sign name':'Place name';input.setAttribute('aria-label',input.placeholder);
  if(sign)input.value=sign.label||'';body.append(input);
  menuButton(body,sign?'Save sign':'Pin this location',()=>{
   const name=(input.value||'').trim().slice(0,32);if(!name){$('panelStatus').textContent='Enter a place name.';return;}
   let pin=sign?a.pins.find(p=>p.sign===sign.id):null;
   if(!pin){pin={id:++a.pinSerial,x:sign?sign.x:Math.round(state.p.x),y:sign?sign.y:Math.round(state.p.y),sign:sign?.id};a.pins.push(pin);}
   pin.name=name;if(sign)sign.label=name;markGoal(pin);miniAt=-10;pinMenu(sign);
  });
 }
 for(const pin of a.pins){
  const row=bagElement('div','trail-buttons');body.append(row);
  menuButton(row,pin.name+' · '+pin.x+', '+pin.y,()=>{markGoal(pin);trailNotice('Following '+pin.name+'.');});
  menuButton(row,'Remove',()=>{a.pins=a.pins.filter(p=>p!==pin);if(a.goal?.x===pin.x&&a.goal?.y===pin.y)a.goal=null;const b=state.builds.find(b=>b.id===pin.sign);if(b)delete b.label;miniAt=-10;save();refreshRoute();pinMenu();});
 }
 if(a.goal)menuButton(body,'Clear active route',()=>{a.goal=null;save();refreshRoute();pinMenu();});
}
function trailMapMarks(g,w,h,x,y,scale){
 const mapPoint=o=>[Math.round((o.x-x)/scale+w/2),Math.round((o.y-y)/scale+h/2)];
 for(const o of state.island?islandOutposts(villageFor(state.island)):[]){const [xx,yy]=mapPoint(o);disk(g,xx,yy,2,2,o.type==='temple'?'#554469':'#efcb7c');}
 if(!state.island)for(const v of allTowns){const [xx,yy]=mapPoint(v);px(g,xx-2,yy-2,5,4,'#efdaaa');px(g,xx-3,yy-3,7,2,'#865b47');}
 for(const o of [...state.trails.pins,...(state.trails.goal?[state.trails.goal]:[])]){
  const [xx,yy]=mapPoint(o);px(g,xx,yy-5,1,6,'#333a36');px(g,xx+1,yy-5,4,3,'#f49d72');
 }
}
function trailAtlas(body){
 const row=bagElement('div','trail-buttons');body.append(row);
 menuButton(row,'Field notes',fieldNotes);menuButton(row,'Map pins',()=>pinMenu());
 if(state.island)menuButton(body,'Open island chart',()=>islandGuide(villageFor(state.island)));
 menuButton(body,'Crownreach · Royal market',()=>roadTrip(capital.name,{x:capital.x,y:capital.y+67}));
 for(const v of villages)menuButton(body,v.name+' · '+v.ride,()=>roadTrip(v.name,{x:v.x-24,y:v.y+15}));
 for(const id of ['village','dock','climb','fall']){const o=placeById(id);menuButton(body,o.name,()=>roadTrip(o.name,placeByIdPoint(id)));}
}
