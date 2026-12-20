import {options,presets,sounds} from './crossing-kit.mjs?v=crossing-1';

export const CROSSING_WORKS_KEY='rail-crossing-works-v1';
export const TOWN_CROSSING_DEFAULTS={district:4,mountain:5,road:0};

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
