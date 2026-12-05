// Positions are metres in ship-local space. The lower landing is above the deck;
// the elevator camera uses the very same floor height as its moving cabin.
const deckEye=92.24,lowerFloor=93.05,upperFloor=324.5;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{const u=clamp(t);return u*u*(3-2*u);};
const mix=(a,b,t)=>a+(b-a)*t;
const lobbies={
  west:{x:-364,doorZ:8,insideZ:-4},east:{x:76,doorZ:1.5,insideZ:-11}
};
function eyeLevel(x,z,yaw,pitch=.035){
  return {position:[x,deckEye,z],target:[x+24*Math.cos(yaw),deckEye+24*Math.tan(pitch),z+24*Math.sin(yaw)],fov:69};
}
function westLaneX(t){
  if(t<6)return mix(-410,-364,t/6);
  if(t<=12)return -364;
  return mix(-364,-130,clamp((t-12)/23));
}

function walkingShot(seconds){
  let x,z,angle;
  if(seconds<35){
    x=westLaneX(seconds);z=25;
    angle=mix(-.11,-.34,ease((seconds-29)/6));
  }else if(seconds<39){
    const t=(seconds-35)/4,a=t*Math.PI/2;
    x=-130+5*Math.sin(a);z=20+5*Math.cos(a);
    angle=mix(-.34,-Math.PI/2,ease(t));
  }else{
    x=-125;z=mix(20,-36,clamp((seconds-39)/9));angle=-Math.PI/2;
  }
  const pitch=.045+.22*ease((seconds-34)/8)+.017*ease((seconds-43)/5);
  return eyeLevel(x,z,angle,pitch);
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
  let building=null,booked=null,leaveFromZ=14;
  function move(next,time=0){phase=next;seconds=time;}
  function offer(){
    if(phase!=='walk'||booked)return null;
    if(seconds<12)return 'west';
    return seconds>=22&&seconds<35?'east':null;
  }
  function start(next){
    if(next==='west'||next==='east'){
      if(offer()!==next)return;
      building=next;booked=next;
      if(next==='west'&&seconds>=6){booked=null;move('alight');}
      return;
    }
    if(next==='enter'&&phase!=='plaza')return;
    if(next==='leave'){
      if(phase!=='plaza'&&phase!=='lobby')return;
      leaveFromZ=phase==='lobby'?lobbies[building].insideZ:14;
    }
    if(next==='walk'||next==='hub'){building=null;booked=null;}
    move(next);
  }
  function leaveDuration(){return 3+(building==='west'?25-leaveFromZ:19-leaveFromZ)/2.8;}
  function branchShot(){
    const {x,insideZ}=lobbies[building];
    if(phase==='eastWalk')return eyeLevel(mix(-130,x,clamp(seconds/26)),25,-.11);
    if(phase==='eastBack'){
      if(seconds<=24)return eyeLevel(mix(x,-119,seconds/24),19,Math.PI);
      const t=ease((seconds-24)/3);
      return eyeLevel(mix(-119,-125,t),mix(19,20,t),Math.PI+.5*Math.PI*t);
    }
    if(phase==='leave'){
      const exitZ=building==='west'?25:19,end=leaveDuration();
      const z=mix(leaveFromZ,exitZ,clamp((seconds-1.3)/(end-3)));
      const yaw=mix(-Math.PI/2,Math.PI/2,ease(seconds/1.3))+
        (building==='west'?-Math.PI/2-.11:Math.PI/2)*ease((seconds-end+1.7)/1.7);
      const shot=eyeLevel(x,z,yaw);
      if(leaveFromZ<14)shot.fov=mix(79,69,ease(seconds/1.3));
      return shot;
    }
    if(phase==='alight'){
      const t=ease(seconds/5);
      return eyeLevel(x,mix(25,14,t),mix(-.11,-Math.PI/2,ease(seconds/2)));
    }
    const t=phase==='lobby'?1:phase==='enter'?clamp(seconds/9):0;
    const settle=ease((t-.55)/.45);
    const shot=eyeLevel(x,mix(14,insideZ,ease(t)),-Math.PI/2,mix(.035,.075,settle));
    shot.fov=mix(69,79,settle);
    return shot;
  }
  function openLobbyDoor(){
    if(!building||!['enter','leave','lobby'].includes(phase))return 0;
    const z=branchShot().position[2],distance=Math.abs(z-lobbies[building].doorZ);
    return 1-ease((distance-2.6)/3.4);
  }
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
    if(building&&['eastWalk','eastBack','alight','plaza','enter','lobby','leave'].includes(phase))return branchShot();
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
  function nextStop(){
    switch(phase){
      case 'walk':return booked==='west'?[6,'alight']:booked==='east'?[35,'eastWalk']:[48,'tower'];
      case 'eastWalk':return [26,'alight'];
      case 'alight':return [5,'plaza'];
      case 'enter':return [9,'lobby'];
      case 'leave':return [leaveDuration(),building==='east'?'eastBack':'walk'];
      case 'eastBack':return [27,'walk'];
      case 'up':return [22,'observatory'];
      case 'down':return [22,'tower'];
      default:return null;
    }
  }
  function advance(delta){
    let changed=false,remaining=delta;
    clock+=delta;
    // Keep each belt aligned with the rider. It keeps running across the fixed landing.
    while(remaining>0){
      const stop=nextStop(),step=stop?Math.min(remaining,Math.max(0,stop[0]-seconds)):remaining;
      let travel=8*step;
      if(phase==='walk'){
        for(const [a,b,speed] of [[0,6,46/6],[12,35,234/23],[39,48,56/9]]){
          travel+=(speed-8)*Math.max(0,Math.min(seconds+step,b)-Math.max(seconds,a));
        }
      }
      beltTravel+=travel;
      if(!stop)break;
      seconds+=step;remaining-=step;
      if(seconds<stop[0])break;
      const previous=phase;
      const resume=previous==='eastBack'?39:previous==='leave'&&stop[1]==='walk'?12:0;
      move(stop[1],resume);booked=null;
      if(phase==='walk')building=null;
      changed=true;
    }
    return changed;
  }
  return {start,cameraPose,faceShore,advance,get phase(){return phase;},get seconds(){return seconds;},
    get building(){return building;},get offer(){return offer();},get liftHeight(){return liftHeight();},
    modelState(){
      const door=openLobbyDoor();
      return {liftHeight:liftHeight(),liftDoor:liftDoor(),direction:phase==='up'?1:phase==='down'?-1:0,
        seconds:clock,beltTravel,lobbyDoors:{west:building==='west'?door:0,east:building==='east'?door:0}};
    }
  };
}
