'use strict';
const capital={kind:'court',name:'Crownreach',x:-698,y:-75,rx:195,ry:149};
const willowWard={kind:'willow',name:'Willow Post',x:65,y:166,rx:99,ry:58};
const royalJobs=[
 {id:'masonry',town:'court',name:'Eris',role:'Royal mason',style:2,title:'Repair the north tower',greet:'A winter storm took the capstones off our tower. Could you bring eight stone? The treasury will pay you.',lore:'The old tower leans a finger’s width every winter. My plumb line knows it better than the king.',need:{stone:8},reward:{crowns:15,stew:1},thanks:'The capstones fit. That roof will hold through winter.'},
 {id:'organ',town:'court',name:'Vale',role:'Court musician',style:1,title:'Music above the clouds',greet:'A song from Cloudrest survives in our songbook, but its last note is missing. Find the wind organ northeast of the balloon landing.',lore:'The organ’s longest pipe gives the lowest note. Stand where the wind crosses its mouth.',site:'sky-1',objective:'Inspect the Wind Organ on Cloudrest Isle and return to Vale in Crownreach.',reward:{crowns:22,cakes:2},thanks:'With that low note, we can play the whole song again.'},
 {id:'astrolabe',town:'court',name:'Idra',role:'Royal archivist',style:4,title:'Chart of the drowned city',greet:'Our maps mention a temple under Pearlwake. Recover its astrolabe and I’ll pay to copy the old sea chart.',lore:'Two seals divide the temple. One follows the moon and one the tide.',objective:'Recover the Tidekeeper’s Astrolabe from the level 7 temple beneath Pearlwake, then return to Idra.',reward:{crowns:35,broth:2},thanks:'The star wheel matches our oldest chart. Your name is on the new copy.'}
];
const marketMerchants=[
 {name:'Suri',role:'Market cook',style:3,x:-66,y:34,buy:[['stew',1,8],['cakes',1,4],['broth',1,7]],sell:[['berries',3,3],['provisions',2,5]]},
 {name:'Bram',role:'Royal outfitter',style:5,x:63,y:35,buy:[['arrows',8,5],['wood',6,4],['stone',5,4]],sell:[['wood',3,2],['stone',3,2]]}
];
const courtBuildings=[
 ['keep',0,0,-86,37,11],['turret',0,-68,-78,11,6],['turret',1,69,-78,11,6],
 ['stall',0,-65,17,14,5],['stall',1,64,18,14,5],['fountain',0,0,13,10,5],
 ['turret',2,-32,109,11,6],['turret',3,32,109,11,6]
];
const courtHomePads=[[-129,-48],[-131,5],[-124,62],[122,-49],[133,4],[124,63],[-70,-37],[68,-37]];
const islandSites={
 sky:[
  ['Cloudglass Observatory',-238,-94,'The broken telescope still points at a flock wheeling above the clouds. Its brass finder holds a sketch of three stars.'],
  ['Wind Organ',156,-139,'Wind fills the tallest pipe. Beneath the high notes you hear one long, low G.'],
  ['Eastwatch Beacon',268,84,'The mirror flashes a ribbon of sunlight toward the mainland. Scratches in its base record a hundred safe crossings.']
 ],
 reef:[
  ['Lantern Coral Grove',-230,45,'Tiny lantern fish shelter in these branching corals. A current carries their eggs into the deeper reef.'],
  ['Saltglass Archive',77,-179,'The stone shelves hold charts sealed between panes of glass. One drawing marks a staircase southwest of the landing.'],
  ['Moonpearl Garden',246,112,'Beds of oysters turn their shells toward the current. Older pearls cast an amber glow through the water.']
 ]
};
const templeOffset=[-155,165];
function islandOutposts(v){
 const o=v.isle;
 const spots=islandSites[v.kind].map(([name,x,y,story],index)=>({community:true,type:'discovery',name,v,index,story,key:v.kind+'-'+index,x:o.x+x,y:o.y+y}));
 if(v.kind==='reef')spots.push({community:true,type:'temple',v,name:tideTemple.name,x:o.x+templeOffset[0],y:o.y+templeOffset[1]});
 return spots;
}
function islandGuide(v){
 const body=menu(v.isle.name+' chart','Choose a landmark to mark a walking route from your position.');
 for(const o of islandOutposts(v)){
  const seen=state.journey.seen['islesite:'+o.key];
  menuButton(body,o.name+(o.type==='temple'?' · Lv. 7':seen?' · recorded':''),()=>{markGoal(o);trailNotice(o.name+' marked. Follow the bearing above the map.');});
 }
 const landing={x:v.isle.x-43,y:v.isle.y+16,name:'Return landing'};
 menuButton(body,'Mark return landing',()=>{markGoal(landing);trailNotice('Return landing marked.');});
}
function discoverIslandSite(o){
 discoverPlace('islesite:'+o.key);
 const body=menu(o.name,o.story);
 body.append(bagElement('p','','Recorded in your island chart.'));
 menuButton(body,'Island chart',()=>islandGuide(o.v));
}
function kingdomActors(){
 const at=(o,x,y)=>({...o,community:true,x:capital.x+x,y:capital.y+y});
 const actors=courtBuildings.map(([art,variant,x,y])=>at({type:'royalBuilding',art,variant,scenery:true},x,y));
 for(const merchant of marketMerchants)actors.push(at({type:'merchant',name:merchant.name,merchant,style:merchant.style},merchant.x,merchant.y));
 const pads=[[-55,-59],[25,51],[18,-64]];
 royalJobs.forEach((job,i)=>actors.push(at({type:'villager',job,style:job.style,name:job.name,role:job.role},...pads[i])));
 for(let i=0;i<4;i++){const [x,y]=[[-90,65],[86,-9],[-25,37],[48,82]][i];actors.push(visitorAt(capital,i+3,x,y));}
 return actors;
}
function marketMenu(m){
 const body=menu(m.name+' · '+m.role,'');const wallet=bagElement('p','market-wallet','Your purse · '+state.trails.crowns+' crowns');body.append(wallet);
 function section(title,offers,buy){
  body.append(bagElement('h3','pocket-heading',title));
  for(const [key,n,price] of offers){
   const label=(buy?'Buy ':'Sell ')+n+' '+itemWords[key]+' · '+price+' crowns';
   menuButton(body,label,()=>{
    if(buy?state.trails.crowns<price:state.bag[key]<n){$('panelStatus').textContent=buy?'You need '+price+' crowns. Sell supplies or help a resident to earn them.':'Bring '+n+' '+itemWords[key]+' to sell.';return;}
    state.bag[key]+=buy?n:-n;state.trails.crowns+=buy?-price:price;hud();save();marketMenu(m);
    $('panelStatus').textContent=(buy?'Bought ':'Sold ')+n+' '+itemWords[key]+'.';
   });
  }
 }
 section('For sale',m.buy,true);section('Wanted at this stall',m.sell,false);
}
function drawCourtSquare(g){
 const x=capital.x,y=capital.y;
 disk(g,x,y+4,119,74,'#a49e80');disk(g,x,y+3,115,70,'#c1b696');
 px(g,x-11,y-89,22,200,'#cbbb97');px(g,x-132,y,265,13,'#c5b996');
 for(let i=0;i<170;i++){
  const a=Art.hash(i,111)*Math.PI*2,r=Math.sqrt(Art.hash(i,24)),dx=Math.cos(a)*r*109,dy=Math.sin(a)*r*62;
  px(g,x+dx,y+dy,3+i%3,1,i%3?'#a7a18b':'#d7c9a7');
 }
 for(const side of [-1,1]){
  px(g,x+(side<0?-84:33),y-79,51,7,'#737c75');px(g,x+(side<0?-84:33),y-80,51,2,'#adb0a0');
  for(let i=0;i<6;i++)px(g,x+(side<0?-84:33)+i*9,y-83,5,4,'#92998b');
 }
}
