// The toy follows its owner but can take short trips past the legs of furniture.
export function helperPath(free){
 const side=65,offset=32,point=i=>({x:(i%side-offset)/10,z:(Math.floor(i/side)-offset)/10})
 const grid=Array.from({length:side*side},(_,i)=>point(i))
 const valid=grid.map(p=>free(p.x,p.z))
 const prev=new Int16Array(grid.length),queue=new Int16Array(grid.length)
 function line(a,b){
  const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.025)
  for(let j=1;j<=n;j++)if(!free(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
  return true
 }
 function snap(p){
  const center=(Math.round(p.z*10)+offset)*side+Math.round(p.x*10)+offset
  let best=Infinity,id=-1
  for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
   const i=center+y*side+x
   if(!valid[i])continue
   const d=(p.x-grid[i].x)**2+(p.z-grid[i].z)**2
   if(d<best&&line(p,grid[i])){best=d;id=i}
  }
  return id
 }
 return function path(a,b){
  if(line(a,b))return [b]
  const start=snap(a),end=snap(b)
  if(start<0||end<0)return []
  prev.fill(-1);prev[start]=start;queue[0]=start
  let tail=1
  for(let j=0;j<tail&&prev[end]===-1;j++){
   const v=queue[j]
   for(const i of [v-1,v+1,v-side,v+side]){
    if(!valid[i]||prev[i]!==-1||!line(grid[v],grid[i]))continue
    prev[i]=v;queue[tail++]=i
   }
  }
  if(prev[end]===-1)return []
  const route=[b]
  for(let i=end;;i=prev[i]){
   if(line(a,grid[i])){route.push(grid[i]);break}
   if(i===start)return []
   route.push(grid[i])
  }
  return route.reverse()
 }
}
