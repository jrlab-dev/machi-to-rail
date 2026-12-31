import {T,scene,rnd} from './room.mjs'

// Logical cells only control density. Contact and flight are per grain.
export function scatter(free,underFurniture){
 const remaining=[0,0,0],piles=[[-1.86,1.5],[1.87,1.76],[1.85,-1.36]]
 const accepts=(tool,type)=>!type||(type===1?tool===1||tool===2:tool===3||tool===4)
 const total=3600,all=[],flying=[],live=[]
 const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshLambertMaterial(),total)
 grains.instanceMatrix.setUsage(T.DynamicDrawUsage)
 grains.frustumCulled=false;grains.receiveShadow=true;scene.add(grains)
 const v=new T.Object3D(),color=new T.Color()
 const palette=['#743313','#a8410c','#e88719','#fff2c0','#654531','#65702b','#4b4147','#998782']
 for(let row=0;row<6;row++)for(let col=0;col<6;col++){
  const x0=(col-3)*.91,z0=(row-3)*.97+.04
  const spots=Array.from({length:4},()=>[rnd(),rnd()])
  for(let n=0;n<100;n++){
   let x,z
   for(let tries=0;;tries++){
    const [a,b]=spots[n%4],cluster=n<44&&tries<4
    x=x0+.91*(cluster?a+.31*(rnd()+rnd()-1):rnd())
    z=z0+.97*(cluster?b+.31*(rnd()+rnd()-1):rnd())
    if(x>=x0&&x<x0+.91&&z>=z0&&z<z0+.97&&free(x,z))break
    if(tries>2000)throw Error('床の配置を確認してください')
   }
   const kind=Math.floor(rnd()*palette.length),size=.012+rnd()**2*.021
   const type=n<10?1:underFurniture(x,z)?2:0
   if(type===1){
    const [cx,cz]=piles[col%3],a=all.length*2.4,r=.32*Math.sqrt((row*20+Math.floor(col/3)*10+n+.5)/120)
    x=cx+Math.cos(a)*r;z=cz+Math.sin(a)*r
   }
   grains.setColorAt(all.length,color.set(type===1?['#211431','#514164','#935037'][n%3]:type===2?'#a2eaff':palette[kind]))
   all.push({x,z,pile:type===1?piles[col%3]:null,id:all.length,type,rank:n*37%100,size:type===1?.036:type===2?.026:size,angle:rnd()*6.28,aspect:kind===5?2.15:.72+rnd()*.7})
  }
 }
 function place(d,x,y,z,scale){
  v.position.set(x,y,z);v.rotation.set(.17,d.angle,.27)
  const r=d.size*scale
  v.scale.set(r*d.aspect,r*.72,r*.87);v.updateMatrix()
  grains.setMatrixAt(d.id,v.matrix)
 }
 function reset(){
  live.length=flying.length=0
  remaining.fill(0)
  for(const d of all){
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
   if(!accepts(tool,d.type))continue
   if(!d.type&&!d.loose&&d.rank>=power){d.inside=d.loose=true;continue}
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
   if(type!==null&&d.type!==type||tool!==null&&!accepts(tool,d.type))continue
   if(filter&&!filter(d))continue
   if(outside&&d.inside)continue
   const dist=(d.x-p.x)**2+(d.z-p.z)**2
   if(dist<best){best=dist;target=d}
  }
  return target
 }
 function release(){for(const d of live)d.inside=false}
 return {remaining,accepts,release,reset,sweep,draw,closest,total,get left(){return live.length}}
}
