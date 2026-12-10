import {LAKEWAY_STATIONS,LAKEWAY_YAWS,LAKEWAY_GAUGE,LAKEWAY_HANG,LAKEWAY_FLOORS,LAKEWAY_LOOP,LAKEWAY_PERIOD,LAKEWAY_HEADWAY,LAKEWAY_CABIN_COUNT,lakewayFrame,lakewaySample,lakewayBoardPoint,lakewayTimeAt,lakewayZoneAt} from './lakeway-data.mjs?v=lakeway-1';
// Views of the lake ropeway: riding a cabin, watching one from beside it, and waiting on the summit platform.
// Loaded together with lakeway-renderer.mjs, only once someone rides the ropeway.
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
const EYE=1.5,WINDOW=2.17,H=LAKEWAY_HANG;
// A point in a cabin's own frame (x along its heading, y up from the hanger pivot, z to the right) in three.js world coordinates.
export function lakewayCabinPoint(c,x,y,z){const p=c.pose,a=c.swing||0,ax=x*Math.cos(a)-y*Math.sin(a),ay=x*Math.sin(a)+y*Math.cos(a);return [p[0]+ax*Math.cos(p[2])+z*Math.sin(p[2]),p[3]+ay,-p[1]-ax*Math.sin(p[2])+z*Math.cos(p[2])];}
// Where the cabin is heading next, for the label.
function headingName(s){const out=s<LAKEWAY_LOOP/2,hell=lakewayBoardPoint('地獄谷',out);return out?(s<hell?'地獄谷へ':'湖へ'):(s<hell?'地獄谷へ':'山頂へ');}
// 'lakeway-ride': at the end window facing the way the cabin goes. 'lakeway-view': from the air beside it.
export function lakewayShot(mode,time,{cabin=0,aspect=1.6,height=()=>0}={}){
 const state=lakewayFrame(time),c=state.cabins[cabin]||state.cabins[0],s=c.s;
 if(mode==='lakeway-ride'){
  const position=lakewayCabinPoint(c,WINDOW,EYE-H,0),ahead=lakewaySample(s+Math.max(30,c.speed*8)),fx=Math.cos(c.pose[2]),fz=-Math.sin(c.pose[2]);
  // Over the basin and the slope the rider looks a little down; in a station, straight ahead.
  const down=c.station?0:Math.min(30,Math.max(8,(c.pose[3]-height(c.pose[0],c.pose[1]))*.12)),dist=95;
  const target=[position[0]+fx*dist,position[1]-down,position[2]+fz*dist];
  const label='ロープウェイ · '+(c.station?c.station:headingName(s));
  return {position,target,fov:aspect<1?80:66,label,station:c.station,car:c};
 }
 const target=lakewayCabinPoint(c,0,2.6-H,0),side=aspect<1?-40:-30,back=-16,p=c.pose,cs=Math.cos(p[2]),sn=Math.sin(p[2]);
 const x=p[0]+cs*back+sn*(-side),y=p[1]+sn*back-cs*(-side),floor=height(x,y)+4;
 return {position:[x,Math.max(target[1]+6,floor),-y],target,fov:aspect<1?60:46,label:'ロープウェイを見る · '+(c.station?c.station:headingName(s)),station:c.station,car:c};
}
// The cabin a rider boards at a station: the next one to come round past the boarding point (on the wheel at the
// summit and the lake), at least `within` seconds from now.
export function lakewayRideCabin(time,name='山頂',within=0){const at=lakewayTimeAt(lakewayBoardPoint(name,true));let best=-1,wait=Infinity;
 for(let i=0;i<LAKEWAY_CABIN_COUNT;i++){const left=((time-i*LAKEWAY_HEADWAY)%LAKEWAY_PERIOD+LAKEWAY_PERIOD)%LAKEWAY_PERIOD;let w=((at-left)%LAKEWAY_PERIOD+LAKEWAY_PERIOD)%LAKEWAY_PERIOD;if(w<within)w+=LAKEWAY_PERIOD;if(w<wait){wait=w;best=i;}}return {cabin:best,wait};}
// Transfers: the clock is moved on so that a cabin reaches the boarding point `before` seconds after the button.
export const LAKEWAY_TRANSFER_BEFORE=14;
export function lakewayArrivalShift(time,before=LAKEWAY_TRANSFER_BEFORE){const {wait}=lakewayRideCabin(time,'山頂',0);return ((wait-before)%LAKEWAY_HEADWAY+LAKEWAY_HEADWAY)%LAKEWAY_HEADWAY;}
// Waiting on the summit platform (the outer one by the lane going out), watching the cabin come in and round the wheel.
// `boarded` turns true when it reaches the boarding point; then the rider is inside (the 'lakeway-ride' shot).
export function lakewayPlatformShot(time,{cabin=0,aspect=1.6}={}){
 const state=lakewayFrame(time),c=state.cabins[cabin]||state.cabins[0],st=LAKEWAY_STATIONS[0],yaw=LAKEWAY_YAWS[0],cs=Math.cos(yaw),sn=Math.sin(yaw);
 const at=(a,z,h)=>[st.x+cs*a+sn*z,LAKEWAY_FLOORS[0]+h,-(st.y+sn*a-cs*z)];
 const position=at(7.5,-6.6,1.6),target=lakewayCabinPoint(c,0,1.35-H,0),board=lakewayBoardPoint('山頂',true),gone=((c.s-board)%LAKEWAY_LOOP+LAKEWAY_LOOP)%LAKEWAY_LOOP;
 return {position,target,fov:aspect<1?74:58,label:'山頂 · 地獄谷・湖ゆきを待つ',station:null,car:c,boarded:gone<LAKEWAY_LOOP/2&&gone>.3&&!!c.station};
}
export {lakewayZoneAt};
