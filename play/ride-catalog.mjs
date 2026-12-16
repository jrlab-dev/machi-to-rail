import {pathKinds,pointLimit,rideCars,customRide,pathBounds,buildPath} from './ride-path.mjs';
// Half extents (metres) of the area kept clear on the ground. Positive map Y is north.
export const RIDES=Object.freeze({
  mono:['跨座式モノレール','レールの上を走る高架線',80,10],
  hang:['懸垂式モノレール','上からぶら下がる高架線',80,10],
  plane:['飛行機','離陸して街を一周',112,24],
  heli:['ヘリコプター','ヘリポートから遊覧飛行',18,18],
  cable:['ケーブルカー','山の斜面を登る電車',47,19],
  rope:['ロープウェイ','山頂へ向かうゴンドラ',62,19],
  boat:['遊覧船','海または湖を周遊',55,36],
  ship:['海上都市船','街をのせた大型船',92,63]
});
export const onWater=k=>k==='boat'||k==='ship';
export function rideRect(r){
  if(r.points)return pathBounds(r);
  const [,,u,v]=RIDES[r.kind];
  return {cx:r.x,cy:r.y,hx:r.turn%2?v:u,hy:r.turn%2?u:v,angle:0};
}
export function readRides(raw){
  if(raw===undefined)return {};
  const bad=()=>{throw Error('のりものの種類と位置を確認してください。')};
  if(!Array.isArray(raw)||raw.length>Object.keys(RIDES).length)bad();
  const seen=new Set();
  const rides=raw.map(item=>{
    if(!item)bad();
    const {kind,x,y,turn}=item;
    if(typeof kind!=='string'||!Object.hasOwn(RIDES,kind)||seen.has(kind)||
      ![x,y].every(n=>Number.isFinite(n)&&Math.abs(n)<27000)||
      !Number.isInteger(turn)||turn<0||turn>3)bad();
    seen.add(kind);
    if(item.points!==undefined){
      const {points,loop}=item;
      if(!pathKinds.includes(kind)||typeof loop!=='boolean'||!Array.isArray(points)||points.length>pointLimit||
        !points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<27000)))bad();
      const r=customRide(kind,points.map(([x,y])=>[x,y]),loop,item.count);
      if(buildPath(r).error)bad();
      return r;
    }
    return {kind,x,y,turn,...rideCars(kind,item.count)};
  });
  return rides.length?{rides}:{};
}
