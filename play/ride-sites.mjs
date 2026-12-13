import {RIDES,onWater,rideRect} from './ride-catalog.mjs';
import {landAt} from './growing-land.mjs?v=town-loop-1';
import {sampleItem,ROAD_TYPES} from './core.mjs';
import {stationGeometry,stationFootprint,propBox} from './free-station.mjs?v=town-view-1';

// The placement preview and a restored layout share the same clearance calculation.
export function rideSite(town,kit){
  const blocked=[];
  function add({cx,cy,hx,hy,angle=0}){
    const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
    blocked.push([cx,cy,hx*c+hy*s,hy*c+hx*s]);
  }
  if(town.district)add({cx:202,cy:140,hx:346,hy:268});
  for(const p of town.props){
    const size=ROAD_TYPES.includes(p.type)?10:p.type==='tree'?4*p.scale:0;
    add(size?{cx:p.pose[0],cy:p.pose[1],hx:size,hy:size}:propBox(p));
  }
  for(const it of town.rails)for(const path of kit.pieces[it.piece].routes){
    const n=Math.ceil(path.length/5),d=town.twin?15:5;
    for(let j=0;j<=n;j++){
      const [x,y]=sampleItem(it,path,j/n);blocked.push([x,y,d,d]);
    }
  }
  for(const st of town.stations||[]){
    const g=stationGeometry(st,town.rails,kit);
    if(g)for(const rect of stationFootprint(g)){add(rect);if(town.twin)blocked.push([g.cx,g.cy,30,30]);}
  }
  return function inspect(ride,others=town.rides||[],wide=false){
    let {cx:x,cy:y,hx,hy}=rideRect(ride);
    if(wide){if(ride.turn%2)hx=29;else hy=29;}
    const near=(u,v,a,b)=>Math.abs(x-u)<hx+a+2&&Math.abs(y-v)<hy+b+2;
    if(others.some(o=>{
      if(o.kind===ride.kind)return false;
      const r=rideRect(o);return near(r.cx,r.cy,r.hx,r.hy);
    }))return {error:'ほかの乗り物から離してね。'};
    if(blocked.some(q=>near(...q)))return {error:'線路・駅・建物・道路のない場所を選んでね。'};
    if(!town.land)return Math.max(Math.abs(x)+hx,Math.abs(y)+hy)>1250?{error:'街の内側に置いてね。'}:{water:false};
    const sea=onWater(ride.kind)&&town.land.kind==='coast'&&landAt(town.land,x,y).water;
    const nx=Math.ceil(hx/4),ny=Math.ceil(hy/4);
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
      const p=landAt(town.land,x+hx*(2*i/nx-1),y+hy*(2*j/ny-1));
      if(!p.owned)return {error:'土地の中を選ぶか、地図で広げてね。'};
      if(sea?!p.water:!p.buildable)return {error:onWater(ride.kind)?'岸から離れた海か、湖が入る平地を選んでね。':'川・岸・斜面を避けて平地に置いてね。'};
    }
    return {water:sea};
  };
}
export function suggestRide(town,kit,kind,center=[0,0]){
  const inspect=rideSite(town,kit),previous=town.rides?.find(r=>r.kind===kind);
  if(previous&&!inspect(previous).error)return {...previous};
  const sea=onWater(kind)&&town.land?.kind==='coast';
  const u=Math.round(center[0]/20)*20,v=Math.round(center[1]/20)*20;
  const origin=sea?[u,360]:[u,v];
  const candidates=[];
  for(let i=-18;i<=18;i++)for(let j=-14;j<=14;j++){
    const x=origin[0]+24*i,y=origin[1]+24*j;
    candidates.push([x,y,i*i+j*j]);
  }
  candidates.sort((a,b)=>a[2]-b[2]);
  let fallback;
  for(const [x,y] of candidates)for(const turn of [0,1]){
    const r={kind,x,y,turn},test=inspect(r);
    if(test.error)continue;
    fallback??=r;
    if(sea&&!test.water)continue;
    if((kind==='hang'||kind==='mono')&&inspect(r,undefined,true).error)continue;
    return r;
  }
  return fallback||{kind,x:u,y:v,turn:0};
}

// Recheck after later rail, street, or building edits. A pre-existing issue
// must not block an unrelated edit or prevent a player moving the facility.
export function rideConflict(town,kit,{props=[],rails=[],stations=[],twin=town.twin}={}){
  if(!town.rides?.length)return null;
  const next={...town,twin,props:town.props.concat(props),rails:town.rails.concat(rails),stations:[...(town.stations||[]),...stations]};
  const after=rideSite(next,kit);
  for(const r of town.rides)if(after(r).error&&!rideSite(town,kit)(r).error)
    return RIDES[r.kind][0]+'の場所を空けてね。';
  return null;
}
