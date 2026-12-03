'use strict';
let journeyRide=null;
function rideTo(name,kind,back,arrival){
 if(motionPreference?.matches){arrival();return;}
 const body=menu('Travel to '+name,'');
 const film=document.createElement('canvas');film.width=256;film.height=112;film.className='fire-film';
 film.setAttribute('aria-label',({sky:'A balloon crosses the clouds',reef:'A diving bell travels through the water',boat:'A sailboat leaves the landing',road:'The explorer follows the road'})[kind]+' on the way to '+name);
 body.append(film);const ride={film,kind,back,start:t,arrival};journeyRide=ride;
 menuButton(body,'Skip to arrival',()=>finishRide(ride));tickRide();
}
function finishRide(ride){
 if(journeyRide!==ride||!$('panel').open)return;
 journeyRide=null;$('panel').close();ride.arrival();
}
function tickRide(){
 if(!journeyRide)return;
 const ride=journeyRide,age=t-ride.start,progress=Math.min(1,age/2.4);
 if(progress>=1){finishRide(ride);return;}
 MotionArt.travel(ride.film.getContext('2d'),256,112,ride.kind,ride.back,progress,age);
}
function roadTrip(place,p){rideTo(place,'road',false,()=>travel(p));}
