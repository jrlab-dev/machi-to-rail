// Surveyed in scene coordinates (metres). X points east; negative Z is north.
// Each waypoint gives seconds, X, height, Z, and roll about the aircraft nose.
export const shipDeckHeight=90;
const shipPavement=shipDeckHeight+.48, shipPad=shipDeckHeight+.46;
const runwayHeight=1.47, islandPad=5.52, shipRunway=-4465;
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
  [0,1111,islandPad,27,0],[4,1111,39,27,0],[8,1040,65,112,-.05],
  [16,570,62,128,0],[24,20,63,128,0],[31,-450,67,128,0],[36,-755,70,122,-.08],
  [40,-963,77,38,-.12],[43,-1048,84,-84,-.13],[47,-1076,89,-227,-.12],
  [51,-994,93,-368,-.11],[55,-855,92,-461,-.05],[57,-747,92,-488,0]
];
const heliHome=[
  [61,-510,83,-505,0],[70,92,67,-510,0],[78,660,67,-510,0],[88,1358,73,-506,.06],
  [93,1575,77,-423,.12],[98,1670,79,-235,.12],[103,1620,77,-41,.12],
  [108,1450,67,105,.10],[112,1230,60,118,0],[117,1111,46,27,-.03],
  [122,1111,islandPad,27,0]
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
  [92,1410,67,98,.10],[99,1111,51,27,0],[105,1111,islandPad,27,0]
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

export function voyagePose(kind,seconds,divert=false,returning=false){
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
