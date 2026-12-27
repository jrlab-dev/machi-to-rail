// Seconds and metres. The first eight layouts and timings belong to the original game.
export function layout(kind){
 const single=[2,5,6,7,8,10,13,14,15].includes(kind);
 return {width:[8,8,3,10,10,6,6,7,6,8,2.7,10,9,5.4,4.8,7][kind],
   depth:single?6:kind===4||kind===12?14:10,single,walk:kind===2||kind===10};
}

// In the real-time setting use the 15 + 20 s reference, or 30 s for alarms only.
// Durations for the mechanisms are approximations, not a model of a particular site.
export function crossingTiming(kind,barrier,short=false){
 const field=kind>=8;
 const bare=barrier===3||(barrier==null&&kind===14);
 const paired=barrier===1||(barrier==null&&kind===11);
 if(!field)return {lead:6.25,wait:2.35,fall:1.85,rise:1.7,hold:.55};
 const fall=paired?11:barrier===6||barrier===5?7:kind===10?5:6;
 if(short)return {lead:bare?7:10,wait:3,fall:paired?4:fall*.45,rise:bare?.75:2,hold:.75};
 return {lead:bare?30:35,wait:15-fall,fall,rise:bare?.75:paired?6:Math.max(4,fall-1),hold:1.5};
}
export function service({kind,barrier,speed=15,gap=3,length=38,round=0,manual=false,short=false}){
 const {width,single}=layout(kind),sign=round%2?-1:1;
 const field=kind>=8;
 const {lead,wait,fall,rise,hold}=crossingTiming(kind,barrier,short);
 let first=.75+lead;
 const trains=[{at:first,sign}];
 if(!single&&(gap===1||round%3===0))trains.push({at:first+2.8,sign:-sign});
 for(const tr of trains)tr.out=tr.at+(length+width)/speed;
 let clear=trains.at(-1).out+hold,sent=false;
 let time=0,warn=null,lower=null,raise=null,assist=false,passed=0;
 const warnBy=manual?2.35:.75;
 let lowerBy=field?warnBy+wait:manual?4.8:3.1;
 function press(action){
   if(!manual)return false;
   if(action==='warn'&&warn===null)warn=time;
   else if(action==='lower'&&warn!==null&&lower===null)lower=Math.max(time,warn+(field?wait:2.32));
   else if(action==='raise'&&time>=clear&&raise===null)raise=time;
   else return false;
   return true;
 }
 // Skip only the closed, empty stretch. Cars and the approach/departure remain continuous.
 const canSkip=()=>field&&!short&&lower!==null&&time>=lower+fall&&time<first-5;
 function skip(){
   if(!canSkip())return false;
   time=first-4;
   return true;
 }
 // The dispatched train starts beyond the drawn track, and never arrives before the gates are down.
 const canDepart=()=>!manual&&!sent&&time<first-110/speed;
 function depart(){
   if(!canDepart())return false;
   sent=true;
   if(field){
     if(lower===null)lowerBy=Math.min(lowerBy,Math.max(time,(warn??warnBy)+3));
     const early=first-Math.max((lower??lowerBy)+fall+1,time+110/speed);
     if(early>0){
       first-=early;clear-=early;
       for(const tr of trains){tr.at-=early;tr.out-=early;}
     }
   }
   return true;
 }
 function tick(dt){
   time+=dt;
   if(warn===null&&time>=warnBy){warn=warnBy;assist=manual;}
   if(lower===null&&time>=lowerBy){lower=lowerBy;assist=manual;}
   if(raise===null&&time>=clear+(manual?3:0)){raise=clear+(manual?3:0);assist=manual;}
   let dir=0,count=0;
   for(const tr of trains){
     tr.front=(time-tr.at)*speed-width/2;
     if(time>=tr.out)count++;
     else if(time>=tr.at-(field?lead+.75:7))dir|=tr.sign>0?1:2;
   }
   const step=warn===null?'warn':lower===null?'lower':time<clear?'wait':raise===null?'raise':'done';
   const open=raise!==null?Math.min(1,(time-raise)/rise):lower===null?1:1-Math.min(1,Math.max(0,(time-lower)/fall));
   const blocked=warn!==null&&(raise===null||open<1);
   const alarm=blocked&&(!field||raise===null);
   const result={trains,dir,step,alarm,blocked,open,time,assist,pass:count-passed,done:raise!==null&&time>raise+rise+gap,
     over:raise!==null&&time>raise+rise,far:canDepart(),skip:canSkip(),remaining:Math.max(0,Math.ceil(first-time))};
   passed=count;return result;
 }
 return {press,tick,skip,depart};
}
// Distance of each front bumper from the crossing centre decreases on both approaches.
// Nothing inside the stop line can be held. Allow up to (14 + 1.4 + 8 + .39) / 11 seconds until the rear bumper exits.
export function roadStep(lane,dt,alarm,depth){
 const stop=depth/2+1.4;
 let next=-Infinity;
 for(const car of lane){
   const limit=alarm&&car.d>=stop?Math.max(stop,next):next;
   const moving=car.d>limit+.02;
   car.v=moving?Math.min(11,car.v+dt*6):0;
   if(car.d<stop)car.v=11;
   car.d=Math.max(limit,car.d-car.v*dt);
   next=car.d+car.length+2;
 }
 if(lane[0].d< -78){
   const car=lane.shift();car.d=Math.max(82,next+9);lane.push(car);
 }
}
