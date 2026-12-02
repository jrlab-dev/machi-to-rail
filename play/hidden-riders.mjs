import * as T from 'three';
import {hipLevel,longitudinal,riderVertex} from './rider-seating.mjs';
import {openSeatWindow,seatPanes} from './rider-window.mjs';
import {isExpress,isLimitedExpress} from './train-types.mjs?v=rail-90';

const cast={
  maglev:[0,1], express:[2,3,4], costumes:[5,6], electric:[7,8], tram:[9,10,11,12,13]
};
const portraits=new Map();
const cushion=new T.MeshStandardMaterial({color:0x456c70,roughness:.92});
const frame=new T.MeshStandardMaterial({color:0x525c63,roughness:.56,metalness:.35});
const liningMaterial=new T.MeshBasicMaterial({color:0x293d43});
const box=new T.BoxGeometry(),shadePanel=new T.PlaneGeometry();
let material;
const afterFirstScreen=()=>new Promise(resolve=>{const el=document.getElementById('loading');if(!el||el.hidden){resolve();return;}const mo=new MutationObserver(()=>{if(el.hidden){mo.disconnect();resolve();}});mo.observe(el,{attributes:true,attributeFilter:['hidden']});setTimeout(()=>{mo.disconnect();resolve();},20000);});
export function riderPortrait(id,fit){
  if(!material){
    // 最初の画面が出てから絵を読む。読めるまでは人の板を隠す（2026-11-30）
    const texture=new T.Texture();texture.colorSpace=T.SRGBColorSpace;
    material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,alphaTest:.32,color:0xc0c7c8,toneMapped:false,visible:false});
    const shown=material;afterFirstScreen().then(()=>new T.TextureLoader().load(new URL('./assets/seated-riders.webp',import.meta.url).href,loaded=>{texture.image=loaded.image;texture.needsUpdate=true;shown.visible=true;}));
  }
  const {height,width,front,twist=0}=fit;
  const key=[id,height,width,front,twist].join('/');
  if(!portraits.has(key)){
    const hip=hipLevel(id),ys=[0,hip-.038,hip-.019,hip,hip+.04,hip+.085,hip+.14,hip+.205,hip+.27,.61,.80,1];
    const xs=[0,.15,.30,.40,.45,.49,.53,.57,.60,.63,.66,.69,.73,.82,1],verts=[],uv=[],index=[];
    for(const v of ys)for(const u of xs){
      verts.push(...riderVertex(id,u,v,fit));uv.push((id%4+u)/4,(3-Math.floor(id/4)+v)/4);
    }
    for(let j=1;j<ys.length;j++)for(let i=1;i<xs.length;i++){
      const d=j*xs.length+i,c=d-1,b=d-xs.length,a=b-1;
      index.push(a,b,d,a,d,c);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeBoundingSphere();portraits.set(key,g);
  }
  const mesh=new T.Mesh(portraits.get(key),material);
  mesh.userData.rider=id;
  return mesh;
}
function bench(cast,width,height,depth=.50,native=false,twist=0){
  const row=new T.Group();row.userData.seatWidth=width;
  if(!native){
    const seat=new T.Mesh(box,cushion);seat.scale.set(width,.12,depth);seat.position.y=-.06;row.add(seat);
    const base=new T.Mesh(box,frame);base.scale.set(width*.75,.40,depth*.66);base.position.y=-.31;row.add(base);
    const back=new T.Mesh(box,cushion);back.scale.set(width,.46,.078);back.position.set(0,.20,-depth*.50);row.add(back);
  }
  cast.forEach((id,i)=>{
    const mesh=riderPortrait(id,{height,width:Math.min(height,width/cast.length*1.22),front:depth/2,twist});
    mesh.position.x=((i+.5)/cast.length-.5)*width;row.add(mesh);
  });
  return row;
}
export function attachHiddenRiders(model,readTargets){
  const {train,cars}=model;
  const roles=cast[isExpress(train)?'express':train==='maglev'||train==='tram'?train:
    (isLimitedExpress(train)||['steam','freight','monorail','suspended-monorail'].includes(train))?'costumes':'electric'];
  if(train==='freight'){
    // A fixed cab at each end. The console is at x ±8.95 and both side panes start at |x|=8.
    for(const [i,end] of [1,-1].entries()){
      const row=bench([roles[i]],.62,1.00);
      row.rotation.y=end*Math.PI/2;
      row.position.set(end*8.14,2.46,end*.55);
      cars[0].parts.body.add(row);
    }
    return;
  }
  const owned=[];
  const dispose=model.paint?.dispose;
  if(model.paint)model.paint.dispose=()=>{owned.forEach(g=>g.dispose());dispose?.();};
  const layouts=cars.map(car=>({car,targets:car.doorTargets?.length?car.doorTargets:readTargets(car.parts.body,car.doors)}));
  for(const side of [-1,1]){
    const spots=layouts.flatMap(({car,targets})=>{
      return targets.filter(d=>d.side===side).sort((a,b)=>a.center[0]-b.center[0]).map(d=>({car,d}));
    });
    if(!spots.length){
      if(train==='steam'){
        const row=bench([roles[side>0?0:1]],.88,.82);
        row.rotation.y=Math.PI/2;
        row.position.set(-2.55,2.47,side*.57);
        cars[0].parts.body.add(row);
      }
      continue;
    }
    const count=Math.min(spots.length,roles.length);
    for(let i=0;i<count;i++){
      const {car,d}=spots[Math.floor(i*spots.length/count)];
      const group=roles.slice(Math.floor(i*roles.length/count),Math.floor((i+1)*roles.length/count));
      const local=longitudinal(train),tram=train==='tram';
      const native=tram || (train==='original'&&car.doors?.length && car.parts.body.userData.doorProfile==='cab');
      const width=local?Math.min(1.6,Math.max(.90,d.max[0]-d.min[0])+.16):.60;
      // A transverse seat behind the window faces the end of the carriage.
      // Allocate separate longitudinal places for a group wider than one seat.
      const row=bench(group,local?width:Math.max(width,.55*group.length),tram?1.02:1.20,local?.50:.56,native,local?0:side*.94);
      const along=d.center[0]>0?-1:1;
      const offset=(d.max[0]-d.min[0])*.5+(local?width*.5:.30)+.19;
      row.rotation.y=local?(side>0?Math.PI:0):Math.PI/2;
      const top=tram?1.445:train==='original'?1.605:local?1.545:Math.max(1.64,d.min[1]+.47);
      row.position.set(d.center[0]+along*offset,top,side*(tram?.82:local?1.18:1.02));
      car.parts.body.add(row);
      (car.riderRows??=[]).push({row,side,cast:group});
    }
  }
  for(const {car} of layouts){
    if(!car.riderRows?.length)continue;
    const body=car.parts.body,meshes=[];
    const skip=new Set([...car.doors,...car.riderRows.map(r=>r.row)]);
    function collect(o){
      if(skip.has(o))return;
      if(o.isMesh&&!o.isInstancedMesh)meshes.push(o);
      for(const child of o.children)collect(child);
    }
    body.updateWorldMatrix(true,true);collect(body);
    const inverse=body.matrixWorld.clone().invert();
    if(train==='tram'){
      // The old exterior model uses solid enamel blocks below the windows.
      // Open only their inward top surfaces to uncover the native benches;
      // the street-facing walls, waist stripe, floor and upholstery stay intact.
      const enamel=meshes.filter(m=>/^Paint_(body|stripe)/.test(m.material.name)||m.material.name==='Brass');
      openSeatWindow(enamel,inverse,new T.Box3(new T.Vector3(-3.36,1.01,-1.115),new T.Vector3(3.36,1.80,1.115)),owned);
    }
    const panes=new Map();
    for(const {row,side} of car.riderRows){
      if(!panes.has(side))panes.set(side,seatPanes(train,meshes,inverse,side));
      const target=row.position.x;
      const available=panes.get(side);
      const allowed=available.filter(p=>{
        const center=(p.left+p.right)/2;
        return train==='tram'?Math.abs(center)<3.32:train==='original'?center<7.8:true;
      });
      const pane=allowed.sort((a,b)=>Math.abs((a.left+a.right)/2-target)-Math.abs((b.left+b.right)/2-target)).shift();
      if(pane)available.splice(available.indexOf(pane),1);
      if(!pane)continue;
      const x=(pane.left+pane.right)/2,y=(pane.top+pane.bottom)/2;
      const width=pane.right-pane.left,height=pane.top-pane.bottom;
      const z=row.position.z+side*.16;
      const room=train==='tram'?3.325-row.userData.seatWidth*.5-.10:Infinity;
      row.position.x=Math.min(room,Math.max(-room,x));
      // Keep the seal and curved corners. The occupied bay has a back wall in
      // shadow, so its silhouette stays inside the outline of the real glazing.
      const hw=width*.445,hh=height*.46;
      openSeatWindow(meshes,inverse,new T.Box3(
        new T.Vector3(x-hw,y-hh,side>0?z:-4),
        new T.Vector3(x+hw,y+hh,side>0?4:z)),owned);
      if(!['original','tram'].includes(train)){
        const lining=new T.Mesh(shadePanel,liningMaterial);
        lining.scale.set(width+1.30,height+1,1);lining.rotation.y=side<0?Math.PI:0;
        lining.position.set(x,y,-side*.30);body.add(lining);
      }
    }
  }

}
