'use strict';

let clearAtlas=null;

function showAtlasMap(body){
 const panel=$('panel');
 panel.classList.add('atlas');
 const canvas=bagElement('canvas','atlas-map');
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Map. Drag or use arrow keys to pan. Use plus and minus to zoom.');
 const controls=bagElement('div','atlas-controls');
 const minus=bagElement('button','','−'),plus=bagElement('button','','+');
 minus.setAttribute('aria-label','Zoom out');plus.setAttribute('aria-label','Zoom in');
 const zoomText=bagElement('output','atlas-zoom'),center=bagElement('button','atlas-center','Center on me');
 controls.append(minus,zoomText,plus,center);
 body.append(canvas,controls);
 const list=bagElement('details','atlas-destinations');
 const summary=bagElement('summary','','Travel destinations');
 list.append(summary);body.append(list);

 const isle=villageFor(state.island)?.isle;
 const player=activeDungeon?state.dungeon:state.p;
 const origin=activeDungeon?{x:10.5*dungeonTile,y:7.5*dungeonTile}:isle||player;
 let x=origin.x,y=origin.y,level=0,scale=1,drag=null,backdrop=null,frame=null;
 const buffer=document.createElement('canvas'),g=canvas.getContext('2d');
 const gutter=48;
 function paint(){
  frame=null;
  const w=canvas.width,h=canvas.height;
  // At 100%, the whole island or dungeon fits, including on a narrow screen.
  const span=activeDungeon?[23*dungeonTile,17*dungeonTile]:isle?[1000,710]:[3200,1800];
  scale=Math.max(span[0]/w,span[1]/h)/2**level;
  if(activeDungeon||isle){
   const bounds=activeDungeon?[0,21*dungeonTile,0,15*dungeonTile]:[isle.x-440,isle.x+440,isle.y-290,isle.y+290];
   x=sizeClamp(x,bounds[0],bounds[1]);y=sizeClamp(y,bounds[2],bounds[3]);
  }
  if(!backdrop||backdrop.scale!==scale||Math.abs(x-backdrop.x)>gutter*scale||Math.abs(y-backdrop.y)>gutter*scale){
   buffer.width=w+2*gutter;buffer.height=h+2*gutter;
   const bg=buffer.getContext('2d');
   if(activeDungeon)drawDungeonMap(bg,buffer.width,buffer.height,{x,y,scale});
   else{
    const step=Math.max(2,Math.ceil(Math.sqrt(buffer.width*buffer.height/18000)));
    drawMap(bg,buffer.width,buffer.height,x,y,scale,step);
   }
   backdrop={x,y,scale};
  }
  g.drawImage(buffer,Math.round((backdrop.x-x)/scale)-gutter,Math.round((backdrop.y-y)/scale)-gutter);
  if(!activeDungeon)atlasPlaceNames(g,w,h,x,y,scale,isle);
  const mx=Math.round((player.x-x)/scale+w/2),my=Math.round((player.y-y)/scale+h/2);
  if(mx>=0&&mx<w&&my>=0&&my<h){
   disk(g,mx,my,7,7,'#23362e');disk(g,mx,my,6,6,'#f4ce77');disk(g,mx,my,5,5,'#344d42');
   poly(g,[[mx,my-4],[mx+3,my+3],[mx,my+1],[mx-3,my+3]],'#fff9dc');
  }
  zoomText.textContent=Math.round(100*2**level)+'%';
  minus.disabled=level<=-2;plus.disabled=level>=3;
 }
 function schedule(){
  if(frame===null)frame=requestAnimationFrame(paint);
 }
 function sizeMap(){
  const rect=canvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const density=Math.min(.85,800/rect.width,550/rect.height);
  const w=Math.max(1,Math.round(rect.width*density)),h=Math.max(1,Math.round(rect.height*density));
  if(!backdrop||canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h;backdrop=null;paint();
  }
 }
 function zoom(delta){
  level=sizeClamp(level+delta,-2,3);drag=null;paint();
 }
 minus.onclick=()=>zoom(-1);plus.onclick=()=>zoom(1);
 center.onclick=()=>{x=player.x;y=player.y;drag=null;paint();};
 canvas.onpointerdown=e=>{
  if(e.button!==0||drag)return;
  canvas.setPointerCapture(e.pointerId);
  const rect=canvas.getBoundingClientRect();
  drag={id:e.pointerId,startX:x,startY:y,px:e.clientX,py:e.clientY,unit:scale*canvas.width/rect.width};
 };
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  x=drag.startX-(e.clientX-drag.px)*drag.unit;y=drag.startY-(e.clientY-drag.py)*drag.unit;schedule();
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;};
 canvas.onkeydown=e=>{
  const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const dir=dirs[e.key];
  if(dir){x+=dir[0]*canvas.width*scale/4;y+=dir[1]*canvas.height*scale/4;paint();}
  else if(e.key==='+'||e.key==='=')zoom(1);
  else if(e.key==='-')zoom(-1);
  else if(e.key==='Home')center.onclick();
  else return;
  e.preventDefault();e.stopPropagation();
 };
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(sizeMap):null;
 observer?.observe(canvas);sizeMap();
 const closed=()=>{if(!panel.open)clearAtlas?.();};
 panel.addEventListener('close',closed);
 clearAtlas=()=>{
  observer?.disconnect();panel.removeEventListener?.('close',closed);
  if(frame!=null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);
  clearAtlas=null;
 };
 return list;
}

function atlasPlaceNames(g,w,h,x,y,scale,isle){
 const point=o=>({x:Math.round((o.x-x)/scale+w/2),y:Math.round((o.y-y)/scale+h/2)});
 const p=point(state.p),occupied=[{l:p.x-8,r:p.x+8,t:p.y-8,b:p.y+8}];
 const places=isle?islandOutposts(villageFor(state.island)):[capital,...villages,willowWard];
 g.save();g.font='bold 11px system-ui';g.textBaseline='middle';
 for(const place of places){
  const pos=point(place);
  if(pos.x<0||pos.x>w||pos.y<0||pos.y>h)continue;
  const length=Math.ceil(g.measureText(place.name).width)+8;
  const placements=[[-length/2,-18],[-length/2,6],[7,-6],[-length-7,-6],[5,8]];
  for(const [dx,dy] of placements){
   const l=sizeClamp(pos.x+dx,2,w-length-2),t=pos.y+dy,r=l+length,b=t+13;
   if(t<1||b>=h||occupied.some(o=>l<o.r&&r>o.l&&t<o.b&&b>o.t))continue;
   g.fillStyle='#21352bea';g.fillRect(l,t,length,13);g.fillStyle='#fff2d0';g.fillText(place.name,l+4,t+7);
   occupied.push({l,r,t,b});break;
  }
 }
 g.restore();
}
