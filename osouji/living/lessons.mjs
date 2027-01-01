// First eight boards share the same floor and GPU buffers.
export const lessons=[
 ['まっすぐ','ゴミの先まで まっすぐ なぞろう！'],
 ['ふた山','左右の山を ひとつずつ タッチ！'],
 ['ジグザグ','ゴミの道を ジグザグに進もう！'],
 ['おてつだい','上のハムちゃんを呼んで 星をおそうじ！'],
 ['重い砂','「重い砂」を押そう！ 赤に変身するよ'],
 ['ふた色','パンくずと砂の山を 赤で吸おう！'],
 ['コードレス','白に変身！ 右はしまで ひとっ走り！'],
 ['おまかせ','オートロボに ハートをまかせよう！']
]
const hills={2:[[-1.05,.64],[1.05,.64]],5:[[-.8,.48]],6:[[-1.07,.92],[.66,.1]]}
export function nearbyHill(n,x,z){
 return hills[n]?.find(([u,v])=>Math.hypot(x-u,z-v)<.45)
}
export function pattern(n){
 let seed=873+n
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const grains=[]
 function dot(x,z,r,pile=null){
  const a=rand()*Math.PI*2,h=r*Math.sqrt(rand())
  grains.push({x:x+h*Math.sin(a),z:z+h*Math.cos(a),pile})
 }
 function line(points,count,width=.13){
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[u,v]=points[j]
   for(let k=0;k<count;k++){
    const t=(k+rand())/count
    dot(x+(u-x)*t,z+(v-z)*t,width)
   }
  }
 }
 function mound(x,z,count,sand=false){
  const pile=sand?[x,z]:null
  for(let k=0;k<count;k++)dot(x,z,sand?.24:.28,pile)
 }
 switch(n){
  case 1:line([[0,1.48],[0,-.65]],100,.16);break
  case 2:for(const p of hills[n])mound(...p,80);break
  case 3:line([[0,1.55],[-1.1,.85],[.95,.17],[-.97,-.57]],72);break
  case 4:{
   const star=Array.from({length:11},(_,j)=>{
    const a=j*Math.PI/5,r=j%2?.43:1.04
    return [Math.sin(a)*r,.59-Math.cos(a)*r]
   })
   line(star,28,.115);break
  }
  case 5:mound(...hills[n][0],144,true);break
  case 6:line([[0,1.58],...hills[n]],88);for(const p of hills[n])mound(...p,100,true);break
  case 7:line([[-.98,1.18],[1.99,1.18],[1.99,-.44],[-.75,-.44]],145,.12);break
  case 8:{
   const heart=Array.from({length:65},(_,j)=>{
    const a=j*Math.PI/32
    return [1.16*Math.sin(a)**3,.36-.07*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))]
   })
   line(heart,9,.14);break
  }
 }
 for(const d of grains){
  if(n===5)d.hero=1
  if(n===4&&d.z<.48)d.hero=5
  if(n===7&&d.x>1.74)d.hero=3
  if(n===8&&d.z<.35)d.hero=4
 }
 return grains
}
