'use strict';
const supplies = [
 {key:'cakes',name:'Berry trailcakes',icon:'berry'},{key:'stew',name:'Hearth stew',icon:'provisions'},{key:'broth',name:'Sailor’s broth',icon:'provisions'},
 {key:'wood',name:'Wood',icon:'woodpile'},
 {key:'stone',name:'Stone',icon:'pebble'},
 {key:'arrows',name:'Arrows',icon:'arrow'},
 {key:'provisions',name:'Game meat',icon:'provisions'},
 {key:'berries',name:'Berries',icon:'berry'}
];
const starterEquipment = [
 {slot:'hand',name:'Free hand',icon:'hand'},
 {slot:'wood',name:'Wood axe',icon:'axe'},
 {slot:'stone',name:'Stone pick',icon:'pick'},
 {slot:'berries',name:'Wild berries',icon:'berry'},
 {slot:'build',name:'Camp hammer',icon:'hammer'}
];
function equipment(){
 const slots=starterEquipment.map(item=>({...item}));
 for(const recipe of gearRecipes){
  if(!state.tools[recipe.id])continue;
  const index=slots.findIndex(item=>item.slot===recipe.slot);
  if(index<0)slots.push(recipe);else slots[index]=recipe;
 }
 return slots;
}
function bagElement(tag,cls,text){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text!=null)el.textContent=text;
 return el;
}
function itemIcon(id,size=24){
 const c=document.createElement('canvas');c.width=c.height=size;c.dataset.icon=id;Art.icon(c);c.setAttribute('aria-hidden','true');return c;
}
function openBag(){
 const body=menu('Explorer’s bag','');
 $('panel').classList.add('inventory');
 const summary=bagElement('div','pack-summary');
 const bagArt=bagElement('div','pack-art');bagArt.append(itemIcon('bag'));
 const totals=bagElement('div','pack-totals');
 const count=supplies.reduce((n,s)=>n+state.bag[s.key],0);
 totals.append(bagElement('strong','',count+' supplies · '+state.trails.crowns+' crowns'),bagElement('span','',equipment().find(e=>e.slot===selection)?.name+' equipped'));
 summary.append(bagArt,totals);
 const craft=bagElement('button','pack-craft','Craft');craft.onclick=()=>recipeMenu();summary.append(craft);
 body.append(summary,bagElement('h3','pocket-heading','Materials'));
 const stacks=bagElement('div','material-grid');
 for(const s of supplies){
  const stack=bagElement('div','material-stack');stack.append(itemIcon(s.icon),bagElement('b','',String(state.bag[s.key])),bagElement('span','',s.name));stacks.append(stack);
 }
 body.append(stacks,bagElement('h3','pocket-heading','Equipment'));
 const grid=bagElement('div','equipment-grid');
 for(const item of equipment()){
  const active=item.slot===selection;
  const b=bagElement('button',active?'equip-row equipped':'equip-row');
  b.setAttribute('aria-label','Equip '+item.name);b.setAttribute('aria-pressed',String(active));
  b.append(itemIcon(item.icon),bagElement('span','',item.name),bagElement('small','',active?'Equipped':'Equip'));
  b.onclick=()=>{choose(item.slot);$('panel').close();say(item.name+' equipped.');};grid.append(b);
 }
 body.append(grid);
 menuButton(body,'Choose quick food',pocketMenu);packedMeals(body);menuButton(body,'Field notes',fieldNotes);
 const relics=dungeonPlans.filter(d=>!d.grotto&&state.expeditions[d.id]?.claimed);
 if(relics.length){
  body.append(bagElement('h3','pocket-heading','Dungeon relics · '+relics.length+' / '+dungeonPlans.filter(d=>!d.grotto).length));
  for(const d of relics){
   const entry=bagElement('div','relic-entry');
   entry.append(bagElement('strong','',d.relic+' · '+d.name),bagElement('small','',d.inscription));body.append(entry);
  }
 }
}
function openChest(chest,quantity='one',focusKey=''){
 const body=menu(chest.title||'Storage chest','');
 $('panel').classList.add('inventory');
 const controls=bagElement('div','transfer-options');
 controls.append(bagElement('span','','Transfer quantity'));
 for(const [key,title] of [['one','One'],['all','All']]){
  const b=bagElement('button',key===quantity?'active':'',title);b.setAttribute('aria-pressed',String(key===quantity));
  b.onclick=()=>openChest(chest,key,'qty-'+key);controls.append(b);
  if(focusKey==='qty-'+key)queueMicrotask(()=>b.focus());
 }
 body.append(controls);
 const contents=chest.contents??={wood:0,stone:0,berries:0};
 for(const s of supplies){
  contents[s.key]??=0;
  const row=bagElement('div','chest-row');
  const info=bagElement('div','store-info');
  info.append(bagElement('strong','',s.name),bagElement('small','','Bag '+state.bag[s.key]+' · Chest '+contents[s.key]));
  row.append(itemIcon(s.icon),info);
  for(const [direction,label] of [['in','Store'],['out','Take']]){
   const from=direction==='in'?state.bag:contents,to=direction==='in'?contents:state.bag;
   const b=bagElement('button','',label),id=s.key+'-'+direction;b.disabled=from[s.key]<1;
   b.setAttribute('aria-label',label+' '+(quantity==='all'?'all ':'one ')+s.name.toLowerCase());
   b.onclick=()=>{
    const amount=quantity==='all'?from[s.key]:Math.min(1,from[s.key]);
    if(amount<=0)return;
    from[s.key]-=amount;to[s.key]+=amount;save();hud();
    openChest(chest,quantity,from[s.key]>0?id:s.key+'-'+(direction==='in'?'out':'in'));
    $('panelStatus').textContent=(direction==='in'?'Stored ':'Took ')+amount+' '+s.name.toLowerCase()+'.';
   };
   row.append(b);if(id===focusKey)queueMicrotask(()=>b.focus());
  }
  body.append(row);
 }
}
