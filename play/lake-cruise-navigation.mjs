// 船首が画面の上。ワールドの北は -Z、東は +X。
export const headingDegrees=yaw=>((Math.round(180-yaw*180/Math.PI)%360)+360)%360;
export function relativeContact(dx,dz,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return {right:-dx*c+dz*s,ahead:dx*s+dz*c};
}
export function cruisePace(current,slow,dt){
  return current+((slow?.42:1)-current)*(1-Math.exp(-1.7*dt));
}
