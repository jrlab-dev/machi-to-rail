import {twinStarter,growingStamp,checkGrowingPlacement} from './growing-plans.mjs?v=rail-97';
import {validateRoadNetwork} from './road-network.mjs?v=rail-90';
import {validateScene,BUILDING_TYPES,ROAD_TYPES,propLimit} from './core.mjs?v=town-edit-1';

// 動画と同じ原点を土地ごとに移す。既存の街には配置しない。
export const origin = land => land.kind==='river' ? [-260,20] : land.kind==='coast' ? [120,0] : [0,0];
export function freshField(t) {
  return !!t.land && !t.rails.length && !t.props.length && !t.stations?.length && !t.rides?.length;
}
export function trackPlan(t,kit,twin) {
  if(!freshField(t)) throw Error('作った街はそのまま残すよ。空いている土地を選んでね。');
  const route=twinStarter(t,kit,...origin(t.land));
  return {...route,twin};
}
function avenue(t,kit,kind,x,y){
  const blocks={shop:['residential','shop','office'],office:['office','office','office'],residential:['residential','residential','residential']};
  const props=[...t.props];
  for(const [i,type] of blocks[kind].entries()){
    props.push(...growingStamp({...t,props},kit,type,x+(i-1)*80,y-146));
  }
  let uid=Math.max(0,...props.map(p=>p.uid));
  const add=(type,dx,dy)=>props.push({uid:++uid,type,pose:[x+dx,y+dy,0],scale:1,tint:'#ffffff'});
  for(const dx of [-40,40])add('road',dx,-146);
  for(const dx of [-78,-60,-42,-24,24,42,60,78])add('tree',dx,-112);
  return props.slice(t.props.length);
}
function square(t,kit,kind,x,y){
  const rows=growingStamp(t,kit,'center',x,y);
  if(kind==='roads')return rows.filter(p=>ROAD_TYPES.includes(p.type)||['walk','plaza','lamp'].includes(p.type));
  if(kind==='film')return rows;
  let n=0;
  for(const p of rows){
    if(!BUILDING_TYPES.includes(p.type))continue;
    if(kind==='skyline'){
      p.type=n%3===0?'hotel':'office';p.scale=[1.3,1.88,1.55,1.1][n%4];
    }else{
      p.type=['apartment','park','shop','park'][n%4];p.scale=p.type==='park'?1:.75;
    }
    n++;
  }
  return rows;
}
// 段階ごとに新しい配列を作る。検査が通るまで元の街と履歴を触らない。
export function lessonStep(t,kit,stage,kind){
  if(!t.land||t.rides?.length)throw Error('空いている土地を選んでね。');
  const [x,y]=origin(t.land);
  if(stage==='track'){
    const add=trackPlan(t,kit,kind==='twin');
    validateScene({...t,...add},kit);
    return add;
  }
  const added=stage==='square'?square(t,kit,kind,x,y):avenue(t,kit,kind,x,y);
  const props=t.props.concat(added);
  if(props.length>propLimit(t))throw Error('土地に置ける数を超えるよ。');
  const problem=checkGrowingPlacement(t,kit,{props:added});
  if(problem)throw Error(problem);
  if(validateRoadNetwork(props,t.rails,kit).errors.length)throw Error('ここには道をつなげないよ。');
  const patch={props};
  if(stage==='square'&&t.trafficVehicles===undefined)patch.trafficVehicles=['nbox','sedan'];
  validateScene({...t,...patch},kit);
  return patch;
}
