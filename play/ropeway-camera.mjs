import {ROPEWAY_LENGTH,ROPEWAY_HANG,ROPEWAY_SPAN,ROPEWAY_STATION,ROPEWAY_FLOOR,ROPEWAY_YAW,ropewayFrame,ropewaySample,ropewayPoint,ropewayRun} from './ropeway-data.mjs?v=ropeway-1';
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
export const ROPEWAY_EYE=1.5;// eye height above the cabin floor
// The cabin a rider boards: the one nearer the summit ('upper') or nearer the museum station ('lower').
export function ropewayRideCabin(time,end='upper'){const {cabins}=ropewayFrame(time),top=cabins[0].s>=cabins[1].s?0:1;return end==='lower'?1-top:top;}
// A point given in the cabin's own frame (x up the line, y up from the hanger pivot, z to the right), as three.js world coordinates.
export function ropewayCabinPoint(c,x,y,z){const p=c.pose,a=c.swing||0,ax=x*Math.cos(a)-y*Math.sin(a),ay=x*Math.sin(a)+y*Math.cos(a);return [p[0]+ax*Math.cos(p[2])+z*Math.sin(p[2]),p[3]+ay,-p[1]-ax*Math.sin(p[2])+z*Math.cos(p[2])];}
// 'ropeway-ride': standing at the big end window, facing the way the cabin travels (out of the station while it waits).
// 'ropeway-view': from the air beside the cabin; from in front of the station mouth while it is under the roof.
export function ropewayShot(mode,time,{car=0,aspect=1.6,height=()=>0}={}){
 const state=ropewayFrame(time),c=state.cabins[car]||state.cabins[0],yaw=ROPEWAY_YAW,cos=Math.cos(yaw),sin=Math.sin(yaw);
 if(mode==='ropeway-ride'){
  // On arrival the rider turns round inside the cabin to face the open end again.
  const turn=state.moving?1:smooth(state.elapsed/3.5),a=(1-turn)*Math.PI,fx=c.dir*Math.cos(a),fz=Math.sin(a);
  const position=ropewayCabinPoint(c,1.7*fx,ROPEWAY_EYE-ROPEWAY_HANG,.75*fz-.25*c.dir*Math.cos(a)),ahead=ropewaySample(Math.max(0,Math.min(ROPEWAY_LENGTH,c.s+c.dir*95)),c.lane),level=ahead[3]-ROPEWAY_HANG+1.2;
  const target=[position[0]+95*(fx*cos+fz*sin),position[1]+(level-position[1])*turn,position[2]+95*(-fx*sin+fz*cos)];
  return {position,target,fov:aspect<1?80:66,label:c.station?'ロープウェイ · '+c.station:c.dir>0?'ロープウェイ · 頂上へ':'ロープウェイ · 森の美術館前へ',station:c.station,car:c};
 }
 const target=ropewayCabinPoint(c,0,2.6-ROPEWAY_HANG,0),d=ropewayRun(c.s),lower=c.s<ROPEWAY_LENGTH/2,inside=smooth(((lower?c.s:ROPEWAY_LENGTH-c.s)-40)/70);
 const at=(along,side,h)=>{const [x,y]=ropewayPoint(along,side);return [x,Math.max(h,height(x,y)+3),-y];};
 const mouth=lower?at(ROPEWAY_STATION+34,-15,ROPEWAY_FLOOR[0]+4.5):at(ROPEWAY_SPAN-ROPEWAY_STATION-34,-15,ROPEWAY_FLOOR[1]+4.5),beside=at(d-16,aspect<1?-40:-30,target[1]+5);
 return {position:mouth.map((v,i)=>v+(beside[i]-v)*inside),target,fov:aspect<1?60:46,label:'ロープウェイを見る',station:c.station,car:c};
}
