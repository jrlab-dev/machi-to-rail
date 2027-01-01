import {seatFrame} from './flight-seat.mjs';
import {adjustedCamera,bindViewGestures,dragAdjustment,neutralAdjustment,zoomAdjustment} from './camera-adjustment.mjs?v=island-tour-1';

// Use the same sight line as the original front seats. The American
// models face -Z, with the camera placed just ahead of the aircraft.
export function cabinFrame(kind,aspect){
 if(kind==='train')return {fov:43,low:38,high:85};
 const seat=seatFrame(kind,'front',aspect);
 return kind==='heli'
  ?{fov:seat.fov,slope:Math.tan(seat.pitch),low:44,high:86}
  :{fov:seat.fov,slope:seat.dir[1]/seat.dir[0],low:38,high:85};
}

// Match the main game's time-based drag limit, including the first movement
// past the tap threshold. America measures its orbit from +Z instead of +X.
export function bindAmericaView(canvas,{isOrbit,rotate,zoom,now=()=>performance.now()}){
 let last=0,reversed=false,offset=neutralAdjustment();
 function nudge(dx,dy){offset=dragAdjustment(offset,dx,dy)}
 const gestures=bindViewGestures(canvas,{
  onStart(){last=now()},
  drag(dx,dy){
   const t=now(),limit=Math.min(40,t-last)*.32;
   last=t;
   const scale=Math.min(1,limit/(Math.hypot(dx,dy)||1));
   dx*=scale;dy*=scale;
   if(isOrbit())rotate(-dx*.0022,dy*.0018);
   else nudge(dx*.45,dy*.45);
  },
  pinch:zoom,wheel:zoom,tap(){}
 });
 return {
  reset(){gestures.cancel();offset=neutralAdjustment();reversed=false},
  resetInput:gestures.cancel,
  nudge,
  zoomBy(factor,frame){
   offset=zoomAdjustment(offset,factor);
   // Avoid a dead zone when reversing zoom at a field-of-view limit.
   if(frame)offset.zoom=Math.max(frame.low/frame.fov,Math.min(frame.high/frame.fov,offset.zoom));
  },
  get zoom(){return offset.zoom},
  reverse(){reversed=!reversed},
  sight(eye,aim){
   // Reverse the original line of sight before applying the drag so pitch
   // follows the finger on both sides. Never change a saved camera target.
   const target=aim.clone();
   if(reversed)target.subVectors(eye,aim).add(eye);
   this.adjust(eye,target,true);
   return target;
  },
  adjust(eye,aim,inside){
   if(!offset.yaw&&!offset.pitch&&(inside||offset.zoom===1))return;
   const shot=adjustedCamera({position:eye.toArray(),target:aim.toArray(),fov:43},offset,inside?'front':'follow');
   if(inside)aim.fromArray(shot.target);
   else eye.fromArray(shot.position);
  }
 };
}

// Labels are centered horizontally and sit just above their map point.
// Try the nearest rows first, then fan out to the sides on short screens.
export function labelSlot(x,y,w,width,height,occupied){
 const short=height<=500,gap=short?29:34;
 if(x<0||x>width||y<40||y>height-(short?48:75))return null;
 const low=short?84:96,high=height-(short?90:126);
 for(const dx of [0,-48,48,-96,96,-142,142]){
  const left=Math.max(4+w/2,Math.min(width-4-w/2,x+dx));
  for(const row of [0,-1,1,-2,2,-3,3]){
   const top=y+row*gap;
   if(top<low||top>high||(left-w/2<150&&top<(short?130:149)))continue;
   if(occupied.every(([a,h,l])=>Math.abs(top-h)>=gap-.1||Math.abs(left-a)>=(w+l)/2+3))return {left,top};
  }
 }
 return null;
}
