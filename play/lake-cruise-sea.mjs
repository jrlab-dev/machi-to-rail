import {outerBerth,innerBerth,recoveryPose} from './lake-cruise-recovery.mjs?v=recovery-3';
import * as T from 'three';
import {createCityShip} from './island-city-ship.mjs?v=tower-light-2';
import {shipPose,shipToWorld} from './island-voyage.mjs?v=glass-lobby-2f-1';
import {cruiseKit,createCruiseBoat} from './lake-cruise-model.mjs?v=cruise-water-4';
import {makeLowerShore} from './lake-cruise-shore.mjs?v=cruise-water-4';
import {recovery,seaHarbour,openSeaExit,farApproach,oceanReturnStart,smooth,mix} from './lake-cruise-route.mjs?v=cruise-water-4';

function atShip(p,pose){
  const {x,y,z}=shipToWorld({x:p[0],y:p[1],z:p[2]},pose);
  return [x,y,z];
}

const outward=[0,0,125];
const port=[0,0,0];
function crane(kit,root){
  const {box,cylinder,sign,strut,bake}=kit,{x}=recovery;
  const hold='#305361',beam='#e6ad51',steel='#627e85',edge='#c6d6ce',floor='#7a9591';
  const lamp={color:'#f9e2ae',emissive:'#e7ad67',emissiveIntensity:.96};
  const dock=new T.Group();root.add(dock);
  box(dock,x,87.7,276.8,65,5,47,hold);
  box(dock,x,90.22,277.8,64.8,.33,45.7,floor);
  box(dock,x,90.7,253.4,18,1.12,12.5,edge);
  for(const [dx,width] of [[0,26],[-23,16],[23,16]]){
    box(dock,x+dx,117,277,width,3,37,hold);
    box(dock,x+dx,118.8,277,width,.66,38,steel);
  }
  box(dock,x-30,101,277,3,32,39,hold);
  box(dock,x+30,101,277,3,32,39,hold);
  for(const dx of [-26.7,26.7]){
    box(dock,x+dx,99,292.7,2.7,17.6,8,hold);
    box(dock,x+dx,108,297.2,4.2,.34,.55,lamp);
  }
  for(let i=-13;i<=13;i++){
    const stripe=box(dock,x+i*2.25,90.405,299,1.10,.025,.91,i%2?beam:'#263f47');
    stripe.rotation.y=-.45;
  }
  for(const dx of [-23,23]){
    box(dock,x+dx,90.47,278,4,.18,30,'#567e76');
    for(const z of [263,270,287,295])box(dock,x+dx,91.02,z,.10,1.1,.10,steel);
    box(dock,x+dx,91.41,280,.08,.09,30,edge);
    for(const z of [266,282,291])box(dock,x+dx,115.3,z,1.6,.16,.62,lamp);
  }
  for(const dx of [-11,11]){
    box(dock,x+dx,97.5,255.8,19.6,14.6,1.05,hold);
    box(dock,x+dx,104.6,256.43,19,.63,.25,steel);
  }
  box(dock,x,97.4,257.3,5.2,13.8,.25,steel);
  box(dock,x,98.1,257.2,3.6,12.2,.32,'#b4c8c1');
  sign(dock,'格納デッキ · 甲板へ',x,106,257.7,12,3.15);
  sign(dock,'遊覧船 格納デッキ',x,119.3,296.75,28,5.35);
  for(const dx of [-28,28]){
    box(dock,x+dx,109,266,3.7,42,3.9,beam);
    box(dock,x+dx,130,298,3.9,2.1,71,beam);
    box(dock,x+dx,137.2,298,3.9,2.1,71,beam);
    strut(dock,[x+dx,109,267],[x+dx,129.8,298],1.24,beam);
    for(let z=265;z<=325;z+=10){
      box(dock,x+dx,133.5,z,1.39,7.1,1.2,beam);
      strut(dock,[x+dx,130,z],[x+dx,137,z+9.6],.69,beam);
    }
  }
  // Open cable slots, illuminated runners and glazed galleries.
  const aqua={color:'#87ffec',emissive:'#24daca',emissiveIntensity:1.6};
  const glass={color:'#27748a',emissive:'#165365',metalness:.38,roughness:.21};
  for(const side of [-1,1]){
    const X=d=>x+side*d;
    for(const z of [262,268,274,280,286,292]){
      box(dock,X(27.9),102,z,1.4,23,.75,steel);
      box(dock,X(27),100,z,.25,12,.24,aqua);
      box(dock,X(26.9),107,z+2.8,1.1,3.3,5.3,glass);
      box(dock,X(26.8),105,z+2.8,2,.42,5.8,edge);
      box(dock,X(19),114.9,z,6,.25,.53,lamp);
      box(dock,X(17),90.44,z,.44,.06,3.7,aqua);
      strut(dock,[X(27),109,z],[X(21),115,z],.68,steel);
    }
    for(const d of [10,14]){
      box(dock,X(d),90.49,279,.69,.22,40,hold);
      box(dock,X(d),90.61,279,.32,.03,40,edge);
    }
    box(dock,X(25),110,296.9,1.2,19,.5,aqua);
    box(dock,X(25),116,297,11,1.1,.65,beam);
    box(dock,X(16),98.7,256.6,9,4,.38,glass);
    for(let k=0;k<5;k++)box(dock,X(12+k*2),98.7,256.9,.14,4,.18,edge);
    box(dock,X(10.7),102,256.7,18,.22,.45,lamp);
    box(dock,X(21),45,300,1.6,81,2,hold);
    box(dock,X(21),45,301.08,.42,81,.1,steel);
    for(let h=5;h<=85;h+=20){
      box(dock,X(21),h,280,2.5,1.6,42,steel);
      if(h<85)strut(dock,[X(21),h,260],[X(21),h+20,300],1.8,hold);
    }
    for(let h=10;h<=80;h+=2){
      box(dock,X(21),h,301.4,h%10?.78:2.4,.25,.24,h%10?edge:beam);
      if(h%20===0)sign(dock,h+' m',X(18),h,301.6,4.6,2);
    }
  }
  bake(dock);
  const carriage=new T.Group();root.add(carriage);
  for(const dz of [-6,6]){
    box(carriage,x,128.5,dz,59,.95,1.4,steel);
    for(const dx of [-28,-14,14,28]){
      box(carriage,x+dx,129,dz,3,2.5,2.2,beam);
      cylinder(carriage,x+dx,128,dz,.93,1.7,hold).rotation.z=Math.PI/2;
    }
  }
  for(const dx of [-28,-14,14,28])box(carriage,x+dx,129,0,1.9,1.7,13,steel);
  bake(carriage);
  const tray=new T.Group();root.add(tray);
  box(tray,0,-1.24,0,31,.86,12.7,hold);
  for(let k=-15;k<=15;k++)box(tray,k,-.78,0,.93,.08,12.55,floor);
  for(const z of [-6.25,6.25]){
    box(tray,0,-.86,z,31.1,.54,.37,beam);
    for(let i=-14;i<=14;i++){
      box(tray,i,-.88,z*1.032,.35,.53,.055,hold).rotation.z=-.48;
      if(i%3===0)box(tray,i,-1.38,z*1.02,1.5,.08,.1,aqua);
    }
    for(let u=-10;u<=10;u+=2)box(tray,u,-.16,z,.09,1.17,.09,steel);
    for(const h of [.05,.45])box(tray,0,h,z,20,.075,.075,edge);
  }
  for(const dx of [-7,-3,1,5,8])box(tray,dx,-.69,0,.95,.13,5.8,'#20343c');
  let lamps;
  const signal={color:'#ffffff',emissive:'#ff8000',emissiveIntensity:2};
  const cables=new T.Group();root.add(cables);
  for(const dx of [-14,14])for(const dz of [-6,6]){
    box(tray,dx,-.08,dz,1.75,1.35,1.38,beam);
    cylinder(tray,dx,.68,dz,.64,1.27,steel).rotation.x=Math.PI/2;
    lamps=box(tray,dx,.01,dz*1.124,1.28,.33,.14,signal).material;
    for(const offset of [-.48,.48])box(cables,dx+offset,.5,dz,.115,1,.115,'#3b5158');
  }
  bake(cables);bake(tray);
  const pads=[-1,1].map(side=>{
    const arm=new T.Group();tray.add(arm);
    for(const dx of [-6,-1,4]){
      const inset=dx===4?.18:0;
      box(arm,dx,.04,-side*inset,1.54,1.54,.51,beam);
      box(arm,dx,.47,-side*(.36+inset),1.64,.79,.27,hold);
      strut(arm,[dx,-.68,side*.8],[dx,.57,-side*inset],.33,steel);
      box(arm,dx,.92,-side*inset,1.2,.17,.43,signal);
    }
    bake(arm);return arm;
  });
  const water=new T.Group();root.add(water);water.position.set(x,0,outerBerth);
  const drops=new T.Group();water.add(drops);
  for(let i=0;i<144;i++)box(drops,0,0,0,1,1,1,'#bdeaf2');
  bake(drops);
  const rain=drops.children[0],dummy=new T.Object3D();
  rain.frustumCulled=false;
  return ({tray:height,z,lock},visible,time=0)=>{
    tray.visible=cables.visible=visible;tray.position.set(x,height,z);carriage.position.z=z;
    cables.position.set(x,height+.68,z);cables.scale.y=128-height-.68;
    pads.forEach((arm,i)=>arm.position.z=(i?1:-1)*(4.96-1.02*lock));
    lamps.emissive.setHex(lock===1?0x10ff97:0xff7800);
    lamps.emissiveIntensity=lock===1?1.65:1.2+.85*Math.sin(time*7);
    water.visible=visible&&height>-2.59&&height<18;
    if(!water.visible)return;
    const flow=smooth((height-.6)/1.5)*(1-smooth((height-4)/14));
    rain.count=Math.floor(144*flow);
    for(let i=0;i<rain.count;i++){
      const a=(time*.82+i*.618)%1,d=1.22*a;
      dummy.position.set(14*Math.sin(i*37.1),height-1.19-4.905*d*d,(i%2?1:-1)*(6.42+d*.72));
      dummy.scale.set(.06,.13+d*.79,.06);dummy.updateMatrix();rain.setMatrixAt(i,dummy.matrix);
    }
    rain.instanceMatrix.needsUpdate=true;
  };
}
export function mountRecoveredCruise(shipRoot){
  const kit=cruiseKit(),root=new T.Group();
  root.name='遊覧船の格納デッキ';
  const berth=crane(kit,root);
  const parked=recoveryPose('arrival',1);
  berth(parked,true);
  const boat=createCruiseBoat(kit);
  boat.position.set(recovery.x,parked.y,innerBerth);boat.rotation.y=Math.PI/2;
  root.add(boat);shipRoot.add(root);
  return {owner:shipRoot,dispose(){root.removeFromParent();kit.dispose();}};
}
export function makeCruiseSea(kit){
  const scene=new T.Scene(),coast=new T.Group(),ship=createCityShip({waterLevel:0});
  const fill=new T.HemisphereLight(0xd0e9fc,0x677d69,2.05);scene.add(fill);
  const sun=new T.DirectionalLight(0xffefd6,2.2);sun.position.set(-160,340,-290);scene.add(sun);
  scene.add(coast,ship.root);scene.fog=new T.Fog('#d8e7e9',2400,10000);
  const skyUniforms={top:{value:new T.Color('#8bb4d8')},low:{value:new T.Color('#d7edf0')},dusk:{value:0},skyTime:{value:0}};
  const skySphere=new T.Mesh(new T.SphereGeometry(14500,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:skyUniforms,
    vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`varying vec3 ray; uniform vec3 top; uniform vec3 low; uniform float dusk,skyTime;
    float cloudNoise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec4 n=(i.x+vec4(0.,1.,0.,1.))*13.17+(i.y+vec4(0.,0.,1.,1.))*73.35;
      vec4 v=fract(sin(n)*4375.5);
      return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
    }
    void main(){vec3 d=normalize(ray);vec3 c=mix(low,top,smoothstep(-.08,.64,d.y));
      float sunward=pow(max(dot(d,normalize(vec3(-.6,.15,.72))),0.0),9.0);
      c+=vec3(.15,.045,.005)*sunward*dusk;
      if(d.y>.012){
        vec2 q=1.28*d.xz/(d.y+.048)+vec2(skyTime*.007,0.);
        float cloud=.57*cloudNoise(q)+.27*cloudNoise(q*2.21)+.16*cloudNoise(q*5.23);
        float cover=smoothstep(.49,.74,cloud)*smoothstep(.012,.13,d.y);
        c=mix(c,low*1.36,cover*.7);
      }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  skySphere.frustumCulled=false;skySphere.renderOrder=-1000;scene.add(skySphere);
  const {box}=kit,{x}=recovery;
  const lift=makeLowerShore(coast,kit),liftUpper=200;
  const rig=crane(kit,ship.root);
  const workLight=new T.PointLight(0xffe3b5,0,36);
  ship.root.add(workLight);
  coast.position.set(seaHarbour.x,0,seaHarbour.z);coast.rotation.y=seaHarbour.yaw;

  const localCoast=p=>atShip(p,seaHarbour);
  const nearApproach=[x-135,0,outerBerth+65];
  const oceanStart=localCoast([0,0,openSeaExit]);
  let originTime=0,previous=null,bridgeStart=null;
  function pose(phase,p,seconds){
    if(previous!==phase){originTime=seconds;previous=phase;}
    const frame=shipPose(seconds);
    ship.root.position.set(frame.x,0,frame.z);ship.root.rotation.y=frame.yaw;
    ship.root.visible=!['lowering','raising','seaGate','seaGateHome','harbour','harbourHome'].includes(phase);
    coast.visible=!['cradle','hoist','stow','arrival','release','unstow','uncouple'].includes(phase);
    const recoveryState=recoveryPose(phase,p);
    let position,heading,y=0;
    const back=['raising','seaGateHome','harbourHome','oceanHome','depart'].includes(phase);
    if(['lowering','raising','seaGate','seaGateHome','harbour','harbourHome'].includes(phase)){
      position=port;heading=outward;
      if(phase==='lowering')y=liftUpper*(1-smooth(p));
      if(phase==='raising')y=liftUpper*smooth(p);
      if(phase==='harbour'||phase==='harbourHome')position=mix(port,[0,0,openSeaExit],phase==='harbour'?p:1-p);
      lift.setHeight(y);
      lift.setGate(['harbour','harbourHome'].includes(phase)?1:phase==='seaGate'?smooth(p):phase==='seaGateHome'?1-smooth(p):0);
      position=localCoast([position[0],y,position[2]]);
      heading=localCoast([0,y,openSeaExit+1]);
      if(back)heading=localCoast([0,y,-openSeaExit]);
    }else if(phase==='ocean'||phase==='oceanHome'){
      const end=atShip(phase==='ocean'?farApproach:oceanReturnStart,shipPose(originTime+(phase==='ocean'?45:0)));
      if(phase==='oceanHome'&&!bridgeStart)bridgeStart=end;
      position=phase==='ocean'?mix(oceanStart,end,p):mix(bridgeStart,oceanStart,p);
      heading=phase==='ocean'?end:oceanStart;
    }else if(phase==='approach'||phase==='depart'){
      const t=phase==='approach'?p:1-p;
      const lead=phase==='approach'?farApproach:oceanReturnStart;
      const local=t<.52?mix(lead,nearApproach,smooth(t/.52)):mix(nearApproach,[x,0,outerBerth],smooth((t-.52)/.48));
      local[2]=outerBerth+(local[2]-outerBerth)*smooth((x-local[0]-29)/75);
      position=atShip(local,frame);
      heading=atShip([local[0]+100,0,local[2]-(local[2]-outerBerth)*.55],frame);
      if(phase==='depart'){
        const turn=(Math.PI-Math.atan(.6))*smooth((x-local[0]-28)/60);
        heading=atShip([local[0]+100*Math.cos(turn),0,local[2]+100*Math.sin(turn)],frame);
        bridgeStart=position;
      }else bridgeStart=null;
    }else{
      const {y,z}=recoveryState;
      position=atShip([x,y,z],frame);
      heading=atShip([x+100,y,z],frame);
    }
    workLight.position.set(x+4,recoveryState.y+9,recoveryState.z+8);
    workLight.intensity=recoveryState.attached?410:0;
    rig(recoveryState,recoveryState.attached||phase==='approach'||phase==='depart',seconds);
    const yaw=Math.atan2(heading[0]-position[0],heading[2]-position[2]);
    return {p:position,yaw,frame,recovery:recoveryState.attached?recoveryState:null};
  }
  return {scene,platform:lift.platform,pose,update(camera,seconds,phase){
    const dark=phase==='night',dusk=phase==='sunset';
    const sky=dark?'#132d43':dusk?'#e6a782':'#cfe5ed';
    if(scene.userData.light!==phase){
      scene.userData.light=phase;scene.fog.color.set(sky);
      skyUniforms.top.value.set(dark?'#122739':dusk?'#5b7f9d':'#8bb4d8');
      skyUniforms.low.value.set(dark?'#25394b':dusk?'#edb086':'#d7edf0');
      skyUniforms.dusk.value=dusk?1:0;
      fill.intensity=dark?.92:dusk?1.66:2.05;
      sun.intensity=dark?.27:dusk?1.15:2.2;
      sun.color.set(dark?'#8da7dd':dusk?'#ffd09b':'#ffefd6');
    }
    skySphere.position.copy(camera.position);skyUniforms.skyTime.value=seconds;
    if(ship.root.visible)ship.update(camera.position.distanceTo(ship.root.position),seconds,phase);
  },dispose(){skySphere.geometry.dispose();skySphere.material.dispose();ship.dispose();}};
}
