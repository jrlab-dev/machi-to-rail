import * as T from 'three';
import {createCityShip} from './island-city-ship.mjs?v=deck-gallery-1';
import {shipPose,shipToWorld} from './island-voyage.mjs?v=glass-lobby-2f-1';
import {makeLowerShore} from './lake-cruise-shore.mjs';
import {recovery,smooth,mix} from './lake-cruise-route.mjs';

function atShip(p,pose){
  const {x,y,z}=shipToWorld({x:p[0],y:p[1],z:p[2]},pose);
  return [x,y,z];
}
const shipSide=recovery.z;
const openSea=1900,outerBerth=shipSide+23,innerBerth=shipSide-23;
const outward=[0,0,125];
const port=[0,0,0];
function crane(kit,root){
  const {box,sign}=kit,{x,floor}=recovery;
  const hold='#264857',beam='#d29a4d',edge='#c6dbc9';
  box(root,x,88,279,65,5,47,hold);
  box(root,x,91.2,260,15,1,22,edge);
  box(root,x,117,277,63,3,37,hold);
  box(root,x-30,101,277,3,32,39,hold);
  box(root,x+30,101,277,3,32,39,hold);
  box(root,x,101,261,60,28,2,hold);
  sign(root,'遊覧船 格納デッキ',x,120,296,31,5);
  for(const dx of [-28,28]){
    box(root,x+dx,109,266,4,43,4,beam);
    box(root,x+dx,130,298,4,4,71,beam);
  }
  const carriage=new T.Group();root.add(carriage);
  box(carriage,x,129,0,60,3,4,beam);
  const tray=new T.Group();root.add(tray);
  box(tray,0,-.85,0,31,1.6,12,'#b4b59d');
  for(const z of [-5.5,5.5])box(tray,0,1.5,z,32,.34,.34,beam);
  const cables=[];
  for(const dx of [-14,14])for(const dz of [-5,5])cables.push([dx,dz,box(root,0,0,0,.19,1,.19,'#5a6965')]);
  return (height,z,visible)=>{
    tray.visible=visible;tray.position.set(x,height,z);carriage.position.z=z;
    for(const [dx,dz,cable] of cables){
      cable.visible=visible;
      cable.position.set(x+dx,(130+height)/2,z+dz);cable.scale.y=130-height;
    }
  };
}
export function makeCruiseSea(kit){
  const scene=new T.Scene(),coast=new T.Group(),ship=createCityShip();
  scene.add(new T.HemisphereLight(0xd0e9fc,0x677d69,2.1));
  const sun=new T.DirectionalLight(0xffefd6,2.2);sun.position.set(-160,340,-290);scene.add(sun);
  scene.add(coast,ship.root);scene.fog=new T.Fog('#d8e7e9',2400,10000);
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
  const lift=makeLowerShore(coast,kit),liftUpper=200;
  const rig=crane(kit,ship.root);
  const recall=Object.freeze({x:-2650,y:0,z:-2850,yaw:.63});
  coast.position.set(recall.x,0,recall.z);coast.rotation.y=recall.yaw;
  ripples.position.copy(coast.position);ripples.rotation.y=recall.yaw;
  const localCoast=p=>atShip(p,recall);
  const farApproach=[x-370,0,outerBerth+640],nearApproach=[x-135,0,outerBerth+65];
  const oceanEnd=[x-680,0,openSea];
  const oceanStart=localCoast([0,0,290]);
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
      if(phase==='harbour'||phase==='harbourHome')position=mix(port,[0,0,290],phase==='harbour'?p:1-p);
      lift.platform.position.y=y;
      lift.gate.position.y=5+11*(['harbour','harbourHome'].includes(phase)?1:phase==='seaGate'?smooth(p):phase==='seaGateHome'?1-smooth(p):0);
      position=localCoast([position[0],y,position[2]]);
      heading=localCoast([0,y,290]);
      if(back)heading=localCoast([0,y,-290]);
    }else if(phase==='ocean'||phase==='oceanHome'){
      const end=atShip(phase==='ocean'?farApproach:oceanEnd,shipPose(originTime+(phase==='ocean'?45:0)));
      if(phase==='oceanHome'&&!bridgeStart)bridgeStart=end;
      position=phase==='ocean'?mix(oceanStart,end,p):mix(bridgeStart,oceanStart,p);
      heading=phase==='ocean'?end:oceanStart;
    }else if(phase==='approach'||phase==='depart'){
      const t=phase==='approach'?p:1-p;
      const lead=phase==='approach'?farApproach:oceanEnd;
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
      scene.userData.light=phase;scene.background=new T.Color(sky);scene.fog.color.set(sky);
      sun.intensity=dark?.27:dusk?1.15:2.2;
      sun.color.set(dark?'#8da7dd':dusk?'#ffd09b':'#ffefd6');
      water.material.color.set(dark?'#244b65':dusk?'#57959c':'#398a9e');
    }
    waterTime.value=seconds;
    if(ship.root.visible)ship.update(camera.position.distanceTo(ship.root.position),seconds);
  },dispose(){ship.dispose();}};
}
