// Seconds and metres. Front positions include the actual lengths of the chosen models.
export function layout(kind){
 const single=[2,5,6,7].includes(kind);
 return {width:[8,8,3,10,10,6,6,7][kind],depth:single?6:kind===4?14:10,single,walk:kind===2};
}
export function service({kind,speed=15,gap=3,length=38,round=0,manual=false}){
 const {width,single}=layout(kind),sign=round%2?-1:1;
 const trains=[{at:7,sign}];
 if(!single&&(gap===1||round%3===0))trains.push({at:9.8,sign:-sign});
 for(const tr of trains)tr.out=tr.at+(length+width)/speed;
 const clear=trains.at(-1).out+.55;
 let time=0,warn=null,lower=null,raise=null,assist=false,passed=0;
 function press(action){
   if(!manual)return false;
   if(action==='warn'&&warn===null)warn=time;
   else if(action==='lower'&&warn!==null&&lower===null)lower=Math.max(time,warn+2.32);
   else if(action==='raise'&&time>=clear&&raise===null)raise=time;
   else return false;
   return true;
 }
 function tick(dt){
   time+=dt;
   if(warn===null&&time>=(manual?2.35:.75)){warn=manual?2.35:.75;assist=manual;}
   if(lower===null&&time>=(manual?4.8:3.1)){lower=manual?4.8:3.1;assist=manual;}
   if(raise===null&&time>=clear+(manual?3:0)){raise=clear+(manual?3:0);assist=manual;}
   let dir=0,count=0;
   for(const tr of trains){
     tr.front=(time-tr.at)*speed-width/2;
     if(time>=tr.out)count++;
     else if(time>=tr.at-7)dir|=tr.sign>0?1:2;
   }
   const step=warn===null?'warn':lower===null?'lower':time<clear?'wait':raise===null?'raise':'done';
   const open=raise!==null?Math.min(1,(time-raise)/1.7):lower===null?1:1-Math.min(1,Math.max(0,(time-lower)/1.85));
   const alarm=warn!==null&&(raise===null||open<1);
   const result={trains,dir,step,alarm,open,time,assist,pass:count-passed,done:raise!==null&&time>raise+1.7+gap};
   passed=count;return result;
 }
 return {press,tick};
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
