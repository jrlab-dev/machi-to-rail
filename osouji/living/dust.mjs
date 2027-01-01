import {room,rooms,number,simple,tatami,carpet,shoes} from './rooms.mjs?v=balance1'
import {T,scene,rnd} from './room.mjs'

// Logical cells only control density. Contact and flight are per grain.
export function scatter(free,underFurniture){
 const tracks=[[-1.87,2.36],[-1.36,1.61],[-1.73,.86],[1.2,.28],[1.72,1.05],[1.41,1.91]]
 let special=0
 const remaining=[0,0,0],piles=shoes?tracks:[[-1.86,1.5],[1.87,1.76],[1.85,-1.36]]
 const accepts=(tool,type)=>!type||(type===1?tool===1||tool===2:tool===3||tool===4||tool===5)
 const total=36*room.count,all=[],flying=[],live=[]
 const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshLambertMaterial(),total)
 grains.instanceMatrix.setUsage(T.DynamicDrawUsage)
 grains.frustumCulled=false;grains.receiveShadow=true;scene.add(grains)
 const v=new T.Object3D(),color=new T.Color()
 const palette=carpet?['#fff9ed','#edc48c','#a6e9ec','#fff5b5','#fbe9df','#f0cf92'] :['#743313','#a8410c','#e88719','#fff2c0','#654531','#65702b','#4b4147','#998782']
 for(let row=0;row<6;row++)for(let col=0;col<6;col++){
  const x0=(col-3)*.91,z0=(row-3)*.97+.04
  const spots=Array.from({length:4},()=>[rnd(),rnd()])
  for(let n=0;n<room.count;n++){
   let x,z
   for(let tries=0;;tries++){
    const [a,b]=spots[n%4],cluster=n<44&&tries<4
    x=x0+.91*(cluster?a+.31*(rnd()+rnd()-1):rnd())
    z=z0+.97*(cluster?b+.31*(rnd()+rnd()-1):rnd())
    if(x>=x0&&x<x0+.91&&z>=z0&&z<z0+.97&&free(x,z))break
    if(tries>2000)throw Error('床の配置を確認してください')
   }
   const kind=Math.floor(rnd()*palette.length),size=.012+rnd()**2*.021
   if(simple){x*=.75;z=z*.63+.33}
   if(room.id==='tea'){
    // Short trails along the weave, one between the table legs.
    x=(col-2.5+(rnd()-.5)*.96)*(row===2?.15:.8)
    z=[-2.23,-1.56,-.53,.57,1.49,2.33][row]+(rnd()-.5)*.72
    if(!free(x,z)){x*=.72;z=Math.max(z,-2.22)}
   }
   const type=n<room.sand?1:underFurniture(x,z)?2:0
   const pile=type===1?piles[col%piles.length]:null
   if(shoes&&pile){
    // Six shoe soles. Form the heel and tread from removable sand grains.
    const k=row*24+n,j=Math.floor(k/12),a=col%2?.22:-.22
    const w=[.084,.119,.128,.125,.081,.097,.135,.162,.161,.151,.123,.073][j]
    const u=((k%12)/11-.5)*2*w+(rnd()-.5)*.014,v=(j-5.5)*.048+(j<4?-.037:0)+(j>=6?Math.abs(u)*.14:0)
    x=pile[0]+u*Math.cos(a)-v*Math.sin(a);z=pile[1]+u*Math.sin(a)+v*Math.cos(a)
   }else if(type===1){
    const [cx,cz]=piles[col%3],a=all.length*2.4,r=.32*Math.sqrt((row*20+Math.floor(col/3)*10+n+.5)/120)
    x=cx+Math.cos(a)*r;z=cz+Math.sin(a)*r
   }
   // A matted clump on the open strip nearest the left outlet.
   const hero=carpet&&row===4&&col===1?2:null
   if(hero===2){
    const a=n*2.4,r=.29*Math.sqrt(n/room.count)
    x=-1.16+Math.sin(a)*r;z=.62+Math.cos(a)*r
   }
   grains.setColorAt(all.length,color.set(hero===2?['#1c102c','#090912','#52267e'][n%3]:shoes&&pile?['#6c3219','#723920','#472416'][n%3]:type===1?['#211431','#514164','#935037'][n%3]:type===2?'#a2eaff':palette[kind]))
   all.push({x,z,pile,hero,id:all.length,type,rank:hero===2?0:n*37%100,size:hero===2?.041:shoes&&pile?.024:type===1?.036:type===2?.026:size,angle:rnd()*6.28,aspect:shoes&&pile?.92:carpet?2.35:kind===5?2.15:.72+rnd()*.7})
  }
 }
 function place(d,x,y,z,scale){
  v.position.set(x,y,z);v.rotation.set(.17,d.angle,.27)
  const r=d.size*scale
  v.scale.set(r*d.aspect,r*.72,r*.87);v.updateMatrix()
  grains.setMatrixAt(d.id,v.matrix)
 }
 function reset(pattern){
  if(pattern){
   all.length=0
   grains.count=pattern.length
   for(const {x,z,pile,hero} of pattern){
    const id=all.length
    grains.setColorAt(id,color.set(hero===5?'#ffbe04':hero===3?'#00d9ff':hero===4?'#ff2674':pile?['#3b2633','#72381f','#241830'][id%3]:palette[id%palette.length]))
    all.push({x,z,pile,hero,id,type:pile?1:0,rank:0,size:pile?.034:.024+(id%7)*.002,angle:id*2.4,aspect:id%4===0?1.5:1})
   }
   grains.instanceColor.needsUpdate=true
  }
  live.length=flying.length=0
  remaining.fill(0);special=0
  for(const d of all){
   if(d.hero!=null)special++
   remaining[d.type]++
   d.inside=d.loose=false;live.push(d)
   place(d,d.x,d.size*.68,d.z,1)
  }
  grains.instanceMatrix.needsUpdate=true
 }
 function sweep(p,r,power,room,time,tool){
  const helper=tool===5
  let taken=0
  for(let j=live.length-1;j>=0;j--){
   const d=live[j],dist=(p.x-d.x)**2+(p.z-d.z)**2
   if(!helper&&dist>(r+.07)**2)d.inside=false
   if(dist>r*r||(!helper&&d.inside))continue
   if(!accepts(tool,d.type)||d.hero!=null&&d.hero!==tool)continue
   if(!d.type&&!d.loose&&d.rank>=power){d.inside=d.loose=true;continue}
   if(d.hero!=null)special--
   remaining[d.type]--
   d.target=p;d.start=time;flying.push(d)
   live[j]=live[live.length-1];live.pop()
   if(++taken>=room)break
  }
  return taken
 }
 function draw(time){
  if(!flying.length)return
  for(let i=flying.length-1;i>=0;i--){
   const d=flying[i],t=Math.min(1,(time-d.start)/(.155+d.size*2.4)),u=t*t
   const dx=d.target.x-d.x,dz=d.target.z-d.z,bend=.16*Math.sin(Math.PI*t)*(d.id%2?1:-1)
   place(d,d.x+dx*u+dz*bend,.02+.11*Math.sin(t*Math.PI),d.z+dz*u-dx*bend,1-u)
   if(t===1){flying[i]=flying[flying.length-1];flying.pop()}
  }
  grains.instanceMatrix.needsUpdate=true
 }
 function closest(p,outside=false,tool=null,type=null,filter=null){
  let best=Infinity,target
  for(const d of live){
   if(type!==null&&d.type!==type||tool!==null&&(!accepts(tool,d.type)||d.hero!=null&&d.hero!==tool))continue
   if(filter&&!filter(d))continue
   if(outside&&d.inside)continue
   const dist=(d.x-p.x)**2+(d.z-p.z)**2
   if(dist<best){best=dist;target=d}
  }
  return target
 }
 function release(){for(const d of live)d.inside=false}
 return {get special(){return special},remaining,accepts,release,reset,sweep,draw,closest,get total(){return all.length},get left(){return live.length}}
}
