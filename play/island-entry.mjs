// Door dimensions in aircraft space. Distances along the approach are in metres.
export const entries={
  plane:{x:9.52,sill:2.47,z:1.72,w:.87,h:1.52,side:1,origin:[1080,3.45,12.5],yaw:-.70,scale:1.52},
  heli:{x:-.18,sill:1.46,z:1.55,w:1.70,h:1.56,side:-1,origin:[1105.5,7.07,25.5],yaw:Math.PI+.28,scale:1}
};
export function gatePoint(kind,out=0,up=0){
  const {origin:[a,b,c],x,sill,z,side,yaw,scale}=entries[kind];
  const along=x*scale,across=side*(z*scale+out);
  return [a+along*Math.cos(yaw)+across*Math.sin(yaw),b+sill*scale+up,c-along*Math.sin(yaw)+across*Math.cos(yaw)];
}
export const planeLanding=gatePoint('plane',7.7,.30);
export const padPoint=out=>gatePoint('heli',out,7.13-gatePoint('heli')[1]);
export const heliLanding=padPoint(6.1);
