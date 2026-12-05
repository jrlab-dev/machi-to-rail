// Positions are metres in ship-local space. The lower landing is above the deck;
// the elevator camera uses the very same floor height as its moving cabin.
const deckEye=92.24,lowerFloor=93.05,upperFloor=324.5;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{const u=clamp(t);return u*u*(3-2*u);};
const mix=(a,b,t)=>a+(b-a)*t;

function walkingShot(seconds){
  let x,z,angle;
  if(seconds<35){
    x=mix(-410,-130,seconds/35);z=25;
    angle=mix(-.11,-.34,ease((seconds-29)/6));
  }else if(seconds<39){
    const t=(seconds-35)/4,a=t*Math.PI/2;
    x=-130+5*Math.sin(a);z=20+5*Math.cos(a);
    angle=mix(-.34,-Math.PI/2,ease(t));
  }else{
    x=-125;z=mix(20,-36,clamp((seconds-39)/9));angle=-Math.PI/2;
  }
  const pitch=.045+.22*ease((seconds-34)/8)+.017*ease((seconds-43)/5);
  return {position:[x,deckEye,z],target:[x+24*Math.cos(angle),deckEye+24*Math.tan(pitch),z+24*Math.sin(angle)],fov:69};
}

export function createShipVisit(){
  let phase='hub',seconds=0,clock=0,beltTravel=0;
  let lookoutX=-117,lookoutZ=-57,lookoutAngle=Math.atan2(117,469);
  function faceShore(dx,dz){
    const side=dx<0?-1:1;
    lookoutX=-125+side*7.65;lookoutZ=-54;
    // Looking slightly outboard keeps the tower and car clear of the sightline.
    lookoutAngle=Math.atan2(dz,side*Math.max(Math.abs(dx),Math.abs(dz)*.45));
  }
  function start(next){phase=next;seconds=0;}
  function liftHeight(){
    if(phase==='observatory')return upperFloor;
    if(phase!=='up'&&phase!=='down')return lowerFloor;
    const progress=ease((seconds-1)/20);
    return mix(lowerFloor,upperFloor,phase==='up'?progress:1-progress);
  }
  function liftDoor(){
    if(phase==='observatory')return -1;
    if(phase!=='up'&&phase!=='down')return 1;
    const open=1-ease(seconds)-ease(seconds-21);
    return phase==='up'?open:-open;
  }
  function cameraPose(){
    if(phase==='walk'||phase==='tower')return walkingShot(phase==='walk'?seconds:48);
    if(phase==='up'||phase==='down'){
      const y=liftHeight()+1.58;
      // Face the outer glazing. The deck slides underneath as the cabin rises.
      const rise=(y-1.58-lowerFloor)/(upperFloor-lowerFloor);
      const sideWindow=Math.atan2(5,30),boardingDoor=phase==='up'?1.28:-1.28;
      const angle=mix(boardingDoor,sideWindow,ease((seconds-.4)/3.7));
      return {position:[-125,y,-53],target:[-125+30*Math.cos(angle),y+mix(.5,-11,rise),-53+30*Math.sin(angle)],fov:69};
    }
    if(phase==='observatory'){
      return {position:[lookoutX,326.12,lookoutZ],target:[lookoutX+480*Math.cos(lookoutAngle),215,lookoutZ+480*Math.sin(lookoutAngle)],fov:66};
    }
    return null;
  }
  return {start,cameraPose,faceShore,get phase(){return phase;},get seconds(){return seconds;},get liftHeight(){return liftHeight();},
    advance(delta){
      clock+=delta;
      const crossingTime=phase==='walk'?Math.max(0,Math.min(seconds+delta,48)-Math.max(seconds,39)):0;
      beltTravel+=8*(delta-crossingTime)+(56/9)*crossingTime;
      if(phase!=='walk'&&phase!=='up'&&phase!=='down')return false;
      seconds+=delta;
      if(seconds<(phase==='walk'?48:22))return false;
      start(phase==='up'?'observatory':'tower');return true;
    },
    modelState(){return {liftHeight:liftHeight(),liftDoor:liftDoor(),direction:phase==='up'?1:phase==='down'?-1:0,seconds:clock,beltTravel};}
  };
}
