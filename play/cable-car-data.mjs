// Funicular from the upper mountain station to the summit. Pure data: no imports, so terrain code can read it.
export const CABLE_LOWER=[664,727,170.6],CABLE_PEAK=[930,1230,455];
const span=Math.hypot(CABLE_PEAK[0]-CABLE_LOWER[0],CABLE_PEAK[1]-CABLE_LOWER[1]);
export const CABLE_DIRECTION=[(CABLE_PEAK[0]-CABLE_LOWER[0])/span,(CABLE_PEAK[1]-CABLE_LOWER[1])/span];
export const CABLE_YAW=Math.atan2(CABLE_DIRECTION[1],CABLE_DIRECTION[0]);
export const CABLE_SPAN=span;
export const CABLE_RUN=span-45;// horizontal run; the summit knob stands 45 m behind the upper buffer
export const CABLE_UPPER=[CABLE_LOWER[0]+CABLE_DIRECTION[0]*CABLE_RUN,CABLE_LOWER[1]+CABLE_DIRECTION[1]*CABLE_RUN,434];
const rise=CABLE_UPPER[2]-CABLE_LOWER[2];
// Steeper towards the top, like a real funicular profile.
export const cableRailHeight=u=>{const t=Math.max(0,Math.min(1,u/CABLE_RUN));return CABLE_LOWER[2]+rise*(.8*t+.2*t*t);};
const STEP=1,table=[{u:0,s:0}];
for(let u=STEP;u<CABLE_RUN+STEP;u+=STEP){const v=Math.min(u,CABLE_RUN),p=table.at(-1);table.push({u:v,s:p.s+Math.hypot(v-p.u,cableRailHeight(v)-cableRailHeight(p.u))});}
export const CABLE_LENGTH=table.at(-1).s;
export function cableRun(s){s=Math.max(0,Math.min(CABLE_LENGTH,s));let lo=1,hi=table.length-1;while(lo<hi){const m=(lo+hi)>>1;if(table[m].s<s)lo=m+1;else hi=m;}const a=table[lo-1],b=table[lo];return a.u+(b.u-a.u)*(s-a.s)/(b.s-a.s||1);}
const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
// Passing loop: the single track opens to two for the middle 110 m. No moving switch; each car keeps its own side.
export const CABLE_LOOP={center:CABLE_LENGTH/2,half:55,taper:30,offset:1.75};
export const cableLaneOffset=s=>CABLE_LOOP.offset*ease((s-(CABLE_LOOP.center-CABLE_LOOP.half))/CABLE_LOOP.taper)*ease((CABLE_LOOP.center+CABLE_LOOP.half-s)/CABLE_LOOP.taper);
// lane: +1 = left of the climbing direction, -1 = right, 0 = centre line. Returns [x,y,yaw,height,pitch].
export function cableSample(s,lane=0){
 const point=at=>{const u=cableRun(at),side=lane*cableLaneOffset(at);return [CABLE_LOWER[0]+CABLE_DIRECTION[0]*u-CABLE_DIRECTION[1]*side,CABLE_LOWER[1]+CABLE_DIRECTION[1]*u+CABLE_DIRECTION[0]*side,cableRailHeight(u)];};
 const p=point(s),a=point(Math.max(0,s-1)),b=point(Math.min(CABLE_LENGTH,s+1));
 return [p[0],p[1],Math.atan2(b[1]-a[1],b[0]-a[0]),p[2],Math.atan2(b[2]-a[2],Math.hypot(b[0]-a[0],b[1]-a[1]))];
}
// Position of a map point relative to the line: u along (may run past either end), q sideways.
export function cableCoordinates(x,y){const dx=x-CABLE_LOWER[0],dy=y-CABLE_LOWER[1];return [dx*CABLE_DIRECTION[0]+dy*CABLE_DIRECTION[1],-dx*CABLE_DIRECTION[1]+dy*CABLE_DIRECTION[0]];}
export function cableNearest(x,y){const [u,q]=cableCoordinates(x,y),c=Math.max(0,Math.min(CABLE_RUN,u));return {distance:Math.hypot(u-c,Math.max(0,Math.abs(q)-CABLE_LOOP.offset)),height:cableRailHeight(c),u:c,q};}

export const CABLE_CAR_LENGTH=12,CABLE_STOP=10;// car centre stops 10 m short of each buffer
export const CABLE_TIMING={dwell:22,ramp:12,cruise:7.5};
const travel=CABLE_LENGTH-2*CABLE_STOP,{dwell,ramp,cruise}=CABLE_TIMING;
const cruiseTime=(travel-cruise*ramp)/cruise,runTime=2*ramp+cruiseTime;
CABLE_TIMING.run=runTime;CABLE_TIMING.cycle=2*(dwell+runTime);
// Distance covered t seconds after departure: sine-eased ramps, so speed and acceleration start and end at zero.
function covered(t){if(t<=0)return 0;if(t>=runTime)return travel;const up=x=>cruise*(x/2-ramp/(2*Math.PI)*Math.sin(Math.PI*x/ramp));if(t<ramp)return up(t);if(t>runTime-ramp)return travel-up(runTime-t);return cruise*ramp/2+cruise*(t-ramp);}
function speedAt(t){if(t<=0||t>=runTime)return 0;const r=x=>cruise*(1-Math.cos(Math.PI*x/ramp))/2;return t<ramp?r(t):t>runTime-ramp?r(runTime-t):cruise;}
export const CABLE_CARS=[{id:'cable-1',name:'ケーブルカー 1号',lane:1},{id:'cable-2',name:'ケーブルカー 2号',lane:-1}];
// Two cars on one rope: car 1 at s, car 2 at LENGTH-s. Time alone decides everything.
export function cableCarFrame(time){
 const t=((time%CABLE_TIMING.cycle)+CABLE_TIMING.cycle)%CABLE_TIMING.cycle,half=dwell+runTime,second=t>=half,local=second?t-half:t,moving=local>=dwell;
 const d=moving?covered(local-dwell):0,s1=second?CABLE_LENGTH-CABLE_STOP-d:CABLE_STOP+d,v=moving?speedAt(local-dwell):0,dir=second?-1:1;
 const doors=moving?0:Math.min(1,local/2.5,(dwell-local)/2.5);
 const cars=CABLE_CARS.map((car,i)=>{const s=i?CABLE_LENGTH-s1:s1;return {...car,s,dir:i?-dir:dir,speed:v,doors:Math.max(0,doors),station:moving?null:(s<CABLE_LENGTH/2?'見晴らし':'頂上'),pose:cableSample(s,car.lane)};});
 return {cars,rope:s1,speed:v,moving,phase:moving?'run':'dwell',remaining:moving?runTime-(local-dwell):dwell-local};
}
