const leg=7,openWater=3;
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
export function startTransfer({from,menu,sound,prepare,move,close},{names,other,rideLabel,paint,dispose,bus=false}){
 const middle=bus?'tunnel':'sea',time={value:0};
 const throttle=engine(sound);
 const quiet=()=>{if(document.hidden)throttle(null);};
 document.addEventListener('visibilitychange',quiet);
 let port=from,state='',age=0,ready=null,finished=false,paused=false;
 const status=document.createElement('strong'),actions=document.createElement('div');
 status.setAttribute('aria-live','polite');menu.replaceChildren(status,actions);
 document.body.classList.add('on-ferry');menu.showModal();
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;actions.append(b);
 }
 function enter(next){
  state=next;age=0;paused=false;menu.dataset.leg=next;actions.replaceChildren();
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
   if(next!==middle)button('一時停止',e=>{paused=!paused;e.currentTarget.textContent=paused?'つづける':'一時停止';});
   button('先へ',()=>{age=next===middle?openWater:leg;paused=false;});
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
  if(!paused){age+=dt;time.value+=dt;}
  if(state==='out'&&age>=leg)enter(middle);
  else if(state==='in'&&age>=leg)enter('arrived');
  else if(state===middle&&finished&&age>=openWater)enter('in');
  const mid=state===middle||state==='error',incoming=state==='in'||state==='arrived';
  const u=mid?1:state==='out'?age/leg:state==='in'?1-age/leg:0;
  throttle(paused||state==='error'?null:Math.min(1,u*2));
  paint({port,state,mid,incoming,u,time,age});
  if(state===middle&&ready&&age>.16){void cross();ready=null;}
  if(state===middle&&!finished&&age>=openWater&&actions.childElementCount){status.textContent=bus?'到着の準備中…':'入港の準備中…';actions.replaceChildren();}
 }
 return {draw};
}
