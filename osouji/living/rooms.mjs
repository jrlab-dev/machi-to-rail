// Each board is a separate, shareable URL. Only construct the chosen floor.
export const rooms=[
 {id:'simple',name:'シンプル',count:30,sand:0,tip:'床をなぞろう！ 軽いゴミは一度でOK',detail:'広い板の間で、掃除機の動かし方を練習。'},
 {id:'tea',name:'お茶の間',count:36,sand:0,tip:'横になぞって 座卓の下は「家具の下」！',detail:'おやつの食べこぼし。白で座卓の下まで吸おう。'},
 {id:'tatami',name:'畳',count:55,sand:0,tip:'畳の目にそって 左右になぞろう！',detail:'横に吸うとよく取れるよ。座卓の下は白かロボ。'},
 {id:'carpet',name:'絨毯',count:68,sand:0,tip:'毛がからむよ！ 同じ道を行ったり来たり',detail:'ふわふわの毛を往復で。黒なら一度で吸えるよ。'},
 {id:'shoes',name:'土足',count:85,sand:24,tip:'くつの跡は 赤か黒で吸い取ろう！',detail:'玄関に砂の足跡がいっぱい。左右の電源を使おう。'},
 {id:'living',name:'リビング',count:100,sand:10,tip:'青は最初が強い！ 赤は吸う力がずっと同じ',detail:'砂の山と家具の下。みんなで力を合わせよう。'}
]
export const room=rooms.find(r=>r.id===new URLSearchParams(location.search).get('stage'))||rooms.at(-1)
export const number=rooms.indexOf(room)+1
export const simple=room.id==='simple',tatami=room.id==='tatami'||room.id==='tea',carpet=room.id==='carpet',shoes=room.id==='shoes'
export function surface(c){
 let seed=73
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const diamond=(x,y,r,color)=>{
  c.save();c.translate(x,y);c.rotate(Math.PI/4);box(color,-r,-r,2*r,2*r);c.restore()
 }
 if(tatami){
  for(let row=0;row<4;row++)for(let col=0;col<2;col++){
   const x=col*768,y=row*384
   box((row+col)%2?'#b9be74':'#c7c981',x,y,768,384)
   for(let i=0;i<384;i+=4){
    box(rand()<.5?'#83894583':'#928a4277',x,y+i,768,1.55)
    box('#fff7b45c',x,y+i+2,768,1)
    for(let j=0;j<768;j+=21){
     const u=x+j+(i%8?3:0)
     box('#53552942',u,y+i,1.5,4);box('#ffef9b50',u+2,y+i,2,4)
    }
   }
   for(const u of [x,x+750]){
    box('#163f3d',u,y,18,384);box('#739865',u+1,y,1,384);box('#739865',u+16,y,1,384)
    for(let i=8;i<384;i+=16){diamond(u+9,y+i,5,'#90a351');diamond(u+9,y+i,3,'#245343')}
   }
   box('#535938',x,y,768,5);box('#e9e4a4',x,y+5,768,3)
  }
 }else if(carpet){
  box('#a13852',0,0,1536,1536)
  for(const [d,w,col] of [[22,12,'#efb573'],[41,56,'#4e2946'],[102,6,'#fed996'],[119,5,'#662440']]){
   c.strokeStyle=col;c.lineWidth=w;c.strokeRect(d+w/2,d+w/2,1536-2*d-w,1536-2*d-w)
  }
  for(let side=0;side<4;side++){
   for(let j=68;j<1460;j+=70){
    diamond(j,69,18,'#f2b96e');diamond(j,69,11,'#a33751');diamond(j,69,5,'#ffe5ae')
    diamond(j+35,69,6,'#8cc9b2')
   }
   c.translate(1536,0);c.rotate(Math.PI/2)
  }
  for(let i=0;i<9;i++)for(let j=0;j<9;j++){
   const x=192+i*144,y=192+j*144
   diamond(x,y,46,'#ffffff11');diamond(x,y,42,'#a13852');diamond(x,y,8,'#f9b88552')
  }
  for(let i=0;i<125000;i++)box(rand()>.5?'#ffe5cc26':'#25002230',rand()*1536,rand()*1536,1+rand()*2,2+rand()*6)
 }else{
  box('#435865',0,0,1536,1536)
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*192,y=j*192
   box('#e3eef1',x+2,y+2,188,188)
   box((i+j)%2?'#9cb7bc':'#b7ced0',x+4,y+4,186,186)
   box('#415b6a66',x+4,y+187,186,3)
   for(let n=0;n<260;n++)box(rand()>.5?'#fff6':'#334c622b',x+5+rand()*180,y+4+rand()*180,rand()*4,rand()*3)
  }
  for(let x=192;x<1536;x+=192)for(let y=192;y<1536;y+=192){
   diamond(x,y,13,'#eff9ec');diamond(x,y,10,'#386078')
  }
 }
 const sun=c.createLinearGradient(0,0,400,1400)
 sun.addColorStop(0,'#39261466');sun.addColorStop(.5,'#fff7c220');sun.addColorStop(1,'#ffeab600')
 box(sun,0,0,1536,1536)
 c.transform(1,0,.35,1,0,0)
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)box('#fff3bc21',55+i*213,100+j*345,195,320)
}
