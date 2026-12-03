'use strict';

const villages=[
 {kind:'sky',name:'Kestrel Vale',x:-375,y:210,ride:'Balloon',isle:{kind:'sky',name:'Cloudrest Isle',x:29000,y:-34000},survey:'Wind chimes',keeper:'Lio',lore:'Listen for the third note. When the west chime answers, our pilot can catch the rising wind.'},
 {kind:'reef',name:'Reedglass Quay',x:465,y:170,ride:'Diving bell',isle:{kind:'reef',name:'Pearlwake Atoll',x:-36000,y:33000},survey:'Moonpearl shell',keeper:'Neri',lore:'This reef grew around a drowned island. The glass dome keeps our little landing dry, even at high tide.'}
];
const villageJobs=[
 {id:'rigging',town:'sky',name:'Anya',role:'Windwright',style:1,title:'Mend the balloon cradle',greet:'The cradle creaks every time the balloon rises. I need six lengths of wood for a new frame.',lore:'Those stripes on the balloon tell me which way the basket is turning, even in fog.',need:{wood:6},reward:{arrows:8,berries:3}},
 {id:'chimes',town:'sky',name:'Tavi',role:'Weatherkeeper',style:0,title:'The missing wind note',greet:'I used to hear three chimes from Cloudrest. Will you ride up and listen for the quiet one?',lore:'The chimes hang east of the island landing. The low note carries all the way down to my roof.',reward:{cakes:2,stone:6}},
 {id:'pantry',town:'reef',name:'Mara',role:'Dock cook',style:4,title:'Supper at the quay',greet:'The divers brought back enough for supper. Four berries would make a fine glaze. Can you spare them?',lore:'My first stew was so salty even the gulls walked away. A handful of berries does wonders.',need:{berries:4},reward:{stew:1,provisions:3}},
 {id:'pearl',town:'reef',name:'Orrin',role:'Tide reader',style:3,title:'A light below the tide',greet:'They say the moonpearl has opened. Take the bell to Pearlwake and record what you see.',lore:'Look east of the bell for a shell the color of lilac. Leave the pearl there. A sketch is all I need.',reward:{broth:2,arrows:6}}
];
const wayfarers=[
 ['Bess','I sew wind flags. The pilot at Kestrel Vale always saves me the first scrap of bright cloth.'],
 ['Perrin','I saw a whole garden under the sea. Ask for the diving bell at Reedglass Quay.'],
 ['Rui','When a job takes me far from home, I keep the giver’s name in my field notes.'],
 ['Edda','I came here for stew and stayed to watch that curious little balloon go up.'],
 ['Sol','I walk from market to market. Tomorrow you might find someone else in my place.'],
 ['Ione','The diver says Pearlwake glows after sunset. One day I’ll ride the bell myself.']
];
const cottagePads=[[-47,-10],[0,-31],[44,-17],[-84,33],[6,61],[82,41]];
const allTowns=[...villages,willowWard,capital];
for(const v of villages){v.rx=124;v.ry=88;}
function homePads(v){return v.pads||(v===capital?courtHomePads:cottagePads);}
const itemWords={crowns:'crowns',wood:'wood',stone:'stone',arrows:'arrows',berries:'berries',provisions:'game meat',cakes:'trailcakes',stew:'hearth stew',broth:'sailor’s broth'};
function jobItems(items){return Object.entries(items).map(([key,n])=>n+' '+itemWords[key]).join(' and ');}
function villageFor(kind){return villages.find(v=>v.kind===kind);}
function islandShape(x,y){return (x/440)**2+(y/290)**2;}
function townAt(x,y,rx=0,ry=0){
 return allTowns.find(v=>Math.abs(x-v.x)<v.rx+rx&&Math.abs(y-v.y)<v.ry+ry);
}
function communityGround(x,y){
 const v=townAt(x,y);
 if(v&&((x-v.x)/v.rx)**2+((y-v.y)/v.ry)**2<1)return {id:v.kind==='reef'?6:0,level:.22};
 return null;
}
function setupSettlements(){
 const willow=placeById('village');willowWard.x=willow.x;willowWard.y=willow.y+70;
 for(const v of allTowns){
  const key='town-'+v.kind,previous=state.trails.anchors[key];
  if(previous){Object.assign(v,previous);continue;}
  const origin={x:v.x,y:v.y};
  for(let i=0;;i++){
   const ring=Math.ceil(i/8),angle=i*Math.PI/4;
   const x=origin.x+Math.round(113*ring*Math.cos(angle)),y=origin.y+Math.round(91*ring*Math.sin(angle));
   if(nearbyBuilds(x,y,v.rx+12).length||[...trailPlaces,...dungeonLandmarks].some(o=>(v!==willowWard||o!==willow)&&Math.abs(o.x-x)<v.rx+8&&Math.abs(o.y-y)<v.ry+8)||allTowns.some(o=>o!==v&&state.trails.anchors['town-'+o.kind]&&Math.abs(o.x-x)<o.rx+v.rx&&Math.abs(o.y-y)<o.ry+v.ry))continue;
   v.x=x;v.y=y;state.trails.anchors[key]={x,y};break;
  }
 }
 // Old villages keep their saved centres. Place any new peripheral homes clear of player builds.
 for(const v of allTowns){
  const planned=v===capital?courtHomePads:v===willowWard?[[-56,-17],[-5,-22],[48,-17],[-46,27],[46,28]]:cottagePads;
  v.pads=[];
  for(const [index,[dx,dy]] of planned.entries()){
   const id='home-'+v.kind+'-'+index,saved=state.trails.anchors[id];
   if(saved){v.pads.push([saved.x-v.x,saved.y-v.y]);continue;}
   let at=[dx,dy];
   for(let i=0;i<160;i++){
    const r=Math.ceil(i/8)*10,a=i*Math.PI/4,x=dx+Math.round(Math.cos(a)*r),y=dy+Math.round(Math.sin(a)*r);
    if(nearbyBuilds(v.x+x,v.y+y,32).length||v.pads.some(([hx,hy])=>Math.abs(hx-x)<34&&Math.abs(hy-y)<18))continue;
    at=[x,y];break;
   }
   v.pads.push(at);state.trails.anchors[id]={x:v.x+at[0],y:v.y+at[1]};
  }
 }
}
function canWalkCommunity(x,y){
 const v=villageFor(state.island);
 if(v)return islandShape(x-v.isle.x,y-v.isle.y)<=1;
 const town=townAt(x,y);
 if(town===capital&&courtBuildings.some(([, ,dx,dy,rx,ry])=>Math.abs(x-capital.x-dx)<=rx&&Math.abs(y-capital.y-dy)<=ry))return false;
 return !town||homePads(town).every(([dx,dy])=>Math.abs(x-town.x-dx)>14||Math.abs(y-town.y-dy)>5);
}
function islandReserved(x,y,rx,ry){
 const v=villageFor(state.island);if(!v)return false;
 return islandOutposts(v).some(o=>Math.abs(o.x-x)<rx+16&&Math.abs(o.y-y)<ry+12)||[[-43,16],[43,-8],[-2,-18]].some(([dx,dy])=>Math.abs(x-v.isle.x-dx)<rx+12&&Math.abs(y-v.isle.y-dy)<ry+10);
}
function visitorAt(post,index,dx,dy){
 const day=dayClock(state.time).day,week=Math.floor((day-1)/wayfarers.length),offset=Math.floor(Art.hash(43,week)*wayfarers.length),person=(day+offset+index*2)%wayfarers.length;
 const [name,story]=wayfarers[person],phase=t*.35+index*2;
 return {community:true,type:'villager',visitor:true,name,role:'Traveling visitor',story,style:person,
  x:post.x+dx+Math.sin(phase)*9,y:post.y+dy+Math.sin(phase*2)*2,face:Math.cos(phase)>=0?1:-1,moving:Math.abs(Math.cos(phase))>.25};
}
function communityActors(){
 const here=villageFor(state.island);
 if(here){
  const o=here.isle;
  return [...islandOutposts(here),
   {community:true,type:'voyage',v:here,x:o.x-43,y:o.y+16},
   {community:true,type:'survey',v:here,x:o.x+43,y:o.y-8},
   {community:true,type:'villager',name:here.keeper,role:here.kind==='sky'?'Chime tender':'Reef watcher',chart:here,story:here.lore,style:here.kind==='sky'?2:5,x:o.x-2,y:o.y-18}
  ];
 }
 const out=[];
 for(const v of allTowns){
  for(const [variant,[x,y]] of homePads(v).entries())out.push({community:true,type:'cottage',v,variant,x:v.x+x,y:v.y+y});
 }
 for(const [i,v] of villages.entries()){
  out.push({community:true,type:'voyage',v,x:v.x+48,y:v.y+21});
  for(const [n,job] of villageJobs.filter(j=>j.town===v.kind).entries()){
   out.push({community:true,type:'villager',name:job.name,role:job.role,job,style:job.style,x:v.x+(n?15:-38),y:v.y+(n?-2:11)});
  }
  out.push(visitorAt(v,i,-4,30));
 }
 out.push(visitorAt(placeById('village'),2,25,5),...kingdomActors());
 return out;
}
function drawVillagePaths(g,visible){
 for(const v of allTowns){
  if(!visible({x:Math.max(v.x-v.rx,Math.min(v.x+v.rx,cam.x)),y:Math.max(v.y-v.ry,Math.min(v.y+v.ry,cam.y))}))continue;
  if(v===capital){drawCourtSquare(g);continue;}
  const pale=v.kind==='sky'?'#c6b984':'#e4cd97',edge=v.kind==='sky'?'#b2a475':'#c6b184';
  disk(g,v.x,v.y+9,66,18,edge);disk(g,v.x,v.y+8,64,16,pale);
  for(const [dx,dy] of homePads(v)){
   g.beginPath();g.moveTo(v.x+dx,v.y+dy+2);g.lineTo(v.x+dx*.75,v.y+9);g.lineTo(v.x,v.y+9);g.lineWidth=8;g.strokeStyle=pale;g.stroke();
  }
  for(let i=0;i<32;i++){const x=(Art.hash(i,21)-.5)*109,y=(Art.hash(i,76)-.5)*17;px(g,v.x+x,v.y+y+8,3,1,edge);}
 }
}
function drawCommunityObject(o){
 const anim=motionPreference?.matches?0:t;
 if(o.type==='royalBuilding'){TownArt.structure(ctx,o.art,o.variant,anim);return;}
 if(o.type==='temple'){drawMouth(ctx,{dungeon:tideTemple});return;}
 if(o.type==='discovery'){IslandArt.landmark(ctx,o.v.kind,o.index,anim);return;}
 if(o.type==='merchant'){VoyageArt.person(ctx,o.style,anim,1,false);px(ctx,-2,-31,5,5,'#6f5339');px(ctx,-1,-31,3,4,'#f6cf77');return;}
 if(o.type==='cottage'){TownArt.cottage(ctx,o.v.kind,o.variant);return;}
 if(o.type!=='villager'){VoyageArt.marker(ctx,o.v.kind,o.type==='voyage',anim);return;}
 VoyageArt.person(ctx,o.style,anim,o.face||1,o.moving&&!motionPreference?.matches);
 if(o.job&&state.trails.requests[o.job.id]!=='done'){
  const color=state.trails.requests[o.job.id]?'#b8eee4':'#ffdd85';
  px(ctx,-2,-32,5,8,'#544e44');px(ctx,0,-31,1,4,color);px(ctx,0,-26,1,1,color);
 }
}
function jobObjective(j){
 if(j.objective)return j.objective;
 if(j.need)return 'Bring '+jobItems(j.need)+' to '+j.name+'.';
 const v=villageFor(j.town);
 return 'Take the '+v.ride.toLowerCase()+' to '+v.isle.name+', inspect the '+v.survey.toLowerCase()+', then return to '+j.name+'.';
}
function talkTo(o){
 const j=o.job,body=menu(o.name+' · '+o.role,'');
 const row=bagElement('div','village-dialogue'),portrait=document.createElement('canvas');
 portrait.width=34;portrait.height=34;portrait.setAttribute('aria-hidden','true');
 const g=portrait.getContext('2d');px(g,0,0,34,34,'#354d49');disk(g,17,19,14,14,'#62766a');
 g.translate(16,32);VoyageArt.person(g,o.style,0,1,false);
 const jobs=state.trails.requests,stage=j&&jobs[j.id];
 const thanks={rigging:'Hear that? A quiet cradle. The pilot can take the balloon out again.',chimes:'Three notes after all! I’ll mark the little brass chime on my chart.',pantry:'There’s the glaze I remember. The divers ate every last spoonful.',pearl:'That blue flash tells me the reef is growing. Thank you for leaving the pearl in its shell.'};
 const greeting=stage==='done'?(j.thanks||thanks[j.id]):stage==='found'?'You’re back! Tell me what you saw.':j?j.greet:o.story;
 row.append(portrait,bagElement('p','',greeting));body.append(row);
 if(!j){if(o.chart)menuButton(body,'Open island chart',()=>islandGuide(o.chart));menuButton(body,'Say goodbye',()=>$('panel').close());return;}
 body.append(bagElement('h3','pocket-heading',j.title));
 if(stage!=='done')body.append(bagElement('p','',jobObjective(j)),bagElement('p','','Reward · '+jobItems(j.reward)));
 if(!stage)menuButton(body,'Accept job',()=>{if(!jobs[j.id]){jobs[j.id]='active';save();}talkTo(o);});
 else if(stage==='done')body.append(bagElement('p','','Completed · Reward received'));
 else menuButton(body,'Turn in job',()=>{
  if(!['active','found'].includes(jobs[j.id]))return;
  const ready=j.need?Object.entries(j.need).every(([key,n])=>state.bag[key]>=n):j.site?!!state.journey.seen['islesite:'+j.site]:j.id==='astrolabe'?!!state.expeditions[tideTemple.id]?.claimed:jobs[j.id]==='found';
  if(!ready){$('panelStatus').textContent=jobObjective(j);return;}
  for(const [key,n] of Object.entries(j.need||{}))state.bag[key]-=n;
  for(const [key,n] of Object.entries(j.reward)){if(key==='crowns')state.trails.crowns+=n;else state.bag[key]+=n;}
  jobs[j.id]='done';hud();save();talkTo(o);$('panelStatus').textContent=o.name+' gave you '+jobItems(j.reward)+'.';
 });
 menuButton(body,'Ask about this place',()=>{$('panelStatus').textContent=j.lore;});
}
function communityActionText(o){
 if(o.type==='merchant')return 'Trade with '+o.name;
 if(o.type==='temple')return 'Enter '+o.name+' · Level 7';
 if(o.type==='discovery')return 'Explore '+o.name;
 if(o.type==='villager')return 'Talk to '+o.name;
 if(o.type==='cottage')return 'Rest at the village inn';
 if(o.type==='survey')return 'Inspect '+o.v.survey;
 return (state.island?'Return by ':'Board the ')+o.v.ride.toLowerCase();
}
function communityUse(o){
 if(o.type==='merchant'){marketMenu(o.merchant);return;}
 if(o.type==='temple'){enterDungeon({...o,dungeon:tideTemple});return;}
 if(o.type==='discovery'){discoverIslandSite(o);return;}
 if(o.type==='cottage'){const body=menu(o.v.name+' inn','A quilt is folded at the foot of the guest bed. Travelers can stay here for free.');menuButton(body,'Sleep until dawn',()=>startBedSleep(true));return;}
 if(o.type==='villager'){talkTo(o);return;}
 const v=o.v;
 if(o.type==='survey'){
  const j=villageJobs.find(j=>j.town===v.kind&&!j.need),jobs=state.trails.requests;
  const body=menu(v.survey,v.kind==='sky'?'Two glass chimes ring together. A smaller brass chime answers a beat later.':'The shell opens an inch. Inside, a pale blue pearl flashes in time with the current.');
  if(jobs[j.id]==='active'){jobs[j.id]='found';save();}
  if(jobs[j.id]==='found')body.append(bagElement('p','','Observation recorded. Return to '+j.name+' in '+v.name+'.'));
  menuButton(body,'Step away',()=>$('panel').close());return;
 }
 const back=!!state.island,destination=back?v:v.isle;
 const body=menu(v.ride+' · '+destination.name,back?'The return ride is ready.':v.kind==='sky'?'Climb into the basket. The updraft leads to an island above the clouds.':'Seal the hatch. The bell descends to a domed landing on a submerged atoll.');
 menuButton(body,'Travel to '+destination.name,()=>rideTo(destination.name,v.kind,back,()=>{
  travel({x:destination.x+(back?49:-43),y:destination.y+(back?30:24)},back?null:v.kind);
  say('Arrived at '+destination.name+'.');
 }));
}
function communityJournal(){
 const body=menu('Village jobs','Talk to a resident with a gold mark to accept a job. Visit the same person to collect your reward.');
 for(const v of [...villages,capital]){
  body.append(bagElement('h3','pocket-heading',v.name),bagElement('p','',v===capital?'Royal market and court requests':v.ride+' to '+v.isle.name));
  for(const j of [...villageJobs,...royalJobs].filter(j=>j.town===v.kind)){
   const stage=state.trails.requests[j.id],status=stage==='done'?'Completed':stage==='found'?'Return to '+j.name:stage==='active'?jobObjective(j):'Speak to '+j.name;
   body.append(bagElement('p','',j.title+' · '+status));
  }
 }
}
