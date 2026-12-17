// All coordinates and collision geometry remain in the moving ship's local frame.
export const eyeHeight=1.55,bodyRadius=.28;
const cell=12,key=(x,z)=>`${Math.floor(x/cell)},${Math.floor(z/cell)}`;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function heightAt(t,x,z){
  const [a,b,c]=t,den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
  if(Math.abs(den)<1e-8)return null;
  const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den;
  const v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den;
  return u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7?u*a[1]+v*b[1]+(1-u-v)*c[1]:null;
}
function heapQueue(){
  const heap=[];
  return {get size(){return heap.length;},
    push(e){heap.push(e);let c=heap.length-1;while(c){const p=(c-1)>>1;if(heap[p][0]<=heap[c][0])break;[heap[p],heap[c]]=[heap[c],heap[p]];c=p;}},
    pop(){const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let c=0;for(;;){const l=c*2+1,r=l+1;let m=c;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===c)break;[heap[m],heap[c]]=[heap[c],heap[m]];c=m;}}return top;}};
}
export function createDeckNavigation(root,T,layout,aircraft=[]){
  // Use the actual visible near geometry, with the root transform cancelled.
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(),grid=new Map(),solids=[],floors=[];
  function insert(item,x0,x1,z0,z1){
    for(let x=Math.floor(x0/cell);x<=Math.floor(x1/cell);x++)for(let z=Math.floor(z0/cell);z<=Math.floor(z1/cell);z++){
      const k=`${x},${z}`;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(item);
    }
  }
  const instance=new T.Matrix4();
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.userData.poolSurface||mesh.userData.deckLight||/西東ロビーの可動ガラス戸/.test(mesh.name))return;
    // Moving lift and belt surfaces are visited through the existing guided sequence.
    let ancestor=mesh;
    while(ancestor&&ancestor!==root){if(/塔のガラスエレベーター/.test(ancestor.name))return;ancestor=ancestor.parent;}
    const g=mesh.geometry;g.computeBoundingBox();
    for(let n=0;n<(mesh.isInstancedMesh?mesh.count:1);n++){
      const m=inverse.clone().multiply(mesh.matrixWorld);
      if(mesh.isInstancedMesh){mesh.getMatrixAt(n,instance);m.multiply(instance);}
      const bounds=g.boundingBox.clone().applyMatrix4(m);
      if(bounds.max.y<layout.deck-.1||bounds.min.y>layout.deck+5)continue;
      if(/^(Box|Cylinder|Icosahedron)Geometry$/.test(g.type)){
        const s={inverse:m.clone().invert(),bounds,local:g.boundingBox.clone(),type:g.type};solids.push(s);
        insert({solid:s},bounds.min.x-1,bounds.max.x+1,bounds.min.z-1,bounds.max.z+1);
      }
      const vertices=g.attributes.position,idx=g.index;
      for(let i=0;i<(idx?.count??vertices.count);i+=3){
        const t=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(vertices,idx?idx.getX(i+j):i+j).applyMatrix4(m).toArray());
        const ys=t.map(v=>v[1]);
        if(Math.max(...ys)>layout.deck+3.2||Math.min(...ys)<layout.deck-.1)continue;
        const normal=new T.Vector3().subVectors(new T.Vector3(...t[1]),new T.Vector3(...t[0])).cross(new T.Vector3().subVectors(new T.Vector3(...t[2]),new T.Vector3(...t[0]))).normalize();
        if(normal.y<.65)continue;
        floors.push(t);const xs=t.map(v=>v[0]),zs=t.map(v=>v[2]);
        insert({floor:t},Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs));
      }
    }
  });
  const point=new T.Vector3();
  function insideDeck(x,z){
    const stations=layout.hull;
    if(x<stations[0][0]+1||x>stations.at(-1)[0]-1)return false;
    for(let i=1;i<stations.length;i++)if(x<=stations[i][0]){
      const [a,aw]=stations[i-1],[b,bw]=stations[i];
      return Math.abs(z)<aw+(bw-aw)*(x-a)/(b-a)-1;
    }
    return false;
  }
  function water(x,z){
    const p=layout.pool;
    const rz=z<p.z&&p.bay?p.bay.rz:p.rz;
    return ((x-p.x)/(p.rx+bodyRadius))**2+((z-p.z)/(rz+bodyRadius))**2<1;
  }
  function floor(x,z,previous=layout.deck){
    if(!insideDeck(x,z)||water(x,z))return null;
    let y=layout.deck;
    for(const o of grid.get(key(x,z))||[])if(o.floor){const h=heightAt(o.floor,x,z);if(h!==null&&h<=previous+.24&&h>y)y=h;}
    return Math.abs(y-previous)>.24?null:y;
  }
  function blocked(x,z,y){
    if(!insideDeck(x,z)||water(x,z))return true;
    for(const o of grid.get(key(x,z))||[]){
      const s=o.solid;if(!s||s.bounds.max.y<=y+.24||s.bounds.min.y>=y+1.8)continue;
      // An expanded local box is conservative for curved trunks and sloping beams.
      const e=s.inverse.elements,r=bodyRadius;
      for(const h of [.28,.85,1.5]){
        point.set(x,y+h,z).applyMatrix4(s.inverse);
        const padding=[Math.hypot(e[0],e[4],e[8])*r,Math.hypot(e[1],e[5],e[9])*r,Math.hypot(e[2],e[6],e[10])*r];
        if(['x','y','z'].every((k,i)=>point[k]>=s.local.min[k]-padding[i]&&point[k]<=s.local.max[k]+padding[i]))return true;
      }
    }
    for(const a of aircraft)if(Math.abs(x-a.x)<a.rx+bodyRadius&&Math.abs(z-a.z)<a.rz+bodyRadius)return true;
    return false;
  }
  function valid(x,z,y=layout.deck){const h=floor(x,z,y);return h!==null&&!blocked(x,z,h);}
  // 行き先へ歩く道順（2026-12-17）。一瞬で場所を切り替えず歩いて向かうため。
  // 1m格子のA*で、歩ける床と壁を本物の当たり判定で確かめる。そのあと見通せる点を飛ばし、曲がり角だけを残す。
  function clear(a,b){
    const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/.2));let y=a.y;
    for(let k=1;k<=n;k++){const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n,h=floor(x,z,y);if(h===null||blocked(x,z,h))return false;y=h;}
    return true;
  }
  // 行き先から逆に、道のりで length m の所までだけ広げる。そこまでの点のうち今いる所にいちばん近い点から歩き始める
  // （遠い行き先は「途中から」歩くので、全部の道順は要らない。遠回りしかない行き先でも速い）
  function* approach(from,to,length=80){
    const g=v=>Math.round(v),id=(i,j)=>(i+4000)*8000+(j+4000),cache=new Map();
    const stand=(i,j,prev)=>{const k=id(i,j);if(cache.has(k))return cache.get(k);const h=floor(i,j,prev),v=h!==null&&!blocked(i,j,h)?h:null;cache.set(k,v);return v;};
    const ti=g(to.x),tj=g(to.z),startY=floor(ti,tj,to.y)??to.y,start={i:ti,j:tj,y:startY,cost:0,parent:null};
    const nodes=new Map([[id(ti,tj),start]]),queue=heapQueue();queue.push([0,start]);let best=null,score=Infinity,far=start,count=0;
    while(queue.size){
      if(++count%3000===0)yield;
      const n=queue.pop()[1];if(n.done)continue;n.done=true;
      if(n.cost>far.cost)far=n;
      if(n.cost>=length-8){const d=Math.hypot(n.i-from.x,n.j-from.z);if(d<score){score=d;best=n;}continue;}
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        const i=n.i+di,j=n.j+dj,y=stand(i,j,n.y);if(y===null)continue;
        if(di&&dj&&(stand(n.i+di,n.j,n.y)===null||stand(n.i,n.j+dj,n.y)===null))continue;
        if(!clear({x:n.i,y:n.y,z:n.j},{x:i,z:j}))continue;// 間を0.2mおきに確かめる（細い縁石を飛び越えない）
        const cost=n.cost+(di&&dj?Math.SQRT2:1),k=id(i,j),old=nodes.get(k);
        if(old&&(old.done||old.cost<=cost))continue;
        const node={i,j,y,cost,parent:n};nodes.set(k,node);queue.push([cost,node]);
      }
    }
    best??=far;
    const path=[];for(let n=best;n;n=n.parent)path.push({x:n.i,y:n.y,z:n.j});
    path[path.length-1]={x:to.x,y:to.y??startY,z:to.z};
    const out=[path[0]];let a=0;
    while(a<path.length-1){yield;let b=a+1;for(let c=Math.min(path.length-1,a+40);c>a+1;c--)if(clear(path[a],path[c])){b=c;break;}out.push(path[b]);a=b;}
    return out;
  }
  function* search(from,to,limit=150000){
    const g=v=>Math.round(v),id=(i,j)=>(i+4000)*8000+(j+4000),cache=new Map();
    const stand=(i,j,prev)=>{const k=id(i,j);if(cache.has(k))return cache.get(k);const h=floor(i,j,prev),v=h!==null&&!blocked(i,j,h)?h:null;cache.set(k,v);return v;};
    const si=g(from.x),sj=g(from.z),ti=g(to.x),tj=g(to.z),start=id(si,sj);
    const W=1.6;// 近道を少し譲って探す範囲を大きく減らす（遠回りは最大でも6割増しまで）
    const nodes=new Map([[start,{i:si,j:sj,y:from.y,cost:0,parent:null}]]),heap=[[W*Math.hypot(ti-si,tj-sj),start]];
    const push=e=>{heap.push(e);let c=heap.length-1;while(c){const p=(c-1)>>1;if(heap[p][0]<=heap[c][0])break;[heap[p],heap[c]]=[heap[c],heap[p]];c=p;}};
    const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let c=0;for(;;){const l=c*2+1,r=l+1;let m=c;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===c)break;[heap[m],heap[c]]=[heap[c],heap[m]];c=m;}}return top;};
    let found=null,count=0;
    while(heap.length&&count++<limit){
      if(count%3000===0)yield;
      const [,k]=pop(),n=nodes.get(k);if(n.done)continue;n.done=true;
      if(Math.abs(n.i-to.x)<=1.5&&Math.abs(n.j-to.z)<=1.5&&clear({x:n.i,y:n.y,z:n.j},to)){found=n;break;}
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        const i=n.i+di,j=n.j+dj,y=stand(i,j,n.y);if(y===null)continue;
        if(di&&dj&&(stand(n.i+di,n.j,n.y)===null||stand(n.i,n.j+dj,n.y)===null))continue;
        if(!clear({x:n.i,y:n.y,z:n.j},{x:i,z:j}))continue;// 間を0.2mおきに確かめる（細い縁石を飛び越えない）
        const cost=n.cost+(di&&dj?Math.SQRT2:1),key2=id(i,j),old=nodes.get(key2);
        if(old&&(old.done||old.cost<=cost))continue;
        nodes.set(key2,{i,j,y,cost,parent:n});push([cost+W*Math.hypot(ti-i,tj-j),key2]);
      }
    }
    search.expanded=count;
    if(!found)return null;
    const path=[{x:to.x,y:to.y??found.y,z:to.z}];
    for(let n=found;n;n=n.parent)path.unshift({x:n.i,y:n.y,z:n.j});
    path[0]={x:from.x,y:from.y,z:from.z};
    // 見通せる範囲（最大40m）は1本の直線にする
    const out=[path[0]];let a=0;
    while(a<path.length-1){
      yield;
      let b=a+1;
      for(let c=Math.min(path.length-1,a+40);c>a+1;c--)if(clear(path[a],path[c])){b=c;break;}
      out.push(path[b]);a=b;
    }
    return out;
  }
  // route という名前にしない：床を押して歩く goTo が navigation.route を使う作りのため、押した時の動きは今のまま（まっすぐ）にする
  function findRoute(from,to){const it=search(from,to);let r;while(!(r=it.next()).done);return r.value;}
  // 1回に slice ミリ秒だけ探して、あとは次の機会に回す（遠い行き先でも画面を止めない）
  function routeAsync(from,to,slice=8,way=search){
    const it=way(from,to);
    return new Promise(done=>{const run=()=>{const t=performance.now();for(;;){const r=it.next();if(r.done)return done(r.value);if(performance.now()-t>slice)return setTimeout(run,0);}};run();});
  }
  // 道順の始めから distance m の地点（床に沿って高さも合わせる）と、そこから先の道順
  function along(path,distance){
    let left=distance;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],d=Math.hypot(b.x-a.x,b.z-a.z);
      if(left>d){left-=d;continue;}
      const n=Math.max(1,Math.ceil(left/.3));let y=a.y,x=a.x,z=a.z;
      for(let k=1;k<=n;k++){x=a.x+(b.x-a.x)*left/d*k/n;z=a.z+(b.z-a.z)*left/d*k/n;const h=floor(x,z,y);if(h!==null)y=h;}
      return [{x,y,z},...path.slice(i)];
    }
    return [path.at(-1)];
  }
  const approachAsync=(from,to,slice=8)=>routeAsync(from,to,slice,approach);
  return {floor,blocked,valid,findRoute,routeAsync,approachAsync,along,layout,stats:{solids:solids.length,floors:floors.length},
    move(p,dx,dz){
      const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));let out={...p};
      const tryMove=(x,z)=>{const y=floor(x,z,out.y);if(y!==null&&!blocked(x,z,y)){out={x,y,z};return true;}return false;};
      for(let i=0;i<steps;i++)if(!tryMove(out.x+dx/steps,out.z+dz/steps)){
        tryMove(out.x+dx/steps,out.z);tryMove(out.x,out.z+dz/steps);
      }
      return out;
    }};
}
// Quick destinations for the free walk. Each spot is searched outward from its
// nominal point until a floor the walker may stand on is found (never a wall or water).
export const deckDestinations=[
  {key:'gate',label:'乗り場',x:-410,z:38,levels:[90.105],yaw:0},
  {key:'park',label:'公園',x:200,z:80,levels:[90.105,90.3],yaw:-Math.PI/2},
  {key:'pool',label:'プール',x:900,z:86,levels:[90.105,90.3],yaw:0},
  {key:'cafe',label:'渚カフェ',x:838.1,z:67.9,levels:[90.3],yaw:-.235,pitch:.093},
  {key:'west',label:'西のビル',x:-364,z:17,levels:[90.105,90.62],yaw:0},
  {key:'east',label:'東のビル',x:76,z:10.5,levels:[90.105,90.62],yaw:0},
  {key:'tower',label:'塔の乗り場',x:-125,z:-77,levels:[93.05],yaw:0}
];
export function findDestination(navigation,key){
  const spot=deckDestinations.find(d=>d.key===key);if(!spot)return null;
  const free=(x,z)=>{
    for(const level of spot.levels){
      const y=navigation.floor(x,z,level);if(y===null||navigation.blocked(x,z,y))continue;
      // Leave room to step away in at least two directions (not wedged between walls).
      const open=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dz])=>{const p=navigation.move({x,y,z},dx*.8,dz*.8);return Math.hypot(p.x-x,p.z-z)>.7;}).length;
      if(open>=2)return {x,y,z};
    }
    return null;
  };
  for(let r=0;r<=14;r+=.5)for(let i=0,n=Math.max(1,Math.round(r*2*Math.PI/.5));i<n;i++){
    const a=i*2*Math.PI/n,p=free(spot.x+r*Math.cos(a),spot.z+r*Math.sin(a));
    if(p)return {...p,yaw:spot.yaw,pitch:spot.pitch??0,label:spot.label};
  }
  return null;
}
export function createDeckWalk(navigation){
  let active=false,suspended=false,position=null,yaw=0,pitch=0,running=false,target=null,guide=null;// guide＝行き先へ案内して歩いている間 {speed,facing}
  const keys=new Set();let stick={x:0,z:0};
  // The deck collision grid stays dry. Only an explicit choice at the rim
  // switches to this separate, ship-local swimming area.
  const pool=navigation.layout?.pool;
  let swim=null;
  function atPool(){
    if(!pool||!active||suspended||swim)return false;
    return Math.hypot((position.x-pool.x)/(pool.rx+7),(position.z-pool.z)/(pool.rz+7))<=1;
  }
  // A nested family of ellipses spans the channel. The lane is 0 at the
  // beach and 1 at the deck. Leave enough room for the camera on both sides.
  const laneMin=.105,laneMax=.90;
  function axes(lane){
    return [pool.innerX+(pool.rx-pool.innerX)*lane,pool.innerZ+(pool.rz-pool.innerZ)*lane];
  }
  function riverPoint(a,lane){
    const [rx,rz]=axes(lane);
    return {x:pool.x+rx*Math.cos(a),y:pool.level,z:pool.z+rz*Math.sin(a)};
  }
  function channel(x,z){
    let low=laneMin,high=laneMax;
    for(let i=0;i<18;i++){
      const mid=(low+high)/2,[rx,rz]=axes(mid);
      if((x/rx)**2+(z/rz)**2>1)low=mid;else high=mid;
    }
    const lane=(low+high)/2,[rx,rz]=axes(lane);
    return {a:Math.atan2(z/rz,x/rx),lane};
  }
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function along(a,lane,metres){
    const [rx,rz]=axes(lane);
    const rate=t=>Math.hypot(rx*Math.sin(t),rz*Math.cos(t));
    return a+metres/rate(a+metres*.5/rate(a));
  }
  function heading(a,lane){
    const [rx,rz]=axes(lane),t=along(a,lane,1.65);
    return Math.atan2(rx*Math.sin(t),-rz*Math.cos(t));
  }
  function enterPool(){
    if(!atPool())return false;
    const a=Math.atan2((position.z-pool.z)/pool.rz,(position.x-pool.x)/pool.rx),lane=.72;
    swim={a,lane,dive:0,diving:false,time:0,stroke:0,vx:0,vz:0,fast:false,from:position};
    position=riverPoint(a,lane);yaw=heading(a,lane);pitch=-.10;
    target=null;keys.clear();stick={x:0,z:0};
    return true;
  }
  function leavePool(){
    if(!swim)return false;
    const angle=Math.atan2((position.z-pool.z)/pool.rz,(position.x-pool.x)/pool.rx);
    // Prefer a clear part of the nearest rim, away from loungers and umbrellas.
    let best=null,dist=Infinity;
    for(let i=0;i<144;i++){
      const a=angle+i*Math.PI/72;
      for(const r of [1.15,2.2,3.4]){
        const x=pool.x+(pool.rx+r)*Math.cos(a),z=pool.z+(pool.rz+r)*Math.sin(a);
        const d=Math.hypot(x-position.x,z-position.z);
        if(d>=dist||!navigation.valid(x,z,pool.level))continue;
        best={x,y:navigation.floor(x,z,pool.level),z};dist=d;
      }
    }
    best??=swim.from;
    return this.teleport(best,Math.atan2(best.x-pool.x,best.z-pool.z));
  }
  function paddle(dt,dx,dz,speed){
    const before=heading(swim.a,swim.lane);
    swim.time+=dt;
    const goal=swim.diving&&swim.time>=.72?1:0;
    swim.dive+=clamp(goal-swim.dive,-dt/.86,dt/.86);
    const k=1-Math.exp(-5*dt);
    swim.vx+=(dx*speed-swim.vx)*k;swim.vz+=(dz*speed-swim.vz)*k;
    if(target){
      // A tap follows the bend instead of taking a chord through the island.
      const diff=wrap(target.a-swim.a);
      const downstream=diff>=0||diff<-Math.PI*.5;
      const step=along(swim.a,swim.lane,(pool.current+(downstream?speed:-speed))*dt)-swim.a;
      swim.a=step*diff>=0&&Math.abs(diff)<=Math.abs(step)?target.a:swim.a+step;
      const [rx,rz]=axes(1),[ix,iz]=axes(0);
      const span=Math.hypot((rx-ix)*Math.cos(swim.a),(rz-iz)*Math.sin(swim.a));
      swim.lane+=clamp(target.lane-swim.lane,-speed*dt/span,speed*dt/span);
      if(Math.abs(wrap(target.a-swim.a))<.0001&&Math.abs(target.lane-swim.lane)<.001)target=null;
    }else{
      swim.a=along(swim.a,swim.lane,pool.current*dt);
      if(Math.hypot(swim.vx,swim.vz)>.002){
        const p=riverPoint(swim.a,swim.lane);
        const q=channel(p.x+swim.vx*dt-pool.x,p.z+swim.vz*dt-pool.z);
        swim.a=q.a;swim.lane=q.lane;
      }else swim.lane+=(.5-swim.lane)*(1-Math.exp(-dt*.23));
    }
    swim.a=wrap(swim.a);
    yaw+=wrap(heading(swim.a,swim.lane)-before);
    swim.stroke+=Math.hypot(swim.vx,swim.vz)*dt*3.1;
    position=riverPoint(swim.a,swim.lane);
  }
  function start(at={x:-410,y:navigation.layout.deck+.105,z:38}){
    if(!navigation.valid(at.x,at.z,at.y))return false;
    swim=null;active=true;suspended=false;position={...at,y:navigation.floor(at.x,at.z,at.y)};target=null;keys.clear();stick={x:0,z:0};return true;
  }
  return {start,atPool,enterPool,leavePool,
    toggleDive(){if(!swim||!active||suspended)return false;swim.diving=!swim.diving;return true;},
    get diving(){return !!swim?.diving;},
    get bottom(){return pool?.level-pool?.depth;},
    get diveLayer(){return pool?.diveLayer;},
    get swimming(){return !!swim;},stop(){swim=null;active=false;suspended=false;keys.clear();target=null;guide=null;stick={x:0,z:0};},
    suspend(){suspended=true;keys.clear();target=null;guide=null;stick={x:0,z:0};},resume(at){return start(at);},
    look(dx,dy){yaw-=dx*.004;pitch=clamp(pitch-dy*.003,-1.15,1.15);},
    key(k,down){down?keys.add(k.toLowerCase()):keys.delete(k.toLowerCase());if(down){target=null;guide=null;}},
    stick(x,z){stick={x,z};if(x||z){target=null;guide=null;}},clearInput(){keys.clear();stick={x:0,z:0};target=null;guide=null;},
    toggleRun(){if(swim)return swim.fast=!swim.fast;running=!running;return running;},
    teleport(at,facing=yaw){if(!active||suspended||!navigation.valid(at.x,at.z,at.y))return false;swim=null;position={x:at.x,y:navigation.floor(at.x,at.z,at.y),z:at.z};yaw=facing;pitch=at.pitch??0;target=null;guide=null;keys.clear();stick={x:0,z:0};return true;},
    // 行き先へ道順どおりに歩く。進む向きに顔を向け、着いたら facing を向く
    travel(points,{speed=4,facing=null}={}){
      if(!active||suspended||swim||!points?.length)return false;
      target=null;for(let i=points.length-1;i>=1;i--)target={x:points[i].x,z:points[i].z,next:target};
      guide={speed,facing};keys.clear();stick={x:0,z:0};return true;
    },
    get guided(){return !!guide;},
    get remaining(){if(!target||!position)return 0;let d=0,p=position;for(let t=target;t;t=t.next){d+=Math.hypot(t.x-p.x,t.z-p.z);p=t;}return d;},
    goTo(p){
      if(swim&&active&&!suspended){
        if(Math.hypot((p.x-pool.x)/pool.rx,(p.z-pool.z)/pool.rz)>1)return false;
        const dx=p.x-pool.x,dz=p.z-pool.z;
        if(Math.hypot(dx/pool.innerX,dz/pool.innerZ)<=1)return false;
        target=channel(dx,dz);swim.vx=swim.vz=0;return true;
      }
      if(!active||suspended||!navigation.valid(p.x,p.z,position.y))return false;
      const points=navigation.route?.(position,p)??[p];
      target=null;
      for(let i=points.length-1;i>=0;i--)target={x:points[i].x,z:points[i].z,next:target};
      return true;
    },
    tick(dt){
      if(!active||suspended)return;
      dt=clamp(dt,0,.1);
      let x=stick.x+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
      let z=stick.z+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
      const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}
      // Screen-relative: forward is the view direction (-sin,-cos), right is (cos,-sin).
      let dx=x*Math.cos(yaw)+z*Math.sin(yaw),dz=-x*Math.sin(yaw)+z*Math.cos(yaw),speed=swim?(swim.fast?3.2:1.65):running?6:1.4;
      if(swim){paddle(dt,dx,dz,speed);return;}
      const turn=(goal,rate)=>{yaw+=clamp(Math.atan2(Math.sin(goal-yaw),Math.cos(goal-yaw)),-rate*dt,rate*dt);};
      if(guide&&!target){
        // 着いた：行き先の見どころへ向き直って案内を終える
        if(guide.facing===null){guide=null;return;}
        turn(guide.facing,2.4);pitch+=(0-pitch)*Math.min(1,dt*4);
        if(Math.abs(Math.atan2(Math.sin(guide.facing-yaw),Math.cos(guide.facing-yaw)))<.01)guide=null;
        return;
      }
      if(target){dx=target.x-position.x;dz=target.z-position.z;const distance=Math.hypot(dx,dz);if(distance<.15){target=target.next;if(swim)swim.vx=swim.vz=0;return;}if(guide){speed=Math.max(guide.speed,running?6:0);turn(Math.atan2(-dx,-dz),2.4);pitch+=(-.06-pitch)*Math.min(1,dt*3);}speed=Math.min(speed,distance/dt);dx/=distance;dz/=distance;}
      const previous=position;position=navigation.move(position,dx*speed*dt,dz*speed*dt);
      // 進むはずだったのに進めなかった時だけ止まる（経過時間がほぼ0のコマで案内を打ち切らない）
      if(target&&speed*dt>.005&&Math.hypot(position.x-previous.x,position.z-previous.z)<.001){target=null;if(guide)guide.stuck=true;}
    },
    shot(){
      let x=position.x,y=position.y+eyeHeight,z=position.z;
      if(swim){
        const t=Math.min(1,swim.time/.72),f=t*t*(3-2*t);
        const bob=.034*Math.sin(swim.time*2.7)+.043*Math.sin(swim.stroke);
        x=swim.from.x+(x-swim.from.x)*f;z=swim.from.z+(z-swim.from.z)*f;
        const dive=swim.dive**2*(3-2*swim.dive);
        const height=.32+bob-(pool.depth*.64+bob*.65)*dive;
        // Keep the near plane clear of the moving surface on either side.
        y=(swim.from.y+eyeHeight)*(1-f)+(pool.level+(height<0?Math.min(-.055,height):Math.max(.055,height)))*f;
      }
      return {underwater:!!swim&&y<pool.level,position:[x,y,z],target:[x-Math.sin(yaw)*30*Math.cos(pitch),y+Math.sin(pitch)*30,z-Math.cos(yaw)*30*Math.cos(pitch)],fov:69};
    },
    get active(){return active&&!suspended;},get suspended(){return active&&suspended;},get position(){return position&&{...position};},get running(){return swim?swim.fast:running;}};
}
