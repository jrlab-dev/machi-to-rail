import * as T from 'three';
import {normalizeTrainShape} from './train-design.mjs?v=prototype-shapes-1';

const clamp=x=>Math.max(0,Math.min(1,x));
// The original commuter car has a shallow curved FRP face, in car-local +X.
function stockFace(y,z){return 9.83-.025*(y-1)-.075*((y-2.3)/1.4)**2-.18*(Math.abs(z)/1.46)**6;}
function displacement(x,y,z,cab){
  if(cab==='standard'||x<=8.22||y<=.89)return 0;
  const u=clamp((x-8.22)/1.42),weight=u*u*(3-2*u)*clamp((y-.89)/.25);
  const target=cab==='swept'?9.97-.91*clamp((y-1.40)/2.3)-.21*(Math.abs(z)/1.46)**3:
    9.78-(cab==='gangway'?.09:.045)*(Math.abs(z)/1.46)**4;
  return weight*(target-stockFace(y,z));
}

function reshapeGeometry(mesh,body,cab){
  const original=mesh.geometry,pos=original.attributes.position;
  if(!pos)return;
  original.computeBoundingBox();
  const local=new T.Matrix4().copy(body.matrixWorld).invert().multiply(mesh.matrixWorld);
  if(original.boundingBox.clone().applyMatrix4(local).max.x<8.22)return;
  const inverse=local.clone().invert(), nToCar=new T.Matrix3().getNormalMatrix(local), nFromCar=new T.Matrix3().getNormalMatrix(inverse);
  const geometry=original.clone(), out=geometry.attributes.position, normals=geometry.attributes.normal;
  const v=new T.Vector3(),n=new T.Vector3();
  let changed=false;
  for(let i=0;i<out.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(local);
    const {x,y,z}=v,delta=displacement(x,y,z,cab);
    if(!delta)continue;
    changed=true;
    if(normals){
      n.fromBufferAttribute(normals,i).applyMatrix3(nToCar);
      const step=.001, dd=(a,b,c)=> (displacement(a,b,c,cab)-delta)/step;
      const nx=n.x/(1+dd(x+step,y,z));
      const forward=n.x;
      n.set(nx,n.y-nx*dd(x,y+step,z),n.z-nx*dd(x,y,z+step)).normalize();
      if(mesh.material.name==='Paint_face' && forward>.45 && x>9.3){
        // The source nose is decimated. Use the molded panel's continuous
        // normals across its broad face, retaining the normals at its seams.
        const surface=(h,w)=>{const f=stockFace(h,w);return f+displacement(f,h,w,cab);};
        const fx=surface(y,z);
        const smooth=new T.Vector3(1,(fx-surface(y+step,z))/step,(fx-surface(y,z+step))/step).normalize();
        n.lerp(smooth,clamp((forward-.45)/.25));
      }
      n.applyMatrix3(nFromCar).normalize();
      normals.setXYZ(i,n.x,n.y,n.z);
    }
    v.x+=delta;v.applyMatrix4(inverse);out.setXYZ(i,v.x,v.y,v.z);
  }
  if(!changed){geometry.dispose();return;}
  geometry.computeBoundingBox();geometry.computeBoundingSphere();mesh.geometry=geometry;
  return ()=>{mesh.geometry=original;geometry.dispose();};
}

function rounded(w,h,r){
  const points=[],a=w/2,b=h/2;r=Math.min(a,b,r);
  for(const [x,y,start] of [[a-r,b-r,0],[-a+r,b-r,1],[-a+r,-b+r,2],[a-r,-b+r,3]]){
    for(let i=0;i<=5;i++){const t=(start+i/5)*Math.PI/2;points.push([x+r*Math.cos(t),y+r*Math.sin(t)]);}
  }
  return points;
}

function details(body,cabCar,cab,windows,lights,tail,materials) {
  const batches=new Map();
  // Each material is one draw call per car. Faces face outwards, preserving the
  // view from inside the cab. Curved face plates follow the train's actual nose.
  function panel(color,w,h,r,project){
    // Supply the tangent-plane normal of the molded surface. Flat-shading a
    // wide curved windscreen as a triangle fan leaves an X-shaped reflection.
    function vertex(u,v){
      const p=project(u,v),du=project(u+.001,v),dv=project(u,v+.001);
      const tangentU=new T.Vector3(du[0]-p[0],du[1]-p[1],du[2]-p[2]);
      const tangentV=new T.Vector3(dv[0]-p[0],dv[1]-p[1],dv[2]-p[2]);
      return [p,tangentU.cross(tangentV).normalize().toArray()];
    }
    const contour=rounded(w,h,r).map(([u,v])=>vertex(u,v)),center=vertex(0,0);
    if(!batches.has(color))batches.set(color,{positions:[],normals:[]});
    const dst=batches.get(color);
    for(let i=0;i<contour.length;i++)for(const [p,n] of [center,contour[i],contour[(i+1)%contour.length]]){
      dst.positions.push(...p);dst.normals.push(...n);
    }
  }
  const front=(role,z,y,w,h,r,depth)=>panel(role,w,h,r,(u,v)=>{
    const a=y+v,b=z-u,x=stockFace(a,b)+depth;return [x+displacement(x,a,b,cab),a,b];
  });
  if(cabCar){
    if(cab==='gangway'){
      front('rim',0,2.19,.735,2.28,.055,.082);
      front('face',0,2.19,.677,2.20,.043,.091);
      front('gasket',0,2.69,.54,1.09,.061,.10);
      front('cabGlass',0,2.69,.472,.995,.045,.112);
      front('metal',-.244,1.95,.067,.13,.014,.114);
      front('rim',0,1.055,.83,.079,.012,.113);
      for(const s of [-1,1]){
        front('metal',s*.53,1.65,.036,.31,.012,.092);
        front('metal',s*.54,1.17,.26,.04,.012,.086);
      }
    }else if(cab==='flat'){
      // Wide one-piece dark windscreen, with slim perimeter and a cool upper tint.
      front('gasket',0,2.70,2.61,1.18,.095,.081);
      front('cabGlass',0,2.70,2.52,1.09,.073,.097);
      front('shade',0,3.17,2.39,.105,.04,.114);
      for(const s of [-1,1])front('rim',s*.60,2.26,.66,.022,.009,.114);
    }else if(cab==='swept'){
      front('rim',0,3.29,2.42,.045,.018,.064);
      for(const s of [-1,1])front('metal',s*.99,1.57,.34,.043,.015,.072);
    }
    if(lights!=='standard'){
      for(const s of [-1,1]){
        const lamp=tail?'tail':'lamp';
        if(lights==='round'){
          front('rim',s*.99,1.95,.382,.382,.191,.091);
          front('metal',s*.99,1.95,.317,.317,.158,.111);
          front(lamp,s*.99,1.95,.247,.247,.123,.127);
          front('tail',s*1.05,1.66,.13,.112,.045,.092);
        }else{
          const high=lights==='upper',y=high?3.407:1.91,z=s*(high?1.015:1.00);
          front('rim',z,y,high?.52:.62,high?.196:.14,.04,.093);
          front(lamp,z-s*.045,y,high?.328:.420,high?.115:.057,.019,.124);
          front('tail',z+s*(high?.172:.217),y,.063,high?.095:.049,.014,.125);
        }
      }
    }
  }
  if(windows!=='standard'){
    const bays=cabCar?[[-5.2,2.27],[-.4,2.27],[4.4,2.27]]:[[-4.85,3.05],[0,3.13],[4.85,3.05]];
    const y=cabCar?2.47:2.58, z=cabCar?1.515:1.501, h=cabCar?1.02:.97;
    for(const s of [-1,1])for(const [x,w] of bays){
      const side=(role,dx,dy,width,height,r,depth)=>panel(role,width,height,r,(u,v)=>[x+s*(dx+u),y+dy+v,s*(z+depth)]);
      side('rim',0,0,w,h,.09,.001);
      if(windows==='picture'){
        side('glass',0,0,w-.095,h-.09,.066,.006);
        side('shade',0,h*.38,w-.14,.093,.036,.012);
      }else{
        for(const half of [-1,1]){
          side('metal',half*w*.243,0,w*.475,h-.065,.061,.006);
          side('glass',half*w*.243,0,w*.475-.062,h-.135,.045,.013);
          side('metal',half*w*.243,.125,w*.475-.064,.027,.005,.019);
        }
      }
    }
  }
  const meshes=[];
  for(const [role,{positions,normals}] of batches){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.computeBoundingSphere();
    const m=new T.Mesh(g,materials[role]);m.name='shape-'+role;body.add(m);meshes.push(m);
  }
  return ()=>{for(const m of meshes){m.removeFromParent();m.geometry.dispose();}};
}

export function prepareTrainShape(model){
  let key='',undo=[],materials=null;
  const clean=()=>{for(const restore of undo)restore();undo=[];if(materials)Object.values(materials).forEach(m=>m.dispose());materials=null;};
  function apply(design){
    const {cab,windows,lights}=normalizeTrainShape(design?.shape);
    const next=[cab,windows,lights].join('/');
    if(next!==key){
      clean();key=next;
      if(next!=='standard/standard/standard'){
        const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.38});
        materials={face:mat('#ffffff',.18),gasket:mat('#18232a'),rim:mat('#34414a',.44),metal:mat('#a9b3b5',.72),
          glass:mat('#263e49',.19),cabGlass:mat('#243d48',.2),shade:mat('#385663',.25),
          lamp:mat('#fff0c5'),tail:mat('#8b2829')};
        materials.glass.name='GlassLook';materials.lamp.emissive.set('#ffddb1');materials.lamp.emissiveIntensity=1.5;
        materials.tail.emissive.set('#c9342a');materials.tail.emissiveIntensity=.43;
        for(const car of model.cars){
          const body=car.parts.body;body.updateWorldMatrix(true,true);
          const meshes=[];let cabCar=false;
          body.traverse(o=>{if(!o.isMesh)return;meshes.push(o);if(o.material.name==='CabGlass')cabCar=true;});
          if(cabCar){
            if(cab!=='standard')for(const mesh of meshes){const restore=reshapeGeometry(mesh,body,cab);if(restore)undo.push(restore);}
            if(lights!=='standard')for(const mesh of meshes)if(/^(HeadLight|TailOff)/.test(mesh.material.name)){
              const old=mesh.visible;mesh.visible=false;undo.push(()=>{mesh.visible=old;});
            }
          }
          undo.push(details(body,cabCar,cab,windows,lights,car.tail,materials));
        }
      }
    }
    if(materials)materials.face.color.set(design.face);
  }
  return {apply,dispose:clean};
}
