import {CABLE_LENGTH,CABLE_UPPER,CABLE_LOWER,CABLE_DIRECTION,CABLE_STOP,CABLE_TIMING,cableCarFrame,cableSample} from './cable-car-data.mjs?v=cable-1';
// Where riders stand while the car waits at the top: the lookout beside the summit station, facing the valley.
export const CABLE_LOOKOUT=[CABLE_UPPER[0]-CABLE_DIRECTION[0]*1-CABLE_DIRECTION[1]*9.5,CABLE_UPPER[1]-CABLE_DIRECTION[1]*1+CABLE_DIRECTION[0]*9.5,CABLE_UPPER[2]+1.65];
const SLOPE=Math.atan(.5);
// A point given in the car's own frame (x up the line, y up, z to the right), as three.js world coordinates.
function carPoint(pose,x,y,z){const tilt=pose[4]-SLOPE,ax=x*Math.cos(tilt)-y*Math.sin(tilt),ay=x*Math.sin(tilt)+y*Math.cos(tilt);return [pose[0]+ax*Math.cos(pose[2])+z*Math.sin(pose[2]),pose[3]+ay,-pose[1]-ax*Math.sin(pose[2])+z*Math.cos(pose[2])];}
// The car a rider boards: the one nearer the lower station.
export function cableRideCar(time){const {cars}=cableCarFrame(time);return cars[0].s<=cars[1].s?0:1;}
// 'cable-ride': the front seat, always facing the way the car travels. 'cable-view': from the slope beside the car.
export function cableCarShot(mode,time,{car=0,aspect=1.6,height=()=>0}={}){
 const state=cableCarFrame(time),c=state.cars[car]||state.cars[0],pose=c.pose,up=c.dir>0;
 if(mode==='cable-ride'){
  if(c.station==='頂上')return {position:[CABLE_LOOKOUT[0],CABLE_LOOKOUT[2],-CABLE_LOOKOUT[1]],target:[CABLE_LOWER[0]-100,CABLE_LOWER[2]+4,-CABLE_LOWER[1]],fov:aspect<1?78:62,label:'頂上 · 見晴らし台',station:c.station,car:c};
  // The driver's seat just inside the end window: the top end going up, the bottom end going down.
  const position=up?carPoint(pose,3.91,4.083,0):carPoint(pose,-4.13,-.24,0),ahead=cableSample(Math.max(0,Math.min(CABLE_LENGTH,c.s+(up?46:-70))),c.lane);
  // Going down, look out over the valley rather than straight down the rails; level off into the lower station.
  const drop=70*(.12+.2*Math.max(0,Math.min(1,(c.s-40)/120)));
  const target=up?[ahead[0],ahead[3]+.65,-ahead[1]]:[position[0]-Math.cos(pose[2])*70,position[1]-drop,position[2]+Math.sin(pose[2])*70];
  if(up&&c.s>CABLE_LENGTH-50){target[0]=pose[0]+Math.cos(pose[2])*46;target[2]=-(pose[1]+Math.sin(pose[2])*46);target[1]=pose[3]+16;}
  return {position,target,fov:aspect<1?76:64,label:up?'ケーブルカー · 頂上へ':'ケーブルカー · ふもとへ',station:c.station,car:c};
 }
 const dx=Math.cos(pose[2]),dy=Math.sin(pose[2]);
 // In the lower station the slope beside the track is a cliff, so watch from the low side, level with the platform, to see under the roof.
 if(c.s<70){const spot=side=>{const x=pose[0]+dx*-3+dy*side*15,y=pose[1]+dy*-3-dx*side*15;return [x,y,height(x,y)];},a=spot(1),b=spot(-1),p=a[2]<=b[2]?a:b;
  return {position:[p[0],Math.max(pose[3]+1.6,p[2]+2.2),-p[1]],target:[pose[0],pose[3]+1.8,-pose[1]],fov:aspect<1?70:56,label:'ケーブルカーを見る',station:c.station,car:c};}
 const back=aspect<1?-16:-12,out=aspect<1?30:24,x=pose[0]+dx*back+dy*out,y=pose[1]+dy*back-dx*out;
 return {position:[x,Math.max(pose[3]+5,height(x,y)+3.2),-y],target:[pose[0],pose[3]+2.2,-pose[1]],fov:aspect<1?58:44,label:'ケーブルカーを見る',station:c.station,car:c};
}
// Transfers start on the platform: the funicular's clock is moved on so a car pulls in this many seconds after the button.
export const CABLE_TRANSFER_BEFORE=6;
// How far to move the clock (0 up to half a round trip) so that both cars reach their stations `before` seconds after `time`.
export function cableArrivalShift(time,before=CABLE_TRANSFER_BEFORE){const half=CABLE_TIMING.cycle/2;return (((-time-before)%half)+half)%half;}
// Waiting on the platform for the car to come in: standing at the outer edge of the landing just past its end, eye height,
// so it comes in towards the rider and stops a few steps away, its doors along the side.
// `boarded` turns true once its doors have stood open for a moment; then the rider steps in (the 'cable-ride' shot).
export function cablePlatformShot(time,{car=0,aspect=1.6}={}){
 const state=cableCarFrame(time),c=state.cars[car]||state.cars[0],top=state.moving?c.dir>0:c.station==='頂上',stop=cableSample(top?CABLE_LENGTH-CABLE_STOP:CABLE_STOP,0);
 const bay=top?7.875:-7.875,position=carPoint(stop,top?7.9:-7.9,.5*bay+1+1.6,3.2),target=carPoint(c.pose,0,1.4,0);
 const opened=!state.moving&&CABLE_TIMING.dwell-state.remaining>=2.5+.7;
 return {position,target,fov:aspect<1?72:56,label:(top?'頂上':'見晴らし')+' · ケーブルカーを待つ',station:null,car:c,boarded:opened};
}
