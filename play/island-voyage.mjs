// Surveyed in scene coordinates (metres). X points east; negative Z is north.
// Each waypoint gives seconds, X, height, Z, and roll about the aircraft nose.
export const shipDeckHeight=90;
const shipPavement=shipDeckHeight+.48, shipPad=shipDeckHeight+.46;
const runwayHeight=1.47, islandPad=7.07, shipRunway=-4465;
const heliShipX=-3270, heliShipZ=-4755;

const planeOut=[
  [0,955,runwayHeight,-125,0],[4,1000,runwayHeight,-125,0],[9,1240,runwayHeight,-125,0],
  [12,1440,14,-125,0],[17,1850,99,-120,-.12],[23,2170,168,-298,-.20],
  [29,2175,210,-775,-.21],[35,1750,225,-1390,-.15],[42,840,227,-1750,-.07],
  [49,-370,215,-1950,-.03],[56,-1450,204,-2060,.10],[63,-2410,190,-1830,.13]
];
const planeHome=[
  [69,-2910,180,-1410,.22],[74,-3000,165,-922,.22],[81,-2590,170,-540,.16],
  [90,-1370,178,-470,-.03],[96,-490,157,-515,-.04],[102,290,117,-440,.10],
  [108,689,70,-256,.09],[113,835,33,-149,-.08],[117,934,9,-125,0],
  [120,1012,runwayHeight,-125,0],[125,1115,runwayHeight,-125,0],[129,1130,runwayHeight,-125,0]
];
const planeToShip=[
  [67,-2870,198,-1680,-.14],[73,-3400,222,-1870,-.22],[81,-3620,250,-2630,-.12],
  [88,-3900,240,-3300,.17],[95,-4500,230,-3710,.12],[102,-5140,211,-3860,-.13],
  [109,-5380,181,-4190,-.21],[116,-5140,150,-4418,-.10],[123,-4670,shipPavement+30,shipRunway,0],
  [128,-4400,shipPavement+9,shipRunway,0],[131,-4300,shipPavement,shipRunway,0],[137,-4140,shipPavement,shipRunway,0],
  [143,-4070,shipPavement,shipRunway,0]
];
const planeFromShip=[
  [0,-4070,shipPavement,shipRunway,0],[5,-4000,shipPavement,shipRunway,0],[11,-3660,shipPavement,shipRunway,0],
  [15,-3320,shipPavement+28,shipRunway,0],[21,-2710,192,-4430,.08],[28,-1990,242,-4170,.17],
  [37,-1410,251,-3260,.16],[45,-1250,222,-2220,-.06],[53,-830,185,-1340,-.12],
  [61,-85,138,-720,-.05],[67,445,104,-406,.05],[72,740,57,-212,.06],
  [76,868,23,-139,-.05],[80,969,4,-125,0],[82,1020,runwayHeight,-125,0],
  [88,1126,runwayHeight,-125,0],[91,1130,runwayHeight,-125,0]
];

// Follow the two long guideway straights and their end curves from the outside.
// Keeping the station side open puts the train under the helicopter's left window.
const heliOut=[
  [0,1105.5,islandPad,25.5,0],[4,1105.5,39,25.5,0],[8,1040,65,112,-.05],
  [16,570,62,128,0],[24,20,63,128,0],[31,-450,67,128,0],[36,-755,70,122,-.08],
  [40,-963,77,38,-.12],[43,-1048,84,-84,-.13],[47,-1076,89,-227,-.12],
  [51,-994,93,-368,-.11],[55,-855,92,-461,-.05],[57,-747,92,-488,0]
];
const heliHome=[
  [61,-510,83,-505,0],[70,92,67,-510,0],[78,660,67,-510,0],[88,1358,73,-506,.06],
  [93,1575,77,-423,.12],[98,1670,79,-235,.12],[103,1620,77,-41,.12],
  [108,1450,67,105,.10],[112,1230,60,118,0],[117,1105.5,46,25.5,-.03],
  [122,1105.5,islandPad,25.5,0]
];
const heliToShip=[
  [62,-480,112,-598,-.15],[68,-364,151,-925,-.16],[76,-610,187,-1540,-.08],
  [87,-1170,230,-2560,0],[97,-1560,254,-3500,-.05],[106,-1840,225,-4330,0],
  [113,-2080,215,-4820,-.10],[121,-2530,196,-5005,-.12],[128,-2980,shipPad+70,-4950,-.06],
  [133,-3160,shipPad+45,-4865,-.04],[139,heliShipX,shipPad+38,heliShipZ,0],
  [145,heliShipX,shipPad,heliShipZ,0]
];
const heliFromShip=[
  [0,heliShipX,shipPad,heliShipZ,0],[5,heliShipX,shipPad+43,heliShipZ,0],[10,-3110,shipPad+74,-4940,-.06],
  [17,-2670,184,-5020,-.07],[25,-2135,192,-4750,.08],[35,-1440,191,-3950,.05],
  [46,-627,177,-2870,0],[57,140,145,-1870,.04],[67,825,107,-934,-.05],
  [73,1280,98,-608,.10],[80,1610,87,-390,.13],[86,1630,77,-117,.12],
  [92,1410,67,98,.10],[99,1105.5,51,25.5,0],[105,1105.5,islandPad,25.5,0]
];

const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const smooth=t=>t*t*(3-2*t);
const angleBetween=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;

// Horizontal tangents carry heading through each bend. Monotone vertical
// tangents prevent wheels or skids from overshooting a level landing surface.
function coordinateVelocity(points,i,k){
  if(i===0||i===points.length-1)return 0;
  const a=points[i-1],b=points[i],c=points[i+1],before=b[0]-a[0],after=c[0]-b[0];
  const left=(b[k]-a[k])/before,right=(c[k]-b[k])/after;
  if(!left||!right)return 0;
  const lateral=k===1?3:1;
  if(k!==2&&(a[lateral]!==b[lateral]||b[lateral]!==c[lateral]))
    return (after*left+before*right)/(before+after);
  if(left*right<0)return 0;
  const w1=2*after+before,w2=after+2*before;
  return (w1+w2)/(w1/left+w2/right);
}
function makeCourse(points,branchIndex,branchVelocity){
  const velocities=points.map((_,i)=>i===branchIndex?branchVelocity:
    [1,2,3].map(k=>coordinateVelocity(points,i,k)));
  return {points,velocities};
}
function itinerary(out,home,ship,back,offerStart,branchVelocity){
  const end=out.length-1;
  return {home:makeCourse([...out,...home],end,branchVelocity),
    ship:makeCourse([...out,...ship],end,branchVelocity),back:makeCourse(back),
    timing:Object.freeze({offerStart,branchAt:out[end][0],islandEnd:home.at(-1)[0],
      shipEnd:ship.at(-1)[0],returnEnd:back.at(-1)[0]})};
}
const flights={
  plane:itinerary(planeOut,planeHome,planeToShip,planeFromShip,49,[-124,-1,53]),
  heli:itinerary(heliOut,heliHome,heliToShip,heliFromShip,43,[57,0,-10])
};

export function voyageTiming(kind){return flights[kind].timing;}

function referencePose(kind,seconds,divert,returning){
  const flight=flights[kind],course=returning?flight.back:divert?flight.ship:flight.home;
  const {points,velocities}=course,end=points.at(-1)[0],t=clamp(seconds,0,end);
  let i=0;
  while(i<points.length-2&&t>points[i+1][0])i++;
  const a=points[i],b=points[i+1],duration=b[0]-a[0],u=(t-a[0])/duration;
  const h=smooth(u),before=u*(1-u)*(1-u),after=u*u*(u-1);
  const pos=[],speed=[];
  for(let j=0;j<3;j++){
    const delta=b[j+1]-a[j+1],v0=velocities[i][j],v1=velocities[i+1][j];
    pos.push(a[j+1]+h*delta+duration*(before*v0+after*v1));
    speed.push(6*u*(1-u)*delta/duration+(1-u)*(1-3*u)*v0+u*(3*u-2)*v1);
  }
  const horizontal=Math.hypot(speed[0],speed[2]);
  let yaw=horizontal>.0001?Math.atan2(-speed[2],speed[0]):0;
  if(kind==='heli'){
    const from=returning?Math.PI:Math.PI+.28,to=divert&&!returning?Math.PI:Math.PI+.28;
    // Yaw the cabin while lifting, before it transitions to forward flight.
    const liftEnd=returning?5:4;
    if(t<=liftEnd)yaw=from;
    else if(t<liftEnd+5)yaw=angleBetween(from,yaw,smooth((t-liftEnd)/5));
    if(t>end-12)yaw=angleBetween(yaw,to,smooth(clamp((t-end+12)/5,0,1)));
  }
  const aboveRunway=pos[1]-(pos[0]<-2500&&pos[2]<-4000?shipPavement:runwayHeight);
  // Ease the nose level during the flare so the forward wheels clear the pavement.
  const pitch=kind==='plane'?clamp(Math.atan2(speed[1],horizontal),
    -Math.min(.18,Math.max(0,aboveRunway)/14),.21):0;
  return {x:pos[0],y:pos[1],z:pos[2],yaw,pitch,
    bank:a[4]+h*(b[4]-a[4]),scale:1};
}


// The ship's water-relative speed matches the foam travelling astern. Its full
// turning circle remains offshore, even including the bow and stern overhang.
export const shipSpeed=8.4;
const anchor={x:-3600,y:0,z:-4600},turnRadius=1560;
export const shipCircuitSeconds=2*Math.PI*turnRadius/shipSpeed;
export function shipPose(seaSeconds){
  const yaw=(seaSeconds%shipCircuitSeconds)*shipSpeed/turnRadius;
  return {x:anchor.x+turnRadius*Math.sin(yaw),y:0,
    z:anchor.z+turnRadius*(Math.cos(yaw)-1),yaw};
}
export function shipToWorld(local,pose){
  const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw);
  return {x:pose.x+c*local.x+s*local.z,y:pose.y+local.y,z:pose.z-s*local.x+c*local.z};
}
export function worldToShip(world,pose){
  const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw),x=world.x-pose.x,z=world.z-pose.z;
  return {x:c*x-s*z,y:world.y-pose.y,z:s*x+c*z};
}
function onVessel(pose,vessel){
  const p=shipToWorld({x:pose.x-anchor.x,y:pose.y,z:pose.z-anchor.z},vessel);
  return {...pose,...p,yaw:pose.yaw+vessel.yaw};
}

const circle=2*Math.PI;
const positiveTurn=a=>((a%circle)+circle)%circle;
function turnCenter(p,heading,side,r){
  return {x:p.x-side*r*Math.sin(heading),z:p.z+side*r*Math.cos(heading)};
}
// The straight crosses the common tangent of two turning circles. Choosing once
// at departure avoids a change of turn direction as the vessel rounds its course.
function connectingTurns(start,end,r){
  const h0=-start.yaw,h1=-end.yaw;
  let shortest=null;
  for(const first of [-1,1])for(const last of [-1,1]){
    const a=turnCenter(start,h0,first,r),b=turnCenter(end,h1,last,r);
    const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),across=(last-first)*r;
    if(d<=Math.abs(across))continue;
    const h=Math.atan2(dz,dx)-Math.asin(across/d);
    const arc1=r*positiveTurn(first*(h-h0)),arc2=r*positiveTurn(last*(h1-h));
    const line=Math.sqrt(d*d-across*across),length=arc1+line+arc2;
    if(!shortest||length<shortest.length)shortest={a,b,first,last,h0,h,r,arc1,line,length};
  }
  return shortest;
}
function pathPoint(path,s){
  const {a,b,first,last,h0,h,r,arc1,line}=path;
  let turn,center,heading;
  if(s<=arc1){turn=first;center=a;heading=h0+turn*s/r;}
  else if(s>arc1+line){turn=last;center=b;heading=h+turn*(s-arc1-line)/r;}
  else{
    const distance=s-arc1;
    return {x:a.x+first*r*Math.sin(h)+distance*Math.cos(h),
      z:a.z-first*r*Math.cos(h)+distance*Math.sin(h)};
  }
  return {x:center.x+turn*r*Math.sin(heading),z:center.z-turn*r*Math.cos(heading)};
}
const bridgeTimes={plane:[[69,109],[28,72]],heli:[[62,113],[25,73]]};
const latestPlans=new Map();
function endVelocity(kind,t,back){
  const a=referencePose(kind,t-.01,true,back),b=referencePose(kind,t+.01,true,back);
  return {horizontal:Math.hypot(b.x-a.x,b.z-a.z)/.02,vertical:(b.y-a.y)/.02};
}
function flightPlan(kind,back,startTime){
  const key=kind+(back?'Return':'Outbound'),previous=latestPlans.get(key);
  if(previous&&Math.abs(previous.startTime-startTime)<.001)return previous;
  const [begin,end]=bridgeTimes[kind][Number(back)],duration=end-begin;
  const shipReference=shipPose(startTime+(back?begin:end));
  let a=referencePose(kind,begin,true,back),b=referencePose(kind,end,true,back);
  if(back)a=onVessel(a,shipReference);else b=onVessel(b,shipReference);
  const va=endVelocity(kind,begin,back),vb=endVelocity(kind,end,back);
  const path=connectingTurns(a,b,kind==='plane'?410:210);
  const plan={startTime,begin,end,duration,shipReference,a,b,va,vb,path,cruiseLift:0};
  // Plan the climb ahead of the obstacle. Sampling both clocks covers a paused
  // or unusually slow simulation while the flight animation is being viewed.
  for(let t=begin+.25;t<end;t+=.35){
    for(const pace of [0,.5,1]){
      const vessel=shipPose(startTime+t*pace);
      const sample=bridgeBase(plan,t,vessel,back),w=climbWeight((t-begin)/duration);
      const need=requiredHeight(worldToShip(sample,vessel))-sample.y;
      if(need>0)plan.cruiseLift=Math.max(plan.cruiseLift,need/Math.max(.05,w));
    }
  }
  latestPlans.set(key,plan);return plan;
}
// Ease up to a cruising speed, hold it across open water, then ease down
// to the existing runway or island approach without stretching the trip.
function distanceAlong(length,duration,u,v0,v1){
  const ramp=.25,cruise=(length/duration-ramp*(v0+v1)/2)/(1-ramp);
  function easedDistance(fraction,speed){
    const v=fraction/ramp;
    return duration*(speed*fraction+(cruise-speed)*ramp*v*v*v*(1-.5*v));
  }
  if(u<ramp)return easedDistance(u,v0);
  if(u>1-ramp)return length-easedDistance(1-u,v1);
  return duration*(ramp*(v0+cruise)/2+(u-ramp)*cruise);
}
function bridgeBase(plan,t,vessel,back){
  const {a,b,va,vb,duration,path}=plan,u=clamp((t-plan.begin)/duration,0,1);
  const h=smooth(u),start=u*(1-u)*(1-u),end=u*u*(u-1);
  const s=distanceAlong(path.length,duration,u,va.horizontal,vb.horizontal);
  const base=pathPoint(path,s);
  base.y=a.y+h*(b.y-a.y)+duration*(start*va.vertical+end*vb.vertical);
  const adjusted=shipToWorld(worldToShip(base,plan.shipReference),vessel);
  const w=back?1-h:h;
  return {x:base.x+w*(adjusted.x-base.x),y:base.y,z:base.z+w*(adjusted.z-base.z)};
}
function climbWeight(u){
  return smooth(clamp(u/.32,0,1))*smooth(clamp((1-u)/.32,0,1));
}
function requiredHeight(local){
  const town=Math.hypot(local.x/1200,local.z/520);
  const tower=Math.hypot(local.x+125,local.z+90);
  return 275*smooth(clamp((1.22-town)/.5,0,1))
    +270*smooth(clamp((730-tower)/440,0,1));
}
function bridgePosition(plan,t,vessel,back){
  const p=bridgeBase(plan,t,vessel,back);
  p.y+=plan.cruiseLift*climbWeight((t-plan.begin)/plan.duration);
  return p;
}

export function voyagePose(kind,seconds,divert=false,returning=false,seaSeconds,startSeconds){
  const pose=referencePose(kind,seconds,divert,returning);
  if(seaSeconds===undefined||(!divert&&!returning))return pose;
  const vessel=shipPose(seaSeconds),[begin,end]=bridgeTimes[kind][Number(returning)];
  if(seconds<=begin)return returning?onVessel(pose,vessel):pose;
  if(seconds>=end)return returning?pose:onVessel(pose,vessel);
  const plan=flightPlan(kind,returning,startSeconds??seaSeconds-seconds);
  const p=bridgePosition(plan,seconds,vessel,returning);
  const tangent=t=>{
    const dt=.02;
    const a=bridgePosition(plan,t-dt,vessel,returning),b=bridgePosition(plan,t+dt,vessel,returning);
    return {yaw:Math.atan2(a.z-b.z,b.x-a.x),pitch:Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z))};
  };
  const direction=tangent(seconds);
  const previous=tangent(Math.max(begin,seconds-.3)),next=tangent(Math.min(end,seconds+.3));
  const angular=Math.atan2(Math.sin(next.yaw-previous.yaw),Math.cos(next.yaw-previous.yaw));
  const bank=clamp(-angular*.7,-.23,.23);
  const fade=smooth(clamp(Math.min(seconds-begin,end-seconds)/2,0,1));
  return {...pose,...p,yaw:direction.yaw,pitch:kind==='plane'?clamp(direction.pitch,-.18,.21):0,
    bank:pose.bank+fade*(bank-pose.bank)};
}
