// Steering assists for the ordinary game. Physics is expressed in route metres and seconds.
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const fade=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)};
const approach=(x,y,rate,dt)=>x+clamp(y-x,-rate*dt,rate*dt);
// Approach an offset with continuous velocity, even when the user reverses direction.
export function settle(s,key,target,dt,k=1.85){
 const v=key+'Velocity',d=s[key]-target,j=(s[v]||0)+k*d,e=Math.exp(-k*dt);
 s[key]=target+(d+j*dt)*e;s[v]=((s[v]||0)-k*j*dt)*e;
 if(Math.abs(s[key]-target)+Math.abs(s[v])<.003)s[key]=target,s[v]=0;
}
export function bindCab(lever,reset){
 let timer,held=null;
 function release(){
   held=null;clearTimeout(timer);
   timer=setTimeout(()=>{if(held===null){reset();brake.value=String(Math.max(0,-Number(lever.value)))}},100);
 }
 function hold(e){held=e.pointerId;clearTimeout(timer)}
 lever.addEventListener('pointerdown',hold);
 // The brake on a two-handle desk uses the same traction interlock and release timer.
 const brake=document.createElement('input');
 brake.type='range';brake.min='0';brake.max='4';brake.value='0';
 brake.className='cab-brake';brake.setAttribute('aria-label','ブレーキ。下に引いて制動');
 lever.parentElement.append(brake);
 brake.addEventListener('pointerdown',e=>{brake.max=String(-Number(lever.min));hold(e)});
 brake.oninput=()=>{lever.value=String(-Number(brake.value));lever.dispatchEvent(new Event('input'))};
 brake.onblur=release;
 lever.addEventListener('input',()=>{brake.value=String(Math.max(0,-Number(lever.value)))});

 for(const e of ['pointerup','pointercancel'])window.addEventListener(e,e=>{if(held===e.pointerId)release()},true);
 for(const e of ['blur','keyup'])lever.addEventListener(e,release);
 window.addEventListener('keyup',e=>{if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code))release()});
 window.addEventListener('blur',release);document.addEventListener('visibilitychange',release);
 lever.addEventListener('input',()=>{if(held===null)release()});
}
export function bindWheel(controls,canvas,drive,front){
 let id=null,start=0,timer;
 function turn(x){clearTimeout(timer);if(drive.driver)drive.driver.lane=.75*clamp(x,-1,1)}
 function release(){id=null;turn(0)}
 for(const b of controls.querySelectorAll('[data-steer]')){
  const dir=Math.sign(+b.dataset.steer);
  let pressed=0;
  momentary(b,on=>{
    if(on){pressed=performance.now();turn(dir)}
    else timer=setTimeout(release,Math.max(0,220-performance.now()+pressed));
  });
  b.onclick=e=>{if(!e.detail){turn(dir);timer=setTimeout(release,300)}};
 }
 function handle(e){
  if(e.type==='pointerdown'){
   if(!drive.driver||!front()||id!==null||e.button)return;
   const r=canvas.getBoundingClientRect();
   if(Math.abs(e.clientX-r.left-r.width/2)>Math.min(95,r.width*.22)||e.clientY<r.top+r.height*.68)return;
   clearTimeout(timer);start=e.clientX;id=e.pointerId;canvas.setPointerCapture(id);
  }
  if(id!==e.pointerId)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(e.type==='pointermove')turn((e.clientX-start)/55);
  else if(e.type!=='pointerdown')release();
 }
 for(const e of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,handle,true);
 window.addEventListener('blur',release);document.addEventListener('visibilitychange',release);
}
export function pedalHold(button,step){
 let timer,pointer=null;
 const stop=()=>{clearTimeout(timer);pointer=null};
 const repeat=()=>{
   if(pointer===null||!button.isConnected||!button.getClientRects().length)return stop();
   step();timer=setTimeout(repeat,190);
 };
 button.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||pointer!==null)return;
   pointer=e.pointerId;button.setPointerCapture(pointer);
   step();timer=setTimeout(repeat,350);
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>{if(e.pointerId===pointer)stop()});
 button.onclick=e=>{if(!e.detail)step()};
 window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
}
export function doorStep(open,goal,left,dt){
 return Math.min(approach(open,goal&&left>1.45?1:0,2.4,dt),fade((left-.55)/.9));
}
export function flightState(){
 return {safe:0,x:0,y:0,roll:0,rise:0,side:0,forward:0,clock:0,rate:1,thrust:1,pull:false,lift:0,height:0,vertical:0,hover:false};
}
export function flightStep(s,kind,t,dt,back,ship,end){
 const plane=kind==='plane',runway=back?11:9;
 // Finish all offsets before the moving ship approach or final descent.
 const remaining=end-t,limit=back?(plane?26:23):ship?(plane?65:58):end-12;
 const weight=fade((limit-t)/5);
 const control=weight>0&&remaining>12;
 const power=plane&&control?1+(s.thrust-1)*weight:1;
 s.rate=approach(s.rate,!plane&&s.hover&&control?0:power,plane?.72:1.8,dt);
 s.clock+=dt;
 const next=Math.min(end,t+dt*s.rate);
 if(plane){
   // A pull requests rotation. Lift is inhibited until the high speed part of the roll.
   const u=next-runway;
   s.lift=s.pull?fade((u+1.65)/2.8)*fade((6-u)/4.85):0;
 }
 const safe=(plane?fade((next-(back?13:11))/4):fade((next-2)/2))*fade((limit-next)/5);
 const x=s.x,y=s.y;
 // Route-relative motion leaves the timetable, approach and landing points intact.
 settle(s,'side',x*(plane?46:22),dt,x?2.2:1.85);
 settle(s,'forward',plane?0:-y*25,dt,y?2.2:1.85);
 settle(s,'rise',plane?y*(y>0?32:16):0,dt,y?2:1.85);
 settle(s,'roll',x*(plane?.3:.18),dt,4);
 if(!plane){
   if(!control)s.hover=false;
   settle(s,'height',s.vertical*(s.vertical>0?38:10),dt,s.vertical?1.35:2.4);
   if(s.vertical&&Math.abs(s.height-s.vertical*(s.vertical>0?38:10))<.5){
     s.height=s.vertical*(s.vertical>0?38:10);s.heightVelocity=0;
   }
 }
 s.safe=safe;
 return next;
}
export function flightOffset(s,pose){
 if(s.lift){pose.y+=s.lift*9;pose.pitch=(pose.pitch||0)+s.lift*.095}
 const a=pose.yaw||0,f=s.safe;
 const right=s.side*f,ahead=s.forward*f;
 pose.x=(pose.x||0)+right*Math.sin(a)+ahead*Math.cos(a);
 pose.z=(pose.z||0)+right*Math.cos(a)-ahead*Math.sin(a);
 pose.y+=(s.rise+s.height)*f;
 pose.bank=(pose.bank||0)*(Math.min(1,s.rate))+s.roll*f;
 pose.pitch=(pose.pitch||0)+clamp(s.riseVelocity/125,-.11,.11)*f;
 pose.yaw=a-clamp(s.sideVelocity/190,-.14,.14)*f;
 return pose;
}
export function helmStep(s,phase,p,dt){
 const width=phase==='crossing'||phase==='lakeHome'?12:phase==='ocean'||phase==='oceanHome'?20:0;
 const envelope=fade((p-.025)/.12)*fade((.975-p)/.12);
 const input=width&&envelope?s.command:0;
 settle(s,'turn',input,dt,5);
 settle(s,'offset',width*input,dt,input?1.7:1.85);
 if(!width){s.offset=s.turn=s.offsetVelocity=s.turnVelocity=0}
 return {shift:s.offset*envelope,yaw:-clamp(s.offsetVelocity/55,-.16,.16)*envelope,steering:s.turn*envelope,enabled:width>0&&envelope>0};
}
function element(parent,tag,id,html){
 const node=document.createElement(tag);node.id=id;node.innerHTML=html;parent.append(node);return node;
}
function setText(node,value){if(node.textContent!==value)node.textContent=value}
function momentary(button,run){
 let held=null;
 button.onpointerdown=e=>{
   if(e.button||held!==null)return;
   held=e.pointerId;button.setPointerCapture(held);run(true);
 };
 const stop=()=>{if(held!==null){held=null;run(false)}};
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=stop;
 button.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();held='key';run(true)}};
 button.onkeyup=button.onblur=stop;
 return stop;
}
export function installPilot(stage){
 const door=element(stage,'button','driver-door','ドアを開く');
 door.hidden=true;
 const air=element(stage,'div','pilot-air',`
   <label id="jet-power">推力<input aria-label="飛行機の推力" type="range" min="70" max="125" step="5" value="100"><output>自動</output></label>
   <button id="jet-lift" aria-label="操縦桿を下に引いて離陸">↓ 引いて離陸</button>
   <div id="heli-alt"><button aria-label="上昇">▲ 上昇</button><button aria-label="下降">▼ 下降</button></div>
   <button id="heli-hold" aria-pressed="false">空中停止</button>`);
 air.hidden=true;
 const [power,lift,alt,hold]=air.children;
 const lever=power.querySelector('input'),value=power.querySelector('output');
 let s=flightState(),doorState=null,lastTime=0,previousKind,previousT=0;
 const stick=element(air,'button','air-stick','<span>▲</span><span>◀</span><span>▶</span><span>▼</span><i></i>');
 stick.hidden=true;
 let finger=null;
 function command(x,y){
   const m=Math.max(1,Math.hypot(x,y));s.x=x/m;s.y=y/m;
   stick.lastChild.style.transform='translate('+s.x*28+'px,'+s.y*28+'px)';
 }
 function centre(){finger=null;command(0,0)}
 function drag(e){
   if(e.pointerId!==finger)return;
   const r=stick.getBoundingClientRect();
   command((e.clientX-r.left-r.width/2)/30,(e.clientY-r.top-r.height/2)/30);
 }
 stick.onpointerdown=e=>{
   if(finger!==null||e.button)return;
   finger=e.pointerId;stick.setPointerCapture(finger);drag(e);
 };
 stick.onpointermove=drag;
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=stick.onblur=centre;
 stick.onkeydown=e=>{
   const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(d){e.preventDefault();e.stopPropagation();command(...d)}
 };
 stick.onkeyup=centre;
 const resetLever=()=>{s.thrust=1;lever.value='100';setText(value,'自動')};
 lever.oninput=()=>{s.thrust=+lever.value/100;setText(value,lever.value+'%')};
 lever.onpointerup=lever.onchange=lever.onpointercancel=lever.onlostpointercapture=lever.onblur=resetLever;
 let pullY=null;
 function pull(){s.pull=true;setText(lift,'離陸します')}
 lift.onpointerdown=e=>{pullY=e.clientY;lift.setPointerCapture(e.pointerId)};
 lift.onpointermove=e=>{if(pullY!=null&&e.clientY-pullY>12)pull()};
 lift.onpointercancel=lift.onpointerup=()=>{pullY=null};
 lift.onclick=pull;
 const stops=[...alt.children].map((button,i)=>momentary(button,active=>{s.vertical=active?(i?-1:1):0}));
 hold.onclick=()=>{s.hover=!s.hover};
 function release(){
   centre();stops.forEach(stop=>stop());s.vertical=0;s.hover=false;pullY=null;resetLever();
 }
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',release);
 door.onclick=()=>{
   if(!doorState)return;
   doorState.goal=!doorState.goal;doorState.manual=true;
 };
 return {
   get clock(){return s.clock},
   rail(v,selected,parts,enabled,automatic,mode,train,normal){
     const row=selected?v.opposite:v,service=row?.service;
     const at=enabled&&service?.stationPhase==='dwell'&&Number.isFinite(service.dwell)&&Math.abs(row.speed)<=.01;
     const now=performance.now(),dt=Math.min(.1,(now-lastTime)/1000);lastTime=now;
     if(!at||!parts.some(c=>c.doors?.length)){
       doorState=null;door.hidden=true;return;
     }
     const left=service.dwell;
     if(!doorState||doorState.parts!==parts||doorState.train!==train||left>doorState.left+.2){
       const open=normal(service,row.speed);
       doorState={parts,train,left,open,goal:open>.45,manual:false};
     }
     const d=doorState;d.left=left;
     if(d.manual){d.open=doorStep(d.open,d.goal,left,dt);service.manualDoor=d.open}
     else {d.open=normal(service,row.speed);d.goal=d.open>.45}
     door.hidden=automatic||!['front','station-doors'].includes(mode)||left<=1.45;
     if(!door.hidden)setText(door,d.goal?'ドアを閉じる':'ドアを開く');
   },
   show(kind,view,t,back,ship,end,ready){
     if(!kind||previousKind!==kind||t<previousT){
       if(previousKind||kind){release();s=flightState();previousKind=kind;setText(lift,'↓ 引いて離陸')}
     }
     previousT=t;
     const plane=kind==='plane';
     const cutoff=back?(plane?26:23):ship?(plane?65:58):end-12;
     const visible=kind&&ready&&view==='front'&&t<cutoff;
     if(!visible){if(!air.hidden)release();air.hidden=true;return}
     air.hidden=false;power.hidden=!plane;lift.hidden=!plane||t>(back?12:10);
     alt.hidden=hold.hidden=plane;
     const active=t>=(plane?(back?13:11):4);
     if(!active&&!stick.hidden)centre();
     stick.hidden=!active;
     const hint=plane?'左右に旋回・引いて上昇・押して下降':'前後左右に移動';
     if(stick.title!==hint){stick.title=hint;stick.setAttribute('aria-label',hint)}
     if(!plane){
       hold.disabled=t<4;
       setText(hold,s.hover?'飛行再開':'空中停止');
       hold.setAttribute('aria-pressed',String(s.hover));
       for(const b of alt.children)b.disabled=t<3;
     }
   },
   step(...args){return flightStep(s,...args)},
   pose(p){return flightOffset(s,p)}
 };
}

export function installHelm(panel,canvas){
 const node=element(panel,'div','driver-helm',`
 <label>船速 <output>巡航</output><input type="range" min="0" max="3" value="3" step="1" aria-label="船速"></label>
 <label class="rudder">左<input type="range" min="-100" max="100" value="0" aria-label="舵">右</label>`);
 node.hidden=true;
 const [lever,steer]=node.querySelectorAll('input'),read=node.querySelector('output');
 const s={turn:0,offset:0,command:0};
 let level=3;
 function set(n){
   level=n;lever.value=String(level);
   const label=['停止','微速','徐行','巡航'][level];setText(read,label);
   lever.setAttribute('aria-valuetext',label);
 }
 set(3);
 lever.oninput=()=>set(+lever.value);
 steer.oninput=()=>{s.command=+steer.value/100};
 let drag=null;
 function centre(){s.command=0;steer.value='0';drag=null}
 // Touch the visible wheel, leaving the rest of the window available for looking around.
 function wheel(e){
   if(e.type==='pointerdown'){
     if(node.hidden||steer.parentElement.hidden||drag||e.button)return;
     const r=canvas.getBoundingClientRect(),y=(e.clientY-r.top)/r.height;
     if(Math.abs(e.clientX-r.left-r.width/2)>Math.min(100,r.width*.24)||y<.68||y>.995)return;
     drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId);
   }
   if(!drag||drag.id!==e.pointerId)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.type==='pointermove'){
     s.command=clamp((e.clientX-drag.x)/58,-1,1);
     steer.value=String(Math.round(100*s.command));
   }else if(e.type!=='pointerdown')centre();
 }
 const events=['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'];
 for(const type of events)canvas.addEventListener(type,wheel,true);
 steer.onpointerup=steer.onchange=steer.onlostpointercapture=steer.onpointercancel=steer.onblur=centre;
 window.addEventListener('blur',centre);document.addEventListener('visibilitychange',centre);
 return {
  get rate(){return [0,.18,.42,1][level]},
  get slow(){return level===1?'微速':level<3},
  reset(){set(3);centre();s.offset=s.turn=s.offsetVelocity=s.turnVelocity=0;node.hidden=true},
  speed(pace,dt){
   const v=pace+(this.rate-pace)*(1-Math.exp(-2.8*dt));
   return Math.abs(v-this.rate)<.008?this.rate:v;
  },
  fit(phase,p,dt,visible,paused){
   node.hidden=!visible;
   if(!visible){centre();set(3)}
   const motion=helmStep(s,phase,p,paused?0:dt);
   steer.parentElement.hidden=!motion.enabled;
   if(!motion.enabled||paused)centre();
   return motion;
  },
  dispose(){for(const type of events)canvas.removeEventListener(type,wheel,true);window.removeEventListener('blur',centre);document.removeEventListener('visibilitychange',centre);node.remove()}
 };
}
