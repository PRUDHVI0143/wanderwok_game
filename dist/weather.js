'use strict';
const DAY_SECONDS=660, FRONT_SECONDS=DAY_SECONDS/12;
const conditions={
 clear:{name:'Clear skies',tint:[0,0,0],veil:0},
 cloud:{name:'Cloud cover',tint:[58,71,86],veil:.14},
 rain:{name:'Rain',tint:[40,63,86],veil:.18},
 downpour:{name:'Heavy rain',tint:[35,54,77],veil:.30},
 snow:{name:'Snowfall',tint:[173,199,213],veil:.13},
 flurry:{name:'Snow flurries',tint:[182,205,214],veil:.08},
 fog:{name:'Rolling fog',tint:[187,203,194],veil:.22},
 dust:{name:'Blowing sand',tint:[204,154,88],veil:.16},
 wind:{name:'Gusty winds',tint:[160,166,118],veil:.05}
};
// Each two-hour front crosses all regions. Terrain changes how it arrives.
const fronts=['fair','wet','cloud','fair','wind','wet','storm','cloud','haze','fair','cloud','haze'];
const localWeather=[
 ['clear','rain','cloud','wind','downpour','fog'],
 ['fog','rain','cloud','wind','downpour','fog'],
 ['clear','rain','cloud','wind','downpour','fog'],
 ['flurry','snow','cloud','flurry','snow','fog'],
 ['clear','cloud','clear','dust','dust','wind'],
 ['clear','rain','cloud','wind','downpour','fog'],
 ['clear','rain','cloud','wind','downpour','fog']
];
const frontKeys=['fair','wet','cloud','wind','storm','haze'];
function dayClock(clock){
 const totalMinutes=Math.floor(Math.max(0,clock)*1440/DAY_SECONDS+360+1e-8);
 const minutes=totalMinutes%1440,hour=minutes/60;
 const phase=hour<5||hour>=19?'Night':hour<7?'Dawn':hour<17?'Daylight':'Dusk';
 return {hour,day:1+Math.floor(totalMinutes/1440),phase,time:String(Math.floor(hour)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')};
}
function kindAt(region,slot){
 slot=Math.max(0,slot);
 const day=Math.floor(slot/fronts.length),offset=day?Math.floor(hash(day,57,114)*fronts.length):0;
 const index=(slot+offset)%fronts.length;
 const kind=localWeather[region][frontKeys.indexOf(fronts[index])];
 if(region<3&&seasonAt(slot*FRONT_SECONDS)===3){if(kind==='rain')return 'flurry';if(kind==='downpour')return 'snow';}
 return kind;
}
function skyAt(region,clock){
 const slot=Math.floor(clock/FRONT_SECONDS),kind=kindAt(region,slot);
 const before=kindAt(region,slot-1),blend=before===kind?1:mix(Math.min(1,(clock-slot*FRONT_SECONDS)/4));
 return {kind,before,blend};
}
function forecast(region,clock){
 let slot=Math.floor(clock/FRONT_SECONDS),kind=kindAt(region,slot);
 const result=[{kind,clock,now:true}];
 for(let n=0;n<36&&result.length<4;n++){
  const next=kindAt(region,++slot);
  if(next!==kind){result.push({kind:next,clock:slot*FRONT_SECONDS});kind=next;}
 }
 return result;
}
function showForecast(){
 const body=menu(habitats[current].name,'Weather forecast · '+seasons[seasonAt(state.time)]+' · '+(tideLow(state.time)?'Low tide':'High tide'));
 for(const f of forecast(current,state.time)){
  const dc=dayClock(f.clock),row=document.createElement('div');row.className='forecast-row';
  const time=document.createElement('strong'),label=document.createElement('span');
  time.textContent=f.now?'Now · '+dc.time:'Day '+dc.day+' · '+dc.time;
  label.textContent=conditions[f.kind].name;row.append(time,label);body.append(row);
 }
}
function skyColor(night,day,amount){
 const rgb=night.map((v,i)=>Math.round(lerp(v,day[i],amount)));return 'rgb('+rgb.join(',')+')';
}
function celestial(hour){
 const day=hour>=6&&hour<18;
 return {day,arc:((hour-(day?6:18)+24)%24)/12};
}
function skyPaint(clock){
 const h=dayClock(clock).hour;
 const stops=[[0,[32,44,71],[75,86,110]],[4,[35,48,78],[102,100,126]],[6,[118,138,173],[245,185,140]],[8,[108,168,191],[202,218,188]],[15,[104,165,190],[205,218,185]],[17,[123,145,175],[244,184,135]],[19,[80,83,124],[189,124,120]],[21,[39,49,80],[99,98,121]],[24,[32,44,71],[75,86,110]]];
 const i=stops.findIndex(s=>s[0]>h),a=stops[i-1],b=stops[i],f=mix((h-a[0])/(b[0]-a[0]));
 return [skyColor(a[1],b[1],f),skyColor(a[2],b[2],f)];
}
const drops=Array.from({length:240},(_,i)=>({x:Art.hash(i,143,11),y:Art.hash(i,153,49),s:Art.hash(i,57,148),w:Art.hash(i,13,107)}));
const wrap=(a,b)=>((a%b)+b)%b;
function paintParticles(g,w,h,kind,alpha,clock,area=1){
 if(alpha<=.01||kind==='clear'||kind==='cloud')return;
 const reduced=motionPreference?.matches,sec=reduced?0:clock;
 const heavy=kind==='downpour',rain=kind==='rain'||heavy,snow=kind==='snow'||kind==='flurry';
 g.save();g.globalAlpha=alpha;
 if(kind==='fog'){
  for(let i=0;i<3;i++){
   const y=h*(.18+i*.3)+Math.sin(sec*.09+i)*h*.045;
   const grad=g.createLinearGradient(0,y-h*.15,0,y+h*.15);
   grad.addColorStop(0,'rgba(218,227,218,0)');grad.addColorStop(.5,'rgba(218,227,218,.13)');grad.addColorStop(1,'rgba(218,227,218,0)');
   g.fillStyle=grad;g.fillRect(0,y-h*.15,w,h*.3);
  }
  g.restore();return;
 }
 const density=heavy?1.8:kind==='flurry'?.55:kind==='wind'?.26:1;
 const count=Math.min(drops.length,Math.max(3,Math.ceil(w*h/580*density*area*(reduced ? .3 : 1))));
 for(let i=0;i<count;i++){
  const d=drops[i],drift=rain?-21:snow?9:kind==='dust'?68:50;
  const speed=rain?(heavy?154:105):snow?16:3;
  const x=Math.round(wrap(d.x*w+sec*drift*(.65+d.s)+(snow?Math.sin(sec*.9+d.y*9)*3:0),w+8)-4);
  const y=Math.round(wrap(d.y*h+sec*speed*(.55+d.w*.75),h+8)-4);
  if(rain){
   g.fillStyle=d.s>.6?'#d8edeb85':'#bdd7e16e';g.fillRect(x,y,1,heavy?5:3);g.fillRect(x-1,y+(heavy?4:2),1,heavy?4:2);
   if(!reduced&&d.w>.88&&(sec+d.s*3)%1<.18){g.fillStyle='#dcefea8a';g.fillRect(Math.floor(d.x*w),Math.floor(d.y*h),3,1);}
  }else if(snow){
   g.fillStyle=d.s>.55?'#fffbedde':'#d8e5e2b5';g.fillRect(x,y,d.s>.8?2:1,d.s>.6?2:1);
  }else{
   g.fillStyle=kind==='dust'?'#efd39e8c':'#dbe4be83';g.fillRect(x,y,kind==='dust'?3+Math.round(d.s*4):4,1);
  }
 }
 g.restore();
}
function paintWeather(g,w,h,sky,clock,area=1){
 for(const [kind,alpha] of [[sky.before,1-sky.blend],[sky.kind,sky.blend]]){
  if(alpha<.01)continue;
  const c=conditions[kind];
  if(c.veil){g.fillStyle='rgba('+c.tint.join(',')+','+c.veil*alpha+')';g.fillRect(0,0,w,h);}
  paintParticles(g,w,h,kind,alpha,clock,area);
 }
}
function drawSkyStrip(g,w,h,clock,sky,animate){
 const [top,bottom]=skyPaint(clock),dc=dayClock(clock),grad=g.createLinearGradient(0,0,0,h);
 grad.addColorStop(0,top);grad.addColorStop(1,bottom);g.fillStyle=grad;g.fillRect(0,0,w,h);
 const {day,arc}=celestial(dc.hour);
 if(!day)for(let i=0;i<18;i++)px(g,hash(i,184)*w,hash(i,58)*h*.7,1,1,'#ede7c5');
 const r=Math.max(1,Math.round(h*.16)),x=Math.round(w*(.08+arc*.84)),y=Math.round(h*(.6-.37*Math.sin(arc*Math.PI)));
 disk(g,x,y,r,r,day?'#ffdf95':'#ede7ce');
 const ridge=[[0,h],[0,Math.round(h*.83)]];
 for(let i=0;i<=24;i++)ridge.push([Math.round(i*w/24),Math.round(h*(.66+.12*Math.sin(i*.76)+hash(i,5)*.12))]);
 ridge.push([w,h]);poly(g,ridge,day?'#68857b':'#43586a');
 const weather=sky.kind;
 if(weather!=='clear'&&weather!=='wind'){
  const sec=motionPreference?.matches?0:animate;
  for(let i=0;i<4;i++){
   const xx=Math.round(wrap((i*.27+.06)*w+sec*.5,w*1.25)-w*.1),yy=Math.round(h*(.20+.09*(i%2)));
   disk(g,xx,yy,Math.max(2,Math.round(w*.075)),Math.max(1,Math.round(h*.07)),'#a5b1b1');
   disk(g,xx+2,yy-1,Math.max(2,Math.round(w*.043)),Math.max(1,Math.round(h*.08)),'#b7c1bc');
  }
 }
 paintWeather(g,w,h,sky,animate,3);
}
let lastDial='';
function refreshSkyHud(){
 const dc=dayClock(state.time),sky=skyAt(current,state.time);
 $('day').textContent=seasons[seasonAt(state.time)]+' · Day '+dc.day;$('worldClock').textContent=dc.time;
 $('weather').textContent=state.island==='reef'?'Underwater dome':conditions[sky.kind].name;$('dayPhase').textContent=dc.phase;
 const key=[current,dc.time,sky.kind,Math.floor(sky.blend*5)].join('/');
 if(key!==lastDial){lastDial=key;drawSkyStrip($('skyDial').getContext('2d'),168,28,state.time,sky,t);}
}
function worldAtmosphere(){
 const clock=state.time,h=dayClock(clock).hour;
 const warm=Math.max(0,1-Math.min(Math.abs(h-6),Math.abs(h-18))/1.7);
 if(warm){ctx.fillStyle='rgba(244,161,98,'+warm*.12+')';ctx.fillRect(0,0,W,H);}
 paintWeather(ctx,W,H,skyAt(current,clock),t);
}
