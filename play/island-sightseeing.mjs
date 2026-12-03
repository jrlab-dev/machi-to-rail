import {CatmullRomCurve3,Vector3} from 'three';

// Start and end on runway 09. The long offshore leg keeps the island
// on the passenger's right, in the same window as the starboard wing.
const waypoints=[
  [955,1.47,-125],[1120,1.47,-125],[1270,1.47,-125],[1430,18,-125],
  [1640,82,-110],[1830,145,60],[1720,175,280],[1250,170,360],
  [530,155,380],[-475,145,375],[-940,160,275],[-1210,185,-35],
  [-1170,200,-500],[-690,195,-740],[120,165,-655],[580,105,-360],
  [785,44,-149],[920,8,-125],[995,1.47,-125],[1130,1.47,-125]
];
const course=new CatmullRomCurve3(waypoints.map(p=>new Vector3(...p)));
course.arcLengthDivisions=1800;
export const tourDuration=90;
const ramp=.1;
function progress(t){
  if(t<ramp)return t*t/(2*ramp*(1-ramp));
  if(t>1-ramp)return 1-progress(1-t);
  return (t-ramp/2)/(1-ramp);
}
export function sightseeingPose(seconds){
  const u=progress(Math.max(0,Math.min(1,seconds/tourDuration)));
  const p=course.getPointAt(u),d=course.getTangentAt(u);
  const ahead=course.getTangentAt(Math.min(1,u+.007));
  const bend=Math.atan2(d.x*ahead.z-d.z*ahead.x,d.x*ahead.x+d.z*ahead.z);
  return {x:p.x,y:Math.max(1.47,p.y),z:p.z,yaw:Math.atan2(-d.z,d.x),
    pitch:Math.asin(d.y),bank:Math.min(.18,Math.max(-.18,bend*.7)),scale:1};
}
