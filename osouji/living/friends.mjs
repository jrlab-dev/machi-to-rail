import {T,kit,scene,shadow} from './room.mjs'
const pi=Math.PI
function part(k,rough=.48,metal=.08,lit=false){
 const m=new T.Mesh(k.finish(),lit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal}))
 m.receiveShadow=!lit
 return m
}
export function hamster(){
 const root=new T.Group(),base=kit(),face=kit()
 const orange='#fc7317',apricot='#ff9935',milk='#fff0cb',ink='#341d2c',pink='#ff8474'
 base.box(orange,.32,.117,.297,0,.11,0,.056,0,0,0,5)
 base.box('#ffbe43',.321,.029,.25,0,.13,0,.012)
 base.box(ink,.265,.045,.103,0,.034,.195,.016)
 base.box(orange,.247,.036,.102,0,.062,.184,.014)
 base.box('#97ffff',.212,.013,.014,0,.031,.246,.005)
 base.ball(apricot,0,.185,.003,.125,.114,.104)
 base.ball(milk,0,.172,.065,.089,.091,.061)
 base.ball('#fff3dc',0,.174,-.138,.052)
 for(const s of [-1,1]){
  for(const z of [-.081,.081]){
   base.tube(ink,.062,.062,.045,s*.145,.063,z,0,0,pi/2)
   base.tube('#ffd765',.037,.037,.049,s*.145,.063,z,0,0,pi/2)
  }
  base.ball(milk,s*.081,.186,.099,.045,.049,.046)
  face.ball(orange,s*.133,.111,-.004,.073,.081,.049)
  face.ball(pink,s*.133,.115,.023,.049,.055,.031)
 }
 face.ball(apricot,0,.012,0,.183,.156,.16,0,0,0,24)
 face.ball(milk,0,.024,.142,.033,.104,.019)
 for(const s of [-1,1]){
  face.ball(milk,s*.071,-.043,.083,.111,.086,.092)
  face.ball(pink,s*.122,-.036,.154,.033,.018,.012)
  face.ball(ink,s*.075,.033,.146,.027,.034,.019)
  face.ball('#ffffff',s*.075-.008,.043,.163,.0085)
 }
 face.ball(ink,0,-.068,.17,.035,.032,.008)
 face.ball(pink,0,-.08,.177,.024,.013,.005)
 face.box(milk,.031,.022,.008,0,-.05,.18,.003)
 face.ball('#713239',0,-.019,.171,.021,.015,.013)
 const head=part(face,.81)
 head.position.y=.335;root.add(part(base),head)
 scene.add(root);root.visible=false
 const shade=shadow(0,0,.42,.36,.53);shade.visible=false
 return {root,shade,head}
}
export function titan(){
 const root=new T.Group(),nozzle=new T.Group(),k=kit(),light=kit(),h=kit(),strip=kit()
 const black='#0d101b',slate='#292e41',steel='#697084',red='#ff1933',rim='#ad2239'
 k.box(black,.577,.214,.61,0,.188,0,.062)
 k.tube(slate,.289,.259,.42,0,.445,0,0,0,0,12)
 for(const y of [.276,.595,.645])k.tube(black,.303,.301,.048,0,y,0,0,0,0,12)
 // Armoured turbine housing, twin stacks and a low crawler chassis.
 for(const s of [-1,1]){
  k.box(black,.146,.367,.593,s*.298,.218,0,.07,0,0,0,5)
  for(const z of [-.149,.149]){
   k.tube('#090a10',.174,.174,.12,s*.337,.176,z,0,0,pi/2,24)
   k.tube(steel,.125,.125,.126,s*.337,.176,z,0,0,pi/2,24)
   k.tube(black,.106,.106,.14,s*.337,.176,z,0,0,pi/2,20)
   k.tube(rim,.051,.051,.15,s*.338,.176,z,0,0,pi/2)
  }
  k.tube(black,.12,.107,.57,s*.264,.584,-.112,0,0,0,10)
  for(let i=0;i<4;i++)k.tube(i===3?steel:slate,.13,.13,.03,s*.264,.696+.052*i,-.112,0,0,0,10)
  k.tube('#05070b',.101,.101,.024,s*.264,.87,-.112)
  light.tube(red,.074,.074,.009,s*.264,.885,-.112)
  k.box(slate,.174,.31,.31,s*.266,.492,.109,.042,0,0,s*.23)
  for(let i=0;i<4;i++)k.box(steel,.122,.016,.034,s*(.298-i*.012),.404+i*.048,.266,.004,0,0,s*.12)
  k.box(black,.093,.42,.15,s*.199,.425,.249,.024,.15,0,s*.27)
  light.box(red,.023,.207,.016,s*.207,.437,.336,.007,0,0,s*.28)
 }
 k.tube(black,.226,.289,.153,0,.724,0,0,0,0,10)
 k.tube(steel,.174,.182,.025,0,.808,0)
 k.tube(black,.151,.151,.036,0,.823,0)
 for(let i=0;i<8;i++){
  const a=i*pi/4
  k.box(slate,.054,.021,.102,.075*Math.sin(a),.848,.075*Math.cos(a),.007,0,a+.43)
 }
 light.tube(red,.052,.052,.027,0,.853,0)
 k.box(black,.413,.131,.171,0,.675,.224,.043,-.15)
 light.box(red,.353,.025,.022,0,.671,.312,.009)
 k.tube(black,.178,.18,.174,0,.402,.277,pi/2)
 k.ring(steel,.161,.016,0,.402,.367)
 light.ring(red,.127,.014,0,.402,.369)
 k.tube(black,.1,.1,.102,0,.402,.361,pi/2)
 for(let i=0;i<5;i++)k.box(steel,.132,.01,.02,0,.348+.026*i,.417,.004)
 k.tube(black,.087,.082,.141,0,.232,-.289,pi/2)
 root.add(part(k,.3,.57),part(light,0,0,true))
 h.box(black,.626,.093,.24,0,.058,0,.034)
 h.box(slate,.548,.073,.215,0,.125,.009,.028)
 h.tube(steel,.064,.064,.163,0,.153,.042,0,0,pi/2)
 strip.box(red,.557,.017,.017,0,.085,-.12,.006)
 for(const s of [-1,1]){
  h.box(black,.081,.103,.245,s*.26,.091,0,.021)
  for(let i=0;i<3;i++)strip.box(red,.021,.013,.085,s*(.12+i*.042),.166,0,.004,0,s*.32)
 }
 nozzle.add(part(h,.26,.51),part(strip,0,0,true))
 scene.add(root,nozzle)
 return {cart:root,head:nozzle}
}
// Render portraits from the actual meshes, using the game's WebGL context.
export function portrait(renderer,object,center,extent,angle){
 const space=new T.Scene(),camera=new T.OrthographicCamera(-extent,extent,extent,-extent,.01,8)
 const copy=object.clone()
 copy.visible=true;copy.position.y=-center;copy.rotation.y=angle
 camera.position.set(.3,.55,2.4);camera.lookAt(0,0,0)
 space.environment=scene.environment;space.environmentIntensity=.42
 const sun=new T.DirectionalLight(0xfff3db,2.1),edge=new T.DirectionalLight(0x95dfff,4.5)
 sun.position.set(2,3,4);edge.position.set(-2,2,-2)
 space.add(copy,sun,edge,new T.HemisphereLight(0xfffaff,0xca9990,1.23))
 renderer.setSize(448,448,false)
 renderer.render(space,camera)
 return renderer.domElement.toDataURL()
}
