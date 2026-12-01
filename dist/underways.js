'use strict';
const deepSites=[
 ['kiln','Ember Kiln',32,2,312,744,'Cinder Bell',['#302629','#976e5d','#dfa684','#846758','#6c514a','#ffd49b','#ffac69']],
 ['cistern','Moonwell Cistern',45,1,-606,-384,'Moonwell Tear',['#192c39','#4b7381','#99c0c8','#567b82','#405d66','#c2f8e4','#89dee2']],
 ['gallery','Amber Gallery',57,4,-780,252,'Amber Moth',['#342b25','#8c7955','#cfb775','#887858','#736043','#ffdc95','#e2bb70']],
 ['belfry','Silent Belfry',64,3,205,-705,'Silver Clapper',['#222a38','#606a87','#acb8cc','#707d8d','#546370','#e5e9fd','#9bbddd']],
 ['roots','Starroot Depths',73,1,-489,-479,'Seed of Night',['#1e2c2d','#537361','#a5b897','#5d7062','#465d52','#e1e9a2','#badd84']],
 ['crown','Crown of Ash',80,2,406,620,'Last Ember',['#2c2535','#7c607a','#c6a2ab','#776472','#5e4f60','#ffe1ac','#d599b7']]
];
function makeDeepSite([id,name,level,region,x,y,relic,palette],seed){
 const rooms=[],visited=new Set(),depth=new Map(),cells=[];
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){const cx=3+7*i,cy=2+5*j;cells.push([cx,cy]);rooms.push([cx-2,cy-1,cx+2,cy+1]);}
 function carve(n,d){
  visited.add(n);depth.set(n,d);
  const [cx,cy]=cells[n];
  const neighbors=cells.map((p,i)=>i).filter(i=>Math.abs(cells[i][0]-cx)/7+Math.abs(cells[i][1]-cy)/5===1);
  neighbors.sort((a,b)=>Art.hash(n,a,seed)-Art.hash(n,b,seed));
  for(const i of neighbors){if(visited.has(i))continue;const [tx,ty]=cells[i];rooms.push([Math.min(cx,tx),Math.min(cy,ty),Math.max(cx,tx),Math.max(cy,ty)]);carve(i,d+1);}
 }
 carve(6,0);
 const far=[...depth].sort((a,b)=>b[1]-a[1]);
 const [voidColor,wall,edge,floor,joint,bright,glow]=palette;
 return {id,name,level,region,x,y,relic,combat:true,entry:cells[6],treasure:cells[far[0][0]],rooms,stones:[],gate:[-5,-5],
 sigil:['sun','star','leaf'][seed%3],colors:{void:voidColor,wall,edge,floor,joint,bright,glow},inscription:'Recovered from the sealed vault of '+name+'.'};
}
function entryRequirement(d){return d.level||({barrow:7,vault:15,orrery:20,hollow:7})[d.id];}
function allowDungeon(d){
 const min=entryRequirement(d);
 if(state.journey.level>=min)return true;
 say(d.name+' requires level '+min+'. You are level '+state.journey.level+'.');return false;
}
function deepVaultUse(d,m){
 if(m.kind==='exit'){leaveDungeon();return;}
 if(m.kind!=='relic')return;
 const p=progressFor(d);
 if(p.claimed){say('This reliquary is empty. Your '+d.relic+' is in the collection.');return;}
 const n=encounterFor(d).foes.length;
 if(n){say(n+' monster'+(n===1?' remains.':'s remain.')+' Clear the halls to open the reliquary.');return;}
 p.claimed=true;clearDungeonReward(d);ping(720);updateDungeonHud();hud();save();say(d.relic+' recovered. Collect the supplies beside the reliquary.');
}
