import {entries} from './island-entry.mjs?v=heli-slide-1';
import * as T from 'three';

function ease(t){
  const u=Math.min(1,Math.max(0,t));
  return u*u*(3-2*u);
}

// Keep the parked aircraft at the gate until the latch has settled.
export function boardingStep(fromDeck,t){
  const closeAt=fromDeck?2.1:.70;
  const opened=fromDeck?ease(t/1.05):1;
  const amount=opened*(1-ease((t-closeAt)/1.05));
  const label=t<closeAt?(opened<1?'ドアが開きます':'ご搭乗ください'):amount>0?'ドアが閉まります':'出発します';
  return {amount,label,done:t>=closeAt+1.48};
}

function makeDoor(craft,heli,deck){
  const {side,x,sill,z,w,h}=entries[heli?'heli':'plane'],y=sill+h/2;
  const hull=craft.children[0],original=hull.material,cut=original.clone();
  // Clip only this aircraft's local skin, including the helicopter's overlapping window.
  cut.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 doorLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndoorLocal=position;');
    shader.fragmentShader='varying vec3 doorLocal;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(doorLocal.z * ${side.toFixed(1)} > 0.0 && abs(doorLocal.x-(${x})) < ${w/2} && abs(doorLocal.y-${y}) < ${h/2})discard;`);
  };
  cut.customProgramCacheKey=()=>heli?'heli-entry':'plane-entry';
  const root=new T.Group(),leaf=new T.Group(),cube=new T.BoxGeometry(),materials=new Map();
  craft.add(root);root.add(leaf);root.position.set(x,y,side*z);root.visible=false;
  function box(group,a,b,c,width,height,depth,color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.55}));
    const mesh=new T.Mesh(cube,materials.get(color));
    mesh.scale.set(width,height,depth);mesh.position.set(a,b,c*side);group.add(mesh);
  }
  const shapes=[];
  function panel(group,a,b,c,width,height,depth,r,color){
    const rect=new T.Shape(),u=width/2,v=height/2;
    rect.moveTo(-u+r,-v);rect.lineTo(u-r,-v);rect.quadraticCurveTo(u,-v,u,-v+r);
    rect.lineTo(u,v-r);rect.quadraticCurveTo(u,v,u-r,v);
    rect.lineTo(-u+r,v);rect.quadraticCurveTo(-u,v,-u,v-r);
    rect.lineTo(-u,-v+r);rect.quadraticCurveTo(-u,-v,-u+r,-v);
    const g=new T.ExtrudeGeometry(rect,{depth,bevelEnabled:false,curveSegments:5});
    shapes.push(g);
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.46}));
    const m=new T.Mesh(g,materials.get(color));
    m.position.set(a,b,c*side-depth/2);group.add(m);
  }
  const trim='#536775',ivory='#f7f3e6',accent=heli?'#ee7135':'#156575';
  box(root,0,0,-1.26,w,h,.05,'#233949');
  // Lit cabin lining and seat, recessed behind the door seal.
  box(root,0,.19,-1.2,w*.96,h*.7,.06,'#c6c3b1');
  panel(root,.12,.22,-1.14,w*.46,.45,.04,.12,'#345363');
  panel(root,.12,.23,-1.10,w*.37,.35,.04,.1,'#81c1cf');
  // Keep the doorway open down the middle. A side console sits against the far wall.
  const seatX=-w/2+.115;
  panel(root,seatX,-h/2+.56,-1.04,.22,.8,.15,.07,'#27505d');
  panel(root,seatX,-h/2+.84,-.951,.20,.19,.035,.04,'#d8ddd3');
  box(root,seatX,-h/2+.30,-.93,.22,.14,.32,'#305e69');
  box(root,seatX,-h/2+.125,-.95,.20,.25,.24,trim);
  for(const d of [-1,1]){
    box(root,d*(w/2-.036),-.06,-.25,.032,h*.6,.034,'#b6b5a8');
    for(const e of [-1,1])box(root,d*(w/2-.036),-.06+e*h*.30,-.22,.04,.042,.115,trim);
    box(root,d*(w/2-.063),-h/2+.008,-.62,.036,.013,1.22,'#d8c79c');
  }
  box(root,0,h/2-.08,-.52,w*.65,.035,.13,'#fff4bf');
  for(const d of [-1,1]){
    box(root,d*w/2,0,-.62,.046,h+.036,1.25,ivory);
    box(root,0,d*(h/2+.022),-.62,w,.044,1.25,d<0?'#4d6267':ivory);
    if(!heli)box(root,d*w/2,0,0,.044,h+.02,.045,trim);
  }
  if(heli){
    // Sample both ellipsoids used for the cabin and its orange belly. Surface
    // patches have real curvature in both axes, even across the large window.
    const skin=(u,v)=>Math.max(
      1.55*Math.sqrt(Math.max(0,1-((x+u-.38)/3.75)**2-((y+v-2.23)/1.56)**2)),
      1.52*Math.sqrt(Math.max(0,1-((x+u-.25)/3.5)**2-((y+v-1.63)/.60)**2)));
    function patch(group,cx,cy,width,height,r,depth,tint){
      const nx=Math.max(3,Math.ceil(width*9)),ny=Math.max(3,Math.ceil(height*20));
      const geom=new T.PlaneGeometry(width,height,nx,ny),pos=geom.attributes.position;
      for(let i=0;i<pos.count;i++){
        const dy=pos.getY(i),edge=Math.max(0,Math.abs(dy)-height/2+r);
        const inset=r-Math.sqrt(Math.max(0,r*r-edge*edge));
        const u=cx+pos.getX(i)*(1-2*inset/width),v=cy+dy;
        pos.setXYZ(i,u,v,z-skin(u,v)-depth);
      }
      const indices=geom.index.array;
      for(let i=0;i<indices.length;i+=3)[indices[i],indices[i+1]]=[indices[i+1],indices[i]];
      geom.computeVertexNormals();shapes.push(geom);
      if(!materials.has(tint))materials.set(tint,new T.MeshStandardMaterial({color:tint}));
      group.add(new T.Mesh(geom,materials.get(tint)));
    }
    // Recess the jambs to meet the curved skin, with a rubber seal on each side.
    for(const m of root.children){
      if(!m.isMesh||m.position.z>.63)continue;
      if(m.scale.z>1){
        const g=new T.BoxGeometry(m.scale.x,m.scale.y,m.scale.z,12,16,1);
        const a=g.attributes.position;
        for(let i=0;i<a.count;i++){
          const localZ=m.position.z+a.getZ(i);
          if(localZ<.06)a.setZ(i,a.getZ(i)+z-skin(m.position.x+a.getX(i),m.position.y+a.getY(i)));
        }
        g.computeVertexNormals();shapes.push(g);m.geometry=g;m.scale.setScalar(1);
      }
    }
    for(const d of [-1,1]){
      patch(root,d*w/2,0,.046,h+.035,.018,.025,'#253540');
      patch(root,0,d*h/2,w+.04,.05,.018,.026,'#253540');
    }
    patch(leaf,0,0,w,h,.046,.032,'#f3eddd');
    patch(leaf,0,-.615,w,.33,.023,.046,'#e96c33');
    patch(leaf,0,.27,1.23,.86,.21,.048,'#3a4b50');
    patch(leaf,0,.27,1.14,.77,.17,.066,'#214b60');
    patch(leaf,0,.51,.86,.046,.02,.079,'#8fbac1');
    panel(leaf,.57,-.22,.055,.28,.083,.049,.035,'#435960');
    panel(leaf,.57,-.21,.085,.18,.029,.018,.012,'#becac8');
    box(root,0,-h/2-.026,-.065,w-.04,.05,.39,'#536570');
    box(root,0,-h/2-.009,.111,w-.07,.022,.046,'#e9b85f');
    // Two short anti-slip treads braced against the skid, without a ground stairway.
    for(const [v,d,width] of [[.47,.39,.88],[.94,.18,1.03]]){
      box(root,0,v-y-.034,d,width,.068,.235,'#374c54');
      box(root,0,v-y-.016,d+.116,width,.033,.018,'#edb355');
      for(const off of [-.069,0,.069])box(root,0,v-y+.006,d+off,width-.046,.012,.018,'#829695');
      for(const sign of [-1,1]){
        if(v>.6){
          // Tie each end into the skid and the lower fuselage.
          box(root,sign*.355,.565-y,-.005,.057,.81,.061,'#43565d');
          root.children.at(-1).rotation.x=Math.atan2(.335,.76);
        }
        const end=v<.6?.18:1.18,reach=v<.6?.56:.81;
        box(root,sign*.355,(v+end)/2-y,d-reach/2,.053,.06,Math.hypot(v-end,reach),trim);
        root.children.at(-1).rotation.x=Math.atan2(v-end,reach);
      }
    }
  }else{
    box(root,0,-h/2-.022,.074,w+.09,.044,.25,'#e4ad48');
    box(root,-w*.52,h/2+.019,-.025,w*2.15,.052,.064,trim);
    panel(leaf,0,0,0,w+.034,h+.02,.068,.084,ivory);
    panel(leaf,0,-.593,.038,w+.032,.31,.013,.025,accent);
    panel(leaf,0,-.425,.045,w+.025,.024,.012,.01,'#d6a551');
    const pane=.4;
    panel(leaf,0,h*.19,.043,pane,h*.39,.034,pane*.36,'#54676d');
    panel(leaf,0,h*.19,.069,pane-.064,h*.39-.068,.028,pane*.32,'#163a50');
    panel(leaf,0,h*.295,.087,pane*.65,.04,.009,.018,'#8fbac1');
    panel(leaf,w*.28,-.12,.07,.2,.068,.06,.024,trim);
  }
  if(!heli&&deck){
    const rise=sill+.01,n=13,run=.295;
    for(let i=0;i<n;i++){
      const height=-h/2-rise*i/n,offset=.32+i*run;
      box(root,0,height-.045,offset,w+.1,.09,run+.009,'#415864');
      box(root,0,height-.008,offset+.12,w+.1,.018,.047,'#ffca66');
      for(const d of [-1,1]){
        box(root,d*(w/2+.01),height-.12,offset,.06,.2,run+.012,'#809498');
      }
    }
    for(const d of [-1,1]){
      const a=d*(w/2+.025);
      box(root,a,-h/2-rise/2-.04,.32+run*(n-1)/2,.085,.105,Math.hypot(run,rise/n)*n,trim);
      root.children.at(-1).rotation.x=side*Math.atan2(rise/n,run);
      box(root,a,-h/2-rise*.5,.32,.07,rise,.07,trim);
      box(root,a,-h/2-rise+.035,.32+run*(n-1)/2,.10,.07,run*n,'#33434b');
      for(const i of [1,n-1])box(root,a,-h/2-rise*i/n+.38,.32+run*i,.045,.88,.045,trim);
      box(root,a,-h/2-rise/2+.81,.32+run*n/2,.055,.05,Math.hypot(run,rise/n)*(n-2)+.11,'#c6d5d4');
      root.children.at(-1).rotation.x=side*Math.atan2(rise/n,run);
    }
  }
  // Batch stationary pieces and the moving panel separately.
  const finish=group=>{
    const points=[],normals=[],colors=[];
    for(const child of [...group.children]){
      if(!child.isMesh)continue;
      const {index,attributes:{position,normal}}=child.geometry;
      child.updateMatrix();
      const nm=new T.Matrix3().getNormalMatrix(child.matrix),v=new T.Vector3();
      for(let j=0;j<(index?.count??position.count);j++){
        const i=index?index.getX(j):j;
        v.fromBufferAttribute(position,i).applyMatrix4(child.matrix).toArray(points,points.length);
        v.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize().toArray(normals,normals.length);
        child.material.color.toArray(colors,colors.length);
      }
      group.remove(child);
    }
    const g=new T.BufferGeometry();
    for(const [key,array] of [['position',points],['normal',normals],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(array,3));
    group.add(new T.Mesh(g,finishMat));
    return g;
  };
  const finishMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.48});
  const fixed=finish(root),moving=finish(leaf);
  shapes.forEach(g=>g.dispose());cube.dispose();materials.forEach(m=>m.dispose());
  return {
    show(amount){
      root.visible=true;hull.material=cut;
      if(heli){
        leaf.rotation.y=.225*amount;
        leaf.position.set(-amount*(w+.11),0,-.164*ease(amount*5)+.18*amount*amount);
      }else leaf.position.set(-amount*(w+.09),0,side*(.065+.065*ease(amount*4)));
    },
    hide(){root.visible=false;hull.material=original;},
    shot(aspect){
      const distance=deck&&!heli?5.4:heli?(aspect<1?5.2:4.4):aspect<1?4.35:3.9;
      return {pos:root.localToWorld(new T.Vector3(deck&&!heli?-3.25:-1.65,.29,side*distance)),
        target:root.localToWorld(new T.Vector3(-.24,heli?-.49:deck?-.94:-.12,0)),fov:aspect<1?69:52};
    },
    dispose(){this.hide();root.removeFromParent();fixed.dispose();moving.dispose();cut.dispose();finishMat.dispose();}
  };
}

export function createBoarding(island){
  const doors=new Map();
  let current=null,elapsed=0,active=false,fromDeck=false;
  function select(kind,deck){
    const heli=kind==='heli';
    const craft=heli?island.deckAircraft[1]:deck?island.deckAircraft[0]:island.root.getObjectByName('未来島・搭乗口01の旅客機');
    const key=heli?kind:kind+(deck?'-deck':'-airport');
    if(!doors.has(key))doors.set(key,makeDoor(craft,heli,deck));
    const next=doors.get(key);
    if(current!==next&&current){if(current===doors.get('heli'))current.show(0);else current.hide();}
    current=next;
  }
  // The short footboards and the closed door stay on the shuttle in flight.
  select('heli',false);
  const shuttle=current;
  shuttle.show(0);current=null;
  function reset(){if(current===shuttle)shuttle.show(0);else current?.hide();current=null;active=false;}
  return {
    get active(){return active;},
    get label(){return boardingStep(fromDeck,elapsed).label;},
    gate({phase,kind,progress}){
      if(!kind||progress<.53){reset();return;}
      select(kind,false);
      current.show(ease((progress-.8)/.17));
    },
    begin(kind,deck){
      select(kind,deck);elapsed=0;active=true;fromDeck=deck;
      current.show(boardingStep(deck,0).amount);
    },
    advance(dt){
      if(!active)return;
      elapsed+=dt;
      const step=boardingStep(fromDeck,elapsed);
      if(step.done)reset();else current.show(step.amount);
    },
    shot(aspect){return current.shot(aspect);},
    reset,
    dispose(){reset();for(const door of doors.values())door.dispose();doors.clear();}
  };
}
