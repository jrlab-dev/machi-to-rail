import * as T from 'three';
import {createCityShip} from './island-city-ship.mjs?v=deck-gallery-1';
import {shipPose,shipToWorld} from './island-voyage.mjs?v=glass-lobby-2f-1';
import {cruiseKit,createCruiseBoat} from './lake-cruise-model.mjs?v=lake-lift-4';
import {makeLowerShore} from './lake-cruise-shore.mjs?v=lake-lift-4';
import {recovery,seaHarbour,openSeaExit,farApproach,oceanReturnStart,smooth,mix} from './lake-cruise-route.mjs?v=lake-lift-4';

function atShip(p,pose){
  const {x,y,z}=shipToWorld({x:p[0],y:p[1],z:p[2]},pose);
  return [x,y,z];
}
const shipSide=recovery.z;
const outerBerth=shipSide+23,innerBerth=shipSide-23;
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
  box(dock,x,117,277,63,3,37,hold);
  box(dock,x,118.8,277,64,.66,38,steel);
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
  bake(dock);
  const carriage=new T.Group();root.add(carriage);
  box(carriage,x,130.2,0,59.8,2.44,4.2,steel);
  for(const dx of [-14,14]){
    box(carriage,x+dx,129.7,0,2.4,1.6,11,beam);
    for(const dz of [-4.5,4.5])cylinder(carriage,x+dx,129,dz,.86,1.6,hold).rotation.z=Math.PI/2;
  }
  for(const dx of [-19,19]){
    box(carriage,x+dx,129.25,0,10.9,.75,3.1,beam);
    for(const z of [-4.5,4.5])cylinder(carriage,x+dx,128.6,z,.78,1.7,steel);
  }
  const tray=new T.Group();root.add(tray);
  box(tray,0,-.97,0,31,1.45,11.75,hold);
  box(tray,0,-.23,0,30.1,.11,11.37,floor);
  for(const z of [-5.55,5.55]){
    box(tray,0,.06,z,31.1,.53,.29,beam);
    for(let u=-14;u<=14;u+=3.5)box(tray,u,.78,z,.15,1.16,.15,steel);
    box(tray,0,1.35,z,31.1,.12,.12,steel);
  }
  for(const dx of [-14,14])for(const z of [-4.5,4.5]){
    box(tray,dx,.33,z,1.1,.86,1.6,beam);
    box(tray,dx,.77,z,.43,.28,.64,lamp);
  }
  for(const dx of [-6.5,6.5])for(const z of [-1.5,1.5]){
    box(tray,dx,-.06,z,1.3,.33,1.2,'#263d43').rotation.x=Math.sign(z)*.25;
  }
  bake(tray);
  const cables=[];
  for(const dx of [-14,14])for(const dz of [-4.5,4.5])cables.push([dx,dz,box(root,0,0,0,.15,1,.15,'#667f84')]);
  return (height,z,visible)=>{
    tray.visible=visible;tray.position.set(x,height,z);carriage.position.z=z;
    for(const [dx,dz,cable] of cables){
      cable.visible=visible;
      cable.position.set(x+dx,(129+height+.8)/2,z+dz);cable.scale.y=129-height-.8;
    }
  };
}
export function mountRecoveredCruise(shipRoot){
  const kit=cruiseKit(),root=new T.Group();
  root.name='遊覧船の格納デッキ';
  const berth=crane(kit,root);
  berth(recovery.floor,innerBerth,true);
  const boat=createCruiseBoat(kit);
  boat.position.set(recovery.x,recovery.floor,innerBerth);boat.rotation.y=Math.PI/2;
  root.add(boat);shipRoot.add(root);
  return {owner:shipRoot,dispose(){root.removeFromParent();kit.dispose();}};
}
export function makeCruiseSea(kit){
  const scene=new T.Scene(),coast=new T.Group(),ship=createCityShip();
  const fill=new T.HemisphereLight(0xd0e9fc,0x677d69,2.05);scene.add(fill);
  const sun=new T.DirectionalLight(0xffefd6,2.2);sun.position.set(-160,340,-290);scene.add(sun);
  scene.add(coast,ship.root);scene.fog=new T.Fog('#d8e7e9',2400,10000);
  const skyUniforms={top:{value:new T.Color('#8bb4d8')},low:{value:new T.Color('#d7edf0')},dusk:{value:0}};
  const skySphere=new T.Mesh(new T.SphereGeometry(14500,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:skyUniforms,
    vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`varying vec3 ray; uniform vec3 top; uniform vec3 low; uniform float dusk;
    void main(){vec3 d=normalize(ray);vec3 c=mix(low,top,smoothstep(-.08,.64,d.y));
      float sunward=pow(max(dot(d,normalize(vec3(-.6,.15,.72))),0.0),9.0);
      c+=vec3(.15,.045,.005)*sunward*dusk;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  skySphere.frustumCulled=false;skySphere.renderOrder=-1000;scene.add(skySphere);
  const {box}=kit,{floor,x}=recovery;
  const water=box(scene,0,-.65,0,33000,1.15,33000,'#398a9e');
  const waterTime={value:0};
  water.material.onBeforeCompile=shader=>{
    shader.uniforms.cruiseWaterTime=waterTime;
    shader.vertexShader='varying vec2 cruiseSea;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n cruiseSea=(modelMatrix*vec4(transformed,1.0)).xz;');
    shader.fragmentShader='uniform float cruiseWaterTime; varying vec2 cruiseSea;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      float wave=sin(cruiseSea.x*.14+cruiseSea.y*.07-cruiseWaterTime*1.8);
      float chop=sin(cruiseSea.y*.25-cruiseSea.x*.05+cruiseWaterTime*2.2);
      float detail=1.0-smoothstep(130.0,750.0,distance(cruiseSea,cameraPosition.xz));
      diffuseColor.rgb*=1.0+detail*(wave*.05+chop*.04);
      diffuseColor.rgb+=vec3(.035,.045,.047)*detail*smoothstep(1.45,1.9,wave+chop);`);
  };
  const ripples=new T.Group();scene.add(ripples);
  for(let i=0;i<36;i++){
    const x=Math.sin(i*11.3)*310+i*14-230,z=30+(i*19)%340;
    box(ripples,x,-.04,z,5+i%11,.028,.46,'#76aeb3').rotation.y=i*.31;
  }
  kit.bake(ripples);
  const lift=makeLowerShore(coast,kit),liftUpper=200;
  const rig=crane(kit,ship.root);
  coast.position.set(seaHarbour.x,0,seaHarbour.z);coast.rotation.y=seaHarbour.yaw;
  ripples.position.copy(coast.position);ripples.rotation.y=seaHarbour.yaw;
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
    let position,heading,y=0,berth=outerBerth,attached=false,cradle=false;
    const back=['raising','seaGateHome','harbourHome','oceanHome','depart'].includes(phase);
    if(['lowering','raising','seaGate','seaGateHome','harbour','harbourHome'].includes(phase)){
      position=port;heading=outward;
      if(phase==='lowering')y=liftUpper*(1-smooth(p));
      if(phase==='raising')y=liftUpper*smooth(p);
      if(phase==='harbour'||phase==='harbourHome')position=mix(port,[0,0,openSeaExit],phase==='harbour'?p:1-p);
      lift.setHeight(y,seconds);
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
      position=atShip(local,frame);
      heading=atShip([local[0]+100,0,local[2]-(local[2]-outerBerth)*.55],frame);
      if(phase==='depart'){
        heading=atShip([local[0]-100,0,local[2]+60],frame);
        bridgeStart=position;
      }else bridgeStart=null;
    }else{
      attached=true;cradle=true;
      if(phase==='hoist')y=floor*smooth(p);
      if(phase==='release')y=floor*(1-smooth(p));
      if(['stow','arrival','unstow'].includes(phase))y=floor;
      if(phase==='stow')berth=outerBerth+(innerBerth-outerBerth)*smooth(p);
      if(phase==='arrival')berth=innerBerth;
      if(phase==='unstow')berth=innerBerth+(outerBerth-innerBerth)*smooth(p);
      position=atShip([x,y,berth],frame);
      heading=atShip([x+100,y,berth],frame);
    }
    if(!attached)rig(-1,outerBerth,phase==='approach'||phase==='depart');
    else rig(y,berth,cradle);
    const yaw=Math.atan2(heading[0]-position[0],heading[2]-position[2]);
    return {p:position,yaw,frame};
  }
  return {scene,pose,update(camera,seconds,phase){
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
      water.material.color.set(dark?'#244b65':dusk?'#57959c':'#398a9e');
    }
    skySphere.position.copy(camera.position);
    waterTime.value=seconds;
    if(ship.root.visible)ship.update(camera.position.distanceTo(ship.root.position),seconds);
  },dispose(){skySphere.geometry.dispose();skySphere.material.dispose();ship.dispose();}};
}
