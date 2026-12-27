import {angles,ALIGN} from './sl-route.mjs?v=align3';

const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const local=([x,y,z],a)=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)];

// カットの時刻は実時間ではなく運転の進度で決める。停止すればカメラも止まる。
export function yardShot(stage,u,bay,p,aspect,half){
 const tall=Math.max(0,Math.min(1,(1.48-aspect)/.94));
 const shot=(name,eye,aim,fov,extra=14,axis=0)=>({
  name,eye:local(eye,axis),aim:local(aim,axis),fov:fov+extra*tall
 });
 const a=angles[bay],d=p.distance,t=ease(u);
 const line=(name,eye,aim,fov,extra)=>shot(name,eye,aim,fov,extra,a);
 if(stage===ALIGN){
  return shot('bridge',[-13-5*t,7+8*t,-16+5*t],[-2,0,0],48,24)
 }
 if(stage===1){
  if(u<.4){
   const q=ease(u/.4);
   return shot('rods',[d+6.5-4*q,1.12+.65*q,5.45+1.1*tall],[d+3.65-q,1.18+.27*q,1],34,16)
  }
  const q=ease((u-.4)/.6);
  return shot('arrival',[12+5*q,3.1+3*q,6.8+1.2*q],[d+7.2-3.6*q,2.1,0],35+10*q,18)
 }
 if(stage===2){
  return shot('choice',[-36-16*tall,29+19*tall,9],[7,2.5,0],40,18)
 }
 if(stage===3){
  if(u<.46){
   const q=ease(u/.46);
   return shot('swing',[3-11*q,3.6+4*q+4*tall,-18-2*tall],[(2+4*tall)*Math.cos(p.heading),2,-(2+4*tall)*Math.sin(p.heading)],42,24)
  }
  const q=ease((u-.46)/.54);
  return line('overhead',[-9-13*q,36-14*q+9*tall,-5+11*q],[1+1.5*q,1.3,0],47,17)
 }
 if(stage===4&&u<.5){
  const q=ease(2*u);
  return line('reverse',[-7+11*q,6.4+2.5*q,15+2*tall],[d-5.4*tall,2,0],46,20)
 }
 if(stage===4||stage===5){
  const q=stage===5?1:ease(2*u-1);
  return line('shed',[d-half-12+4*q-3*tall,3.4-1.08*q,2.8*(1-q)],[d-half+1,2.12,0],40,15)
 }
 if(stage===6&&u<.53){
  const q=ease(u/.53);
  return line('emerge',[d-half-9-3*tall,1.08+1.86*q,-2-3.6*q],[d-half+1.45,2.02,0],39,16)
 }
 if(stage===6||stage===7){
  const q=stage===7?1:ease((u-.53)/.47);
  const turn=stage===7?t:0;
  return shot('return',[-13-9*q,10+10*q+6*tall,16-9*turn],[p.x*.73,1.45,p.z*.73],43,17)
 }
 if(stage===8){
  if(u<.55){
   const q=ease(u/.55);
   return shot('depart',[-24-9*q,1.62+1.45*q,5+3*q],[d-half+1,2.12,0],33+7*q,14)
  }
  const q=ease((u-.55)/.45);
  return shot('farewell',[-5-5*q,6.8+3.2*q,10-3*q],[d+4,2,0],43,17)
 }
 // 待機中は機関車選択用の構図をそのまま使う。
 return null
}
