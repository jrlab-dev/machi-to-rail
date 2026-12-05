// World coordinates on the two passenger bridges; Y is the finished floor.
const lobby=[1088,10.20,56.6];
const routes={
  plane:[lobby,[1085.82,10.20,49.65],[1083,10.20,44],[1078.2,9.00,34.4],[1085.4,7.50,32.7],[1090.1,7.20,24.5]],
  heli:[lobby,[1094.62,10.20,49.65],[1098.2,10.20,42.45],[1102.3,8.30,34.2],[1108.3,7.13,33],[1106.4,7.13,27.25]]
};
const doors={plane:[1087,8.35,20.2],heli:[1105.8,8.55,25.5]};
const blend=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const speed=3.4;
const approachSeconds=1.9;
const paths=Object.fromEntries(Object.entries(routes).map(([kind,points])=>{
  const at=[0];
  for(let i=1;i<points.length;i++)at.push(at[i-1]+Math.hypot(...points[i].map((n,j)=>n-points[i-1][j])));
  return [kind,{points,at,length:at.at(-1)}];
}));
function pointAt(path,distance){
  const d=Math.max(0,Math.min(path.length,distance));
  for(let i=1;i<path.at.length;i++){
    if(d<=path.at[i])return path.points[i].map((n,j)=>blend(path.points[i-1][j],n,(d-path.at[i-1])/(path.at[i]-path.at[i-1])));
  }
  return path.points.at(-1);
}

export function createGateWalk(){
  let phase='enter',kind=null,seconds=0,distance=0,reverseAt=0;
  function start(entry=true){phase=entry?'enter':'lobby';kind=null;seconds=0;distance=0;}
  function choose(which){
    if(phase!=='lobby'||!paths[which])return false;
    phase='walk';kind=which;seconds=0;distance=0;return true;
  }
  function back(){
    if(!['walk','boarding'].includes(phase))return false;
    phase='back';reverseAt=distance;seconds=0;return true;
  }
  function advance(dt){
    if(phase==='lobby'||phase==='boarding')return;
    seconds+=dt;
    if(phase==='enter'){if(seconds>=approachSeconds)start(false);return;}
    if(phase==='walk'){
      distance=Math.min(paths[kind].length,seconds*speed);
      if(distance===paths[kind].length){phase='boarding';return kind;}
    }else if(phase==='back'){
      distance=Math.max(0,reverseAt-Math.max(0,seconds-.6)*speed);
      if(seconds>=.6&&distance===0)start(false);
    }
  }
  function camera(aspect){
    const fov=aspect<1?Math.min(105,2*Math.atan(.84/aspect)*180/Math.PI):53;
    if(!kind){
      const z=phase==='enter'?blend(57.5,56.6,ease(seconds/approachSeconds)):56.6;
      return {position:[1088,11.82,z],target:[1089.73,9.55,z-18],fov};
    }
    const path=paths[kind],floor=pointAt(path,distance),pos=[floor[0],floor[1]+1.62,floor[2]];
    const ahead=pointAt(path,distance+3.6),behind=pointAt(path,distance-2);
    const door=doors[kind];
    const end=ease((distance-path.length+6)/6);
    let yaw=Math.atan2(ahead[0]-behind[0],behind[2]-ahead[2]);
    let tilt=Math.atan2(ahead[1]-behind[1],Math.hypot(ahead[0]-behind[0],ahead[2]-behind[2]))*.65;
    const blendAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
    yaw=blendAngle(yaw,Math.atan2(door[0]-pos[0],pos[2]-door[2]),end);
    tilt=blend(tilt,Math.atan2(door[1]-pos[1],Math.hypot(door[0]-pos[0],door[2]-pos[2])),end);
    yaw=blendAngle(.096,yaw,ease(distance/6));tilt=blend(-.125,tilt,ease(distance/6));
    if(phase==='back'){
      // Turn toward the concourse, then face the gates once back at the choice point.
      const turnaround=ease(seconds/1.1)*ease(distance/5);
      yaw+=Math.PI*turnaround;
      tilt=blend(tilt,-tilt,turnaround);
    }
    return {position:pos,target:[pos[0]+Math.sin(yaw)*8,pos[1]+Math.tan(tilt)*8,pos[2]-Math.cos(yaw)*8],
      fov:blend(fov,aspect<1?81:64,ease(distance/8))};
  }
  function state(){return {phase,kind,seconds,limit:phase==='enter'?approachSeconds:phase==='back'?.6+reverseAt/speed:kind?paths[kind].length/speed:0};}
  return {start,choose,back,advance,camera,state,get phase(){return phase;}};
}
