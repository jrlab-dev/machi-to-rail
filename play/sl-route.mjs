export const angles=[.44,0,-.44], approach=-29, stall=32;
export const times=[0,6,0,6,6,0,6,2,6];
export function pose(stage,u,bay){
 const a=angles[bay],p=u*u*(3-2*u),end=Math.PI+a;
 const bridge=[0,0,0,end*p,end,end,end,end-a*p,Math.PI][stage];
 const track=stage===4||stage===5||stage===6?a:0;
 const distance=[approach,approach*(1-p),0,0,stall*p,stall,stall*(1-p),0,approach*p][stage];
 return {bridge,x:distance*Math.cos(track),z:-distance*Math.sin(track),distance};
}
