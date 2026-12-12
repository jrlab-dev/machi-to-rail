import {gatePoint,planeLanding,heliLanding,padPoint} from './island-entry.mjs?v=heli-slide-1';
// World coordinates on the two passenger bridges; Y is the finished floor.
const lobby=[1088,10.20,56.6];
const entrance=[
  [1105.1,10.30,51.5],[1102.18,10.20,51.5],
  [1100.65,10.20,53.0],[1097.0,10.20,53.62],
  [1092.35,10.20,54.43],lobby
];
const routes={
  plane:[lobby,[1085.82,10.20,49.65],[1083,10.20,44],[1078.2,9.00,34.4],planeLanding,gatePoint('plane',2.8,.062)],
  heli:[lobby,[1094.62,10.20,49.65],[1098.2,10.20,42.45],[1102.3,8.30,34.2],heliLanding,padPoint(3.05)]
};
const doors={plane:gatePoint('plane',0,1.05),heli:gatePoint('heli',0,.61)};
const blend=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const speed=3.4;
const approachSeconds=4.8;
const doorSeconds=1.28;
const fadeSeconds=.46;
function pathOf(points){
  const at=[0];
  for(let i=1;i<points.length;i++)at.push(at[i-1]+Math.hypot(...points[i].map((n,j)=>n-points[i-1][j])));
  return {points,at,length:at.at(-1)};
}
const entryPath=pathOf(entrance);
const paths=Object.fromEntries(Object.entries(routes).map(([kind,points])=>[kind,pathOf(points)]));
function pointAt(path,distance){
  const d=Math.max(0,Math.min(path.length,distance));
  for(let i=1;i<path.at.length;i++){
    if(d<=path.at[i])return path.points[i].map((n,j)=>blend(path.points[i-1][j],n,(d-path.at[i-1])/(path.at[i]-path.at[i-1])));
  }
  return path.points.at(-1);
}

const clamp=n=>Math.max(0,Math.min(1,n));
const blendAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
const slowEnds=t=>t-.065*Math.sin(2*Math.PI*t);
function smoothPoint(path,distance,r=.68){
  const point=pointAt(path,distance),before=pointAt(path,distance-r),after=pointAt(path,distance+r);
  return point.map((value,i)=>.70*value+.15*(before[i]+after[i]));
}

export function createGateWalk(){
  let phase='enter',kind=null,seconds=0,distance=0,reverseAt=0,reported=false;
  function start(entry=true){phase=entry?'enter':'lobby';kind=null;seconds=0;distance=0;reported=false;}
  function choose(which){
    if(phase!=='lobby'||!paths[which])return false;
    phase='walk';kind=which;seconds=0;distance=0;return true;
  }
  function back(){
    if(!['walk','boarding'].includes(phase))return false;
    phase='back';reverseAt=distance;seconds=0;return true;
  }
  function advance(dt){
    if(phase==='lobby')return;
    if(phase==='boarding'){
      seconds=Math.min(doorSeconds,seconds+dt);
      if(seconds>=doorSeconds&&!reported){reported=true;return kind;}
      return;
    }
    seconds+=dt;
    if(phase==='enter'){if(seconds>=approachSeconds)start(false);return;}
    if(phase==='walk'){
      const length=paths[kind].length;
      distance=length*slowEnds(clamp(seconds*speed/length));
      if(distance>=length){phase='boarding';seconds=0;}
    }else if(phase==='back'){
      distance=Math.max(0,reverseAt-Math.max(0,seconds-.6)*speed);
      if(seconds>=.6&&distance===0)start(false);
    }
  }
  function camera(aspect){
    const fov=aspect<1?Math.min(112,2*Math.atan(.93/aspect)*180/Math.PI):56;
    if(!kind){
      if(phase!=='enter')return {position:[1088,11.82,56.6],target:[1089.73,10.00,38.6],fov};
      const progress=clamp(seconds/approachSeconds),travel=entryPath.length*slowEnds(progress);
      const [x,y,z]=smoothPoint(entryPath,travel),look=pointAt(entryPath,travel+4);
      const yaw=blendAngle(Math.atan2(look[0]-x,z-look[2]),.096,ease((progress-.46)/.54));
      const tilt=blend(-.038,-.10,ease(progress));
      return {position:[x,y+1.62,z],target:[x+Math.sin(yaw)*18,y+1.62+Math.tan(tilt)*18,z-Math.cos(yaw)*18],fov};
    }
    const path=paths[kind],floor=smoothPoint(path,distance),pos=[floor[0],floor[1]+1.62,floor[2]];
    const ahead=pointAt(path,distance+4.1),behind=pointAt(path,distance-1.4);
    const door=doors[kind],end=ease((distance-path.length+8)/8);
    let yaw=Math.atan2(ahead[0]-behind[0],behind[2]-ahead[2]);
    let tilt=Math.atan2(ahead[1]-behind[1],Math.hypot(ahead[0]-behind[0],ahead[2]-behind[2]))*.40;
    // Look across the bridge to the aircraft as the last corner comes into view.
    yaw=blendAngle(yaw,Math.atan2(door[0]-pos[0],pos[2]-door[2]),end);
    tilt=blend(tilt,Math.atan2(door[1]-pos[1],Math.hypot(door[0]-pos[0],door[2]-pos[2])),end);
    yaw=blendAngle(.096,yaw,ease(distance/5.0));tilt=blend(-.10,tilt,ease(distance/5.0));
    if(phase==='boarding'){
      const u=ease(seconds/doorSeconds);
      const heli=kind==='heli',lean=(heli?2.87:2.58)*u;
      if(heli){
        const climb=ease((u-.43)/.56);
        pos[1]+=.96*climb;
        tilt=blend(tilt,-.18,climb);
      }else pos[1]-=lean*.064;
      pos[0]+=Math.sin(yaw)*lean;pos[2]-=Math.cos(yaw)*lean;
    }
    if(phase==='back'){
      // Turn toward the concourse, then face the gates once back at the choice point.
      const turnaround=ease(seconds/1.1)*ease(distance/5);
      yaw+=Math.PI*turnaround;
      tilt=blend(tilt,-tilt,turnaround);
    }
    return {position:pos,target:[pos[0]+Math.sin(yaw)*8,pos[1]+Math.tan(tilt)*8,pos[2]-Math.cos(yaw)*8],
      fov:blend(fov,aspect<1?87:62,ease(distance/8))};
  }
  function state(){
    const length=kind?paths[kind].length:0;
    const limit=phase==='enter'?approachSeconds:phase==='back'?.6+reverseAt/speed:phase==='boarding'?doorSeconds:length/speed;
    return {phase,kind,seconds,limit,progress:length?distance/length:0};
  }
  function fade(){
    if(phase==='enter')return 1-ease(seconds/.40);
    return phase==='boarding'?ease((seconds-doorSeconds+fadeSeconds)/fadeSeconds):0;
  }
  return {start,choose,back,advance,camera,state,fade,get phase(){return phase;}};
}
