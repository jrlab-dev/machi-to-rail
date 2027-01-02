// UFOの模型。宇宙で横切る時と、街で乗る時の両方で使う。直径は約7m。
import * as T from 'three';

export function buildUfo(){
 const root=new T.Group(),owned=[];root.name='UFO';
 const keep=o=>{owned.push(o);return o;};
 const mesh=(parent,geometry,material)=>{const m=new T.Mesh(keep(geometry),keep(material));parent.add(m);return m;};
 const lathe=points=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),48);
 const hull=mesh(root,lathe([[.01,-.62],[1.1,-.6],[1.5,-.46],[2.5,-.24],[3.34,-.06],[3.5,.04],[3.34,.15],[2.4,.44],[1.62,.72],[1.5,.78]]),
  new T.MeshStandardMaterial({color:'#dfe7ee',metalness:.55,roughness:.28,emissive:'#3c4f63',emissiveIntensity:.35,side:T.DoubleSide}));
 const rim=mesh(root,new T.TorusGeometry(3.42,.13,10,64),new T.MeshStandardMaterial({color:'#ff8a3c',roughness:.4,emissive:'#7a2c08',emissiveIntensity:.4}));
 rim.rotation.x=Math.PI/2;rim.position.y=.04;
 const collar=mesh(root,new T.TorusGeometry(1.52,.11,10,40),new T.MeshStandardMaterial({color:'#31536f',metalness:.4,roughness:.4}));
 collar.rotation.x=Math.PI/2;collar.position.y=.78;
 // 風防の中は座席と操縦台。空っぽに見えないようにする。
 const seat=mesh(root,new T.CapsuleGeometry(.36,.34,4,14),new T.MeshStandardMaterial({color:'#ff8a3c',roughness:.7}));
 seat.position.set(0,1.02,.32);
 const desk=mesh(root,new T.CylinderGeometry(.5,.66,.34,20),new T.MeshStandardMaterial({color:'#31536f',roughness:.5,emissive:'#2fd6c2',emissiveIntensity:.35}));
 desk.position.set(0,.94,-.56);
 const dome=mesh(root,new T.SphereGeometry(1.46,32,16,0,Math.PI*2,0,Math.PI/2),
  new T.MeshStandardMaterial({color:'#9fe9f5',transparent:true,opacity:.36,metalness:.1,roughness:.06,emissive:'#1d6f86',emissiveIntensity:.3,depthWrite:false}));
 dome.position.y=.78;dome.scale.y=.86;
 const glow=mesh(root,new T.CylinderGeometry(1.02,.84,.16,32),new T.MeshBasicMaterial({color:'#9dfcec'}));
 glow.position.y=-.64;
 const count=12,lamps=new T.InstancedMesh(keep(new T.SphereGeometry(.19,12,8)),keep(new T.MeshBasicMaterial({color:'#fff'})),count);
 const at=new T.Matrix4(),paint=new T.Color(),warm=new T.Color('#ffd66b'),cool=new T.Color('#5ff0dc');
 for(let i=0;i<count;i++){
  const a=i/count*Math.PI*2;
  lamps.setMatrixAt(i,at.makeTranslation(2.72*Math.cos(a),.36,2.72*Math.sin(a)));lamps.setColorAt(i,warm);
 }
 lamps.frustumCulled=false;root.add(lamps);
 hull.castShadow=true;
 return {root,
  // 灯りはゆっくり流れるだけ。点滅はさせない。
  light(time){
   for(let i=0;i<count;i++)lamps.setColorAt(i,paint.copy(warm).lerp(cool,.5+.5*Math.sin(time*1.9-i/count*Math.PI*4)));
   lamps.instanceColor.needsUpdate=true;
  },
  dispose(){root.removeFromParent();lamps.dispose();owned.forEach(o=>o.dispose());}};
}
