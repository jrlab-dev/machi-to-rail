import * as T from 'three';
import {islandCarLength} from './island-route.mjs?v=rail-90';
import {suspendedLivery} from './suspended-livery.mjs?v=train-lamps-1';

export function createSuspendedTrain(formation,other,design=null){
  const root=new T.Group(),resources=[],colors=new Map(),cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(1,1,1,8);
  resources.push(cube,wheel);
  const skin=suspendedLivery(other,resources,design);
  function metal(color){
    if(!colors.has(color)){const m=new T.MeshStandardMaterial({color,metalness:.28,roughness:.48,side:T.DoubleSide});colors.set(color,m);resources.push(m);}
    return colors.get(color);
  }
  function box(parent,x,y,z,l,h,w,color){
    const m=new T.Mesh(cube,metal(color));m.scale.set(l,h,w);m.position.set(x,y,z);parent.add(m);return m;
  }
  function axle(parent,x,y,z,r,width,color){
    const m=new T.Mesh(wheel,metal(color));m.scale.set(r,width,r);m.rotation.x=Math.PI/2;m.position.set(x,y,z);parent.add(m);
  }
  function brace(parent,from,to,w,d,color){
    const a=new T.Vector3(...from),b=new T.Vector3(...to),v=b.clone().sub(a);
    const m=box(parent,...a.clone().lerp(b,.5).toArray(),w,v.length(),d,color);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  }
  // Moving door leaves and sign panels stay independent. Fastenings move together
  // with their car body or their individual bogie on curves.
  function batchHardware(parent){
    for(const geometry of [cube,wheel]){
      const fittings=parent.children.filter(m=>m.geometry===geometry);
      if(!fittings.length)continue;
      const batch=new T.InstancedMesh(geometry,metal('#ffffff'),fittings.length);
      fittings.forEach((m,i)=>{
        m.updateMatrix();batch.setMatrixAt(i,m.matrix);batch.setColorAt(i,m.material.color);parent.remove(m);
      });
      parent.add(batch);resources.push(batch);
    }
    return parent;
  }
  function surface(parent,material,build){
    const pos=[],uv=[],indices=[];
    function quad(a,b,c,d){
      const i=pos.length/3;
      for(const v of [a,b,c,d]){pos.push(...v.slice(0,3));uv.push(...v.slice(3));}
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    build(quad);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    const normals=g.getAttribute('normal');
    g.setAttribute('normal',new T.Int16BufferAttribute(normals.array.map(v=>Math.round(v*32767)),3,true));
    parent.add(new T.Mesh(g,material));resources.push(g);
  }
  // Belt, shoulder and roof profiles in metres. The nose leans back above the waist.
  const profile=[[.85,1.11,7.10],[.99,1.32,7.36],[1.22,1.43,7.52],[1.90,1.46,7.55],[2.32,1.46,7.49],[3.18,1.42,7.10],[3.39,1.35,6.96],[3.53,1.14,6.80],[3.58,.97,6.74]];
  // Extend only the end panels, leaving the doors and their UV landmarks fixed.
  const endX=7.60;
  const doorXs=[-4.25,4.25],stations=[-endX,-5.03,-3.47,3.47,5.03,5.94];
  function shell(body,cab,tail){
    for(const sign of [-1,1]){
      surface(body,skin.side,quad=>{
        for(let j=1;j<profile.length;j++){
          // A middle car has the same wide passenger window at both ends.
          const vertex=(i,k,mirror)=>{
            const [y,z,nose]=profile[i],x=k===stations.length?(cab?nose-.29:endX):stations[k];
            const u=mirror?-x:x;
            return [x,y,sign*z,(u+7.28)/14.56,(y-.85)/2.73];
          };
          for(let k=0;k<stations.length;k++){
            if((k===1||k===3)&&j>=2&&j<=5)continue;
            const mirror=!cab&&k>=4;
            const verts=[vertex(j-1,k,mirror),vertex(j-1,k+1,mirror),vertex(j,k+1,mirror),vertex(j,k,mirror)];quad(...(sign>0?verts:verts.reverse()));
          }
        }
      });
    }
    if(cab)surface(body,skin.faces[Number(tail)],quad=>{
      const fractions=[-1,-.92,-.74,-.45,0,.45,.74,.92,1];
      const vertex=(j,k)=>{const [y,z,nose]=profile[j],t=fractions[k];return [nose-.29*t**4,y,z*t,(1-t)/2,(y-.85)/2.73];};
      for(let j=1;j<profile.length;j++)for(let k=1;k<fractions.length;k++)quad(vertex(j-1,k),vertex(j-1,k-1),vertex(j,k-1),vertex(j,k));
    });
    box(body,cab?(6.74-endX)/2:0,3.55,0,cab?endX+6.74:endX*2,.07,1.95,'#bdc9c7');
    box(body,cab?(7.075-endX)/2:0,.88,0,cab?endX+7.075:endX*2,.11,2.18,'#76868a');
    // Seal the full shoulder profile so the sky cannot show through at a joint.
    for(const end of cab?[-1]:[-1,1])surface(body,metal('#b1bdbc'),quad=>{
      const edge=(i,side)=>[end*endX,profile[i][0],side*profile[i][1],0,0];
      for(let j=1;j<profile.length;j++)quad(edge(j-1,-1),edge(j-1,1),edge(j,1),edge(j,-1));
    });
  }
  function bogie(x){
    const group=new T.Group();root.add(group);
    box(group,x,5.22,0,2.05,.38,.38,'#374954');
    for(const dx of [-.70,.70])for(const sign of [-1,1]){
      axle(group,x+dx,5.10,sign*.41,.23,.24,'#172129');
      axle(group,x+dx,5.10,sign*.535,.114,.024,'#b8bfbc');

    }
    box(group,x,4.53,0,.39,1.18,.26,'#495d67');
    box(group,x,3.85,0,2.03,.22,1.62,'#627883');
    for(const sign of [-1,1]){
      brace(group,[x-.77,3.69,sign*.63],[x-.17,4.46,sign*.09],.12,.14,'#8d9da1');
      brace(group,[x+.77,3.69,sign*.63],[x+.17,4.46,sign*.09],.12,.14,'#8d9da1');
      axle(group,x,4.37,sign*.16,.17,.11,'#a1afb0');
    }
    // Rubber-metal secondary springs and their bolted caps sit above the roof beam.
    for(const sign of [-1,1])for(const dx of [-.66,.66]){
      for(let j=0;j<3;j++)box(group,x+dx,3.67+j*.052,sign*.61,.34,.038,.26,j===1?'#374548':'#95a3a2');
    }
    return batchHardware(group);
  }
  const cars=formation.cars.map((car,i)=>{
    const body=new T.Group(),doors=[],cab=car.kind==='cab',tail=formation.count>1&&i===formation.count-1;
    root.add(body);shell(body,cab,tail);
    let sign;
    if(cab){
      const signPanel=new T.PlaneGeometry(1.21,.19);resources.push(signPanel);
      sign=new T.Mesh(signPanel,skin.destinations[1]);sign.name='destination';body.add(sign);
      sign.position.set(7.12,3.27,0);
      // The panel leans back with the glazing; its local up axis points toward the roof.
      sign.rotation.set(0,Math.PI/2,0);sign.rotateX(-.48);
      for(const z of [-.70,.70]){
        brace(body,[7.47,2.30,z+.17],[7.43,2.43,z-.12],.022,.023,'#29393e');
        brace(body,[7.43,2.43,z-.29],[7.43,2.43,z+.055],.027,.025,'#253337');
      }
    }else{
      for(const side of [-1,1]){
        box(body,0,1.46,side*1.06,6.35,.23,.55,'#366879');
        box(body,0,1.81,side*1.30,6.35,.58,.10,'#578695');
      }
    }
    box(body,0,.99,0,14.35,.12,2.75,'#818687');
    box(body,0,3.17,0,13.39,.07,2.76,'#e4dfc6');
    for(const x of doorXs){
      // Short vestibule screens leave a passage to the passenger seats.
      for(const offset of [-.86,.86])for(const side of [-1,1])box(body,x+offset,1.65,side*1.12,.09,1.17,.44,'#d6d5bf');
      for(const sign of [-1,1]){
        box(body,x,1.03,sign*1.38,1.56,.07,.19,'#b9ad76');
        for(const half of [-1,1]){
          const baseX=x+half*.39,baseZ=sign*1.462,leaf=new T.Group();
          leaf.position.set(baseX,0,baseZ);leaf.userData={side:sign,half,baseX,baseZ,travel:.78};body.add(leaf);doors.push(leaf);
          surface(leaf,skin.leaf,quad=>{const v=(u,y)=>[(u-.5)*.777,.99+y*2.19,0,u,y];quad(v(0,0),v(1,0),v(1,1),v(0,1));});
        }
      }
    }
    for(const sign of [-1,1]){
      const plate=new T.PlaneGeometry(1.22,.27);resources.push(plate);const badge=new T.Mesh(plate,skin.badge);body.add(badge);
      badge.position.set(1.72,1.70,sign*1.467);badge.rotation.y=sign>0?0:Math.PI;
      for(const x of [-2.7,0,2.7])box(body,x,.84,sign*1.08,2.1,.09,.20,'#92a1a2');
    }
    for(const x of [-1.9,1.6]){
      box(body,x,3.66,0,2.40,.27,1.39,'#a9b7b9');
      for(let j=0;j<8;j++)box(body,x-.88+j*.25,3.804,0,.13,.025,.99,'#66777d');
      box(body,x,.75,0,1.91,.27,1.42,'#5e7179');
    }
    // Roof seams and drain lips retain the existing rounded silhouette.
    for(const side of[-1,1]){
      box(body,-.25,3.517,side*.975,13.38,.026,.045,'#e0e6df');
      for(const x of[-1.9,1.6])box(body,x,3.815,side*.62,2.32,.026,.045,'#c4d0cb');
    }
    // Warm metal fixing shoes make the pale roof equipment distinct without extra textures.
    for(const x of[-1.9,1.6])for(const side of[-1,1])box(body,x,3.54,side*.60,2.28,.033,.12,'#889da0');
    batchHardware(body);
    return {setDestination(seaward){if(sign)sign.material=skin.destinations[Number(seaward)];},parts:{body,bogieFront:bogie(4.7),bogieBack:bogie(-4.7)},doors,doorTargets:[],bogieOffsets:[4.7,-4.7],bogieOffset:4.7,tail};
  });
  linkGangways(cars,resources,endX-.02);
  return {root,cars,length:islandCarLength,train:'suspended-monorail',paint:{apply:skin.apply,dispose(){resources.forEach(r=>r.dispose());}}};
}

// The final car is turned around. All preceding joints meet the next car's +X end.
// A single callback preserves the placement API for both towns and custom lines.
export function linkGangways(cars,resources,endX){
  if(cars.length<2)return;
  const rubber=new T.MeshStandardMaterial({color:'#39434a',vertexColors:true,roughness:.95,side:T.DoubleSide,flatShading:true});
  resources.push(rubber);
  const links=cars.slice(1).map((next,index)=>{
    const lead=cars[index].parts.body,tail=next.parts.body,sign=next.tail?-1:1;
    // Corresponding corners of the two inward-facing end walls share each ring.
    // Rounded shoulders and five folds. Tinting the recesses keeps the ribs legible in shade.
    const rings=11,corners=[[-1,-.83],[-.88,-1],[.88,-1],[1,-.83],[1,.83],[.88,1],[-.88,1],[-1,.83]],n=corners.length;
    const pos=new T.BufferAttribute(new Float32Array(rings*n*3),3).setUsage(T.DynamicDrawUsage);
    const indices=[],colors=[];
    for(let i=0;i<rings;i++)for(let j=0;j<n;j++){
      const shade=i===0||i===rings-1?1.85:i%2?1.2:.48;
      colors.push(shade,shade,shade);
      if(i===rings-1)continue;
      const a=i*n+j,b=i*n+(j+1)%n;indices.push(a,b,b+n,a,b+n,a+n);
    }
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',pos);geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);
    const bellows=new T.Mesh(geometry,rubber);bellows.name='連結幌';bellows.frustumCulled=false;
    lead.add(bellows);resources.push(geometry);
    const relative=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3();
    return ()=>{
      lead.updateMatrix();tail.updateMatrix();relative.copy(lead.matrix).invert().multiply(tail.matrix);
      for(let i=0;i<rings;i++)for(let j=0;j<n;j++){
        const [vertical,lateral]=corners[j],rib=i%2*.048;
        a.set(-endX,2.18+vertical*(1.13+rib),lateral*(1.15+rib));
        b.set(sign*endX,a.y,sign*a.z).applyMatrix4(relative);
        a.lerp(b,i/(rings-1));pos.setXYZ(i*n+j,a.x,a.y,a.z);
      }
      pos.needsUpdate=true;
    };
  });
  cars[0].updateGangway=()=>{for(const update of links)update();};
}
