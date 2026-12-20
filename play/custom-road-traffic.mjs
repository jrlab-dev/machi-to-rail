import {BUILDING_TYPES, point, transform} from './core.mjs?v=town-edit-1';
import {CLEARANCE, railHeight} from './rail-elevation.mjs?v=rail-90';
import {canonicalRoadType, roadPorts, validateRoadNetwork} from './road-network.mjs?v=rail-90';
import {propBox, rectsOverlap, roadRects, stationFootprint, stationGeometry} from './free-station.mjs?v=town-edit-1';
import {crossingHoldsVehicle,crossingHasVehicle} from './town-crossing.mjs?v=field-1';
import {selectedVehicles} from './traffic-selection.mjs?v=camp-kitchen-1';

const level = -.415, lane = 1.55, speed = 3.5, tau = 2*Math.PI;
const wrap = (v, n) => (v%n+n)%n;
const sizes = {
  nbox:[1.74,.90], sedan:[2.27,1.02], taxi:[2.27,1.02], police:[2.27,1.02],
  unic:[2.93,1.19], aerial:[3.07,1.19], scania:[13.22,1.57], van:[2.43,1.14],
  work:[2.45,1.14], marking:[3.42,1.36], 'city-bus':[4.02,1.26],
  'fire-engine':[3.05,1.27], 'kei-truck':[1.72,.86], 'sports-car':[2.27,1.09],
  srv:[2.34,1.08], 'camper-van':[2.74,1.16], 'food-truck':[2.44,1.07],
  'refuse-truck':[2.75,.86], 'family-wagon':[2.36,1.06], ambulance:[2.36,1.06]
};

// A sampled lower track blocks its entire road tile. This also covers tracks that
// overlap a road lengthwise and leaves the train room at the new dead end.
function lowerTracks(town, kit) {
  const buckets = new Map();
  for (const rail of town.rails || []) for (const r of kit?.pieces?.[rail.piece]?.routes || []) {
    const count = Math.max(1, Math.ceil(r.length/2));
    for (let i=0; i<=count; i++) {
      if (railHeight(r,i/count)>=CLEARANCE) continue;
      const p = transform(point(r,i/count),rail.pose), key = [Math.floor(p[0]/20),Math.floor(p[1]/20)].join(',');
      if (!buckets.has(key)) buckets.set(key,[]);
      buckets.get(key).push({p,uid:rail.uid});
    }
  }
  return buckets;
}

function safeRoads(town, kit) {
  const rails = lowerTracks(town,kit);
  const props=town.props || [], occupied=[], sites=new Map(), rejected=new Set();
  for (const p of props) {
    const type=canonicalRoadType(p.type);
    if (!type) {
      if (BUILDING_TYPES.includes(p.type)) occupied.push(propBox(p));
      if (p.type==='tree') occupied.push({...propBox(p),hx:1,hy:1});
      continue;
    }
    const key=p.pose.slice(0,2).join(',');
    if (sites.has(key)) {rejected.add(p);rejected.add(sites.get(key));}
    sites.set(key,p);
  }
  for (const station of town.stations || []) {
    const g=stationGeometry(station,town.rails,kit);
    if (g) occupied.push(...stationFootprint(g,station.side));
  }
  const crossingCandidates=props.filter(p=>p.type==='crossing');
  const trackCheck=crossingCandidates.length?validateRoadNetwork(props,town.rails,kit):null;
  const crossedRails=new Map();
  for(const hit of trackCheck?.railCrossings||[]){
    if(hit.roadType!=='crossing'||hit.railPiece!=='crossing'||trackCheck.errors.some(e=>e.uid===hit.roadUid||e.roadUid===hit.roadUid))continue;
    const approaches=trackCheck.connections.filter(e=>e.a.startsWith(hit.roadUid+':')||e.b.startsWith(hit.roadUid+':'));
    if(approaches.length===2)crossedRails.set(hit.roadUid,hit.railUid);
  }
  const checked=[];
  for (const p of sites.values()) {
    if (rejected.has(p)) continue;
    const rects=roadRects({...p,type:canonicalRoadType(p.type)});
    const [x,y]=p.pose;
    for (const r of occupied) {
      if (Math.hypot(x-r.cx,y-r.cy)<12+Math.hypot(r.hx,r.hy) && rects.some(a=>rectsOverlap(a,r,.001))) rejected.add(p);
    }
    for (const q of checked) {
      if(Math.hypot(x-q.p.pose[0],y-q.p.pose[1])>=22)continue;
      if(rects.some(a=>q.rects.some(b=>rectsOverlap(a,b,.002)))){rejected.add(p);rejected.add(q.p);}
    }
    checked.push({p,rects});
  }
  return [...sites.values()].filter(road => {
    if(rejected.has(road)||road.type==='crossing'&&!crossedRails.has(road.uid))return false;
    const [x,y] = road.pose, ports = roadPorts([road]);
    const bx = Math.floor(x/20), by = Math.floor(y/20);
    for (let i=bx-1; i<=bx+1; i++) for (let j=by-1; j<=by+1; j++) {
      for (const {p,uid} of rails.get(i+','+j) || []) {
        if(crossedRails.get(road.uid)===uid)continue;
        const dx=p[0]-x, dy=p[1]-y;
        if (Math.hypot(dx,dy)>15) continue;
        if (ports.some(port => {
          const c=Math.cos(port.a), s=Math.sin(port.a), along=dx*c+dy*s;
          return along>=-4 && along<=12 && Math.abs(dy*c-dx*s)<5.9;
        })) return false;
      }
    }
    return true;
  }).sort((a,b)=>a.uid-b.uid);
}

function circuits(roads) {
  const ports=roadPorts(roads), byKey=new Map(ports.map(p=>[p.key,p])), peers=new Map(), arms=new Map();
  const network=validateRoadNetwork(roads);
  for (const {a,b} of network.connections) {peers.set(a,byKey.get(b)); peers.set(b,byKey.get(a));}
  const invalid=new Set(network.errors.filter(e=>e.code!=='invalid_crossing_module').flatMap(e=>e.uids || [e.uid ?? byKey.get(e.port)?.uid]));
  for (const p of ports) {
    if (!arms.has(p.uid)) arms.set(p.uid,[]);
    arms.get(p.uid).push(p);
  }
  const visited=new Set(), result=[];
  for (const first of ports) {
    if (visited.has(first.key)) continue;
    let entry=first;
    const nodes=[], tiles=new Set();
    do {
      visited.add(entry.key);
      tiles.add(entry.uid);
      // Following the next clockwise arm traces a continuous face of the graph.
      const exits=arms.get(entry.uid).filter(p=>p!==entry);
      exits.sort((a,b)=>wrap(entry.a-a.a,tau)-wrap(entry.a-b.a,tau));
      const exit=exits[0];
      nodes.push({x:entry.prop.pose[0], y:entry.prop.pose[1]});
      entry=peers.get(exit.key);
      if (!entry) {
        nodes.push({x:exit.x-5*Math.cos(exit.a), y:exit.y-5*Math.sin(exit.a), end:true});
        entry=exit;
      }
    } while (!visited.has(entry.key));
    if (entry===first && ![...tiles].some(id=>invalid.has(id))) result.push({nodes,tiles});
  }
  return result;
}

// Construct offset lane arcs analytically. At an open port, the end of the
// semicircle and the vehicle nose remain within the original 20 m tile.
function routeFor({nodes,tiles}) {
  const parts=[];
  const ends=nodes.filter(p=>p.end);
  let total=0;
  const add=(length,sample)=>{if(length>1e-6){parts.push({start:total,length,sample}); total+=length;}};
  const segments=nodes.map((p,i)=>{
    const last=nodes[(i+nodes.length-1)%nodes.length], next=nodes[(i+1)%nodes.length];
    const a=Math.atan2(p.y-last.y,p.x-last.x), b=Math.atan2(next.y-p.y,next.x-p.x);
    const delta=p.end?-Math.PI:Math.atan2(Math.sin(b-a),Math.cos(b-a));
    const sign=Math.sign(delta), cut=p.end||Math.abs(delta)<.001?0:3.7;
    const radius=p.end?lane:3.7-sign*lane;
    const x=p.x-cut*Math.cos(a)-lane*Math.sin(a), y=p.y-cut*Math.sin(a)+lane*Math.cos(a);
    const cx=x-sign*radius*Math.sin(a), cy=y+sign*radius*Math.cos(a);
    return {x,y,a,delta,radius,sign,cx,cy};
  });
  for (const [i,o] of segments.entries()) {
    const arc=u=>{
      const a=o.a+o.delta*u;
      return [o.cx+o.sign*o.radius*Math.sin(a),o.cy-o.sign*o.radius*Math.cos(a),a,level,0];
    };
    add(Math.abs(o.delta)*o.radius,arc);
    const [x,y,a]=arc(1), next=segments[(i+1)%segments.length], dx=next.x-x, dy=next.y-y;
    add(Math.hypot(dx,dy),u=>[x+u*dx,y+u*dy,a,level,0]);
  }
  function sample(d) {
    const distance=wrap(d,total);
    let lo=0,hi=parts.length;
    while(hi-lo>1){const m=(lo+hi)>>1;if(parts[m].start<=distance)lo=m;else hi=m;}
    const p=parts[lo];return p.sample((distance-p.start)/p.length);
  }
  return {total,sample,tiles,ends,nodes};
}

function straightShuttle(route, id, occupiedLane=1) {
  const {ends,nodes}=route;
  if (ends.length!==2) return null;
  const [a,b]=ends, dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy);
  if (!length || nodes.some(p=>Math.abs((p.x-a.x)*dy-(p.y-a.y)*dx)/length>.01)) return null;
  const [half]=sizes[id], trailer=id==='scania';
  const front=trailer?3.4:half, rear=trailer?13.5:half;
  const lo=-5+rear+.6, hi=length+5-front-.6, run=hi-lo;
  if(run<Math.max(8,half*2))return null;
  const ux=dx/length*occupiedLane, uy=dy/length*occupiedLane;
  const start=occupiedLane>0?a:b, yaw=Math.atan2(uy,ux);
  return time=>{
    // Smooth acceleration from rest, followed by a pause before reversing gear.
    const travel=run/3.2+2, leg=travel+2, clock=wrap(time,leg*2);
    const phase=Math.min(travel,clock%leg), ramp=Math.min(2,travel/2);
    const distance=phase<ramp?phase**2/(2*ramp):phase>travel-ramp?
      travel-ramp-(travel-phase)**2/(2*ramp):phase-ramp/2;
    const f=distance/(travel-ramp), s=lo+run*(clock<leg?f:1-f);
    const body=[start.x+ux*s-uy*lane,start.y+uy*s+ux*lane,yaw,level,0];
    const hitch=[body[0]-ux*1.65,body[1]-uy*1.65,yaw,level,0];
    return {id,body,trailer:trailer?hitch:body};
  };
}

function vehicleEnds(id){
 const [half]=sizes[id];
 return id==='scania'?[3.4,13.5]:[half,half];
}
function controlledCrossings(assignments,gates,start){
 const cars=assignments.map(a=>({...a,time:start,frame:a.sample(start),gates:gates.filter(g=>a.route.tiles.has(g.roadUid))}));
 const active=cars.some(a=>a.gates.length);
 const snapshot=()=>active?cars.map(a=>a.time):undefined;
 function frame(times){
  return cars.map((a,i)=>Number.isFinite(times?.[i])?a.sample(times[i]):a.frame);
 }
 function hasVehicle(gate){
  return active&&cars.some(a=>a.gates.includes(gate)&&crossingHasVehicle(gate,a.frame,...vehicleEnds(a.id)));
 }
 function tick(dt,steps){
  for(const car of cars){
    const [front,rear]=vehicleEnds(car.id);
    const closed=car.gates.filter(g=>g.alarm||g.angle<(g.timing?1:.995));
    const alreadyAcross=closed.some(g=>crossingHasVehicle(g,car.frame,front,rear));
    let step=steps.get(car.id)??dt;
    if(alreadyAcross)step=Math.max(step,dt);
    if(!step)continue;
    const next=car.sample(car.time+step);
    if(closed.some(g=>crossingHoldsVehicle(g,car.frame.body,next.body,front,rear)))continue;
    const close=cars.some(other=>{
      if(car===other||car.route!==other.route)return false;
      const [a,b]=[next.body,other.frame.body];
      const distance=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(distance>=Math.hypot(car.frame.body[0]-b[0],car.frame.body[1]-b[1]))return false;
      const carSize=[sizes[car.id][0]+.45,sizes[car.id][1]];
      const otherSize=sizes[other.id];
      if(tooClose(a,b,carSize,otherSize))return true;
      if(car.id==='scania'&&tooClose([next.trailer[0]-Math.cos(next.trailer[2])*5.5,next.trailer[1]-Math.sin(next.trailer[2])*5.5,next.trailer[2]],b,[6.4,carSize[1]],otherSize))return true;
      return other.id==='scania'&&tooClose(a,[other.frame.trailer[0]-Math.cos(other.frame.trailer[2])*5.5,other.frame.trailer[1]-Math.sin(other.frame.trailer[2])*5.5,other.frame.trailer[2]],carSize,[6.4,otherSize[1]]);
    });
    if(!close){car.time+=step;car.frame=next;}
  }
 }
 return active?{frame,hasVehicle,tick,snapshot}:null;
}
function overlapsRoads(a,b){return [...a.tiles].some(uid=>b.tiles.has(uid));}
function tooClose(a,b,sa,sb) {
  const dx=a[0]-b[0],dy=a[1]-b[1];
  if(Math.hypot(dx,dy)>sa[0]+sb[0]+3)return false;
  return [a[2],a[2]+Math.PI/2,b[2],b[2]+Math.PI/2].every(axis=>{
    const radius=(s,a)=>s[0]*Math.abs(Math.cos(a-axis))+s[1]*Math.abs(Math.sin(a-axis));
    return Math.abs(dx*Math.cos(axis)+dy*Math.sin(axis))<radius(sa,a[2])+radius(sb,b[2])+.35;
  });
}

export function createCustomRoadTraffic(town,kit,requestedIds=town.trafficVehicles,gates=[],start=0) {
  const selected=selectedVehicles(requestedIds);
  const routes=selected.length ? circuits(safeRoads(town,kit)).map(routeFor).sort((a,b)=>b.total-a.total) : [];
  const assignments=[];
  const canTurn=id=>Math.hypot(lane+sizes[id][1],sizes[id][0])<3.94;
  const compactCount=selected.filter(canTurn).length;
  for(const route of routes) {
    // A two-lane straight can carry one small car and one reversing heavy
    // vehicle independently, even if neither has room to pass the other.
    route.shuttleOnly=compactCount<=1 && selected.some(id=>!canTurn(id) && straightShuttle(route,id));
  }
  for (const id of selected) {
    const size=sizes[id];
    const candidates=[...routes].sort((a,b)=>assignments.filter(v=>overlapsRoads(v.route,a)).length-assignments.filter(v=>overlapsRoads(v.route,b)).length);
    for (const route of candidates) {
      const near=assignments.filter(v=>overlapsRoads(v.route,route));
      // A rigid vehicle's outside nose describes this radius about a turnaround.
      const fitsTurn=!route.ends.length || canTurn(id);
      if (route.shuttleOnly || !fitsTurn || id==='scania' || near.some(v=>v.shuttle)) {
        const sample=near.length<2 && near.every(v=>v.shuttle && v.route===route) && straightShuttle(route,id,near.length?-1:1);
        if (sample) {assignments.push({id,route,sample,shuttle:true});break;}
        continue;
      }
      if(near.some(v=>v.route!==route) || near.length>=Math.floor(route.total/(2*size[0]+6)))continue;
      // All cars on this circuit share one speed. Check a whole lap, including
      // branches that bring geometrically distant parts of the graph together.
      const count=Math.min(48,Math.max(1,Math.floor(route.total/5)));
      let accepted=false;
      for(let k=0;k<count&&!accepted;k++){
        const offset=route.total*((k*.61803398875)%1);
        let clear=true;
        for(const other of near) {
          if(Math.min(wrap(offset-other.offset,route.total),wrap(other.offset-offset,route.total))<size[0]+sizes[other.id][0]+3){clear=false;break;}
          for(let d=0;d<route.total;){
            const a=route.sample(d+offset), b=route.sample(d+other.offset), otherSize=sizes[other.id];
            const gap=Math.hypot(a[0]-b[0],a[1]-b[1])-Math.hypot(...size)-Math.hypot(...otherSize);
            if(gap<.6 && tooClose(a,b,size,otherSize)){clear=false;break;}
            // Both centres travel one metre per metre of route. Across wide gaps
            // neither can close half that gap before the next exact check.
            d+=Math.max(.18,(gap-.5)/2);
          }
          if(!clear)break;
        }
        if(clear){const sample=t=>{const body=route.sample(t*speed+offset);return {id,body,trailer:body};};
          assignments.push({id,route,offset,sample});accepted=true;}
      }
      if(accepted)break;
    }
  }
  return {ids:assignments.map(v=>v.id),frame:t=>assignments.map(v=>v.sample(t)),crossings:controlledCrossings(assignments,gates,start)};
}
