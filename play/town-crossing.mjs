import {options,presets,sounds} from './crossing-kit.mjs?v=field-1';

export const CROSSING_WORKS_KEY='rail-crossing-works-v1';
export const TOWN_CROSSING_DEFAULTS={district:4,mountain:5,road:0};


export const FIRST_REAL_CROSSING=8;
export const FIRST_REAL_CROSSING_SOUND=12;

// The warning, motion, hold and reopening keep the same order as the prototype.
// These durations are scaled for a town with short running distances.
const timings=[
 {warn:1.55,lower:2.25,raise:1.8},
 {warn:1.35,lower:2.30,raise:1.8},
 {warn:1.15,lower:1.80,raise:1.5},
 {warn:1.85,lower:3.05,raise:2.2},
 {warn:1.65,lower:2.65,raise:2},
 {warn:1.40,lower:2.15,raise:1.8},
 {warn:1.70,lower:1.85,raise:1.4},
 {warn:1.20,lower:1.90,raise:1.55},
].map(timing=>({...timing,hold:1.5}));
export function townCrossingTiming(config){
 return timings[config.kind-FIRST_REAL_CROSSING];
}

export function advanceRealCrossing(gate,demand,dt,roadOccupied=false){
 const {warn,lower,hold,raise}=gate.timing;
 if(demand){
  const previous=gate.warningTime||0;
  const motion=Math.max(0,dt-Math.max(0,warn-previous));
  // Keep both roads blocked while a vehicle already between the gates exits.
  const angle=roadOccupied?gate.angle:Math.max(0,gate.angle-motion/lower);
  return {angle,alarm:true,clear:0,warningTime:previous+dt};
 }
 const clear=gate.clear+dt;
 const motion=Math.max(0,dt-Math.max(0,hold-gate.clear));
 const angle=Math.min(1,gate.angle+motion/raise);
 return {angle,alarm:gate.alarm&&clear<hold,clear,warningTime:angle<1?gate.warningTime:0};
}

export function crossingConfig(value,defaultKind=0){
 const kind=Number.isInteger(value?.kind)&&presets[value.kind]?value.kind:defaultKind;
 const preset=presets[kind];
 const spec={kind,sound:Number.isInteger(value?.sound)&&sounds[value.sound]!==undefined?value.sound:value===undefined?1:preset.sound};
 for(const [key,choices] of Object.entries(options)){
  spec[key]=Number.isInteger(value?.[key])&&choices[value[key]]!==undefined?value[key]:preset[key];
 }
 if(typeof value?.name==='string'&&value.name.trim())spec.name=value.name.trim().slice(0,40);
 return spec;
}

export function crossingField(value,defaultKind=0){
 return value&&typeof value==='object'&&!Array.isArray(value)?{crossing:crossingConfig(value,defaultKind)}:{};
}

export function crossingWorks(storage){
 try{
  const rows=JSON.parse(storage.getItem(CROSSING_WORKS_KEY));
  if(!Array.isArray(rows))return [];
  return rows.filter(row=>typeof row?.id==='string'&&row.id&&typeof row.name==='string'&&row.name.trim())
   .map(row=>({id:row.id,...crossingConfig(row)}));
 }catch{return [];}
}

export function crossingAxis(gate,position){
 const dx=position[0]-gate.x,dy=position[1]-gate.y;
 return {across:dx*Math.cos(gate.angleY)+dy*Math.sin(gate.angleY),
  along:dy*Math.cos(gate.angleY)-dx*Math.sin(gate.angleY)};
}

// A vehicle already beyond the stop line clears the crossing before a train enters.
export function crossingHoldsVehicle(gate,body,next,front,rear){
 const a=crossingAxis(gate,body),b=crossingAxis(gate,next);
 if(Math.min(Math.abs(a.across),Math.abs(b.across))>gate.width/2+.15)return false;
 const direction=Math.sign(b.along-a.along);
 if(!direction)return false;
 const forward=Math.cos(Math.atan2(next[1]-body[1],next[0]-body[0])-body[2])>=0;
 const lead=forward?front:rear;
 const stop=-gate.depth/2-.6;
 return direction*a.along+lead<=stop+.001&&direction*b.along+lead>stop;
}

export function crossingHasVehicle(gate,{body,trailer,id},front,rear){
 const a=crossingAxis(gate,body);
 if(Math.abs(a.across)>gate.width/2+.25)return false;
 const direction=Math.sign(Math.sin(body[2]-gate.angleY));
 const extent=id==='scania'?Math.abs(crossingAxis(gate,trailer).along-a.along)+rear-1.65:rear;
 return direction*a.along+front>-gate.depth/2-.6&&direction*a.along-extent<gate.depth/2+.6;
}
