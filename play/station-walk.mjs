import * as T from 'three';

const ease=(n,a,b)=>T.MathUtils.smoothstep(n,a,b);
const green='#126356',blue='#245c96',wine='#963b37',ink='#183040',cream='#fff9e6',gold='#ffd050';
const directions=['外回り　有楽町方面','内回り　丸の内地下方面'];
export function atTokyo(initial,stations){
 const station=stations.findIndex(s=>s.name==='東京');
 const offset=initial.s-stations[initial.station].s;
 return {...initial,station,s:stations[station].s+offset,stationPhase:'dwell',speed:0,playing:false,dwell:5};
}
export function floorAt(d){return Math.max(-4.5,Math.min(0,(4-Math.min(d,44-d))*.5));}

function concourse(toTokyo,local){
 const world=new T.Scene(),eye=new T.PerspectiveCamera(64,1,.065,146);
 world.background=new T.Color('#b5d9ec');world.fog=new T.Fog('#c0d9dc',39,108);
 const sun=new T.DirectionalLight('#fff6df',1.65);
 sun.position.set(-30,50,32);world.add(new T.HemisphereLight('#fffaff','#ece0d7',1.93),sun);
 const geo=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.75}),lit=new T.MeshBasicMaterial();
 const flat=new T.PlaneGeometry(),items=[[],[]],node=new T.Object3D(),owned=new Set([geo,mat,lit,flat]);
 const station=toTokyo?'都央':'東京',destination=toTokyo?'東京':'都央';
 const target=toTokyo?'東京地下かんじょう線':(local?'普通列車':'特急の旅'),accent=toTokyo?green:wine;
 // d is distance from the first platform along the pedestrian route.
 function box(x,y,d,w,h,l,c,angle=0,bright=false){
  node.position.set(x,y,-d);node.scale.set(w,h,l);node.rotation.set(angle,0,0);node.updateMatrix();
  items[+bright].push([node.matrix.clone(),new T.Color(c)]);
 }
 function sign(x,y,d,w,h,lines,color=ink,angle=0){
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=Math.round(768*h/w);
  const ctx=canvas.getContext('2d'),height=canvas.height;
  ctx.fillStyle=color;ctx.fillRect(0,0,768,height);
  const step=height/lines.length;
  lines.forEach(([text,fg=cream,bg],i)=>{
   if(bg){ctx.fillStyle=bg;ctx.fillRect(0,i*step,768,step);}
   ctx.font='bold '+Math.floor(Math.min(step*.7,700/Math.max(1,text.length)))+'px system-ui,sans-serif';
   ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(text,384,(i+.5)*step,719);
  });
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map:texture});owned.add(texture);owned.add(material);
  const board=new T.Mesh(flat,material);board.scale.set(w,h,1);board.position.set(x,y,-d);
  board.rotation.y=angle;world.add(board);
  return board;
 }
 for(const end of [0,44]){
  const first=end===0,s=first?-1:1,city=first?station:destination;
  const stripe=city==='東京'?green:wine;
  box(0,-.76,end+s*.9,104,1.5,9.65,'#b5b8b2');
  box(0,-1.43,end+s*8,104,.21,4.65,'#77797a');
  for(const a of [6.92,8.38])box(0,-1.22,end+s*a,104,.15,.12,'#71685e');
  for(let x=-49;x<50;x+=.85)box(x,-1.31,end+s*7.65,.2,.16,2.45,'#665948');
  for(let x=-51;x<=51;x+=1.5)box(x,.001,end+s*.9,.019,.012,9.58,'#919794');
  for(let j=-2;j<6;j++)box(0,.001,end+s*j,104,.012,.017,'#949995');
  box(0,.018,end+s*4.62,104,.03,.45,'#edb633');
  box(0,.022,end+s*5.45,104,.025,.18,stripe);
  box(0,5.7,end+s*1.4,104,.3,14,'#ced4d1');
  for(let j=-1;j<3;j++)box(0,5.49,end+s*j*2,104,.08,.2,'#fff9df',0,true);
  for(const side of [-1,1])for(let i=0;i<6;i++){
   const x=side*(5.1+8*i);
   box(x,2.74,end,.5,5.5,.55,'#f3f2e9');
   box(x,1.75,end,.52,.53,.57,stripe);
   box(x,5.32,end+1,.31,.32,12,'#53656d');
   box(x,4.31,end+s*3.7,3.72,1.07,.14,ink);
   for(const offset of [-1.55,1.55])box(x+offset,5,end+s*3.7,.05,.86,.05,ink);
   sign(x,4.31,end+s*3.59,3.65,1,[[city+' 駅'],[city==='東京'?'かんじょう線':'山海温泉港方面',cream,stripe]],ink,first?Math.PI:0);
   box(x,1.38,end+s*11,.6,6.4,.6,'#637880');
   const h=9+(i*11)%23;
   box(x,h/2-4,end+s*24,7.8,h,10,i%2?'#b3babd':'#d1c8b6');
   for(let j=0;j<h-5;j+=3)box(x,j+1,end+s*18.8,6.7,1.45,.3,'#6e8a98');
  }
  for(let i=-1;i<=1;i++)box(i*.12,.026,end-s*1.12,.076,.022,5.66,'#ffca38');
  const name='のりかえ　↓';
  if(!first)continue;
  const board=3.2;
  box(0,3.6,board,5.5,1.32,.19,ink);
  sign(0,3.6,board-.102,5.42,1.26,[[name,gold],[target,cream,accent]]);
  for(const x of [-2.38,2.38])box(x,4.84,board,.05,1.65,.05,'#47585b');
 }
 // Escalator wells, low walls, handrails and parallel yellow tread edges.
 for(const reverse of [false,true]){
  const d=u=>reverse?44-u:u;
  for(let i=0;i<30;i++){
   const a=4+i*.3;
   box(0,-.15*i-.09,d(a+.15),3.35,.18,.304,'#829298');
   box(0,.003-.15*i,d(a+.018),3.35,.014,.036,'#ffd362');
  }
  for(const side of [-1,1]){
   const slope=(reverse?1:-1)*Math.atan(.5);
   box(side*1.78,-1.79,d(8.5),.25,1.18,10.13,'#87acb0',slope);
   box(side*1.78,-1.16,d(8.5),.27,.11,10.22,ink,slope);
   box(side*3.5,-1.1,d(8.5),.25,10.5,9.2,'#e2ded3');
   box(side*3.5,.74,d(8.5),.27,.39,9.2,accent);
   box(side*2.53,-2.35,d(8.5),1.38,.3,10.15,'#616c6c',slope);
   box(side*21,1.6,d(4.1),35,3.4,.25,'#9baaa7');
  }
 }
 box(0,-4.64,22,7.2,.28,18,'#d8d4c8');
 box(0,.8,22,7.2,.25,20,'#c5ced1');
 for(let i=0;i<19;i++)box(0,-4.492,13+i,7,.01,.018,'#989da0');
 for(let i=-4;i<=4;i++)box(i*.8,-4.49,22,.013,.014,18,'#989da0');
 for(let i=-1;i<=1;i++)box(i*.12,-4.47,22,.08,.04,18,'#f1b627');
 const posters=new Image(),faces=[];
 for(const side of [-1,1]){
  box(side*3.51,-1.95,22,.25,5.4,18,'#fcf6e9');
  box(side*3.37,-3.5,22,.05,.31,18,accent);
  box(side*3.37,-4.24,22,.05,.48,18,'#5c7174');
  box(side*1.4,.59,22,.24,.08,20,'#fffdea',0,true);
  for(let i=0;i<=8;i++)box(side*3.36,-2.01,14+2*i,.04,5,.025,'#b4bfc0');
  for(let i=0;i<3;i++){
   const a=16+5*i;
   box(side*3.3,-2.22,a,.14,1.88,2.72,ink);
   if(i===0){
    sign(side*3.22,-2.22,a,2.56,1.74,[['♨',gold],['湖と温泉の旅']],wine,-side*Math.PI/2);
    continue;
   }
   const board=new T.Mesh(flat,new T.MeshBasicMaterial());
   board.position.set(side*3.22,-2.22,-a);
   board.rotation.y=-side*Math.PI/2;board.scale.set(2.56,1.74,1);
   const canvas=document.createElement('canvas');
   canvas.width=256;canvas.height=174;
   const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
   texture.colorSpace=T.SRGBColorSpace;board.material.map=texture;
   owned.add(texture);owned.add(board.material);world.add(board);
   const n=2*(i-1)+(side>0?1:0);
   const paint=art=>{
    ctx.fillStyle=['#ad3d20','#b12a65','#503e92','#086353'][n];
    ctx.fillRect(0,0,256,174);
    ctx.textAlign='center';ctx.textBaseline='middle';
    if(art)ctx.drawImage(posters,side>0?96:0,(i-1)*52,96,52,0,0,256,123);
    ctx.font='bold 39px system-ui,sans-serif';ctx.fillStyle=cream;
    const title=['かんじモン','ふわポコ','ビッグファイブ診断','記憶の宮殿'][n];
    ctx.fillText(title,128,art?149:87,244);
    texture.needsUpdate=true;
   };
   paint(false);faces.push(paint);
  }
 }
 posters.onload=()=>faces.forEach(paint=>paint(true));
 posters.src=new URL('./assets/walk-posters.webp',import.meta.url).href;
 const labels=toTokyo?[['外回り　有楽町へ　↑',cream,green],['内回り　丸の内地下へ　↑',cream,blue]]:
  [[target,cream,wine],['山海温泉港方面　↑',cream,ink]];
 box(0,-.91,26.9,5.25,1.92,.2,ink);
 for(let x of [-2,2])box(x,.3,26.9,.05,1.32,.05,ink);
 sign(0,-.91,26.79,5.13,1.8,[[destination+'駅　のりかえ',gold],...labels]);
 const platform=sign(0,3.55,45.6,5.7,1.16,[[destination+'駅'],[target,cream,accent]]);
 for(const x of [-2.5,2.5])box(x,4.85,45.73,.06,1.51,.06,ink);
 box(0,3.55,45.73,5.8,1.24,.22,ink);
 for(let i=0;i<items.length;i++){
  const mesh=new T.InstancedMesh(geo,i?lit:mat,items[i].length);
  items[i].forEach(([matrix,color],k)=>{mesh.setMatrixAt(k,matrix);mesh.setColorAt(k,color);});
  world.add(mesh);owned.add(mesh);
 }
 return {world,eye,choose(index){
  if(!toTokyo)return;
  platform.visible=false;
  sign(0,3.55,45.6,5.7,1.16,[['東京駅'],[directions[index],cream,index?blue:green]]);
 },dispose(){posters.onload=null;for(const item of owned)item.dispose();}};
}

export function startWalk({renderer,camera,menu,quick,toTokyo,local,source,prepare,borrow,move,close}){
 const route=toTokyo?'東京駅':'都央駅',dest=toTokyo?'東京地下かんじょう線':local?'普通列車':'特急';
 const hall=quick?null:concourse(toTokyo,local);
 const status=document.createElement('strong'),actions=document.createElement('div');
 let state,elapsed=0,index=0,train=null,ready=false,loading,paused=false,finished=false;
 const line=()=>toTokyo?directions[index]:dest+'　山海温泉港方面';
 function show(next,text){
  state=next;menu.dataset.walk=next;elapsed=0;paused=false;
  actions.replaceChildren();status.textContent=text;
 }
 function button(text,act){
  const b=document.createElement('button');b.textContent=text;b.onclick=act;actions.append(b);return b;
 }
 function release(){train?.release();train=null;}
 function exit(cancel=false){
  if(finished)return;
  finished=true;release();hall?.dispose();
  menu.removeEventListener('cancel',cancelMenu);menu.close();delete menu.dataset.walk;
  document.body.classList.remove('on-ferry');
  close(cancel?'乗り換えをやめました。':route+'　'+line()+'。発車ボタンで出発します。');
 }
 function cancelMenu(e){
  e.preventDefault();
  if(['leave','choose','error'].includes(state))exit(true);
  else if(state==='board')exit();
 }
 function preload(){
  loading=new Promise(resolve=>{
   const timer=setTimeout(()=>resolve(false),18000);
   prepare().then(()=>resolve(true),()=>resolve(false)).finally(()=>clearTimeout(timer));
  });
 }
 function pause(){
  const b=button('一時停止',()=>{paused=!paused;b.textContent=paused?'つづける':'一時停止';});
 }
 async function select(chosen,instant){
  let skip=instant;
  index=chosen;release();
  show('stairs',instant?route+'へ乗り換え中…':line()+'のホームへ');
  if(!instant){pause();button('すぐ乗り換える',()=>{paused=false;if(ready)exit();else{skip=true;show('stairs',route+'へ乗り換え中…');}});}
  try{
   if(!await loading)throw Error('station');
   await move(index);
  }catch{
   show('error',route+'を準備できませんでした');
   button('もう一度試す',()=>{preload();select(index,skip);});
   button('もとの駅に戻る',()=>exit(true));return;
  }
  if(skip){exit();return;}
  hall.choose(index);ready=true;status.textContent=line()+'のホームへ';
 }
 function choose(instant){
  release();show('choose',toTokyo?'東京駅　どちらに行く？':'都央駅　海へ向かう列車');
  if(toTokyo)directions.forEach((label,i)=>{
   const b=button(label,()=>select(i,instant));
   b.style.background=i?blue:green;b.style.color='white';b.style.fontWeight='bold';
  });
  else button(dest+'　山海温泉港方面',()=>select(0,instant));
  button('やめる',()=>exit(true));
 }
 menu.setAttribute('aria-label','地下連絡通路');status.setAttribute('aria-live','polite');
 menu.replaceChildren(status,actions);menu.addEventListener('cancel',cancelMenu);
 if(!quick)document.body.classList.add('on-ferry');
 menu.showModal();preload();
 if(quick)choose(true);
 else{
  show('leave',(toTokyo?'都央駅':'東京駅')+'　電車をおります');
  train=borrow(hall.world,source);
  pause();button('すぐ乗り換える',()=>choose(true));
 }
 function draw(dt){
  if(!hall||finished)return;
  const {world,eye}=hall;
  if(!paused)elapsed+=dt;
  let d=18.2,yaw=0,pitch=.14,x=0;
  const dir=index?-1:1;
  if(state==='leave'){
   const t=elapsed;
   const turn=ease(t,1.3,3.55);
   x=2.15*(1-turn);yaw=2.79*(1-turn);pitch=-.02-.31*ease(t,3.6,4.9)+.47*ease(t,6.15,8.3);
   d=.35+17.85*ease(t,3,9);
   if(t<3.5)train.show(0,7.65,source?-1:1,ease(t,.1,1.28));
   else release();
   const label=t<2.8?'':t<6.8?'エスカレーターで地下へ':route+'への連絡通路';
   if(label&&label!==status.textContent)status.textContent=label;
   if(t>=9)choose(false);
  }else if(state==='stairs'){
   if(!ready&&elapsed>=4.8){elapsed=4.8;status.textContent=route+'の準備中…';}
   const t=Math.min(elapsed,ready?6.6:4.8);
   d=18.2+25.8*ease(t,0,6.6);pitch=.14+.24*ease(t,1.6,3)-.43*ease(t,4.35,6.35);
   yaw=dir*.58*ease(t,5.5,6.6);
   if(ready&&elapsed>=6.6){
    show('arrive',line()+'　まもなく到着');train=borrow(world,index);
    pause();button('すぐ乗り換える',()=>exit());
   }
  }
  if(state==='arrive'||state==='board'){
   const t=state==='board'?6:elapsed;
   d=44+2.25*ease(t,1,4.9);pitch=-.085;
   yaw=dir*.58*(1-ease(t,1,4.4));
   train.show(dir*(-40*(1-Math.min(1,t/4))**2),-51.65,dir,ease(t,4.15,5.3));
   if(state==='arrive'&&t>=5.3){
    show('board',route+'　'+line());button('電車にのる',()=>exit());
   }
  }
  eye.aspect=camera.aspect;eye.fov=eye.aspect<1?80:61;eye.updateProjectionMatrix();
  eye.position.set(x,1.64+floorAt(d),-d);eye.rotation.set(pitch,yaw,0,'YXZ');
  renderer.render(world,eye);
 }
 return {draw};
}
