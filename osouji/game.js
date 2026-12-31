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
const ready=team.decode().catch(()=>{})
function hero(i,size){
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
 ['リビング',0,0,'なぞって パンくずを すいこもう！','000000'],
 ['たたみのへや',1,1,'紙パックに かえて、たたみの すきまも！','11111100'],
 ['ふわふわ絨毯',2,2,'サイクロンで からんだ毛を とろう！','222222000'],
 ['どろんこ玄関',3,3,'業務用で おもい どろを ガーッ！','33333300'],
 ['ひろいホール',0,4,'ロボを えらぶと じどうで おそうじ！','000000000000'],
 ['おもちゃのへや',0,0,'おもちゃは タップで おかたづけ！','400040004004'],
 ['ねこのおへや',2,2,'毛と おもちゃを すっきりさせよう！','224020422024'],
 ['あめのひ',3,3,'どろと パンくずが いっぱい！','303403003303'],
 ['おとまり会',4,1,'たたみと 絨毯で つかいわけよう！','120412041234'],
 ['おおそうじ',4,4,'ぜんぶの ゆかを ピカピカに！','1203124312031204']
]
const key='osouji.hero.v1',dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
let unlock=0
try{unlock=clamp(parseInt(localStorage.getItem(key))||0,0,levels.length-1)}catch{}
let level,items,total,tool,player,pal,target,charge,bag,fx,done,now=0,advice='',until=0,trained,angle=0,ac,sound=false,keys=new Set(),pointer=null,combo=0,lastHit=-5
function beep(f,d=.09){
 if(!sound||!ac)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.35,t+d)
 g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(ac.destination);o.start();o.stop(t+d)
}
$('#audio').onclick=()=>{try{ac??=new AudioContext();ac.resume();sound=!sound;$('#audio').textContent=sound?'音 ON':'音 OFF';beep(550)}catch{}}
await ready
const buttons=names.map((name,i)=>{
 const b=document.createElement('button'),icon=document.createElement('canvas')
 icon.width=144;icon.height=116;c=icon.getContext('2d');at(72,58,0,1,()=>hero(i,115))
 b.append(icon,name);$('.tools').append(b);b.onclick=()=>select(i);return b
})
function hint(msg,d=2){advice=msg;until=now+d}
function select(i){
 if(done||buttons[i].disabled)return
 if(tool===i&&i===1&&bag>=6){bag=0;hint('紙パックを こうかんしたよ！');beep(730);return}
 tool=i;target=null;trained||=i===levels[level][2];until=0
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));beep(360+i*50)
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
 dlg.close();level=n;done=false;trained=false;target=null;charge=100;bag=0;fx=[];combo=0;angle=0;lastHit=-5
 trail.length=0;player={x:210,y:377};pal={x:260,y:413}
 const [title,type,lesson,,pattern]=levels[n]
 let counts=[0,0,0,0,0]
 items=Array.from(pattern,(ch,j)=>{
  const k=+ch,m=counts[k]++,cols=pattern.length<=9?3:4
  let x=65+(j%cols)*(290/(cols-1))+Math.sin(j*9+n)*12,y=132+Math.floor(j/cols)*(pattern.length<=6?115:88)+Math.cos(j*4+n)*13
  if(type===4&&k>0){let q=k===4?0:k;x=(q>1?254:64)+(m%2)*90;y=(q===1||q===2?124:308)+Math.floor(m/2)*84}
  if(type===4&&!k){x=109+(m%2)*190;y=166+Math.floor(m/2)*184}
  return {x,y,k,j,life:1}
 })
 total=items.length
 buddy.lastChild.textContent=['ぼくは ポコ！ うしろを ついていくよ','ふくろが いっぱいなら もう１回 おしてね','毛が いっぱいでも パワーが おちないよ','ゆっくりだけど ひろく すいこむよ','パンくずは ロボに おまかせ！','ほしの つみきは タップで おかたづけ','ぼくも パンくずを すいこめるよ！','どろには あおの そうじきだよ','そうじきは いつでも かえられるよ','さいごの おへや！ いっしょに がんばろう'][n]
 $('#stage').textContent=(n+1)+' / '+levels.length+'　'+title
 buttons.forEach((b,i)=>{b.disabled=i>n;b.title=b.disabled?(i+1)+'面から':''})
 select(n>0&&n<5?n-1:lesson);resize();status()
}
function status(){
 let p=Math.round((total-items.length)/total*100)
 if($('#score').textContent!==p+'%'){$('#bar').value=p;$('#score').textContent=p+'%'}
 let message=levels[level][3]
 if(trained&&level<5)message=['なぞって パンくずを すいこもう！','たたみの ごみを なぞろう！','毛の かたまりを なぞろう！','どろの 足あとを なぞろう！','おまかせ中！ あいぼうも おてつだい'][level]
 if(tool===4&&trained)message=items.some(d=>d.k===0)?'じどうで パンくずを おそうじ中！':'のこった ごみに あう そうじきを えらぼう！'
 if(now<until)message=advice
 if(items.length&&items.every(d=>!d.k)&&level>0&&tool!==4)message='あとは パンくずだけ！'
 if(items.length&&items.every(d=>d.k===4))message='ほしの つみきを タップ！'
 if(tool===0)message=(charge<20?'とまって じゅうでん！':message)+' 🔋'+Math.ceil(charge)+'%'
 if(tool===1)message=bag>=6?'紙パックを もういちど おして こうかん！':message+'  '+bag+'/6'
 if(done)message='ピカピカ！'
 if($('#tip').textContent!==message)$('#tip').textContent=message
}
function collect(d){
 items.splice(items.indexOf(d),1);combo=now-lastHit<1.15?combo+1:1;lastHit=now
 beep(480+Math.min(8,combo)*52)
 for(let j=0;j<10;j++)fx.push({x:d.x,y:d.y,a:j*.63,age:0})
 if(!items.length){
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
 if(first&&toy){collect(toy);return}
 target={x:clamp(x,39,381),y:clamp(y,105,427)}
}
board.onpointerdown=e=>{if(!done&&e.isPrimary){pointer=e.pointerId;board.setPointerCapture(pointer);point(e,true)}}
board.onpointermove=e=>{if(!done&&e.pointerId===pointer)point(e,false)}
board.onpointerup=board.onpointercancel=()=>pointer=null
onkeydown=e=>{
 if(dlg.open||done)return
 if(/^Arrow/.test(e.key)){e.preventDefault();keys.add(e.key);target=null}
 if(/^[1-5]$/.test(e.key))select(+e.key-1)
 if(e.key===' '&&document.activeElement===document.body){e.preventDefault();const toy=items.find(d=>d.k===4&&dist(d,player)<52);if(toy)collect(toy)}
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
 const dx=keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=keys.has('ArrowDown')-keys.has('ArrowUp')
 if(dx||dy)target={x:clamp(player.x+dx*40,39,381),y:clamp(player.y+dy*40,105,427)}
 if(tool===4){
  const next=items.filter(d=>!d.k).sort((a,b)=>dist(a,player)-dist(b,player))[0]
  if(next)target={x:next.x,y:next.y}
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
 if(dist(pal,player)>51)move(pal,player,Math.min(360*dt,dist(pal,player)-51))
 for(const d of [...items]){
  let r=dist(player,d),buddy=!d.k&&dist(pal,d)<23
  if(!buddy&&r>[48,47,54,62,37][tool])continue
  if(d.k===4){hint('おもちゃを タップして しまおう！',.8);continue}
  if(d.k&&tool!==d.k){hint(['','すきまは 紙パック！','毛は サイクロン！','どろは 業務用！'][d.k],.75);continue}
  if(!buddy&&tool===1&&bag>=6)continue
  const dest=buddy?pal:player
  d.life-=dt*(d.k?5:9);move(d,dest,dt*290)
  if(d.life<=0||dist(d,dest)<6){if(tool===1&&!buddy)bag++;collect(d)}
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
function draw(){
 c.drawImage(bg,0,0,W,H)
 while(trail.length&&now-trail[0].t>.55)trail.shift()
 for(const s of trail){
  c.globalAlpha=.55-(now-s.t)
  oval(s.x,s.y,19,19,'#fffcda66')
  star(s.x+13*Math.sin(s.t*32),s.y+9*Math.cos(s.t*21),7,'white')
 }
 c.globalAlpha=1
 for(const d of items)dirt(d)
 if(!done&&target&&dist(player,target)>40){oval(target.x,target.y,13,13,'#ffffff55',1.5);star(target.x,target.y,9,'white')}
 const walk=target&&dist(player,target)>2&&!done
 oval(pal.x,pal.y+13,15,5,'#53283944')
 at(pal.x,pal.y-3+Math.sin(now*6)*1.5,Math.sin(now*4)*.07,1,()=>hero(5,40))
 const size=[73,76,76,82,70][tool]
 oval(player.x,player.y+19,27,8,'#592e384d')
 if(walk)at(player.x,player.y,angle,1,()=>{
  for(let i=-1;i<=1;i++){let u=(now*3+i*.28)%1;line(i*(21-6*u),-49+u*11,i*(17-6*u),-43+u*11,'#fffbe9ee',3)}
 })
 at(player.x,player.y-14-(walk?Math.abs(Math.sin(now*11))*3:0),walk?Math.sin(angle)*.1:0,1,()=>hero(tool,size))
 for(const f of fx){const r=f.age*90;star(f.x+Math.cos(f.a)*r,f.y+Math.sin(f.a)*r,10*(1-f.age*2),f.a>3?'#fff':'#ffdf34')}
 if(!done&&combo>1&&now-lastHit<.8){
  const x=clamp(player.x,65,355),y=Math.max(99,player.y-64)
  rect(x-44,y-16,88,24,12,ink);text(combo+' れんぞく',x,y+1,14,gold)
 }
 if(!done&&level===0&&items.length===total&&!target){
  const x=items[4].x,y=items[4].y+32+Math.sin(now*5)*4
  at(x,y,.3,1,()=>{rect(-8,0,30,26,10,cream,2);rect(-7,-15,9,28,5,cream,2);rect(-12,18,34,10,5,'#25cab9',2)})
 }
 if(done)for(let i=0;i<20;i++)star(30+(i*79)%360,106+(i*113)%330,6+5*Math.cos(i+now*7),'#fffbd6')
}
let last=0
function frame(ms){
 const dt=Math.min(.05,(ms-last)*.001);last=ms
 if(!dlg.open){
  now+=dt
  for(let n=Math.ceil(dt*90);n>0;n--)step(dt/Math.ceil(dt*90))
  fx=fx.filter(f=>(f.age+=dt)<.5)
  draw();status()
 }
 requestAnimationFrame(frame)
}
const buddy=document.createElement('div')
buddy.id='buddy'
buddy.innerHTML='<canvas width="104" height="104"></canvas><span></span>'
room.before(buddy)
c=buddy.firstChild.getContext('2d');at(52,52,0,1,()=>hero(5,102))
start(unlock)
new ResizeObserver(()=>requestAnimationFrame(resize)).observe(room)
requestAnimationFrame(frame)
