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

function makeDoor(craft,heli){
  const side=heli?-1:1,x=heli?.03:9.52,y=heli?2.21:3.23,z=heli?1.68:1.72;
  const w=heli?1.06:.87,h=heli?1.84:1.52;
  const hull=craft.children[0],original=hull.material,cut=original.clone();
  // Clip only this aircraft's local skin, including the helicopter's overlapping window.
  cut.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 doorLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndoorLocal=position;');
    shader.fragmentShader='varying vec3 doorLocal;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(doorLocal.z * ${side.toFixed(1)} > 0.0 && abs(doorLocal.x-${x}) < ${w/2} && abs(doorLocal.y-${y}) < ${h/2})discard;`);
  };
  cut.customProgramCacheKey=()=>heli?'heli-entry':'plane-entry';
  const root=new T.Group(),leaf=new T.Group(),cube=new T.BoxGeometry(),materials=new Map();
  craft.add(root);root.add(leaf);root.position.set(x,y,side*z);root.visible=false;
  function box(group,a,b,c,width,height,depth,color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.55}));
    const mesh=new T.Mesh(cube,materials.get(color));
    mesh.scale.set(width,height,depth);mesh.position.set(a,b,c*side);group.add(mesh);
  }
  const trim='#536775',ivory='#f7f3e6',accent=heli?'#ee7135':'#156575';
  box(root,0,0,-1.17,w,h,.05,'#213649');
  box(root,0,.12,-1.11,w*.69,h*.69,.06,'#475d67');
  box(root,0,h*.36,-1.06,w*.60,.055,.04,'#ffde90');
  for(const d of [-1,1]){
    box(root,d*w/2,0,-.58,.056,h+.06,1.18,trim);
    box(root,0,d*h/2,-.58,w,.056,1.18,d<0?'#919da1':ivory);
    box(root,d*(w/2+.02),0,0,.055,h+.10,.045,ivory);
  }
  box(root,0,-h/2,.055,w+.09,.055,.18,'#e4ad48');
  box(root,-w*.53,h/2+.033,-.015,w*2.17,.062,.07,trim);
  box(leaf,0,0,0,w,h,.07,ivory);
  box(leaf,0,-h*.32,.04,w,heli?.33:.085,.022,accent);
  box(leaf,0,h*.19,.05,w*.57,h*.34,.03,trim);
  box(leaf,0,h*.19,.07,w*.48,h*.29,.026,'#1e485f');
  box(leaf,0,h*.29,.09,w*.4,.029,.01,'#8fbac1');
  box(leaf,w*.28,-.12,.081,.21,.046,.08,trim);
  return {
    show(amount){
      root.visible=true;hull.material=cut;
      leaf.position.set(-amount*(w+.09),0,side*(.06+.13*ease(amount*4)));
    },
    hide(){root.visible=false;hull.material=original;},
    shot(aspect){
      const distance=aspect<1?3.55:2.74;
      return {pos:root.localToWorld(new T.Vector3(-.91,.16,side*distance)),
        target:root.localToWorld(new T.Vector3(-.34,0,0)),fov:aspect<1?69:52};
    },
    dispose(){this.hide();root.removeFromParent();cube.dispose();cut.dispose();materials.forEach(m=>m.dispose());}
  };
}

export function createBoarding(island){
  const doors=new Map();
  let current=null,elapsed=0,active=false,fromDeck=false;
  function select(kind,deck){
    const heli=kind==='heli';
    const craft=heli?island.deckAircraft[1]:deck?island.deckAircraft[0]:island.root.getObjectByName('未来島・搭乗口01の旅客機');
    if(!doors.has(craft))doors.set(craft,makeDoor(craft,heli));
    const next=doors.get(craft);
    if(current!==next)current?.hide();
    current=next;
  }
  function reset(){current?.hide();current=null;active=false;}
  return {
    get active(){return active;},
    get label(){return boardingStep(fromDeck,elapsed).label;},
    gate({phase,kind,progress}){
      if(!kind||progress<.80){reset();return;}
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
    dispose(){for(const door of doors.values())door.dispose();doors.clear();reset();}
  };
}
