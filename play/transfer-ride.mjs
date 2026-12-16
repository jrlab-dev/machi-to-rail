const leg=7;
export function passagePose(from,bus,progress){
 const direction=from==='mountain'||from==='suspended'?1:-1;
 const length=bus?192:320;
 return {direction,z:direction*length*(progress-.5),heading:direction>0?0:Math.PI};
}
// One small still bridges a cut. Never keep two town scenes rendering at once.
function dissolve(canvas){
 if(!canvas?.width||document.hidden||!canvas.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const layer=document.createElement('canvas'),scale=Math.min(1,960/Math.max(canvas.width,canvas.height));
 layer.width=canvas.width*scale;layer.height=canvas.height*scale;
 const ctx=layer.getContext('2d');if(!ctx)return;
 try{ctx.drawImage(canvas,0,0,layer.width,layer.height);}catch{return;}
 layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:1001;pointer-events:none';
 document.body.append(layer);
 const clear=()=>{layer.remove();layer.width=layer.height=0;};
 const fade=layer.animate([{opacity:1},{opacity:0}],{duration:460,easing:'ease-in-out'});
 fade.onfinish=fade.oncancel=clear;
}

function engine(audio){
 if(!audio)return ()=>{};
 const {context:c,output}=audio,amp=c.createGain(),motor=c.createOscillator();
 amp.gain.value=0;motor.type='triangle';motor.frequency.value=49;
 motor.connect(amp);amp.connect(output);motor.start();
 return speed=>{
  const now=c.currentTime;
  amp.gain.setTargetAtTime(speed===null||speed<0?0:.025+.055*speed,now,.12);
  motor.frequency.setTargetAtTime(49+28*speed,now,.25);
  if(speed<0){motor.onended=()=>{motor.disconnect();amp.disconnect();};motor.stop(now+.45);}
 };
}
export function startTransfer({from,menu,sound,prepare,move,close,renderer},{names,other,rideLabel,paint,dispose,excursion,bus=false}){
 const duration=bus?9.6:9;
 const middle=bus?'tunnel':'sea',time={value:0};
 const throttle=engine(sound);
 const quiet=()=>{if(document.hidden)throttle(null);};
 document.addEventListener('visibilitychange',quiet);
 let port=from,origin=from,state='',age=0,ready=null,finished=false,paused=false,skip=false;
 const status=document.createElement('strong'),actions=document.createElement('div');
 status.setAttribute('aria-live','polite');menu.replaceChildren(status,actions);
 document.body.classList.add('on-ferry');menu.showModal();
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;actions.append(b);return b;
 }
 // Excursions borrow the modal and renderer only after the town switch has settled.
 let visit=null,offered=false;
 async function detour(){
  if(visit||!finished||state!==middle)return;
  const ticket=visit={};
  const panel=document.createElement('div'),label=document.createElement('strong');
  throttle(null);
  function resume(){
   if(visit!==ticket)return;
   dissolve(renderer.domElement);
   ticket.trip?.dispose();
   visit=null;menu.replaceChildren(status,actions);
  }
  function option(text,fn){
   const b=document.createElement('button');b.textContent=text;b.onclick=fn;panel.append(b);
   return b;
  }
  label.setAttribute('aria-live','polite');label.textContent=excursion.name+'へ向かっています…';
  menu.replaceChildren(label,panel);option('船に戻る',resume);
  try{
   const start=await excursion.load();
   if(visit!==ticket)return;
   dissolve(renderer.domElement);
   ticket.trip=start({panel,label,option,resume,sound});
  }catch{
   if(visit!==ticket)return;
   label.textContent=excursion.name+'を読み込めませんでした';
   panel.replaceChildren();option('船に戻る',resume);
  }
 }
 function enter(next){
  offered=false;
  if(next==='out')origin=port;
  if((next===middle&&state==='out')||next==='in'||(next==='out'&&state==='arrived'))dissolve(renderer.domElement);
  state=next;age=0;paused=false;skip=false;menu.dataset.leg=next;actions.replaceChildren();
  const there=other(port);
  if(next==='dock'||next==='arrived'){
   status.textContent=names[port]+(next==='dock'?(bus?'　バスのりば':'　船のりば'):'に着きました');
   const ride=()=>button(rideLabel(port),exit);
   if(next==='arrived')ride();
   button(names[there]+(bus?'へ出発':'へ出航'),depart);
   if(next==='dock')ride();
  }else if(next==='error'){
   status.textContent=names[there]+'を準備できませんでした';
   button('もう一度試す',()=>{preload();enter(middle);});
   button(names[port]+'に戻る',()=>enter('in'));
  }else{
   status.textContent=next==='out'?names[port]+(bus?'を出発　→　':'を出港　→　')+names[there]:next==='in'?names[port]+(bus?'に到着します':'に入港します'):names[there]+(bus?'へ　峠のトンネル':'へ航行中');
   button('一時停止',e=>{paused=!paused;e.currentTarget.textContent=paused?'つづける':'一時停止';});
   button('先へ',()=>{skip=next===middle;age=skip?duration:leg;paused=false;});
  }
 }
 function preload(){
  finished=false;
  ready=new Promise(resolve=>{
   const timeout=setTimeout(()=>resolve(false),18000);
   prepare(other(port)).then(()=>resolve(true),()=>resolve(false)).finally(()=>clearTimeout(timeout));
  });
 }
 function depart(){preload();enter('out');}
 async function cross(){
  const target=other(port);
  if(!await ready){enter('error');return;}
  try{
   await move(target);
   port=target;finished=true;
  }catch{enter('error');}
 }
 function cancel(e){e.preventDefault();if(state==='dock'||state==='arrived')exit();}
 function exit(){
  menu.removeEventListener('cancel',cancel);menu.close();delete menu.dataset.leg;
  document.body.classList.remove('on-ferry');document.removeEventListener('visibilitychange',quiet);throttle(-1);
  dispose();
  close();
 }
 menu.addEventListener('cancel',cancel);enter('dock');
 function draw(dt){
  if(visit){visit.trip?.draw(dt);return;}
  if(!paused){age+=dt;time.value+=dt;}
  if(state===middle&&skip&&finished&&!paused)age=duration;
  if(state===middle&&!finished&&age>duration/2)age=duration/2;
  if(state==='out'&&age>=leg)enter(middle);
  else if(state==='in'&&age>=leg)enter('arrived');
  else if(state===middle&&finished&&!paused&&age>=duration)enter('in');
  const mid=state===middle||state==='error',incoming=state==='in'||state==='arrived';
  const u=mid?1:state==='out'?age/leg:state==='in'?1-age/leg:0;
  const progress=state==='error'?.5:mid?Math.min(1,age/duration):0;
  const waiting=mid&&!finished&&progress>=.5;
  if(state===middle){
   if(excursion&&finished&&!offered&&progress>=.3&&!skip){
    offered=true;
    button(excursion.name+'に寄る',detour).style.cssText='background:#166354;border-color:#93ffdb;color:#fffad1;font-weight:bold';
   }
   const target=other(origin);
   const place=bus?(progress<.32?(origin==='mountain'?'杉林の峠道':'海沿いの道'):progress<.68?'峠のトンネル':target==='mountain'?'温泉街の杉林':'海を望む橋'):
    (progress<.35?'灯台の島へ':progress<.65?'灯台の横を通過':'海峡を抜けて');
   const label=waiting?names[target]+'の準備中…':place+'　→　'+names[target];
   if(status.textContent!==label)status.textContent=label;
  }
  throttle(paused||waiting||state==='error'?null:Math.min(1,u*2));
  paint({port,state,mid,incoming,u,time,age,progress,origin});
  if(state===middle&&ready&&age>.16){void cross();ready=null;}
 }
 return {draw};
}
