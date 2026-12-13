import * as T from 'three';

// 島が遠い間（海上都市船から見ている間）だけ、島の列車の1両ごとの細かい部品を
// 「その両の見えている部品を1つにまとめた形」に替えて、描画回数を1両1回にする。
// 形・色・位置は元の部品をそのまま焼きこむので、遠くからの見え方は変わらない。
// まとめた形は車体の組に入れるので、位置・向き・表示は元の車体と同じく動く。
// 近くに戻ったら、まとめた形を捨てて元の部品をそのまま表示に戻す。

const lit=m=>m&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshBasicMaterial);
// 焼きこめる材質：画像を使わない単色のもの。画像を使う物（窓ごしの乗客の板）は、窓が1画素未満の遠さでは見えないので入れずに隠す。
const bakeable=m=>lit(m)&&(!m.map||m.userData.farTint)&&!m.emissiveMap&&!m.alphaMap&&m.visible!==false&&!m.isShaderMaterial;
function shown(object,stop){for(let o=object;o&&o!==stop;o=o.parent)if(!o.visible)return false;return true;}
// 遠くで見え方が変わる違い（光を受けるか・発光・透け）ごとにまとめる。色は頂点の色に移す。
// 粗さ・金属らしさの小さな違いは数画素では見分けられないので、組の最初の材質に合わせる。
function lookKey(m){
  return [m.isMeshBasicMaterial?'basic':'lit',m.emissive?.getHexString()??'',m.emissiveIntensity??'',m.transparent?1:0,m.opacity,m.toneMapped?1:0].join('|');
}
function lookMaterial(m){
  const p={color:0xffffff,vertexColors:true,side:T.DoubleSide,transparent:m.transparent,opacity:m.opacity,toneMapped:m.toneMapped,depthWrite:m.depthWrite};
  if(m.isMeshBasicMaterial)return new T.MeshBasicMaterial(p);
  const out=new T.MeshStandardMaterial({...p,roughness:m.roughness??1,metalness:m.metalness??0,flatShading:!!m.flatShading});
  if(m.emissive){out.emissive.copy(m.emissive);out.emissiveIntensity=m.emissiveIntensity??1;}
  return out;
}
// 元の部品の色・発光・表示の状態。変わったら作り直す。
function signature(materials){
  let s='';
  for(const m of materials)s+=m.color.getHexString()+(m.emissive?.getHexString()??'')+(m.emissiveIntensity??'')+m.opacity+(m.visible?1:0)+';';
  return s;
}
function mergeInto(list){
  let vertices=0,indices=0;
  for(const {geometry} of list){vertices+=geometry.attributes.position.count;indices+=geometry.index?geometry.index.count:geometry.attributes.position.count;}
  const position=new Float32Array(vertices*3),normal=new Float32Array(vertices*3),color=new Float32Array(vertices*3);
  const index=vertices>65535?new Uint32Array(indices):new Uint16Array(indices);
  const p=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3();let v=0,k=0;
  for(const {geometry,matrix,tint} of list){
    normalMatrix.getNormalMatrix(matrix);
    const pos=geometry.attributes.position,nor=geometry.attributes.normal,count=pos.count;
    for(let i=0;i<count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(matrix);position.set([p.x,p.y,p.z],(v+i)*3);
      if(nor){n.fromBufferAttribute(nor,i).applyMatrix3(normalMatrix).normalize();normal.set([n.x,n.y,n.z],(v+i)*3);}
      color.set([tint.r,tint.g,tint.b],(v+i)*3);
    }
    if(geometry.index)for(let i=0;i<geometry.index.count;i++)index[k++]=geometry.index.getX(i)+v;
    else for(let i=0;i<count;i++)index[k++]=v+i;
    v+=count;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(position,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));
  g.setAttribute('color',new T.BufferAttribute(color,3));g.setIndex(new T.BufferAttribute(index,1));
  g.computeBoundingSphere();g.computeBoundingBox();
  return g;
}

// car = {parts:{body,bogieFront,bogieBack}}。台車は車体からの今の相対位置で焼きこむ（遠くでは差が1画素に届かない）。
export function bakeCar(car){
  const body=car.parts.body,groups=[body,...Object.entries(car.parts).filter(([n])=>n!=='body').map(([,g])=>g)].filter(Boolean);
  for(const g of groups)g.updateMatrixWorld(true);
  const toBody=new T.Matrix4().copy(body.matrixWorld).invert(),buckets=new Map(),sources=new Set();
  for(const group of groups)group.traverse(o=>{
    if(!o.isMesh||!shown(o,group))return;
    const material=Array.isArray(o.material)?null:o.material;
    if(!bakeable(material)||!o.geometry?.attributes?.position)return;
    sources.add(material);
    const key=lookKey(material);
    if(!buckets.has(key))buckets.set(key,{material,list:[],cast:false,receive:false});
    const bucket=buckets.get(key);bucket.cast||=o.castShadow;bucket.receive||=o.receiveShadow;
    bucket.list.push({geometry:o.geometry,matrix:new T.Matrix4().multiplyMatrices(toBody,o.matrixWorld),tint:material.userData.farTint||material.color});
  });
  const meshes=[];
  for(const {material,list,cast,receive} of buckets.values()){
    const mesh=new T.Mesh(mergeInto(list),lookMaterial(material));
    mesh.name='遠景の列車';mesh.castShadow=cast;mesh.receiveShadow=receive;meshes.push(mesh);
  }
  return {meshes,sources:[...sources],signature:signature(sources)};
}

export function createFarTrains(){
  let cars=[];// {car, hidden:[objects], meshes, sources, signature}
  function restoreCar(entry){
    for(const m of entry.meshes){m.removeFromParent();m.geometry.dispose();m.material.dispose();}
    for(const o of entry.hidden)o.visible=true;
    entry.meshes=[];entry.hidden=[];
  }
  function buildCar(car){
    const baked=bakeCar(car),hidden=[];
    for(const group of Object.values(car.parts))if(group)for(const child of group.children)if(child.visible){child.visible=false;hidden.push(child);}
    for(const m of baked.meshes)car.parts.body.add(m);
    return {car,hidden,...baked};
  }
  function restore(){for(const entry of cars)restoreCar(entry);cars=[];}
  return {
    // far：島が遠い間だけ真。trains：編成ごとの車両の並び（carParts・oppositeParts）。
    update(far,trains){
      if(!far){if(cars.length)restore();return;}
      const wanted=trains.flat().filter(car=>car?.parts?.body);
      if(cars.length!==wanted.length||cars.some((e,i)=>e.car!==wanted[i])){restore();cars=wanted.map(buildCar);return;}
      // 塗り替え・昼夜の切りかえで元の部品の色が変わったら、その両だけ作り直す。
      for(let i=0;i<cars.length;i++){
        const e=cars[i];if(signature(e.sources)===e.signature)continue;
        restoreCar(e);cars[i]=buildCar(e.car);
      }
    },
    get active(){return cars.length>0;},
    dispose:restore
  };
}
