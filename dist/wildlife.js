'use strict';
const shots=[];
let lastShot=-10;
const wildNotes={
 fox:'Listens from the undergrowth and darts between clearings.',
 deer:'Grazes on open ground, then bounds away when startled.',
 shell:'Explores its home range slowly, carrying its shelter along.',
 bird:'Patrols the sky above its home range in short, circling flights.',
 moth:'Flutters above the forest floor in search of nectar.',
 hare:'Takes short hops between patches of grass, ears held high.',
 boar:'Roots through woodland soil with its tusked snout.',
 owl:'Glides over dark groves and mountain clearings after dusk.',
 seal:'Swims offshore and hauls out on sandy beaches.'
};
function isWild(a){return (!isNightWild(a)||nightOut())&&!bonded.has(a.id)&&!state.hunted[a.id];}
function befriend(a,food='berries'){
 if(!isWild(a))return;
 const cost=food==='berries'?a.s.cost:1;
 if(state.bag[food]<cost){say('You need '+cost+' '+food+'.');return;}
 noteAnimal(a);state.bag[food]-=cost;bonded.add(a.id);
 state.friends.push({id:a.id,x:a.x,y:a.y,kind:a.kind,s:a.s,phase:a.phase,post:null});
 if($('panel').open)$('panel').close();say(a.s.name+' joined you.');ping(530);hud();save();
}
function animalMenu(a){
 noteAnimal(a);
 const friend=bonded.has(a.id),body=menu(a.s.name,'');
 const portrait=document.createElement('canvas');portrait.width=48;portrait.height=36;portrait.className='animalPortrait';
 const g=portrait.getContext('2d');g.translate(24,27);Art.animal(g,{...a,face:1,moving:false},t,friend);body.append(portrait);
 const note=document.createElement('p');note.textContent=friend?(a.post?'Foraging at camp.':a.stay?'Waiting here for you.':'Travelling with you.'):wildNotes[a.s.form];body.append(note);
 if(friend){
  companionAbility(a,body);
  menuButton(body,'Pet '+a.s.name,()=>{a.happyUntil=t+2;$('panel').close();say(a.s.name+' leans into your hand.');ping(660);});
  if(!a.post)menuButton(body,a.stay?'Follow me':'Wait here',()=>{a.stay=!a.stay;$('panel').close();say(a.s.name+(a.stay?' will wait here.':' is following you.'));save();});
 }else{
  for(const [food,cost] of [['berries',a.s.cost],['provisions',1]]){
   const b=document.createElement('button');b.textContent='Befriend · '+cost+' '+food+' ('+state.bag[food]+' in bag)';b.disabled=state.bag[food]<cost;b.onclick=()=>befriend(a,food);body.append(b);
  }
 }
}
function aimPoint(a){if(a.monster)return {x:a.x,y:a.y-7};return {x:a.x,y:a.y-(flies(a.s.form)?13:6)};}
function animalAhead(){
 const dx=vertical===0?face:0,dy=vertical;
 let best=null,closest=140;
 const actors=activeDungeon?[]:chunks.flatMap(c=>c.fauna).filter(isWild);
 const player=state.dungeon||state.p;
 for(const a of [...localEncounter().foes,...actors]){if(!clearLine(player,a))continue;
  const pos=aimPoint(a),ox=pos.x-player.x,oy=pos.y-player.y+8,d=Math.hypot(ox,oy);
  if(d<closest&&ox*dx+oy*dy>d*.78){best=a;closest=d;}
 }
 return best;
}
function drawAimGuide(){
 if(selection!=='bow'||!state.bag.arrows)return;
 const a=animalAhead();if(!a)return;
 const p=aimPoint(a);
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const x=p.x+sx*10,y=p.y+sy*7;
  px(ctx,x-(sx>0?3:0),y,4,1,'#fff1c2');px(ctx,x,y-(sy>0?2:0),1,3,'#fff1c2');
 }
}
function fireBow(aim){
 if(!state.tools.bow||$('panel').open||t-lastShot<.32)return;
 if(state.bag.arrows<=0){say('Your quiver is empty. Craft an arrow bundle with C.');return;}
 const player=state.dungeon||state.p,x=player.x,y=player.y-8;
 let dx=vertical===0?face:0,dy=vertical;
 if(!aim){const marked=animalAhead();if(marked)aim=aimPoint(marked);}
 if(aim){dx=aim.x-x;dy=aim.y-y;}
 const len=Math.hypot(dx,dy);if(len<.001)return;
 dx/=len;dy/=len;
 if(Math.abs(dx)>.15)face=Math.sign(dx);back=dy<-.55;vertical=Math.abs(dy)>Math.abs(dx)?Math.sign(dy):0;
 point=null;lastShot=t;state.bag.arrows--;shots.push({x,y,dx,dy,left:148});ping(380);hud();save();
}
// Test the whole distance travelled this frame, including on slower devices.
function entryDistance(p,x,y,r,step){
 const ox=x-p.x,oy=y-p.y,along=ox*p.dx+oy*p.dy;
 const side=ox*ox+oy*oy-along*along,disc=r*r-side;if(disc<0)return Infinity;
 const half=Math.sqrt(disc);if(along+half<0||along-half>step)return Infinity;
 return Math.max(0,along-half);
}
function flyArrows(dt){
 for(let i=shots.length-1;i>=0;i--){
  const p=shots[i],step=Math.min(208*dt,p.left);let hit=null,nearest=Infinity;
  function test(x,y,r,animal){const d=entryDistance(p,x,y,r,step);if(d<nearest){nearest=d;hit=animal;}}
  for(const m of localEncounter().foes)test(m.x,m.y-7,8,m);
  if(!activeDungeon)for(const c of chunks){
   if(Math.abs((c.cx+.5)*CH-p.x)>CH/2+step+35||Math.abs((c.cy+.5)*CH-p.y)>CH/2+step+35)continue;
   for(const n of c.objects)if(isTree(n.type))test(n.x,n.y-8,5,null);
   for(const a of c.fauna)if(isWild(a)){const pos=aimPoint(a);test(pos.x,pos.y,7,a);}
  }
  if(!activeDungeon)for(const b of nearbyBuilds(p.x,p.y,step+40)){
   if(b.type==='house')test(b.x,b.y-12,18,null);else if(blockRecipes.has(b.type))test(b.x,b.y-6,8,null);
  }
  if(activeDungeon){
   const samples=Math.ceil(step/2);
   for(let k=1;k<=samples;k++){const dist=step*k/samples;if(!dungeonCanStand(p.x+p.dx*dist,p.y+p.dy*dist+8)){if(dist<nearest){nearest=dist;hit=null;}break;}}
  }
  p.x+=p.dx*step;p.y+=p.dy*step;p.left-=step;
  if(nearest!==Infinity||p.left<=0)shots.splice(i,1);
  if(hit?.monster){hitFoe(hit,damageFor('bow'));continue;}
  if(hit){
   gainXp('hunt');state.hunted[hit.id]=true;const reward=hit.s.form==='deer'?2:1;state.bag.provisions+=reward;
   say(hit.s.name+' hunted · +'+reward+' game meat');hud();save();
  }
 }
}
function drawArrows(){
 for(const p of shots){
  ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));ctx.rotate(Math.atan2(p.dy,p.dx));
  px(ctx,-8,0,9,1,'#805a3e');px(ctx,-9,-1,3,1,'#f3e5a4');px(ctx,-9,1,3,1,'#f3e5a4');px(ctx,0,-1,2,3,'#cad8cc');ctx.restore();
 }
}
