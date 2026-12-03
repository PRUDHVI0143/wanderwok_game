'use strict';
const gearRecipes = [
 {id:'torch',name:'Hand torch',slot:'torch',icon:'torch',wood:2,stone:1,detail:'Carry a pool of light indoors or on the trail after dusk.'},
 {id:'axe',name:'Flint axe',slot:'wood',icon:'axe',wood:3,stone:2,detail:'Gather 5 wood per tree.'},
 {id:'pick',name:'Ridge pick',slot:'stone',icon:'pick',wood:3,stone:3,detail:'Gather 4 stone per outcrop.'},
 {id:'hammer',name:'Joiner’s hammer',slot:'build',icon:'hammer',wood:4,stone:3,detail:'Unlock the timber cabin blueprint.'},
 {id:'bow',name:'Glade bow',slot:'bow',icon:'bow',wood:4,stone:2,detail:'Comes with six arrows. Equip and click or tap to shoot.'},
 {id:'arrows',name:'Arrow bundle',icon:'arrow',wood:1,stone:1,amount:6,detail:'Add six arrows to your bag.'},
 {id:'sword',name:'Trailblade',slot:'sword',icon:'sword',wood:2,stone:3,detail:'Cut thorn patches and scatter wild creatures.'}
];
const blueprints = [
 {id:'fire',name:'Campfire',icon:'fire',wood:5,stone:3,rx:7,ry:4,detail:'A resting place for your camp.'},
 {id:'garden',name:'Garden plot',icon:'berry',wood:3,stone:1,rx:9,ry:6,detail:'Sow berries or flowers that attract birds.'},
 {id:'sign',name:'Trail sign',icon:'post',wood:2,stone:0,rx:4,ry:3,detail:'Name a location and mark it in the atlas.'},
 {id:'display',name:'Relic shelf',icon:'chest',wood:4,stone:2,rx:8,ry:4,detail:'Place inside a cabin to display recovered relics.'},
 {id:'post',name:'Forage Post',icon:'post',wood:6,stone:4,rx:10,ry:5,detail:'Put a companion to work gathering berries.'},
 {id:'lantern',name:'Trail lantern',icon:'lantern',wood:2,stone:1,rx:4,ry:3,detail:'Mark a trail with a light.'},
 {id:'chest',name:'Storage chest',icon:'chest',wood:6,stone:1,rx:10,ry:5,detail:'Keep materials here and transfer them to your bag.'},
 {id:'woodblock',name:'Timber block',icon:'woodblock',wood:2,stone:0,rx:7,ry:7,tool:'wood',detail:'Build grid-aligned walls. Use your axe to reclaim the wood.'},
 {id:'stoneblock',name:'Stone block',icon:'stoneblock',wood:0,stone:2,rx:7,ry:7,tool:'stone',detail:'Build grid-aligned walls. Use your pick to reclaim the stone.'},
 {id:'bed',name:'Trail bed',icon:'bed',wood:4,stone:0,rx:9,ry:10,detail:'Place at camp or inside a cabin. Sleep until dawn.'},
 {id:'house',name:'Timber cabin',icon:'house',wood:16,stone:8,rx:21,ry:11,needs:'hammer',detail:'Enter a furnished room with a bed, workbench, and chest.'}
];
let blueprint=null;
function affordable(recipe){return state.bag.wood>=recipe.wood&&state.bag.stone>=recipe.stone;}
function recipeCost(recipe){return ['wood','stone'].filter(key=>recipe[key]).map(key=>recipe[key]+' '+key).join(' · ');}
function pay(recipe){state.bag.wood-=recipe.wood;state.bag.stone-=recipe.stone;}
function recipeMenu(tab='tools'){
 const building=tab==='build';
 if(building&&activeDungeon){say('Return to the surface to build.');return;}
 const body=menu('Crafting journal','');
 $('panel').classList.add('recipes');
 const stock=document.createElement('p');stock.className='bagLine';stock.textContent='Pack   '+state.bag.wood+' wood  /  '+state.bag.stone+' stone  /  '+state.bag.berries+' berries';body.append(stock);
 const tabs=document.createElement('div');tabs.className='recipeTabs';body.append(tabs);
 for(const [id,title] of [['tools','Tools'],['build','Structures']]){
  const button=document.createElement('button');button.textContent=title;button.className=id===tab?'current':'';button.onclick=()=>recipeMenu(id);tabs.append(button);
 }
 for(const r of building?(currentCabin?blueprints.filter(r=>['bed','chest','lantern','display'].includes(r.id)):blueprints.filter(r=>r.id!=='display')):gearRecipes){
  const row=document.createElement('button');row.className='recipeRow';
  const icon=document.createElement('canvas');icon.width=icon.height=24;icon.dataset.icon=r.icon;Art.icon(icon);
  const label=document.createElement('span'),name=document.createElement('strong'),desc=document.createElement('small'),price=document.createElement('em');
  name.textContent=r.name;desc.textContent=r.detail;price.textContent=!building&&state.tools[r.id]?'Equip':recipeCost(r);
  label.append(name,desc);row.append(icon,label,price);row.onclick=()=>prepareRecipe(r,building);body.append(row);
 }
 menuButton(body,'Expedition gear',outfitter);if(currentCabin)menuButton(body,'Cabin carpentry',()=>carpentry(currentCabin));
}
function prepareRecipe(r,building){
 if(building&&activeDungeon){say('Return to the surface to build.');return;}
 if(r.needs&&!state.tools[r.needs]){$('panelStatus').textContent='Craft the Joiner’s hammer in Tools to build a cabin.';return;}
 const owned=!building&&state.tools[r.id];
 if(!owned&&!affordable(r)){$('panelStatus').textContent='Still needed: '+[Math.max(0,r.wood-state.bag.wood)+' wood',Math.max(0,r.stone-state.bag.stone)+' stone'].filter(s=>!s.startsWith('0 ')).join(' and ')+'.';return;}
 if(r.amount){
  pay(r);state.bag[r.id]+=r.amount;save();hud();ping(520);recipeMenu();$('panelStatus').textContent='Crafted '+r.amount+' arrows · '+state.bag.arrows+' in bag.';return;
 }
 if(building){selection='build';blueprint=r;say('Move to a clear spot. Press E or Use to place.');}
 else{
  if(!owned){pay(r);state.tools[r.id]=true;if(r.id==='bow')state.bag.arrows+=6;if(r.id==='torch')state.torchLit=true;}
  blueprint=null;selection=r.slot;say(r.name+(owned?' equipped.':' crafted and equipped.'));save();ping(580);
 }
 $('panel').close();hud();
}
function placement(){
 const r=blueprint;
 const reach=r.id==='house'?34:20;
 const grid=r.tool?16:1;
 const p=state.room||state.p;
 const x=Math.round((p.x+(vertical===0?face*reach:0))/grid)*grid,y=Math.round((p.y+vertical*reach)/grid)*grid;
 if(currentCabin)return {x,y,type:r.id,valid:roomPlacement(x,y,r)};
 const ground=state.island?land:surface;
 const freeWater=[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].every(([sx,sy])=>ground(x+sx*r.rx,y+sy*r.ry).id!==5);
 const freeBuildings=nearbyBuilds(x,y,75).every(b=>{
  if(occupiesWing(b,x,y,r.rx,r.ry))return false;
  const other=blueprints.find(o=>o.id===b.type);
  if(r.tool&&other?.tool)return x!==b.x||y!==b.y;
  return Math.abs(x-b.x)>r.rx+(other?.rx||9)+2||Math.abs(y-b.y)>r.ry+(other?.ry||5)+2;
 });
 const freeNodes=!chunks.some(c=>c.objects.some(n=>Math.abs(x-n.x)<r.rx+5&&Math.abs(y-n.y)<r.ry+4));
 return {x,y,type:r.id,valid:freeWater&&freeBuildings&&freeNodes&&!trailReserved(x,y,r.rx,r.ry)&&!insideEntrance(x,y,r.rx,r.ry)};
}
function placeStructure(){
 if(!blueprint)return;
 const spot=placement();
 if(!spot.valid){say(currentCabin?'Leave space around furniture and the doorway.':'Move the outline onto clear, dry ground.');return;}
 if(!affordable(blueprint)){say('You need '+recipeCost(blueprint)+'.');return;}
 pay(blueprint);
 const b={type:spot.type,x:spot.x,y:spot.y};
 if(state.island&&!currentCabin)b.island=state.island;
 if(spot.type==='chest')b.contents={wood:0,stone:0,berries:0};
 if(currentCabin)furnished(currentCabin).push(b);else{b.id='camp-'+nextBuildId++;state.builds.push(b);indexBuild(b);}
 if(!blueprint.tool||!affordable(blueprint)){say(blueprint.name+' built.');blueprint=null;selection='hand';}
 if(spot.type==='fire'&&state.trails.supply==='camp'){
  state.trails.supply=null;supplyTarget=null;refreshRoute();
 }
 miniAt=-10;hud();save();ping(420);
}
function ghost(){
 if(!blueprint)return;const p=placement(),r=blueprint;
 ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=.65;if(!renderNewBuild(ctx,p))Art.structure(ctx,p,t);ctx.globalAlpha=1;
 const color=p.valid?'#e5f4b2':'#ff8d7e';
 for(const sx of [-1,1])for(const sy of [-1,1]){const x=sx*(r.rx+2),y=sy*(r.ry+2);px(ctx,x-(sx>0?4:0),y,5,1,color);px(ctx,x,y-(sy>0?3:0),1,4,color);}
 ctx.restore();
}
