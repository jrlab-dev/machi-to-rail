// 軌道に着いたあと、窓の外を一瞬だけ横切るUFO。
import * as T from 'three';
import {found,discoveries} from './discoveries.mjs?v=ufo-1';
import {buildUfo,prepareUfo} from './ufo-craft.mjs?v=ufo-4';

const S=T.MathUtils.smoothstep,mix=T.MathUtils.lerp;
export const passWait=1.1,passTime=2.3;
// 画面の中の位置（-1〜1）と大きさ。右から来て止まり、直角に下りて、遠くへ消える。
export function passAt(t){
 const enter=S(t,0,.5),drop=S(t,.88,1.14),leave=S(t,1.5,passTime)**2;
 const x=mix(mix(1.5,.46,enter),.1,leave),y=mix(mix(.3,-.16,drop),.62,leave);
 return {x,y,size:1-.97*leave,bank:.5*(1-enter)*Math.min(1,t*6)-.55*S(t,1.5,1.7)*(1-leave)};
}
export function createPass(world,view,{host=globalThis,random=Math.random}={}){
 let craft=null,time=0,done=false,known=null,parts=null,seen=false;
 const spot=new T.Vector3(),turn=new T.Quaternion(),tilt=new T.Euler();
 return {
  get active(){return !!craft&&seen;},
  tick(dt){
   if(done)return;
   if(known===null){known=discoveries(host).ufo;if(known&&random()>=.25){done=true;return;}}
   time+=dt;
   // 計算も描画の準備も、着くまでの間に少しずつ済ませる。終わるまで横切らない。
   if(!craft){
    if(!prepareUfo(9)){time=Math.min(time,passWait);return;}
    craft=buildUfo({space:true});world.add(craft.root);parts=[];
    if(typeof document!=='undefined')craft.root.traverse(o=>{if(o.material&&o.visible){o.visible=false;parts.push(o);}});
   }
   if(parts.length){
    time=Math.min(time,passWait);for(const o of parts.splice(0,2))o.visible=true;
    craft.root.position.copy(spot.set(0,0,-60).applyQuaternion(view.quaternion).add(view.position));craft.root.scale.setScalar(.001);return;
   }
   const t=time-passWait;
   craft.root.visible=t>=0;
   if(t<0)return;
   if(!seen){seen=true;found('ufo',host);}
   if(t>=passTime){craft.dispose();craft=null;done=true;return;}
   const at=passAt(t),depth=60,half=depth*Math.tan(view.fov*Math.PI/360),wide=half*view.aspect;
   view.updateMatrixWorld();
   craft.root.position.copy(spot.set(at.x*wide,at.y*half,-depth).applyQuaternion(view.quaternion).add(view.position));
   craft.root.quaternion.copy(view.quaternion).multiply(turn.setFromEuler(tilt.set(.34,0,at.bank)));
   craft.root.scale.setScalar(Math.max(.001,at.size*Math.min(half,wide*1.5)*.062));
   craft.light(time,{greet:true,speed:.5,dt});
  },
  dispose(){craft?.dispose();craft=null;done=true;}
 };
}
