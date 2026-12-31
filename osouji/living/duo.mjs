import {kit,model} from './room.mjs'
const ink='#142137',ice='#99fff6',pearl='#fff7dd',violet='#8642e8',metal='#90adc5'
function part(k){
 const m=model(k,.26,.28);m.castShadow=false;return m
}
export function cordless(){
 const h=kit()
 h.box(ink,.49,.097,.205,0,.064,0,.042)
 h.box(violet,.455,.069,.177,0,.117,0,.031)
 h.box(ice,.404,.022,.032,0,.1,-.1,.008)
 h.tube(metal,.072,.072,.168,0,.134,.018,0,0,Math.PI/2)
 const k=kit()
 k.tube(metal,.03,.039,.75,0,.375,0)
 k.tube(violet,.043,.043,.43,0,.36,0)
 k.tube(ink,.088,.067,.15,0,.748,0)
 k.tube(violet,.132,.116,.206,0,.89,0)
 k.tube(ice,.133,.133,.028,0,.952,0)
 k.tube(ink,.108,.134,.073,0,1.03,0)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  k.tube(pearl,.012,.009,.08,.127*Math.sin(a),.877,.127*Math.cos(a))
 }
 k.box(ink,.08,.245,.073,0,.95,.212,.03,-.33)
 k.box(violet,.119,.082,.257,0,.822,.157,.03)
 k.box(pearl,.07,.049,.155,0,1.029,.122,.02)
 const head=part(h),wand=part(k)
 head.add(wand);wand.position.y=.128;wand.rotation.x=.61
 return {head,wand}
}
export function robot(){
 const k=kit()
 k.tube(ink,.307,.288,.126,0,.096,0)
 k.tube('#138ace',.302,.308,.052,0,.163,0)
 k.tube(pearl,.277,.303,.035,0,.203,0)
 k.tube(ink,.108,.12,.034,0,.233,.082)
 k.tube('#0cb0ce',.094,.099,.024,0,.26,.082)
 k.box(ink,.34,.034,.123,0,.224,-.111,.016)
 for(const s of [-1,1]){
  k.ball(ice,s*.073,.244,-.112,.025,.011,.036)
  for(let i=0;i<3;i++)k.box('#1d5670',.184,.016,.022,s*.234,.02,-.184,.005,0,i*1.047)
 }
 return {head:part(k)}
}
