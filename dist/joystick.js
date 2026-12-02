'use strict';

const stick={pointer:null,x:0,y:0,centerX:0,centerY:0,reach:1};
let runPointer=null;
const touchLayout=typeof matchMedia==='function'?matchMedia('(any-pointer:coarse), (max-width:700px) and (orientation:portrait)'):null;
function usePrompt(action){return (touchLayout?.matches?'Use':'E')+' · '+action;}
function aimPrompt(){return touchLayout?.matches?'Tap to shoot · Use to aim ahead':'Click to shoot · E to aim ahead';}

function movementDirection(){
 const x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const y=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 return x||y?{x,y}:stick;
}
function running(){return keys.has('shift')||runPointer!==null;}

function captureDone(el,id){
 if(id!==null&&el.hasPointerCapture?.(id))el.releasePointerCapture(id);
}
function releaseStick(){
 const id=stick.pointer;
 stick.pointer=null;stick.x=0;stick.y=0;
 $('stickKnob').style.transform='';
 $('joystick').classList.remove('held');
 captureDone($('joystick'),id);
}
function releaseRun(){
 const id=runPointer;runPointer=null;
 $('touchRun').classList.remove('held');
 captureDone($('touchRun'),id);
}
function resetTouchControls(){releaseStick();releaseRun();}

function steer(e){
 if(e.pointerId!==stick.pointer)return;
 const dx=e.clientX-stick.centerX,dy=e.clientY-stick.centerY;
 const distance=Math.hypot(dx,dy),fraction=Math.min(1,distance/stick.reach);
 const deadZone=.14,throttle=Math.max(0,(fraction-deadZone)/(1-deadZone));
 const x=distance?dx/distance:0,y=distance?dy/distance:0;
 stick.x=x*throttle;stick.y=y*throttle;
 $('stickKnob').style.transform='translate('+x*fraction*stick.reach+'px, '+y*fraction*stick.reach+'px)';
}
function bindTouchControls(){
 const pad=$('joystick'),run=$('touchRun');
 const canStart=e=>e.button===0&&playing&&!passage&&!$('panel').open;
 pad.onpointerdown=e=>{
  if(stick.pointer!==null||!canStart(e))return;
  e.preventDefault();
  const rect=pad.getBoundingClientRect(),knob=$('stickKnob').getBoundingClientRect();
  stick.centerX=rect.left+rect.width/2;stick.centerY=rect.top+rect.height/2;
  stick.reach=Math.max(1,(Math.min(rect.width,rect.height)-knob.width)/2-3);
  stick.pointer=e.pointerId;point=null;
  pad.setPointerCapture(e.pointerId);pad.classList.add('held');steer(e);
 };
 pad.onpointermove=steer;
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===stick.pointer)releaseStick();};
 run.onpointerdown=e=>{
  if(runPointer!==null||!canStart(e))return;
  e.preventDefault();runPointer=e.pointerId;run.setPointerCapture(e.pointerId);run.classList.add('held');
 };
 run.onpointerup=run.onpointercancel=run.onlostpointercapture=e=>{if(e.pointerId===runPointer)releaseRun();};
}

// Some touch browsers omit the click for a second finger while the first steers.
function bindTapAction(button,action){
 let finger=null,lastTouch=-Infinity;
 button.onpointerdown=e=>{
  if(e.pointerType==='touch'&&e.button===0&&finger===null)finger=e.pointerId;
 };
 button.onpointercancel=button.onlostpointercapture=e=>{if(e.pointerId===finger)finger=null;};
 button.onpointerup=e=>{
  if(e.pointerId!==finger)return;
  finger=null;lastTouch=performance.now();
  const r=button.getBoundingClientRect();
  if(e.clientX>=r.left&&e.clientX<=r.left+r.width&&e.clientY>=r.top&&e.clientY<=r.top+r.height&&
     !button.disabled&&playing&&!passage&&!$('panel').open)action();
 };
 button.onclick=e=>{
  if(e?.detail&&(e.pointerType==='touch'||(!e.pointerType&&performance.now()-lastTouch<600)))return;
  action();
 };
}
