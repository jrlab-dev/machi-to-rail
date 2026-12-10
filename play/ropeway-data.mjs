// Aerial ropeway (jig-back): summit <-> the hill beside the forest museum station. Pure data, no imports.
// Two cabins hang from two parallel rope lanes; one climbs while the other descends and they pass mid-line.
// Map coordinates are [x, y, height]. The rope end points are the anchors at the back of each station.
export const ROPEWAY_LOWER=[122,456,96.6],ROPEWAY_UPPER=[937,1189,439.8];
const span=Math.hypot(ROPEWAY_UPPER[0]-ROPEWAY_LOWER[0],ROPEWAY_UPPER[1]-ROPEWAY_LOWER[1]);
export const ROPEWAY_SPAN=span;
export const ROPEWAY_DIRECTION=[(ROPEWAY_UPPER[0]-ROPEWAY_LOWER[0])/span,(ROPEWAY_UPPER[1]-ROPEWAY_LOWER[1])/span];
export const ROPEWAY_YAW=Math.atan2(ROPEWAY_DIRECTION[1],ROPEWAY_DIRECTION[0]);
export const ROPEWAY_GAUGE=3.2;// each lane is this far from the centre line
export const ROPEWAY_HANG=5.6;// from the track ropes down to the cabin floor
export const ROPEWAY_STATION=17;// length of rope under each station roof
export const ROPEWAY_FLOOR=[ROPEWAY_LOWER[2]-ROPEWAY_HANG,ROPEWAY_UPPER[2]-ROPEWAY_HANG];// platform levels
// Towers: d = distance along the map from the lower anchor, top = height of the ropes on the saddle.
export const ROPEWAY_TOWERS=[{d:434,top:216},{d:984,top:423}];
const SUPPORTS=[{d:0,z:ROPEWAY_LOWER[2]},{d:ROPEWAY_STATION,z:ROPEWAY_LOWER[2]},...ROPEWAY_TOWERS.map(t=>({d:t.d,z:t.top})),{d:span-ROPEWAY_STATION,z:ROPEWAY_UPPER[2]},{d:span,z:ROPEWAY_UPPER[2]}];
// Rope tension over rope weight, in metres: a span of length L sags L*L/(8*TENSION) at its middle.
export const ROPEWAY_TENSION=1500,ROPEWAY_SADDLE=6;
export const ropewaySag=length=>length*length/(8*ROPEWAY_TENSION);
const SPANS=SUPPORTS.slice(1).map((b,i)=>{const a=SUPPORTS[i],length=b.d-a.d,chord=(b.z-a.z)/length,bend=length/(2*ROPEWAY_TENSION);return {a,b,length,chord,sag:ropewaySag(length),slopeIn:chord-bend,slopeOut:chord+bend};});
// How sharply the ropes bend over each inner support: positive = they press down on the saddle.
export const ROPEWAY_BENDS=SPANS.slice(1).map((s,i)=>({d:s.a.d,bend:SPANS[i].slopeOut-s.slopeIn}));
export const ROPEWAY_SPANS=SPANS.map(s=>({from:s.a.d,to:s.b.d,length:s.length,sag:s.sag}));
// Height of the track ropes above the map point d metres from the lower anchor: a sagging curve per span,
// rounded over each saddle (the ropes lie in a long curved shoe, they do not kink).
export function ropewayRopeHeight(d){
 d=Math.max(0,Math.min(span,d));let i=0;while(i<SPANS.length-1&&d>SPANS[i].b.d)i++;
 const s=SPANS[i],t=(d-s.a.d)/s.length;let z=s.a.z+(s.b.z-s.a.z)*t-4*s.sag*t*(1-t);
 for(const k of ROPEWAY_BENDS){const e=Math.abs(d-k.d);if(e<ROPEWAY_SADDLE)z-=k.bend/2*(e*e/(2*ROPEWAY_SADDLE)+ROPEWAY_SADDLE/2-e);}
 return z;
}
const STEP=1,table=[{d:0,s:0}];
for(let d=STEP;d<span+STEP;d+=STEP){const v=Math.min(d,span),p=table.at(-1);table.push({d:v,s:p.s+Math.hypot(v-p.d,ropewayRopeHeight(v)-ropewayRopeHeight(p.d))});}
export const ROPEWAY_LENGTH=table.at(-1).s;
// Distance along the rope <-> distance along the map.
export function ropewayRun(s){s=Math.max(0,Math.min(ROPEWAY_LENGTH,s));let lo=1,hi=table.length-1;while(lo<hi){const m=(lo+hi)>>1;if(table[m].s<s)lo=m+1;else hi=m;}const a=table[lo-1],b=table[lo];return a.d+(b.d-a.d)*(s-a.s)/(b.s-a.s||1);}
export function ropewayArc(d){d=Math.max(0,Math.min(span,d));const i=Math.min(table.length-2,Math.floor(d/STEP)),a=table[i],b=table[i+1];return a.s+(b.s-a.s)*(d-a.d)/(b.d-a.d||1);}
// Map point d along the line and `side` metres to the left of the climbing direction.
export const ropewayPoint=(d,side=0)=>[ROPEWAY_LOWER[0]+ROPEWAY_DIRECTION[0]*d-ROPEWAY_DIRECTION[1]*side,ROPEWAY_LOWER[1]+ROPEWAY_DIRECTION[1]*d+ROPEWAY_DIRECTION[0]*side];
// Position of a map point relative to the line: d along (may run past either end), q to the left.
export function ropewayCoordinates(x,y){const dx=x-ROPEWAY_LOWER[0],dy=y-ROPEWAY_LOWER[1];return [dx*ROPEWAY_DIRECTION[0]+dy*ROPEWAY_DIRECTION[1],-dx*ROPEWAY_DIRECTION[1]+dy*ROPEWAY_DIRECTION[0]];}
// lane: +1 = left of the climbing direction, -1 = right, 0 = centre line. Returns [x,y,yaw,height,pitch].
export function ropewaySample(s,lane=0){
 const d=ropewayRun(s),[x,y]=ropewayPoint(d,lane*ROPEWAY_GAUGE),a=Math.max(0,d-.5),b=Math.min(span,d+.5);
 return [x,y,ROPEWAY_YAW,ropewayRopeHeight(d),Math.atan2(ropewayRopeHeight(b)-ropewayRopeHeight(a),b-a)];
}

export const ROPEWAY_STOP=8.5;// the cabin stops with its hanger this far from the anchor
// One round trip takes exactly as long as the funicular's, so the two always meet at the summit:
// a cabin leaves the top `lead` seconds after a funicular car has arrived there.
export const ROPEWAY_TIMING={cycle:219.22932388734785,dwell:16,ramp:14,lead:12};
const travel=ROPEWAY_LENGTH-2*ROPEWAY_STOP,{cycle,dwell,ramp,lead}=ROPEWAY_TIMING,half=cycle/2,runTime=half-dwell,cruise=travel/(runTime-ramp);
ROPEWAY_TIMING.run=runTime;ROPEWAY_TIMING.cruise=cruise;
// Distance covered t seconds after departure: sine-eased ramps, so speed and acceleration start and end at zero.
function covered(t){if(t<=0)return 0;if(t>=runTime)return travel;const up=x=>cruise*(x/2-ramp/(2*Math.PI)*Math.sin(Math.PI*x/ramp));if(t<ramp)return up(t);if(t>runTime-ramp)return travel-up(runTime-t);return cruise*ramp/2+cruise*(t-ramp);}
function speedAt(t){if(t<=0||t>=runTime)return 0;const r=x=>cruise*(1-Math.cos(Math.PI*x/ramp))/2;return t<ramp?r(t):t>runTime-ramp?r(runTime-t):cruise;}
function accelAt(t){if(t<=0||t>=runTime)return 0;const r=x=>cruise*Math.PI/(2*ramp)*Math.sin(Math.PI*x/ramp);return t<ramp?r(t):t>runTime-ramp?-r(runTime-t):0;}
export const ROPEWAY_CABINS=[{id:'ropeway-1',name:'ロープウェイ 1号',lane:1},{id:'ropeway-2',name:'ロープウェイ 2号',lane:-1}];
const TOWER_S=ROPEWAY_TOWERS.map(t=>ropewayArc(t.d));
// A cabin hangs from a pivot, so it stays level; it only swings a little (radians, positive = floor swings up the line):
// back when it pulls away, forward when it brakes, and a fading rock after it rolls over a tower saddle.
export function ropewaySwing(s,dir,speed,accel){
 let a=-.32*accel*dir/9.8;
 for(const at of TOWER_S){const e=(s-at)*dir;if(e>0&&e<260)a+=dir*.034*(speed/cruise)*Math.exp(-e/70)*Math.sin(e/11);}
 return a;
}
// Two cabins on one haul rope: cabin 1 at s, cabin 2 at LENGTH-s. Time alone decides everything.
export function ropewayFrame(time){
 const shifted=time-lead+dwell,t=((shifted%cycle)+cycle)%cycle,second=t>=half,local=second?t-half:t,moving=local>=dwell,run=local-dwell;
 const d=moving?covered(run):0,s1=second?ROPEWAY_LENGTH-ROPEWAY_STOP-d:ROPEWAY_STOP+d,v=moving?speedAt(run):0,accel=moving?accelAt(run):0,dir=second?-1:1;
 const doors=moving?0:Math.max(0,Math.min(1,(local-1)/2.5,(dwell-1-local)/2.5));
 const cabins=ROPEWAY_CABINS.map((cabin,i)=>{const s=i?ROPEWAY_LENGTH-s1:s1,way=i?-dir:dir,lower=s<ROPEWAY_LENGTH/2;
  // While it waits, a cabin already faces the way it will leave: out of the station.
  return {...cabin,s,dir:moving?way:(lower?1:-1),speed:v,doors,station:moving?null:(lower?'森の美術館前':'山頂'),swing:ropewaySwing(s,way,v,accel),pose:ropewaySample(s,cabin.lane)};});
 return {cabins,rope:s1,speed:v,moving,phase:moving?'run':'dwell',elapsed:moving?run:local,remaining:moving?runTime-run:dwell-local};
}
