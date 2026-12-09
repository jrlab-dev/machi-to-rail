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
    const lobby=ease(seconds/6)*(1-ease((seconds-10)/6));
    const garden=ease((seconds-16)/5)*(1-ease((seconds-23)/6));
    angle=mix(-.11,-.34,ease((seconds-29)/6))-.86*lobby+.32*garden;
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
  const liftX=-125,liftZ=-90,stairsEnd=-83.2;
  let lookoutAngle=.24,boardAfterEntry=false,outsideWanted=false;
  // While the lift carries the rider, a second shot watches the glass car from
  // beyond the tower. It follows the car height only, so the ride keeps its pace.
  const liftPhases=['boardLift','up','galleryWalk','observatory','galleryReturn','down','exitLift'];
  const outsideAngle=Math.PI/2;
  function faceShore(dx,dz){
    // Keep this window fixed to the tower during the visit, as the island moves past.
    const bay=Math.PI/18;
    lookoutAngle=(Math.floor(Math.atan2(dz,dx)/bay)+.5)*bay;
  }
  function shotAt(x,y,z,angle,pitch=0,fov=69){
    return {position:[x,y,z],target:[x+30*Math.cos(angle),y+30*Math.tan(pitch),z+30*Math.sin(angle)],fov};
  }
  function entryShot(t){
    const z=mix(-36,stairsEnd,ease(t/12));
    const floor=mix(90.62,lowerFloor,clamp((-45-z)/18));
    return shotAt(liftX,floor+1.62,z,-Math.PI/2,mix(.282,.045,ease(t/9)));
  }
  function galleryTurn(){
    return Math.atan2(Math.sin(lookoutAngle+Math.PI/2),Math.cos(lookoutAngle+Math.PI/2));
  }
  function galleryArcTime(){return Math.max(1.5,16.5*Math.abs(galleryTurn())/4);}
  function galleryDuration(){return 5+galleryArcTime()+2;}
  function galleryShot(t,back=false){
    const turn=galleryTurn(),arc=galleryArcTime(),end=galleryDuration();
    const time=back?end-clamp((t-1.3)/end)*end:t;
    const u=ease((time-5)/arc),last=ease((time-5-arc)/2);
    const angle=-Math.PI/2+turn*u;
    const radius=16.5*ease(time/5)+7.55*last;
    const tangentBias=Math.sign(turn)*Math.PI/2*ease((time-3.4)/2.4)*(1-last);
    const gaze=angle+tangentBias+(back?Math.PI*ease(t/1.3):0);
    const pitch=mix(0,-.29,last);
    return shotAt(liftX+radius*Math.cos(angle),upperFloor+1.58,liftZ+radius*Math.sin(angle),gaze,pitch,mix(69,66,last));
  }
  let building=null,booked=null,leaveFromZ=14;
  function move(next,time=0){phase=next;seconds=time;if(!liftPhases.includes(next))outsideWanted=false;}
  function offer(){
    if(phase!=='walk'||booked)return null;
    if(seconds<12)return 'west';
    return seconds>=22&&seconds<35?'east':null;
  }
  function start(next){
    if(next.startsWith('free-exit-')){building=next.slice(10);leaveFromZ=lobbies[building].insideZ;move('leave');return;}
    if(next==='free-west'||next==='free-east'){building=next.slice(5);booked=null;move('enter');return;}
    if(next==='ascend'){
      boardAfterEntry=phase==='hub';
      move(boardAfterEntry?'towerEntry':'boardLift');
      return;
    }
    if(next==='descend'){move('galleryReturn');return;}
    boardAfterEntry=false;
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
    if(['galleryWalk','galleryReturn','observatory'].includes(phase))return upperFloor;
    if(phase!=='up'&&phase!=='down')return lowerFloor;
    const progress=ease((seconds-1)/20);
    return mix(lowerFloor,upperFloor,phase==='up'?progress:1-progress);
  }
  function liftDoor(){
    if(['galleryWalk','galleryReturn','observatory'].includes(phase))return -1;
    if(phase!=='up'&&phase!=='down')return 1;
    const open=1-ease(seconds)-ease(seconds-21);
    return phase==='up'?open:-open;
  }
  function cameraPose(){
    if(building&&['eastWalk','eastBack','alight','plaza','enter','lobby','leave'].includes(phase))return branchShot();
    if(phase==='walk')return walkingShot(seconds);
    if(phase==='towerEntry'||phase==='tower')return entryShot(phase==='tower'?12:seconds);
    if(phase==='boardLift'||phase==='exitLift'){
      const entering=phase==='boardLift',step=ease(seconds/3);
      const z=entering?mix(stairsEnd,liftZ,step):mix(liftZ,stairsEnd,step);
      const height=entering?mix(1.62,1.58,step):mix(1.58,1.62,step);
      const angle=entering?-Math.PI/2:Math.PI/2-Math.PI*ease((seconds-3)/1.8);
      return shotAt(liftX,lowerFloor+height,z,angle,entering?.045*(1-step):.045*ease((seconds-3)/1.8));
    }
    if(phase==='up'||phase==='down'){
      const up=phase==='up',y=liftHeight()+1.58,rise=(y-1.58-lowerFloor)/(upperFloor-lowerFloor);
      const boardingAngle=up?-Math.PI/2:Math.PI/2,sideWindow=.42;
      const approach=ease((seconds-.35)/3.4),arrive=ease((seconds-19)/3);
      const angle=mix(mix(boardingAngle,sideWindow,approach),up?-Math.PI/2:Math.PI/2,arrive);
      return shotAt(liftX,y,liftZ,angle,mix(.017,-.335,rise)*approach*(1-arrive));
    }
    if(phase==='galleryWalk'||phase==='galleryReturn')return galleryShot(seconds,phase==='galleryReturn');
    if(phase==='observatory')return galleryShot(galleryDuration());
    return null;
  }
  // Looks through the entrance-side notch of the tower galleries, slightly
  // below the car while it travels and level with it at both landings.
  function outsidePose(aspect=1.5){
    const height=liftHeight(),center=height+1.6;
    const drop=8*ease((height-lowerFloor)/16)*(1-ease((height-(upperFloor-26))/22));
    // Far enough that one lattice girder never covers the whole car height.
    const distance=aspect<1?38:34;
    return {position:[liftX+distance*Math.cos(outsideAngle),center-drop,liftZ+distance*Math.sin(outsideAngle)],
      target:[liftX,center+.15,liftZ],fov:aspect<1?40:30};
  }
  function riderPose(){
    // Riding, the player stands at the glass beside the others, clear of the door joint.
    if(phase==='up'||phase==='down')return {x:liftX+.5,y:liftHeight(),z:liftZ+1.3,yaw:Math.PI/2};
    const shot=cameraPose();if(!shot)return null;
    const [x,y,z]=shot.position,eye=phase==='galleryWalk'||phase==='galleryReturn'||phase==='observatory'?1.58:y-liftHeight();
    return {x,y:y-Math.min(1.62,Math.max(1.5,eye)),z,yaw:Math.atan2(shot.target[2]-z,shot.target[0]-x)};
  }
  function nextStop(){
    switch(phase){
      case 'walk':return booked==='west'?[6,'alight']:booked==='east'?[35,'eastWalk']:[48,'towerEntry'];
      case 'eastWalk':return [26,'alight'];
      case 'alight':return [5,'plaza'];
      case 'enter':return [9,'lobby'];
      case 'leave':return [leaveDuration(),building==='east'?'eastBack':'walk'];
      case 'eastBack':return [27,'walk'];
      case 'towerEntry':return [12,boardAfterEntry?'boardLift':'tower'];
      case 'boardLift':return [3,'up'];
      case 'up':return [22,'galleryWalk'];
      case 'galleryWalk':return [galleryDuration(),'observatory'];
      case 'galleryReturn':return [galleryDuration()+1.3,'down'];
      case 'down':return [22,'exitLift'];
      case 'exitLift':return [4.8,'tower'];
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
  return {start,cameraPose,outsidePose,faceShore,advance,
    get liftRide(){return liftPhases.includes(phase);},
    get outside(){return outsideWanted&&liftPhases.includes(phase);},
    setOutside(on){outsideWanted=!!on&&liftPhases.includes(phase);},
    freeStart(){return {x:-410,y:deckEye-1.62-.515,z:38};},
    freeConnections(position){
      const walk=walkingShot(0).position,entrance=entryShot(12).position;
      return [{x:walk[0],z:walk[2],radius:18,action:'walk',label:'動く歩道に乗る'},
        {x:entrance[0],z:entrance[2],radius:10,action:'up',label:'エレベーターに乗る'},
        ...Object.entries(lobbies).map(([side,p])=>({x:p.x,z:p.doorZ+6,radius:7,action:position&&position.z<p.doorZ?'free-exit-'+side:'free-'+side,label:position&&position.z<p.doorZ?'動く歩道に戻る':'ロビーに入る'}))];
    },get phase(){return phase;},get seconds(){return seconds;},
    get building(){return building;},get offer(){return offer();},get liftHeight(){return liftHeight();},
    modelState(){
      const door=openLobbyDoor();
      // Where the player stands on the deck, so belt passengers step around them.
      const pose=this.freePosition?null:cameraPose(),free=this.freePosition;
      const walker=free?{x:free.x,z:free.z}:pose&&pose.position[1]<lowerFloor+2.5?{x:pose.position[0],z:pose.position[2]}:null;
      return {walker,liftHeight:liftHeight(),liftDoor:liftDoor(),direction:phase==='up'?1:phase==='down'?-1:0,
        seconds:clock,beltTravel,rider:outsideWanted&&liftPhases.includes(phase)?riderPose():null,lobbyDoors:{west:building==='west'?door:0,east:building==='east'?door:0}};
    }
  };
}
