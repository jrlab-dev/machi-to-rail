import {recovery,smooth} from './lake-cruise-route.mjs?v=cruise-water-4';

export const outerBerth=recovery.z+23,innerBerth=recovery.z-23;
// Deck surface 90.385 + guide 0.215 + depth below keel 1.67.
const landed=92.27,travel=landed+1.25;
export function recoveryPose(phase,p){
  const reverse=['unstow','release','uncouple'].includes(phase);
  const t=reverse?1-p:p;
  const storing=phase==='stow'||phase==='unstow',done=phase==='arrival';
  const lifting=phase==='hoist'||phase==='release';
  const catching=phase==='cradle'||phase==='uncouple';
  const pickup=catching?t:lifting||storing||done?1:0;
  const lock=smooth((pickup-.52)/.38),float=1-smooth(pickup/.52);
  const lift=lifting?smooth(t):storing||done?1:0;
  const slide=storing?smooth(t/.82):done?1:0;
  const settle=storing?smooth((t-.82)/.18):done?1:0;
  const y=travel*lift-(travel-landed)*settle;
  const z=outerBerth+(innerBerth-outerBerth)*slide;
  const info=catching?(lock===1?'固定完了':pickup<.52?'受け台を移動中':reverse?'固定を解除中':'船体を固定中'):
    lifting?(reverse?'下降中':'上昇中')+' · 海面から '+Math.round(y)+' m':
    storing?(settle>0?(reverse?'台を持ち上げています':'台を降ろしています'):(reverse?'出庫中':'格納中')+' · 残り '+Math.round(Math.abs(z-(reverse?outerBerth:innerBerth)))+' m'):'';
  return {y,z,tray:y-2.6*float,lock,float,lift,slide,info,attached:catching||lifting||storing||done};
}
