import {adjustedCamera,bindViewGestures,dragAdjustment,neutralAdjustment} from './camera-adjustment.mjs?v=island-tour-1';

// Match the main game's time-based drag limit, including the first movement
// past the tap threshold. America measures its orbit from +Z instead of +X.
export function bindAmericaView(canvas,{isOrbit,rotate,zoom,now=()=>performance.now()}){
 let last=0,reversed=false,offset=neutralAdjustment();
 const gestures=bindViewGestures(canvas,{
  onStart(){last=now()},
  drag(dx,dy){
   const t=now(),limit=Math.min(40,t-last)*.32;
   last=t;
   const scale=Math.min(1,limit/(Math.hypot(dx,dy)||1));
   dx*=scale;dy*=scale;
   if(isOrbit())rotate(-dx*.0022,dy*.0018);
   else offset=dragAdjustment(offset,dx*.45,dy*.45);
  },
  pinch:zoom,wheel:zoom,tap(){}
 });
 return {
  reset(){gestures.cancel();offset=neutralAdjustment();reversed=false},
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
   if(!offset.yaw&&!offset.pitch)return;
   const shot=adjustedCamera({position:eye.toArray(),target:aim.toArray(),fov:43},offset,inside?'front':'follow');
   if(inside)aim.fromArray(shot.target);
   else eye.fromArray(shot.position);
  }
 };
}
