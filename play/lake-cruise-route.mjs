// Positions are in metres. Lake coordinates follow the long axis of the lake.
import {LAKE_AXES,LAKE_CENTRE,LAKE} from './lakeway-terrain.mjs';
import {LAKEWAY_STATIONS,LAKEWAY_YAWS} from './lakeway-data.mjs';

export const lakePoint=(u,v,h=LAKE.level)=>[
  LAKE_CENTRE[0]+LAKE_AXES[0]*u-LAKE_AXES[1]*v,h,
  -LAKE_CENTRE[1]-LAKE_AXES[1]*u-LAKE_AXES[0]*v,
];
const station=LAKEWAY_STATIONS[2], pierYaw=LAKEWAY_YAWS[1];
const stationBerth=[station.x+Math.cos(pierYaw)*106,LAKE.level,-station.y-Math.sin(pierYaw)*106];
export const townBerth=[1015,24];
export const liftBerth=[1080,0];
export const recovery={x:-445,z:298,floor:90.9};
export const seaHarbour=Object.freeze({x:-3050,y:0,z:-2050,yaw:Math.PI});
export const openSeaExit=290;
export const farApproach=[recovery.x-370,0,recovery.z+23+640];
export const oceanReturnStart=[recovery.x-680,0,1900];
export const smooth=n=>{const t=Math.min(1,Math.max(0,n));return t*t*(3-2*t);};
export const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
export const lakeSail=[stationBerth,lakePoint(-820,-60),lakePoint(-440,-90),lakePoint(240,-65),lakePoint(850,16),lakePoint(...townBerth)];
// Bend away from the pier, then hold a straight line through the upper gate.
export const canalSail=Array.from({length:33},(_,i)=>{
  const t=i/32;
  return lakePoint(townBerth[0]+16+27*t,townBerth[1]*(1-smooth(t)));
});
canalSail.unshift(lakePoint(...townBerth));
canalSail.push(lakePoint(...liftBerth));
export const outbound=[
  ['boarding',4],['crossing',65],['town',0],['canal',12],['gate',4],['lowering',48],['seaGate',5],
  ['harbour',14],['ocean',45],['approach',24],['cradle',6],['hoist',25],['stow',9],['arrival',0],
];
export const inbound=[
  ['unstow',9],['release',25],['uncouple',6],['depart',24],['oceanHome',45],['harbourHome',14],
  ['seaGateHome',5],['raising',48],['lakeGateHome',4],['canalHome',12],['townHome',0],['lakeHome',65],['lakeArrival',0],
];
export const label={
  boarding:'湖駅 · 遊覧船に乗り込む',crossing:'浅瀬の先の町へ',town:'対岸の町 · 船着き場',walk:'対岸の町',
  canal:'水上エレベーターへ',gate:'上の水門を閉めています',lowering:'遊覧船ごと海へ下降中',
  seaGate:'海の水門を開いています',harbour:'山裾の港を出航',ocean:'沖の海上都市船へ',approach:'海上都市船に横づけ',
  cradle:'遊覧船を受け台に固定',hoist:'クレーンで遊覧船を引き上げ中',stow:'船上の格納デッキへ',
  arrival:'海上都市船 · 遊覧船の格納デッキ',unstow:'受け台を海側へ',release:'遊覧船を海面に下ろしています',
  uncouple:'海面へ · 係留を外します',depart:'海上都市船から離れます',oceanHome:'山裾の港へ',harbourHome:'海の水門へ',
  seaGateHome:'昇降槽に係留しています',raising:'遊覧船ごと湖へ上昇中',lakeGateHome:'湖の水門を開いています',
  canalHome:'町の船着き場へ',townHome:'対岸の町 · 船着き場',lakeHome:'湖駅へ',lakeArrival:'湖駅 · 桟橋',
};
export function routePoint(points, progress) {
  const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[2]-points[i][2]));
  let left=lengths.reduce((sum,n)=>sum+n,0)*Math.max(0,Math.min(1,progress));
  let i=0;
  while(i<lengths.length-1&&left>lengths[i])left-=lengths[i++];
  const a=points[i],b=points[i+1],p=mix(a,b,left/lengths[i]);
  return {p,yaw:Math.atan2(b[0]-a[0],b[2]-a[2])};
}
export function cruiseClock(reverse=false) {
  let steps=reverse?inbound:outbound,index=0,time=0;
  return {
    get phase(){return steps[index][0];},
    get duration(){return steps[index][1];},
    get progress(){return this.duration?Math.min(1,time/this.duration):1;},
    update(dt){
      const phase=this.phase;
      if(this.duration){time+=dt;if(time>=this.duration)this.next();}
      return this.phase!==phase;
    },
    next(){if(index<steps.length-1){index++;time=0;}},
    returnToLake(){steps=inbound;index=inbound.findIndex(([name])=>name==='lakeHome');time=0;},
    home(){steps=inbound;index=0;time=0;},
  };
}
