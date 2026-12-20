import {ROPEWAY_LENGTH,ROPEWAY_HANG,ROPEWAY_SPAN,ROPEWAY_STATION,ROPEWAY_FLOOR,ROPEWAY_YAW,ROPEWAY_TIMING,ropewayFrame,ropewaySample,ropewayPoint,ropewayRun} from './ropeway-data.mjs?v=lakeway-1';
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
export const ROPEWAY_EYE=1.5;// eye height above the cabin floor
// Keep the sill and handrail in the periphery while leaving the centre open.
export const ROPEWAY_WINDOW=1.72;
// The cabin a rider boards: the one nearer the summit ('upper') or nearer the museum station ('lower').
export function ropewayRideCabin(time,end='upper'){const {cabins}=ropewayFrame(time),top=cabins[0].s>=cabins[1].s?0:1;return end==='lower'?1-top:top;}
// A point given in the cabin's own frame (x up the line, y up from the hanger pivot, z to the right), as three.js world coordinates.
export function ropewayCabinPoint(c,x,y,z){const p=c.pose,a=c.swing||0,ax=x*Math.cos(a)-y*Math.sin(a),ay=x*Math.sin(a)+y*Math.cos(a);return [p[0]+ax*Math.cos(p[2])+z*Math.sin(p[2]),p[3]+ay,-p[1]-ax*Math.sin(p[2])+z*Math.cos(p[2])];}
// End of coverage, position along the line, lateral offset. Fixed offsets
// avoid plaza buildings and the steep bank. Else follow the cabin side.
const LOOKOUTS=[
 [26,34,6], [128,76,18], [310,210,24], [368,343,18],
 [434,400,18], [620,516,24,true], [815,690,32], [984,871,24],
 [ROPEWAY_SPAN-26,1008,-16,true], [ROPEWAY_SPAN,ROPEWAY_SPAN-34,6]
];
function lookUp(c,aspect,height){
 const d=ropewayRun(c.s),[,along,side,fixed]=LOOKOUTS.find(([end])=>d<=end);
 const [x,y]=ropewayPoint(along,fixed?side:c.lane*side);
 // At the ends keep the sightline above the concrete lip of the berth.
 const sill=along<40?ROPEWAY_FLOOR[0]-1:along>ROPEWAY_SPAN-40?ROPEWAY_FLOOR[1]-1:0;
 const position=[x,Math.max(height(x,y)+1.65,sill),-y];
 const target=ropewayCabinPoint(c,0,2.25-ROPEWAY_HANG,0);
 const distance=Math.hypot(target[0]-x,target[1]-position[1],target[2]+y);
 const halfFrame=(6.5+distance*.05)/Math.min(1,Math.max(.45,aspect));
 return {position,target,fov:2*Math.atan(halfFrame/distance)*180/Math.PI,label:'ロープウェイを見上げる',station:c.station,car:c};
}
// 'ropeway-ride': standing at the big end window, facing the way the cabin travels (out of the station while it waits).
// 'ropeway-view': from the air beside the cabin; from in front of the station mouth while it is under the roof.
export function ropewayShot(mode,time,{car=0,aspect=1.6,height=()=>0}={}){
 const state=ropewayFrame(time),c=state.cabins[car]||state.cabins[0],yaw=ROPEWAY_YAW,cos=Math.cos(yaw),sin=Math.sin(yaw);
 if(mode==='ropeway-up')return lookUp(c,aspect,height);
 if(mode==='ropeway-ride'){
  // On arrival the rider turns round inside the cabin to face the open end again.
  const turn=state.moving?1:smooth(state.elapsed/3.5),a=(1-turn)*Math.PI,fx=c.dir*Math.cos(a),fz=Math.sin(a);
  const position=ropewayCabinPoint(c,ROPEWAY_WINDOW*fx,ROPEWAY_EYE-ROPEWAY_HANG,.75*fz),ahead=ropewaySample(Math.max(0,Math.min(ROPEWAY_LENGTH,c.s+c.dir*95)),c.lane),level=ahead[3]-ROPEWAY_HANG+1.2;
  const target=[position[0]+95*(fx*cos+fz*sin),position[1]+(level-position[1])*turn,position[2]+95*(-fx*sin+fz*cos)];
  return {position,target,fov:aspect<1?80:66,label:c.station?'ロープウェイ · '+c.station:c.dir>0?'ロープウェイ · 山頂へ':'ロープウェイ · 森の美術館前へ',station:c.station,car:c};
 }
 const target=ropewayCabinPoint(c,0,2.6-ROPEWAY_HANG,0),d=ropewayRun(c.s),lower=c.s<ROPEWAY_LENGTH/2,inside=smooth(((lower?c.s:ROPEWAY_LENGTH-c.s)-40)/70);
 const at=(along,side,h)=>{const [x,y]=ropewayPoint(along,side);return [x,Math.max(h,height(x,y)+3),-y];};
 const mouth=lower?at(ROPEWAY_STATION+34,-15,ROPEWAY_FLOOR[0]+4.5):at(ROPEWAY_SPAN-ROPEWAY_STATION-34,-15,ROPEWAY_FLOOR[1]+4.5),beside=at(d-16,aspect<1?-40:-30,target[1]+5);
 return {position:mouth.map((v,i)=>v+(beside[i]-v)*inside),target,fov:aspect<1?50:37,label:'ロープウェイを見る',station:c.station,car:c};
}
// Transfers start on the platform: the ropeway's clock is moved on so a cabin pulls in this many seconds after the button.
export const ROPEWAY_TRANSFER_BEFORE=6;
// How far to move the clock (0 up to half a round trip) so that both cabins reach their stations `before` seconds after `time`.
export function ropewayArrivalShift(time,before=ROPEWAY_TRANSFER_BEFORE){const {cycle,lead,dwell}=ROPEWAY_TIMING,half=cycle/2;return (((lead-dwell-time-before)%half)+half)%half;}
// Waiting on the outer platform beside the cabin's berth, eye height, watching it come in under the roof.
// `boarded` turns true once its doors have stood open for a moment; then the rider steps in (the 'ropeway-ride' shot).
export function ropewayPlatformShot(time,{car=0,aspect=1.6}={}){
 const state=ropewayFrame(time),c=state.cabins[car]||state.cabins[0],top=state.moving?c.dir>0:c.station==='山頂';
 const [x,y]=ropewayPoint(top?ROPEWAY_SPAN-4:4,c.lane*6.6),position=[x,ROPEWAY_FLOOR[top?1:0]+1.6,-y],target=ropewayCabinPoint(c,0,1.35-ROPEWAY_HANG,0);
 const opened=!state.moving&&state.elapsed>=3.5+.7;
 return {position,target,fov:aspect<1?74:58,label:(top?'山頂':'森の美術館前')+' · ロープウェイを待つ',station:null,car:c,boarded:opened};
}
