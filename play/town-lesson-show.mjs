// 完成した模型の行列を一時的に縮める。保存データは演出と切り離す。
export function reveal({railRoot,townRoot,districtRoot,trackInProgress},track,items){
  const effects=[],dirty=new Set();
  const times=new Map();
  const key=(x,z)=>Math.round(x*10)+','+Math.round(z*10);
  const ground=['road','corner','walk','plaza'];
  const sorted=track?items:items.slice().sort((a,b)=>a.pose[0]-b.pose[0]);
  sorted.forEach((o,i)=>{
    const at=track ? i/sorted.length*.71 : (ground.includes(o.type) ? .03 : o.type==='tree'||o.type==='lamp' ? .64 : .27)+i/sorted.length*(ground.includes(o.type) ? .28 : .26);
    times.set(key(o.pose[0],-o.pose[1]),at);
  });
  const pulse=(p,at,width)=>{
    if(p>=1)return 1;
    const u=Math.min(1,Math.max(0,(p-at)/width));
    return u===1?1:Math.max(.0001,1+(u-1)**2*(2.35*u-1));
  };
  function instances(mesh,station=false,scenery=false){
    if(!mesh.isInstancedMesh)return;
    const base=mesh.instanceMatrix.array, originals=base.slice(), parts=[];
    for(let i=0;i<mesh.count;i++){
      const j=16*i,x=base[j+12],z=base[j+14];
      let at=times.get(key(x,z));
      if(station)at=z>0 ? .71 : .82;
      else if(scenery){
        // 公園や並木は、近くに新しく置いた部品と一緒に表示する。
        if(at==null){
          const near=items.find(o=>Math.abs(o.pose[0]-x)<9&&Math.abs(o.pose[1]+z)<8);
          if(near)at=times.get(key(near.pose[0],-near.pose[1]));
        }
      }
      if(at!=null)parts.push([j,at]);
    }
    if(!parts.length)return;
    dirty.add(mesh);
    effects.push(p=>{
      for(const [j,at] of parts){
        const k=pulse(p,at,track&&!station ? .052 : .14);
        for(let n=0;n<12;n++)base[j+n]=originals[j+n]*k;
        base[j+13]=originals[j+13]*k;
      }
    });
  }
  if(track){
    for(const m of railRoot.children){
      if(m.name==='free-stations'){
        m.traverse(o=>{
          if(o.isInstancedMesh)instances(o,true);
          else if(o.isMesh)effects.push(p=>{o.visible=p>.93;});
        });
      }else instances(m);
    }
    // 外側の線と駅前の装飾は本線が一周したところで表示。
    effects.push(p=>{trackInProgress(p<.71);});
  }else{
    const roads=new Map(items.map(o=>['road-'+o.uid,o]));
    townRoot.traverse(m=>{
      if(m.isInstancedMesh)instances(m);
      const road=roads.get(m.name);
      if(road){
        const at=times.get(key(road.pose[0],-road.pose[1]));
        effects.push(p=>m.scale.setScalar(pulse(p,at,.09)));
      }
    });
    districtRoot.traverse(m=>instances(m,false,true));
  }
  return p=>{
    for(const effect of effects)effect(p);
    for(const mesh of dirty)mesh.instanceMatrix.needsUpdate=true;
  };
}

// 実際に配置する駅の位置を、走り始める前の見取り図にする。
export function sketch({T,scene},x,y){
  const group=new T.Group();
  const shape=new T.Shape();
  shape.moveTo(-120,-80);shape.lineTo(120,-80);
  shape.absarc(120,-40,40,-Math.PI/2,0);shape.lineTo(160,40);
  shape.absarc(120,40,40,0,Math.PI/2);shape.lineTo(-120,80);
  shape.absarc(-120,40,40,Math.PI/2,Math.PI);shape.lineTo(-160,-40);
  shape.absarc(-120,-40,40,Math.PI,Math.PI*1.5);
  const points=shape.getPoints(32).map(p=>new T.Vector3(p.x,1,-p.y));
  const curve=new T.CatmullRomCurve3(points.slice(0,-1),true);
  const loop=new T.Mesh(new T.TubeGeometry(curve,200,2,6,true),new T.MeshBasicMaterial({color:0x176859}));
  group.add(loop);
  for(const z of [-80,80])for(const [radius,h,color] of [[11,3,0x155246],[7,4,0xffdf72]]){
    const pin=new T.Mesh(new T.CylinderGeometry(radius,radius,2,26),new T.MeshBasicMaterial({color}));
    pin.position.set(0,h,z);group.add(pin);
  }
  group.position.set(x,0,-y);scene.add(group);
  return ()=>{group.removeFromParent();for(const o of group.children){o.geometry.dispose();o.material.dispose();}};
}
