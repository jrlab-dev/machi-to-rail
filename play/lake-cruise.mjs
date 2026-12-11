import * as T from 'three';
import {cruiseKit,createCruiseBoat,createCruiseWake} from './lake-cruise-model.mjs?v=lake-lift-4';
import {createShore} from './lake-cruise-shore.mjs?v=lake-lift-4';
import {cruiseClock,label,lakeSail,canalSail,routePoint,lakePoint,townBerth,smooth} from './lake-cruise-route.mjs?v=lake-lift-4';

const localPhases=new Set(['boarding','crossing','town','canal','gate','lakeGateHome','canalHome','townHome','lakeHome','lakeArrival']);
const lakeReturn=lakeSail.slice().reverse(),canalReturn=canalSail.slice().reverse();
const exteriorDefault=new Set(['lowering','raising','hoist','release','stow','unstow','arrival']);
const motoring=new Set(['crossing','lakeHome','canal','canalHome','harbour','harbourHome','ocean','oceanHome','approach','depart']);
const townPath=[32,54,57,100,129].map(v=>lakePoint(townBerth[0],v,v<55?203.65:204.54));
const resultPoint=routePoint(townPath,1);
const townKey=new Map([['ArrowUp',1],['KeyW',1],['ArrowDown',-1],['KeyS',-1]]);
export function createLakeCruise({root,panel,canvas,reverse=false,seaTime=0,onExit,onEnter}){
  const kit=cruiseKit(),shore=createShore(kit),boat=createCruiseBoat(kit);
  const clock=cruiseClock(reverse),wake=createCruiseWake();
  root.add(shore.root,boat,wake.root);
  const camTarget=new T.Vector3(),desired=new T.Vector3(),boatFront=new T.Vector3();
  const status=panel.querySelector('output'),actions=panel.querySelector('.lake-cruise-actions');
  const curtain=panel.parentElement.querySelector('#lake-cruise-curtain');
  let sea=null,load=null,live=true,busy=false,paused=false,walk=false,walkTime=0,walkDirection=0;
  let viewOverride=null,cameraReset=true,seconds=seaTime,angle=null,message='';
  const showOutside=()=>viewOverride??exteriorDefault.has(clock.phase);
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
      button('ロープウェイへ戻る',()=>onExit(),true);
    }else{
      button(paused?'再開する':'一時停止',()=>{paused=!paused;ui();});
    }
    if(!walk&&!['lakeArrival'].includes(phase)){
      button(showOutside()?'客席から見る':'船の外から見る',()=>{viewOverride=!showOutside();cameraReset=true;ui();});
    }
    if(phase!=='lakeArrival')button('遊覧を終了',()=>onExit());
  }
  function changed(){cameraReset=viewOverride!==null||['seaGate','raising','hoist','uncouple','canalHome','depart'].includes(clock.phase);message='';viewOverride=null;ui();}
  function advance(){clock.next();changed();}
  async function prepare(){
    if(sea)return;
    load??=import('./lake-cruise-sea.mjs?v=lake-lift-4').then(m=>{
      if(live)sea=m.makeCruiseSea(kit);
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
  function lakePose(phase,p){
    if(phase==='crossing')return routePoint(lakeSail,smooth(p));
    if(phase==='canal')return routePoint(canalSail,smooth(p));
    if(phase==='canalHome')return routePoint(canalReturn,smooth(p));
    if(phase==='lakeHome')return routePoint(lakeReturn,smooth(p));
    if(phase==='town'||phase==='townHome')return routePoint(lakeSail,1);
    if(phase==='gate'||phase==='lakeGateHome')return routePoint(canalSail,1);
    return routePoint(lakeSail,0);
  }
  function tick(dt,camera,lighting){
    let phase=clock.phase;
    if(!paused&&!busy&&!walk){seconds+=dt;if(clock.update(dt))changed();}
    if(walk)walkTime=Math.max(0,Math.min(1,walkTime+dt*walkDirection*.045));
    phase=clock.phase;
    const p=clock.progress,local=localPhases.has(phase)||!sea;
    const pose=local?lakePose(phase,p):sea.pose(phase,p,seconds);
    if(local)shore.setGate(phase==='gate'?1-smooth(p):phase==='lakeGateHome'?smooth(p):1);
    const parent=local?root:sea.scene;
    if(boat.parent!==parent){parent.add(boat,wake.root);wake.clear();cameraReset=true;}
    boat.position.fromArray(pose.p);
    if(phase==='lowering'||phase==='raising'){
      const info=label[phase]+' · 海面から '+Math.round(boat.position.y)+' m';
      if(status.textContent!==info)status.textContent=info;
    }
    angle??=pose.yaw;
    const turn=pose.yaw-angle;
    angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(cameraReset?1:1-Math.exp(-dt*2));
    boat.rotation.y=angle;
    wake.update(boat.position,angle,seconds,motoring.has(phase));
    boatFront.set(Math.sin(angle),0,Math.cos(angle));
    if(walk){
      const shot=walkTime===1?resultPoint:routePoint(townPath,walkTime);
      desired.fromArray(shot.p);camTarget.copy(desired).add(new T.Vector3(Math.sin(shot.yaw)*22,0,Math.cos(shot.yaw)*22));
    }else if(showOutside()){
      const crane=phase==='hoist'||phase==='release'||phase==='stow'||phase==='unstow'||phase==='arrival';
      const lift=phase==='lowering'||phase==='raising';
      const portrait=camera.aspect<1;
      const nearGate=lift?1-smooth((boat.position.y-10)/30):0;
      const side=crane?(portrait?68:48):lift?(portrait?26:13)*(1-nearGate):20;
      desired.copy(boat.position).addScaledVector(boatFront,crane?-9:lift?(phase==='raising'?-1:1)*((portrait?56:33)*(1-nearGate)+9*nearGate):-29);
      desired.x-=boatFront.z*side;
      desired.z+=boatFront.x*side;
      desired.y+=crane?9+Math.max(0,85-boat.position.y)*.22:lift?24+nearGate*(portrait?16:4):11;
      camTarget.copy(boat.position).addScaledVector(boatFront,crane||lift?0:24);
      camTarget.y+=crane?Math.max(3,(100-boat.position.y)*.18):lift?1:4;
    }else if(phase==='town'||phase==='townHome'){
      const plaza=lakePoint(townBerth[0],76,208.25);
      desired.copy(boat.position).addScaledVector(boatFront,-7);
      desired.y+=8;
      camTarget.fromArray(plaza);
    }else{
      desired.copy(boat.position).addScaledVector(boatFront,5.45);desired.y+=3.1;
      camTarget.copy(desired).addScaledVector(boatFront,70);camTarget.y-=2;
      if(['hoist','release','stow','unstow','arrival'].includes(phase)){
        camTarget.x+=boatFront.z*65;camTarget.z-=boatFront.x*65;camTarget.y+=14;
      }
    }
    if(cameraReset){camera.position.copy(desired);cameraReset=false;}
    else camera.position.lerp(desired,1-Math.exp(-15*dt));
    camera.lookAt(camTarget);camera.fov=camera.aspect<1?77:62;camera.far=local?5200:15500;camera.updateProjectionMatrix();
    if(!local)sea.update(camera,seconds,lighting);
    canvas.dataset.lakeCruise=phase;
    const shade=phase==='gate'?smooth((p-.7)/.3):phase==='lowering'?1-smooth(p*12):
      phase==='raising'?smooth((p-.94)/.06):phase==='lakeGateHome'?1-smooth(p*3):0;
    curtain.style.opacity=String(shade);
    return local?null:sea.scene;
  }
  function dispose(){
    live=false;panel.hidden=true;delete canvas.dataset.lakeCruise;curtain.style.opacity='0';
    window.removeEventListener('keydown',press);window.removeEventListener('keyup',release);window.removeEventListener('blur',clearWalk);
    boat.removeFromParent();shore.root.removeFromParent();wake.dispose();sea?.dispose();kit.dispose();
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
