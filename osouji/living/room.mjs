import {surface,tatami,carpet,shoes,simple} from './rooms.mjs?v=balance1'
import * as T from 'three'
import {kit} from '../../play/arcade-kit.mjs'
import {studio} from '../../play/arcade-look.mjs'
export {T,kit}
export const scene=new T.Scene(),legs=[],covers=[]
const pi=Math.PI
scene.environment=studio({wall:'#fff2db',left:'#ffd7ae',right:'#ddfaff',floor:'#b09579'})
scene.environmentIntensity=.22
scene.add(new T.HemisphereLight(0xfff7f2,0xffe1c7,1.09))
const sun=new T.DirectionalLight(0xfff3dc,1.43)
sun.position.set(-3.8,7,-3)
sun.castShadow=true
sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.4,far:18})
sun.shadow.normalBias=.009;sun.shadow.bias=-.00035
scene.add(sun)
const front=new T.DirectionalLight(0xe5f6ff,.51)
front.position.set(4,5,4);scene.add(front)
export function model(k,roughness=.68,metalness=.01){
 const m=new T.Mesh(k.finish(),new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 m.castShadow=m.receiveShadow=true
 scene.add(m);return m
}
let seed=739
export function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function tex(w,h,fn){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 fn(canvas.getContext('2d'))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
const shade=tex(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#3c1e14');g.addColorStop(.58,'#4a190e80');g.addColorStop(1,'#561e0e00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
export function shadow(x,z,w,d,a=.4){
 const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:a}))
 m.rotation.x=-pi/2;m.position.set(x,.006,z);scene.add(m);return m
}
const oak=tex(1536,1536,tatami||carpet||shoes?surface:c=>{
 c.fillStyle='#a77248';c.fillRect(0,0,1536,1536)
 for(let j=0;j<24;j++){
  let x=-rnd()*480,y=j*64
  while(x<1536){
   let w=358+rnd()*280
   c.fillStyle=['#eec28d','#dba573','#e8b480','#dfab75','#efc392','#e3ad7b'][Math.floor(rnd()*6)]
   c.fillRect(x+1,y+1,w-2,62)
   c.fillStyle='#ffefc599';c.fillRect(x+1,y+1,w-3,2)
   for(let i=0;i<90;i++){
    const a=x+2+rnd()*(w-8),b=y+5+rnd()*54
    c.strokeStyle=rnd()>.5?'#7c422211':'#fff5cd30';c.lineWidth=.45+rnd()*1.9
    c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+26,b+rnd()*7-3,Math.min(x+w-2,a+rnd()*190),b);c.stroke()
   }
   x+=w
  }
 }
 c.save();c.transform(1,0,.43,1,-130,0)
 for(let x=0;x<3;x++)for(let y=0;y<2;y++){
  let g=c.createLinearGradient(0,320,0,1350);g.addColorStop(0,'#ffeda296');g.addColorStop(1,'#ffefb321')
  c.fillStyle=g;c.fillRect(130+x*210,345+y*450,194,425)
 }
 c.restore()
 const v=c.createLinearGradient(0,0,0,1536)
 v.addColorStop(0,'#68300c66');v.addColorStop(.25,'#aa600600');v.addColorStop(1,'#eab37a00')
 c.fillStyle=v;c.fillRect(0,0,1536,1536)
})
const floor=new T.Mesh(new T.PlaneGeometry(6,6.4),new T.MeshStandardMaterial({color:0xf0e3dd,map:oak,roughness:.72}))
floor.rotation.x=-pi/2;floor.receiveShadow=true;scene.add(floor)
const wood='#995435',honey='#c4844c',pale='#f2c386',ivory='#ffefd1',iron='#263947'
const base=kit()
base.box(wood,6.17,.32,6.55,0,-.18,0,.07)
base.box(pale,6.12,.10,6.48,0,-.06,0,.044)
base.box('#faf1db',6.16,2.87,.15,0,1.41,-3.26,.036)
base.box(pale,6.2,.09,.2,0,2.85,-3.26)
base.box(wood,6,.14,.08,0,.07,-3.15)
for(const s of [-1,1]){
 base.box('#f9e7cb',.13,.26,6.45,3.04*s,.12,0,.025)
 base.box(pale,.14,.045,6.45,3.04*s,.26,0,.016)
 base.box('#f7e8d5',.14,2.85,1.35,3.04*s,1.41,-2.58)
 base.box(pale,.16,.08,1.37,3.04*s,2.85,-2.58)
}
model(base).castShadow=false
// A painted view through the panes, with a deep frame and folded curtains.
const garden=tex(896,384,c=>{
 let g=c.createLinearGradient(0,0,0,384);g.addColorStop(0,'#6cc6ed');g.addColorStop(.7,'#e7fbfc');g.addColorStop(1,'#b6dd7c')
 c.fillStyle=g;c.fillRect(0,0,896,384)
 for(let i=0;i<36;i++){
  c.fillStyle='#ffffff8f';c.beginPath();c.ellipse(rnd()*880,92+Math.sin(i)*53,34+rnd()*60,20,0,0,7);c.fill()
 }
 for(let j=0;j<3;j++)for(let i=0;i<90;i++){
  const x=rnd()*896;c.fillStyle=[['#82c184','#aad785'],['#4da878','#65b972'],['#32856b','#60a552']][j][i%2]
  c.beginPath();c.arc(x,193+80*j+Math.sin(x/74)*45+rnd()*80,26+rnd()*39,0,7);c.fill()
 }
})
let sky=new T.Mesh(new T.PlaneGeometry(3.16,1.5),new T.MeshBasicMaterial({map:garden}))
sky.position.set(-.62,1.92,-3.164);scene.add(sky)
const trim=kit()
if(tatami){
 for(let i=0;i<13;i++)trim.box(wood,.036,1.56,.078,-2.2+i*.263,1.92,-3.1)
 for(let i=0;i<7;i++)trim.box(wood,3.2,.035,.08,-.62,1.14+i*.26,-3.1)
 trim.box('#fff2c6',3.22,.99,.02,-.62,1.62,-3.13)
 trim.box(wood,3.5,.1,.22,-.62,1.1,-3.02)
}else{
for(let x of [-2.22,-1.17,-.10,.98])trim.box(ivory,.065,1.57,.11,x,1.91,-3.11)
for(let y of [1.14,2.25,2.69])trim.box(ivory,3.28,.064,.12,-.62,y,-3.10)
trim.box(honey,3.52,.1,.28,-.62,1.115,-3.03)
trim.tube(wood,.034,.034,4.18,-.62,2.74,-2.98,0,0,pi/2)
for(let s of [-1,1]){
 trim.ball(wood,-.62+s*2.1,2.74,-2.98,.069)
 for(let i=0;i<6;i++){
  const x=-.62+s*(1.34+i*.112)
  trim.tube(i%2?'#ffca64':'#ffc157',.083,.093,1.75,x,1.87,-2.974+Math.cos(i*pi)*.034,0,0,s*.047)
  trim.ring(wood,.058,.012,x-.04*s,2.74,-2.98,0,pi/2)
 }
 trim.box('#d7863c',.72,.093,.24,-.62+s*1.64,1.57,-2.98,.043)
}
}
trim.tube(wood,.338,.338,.1,2.02,2.24,-3.08,pi/2,0,0,36)
trim.tube(ivory,.303,.303,.11,2.02,2.24,-3.07,pi/2,0,0,36)
for(let i=0;i<12;i++)trim.ball(wood,2.02+.251*Math.sin(i*pi/6),2.24+.251*Math.cos(i*pi/6),-3.008,.018)
trim.box(iron,.026,.165,.03,1.973,2.29,-2.985,.01,0,0,.79)
trim.box(iron,.026,.217,.03,2.097,2.319,-2.985,.01,0,0,-.76)
trim.ball('#e6663e',2.02,2.24,-2.96,.038)
model(trim).castShadow=false
const decor=kit()
function plant(x,y,z,s){
 decor.tube('#d66b44',.29*s,.2*s,.43*s,x,y+.225*s,z)
 decor.tube('#f8ab72',.31*s,.31*s,.09*s,x,y+.43*s,z)
 decor.tube('#603821',.271*s,.27*s,.04*s,x,y+.48*s,z)
 for(let i=0;i<12;i++){
  const a=i*2.4,l=(.32+rnd()*.38)*s,b=.34+rnd()*.9
  decor.ball(['#2b8561','#6ba346','#9dbf49','#338362'][i%4],x+Math.sin(a)*.24*s,y+.48*s+l*.57,z+Math.cos(a)*.24*s,.12*s,l*.69,.068*s,b,a,.24)
 }
}
plant(-2.55,0,-1.73,1.04);shadow(-2.55,-1.73,.93,.77)
decor.box(wood,1.35,1.28,.42,2.13,.68,-2.85,.046)
for(let j=0;j<3;j++){
 let y=.12+j*.4
 decor.box(honey,1.4,.064,.57,2.13,y,-2.8)
 for(let i=0;i<(j===2?4:7);i++){
  let h=.22+.11*rnd()
  decor.box(['#e07548','#236f79','#f4c451','#f9ecd3','#6489a1'][i%5],.112,h,.285,1.64+i*.126,y+h/2+.032,-2.69,.012,0,0,i===6?-.18:0)
 }
}
decor.box(honey,1.51,.095,.63,2.13,1.35,-2.8)
plant(2.49,1.4,-2.77,.43)
decor.box('#e8b382',.44,.4,.05,1.88,1.6,-2.79,.02,-.16)
decor.box('#60949c',.37,.33,.04,1.88,1.6,-2.753,.015,-.16)
decor.ball('#ffcf51',1.9,1.64,-2.71,.091,.091,.015)
decor.ball('#ed8754',2.49,1.085,-2.62,.14)
decor.ball('#93512b',2.49,1.24,-2.62,.04,.066,.04)
model(decor);shadow(2.14,-2.61,1.86,1.02)
function feet(x,z,w,d,h,r){
 const k=kit()
 for(let i of [-1,1])for(let j of [-1,1]){
  let a=x+w*i,b=z+d*j
  legs.push({x:a,z:b,r:r+.167})
  k.tube(wood,r,r*.76,h,a,h/2,b,0,0,i*.075)
  k.tube('#bf854a',r*.82,r*.80,.04,a,.022,b)
  shadow(a,b,.38,.34,.54)
 }
 model(k)
}
function cover(k,x,z,w,d){
 const m=model(k)
 m.material.transparent=true
 covers.push({m,x,z,w,d})
}
if(shoes){
 const bench=kit()
 feet(-.58,-2.43,.95,.29,.56,.06)
 shadow(-.58,-2.43,3.9,1.54,.5)
 bench.box('#6c422a',3,.115,.88,-.58,.57,-2.43,.05)
 for(let j=0;j<4;j++)bench.box('#d59556',3,.07,.2,-.58,.655,-2.77+j*.22,.025)
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  const x=-1.76+i*.93+j*.31,col=['#df4333','#2366a4','#ebb329'][i]
  bench.box(ivory,.256,.074,.603,x,.739,-2.41,.036)
  bench.box(col,.25,.17,.55,x,.828,-2.42,.08)
  bench.ball(col,x,.906,-2.57,.125,.115,.14)
  bench.ball('#2d3140',x,.992,-2.57,.08,.035,.09)
  for(let k=0;k<3;k++)bench.box(ivory,.19,.021,.025,x,.92,-2.417+k*.05,.009)
 }
 cover(bench,-.58,-2.43,1.5,.44)
}
if(!simple&&!tatami&&!shoes){
const sx=-.59,sz=-2.03
feet(sx,sz,1.33,.418,.31,.074)
shadow(sx,sz,4.65,2.13,.55)
const sofa=kit()
sofa.box('#186267',3.28,.24,1.23,sx,.399,sz,.105,0,0,0,5)
sofa.box('#287879',3.24,.93,.34,sx,.903,sz-.48,.135,.065,0,0,5)
for(const i of [-1,1]){
 sofa.box('#38918b',.351,.64,1.25,sx+i*1.462,.727,sz,.153,0,0,0,7)
 sofa.box('#51a99c',1.275,.251,.936,sx+i*.644,.611,sz+.134,.108,0,0,0,7)
 sofa.box('#459e96',1.27,.74,.316,sx+i*.641,1.037,sz-.303,.146,-.15,0,0,7)
 for(let j of [-1,1])sofa.ball('#2b8078',sx+i*.644+j*.246,1.02,sz-.143,.042,.04,.015)
 const col=i===1?'#ef8052':'#ffcc5e'
 sofa.box(col,.61,.58,.26,sx+i*.937,.971,sz+.022,.129,-.29,i*-.29,-i*.28,7)
 sofa.ball(ivory,sx+i*.896,.996,sz+.157,.047,.047,.02)
}
cover(sofa,sx,sz,1.64,.63)
}
if(tatami){
 const tea=kit()
 feet(0,-.62,.87,.4,.49,.065);shadow(0,-.62,3.4,2,.38)
 tea.box('#582b21',2.15,.145,1.13,0,.49,-.62,.069)
 tea.box('#934328',2.17,.071,1.14,0,.578,-.62,.032)
 tea.tube('#361c19',.38,.36,.035,-.16,.636,-.61)
 tea.ball('#195455',-.18,.793,-.64,.214,.177,.2)
 tea.tube('#fbb65d',.126,.157,.035,-.18,.948,-.64)
 tea.ball('#184444',-.18,.986,-.64,.047)
 tea.ring('#181e24',.194,.025,-.18,.962,-.64)
 tea.tube('#195455',.047,.081,.26,-.41,.85,-.64,0,0,.93)
 for(let j of [-1,1]){
  tea.tube('#efe6c9',.107,.074,.14,.53,.688,-.62+j*.19)
  tea.tube('#7a8f29',.092,.092,.01,.53,.762,-.62+j*.19)
 }
 cover(tea,0,-.62,1.09,.57)
}
if(!simple&&!tatami&&!carpet&&!shoes){
const tx=.21,tz=.04
feet(tx,tz,.826,.412,.661,.064)
shadow(tx,tz,3.03,1.81,.29)
const table=kit()
table.box(wood,2.162,.104,1.206,tx,.681,tz,.051,0,0,0,5)
table.box('#e1a666',2.198,.108,1.24,tx,.735,tz,.052,0,0,0,5)
for(let j=0;j<2;j++){
 const a=j*.18-.24
 table.box(j?'#277974':'#cc553b',.55,.062,.415,-.286,.827+j*.074,.087,.018,0,a)
 table.box(ivory,.539,.034,.41,-.281,.827+j*.074,.082,.012,0,a)
}
table.tube(ivory,.173,.169,.025,.746,.814,-.02)
table.tube('#ffbf34',.116,.091,.178,.746,.909,-.02)
table.tube('#633118',.097,.097,.012,.746,.997,-.02)
table.ring('#ffb836',.065,.019,.863,.92,-.02)
cover(table,tx,tz,1.11,.624)

}
