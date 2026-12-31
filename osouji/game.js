const $=s=>document.querySelector(s),board=$('#board'),room=$('#room'),dlg=$('dialog'),ink='#193952',cream='#fff6d9',gold='#ffcb39'
let c,scale
function rect(x,y,w,h,r,col,b=0){c.beginPath();c.roundRect(x,y,w,h,r);paint(col,b)}
function oval(x,y,w,h,col,b=0,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,7);paint(col,b)}
function paint(col,b){c.fillStyle=col;c.fill();if(b){c.lineWidth=b;c.strokeStyle=ink;c.stroke()}}
function line(x,y,u,v,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.lineCap='round';c.strokeStyle=color;c.stroke()}
function ramp(x,y,w,h,...stops){let g=c.createLinearGradient(x,y,x+w,y+h);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function text(t,x,y,size,col=ink){c.fillStyle=col;c.textAlign='center';c.font='900 '+size+'px system-ui,sans-serif';c.fillText(t,x,y)}
function at(x,y,a,s,draw){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);draw();c.restore()}
function star(x,y,r,col){c.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4,d=i%2?r*.34:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath();paint(col,0)}
function face(x,y){
 for(let i of [-1,1]){oval(x+i*6,y,2,3,ink);oval(x+i*6-.5,y-1,.8,1,'white');oval(x+i*10,y+3,2.5,1.5,'#ff857b')}
 c.beginPath();c.arc(x,y+1,3,.2,2.94);c.lineWidth=1.6;c.strokeStyle=ink;c.stroke()
}
const names=['スティック','紙パック','サイクロン','業務用','ロボ'],colors=['#20dacc','#ff7557','#aa7aff','#ffad25','#64b6ff','#ff808e']
const team=new Image()
team.src='./team.webp'
const plush=new Image()
plush.src='./poco.webp'
const ready=Promise.all([plush,team].map(img=>img.decode().catch(()=>{})))
function hero(i,size){
 if(i===5){
  if(plush.naturalWidth){c.imageSmoothingQuality='high';c.drawImage(plush,-size/2,-size/2,size,size)}
  else{
   at(0,0,0,size/50,()=>{
    for(const x of [-14,14])oval(x,-14,8,8,'#cd8257',1)
    oval(0,0,21,20,'#faac63',2);oval(0,5,19,13,cream);face(0,0)
    for(const x of [-5,5])oval(x,16,6,4,'#f43a87',1)
   })
  }
  return
 }
 if(!team.naturalWidth)return vac(i)
 c.imageSmoothingQuality='high'
 const cell=team.naturalWidth/3
 const sy=i>=3?cell:0
 c.drawImage(team,i%3*cell,sy,cell,cell,-size/2,-size/2,size,size)
}
function vac(i,t=0){
 const col=colors[i],shell=ramp(-15,-16,23,30,'white',col,col,'#172950'),steel=ramp(-5,0,10,0,'#668caa','white','#5483a3')
 oval(2,9,22,17,'#59372645')
 if(i===4||i===5){
  if(i===5)for(let k of [-1,1]){oval(k*11,-11,6,10,col,2,k*.45);oval(k*11,-12,3,5,cream)}
  else for(let j of [-1,1])at(j*15,-11,t*9,1,()=>{for(let k=0;k<3;k++)line(0,0,Math.cos(k*2.1)*11,Math.sin(k*2.1)*11,ink,3)})
  oval(0,3,21,19,ink,2);oval(0,-1,21,19,shell,2);oval(0,-2,16,14,cream,1.5);face(0,-2);rect(-5,8,10,2,1,'#19dabb');return
 }
 if(i===1||i===3){
  c.beginPath();c.moveTo(-6,-19);c.bezierCurveTo(-43,-19,-34,22,-5,15);c.lineWidth=8;c.strokeStyle=ink;c.stroke();c.lineWidth=4;c.strokeStyle='#84abc1';c.stroke()
  for(let k of [-1,1])rect(k*17-4,2,8,18,4,ink)
  rect(-17,-7,34,32,12,shell,2);rect(-14,-5,28,22,10,cream,1.5);face(0,4)
  if(i===3){rect(-19,14,38,7,3,ink);for(let x=-14;x<=14;x+=7)line(x,16,x+3,19,gold,3)}
 }else{
  rect(-4,-18,8,40,3,steel,2);rect(-8,13,16,16,5,col,2);rect(-4,18,8,7,2,ink)
  if(i===2){for(let j=-2;j<=2;j++)rect(j*6-3,-8,6,18,3,'#ff9b27',1.5)}
  rect(-13,-4,26,21,8,shell,2);face(0,5)
 }
 const w=i===3?62:42
 rect(-w/2,-25,w,13,5,ink,1.5);rect(-w/2+1,-26,w-2,10,4,ramp(0,-26,0,11,'white',col,col),1.5)
 line(-w*.34,-23,w*.34,-23,'#fffce9',2);rect(-6,-20,12,7,2,steel,1.5)
}
const W=420,H=470,bg=document.createElement('canvas')
function floor(type){
 rect(0,0,W,H,26,ink);rect(4,4,412,460,23,'#ab6746');rect(8,8,404,450,19,'#ffd691')
 c.save();c.beginPath();c.roundRect(12,12,396,440,15);c.clip()
 function tile(k,x,y,w,h){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  if(k===0){
   for(let j=0;j<12;j++)for(let i=-1;i<4;i++){
    let a=i*139+(j%3)*46,b=j*41
    rect(a,b,139,41,2,['#f2bd7c','#ffcf8e','#f9c585','#ffdb9f'][(i+j*3+5)%4])
    rect(a,b,139,2,0,'#b8704540');rect(a,b,2,41,0,'#b8704540')
    line(a+6,b+3,a+134,b+3,'#fff6bd99',1.5)
    for(let l=0;l<4;l++){let u=a+8+((j*23+l*37)%81);line(u,b+9+l*7,u+32,b+9+l*7,'#bd77411c',2)}
   }
  }else if(k===1){
   rect(x,y,w,h,0,'#e4d98c');for(let a=x;a<x+w;a+=4)rect(a,y,2,h,0,'#979d5144')
   for(let a=x;a<x+w;a+=134){rect(a,y,11,h,0,'#387f68');for(let b=y;b<y+h;b+=12)star(a+5,b,4,'#78af86')}
  }else if(k===2){
   rect(x,y,w,h,0,'#e98888');rect(x+7,y+6,w-14,h-16,13,'#ffd185');rect(x+12,y+11,w-24,h-26,10,'#ef9891')
   for(let a=x;a<x+w;a+=16)for(let b=y;b<y+h;b+=16)line(a,b,a+3,b+3,'#fff5ca50',2)
  }else{
   rect(x,y,w,h,0,'#88a6ae');for(let a=x;a<x+w;a+=56)for(let b=y;b<y+h;b+=56)rect(a+1,b+1,54,54,4,ramp(a,b,0,53,'#d7e6df','#b3d2d4'))
  }c.restore()
 }
 if(type<4)tile(type,0,0,420,470)
 else {tile(0,0,0,420,470);tile(1,12,74,198,185);tile(2,210,74,198,185);tile(3,210,259,198,200)}
 rect(0,0,420,83,0,'#61422b2f');rect(0,0,420,76,0,'#82d6c7')
 for(let i=0;i<420;i+=21)rect(i,0,8,76,0,'#ffffff29')
 rect(0,66,420,10,0,cream);rect(137,0,146,63,7,cream,3);rect(144,0,132,55,4,ramp(0,0,0,55,'#4dc8f4','#d6fbff'))
 oval(166,27,24,8,'white');oval(178,23,10,10,'white');oval(252,19,11,11,gold)
 for(let j=0;j<8;j++)oval(149+17*j,55,15,8+j%3*5,j%2?'#77c575':'#98d95f')
 rect(207,0,6,57,0,cream);rect(132,55,156,9,4,cream,2)
 for(let x of [131,268])for(let j=0;j<3;j++)rect(x+j*8,0,10,49-j*3,5,j%2?'#ec7547':'#ffaf53',1)
 rect(26,29,94,47,6,'#98583c',2);rect(31,39,84,30,3,'#693b32')
 for(let j=0;j<7;j++)rect(35+10*j,45+j%3*4,9,23-j%3*4,2,colors[j%6],1)
 rect(22,24,102,12,5,'#ffbd6a',2)
 for(let x of [55,86]){oval(x,16,10,9,cream,1.5);oval(x,15,4,4,colFor(x))}
 function colFor(x){return x===55?'#fa7169':'#69bada'}
 rect(309,23,66,49,12,'#257b8b',2);rect(312,32,60,32,10,'#40b5ae',2)
 at(335,43,.2,1,()=>{rect(-14,-13,28,26,6,gold,1.5);star(0,0,9,cream)})
 rect(371,46,24,27,7,'#fb8657',2)
 for(let j=-2;j<=2;j++)oval(383+j*8,38+Math.abs(j)*3,7,17,j%2?'#1a9978':'#55c364',1.5,j*.55)
 c.restore()
}
const levels=[
 ['リビング',0,1,'パンくずは ひとなぞり！','000000'],
 ['たたみのへや',1,1,'のこったら はなれて もう１かい！','110011010'],
 ['ふわふわ絨毯',2,0,'スティックは すばやく おうふく！','220020200'],
 ['どろんこ玄関',3,2,'ポコを よんで おとを まねっこ！','30300030'],
 ['ひろいホール',0,4,'ロボは パンくずを じどうで すうよ','000000000000'],
 ['おもちゃのへや',0,0,'つみきは タップで おかたづけ！','400040004004'],
 ['ねこのおへや',2,3,'業務用は つみきも すうよ！','224020422024'],
 ['あめのひ',3,2,'どろは おうふく！ つみきに ちゅうい','303403003303'],
 ['おとまり会',4,1,'すう力と ごみの りょうを みよう！','120412041234'],
 ['おおそうじ',4,4,'ぜんぶの ゆかを ピカピカに！','1203124312031204']
]
// Sprite order stays fixed, independent of the order of acquisition.
const order=[1,2,0,5,4,3],opens=[2,0,0,6,4,3]
const capacity=[4,8,4,10,5],rest=[2.5,3,4,4.5,3]
const strength=[1,2,3,5,1],radius=[39,42,43,60,36]
const shades=['#009d99','#f16b15','#d81538','#1664dc','#efa500','#ea4a91']
const labels=['スティック','紙パック','サイクロン','業務用','ロボ','ポコ']
const traits=['はやさ いちばん！','たっぷり ８こ！','つよい すいこみ！','つみきに ちゅうい！','パンくず おまかせ！','ものまね ハムスター']
let tanks,waits,palEnd,callAgain,cut,blocked,accident,newFriend,bursts
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

const key='osouji.hero.v1',dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
let unlock=0
try{unlock=clamp(parseInt(localStorage.getItem(key))||0,0,levels.length-1)}catch{}
let level,items,total,tool,player,pal,target,charge,fx,done,now=0,advice='',until=0,angle=0,ac,sound=false,keys=new Set(),pointer=null,combo=0,lastHit=-5
// Replay only synthesized game cues. The game clock pauses with the room menu.
const replies=[]
let replyAt=-1,word=''
function imitate(){
 if(now>=palEnd){replies.length=0;return}
 if(!replies.length||replies[0].at>now||cut)return
 const {f,d,audible}=replies.shift()
 replyAt=now
 word=f<100?'ぷきゅっ':f<350?'きゅっ':f<650?'ピッ！':'ピュイ！'
 if(!sound||!ac||!audible)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 const pitch=Math.min(1520,Math.max(540,f*1.82)),len=Math.min(.2,d*.72+.06)
 o.type='triangle'
 o.frequency.setValueAtTime(pitch,t)
 o.frequency.exponentialRampToValueAtTime(pitch*1.35,t+len*.58)
 o.frequency.exponentialRampToValueAtTime(pitch*.94,t+len)
 g.gain.setValueAtTime(.0001,t)
 g.gain.linearRampToValueAtTime(.036,t+.009)
 g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len)
}
function beep(f,d=.09){
 if(now<palEnd&&!cut){
  const at=Math.max(now+.23,(replies.at(-1)?.at??-1)+.115)
  if(at<palEnd&&replies.length<4)replies.push({at,f,d,audible:sound})
 }
 if(!sound||!ac)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.35,t+d)
 g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(ac.destination);o.start();o.stop(t+d)
}
$('#audio').onclick=()=>{try{ac??=new AudioContext();ac.resume();sound=!sound;$('#audio').textContent=sound?'音 ON':'音 OFF';beep(550)}catch{}}
await ready
const buttons=labels.map((name,i)=>{
 const b=document.createElement('button'),icon=document.createElement('canvas')
 icon.width=144;icon.height=116;c=icon.getContext('2d');at(72,58,0,1,()=>hero(i,115))
 b.dataset.hero=i;b.style.setProperty('--accent',shades[i])
 b.append(icon,name,document.createElement('small'))
 b.onclick=()=>select(i);return b
})
for(const i of order)$('.tools').append(buttons[i])
function hint(msg,d=2){advice=msg;until=now+d}
function entrance(i){
 cut={i,start:now,duration:reduced.matches?.23:.63}
 beep(150+i*20,.19)
}
function select(i,initial=false){
 if(done||buttons[i].hidden||buttons[i].disabled||waits[i]>now||(i===5&&callAgain>now))return
 if(i===5){
  palEnd=now+8+(reduced.matches?.23:.63);callAgain=palEnd+6;pal={x:player.x+(player.x>210?-52:52),y:player.y}
  entrance(5);hint('ポコが ８びょう まねっこ！');return
 }
 if(tool===i&&!initial)return
 tool=i;target=null;until=0
 if(!initial){entrance(i);hint(traits[i],1.65)}
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}

function resize(){
 const w=Math.min(room.clientWidth,room.clientHeight*W/H)
 board.style.width=w+'px';board.style.height=w*H/W+'px'
 scale=Math.min(3,Math.max(1,devicePixelRatio*w/W))
 for(let el of [bg,board]){el.width=Math.round(W*scale);el.height=Math.round(H*scale)}
 c=bg.getContext('2d');c.scale(scale,scale);floor(levels[level][1])
 c=board.getContext('2d');c.scale(scale,scale);draw()
}
function start(n){
 dlg.close();level=n;done=false;target=null;charge=100;tanks=capacity.map(()=>0);waits=capacity.map(()=>0)
 replies.length=0;replyAt=-1;palEnd=callAgain=0;cut=accident=newFriend=null;blocked=false;bursts=[];pointer=null;keys.clear();fx=[];combo=0;angle=0;lastHit=-5
 trail.length=0;player={x:210,y:377};pal={x:260,y:413}
 const [title,type,lesson,,pattern]=levels[n]
 let counts=[0,0,0,0,0]
 items=Array.from(pattern,(ch,j)=>{
  const k=+ch,m=counts[k]++,cols=pattern.length<=9?3:4
  let x=65+(j%cols)*(290/(cols-1))+Math.sin(j*9+n)*12,y=132+Math.floor(j/cols)*(pattern.length<=6?115:88)+Math.cos(j*4+n)*13
  if(type===4&&k>0){let q=k===4?0:k;x=(q>1?254:64)+(m%2)*90;y=(q===1||q===2?124:308)+Math.floor(m/2)*84}
  if(type===4&&!k){x=109+(m%2)*190;y=166+Math.floor(m/2)*184}
  return {x,y,k,j,life:1,hp:[1,3,4,5,0][k],inside:false}
 })
 total=items.length
 $('#stage').textContent=(n+1)+' / '+levels.length+'　'+title
 buttons.forEach((b,i)=>{b.hidden=opens[i]>n;b.disabled=false})
 select(lesson,true);resize();status()
}
function status(){
 const p=Math.round((total-items.length)/total*100)
 if($('#score').textContent!==p+'%'){$('#bar').value=p;$('#score').textContent=p+'%'}
 for(const i of order){
  const b=buttons[i]
  if(b.hidden)continue
  const toy=i===5,left=Math.ceil((toy?callAgain:waits[i])-now)
  b.disabled=left>0
  let label=toy?(palEnd>now?'同行 '+Math.min(8,Math.ceil(palEnd-now))+'秒':'よぶ'):tanks[i]+'/'+capacity[i]
  if(left>0&&(!toy||now>=palEnd))label='あと'+left+'秒'
  if(b.lastChild.textContent!==label){
   b.lastChild.textContent=label
   b.style.setProperty('--fill',(toy?0:tanks[i]/capacity[i]*100)+'%')
  }
 }
 let message=levels[level][3]
 if(tool===4)message=items.some(d=>!d.k)?'パンくずを じどうで おそうじ中！':'ロボは ひとやすみ。こうたいしよう！'
 if(tool===3&&items.some(d=>d.k===4))message='つみきを すうと つまるよ！'
 if(items.length&&items.every(d=>d.k===4))message='ほしの つみきを タップ！'
 if(tool===0&&charge<20)message='とまって じゅうでん！'
 if(now<until)message=advice
 if(waits[tool]>now)message=(tool===3&&blocked?'つみきが つまった！':'ごみが いっぱい！')+' こうたいしよう！'
 if(done)message='ピカピカ！'
 if($('#tip').textContent!==message)$('#tip').textContent=message
}

function collect(d){
 items.splice(items.indexOf(d),1);combo=now-lastHit<1.15?combo+1:1;lastHit=now
 beep(480+Math.min(8,combo)*52)
 for(let j=0;j<10;j++)fx.push({x:d.x,y:d.y,a:j*.63,age:0})
 if(!items.length){
  newFriend=order.find(i=>opens[i]===level+1)
  done=true;target=null;unlock=Math.max(unlock,Math.min(level+1,levels.length-1))
  try{localStorage.setItem(key,String(Math.max(unlock,parseInt(localStorage.getItem(key))||0)))}catch{}
  status()
 }
}
function popup(win){
 $('#victory').hidden=!win
 keys.clear();pointer=null;target=null;$('#choices').replaceChildren()
 $('h2').textContent=win?(level===9?'ぜんぶ ピカピカ！':'ピカピカ！'):'おへやを えらぼう'
 $('dialog p').textContent=win?'★　★　★　 '+levels[level][0]+' クリア！':''
 if(win&&newFriend!=null)$('dialog p').textContent+='　'+labels[newFriend]+'が なかまに！'
 if(!win)levels.forEach(([title],i)=>{
  const b=document.createElement('button');b.disabled=i>unlock;b.textContent=(i+1)+' '+(b.disabled?'？':title);if(i===level)b.className='gold';b.onclick=()=>start(i);$('#choices').append(b)
 })
 $('#back').textContent=win?'もういちど':'もどる';$('#back').onclick=()=>win?start(level):dlg.close()
 $('#next').textContent=win?(level===9?'おへやへ':'つぎへ'):'やりなおす'
 $('#next').onclick=()=>win&&level===9?popup(false):start(win?level+1:level)
 if(!dlg.open)dlg.showModal()
}
dlg.oncancel=e=>{if(done)e.preventDefault()}
$('#menu').onclick=()=>popup(done)
function point(e,first){
 const r=board.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height
 const toy=items.find(d=>d.k===4&&dist(d,{x,y})<33)
 if(first&&toy){if(!toy.jammed)collect(toy);return}
 target={x:clamp(x,39,381),y:clamp(y,105,427)}
}
board.onpointerdown=e=>{if(!done&&e.isPrimary){pointer=e.pointerId;board.setPointerCapture(pointer);point(e,true)}}
board.onpointermove=e=>{if(!done&&e.pointerId===pointer)point(e,false)}
board.onpointerup=board.onpointercancel=()=>pointer=null
onkeydown=e=>{
 if(dlg.open||done)return
 if(/^Arrow/.test(e.key)){e.preventDefault();keys.add(e.key);target=null}
 if(/^[1-6]$/.test(e.key)&&!e.repeat)select(order[+e.key-1])
 if(e.key===' '&&document.activeElement===document.body){e.preventDefault();const toy=items.find(d=>d.k===4&&!d.jammed&&dist(d,player)<52);if(toy)collect(toy)}
}
onkeyup=e=>keys.delete(e.key)
onblur=()=>{keys.clear();pointer=null}
function move(p,t,s){
 let d=dist(p,t)
 if(d<.01)return
 p.x+=(t.x-p.x)*Math.min(1,s/d);p.y+=(t.y-p.y)*Math.min(1,s/d)
}
const trail=[]
let trailTime=0
function step(dt){
 if(done){if(now-lastHit>.62&&!dlg.open)popup(true);return}
 if(cut){
  if(now-cut.start<cut.duration)return
  cut=null;beep(680,.1)
 }
 if(accident&&now-accident.start>.86){
  accident.d.jammed=false;accident=null
 }
 for(let i=0;i<5;i++)if(waits[i]&&now>=waits[i]){
  waits[i]=0;tanks[i]=0
  if(i===3)blocked=false
  if(i===tool){hint('また つかえるよ！',1)}
 }
 if(waits[tool]>now)return
 const dx=keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=keys.has('ArrowDown')-keys.has('ArrowUp')
 if(dx||dy)target={x:clamp(player.x+dx*40,39,381),y:clamp(player.y+dy*40,105,427)}
 if(tool===4){
  const next=items.filter(d=>!d.k).sort((a,b)=>dist(a,player)-dist(b,player))[0]
  if(next)target=next
  else if(!pointer&&!dx&&!dy)target=null
 }

 let moving=target&&dist(player,target)>1
 if(tool===0&&moving)charge=Math.max(0,charge-dt*12)
 else charge=Math.min(100,charge+dt*14)
 if(moving){
  if(now>trailTime){
   trailTime=now+.045
   trail.push({x:player.x,y:player.y,t:now})
  }
  const a=Math.atan2(target.x-player.x,player.y-target.y)
  angle+=Math.atan2(Math.sin(a-angle),Math.cos(a-angle))*Math.min(1,dt*18)
  move(player,target,[charge?460:120,280,240,171,148][tool]*dt)
 }
 if(now<palEnd&&dist(pal,player)>51)move(pal,player,Math.min(360*dt,dist(pal,player)-51))
 // Leaving the nozzle is required before the next pass counts.
 for(const d of [...items]){
  const r=dist(player,d),reach=radius[tool]
  if(r>reach+9)d.inside=false
  if(d.jammed||r>reach||d.inside)continue
  if(d.k===4){
   if(tool===3){
    d.inside=d.jammed=true;blocked=true;waits[3]=now+5;target=null
    accident={d,start:now,x:player.x,y:player.y};beep(65,.42)
    break
   }
   continue
  }
  d.inside=true
  d.hp-=strength[tool]
  if(d.hp>0){
   d.life*=.8;beep(230)
   hint('いちど はなれて もう１かい！',1.3)
   continue
  }
  bursts.push({d,start:now,x:player.x,y:player.y})
  collect(d)
  if(++tanks[tool]>=capacity[tool]){
   waits[tool]=now+rest[tool];target=null;if(tool===3)blocked=false;break
  }
 }
}

function dirt(d){
 const {x,y,k,j}=d
 at(x,y,j*.7,Math.sqrt(d.life),()=>{
  oval(1,5,17,11,'#68332a32')
  if(!k){
   for(let [a,b,r] of [[-12,-9,4],[11,7,5],[8,-10,3],[-4,2,9],[-13,12,3]]){
    oval(a,b,r,r*.85,'#974322',1.2)
    oval(a,b-1,r*.84,r*.65,'#ffc142')
    oval(a-1,b-2,r*.36,r*.28,cream)
   }
  }else if(k===1){
   for(let i=0;i<5;i++)oval(Math.sin(i*1.26)*9,Math.cos(i*1.26)*8,7,7,'#9a8876',1)
   oval(0,0,11,10,'#c5b29a');face(0,0)
  }else if(k===2){
   for(let i=0;i<6;i++)oval(0,0,10,17,i%2?'#624762':'#443752',1,i*.55)
   for(let i=0;i<3;i++)line(-8+i*5,6,-1+i*5,-6,'#b691aa',2)
  }else if(k===3){
   oval(0,-5,10,13,'#753d29',1);rect(-9,9,18,9,4,'#733e29',1)
   for(let a=-10;a<5;a+=6)line(-5,a,5,a,'#aa6140',2)
   oval(-14,9,3,2,'#86432d');oval(13,-10,3,3,'#71371f')
  }else{
   rect(-15,-13,30,30,5,'#b34128',2);rect(-15,-17,30,29,5,colors[j%5],2);star(0,-3,11,cream)
  }
 })
}
function splash(){
 const {i,start,duration}=cut,t=(now-start)/duration
 const enter=reduced.matches?1:Math.min(1,t*5),exit=Math.max(0,(t-.76)/.24)
 c.save()
 c.globalAlpha=Math.max(0,Math.min(1,enter*2,1-exit))
 c.translate(210,229);c.rotate(-.105)
 rect(-250,-100,500,200,0,ink)
 rect(-250,-93,500,186,0,ramp(-195,0,390,0,shades[i],ink,shades[i]))
 for(let k=0;k<32;k++){
  const x=((k*73+(reduced.matches?0:t*440))%650)-350,y=k*37%176-88
  line(x,y,x+60+k*2,y,'#ffffff4a',1+k%4)
 }
 for(let k=0;k<18;k++)at(-83,0,k*.349,1,()=>{
  c.beginPath();c.moveTo(0,0);c.lineTo(131,-5);c.lineTo(90,8);paint(k%2?'#ffe54c':'#fffce1',0)
 })
 const shift=1-Math.pow(1-enter,3)
 at(-93-220*(1-shift)+exit*120,0,.12,1,()=>hero(i,221))
 const x=89+230*(1-shift)
 c.font='1000 36px system-ui,sans-serif';c.textAlign='center';c.strokeStyle=ink;c.lineWidth=8;c.lineJoin='round'
 c.strokeText(labels[i],x,6);text(labels[i],x,6,36,'white')
 rect(x-93,22,186,34,9,gold,3);text(traits[i],x,45,16)
 for(let k=0;k<4;k++)star(-175+k*106,k%2?90:-90,13,gold)
 c.restore()
}
function draw(){
 c.drawImage(bg,0,0,W,H)
 while(trail.length&&now-trail[0].t>.55)trail.shift()
 for(const s of trail){
  c.globalAlpha=.55-(now-s.t)
  oval(s.x,s.y,19,19,'#fffcda66')
  star(s.x+13*Math.sin(s.t*32),s.y+9*Math.cos(s.t*21),7,'white')
 }
 c.globalAlpha=1
 for(const d of items){
  if(d.jammed)continue
  dirt(d)
  if(d.k===4&&tool===3){oval(d.x+15,d.y-14,10,10,'#e62a32',2);text('!',d.x+15,d.y-8,16,'white')}
 }
 bursts=bursts.filter(f=>now-f.start<.18)
 for(const {d,x,y,start} of bursts){
  const t=(now-start)/.18
  dirt({...d,x:d.x+(x-d.x)*t,y:d.y+(y-d.y)*t,life:(1-t)**2})
 }
 if(accident){
  const {d,x,y,start}=accident,t=(now-start)/.86,u=Math.sin(Math.PI*t)
  dirt({...d,x:d.x+(x-d.x)*u,y:d.y+(y-d.y)*u-35*Math.sin(t*6.28)**2,life:1-.96*u})
 }
 if(!done&&target&&dist(player,target)>40){oval(target.x,target.y,13,13,'#ffffff55',1.5);star(target.x,target.y,9,'white')}
 const walk=target&&dist(player,target)>2&&!done&&waits[tool]<=now

 const size=[73,76,76,82,70][tool]
 oval(player.x,player.y+19,27,8,'#592e384d')
 if(walk)at(player.x,player.y,angle,1,()=>{
  for(let i=-1;i<=1;i++){let u=(now*3+i*.28)%1;line(i*(21-6*u),-49+u*11,i*(17-6*u),-43+u*11,'#fffbe9ee',3)}
 })
 at(player.x,player.y-14-(walk?Math.abs(Math.sin(now*11))*3:0),walk?Math.sin(angle)*.1:0,1,()=>hero(tool,size))
 if(now<palEnd){
  const age=now-replyAt,talking=age<.38
  const hop=reduced.matches?0:talking?Math.abs(Math.sin(age*17))*8:Math.sin(now*6)*1.6
  const tilt=reduced.matches?0:talking?Math.sin(age*26)*.19:Math.sin(now*4)*.06
  const away=pal.x>210?-1:1
  const x=clamp(pal.x+(dist(pal,player)<32?away*31:0),31,389)
  oval(x,pal.y+14,18,5,'#53283944')
  at(x,pal.y-7-hop,tilt,1,()=>hero(5,56))
  if(talking&&!done){
   const bx=clamp(x+away*15,49,371),by=Math.max(81,pal.y-61)
   rect(bx-37,by-14,74,27,13,'#fff9e4',2)
   text(word,bx,by+5,15,'#a91e59')
   star(bx+away*34,by-10,8,gold)
  }
 }
 for(const d of items)if(d.inside&&d.k!==4){
  const x=clamp(d.x+30,27,393),y=Math.max(96,d.y-29)
  rect(x-23,y-14,46,24,10,ink);text('あと'+Math.ceil(d.hp/strength[tool]),x,y+3,13,cream)
 }
 if(waits[tool]>now&&!done){
  const y=Math.max(98,player.y-61)
  rect(player.x-34,y-16,68,25,12,'#aa2744',2)
  text((tool===3&&blocked?'つまり':'満杯')+' '+Math.ceil(waits[tool]-now)+'秒',player.x,y+1,13,'white')
 }
 for(const f of fx){const r=f.age*90;star(f.x+Math.cos(f.a)*r,f.y+Math.sin(f.a)*r,10*(1-f.age*2),f.a>3?'#fff':'#ffdf34')}
 if(!done&&combo>1&&now-lastHit<.8){
  const x=clamp(player.x,65,355),y=Math.max(99,player.y-64)
  rect(x-44,y-16,88,24,12,ink);text(combo+' れんぞく',x,y+1,14,gold)
 }
 if(!done&&level===0&&items.length===total&&!target){
  const x=items[4].x,y=items[4].y+32+Math.sin(now*5)*4
  at(x,y,.3,1,()=>{rect(-8,0,30,26,10,cream,2);rect(-7,-15,9,28,5,cream,2);rect(-12,18,34,10,5,'#25cab9',2)})
 }
 if(cut&&!done)splash()
 if(done)for(let i=0;i<20;i++)star(30+(i*79)%360,106+(i*113)%330,6+5*Math.cos(i+now*7),'#fffbd6')
}
let last=0
function frame(ms){
 const dt=Math.min(.05,(ms-last)*.001);last=ms
 if(!dlg.open){
  now+=dt
  for(let n=Math.ceil(dt*90);n>0;n--)step(dt/Math.ceil(dt*90))
  imitate()
  fx=fx.filter(f=>(f.age+=dt)<.5)
  draw();status()
 }
 requestAnimationFrame(frame)
}

start(unlock)
new ResizeObserver(()=>requestAnimationFrame(resize)).observe(room)
requestAnimationFrame(frame)
