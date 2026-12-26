export const angles=[.44,0,-.44], approach=-29, stall=32;
// 既存の段階番号を保ち、空の橋を進入線に合わせる区間を追加。
export const ALIGN=9,restAngle=Math.PI-1.1;
export const times=[0,6,0,6,6,0,6,2,6,3.6];
export const rotating=k=>k===ALIGN||k===3||k===7;
export function pose(stage,u,bay){
 const a=angles[bay],p=u*u*(3-2*u),end=Math.PI+a;
 const heading=[0,0,0,end*p,end,end,end,end-a*p,Math.PI,0][stage];
 const bridge=stage===0?restAngle:stage===ALIGN?restAngle*(1-p):heading;
 const track=stage===4||stage===5||stage===6?a:0;
 const distance=[approach,approach*(1-p),0,0,stall*p,stall,stall*(1-p),0,approach*p,approach][stage];
 return {bridge,heading,x:distance*Math.cos(track),z:-distance*Math.sin(track),distance};
}
export function doorLift(stage,u,index,bay){
 if(index!==bay)return 0;
 const t=stage===3?(u-.38)/.55:stage===6?(1-u)/.36:stage===4||stage===5?1:0;
 const v=Math.min(1,Math.max(0,t));return v*v*(3-2*v)
}
export const nextStage=(stage,bay)=>stage===ALIGN?1:stage===6&&bay===1?8:stage+1;
