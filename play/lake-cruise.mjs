import {installHelm} from './driver-controls.mjs?v=return-1';
import {createHelm} from './lake-cruise-helm.mjs?v=pilot-1';
import {cruiseWater} from './lake-cruise-water.mjs?v=recovery-3';
import * as T from 'three';
import {LAKEWAY_YAWS} from './lakeway-data.mjs';
import {QUAY} from './lakeway-terrain.mjs';
import {cruiseKit,createCruiseBoat,createCruiseWake} from './lake-cruise-model.mjs?v=cruise-water-4';
import {createShore} from './lake-cruise-shore.mjs?v=cruise-water-4';
import {cruisePace} from './lake-cruise-navigation.mjs?v=helm-5';
import {cruiseClock,label,lakeSail,canalSail,routePoint,lakePoint,townBerth,smooth} from './lake-cruise-route.mjs?v=cruise-water-4';

const localPhases=new Set(['boarding','crossing','town','canal','gate','lakeGateHome','canalHome','townHome','lakeHome','lakeArrival']);
const lakeReturn=lakeSail.slice().reverse(),canalReturn=canalSail.slice().reverse();
const exteriorDefault=new Set(['lowering','raising','cradle','uncouple','hoist','release','stow','unstow','arrival']);
const motoring=new Set(['crossing','lakeHome','canal','canalHome','harbour','harbourHome','ocean','oceanHome','approach','depart']);
const townPath=[32,54,57,100,129].map(v=>lakePoint(townBerth[0],v,v<55?203.65:204.54));
const resultPoint=routePoint(townPath,1);
const townKey=new Map([['ArrowUp',1],['KeyW',1],['ArrowDown',-1],['KeyS',-1]]);
// Follow the existing pier from the mooring back to the ropeway, with +Z toward the station.
function lakePier(kit,parent){
  const {box,bake,sign}=kit,gate=new T.Group();
  gate.position.fromArray(lakeSail[0]);gate.rotation.y=LAKEWAY_YAWS[1]-Math.PI/2;
  parent.add(gate);
  const deck=QUAY.level+.45-lakeSail[0][1];
  const ramp=new T.Group();gate.add(ramp);
  const length=6.5;
  box(ramp,0,deck-.31,10-length/2,2.3,.2,length,'#b48e61').rotation.x=-.064;
  for(const side of [-1,1]){
    for(let i=0;i<=4;i++)box(ramp,side*1.08,deck+.03+i*.1,3.6+1.6*i,.08,.94,.08,'#eeead2');
    box(ramp,side*1.08,deck+.72,6.8,.1,.1,length,'#f6c55b').rotation.x=-.064;
    for(const z of [17,22]){
      box(gate,side*3.7,deck+2.35,z,.24,4.7,.24,'#21525a');
      box(gate,side*3.7,deck+.33,z,.56,.66,.56,'#aaa796');
    }
    for(let i=0;i<3;i++)box(gate,side*.48,deck-.066,29+i*13,.15,.02,1.37,'#f4d581').rotation.y=-side*.83;
  }
  box(gate,0,deck+4.67,19.5,8.6,.32,6.3,'#257078');
  box(gate,0,deck+4.39,19.5,7.9,.22,6.1,'#f6d192');
  sign(gate,'湖駅 ロープウェイ',0,deck+3.98,16.23,7.1,1.55,Math.PI);
  sign(gate,'遊覧船 のりば',0,deck+3.98,22.77,7.1,1.55);
  bake(ramp);bake(gate);
  return {ramp,look(eye,target,p){
    const f=smooth(p),disembark=smooth(p*4);
    eye.set(-2.5*(1-disembark),deck+1.65+5*(1-disembark),-7+f*90).applyQuaternion(gate.quaternion).add(gate.position);
    target.set(0,deck+2+f*3,12+f*102).applyQuaternion(gate.quaternion).add(gate.position);
  }};
}
export function createLakeCruise({root,panel,canvas,reverse=false,seaTime=0,onExit,onEnter}){
  const kit=cruiseKit(),shore=createShore(kit),boat=createCruiseBoat(kit);
  const clock=cruiseClock(reverse),wake=createCruiseWake();
  root.add(shore.root,boat,wake.root);
  const pier=lakePier(kit,shore.root);
  let disembark=null;
  const water=cruiseWater(root),lastPosition=new T.Vector3();
  let lastSeconds=seaTime,power=0;
  const helm=createHelm(boat,kit);
  const reverseLegs=new Set(['lakeHome','canalHome','harbourHome','oceanHome','depart','raising','seaGateHome','lakeGateHome']);
  const manual=installHelm(panel,canvas);
  let preference='helm',slow=false,pace=1,kmh=0;
  const touring=()=>motoring.has(clock.phase)||['boarding','gate','seaGate','lakeGateHome','seaGateHome'].includes(clock.phase);
  const view=()=>viewOverride??(exteriorDefault.has(clock.phase)?'outside':touring()?preference:'cabin');
  const onBridge=()=>!walk&&view()==='helm';
  const originalNear={camera:null,value:0};
  boat.rotation.order='YXZ';
  const camTarget=new T.Vector3(),desired=new T.Vector3(),boatFront=new T.Vector3();
  const status=panel.querySelector('output'),actions=panel.querySelector('.lake-cruise-actions');
  const curtain=panel.parentElement.querySelector('#lake-cruise-curtain');
  let sea=null,load=null,live=true,busy=false,paused=false,walk=false,walkTime=0,walkDirection=0;
  let viewOverride=null,cameraReset=true,seconds=seaTime,angle=null,message='';
  const showOutside=()=>view()==='outside';
  function button(text,action,primary=false){
    const b=document.createElement('button');
    b.type='button';b.textContent=text;b.classList.toggle('primary',primary);
    b.onclick=action;actions.append(b);return b;
  }
  function townWalk(){
    walk=true;walkTime=0;walkDirection=0;cameraReset=true;ui();
  }
  function stepWalk(n){walkDirection=n;}
  function hold(text,n){
    const b=button(text,()=>{walkTime=Math.max(0,Math.min(1,walkTime+n*.08));});
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);stepWalk(n);};
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>stepWalk(0);
  }
  function press(e){
    if(walk&&townKey.has(e.code)){e.preventDefault();stepWalk(townKey.get(e.code));}
  }
  function release(e){if(townKey.has(e.code))stepWalk(0);}
  window.addEventListener('keydown',press);window.addEventListener('keyup',release);
  const clearWalk=()=>stepWalk(0);
  window.addEventListener('blur',clearWalk);
  function ui(){
    const phase=clock.phase;
    panel.hidden=false;
    panel.classList.toggle('bridge',onBridge());
    status.textContent=message||(walk?label.walk:label[phase]);
    actions.replaceChildren();
    if(busy)return;
    if(walk){
      hold('進む',1);hold('戻る',-1);
      button('船着き場へ',()=>{walk=false;walkDirection=0;cameraReset=true;ui();},true);
    }else if(phase==='town'||phase==='townHome'){
      button('町で降りる',townWalk);
      button(phase==='town'?'海上都市船へ進む':'湖駅へ',phase==='town'?continueToSea:()=>advance(),true);
      if(phase==='town')button('湖駅へ戻る',()=>{clock.returnToLake();changed();});
    }else if(phase==='arrival'){
      button('海上都市に入る',enter,true);
      button('遊覧船で山へ戻る',()=>{clock.home();changed();});
    }else if(phase==='lakeArrival'){
      if(disembark===null)button('ロープウェイへ戻る',()=>{
        disembark=0;message='桟橋を渡って、湖駅へ';ui();
      },true);
      else button('先へ',()=>onExit(),true);
    }else{
      button(paused?'再開する':'一時停止',()=>{paused=!paused;ui();});
    }
    if(!walk&&!['lakeArrival'].includes(phase)){
      if(motoring.has(phase)&&!onBridge()){
        button(slow?'巡航に戻す':'徐行する',()=>{slow=!slow;ui();},true);
      }
      const menu=document.createElement('select');
      menu.setAttribute('aria-label','遊覧船の視点');
      for(const [key,title] of [['helm','操船席'],['saloon','客室'],['window','窓ぎわ'],['cabin','船首'],['outside','船の外']]){
        const option=document.createElement('option');
        option.value=key;option.textContent=title;menu.append(option);
      }
      menu.value=view();
      menu.onchange=()=>{
        viewOverride=menu.value;
        if(touring())preference=menu.value;
        cameraReset=true;ui();
      };
      actions.append(menu);
    }
    if(phase!=='lakeArrival')button('遊覧を終了',()=>onExit());
  }
  function changed(){manual.reset();cameraReset=viewOverride!==null||['seaGate','raising','cradle','canalHome','depart'].includes(clock.phase);message='';viewOverride=null;ui();}
  function advance(){clock.next();changed();}
  async function prepare(){
    if(sea)return;
    load??=import('./lake-cruise-sea.mjs?v=night-lod-2').then(m=>{
      if(live){sea=m.makeCruiseSea(kit);water.attach(sea.scene,sea.platform);}
    }).catch(error=>{load=null;throw error;});
    await load;
  }
  async function continueToSea(){
    const owner=clock.phase;
    busy=true;message='海への出航準備中';ui();
    try{await prepare();if(live&&clock.phase===owner)advance();}
    catch(error){console.error(error);message='海の準備ができませんでした。もう一度お試しください。';}
    finally{busy=false;if(live)ui();}
  }
  async function enter(){
    busy=true;message='海上都市の甲板へ移動しています';ui();
    try{await onEnter(seconds);}
    catch(error){console.error(error);message='甲板に移動できませんでした。もう一度お試しください。';}
    finally{busy=false;if(live)ui();}
  }
  function bridgeRoute(phase,p){
    const target={crossing:'湖の町',lakeHome:'湖駅',canal:'水上エレベーター',canalHome:'湖の町',
      harbour:'港の出口',harbourHome:'海側水門',ocean:'接近航路',oceanHome:'港の入口',approach:'海上都市船',depart:'沖の航路'}[phase];
    if(!target)return label[phase];
    const rate=onBridge()?manual.rate:slow?.42:1;
    if(!rate)return '停船中';
    const remaining=Math.ceil(clock.duration*(1-p)/rate);
    return target+'まで約'+remaining+'秒';
  }
  function lakePose(phase,p){
    if(phase==='crossing')return routePoint(lakeSail,smooth(p));
    if(phase==='canal')return routePoint(canalSail,smooth(p));
    if(phase==='canalHome')return routePoint(canalReturn,smooth(p));
    if(phase==='lakeArrival')return routePoint(lakeReturn,1);
    if(phase==='lakeHome')return routePoint(lakeReturn,smooth(p));
    if(phase==='town'||phase==='townHome')return routePoint(lakeSail,1);
    if(phase==='gate'||phase==='lakeGateHome')return routePoint(canalSail,1);
    return routePoint(lakeSail,0);
  }
  function tick(dt,camera,lighting,renderer){
    let phase=clock.phase;
    if(!originalNear.camera){originalNear.camera=camera;originalNear.value=camera.near;}
    if(!paused&&!busy&&!walk){
      pace=motoring.has(phase)?(onBridge()?manual.speed(pace,dt):cruisePace(pace,slow,dt)):1;
      const step=dt*pace;
      seconds+=step;if(clock.update(step))changed();
    }
    if(walk)walkTime=Math.max(0,Math.min(1,walkTime+dt*walkDirection*.045));
    phase=clock.phase;
    pier.ramp.visible=phase==='lakeArrival'||phase==='boarding';
    if(disembark!==null){
      disembark=Math.min(1,disembark+dt/8);
      if(disembark===1)queueMicrotask(()=>{if(live)onExit();});
    }
    const p=clock.progress,local=localPhases.has(phase)||!sea;
    const pose=local?lakePose(phase,p):sea.pose(phase,p,seconds);
    const rudder=manual.fit(phase,p,pace?dt:0,onBridge()&&motoring.has(phase)&&!busy,paused||busy);
    if(local)shore.setGate(phase==='gate'?1-smooth(p):phase==='lakeGateHome'?smooth(p):1);
    const parent=local?root:sea.scene;
    const switched=boat.parent!==parent;
    if(switched){parent.add(boat,wake.root);wake.clear();cameraReset=true;}
    boat.position.fromArray(pose.p);
    boat.position.x-=Math.cos(pose.yaw)*rudder.shift;boat.position.z+=Math.sin(pose.yaw)*rudder.shift;
    if(phase==='lowering'||phase==='raising'){
      const info=label[phase]+' · 海面から '+Math.round(boat.position.y)+' m';
      if(status.textContent!==info)status.textContent=info;
    }
    angle??=pose.yaw;
    const turn=pose.yaw+rudder.yaw-angle;
    const correction=Math.atan2(Math.sin(turn),Math.cos(turn));
    angle+=correction*(switched?1:1-Math.exp(-Math.max(0,seconds-lastSeconds)*2));
    boat.rotation.y=angle;
    const elapsed=seconds-lastSeconds;
    const underway=motoring.has(phase);
    const speed=elapsed>0&&underway&&!switched?Math.hypot(boat.position.x-lastPosition.x,boat.position.z-lastPosition.z)/dt:0;
    if(!pace)kmh=0;else if(elapsed>0)kmh=underway?speed*3.6:0;
    if(elapsed>0)power+=(smooth(speed/14)-power)*(1-Math.exp(-elapsed*3.4));
    lastSeconds=seconds;lastPosition.copy(boat.position);
    const lifting=phase==='raising'||phase==='lowering';
    const wet=local||lifting||phase==='seaGate'||phase==='seaGateHome'||underway?1:0;
    if(pose.recovery?.info&&status.textContent!==pose.recovery.info)status.textContent=pose.recovery.info;
    const amplitude=(pose.recovery?.float??wet)*(lifting?.36:local?.56:1);
    const t=seconds;
    boat.position.y+=amplitude*(.069*Math.sin(t*1.62)+.041*Math.sin(t*2.32+.5));
    boat.rotation.z=amplitude*(.019*Math.sin(t*1.87)+.008*Math.sin(t*3.1));
    boat.rotation.x=amplitude*.009*Math.sin(t*1.58+.8)-.012*power;
    wake.update(lastPosition,angle,seconds,underway,power,lighting);
    boatFront.set(Math.sin(angle),0,Math.cos(angle));
    if(underway&&!onBridge()){
      const info=paused?'一時停止中':bridgeRoute(phase,p);
      if(status.textContent!==info)status.textContent=info;
    }
    const passenger=!walk&&(view()==='saloon'||view()==='window');
    const fromSeats=passenger&&view()==='saloon';
    helm.frameGroup.visible=helm.base.visible=onBridge()||fromSeats;
    if(helm.base.visible){
      const portrait=camera.aspect<1;
      const route=bridgeRoute(phase,p);
      if(underway&&!fromSeats){
        const info=paused?'一時停止中':portrait?label[phase]:route;
        if(status.textContent!==info)status.textContent=info;
      }
      helm.update(seconds,lastPosition,angle,kmh,pose.frame,reverseLegs.has(phase),onBridge()?manual.slow:slow,phase,
        underway?Math.max(-2.6,Math.min(2.6,correction*7-rudder.steering*1.55)):0,elapsed,fromSeats?1:camera.aspect,lighting==='night',route,underway?p:null,paused||!pace);
    }
    if(onBridge()){
      const portrait=camera.aspect<1;
      const distance=portrait?Math.max(1.52,.855/camera.aspect):Math.max(1.36,1.54/camera.aspect);
      desired.set(0,portrait?3.21:3.1,4.18-distance).applyQuaternion(boat.quaternion).add(boat.position);
      camTarget.copy(desired).addScaledVector(boatFront,30);
      camTarget.y-=portrait?3.4:7.5;
    }else if(passenger){
      const byWindow=view()==='window';
      desired.set(byWindow?-1.79:0,byWindow?2.997:2.92,byWindow?-4.74:-6.49);
      camTarget.set(byWindow?-5.62:0,byWindow?2.64:2.37,byWindow?-4.26:4.4);
      for(const v of [desired,camTarget])v.applyQuaternion(boat.quaternion).add(boat.position);
    }else if(walk){
      const shot=walkTime===1?resultPoint:routePoint(townPath,walkTime);
      desired.fromArray(shot.p);camTarget.copy(desired).add(new T.Vector3(Math.sin(shot.yaw)*22,0,Math.cos(shot.yaw)*22));
    }else if(showOutside()&&pose.recovery){
      const {lift,slide,lock}=pose.recovery;
      const wide=smooth((lift-.04)/.49)*(1-smooth((lift-.58)/.42));
      const zoom=Math.max(1,1.39/(camera.aspect*Math.tan((camera.aspect<1?77:62)*Math.PI/360)));
      const side=(19+4*lock+17*wide+6*lift-8*slide)*zoom;
      const along=12-6*lock-25*smooth(lift)+28*slide;
      desired.copy(lastPosition).addScaledVector(boatFront,along);
      desired.x-=boatFront.z*side;desired.z+=boatFront.x*side;
      desired.y+=5-2*lock+6*smooth(lift/.12)+9*wide-2*slide;
      camTarget.copy(lastPosition);camTarget.y+=1.85+2.5*lift+1.7*wide-2*slide;
    }else if(showOutside()){
      const lift=phase==='lowering'||phase==='raising';
      const portrait=camera.aspect<1;
      const nearGate=lift?1-smooth((boat.position.y-10)/30):0;
      // The outermost aft corner fits within the horizontal field at phone width.
      const distance=Math.max(1,.49/camera.aspect);
      const side=lift?(portrait?26:13)*(1-nearGate):(portrait?16:14)*distance;
      const along=lift?(phase==='raising'?-1:1)*((portrait?56:33)*(1-nearGate)+9*nearGate):-(portrait?31:18)*distance;
      desired.copy(lastPosition).addScaledVector(boatFront,along);
      desired.x-=boatFront.z*side;
      desired.z+=boatFront.x*side;
      desired.y+=lift?24+nearGate*(portrait?16:4):portrait?11:9.2;
      camTarget.copy(lastPosition).addScaledVector(boatFront,lift?0:portrait?1.2:4.5);
      camTarget.y+=lift?1:portrait?2.35:1.42;
    }else if(phase==='town'||phase==='townHome'){
      const plaza=lakePoint(townBerth[0],76,208.25);
      desired.copy(lastPosition).addScaledVector(boatFront,-7);
      desired.y+=8;
      camTarget.fromArray(plaza);
    }else{
      desired.copy(lastPosition).addScaledVector(boatFront,5.45);desired.y+=3.1;
      camTarget.copy(desired).addScaledVector(boatFront,70);camTarget.y-=2;
      if(pose.recovery){
        camTarget.x+=boatFront.z*65;camTarget.z-=boatFront.x*65;camTarget.y+=14;
      }
    }
    if(phase==='lakeArrival')pier.look(desired,camTarget,disembark??0);
    // Keep the passenger viewpoint ahead of the windscreen even at high speed.
    if(onBridge()||passenger||pose.recovery||cameraReset||(!walk&&!showOutside()&&phase!=='town'&&phase!=='townHome')){
      camera.position.copy(desired);cameraReset=false;
    }
    else camera.position.lerp(desired,1-Math.exp(-15*dt));
    camera.near=(onBridge()||passenger)?.055:originalNear.value;
    camera.lookAt(camTarget);camera.fov=passenger?(camera.aspect<1?85:71):onBridge()?(camera.aspect<1?87:67):camera.aspect<1?77:62;camera.far=local?5200:15500;camera.updateProjectionMatrix();
    if(!local)sea.update(camera,seconds,lighting);
    water.update(seconds,lighting,lastPosition,angle,power,pose.recovery?1-smooth(pose.p[1]/2):wet,local?null:sea.scene,camera,renderer,phase,p,pose.recovery);
    canvas.dataset.lakeCruise=phase;
    const shade=disembark!==null?smooth((disembark-.91)/.09):phase==='gate'?smooth((p-.7)/.3):phase==='lowering'?1-smooth(p*12):
      phase==='raising'?smooth((p-.94)/.06):phase==='lakeGateHome'?1-smooth(p*3):0;
    curtain.style.opacity=String(shade);
    return local?null:sea.scene;
  }
  function dispose(){manual.dispose();
    live=false;panel.hidden=true;delete canvas.dataset.lakeCruise;curtain.style.opacity='0';
    window.removeEventListener('keydown',press);window.removeEventListener('keyup',release);window.removeEventListener('blur',clearWalk);
    panel.classList.remove('bridge');
    if(originalNear.camera){originalNear.camera.near=originalNear.value;originalNear.camera.updateProjectionMatrix();}
    helm.dispose();
    boat.removeFromParent();shore.root.removeFromParent();wake.dispose();water.dispose();sea?.dispose();kit.dispose();
  }
  if(reverse){
    busy=true;message='帰りの遊覧船を準備しています';
    prepare().then(()=>{busy=false;message='';if(live)ui();}).catch(error=>{
      console.error(error);if(live)onExit('遊覧船を読み込めませんでした。');
    });
  }
  ui();
  return {tick,dispose};
}
