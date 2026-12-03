'use strict';
const printTrail=[];
let nextWildTick=0,nextNightCall=0,scout=null;
function isNightWild(a){return a.kind===12||a.kind===13||a.kind===16;}
function nightOut(){const hour=dayClock(state.time).hour;return hour>=19||hour<5;}
function noteAnimal(a){
 const all=state.trails.observed,k=a.kind,region=land(a.x,a.y).id,day=dayClock(state.time).day;
 const entry=all[k]??={first:day,regions:[]};
 if(!entry.regions.includes(region))entry.regions.push(region);
 entry.last=day;save();
}
function sketchbook(){
 const body=menu('Creature sketchbook','Approach an animal with a free hand to sketch it. Your sketches record where and when you met.');
 const observed=state.trails.observed;
 function entryRow(kind,entry){
  const s=species[kind];if(!s)return;
  const row=bagElement('div','sketch-row'),cv=document.createElement('canvas');cv.width=46;cv.height=34;const g=cv.getContext('2d');g.translate(23,26);
  Art.animal(g,{s,kind:+kind,phase:0,face:1,moving:false},0,false);row.append(cv);
  const copy=bagElement('div','');copy.append(bagElement('strong','',s.name),bagElement('small','',entry.regions.map(i=>habitats[i].name).join(', ')+' · First seen on day '+entry.first),bagElement('small','',(isNightWild({kind})?'Active at night. ':'')+wildNotes[s.form]+' Likes berries ('+s.cost+') or provisions.'));row.append(copy);body.append(row);
 }
 for(const kind of wildRoster){if(observed[kind])entryRow(kind,observed[kind]);}
 const missing=wildRoster.filter(kind=>!observed[kind]);
 if(missing.length){
  body.append(bagElement('h3','pocket-heading','Still to find'));
  for(const kind of missing){
   const regions=habitatFauna.flatMap((kinds,i)=>kinds.includes(kind)?[habitats[i].name]:[]);
   body.append(bagElement('p','',species[kind].name+' · '+regions.join(', ')+(isNightWild({kind})?' · after dusk':'')));
  }
 }
 const archived=Object.keys(observed).map(Number).filter(kind=>species[kind]&&!wildRoster.includes(kind));
 if(archived.length){
  body.append(bagElement('h3','pocket-heading','Earlier sightings'));
  for(const kind of archived)entryRow(kind,observed[kind]);
 }
 menuButton(body,'Back to field notes',fieldNotes);
}
function companionAbility(a,body){
 const form=a.s.form;
 if(form==='shell'){
  menuButton(body,'Open travelling panniers',()=>{const chest=state.trails.cargo[a.id]??={contents:{}};chest.title=a.s.name+'’s panniers';openChest(chest);});return;
 }
 const aerial=flies(form);
 menuButton(body,aerial?'Scout a landmark':'Follow a scent',()=>{
  if(a.post||a.stay){$('panelStatus').textContent='Ask your companion to follow you first.';return;}
  let options;
  if(aerial)options=[...dungeonLandmarks.map(m=>({...m,name:m.dungeon.name})),...trailPlaces.filter(o=>placeVisible(o)&&!['map','lost'].includes(o.id))];
  else if(state.trails.quests.bell===1)options=[placeById('lost')];
  else options=chunks.flatMap(c=>c.fauna).filter(n=>isWild(n)&&!flies(n.s.form));
  const goal=options.filter(o=>distance(o,state.p)>12).sort((l,r)=>distance(l,state.p)-distance(r,state.p))[0];
  if(!goal){$('panelStatus').textContent='Try again farther along the trail.';return;}
  const name=goal.name||goal.s?.name||'Wildlife';markGoal(goal,name);
  scout={id:a.id,goal,until:state.time+45,aerial};
  if(!aerial)for(let n=1;n<=8;n++)addPrint(lerp(state.p.x,goal.x,n/9),lerp(state.p.y,goal.y,n/9),goal.x>=state.p.x?1:-1,'scent',name);
  trailNotice(a.s.name+(aerial?' circles above ':' follows the scent of ')+name+'.');
 });
}
function scoutAim(f){
 if(!scout||scout.id!==f.id||scout.until<state.time)return null;
 const g=scout.goal;return scout.aerial?{x:g.x+Math.cos(t*1.5)*10,y:g.y-5+Math.sin(t*1.5)*5}:{x:g.x-7,y:g.y+4};
}
function addPrint(x,y,face,material,name){
 if(printTrail.length>=100)printTrail.shift();printTrail.push({x,y,face,material,name,life:material==='snow'?38:material==='scent'?32:25});
}
function tickNaturalist(){
 if(t<nextWildTick)return;nextWildTick=t+.65;
 const nowNight=nightOut(),weather=skyAt(current,state.time).kind;
 for(let i=printTrail.length-1;i>=0;i--){const p=printTrail[i];p.life-=weather==='downpour'?4:weather==='rain'?1.8:.65;if(p.life<=0)printTrail.splice(i,1);}
 let called=false;
 for(const c of chunks)for(const a of c.fauna){
  if(!isWild(a)||distance(a,state.p)>115)continue;
  if(isNightWild(a)&&nowNight&&distance(a,state.p)<75)called=true;
  if(flies(a.s.form))continue;
  const region=land(a.x,a.y).id,kind=skyAt(region,state.time).kind;
  const material=region===3||seasonIndex===3?'snow':['rain','downpour'].includes(kind)?'mud':null;
  if(!material){a.lastPrint=null;continue;}
  if(!a.lastPrint||a.lastPrint.material!==material){
   for(let k=2;k>=0;k--)addPrint(a.x-k*4*a.face,a.y+(k%2),a.face,material,a.s.name);
   a.lastPrint={x:a.x,y:a.y,material};
  }else if(a.moving&&distance(a,a.lastPrint)>4){addPrint(a.x,a.y,a.face,material,a.s.name);a.lastPrint={x:a.x,y:a.y,material};}
 }
 if(called&&t>=nextNightCall){nextNightCall=t+10;ping(740);}
}
function paintPrints(visible){
 for(const p of printTrail)if(visible(p)){ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=Math.min(.85,p.life/9);TrailArt.draw(ctx,'tracks',t,{snow:p.material==='snow',face:p.face});if(p.material==='scent')px(ctx,1,-2,1,2,'#c8dc83');ctx.restore();}
}
function closestPrint(){return printTrail.findLast(p=>distance(state.p,p)<13);}
function seasonDecor(g,x,y,at,n){
 if(at.ice){px(g,x,y,4,1,'#b7ddea');return;}
 if(at.id>2)return;
 if(seasonIndex===3&&n>.12)px(g,x,y,5,2,'#d9e2d3');
 if(seasonIndex===2&&n>.32)px(g,x,y,3,2,n>.7?'#c88c50':'#c5aa63');
 if(seasonIndex===0&&n>.81)px(g,x,y,2,1,'#f3cbd1');
 if(seasonIndex===1&&n>.86)px(g,x,y,2,2,'#eed56c');
}
function gardenStage(o){if(!o.crop)return 0;return Math.min(3,1+Math.floor(Math.max(0,state.time-o.sown)/25));}
function gardenVisitor(o){
 if(gardenStage(o)<3||o.crop==='berries')return null;
 const owl=o.crop==='rosewort';if(owl!==nightOut())return null;
 const kind=owl?16:4,id='visitor-'+o.id+'-'+(o.cycle||0);
 const a={id,kind,s:species[kind],x:o.x+9,y:o.y-3,phase:0,face:1,moving:false,homeX:o.x,homeY:o.y};
 return isWild(a)?a:null;
}
function gardenMenu(o){
 const stage=gardenStage(o),body=menu('Garden plot',stage?('Growing '+o.crop+' · '+['','sprouts','in leaf','mature'][stage]):'Sunbells attract jays by day. Rosewort attracts owls after dusk. Berries grow food.');
 if(!stage){
  for(const crop of ['berries','sunbell','rosewort'])menuButton(body,'Sow '+crop+' · 1 berry',()=>{
   if(o.crop)return;if(state.bag.berries<1){$('panelStatus').textContent='Bring one berry for seed.';return;}
   state.bag.berries--;o.crop=crop;o.sown=state.time;o.cycle=(o.cycle||0)+1;hud();save();gardenMenu(o);
  });
 }else if(stage===3){
  const bird=gardenVisitor(o);if(bird)menuButton(body,'Observe visiting '+bird.s.name,()=>animalMenu(bird));
  menuButton(body,'Harvest '+o.crop,()=>{if(gardenStage(o)!==3)return;const n=o.crop==='berries'?6:2;state.bag.berries+=n;o.crop=null;trailNotice('Garden harvested · '+n+' berries and seeds.');});
 }else body.append(bagElement('p','','Matures in '+Math.ceil(50-(state.time-o.sown))+' seconds of world time.'));
}
const mealRecipes={
 cakes:{name:'Berry trailcakes',cost:{berries:3,wood:1},detail:'Move faster on land for 90 seconds.'},
 stew:{name:'Hearth stew',cost:{provisions:1,berries:1,wood:1},detail:'Keep a brisk pace on snowy mountain trails for 90 seconds.'},
 broth:{name:'Sailor’s broth',cost:{provisions:1,wood:1},detail:'Swim faster for 90 seconds.'}
};
function cookMenu(fire){
 const body=menu('Campfire cooking','Cook a meal here, then eat it from your bag when you need its effect.');
 for(const [key,r] of Object.entries(mealRecipes)){
  const cost=Object.entries(r.cost).map(([k,n])=>n+' '+k).join(', ');
  body.append(bagElement('p','',r.detail));menuButton(body,'Cook '+r.name+' · '+cost,()=>{
   if(fire.unlit||Object.entries(r.cost).some(([k,n])=>state.bag[k]<n)){$('panelStatus').textContent=fire.unlit?'Light the campfire first.':'Missing ingredients · '+cost;return;}
   for(const [k,n] of Object.entries(r.cost))state.bag[k]-=n;state.bag[key]++;hud();save();$('panelStatus').textContent=r.name+' packed · '+state.bag[key]+' in bag.';
  });
 }
}
function packedMeals(body){
 body.append(bagElement('h3','pocket-heading','Food'));
 let stocked=false;
 for(const [key,r] of Object.entries(rations))if(state.bag[key]>0){stocked=true;menuButton(body,'Eat '+r.name+' · '+state.bag[key]+'  (+'+r.hp+' HP, +'+r.hunger+' hunger)',()=>eatRation(key));}
 if(!stocked)body.append(bagElement('p','','Gather berries or hunt wildlife for game meat.'));
}
