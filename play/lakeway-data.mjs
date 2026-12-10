// Lake ropeway: 山頂 -> 地獄谷 -> 湖, a circulating (detachable) ropeway beyond the summit. Pure data, no imports.
// Loaded only once someone rides the ropeway (see app.mjs): the valley and the lake are behind the summit.
// Map coordinates are [x, y, height]; three.js uses x, height, -y.
// The line: three stations on a bent centre line. Cabins run on the left lane going out (to the lake) and the
// right lane coming back, slow right down in the stations (doors open while they creep) and turn round the big
// wheels at both ends. Every cabin follows the same timetable, just later than the one in front.
export const LAKEWAY_GAUGE=3.2;// each lane is this far from the centre line
export const LAKEWAY_HANG=5.6;// track ropes down to the cabin floor (same cabins as the big ropeway)
// The towers' head, as seen across the line (z from the centre): the legs meet the head at ±head, the arm reaches
// ±arm, each lane has an outer stub and two posts up to a yoke over the carriage. The cabins' hangers and carriages
// pass through the gaps (see test-lakeway.mjs).
export const LAKEWAY_TOWER_HEAD={head:1.0,arm:LAKEWAY_GAUGE-.3,stub:[LAKEWAY_GAUGE+.3,LAKEWAY_GAUGE+.9],posts:[[LAKEWAY_GAUGE-.9,LAKEWAY_GAUGE-.7],[LAKEWAY_GAUGE+.7,LAKEWAY_GAUGE+.9]]};
export const lakewayTowerBase=height=>2.6+height*.05;
// How far a leg is from the centre line at fraction k of the way up from its footing (0) to the head (1).
export const lakewayTowerLeg=(height,k)=>lakewayTowerBase(height)+(LAKEWAY_TOWER_HEAD.head-lakewayTowerBase(height))*k;
const deg=Math.PI/180;
// Station centres (the big wheel at the two ends, the bend in the middle station) and rope heights there.
export const LAKEWAY_STATIONS=[
 {id:'summit',name:'山頂',x:957.6,y:1175.6,rope:439.8},
 {id:'hell',name:'地獄谷',x:0,y:0,rope:421.0},
 {id:'lake',name:'湖',x:0,y:0,rope:211.6}];
export const LAKEWAY_YAWS=[29*deg,76*deg];// direction of each section, from the summit outwards
export const LAKEWAY_LENGTHS=[880,900];// centre to centre along the map
{const [a,b,c]=LAKEWAY_STATIONS;b.x=a.x+Math.cos(LAKEWAY_YAWS[0])*LAKEWAY_LENGTHS[0];b.y=a.y+Math.sin(LAKEWAY_YAWS[0])*LAKEWAY_LENGTHS[0];c.x=b.x+Math.cos(LAKEWAY_YAWS[1])*LAKEWAY_LENGTHS[1];c.y=b.y+Math.sin(LAKEWAY_YAWS[1])*LAKEWAY_LENGTHS[1];}
export const LAKEWAY_FLOORS=LAKEWAY_STATIONS.map(s=>s.rope-LAKEWAY_HANG);
// Rope level is flat under each roof: `flat` metres from the station centre into the section.
export const LAKEWAY_ROOF={end:34,middle:30};
// Towers: d from the section's start (the station nearer the summit), top = rope height on the saddle.
// The first section crosses the valley in one long, tight span (it barely sags: the cabins glide across level).
export const LAKEWAY_TOWERS=[[],[{d:300,top:360},{d:600,top:286}]];
export const LAKEWAY_TENSION=[5200,2600];
const SADDLE=7;
function makeSection(k){
 const a=LAKEWAY_STATIONS[k],b=LAKEWAY_STATIONS[k+1],L=LAKEWAY_LENGTHS[k],f0=k===0?LAKEWAY_ROOF.end:LAKEWAY_ROOF.middle,f1=k===0?LAKEWAY_ROOF.middle:LAKEWAY_ROOF.end;
 const sup=[{d:0,z:a.rope},{d:f0,z:a.rope},...LAKEWAY_TOWERS[k].map(t=>({d:t.d,z:t.top})),{d:L-f1,z:b.rope},{d:L,z:b.rope}],T=LAKEWAY_TENSION[k];
 const spans=sup.slice(1).map((q,i)=>{const p=sup[i],length=q.d-p.d,chord=(q.z-p.z)/length,bend=length/(2*T);return {a:p,b:q,length,sag:length*length/(8*T),slopeIn:chord-bend,slopeOut:chord+bend};});
 const bends=spans.slice(1).map((s,i)=>({d:s.a.d,bend:spans[i].slopeOut-s.slopeIn}));
 const height=d=>{d=Math.max(0,Math.min(L,d));let i=0;while(i<spans.length-1&&d>spans[i].b.d)i++;const s=spans[i],t=(d-s.a.d)/s.length;let z=s.a.z+(s.b.z-s.a.z)*t-4*s.sag*t*(1-t);
  for(const q of bends){const e=Math.abs(d-q.d);if(e<SADDLE)z-=q.bend/2*(e*e/(2*SADDLE)+SADDLE/2-e);}return z;};
 return {k,from:a,to:b,length:L,yaw:LAKEWAY_YAWS[k],dir:[Math.cos(LAKEWAY_YAWS[k]),Math.sin(LAKEWAY_YAWS[k])],spans:spans.map(s=>({from:s.a.d,to:s.b.d,length:s.length,sag:s.sag})),bends,height,flat:[f0,f1]};
}
export const LAKEWAY_SECTIONS=[makeSection(0),makeSection(1)];
// Point d metres along section k from its summit-side station, `side` metres to the left (going away from the summit).
export function lakewaySectionPoint(k,d,side=0){const s=LAKEWAY_SECTIONS[k],o=s.from;return [o.x+s.dir[0]*d-s.dir[1]*side,o.y+s.dir[1]*d+s.dir[0]*side];}
// Position relative to section k: d along, q to the left.
export function lakewaySectionCoordinates(k,x,y){const s=LAKEWAY_SECTIONS[k],dx=x-s.from.x,dy=y-s.from.y;return [dx*s.dir[0]+dy*s.dir[1],-dx*s.dir[1]+dy*s.dir[0]];}
// Rope height above the map point nearest (x,y) on the line, and how far (x,y) is from the centre line.
export function lakewayNearest(x,y){let best=null;for(const s of LAKEWAY_SECTIONS){const [d,q]=lakewaySectionCoordinates(s.k,x,y),c=Math.max(0,Math.min(s.length,d)),dist=Math.hypot(d-c,q);if(!best||dist<best.distance)best={section:s.k,d:c,q,distance:dist,rope:s.height(c)};}return best;}

// ---- The loop the cabins run round -------------------------------------------------------------------------
// Built from points every half metre: out along the left lane, round the wheel at the lake, back along the
// right lane, round the wheel at the summit. Each point: map x, y, rope height, heading, where it is.
const STEP=.5,G=LAKEWAY_GAUGE;
const pts=[];
{
 const [S0,S1,S2]=LAKEWAY_STATIONS,[s0,s1]=LAKEWAY_SECTIONS,half=(LAKEWAY_YAWS[1]-LAKEWAY_YAWS[0])/2,miter=G/Math.cos(half),mid=(LAKEWAY_YAWS[0]+LAKEWAY_YAWS[1])/2;
 // Centre line with lane `side`: section 0 then section 1 (or reversed), joined by a mitred corner at 地獄谷.
 const lane=(side,out)=>{const list=[];const corner=[S1.x-Math.sin(mid)*side*miter,S1.y+Math.cos(mid)*side*miter];
  const a=lakewaySectionPoint(0,0,side*G),c=lakewaySectionPoint(1,s1.length,side*G);
  const seg=(p,q,zf,tag)=>{const len=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(len/STEP));for(let i=0;i<n;i++){const t=i/n;list.push({x:p[0]+(q[0]-p[0])*t,y:p[1]+(q[1]-p[1])*t,z:zf(t),tag});}};
  const z0=t=>s0.height(t*s0.length),z1=t=>s1.height(t*s1.length);
  if(out){seg(a,corner,z0,'s0');seg(corner,c,z1,'s1');}else{seg(c,corner,t=>z1(1-t),'s1');seg(corner,a,t=>z0(1-t),'s0');}
  return list;};
 const turn=(st,yaw,from,list)=>{// semicircle round a wheel: from the lane `from` to the other lane, behind the station centre
  const n=Math.round(Math.PI*G/STEP);for(let i=0;i<n;i++){const a=i/n*Math.PI,side=from*Math.cos(a),back=-Math.sin(a)*G,cx=st.x+Math.cos(yaw)*back-Math.sin(yaw)*side,cy=st.y+Math.sin(yaw)*back+Math.cos(yaw)*side;list.push({x:cx,y:cy,z:st.rope,tag:'turn'});}};
 pts.push(...lane(1,true));
 turn(S2,LAKEWAY_YAWS[1]+Math.PI,-1,pts);// at the lake the 'behind' is further from the summit; going out the cabin is on the left = right of the reversed heading
 pts.push(...lane(-1,false));
 turn(S0,LAKEWAY_YAWS[0],-1,pts);
}
let acc=0;pts.forEach((p,i)=>{if(i){const q=pts[i-1];acc+=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);}p.s=acc;});
export const LAKEWAY_LOOP=acc+Math.hypot(pts[0].x-pts.at(-1).x,pts[0].y-pts.at(-1).y,pts[0].z-pts.at(-1).z);
pts.forEach((p,i)=>{const a=pts[(i-1+pts.length)%pts.length],b=pts[(i+1)%pts.length];p.yaw=Math.atan2(b.y-a.y,b.x-a.x);});
// Station zones on the loop: where a cabin creeps with its doors open. Each covers the platform part of a station.
const near=(st,r)=>p=>Math.hypot(p.x-st.x,p.y-st.y)<r;
const zoneOf=(test)=>{// first and last loop distance of the (single, contiguous on the loop) run of points passing `test`
 const idx=pts.map((p,i)=>test(p)?i:-1).filter(i=>i>=0);const runs=[];let start=idx[0],prev=idx[0];for(const i of idx.slice(1)){if(i!==prev+1){runs.push([start,prev]);start=i;}prev=i;}runs.push([start,prev]);return runs.map(([a,b])=>[pts[a].s,pts[b].s]);};
const [S0,S1,S2]=LAKEWAY_STATIONS;
// Crawl zones: the last 9 m into the summit/lake station, round the wheel and 9 m out; 7 m either side of the 地獄谷 bend.
const CRAWL_END=9,CRAWL_MID=7;
const zones=[];
for(const z of zoneOf(near(S2,CRAWL_END+G+.5)))zones.push({...{from:z[0],to:z[1]},station:'湖',kind:'end'});
for(const z of zoneOf(near(S1,CRAWL_MID+G*1.2)))zones.push({from:z[0],to:z[1],station:'地獄谷',kind:'middle'});
// The summit zone wraps round the end of the loop.
{const zs=zoneOf(near(S0,CRAWL_END+G+.5));const head=zs.find(z=>z[0]===0),tail=zs.find(z=>z[0]>0);zones.push({from:tail[0],to:LAKEWAY_LOOP+head[1],station:'山頂',kind:'end'});}
zones.sort((a,b)=>a.from-b.from);
export const LAKEWAY_ZONES=zones;
// Speeds (m/s) and braking: constant deceleration into a zone, constant acceleration out of it.
export const LAKEWAY_SPEED={line:12,crawl:.7,accel:1.1};
const {line:VL,crawl:VC,accel:A}=LAKEWAY_SPEED;
const wrap=s=>((s%LAKEWAY_LOOP)+LAKEWAY_LOOP)%LAKEWAY_LOOP;
function zoneDistance(s){let best=Infinity;for(const z of zones)for(const o of[-LAKEWAY_LOOP,0,LAKEWAY_LOOP]){const a=z.from+o,b=z.to+o;best=Math.min(best,s<a?a-s:s>b?s-b:0);}return best;}
export const lakewaySpeedAt=s=>{const d=zoneDistance(wrap(s));return Math.min(VL,Math.sqrt(VC*VC+2*A*d));};
// Timetable of one cabin: time since it left the start of the loop, at each loop distance.
const TT=[0];{const n=Math.ceil(LAKEWAY_LOOP/STEP);for(let i=1;i<=n;i++){const s=Math.min(LAKEWAY_LOOP,i*STEP),p=(i-1)*STEP,v=(lakewaySpeedAt(p)+lakewaySpeedAt(s))/2;TT.push(TT[i-1]+(s-p)/v);}}
export const LAKEWAY_PERIOD=TT.at(-1);
export const LAKEWAY_CABIN_COUNT=Math.round(LAKEWAY_PERIOD/20);
export const LAKEWAY_HEADWAY=LAKEWAY_PERIOD/LAKEWAY_CABIN_COUNT;
// Loop distance of a cabin that left the loop start `t` seconds ago (wraps round).
export function lakewayDistanceAt(t){t=((t%LAKEWAY_PERIOD)+LAKEWAY_PERIOD)%LAKEWAY_PERIOD;let lo=0,hi=TT.length-1;while(lo<hi-1){const m=(lo+hi)>>1;if(TT[m]<=t)lo=m;else hi=m;}const f=(t-TT[lo])/((TT[hi]-TT[lo])||1);return Math.min(LAKEWAY_LOOP,(lo+f)*STEP);}
export function lakewayTimeAt(s){s=wrap(s);const i=Math.min(TT.length-2,Math.floor(s/STEP)),f=(s-i*STEP)/STEP;return TT[i]+(TT[i+1]-TT[i])*f;}
// The loop point at distance s: [x, y, yaw, rope height, pitch], plus where it is.
export function lakewaySample(s){s=wrap(s);const i=Math.min(pts.length-1,Math.floor(s/STEP));let a=pts[i],b=pts[(i+1)%pts.length];
 // pts are spaced about STEP apart; interpolate on their real distances
 let j=i;while(j>0&&pts[j].s>s)j--;while(j<pts.length-1&&pts[j+1].s<=s)j++;a=pts[j];b=pts[(j+1)%pts.length];const len=(j+1<pts.length?b.s:LAKEWAY_LOOP)-a.s||1,f=Math.max(0,Math.min(1,(s-a.s)/len));
 const dyaw=Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw)),flat=Math.hypot(b.x-a.x,b.y-a.y)||1;
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,yaw:a.yaw+dyaw*f,z:a.z+(b.z-a.z)*f,pitch:Math.atan2(b.z-a.z,flat),tag:a.tag};}
export function lakewayZoneAt(s){s=wrap(s);for(const z of zones)for(const o of[0,-LAKEWAY_LOOP])if(s>=z.from+o&&s<=z.to+o)return z;return null;}
export const LAKEWAY_CABIN_PAINTS=['#1f63a8','#1f63a8','#e0a21b','#1f63a8','#1f63a8','#d8582b'];
// All cabins at time `time`. Cabin i left the loop start i headways after cabin 0.
export function lakewayFrame(time){
 const cabins=[];for(let i=0;i<LAKEWAY_CABIN_COUNT;i++){const t=time-i*LAKEWAY_HEADWAY,s=lakewayDistanceAt(t),v=lakewaySpeedAt(s),ahead=lakewaySpeedAt(s+v*.5),accel=(ahead-v)/.5,p=lakewaySample(s),zone=lakewayZoneAt(s);
  let doors=0;if(zone){const into=(s-zone.from+LAKEWAY_LOOP)%LAKEWAY_LOOP,left=zone.to-zone.from-into;doors=Math.max(0,Math.min(1,(into-.8)/1.6,(left-.8)/1.6));}
  cabins.push({index:i,s,speed:v,accel,doors,station:zone?zone.station:null,out:s<LAKEWAY_LOOP/2,pose:[p.x,p.y,p.yaw,p.z,p.pitch],swing:-.3*accel/9.8});}
 return {cabins};
}
// The cabin that reaches the boarding point of station `name` soonest after `time`+`within` seconds.
// Boarding point: the middle of the zone (the summit/lake: on the wheel; 地獄谷: at the bend), in the given direction.
export function lakewayBoardPoint(name,out=true){const list=zones.filter(z=>z.station===name);let z=list[0];if(list.length>1)z=out?list.find(q=>q.from<LAKEWAY_LOOP/2):list.find(q=>q.from>=LAKEWAY_LOOP/2);return wrap((z.from+z.to)/2);}
export function lakewayNextCabin(time,name,out=true,within=0){const at=lakewayTimeAt(lakewayBoardPoint(name,out));let best=null;for(let i=0;i<LAKEWAY_CABIN_COUNT;i++){const leftAt=time-i*LAKEWAY_HEADWAY;let wait=((at-(((leftAt%LAKEWAY_PERIOD)+LAKEWAY_PERIOD)%LAKEWAY_PERIOD))%LAKEWAY_PERIOD+LAKEWAY_PERIOD)%LAKEWAY_PERIOD;if(wait<within)wait+=LAKEWAY_PERIOD;if(!best||wait<best.wait)best={cabin:i,wait};}return best;}
