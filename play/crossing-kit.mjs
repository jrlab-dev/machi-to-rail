// Fittings and synthesized alarms shared by the crossing, workshop, and towns.
export const options = Object.freeze({
  bell: Object.freeze(['金属の鐘', '四角いスピーカー', '小さな丸いラッパ', '格子つきスピーカー']),
  mast: Object.freeze(['丸い支柱', '角ばった支柱', '低い支柱', '門型の支柱']),
  mastColor: Object.freeze(['黄と黒', '銀と黒', '深い緑', '白と朱']),
  lamp: Object.freeze(['丸い赤灯', '丸い粒の赤灯', '角形の赤灯', '小さな赤灯']),
  lampLayout: Object.freeze(['横に２灯', '縦に２灯', '高い横並び']),
  barrier: Object.freeze(['ふつうの遮断機', '入口・出口の４本', '歩行者向け', '遮断棒なし', '小さな遮断機']),
  stripe: Object.freeze(['黄と黒のななめ模様', '白と朱の帯', '黄と黒の帯', '黄と黒の細かい帯']),
  sign: Object.freeze(['黄と黒のＸ形', '白いＸ形', '複線のＸ形', '小さなひし形', '標識なし']),
  indicator: Object.freeze(['長い矢印', '小さな三角矢印', '矢印なし']),
});

export const sounds = Object.freeze([
  '昔の金属鐘', '電子和音（700／750 Hz）', 'やわらかい電子音', '高い電子音',
  '低く太い電子音', '速くきざむ音', 'ゆっくり鳴る鐘', '高低が交互の音',
  'トン・トンと鳴る音', '余韻のある電子音', '打ち子の音がする鐘', '街角のチャイム',
]);

export const presets = Object.freeze([
  { name:'昔の金属鐘', kind:0, sound:0, bell:0, mast:0, mastColor:0, lamp:0, lampLayout:0, barrier:0, stripe:0, sign:0, indicator:0 },
  { name:'現代の電子踏切', kind:1, sound:1, bell:1, mast:1, mastColor:0, lamp:1, lampLayout:0, barrier:0, stripe:2, sign:0, indicator:0 },
  { name:'歩行者専用', kind:2, sound:2, bell:2, mast:2, mastColor:3, lamp:3, lampLayout:1, barrier:2, stripe:1, sign:1, indicator:1 },
  { name:'遮断棒４本', kind:3, sound:3, bell:3, mast:1, mastColor:0, lamp:2, lampLayout:2, barrier:1, stripe:0, sign:0, indicator:0 },
  { name:'複線の大型踏切', kind:4, sound:4, bell:3, mast:3, mastColor:0, lamp:2, lampLayout:2, barrier:0, stripe:2, sign:2, indicator:0 },
  { name:'田舎の小さな踏切', kind:5, sound:6, bell:0, mast:2, mastColor:2, lamp:3, lampLayout:0, barrier:4, stripe:3, sign:3, indicator:1 },
  { name:'遮断棒のない踏切', kind:6, sound:8, bell:2, mast:0, mastColor:1, lamp:0, lampLayout:1, barrier:3, stripe:2, sign:1, indicator:2 },
  { name:'路面電車の踏切', kind:7, sound:11, bell:1, mast:1, mastColor:1, lamp:2, lampLayout:1, barrier:0, stripe:1, sign:3, indicator:1 },
].map(Object.freeze));

const choice = (n, size, fallback = 0) => Number.isInteger(n) && n >= 0 && n < size ? n : fallback;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

export function makeGate(T, config, { width = 8, depth = 9 } = {}) {
  const preset = presets[choice(config?.kind, presets.length)];
  const c = Object.fromEntries(Object.entries(options).map(([k, values]) => [k, choice(config?.[k], values.length, preset[k])]));
  const road = Number.isFinite(width) && width > 0 ? width : 8;
  const gap = Number.isFinite(depth) && depth > 0 ? depth : 9;
  const group = new T.Group();
  group.name = 'crossing-kit';
  const geometry = {
    box: new T.BoxGeometry(1,1,1),
    cylinder: new T.CylinderGeometry(1,1,1,16),
    sphere: new T.SphereGeometry(1,12,8),
    hood: new T.CylinderGeometry(1,1.06,1,14,1,true,Math.PI / 2,Math.PI),
  };
  const materials = [];
  const mat = (color, extra) => {
    const result = new T.MeshStandardMaterial({ color, roughness:0.77, ...extra });
    materials.push(result);
    return result;
  };
  const yellow = mat(0xffc21e), yellowTrim = mat(0xd99215), black = mat(0x292822),
    frame = mat(0x343b3d), silver = mat(0xaebbb9,{metalness:.26}),
    concrete = mat(0xaaaba3), zinc = mat(0x586665,{metalness:.16}),
    ivory = mat(0xf7eedb), green = mat(0x456552), vermilion = mat(0xd54635),
    ruby = mat(0x561315,{roughness:.36}), red = mat(0xff382c,{emissive:0xff2016,emissiveIntensity:1.55}),
    reflector = mat(0xffbe53,{emissive:0xff7015,emissiveIntensity:.38}),
    amber = mat(0xffd35b,{emissive:0xffac17,emissiveIntensity:1.75}),
    unlitArrow = mat(0x554631), brass = mat(0xa4824d,{roughness:.45,metalness:.33});
  const mastPair = [[yellow,black],[silver,frame],[green,zinc],[ivory,vermilion]][c.mastColor];
  const fits = [], arms = [], arrowSets = [], batches = [];

  function part(parent, type, material, sx, sy, sz, x, y, z) {
    const m = new T.Mesh(typeof type === 'string' ? geometry[type] : type, material);
    m.scale.set(sx,sy,sz);
    m.position.set(x,y,z);
    parent.add(m);
    return m;
  }
  function pivot(parent, name, x, y, z, angle = 0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x,y,z);
    g.rotation.y = angle;
    parent.add(g);
    return g;
  }
  const box = (p,m,sx,sy,sz,x,y,z) => part(p,'box',m,sx,sy,sz,x,y,z);
  const cyl = (p,m,sx,sy,sz,x,y,z) => part(p,'cylinder',m,sx,sy,sz,x,y,z);
  function faceCyl(p,m,rx,ry,t,x,y,z) {
    const mesh = cyl(p,m,rx,t,ry,x,y,z);
    mesh.rotation.x = Math.PI/2;
    return mesh;
  }
  function plinth(p,w,d) {
    box(p,concrete,w,.15,d,0,.075,0);
    box(p,zinc,w*.74,.07,d*.70,0,.183,0);
  }
  function upright(p,h,scale=1) {
    const square = c.mast === 1 || c.mast === 3;
    const ring = (m,r,a,b) => square
      ? box(p,m,r*2,(b-a),r*2,0,(a+b)/2,0)
      : cyl(p,m,r,(b-a),r,0,(a+b)/2,0);
    plinth(p,.63*scale,.63*scale);
    ring(mastPair[0],.118*scale,.19,h);
    const band = Math.min(.31,h*.087);
    for(let i=0;i<4;i++) {
      const start = .28+(band*2*i);
      ring(mastPair[1],.124*scale,start,start+band);
    }
    ring(silver,.148*scale,h-.087,h+.032);
  }
  function alarmHousing(p,h) {
    const g = pivot(p,'bell',.08,h,.1);
    box(g,frame,.30,.21,.29,-.08,-.094,-.1);
    if (c.bell === 0) {
      cyl(g,brass,.30,.065,.30,.05,-.023,.03);
      cyl(g,frame,.275,.026,.275,.05,-.065,.03);
      part(g,'sphere',brass,.276,.181,.276,.05,.002,.03);
      cyl(g,brass,.045,.085,.045,.05,-.102,.03);
    } else if (c.bell === 2) {
      faceCyl(g,zinc,.22,.163,.20,0,.03,.12);
      faceCyl(g,frame,.181,.130,.035,0,.03,.222);
      faceCyl(g,silver,.091,.066,.04,0,.03,.25);
    } else {
      const large = c.bell === 3;
      box(g,zinc,large?.57:.42,large?.40:.30,.29,0,.04,.04);
      box(g,frame,large?.49:.35,large?.31:.23,.032,0,.04,.2);
      for(let i=0;i<(large?5:3);i++) box(g,zinc,large?.37:.26,.019,.034,0,-.05+i*.05,.22);
    }
  }
  function crossbuck(p,h) {
    if(c.sign === 4) return;
    const g = pivot(p,'crossbuck',0,h,.18);
    if(c.sign === 3) {
      box(g,black,.65,.65,.092,0,0,0).rotation.z = Math.PI/4;
      box(g,yellow,.55,.55,.047,0,0,.059).rotation.z = Math.PI/4;
      for(const a of [-1,1]) box(g,black,.48,.10,.039,0,0,.092).rotation.z = a*Math.PI/4;
    } else {
      const pale = c.sign === 1;
      const large = c.sign === 2;
      const len = large ? 1.59 : 1.35;
      for(const a of [-1,1]) {
        const blade = pivot(g,'sign-blade',0,0,.042*a);
        blade.rotation.z = a*.65;
        box(blade,black,len,.237,.115,0,0,0);
        box(blade,pale ? ivory : yellow,len-.063,.174,.05,0,0,.073);
        for(const end of [-1,1]) box(blade,pale ? vermilion : black,.145,.174,.023,end*(len*.348),0,.10);
      }
      faceCyl(g,silver,.055,.055,.036,0,0,.177);
      if(large) {
        for(const a of [-1,1]) box(g,yellow,.49,.115,.055,a*.155,-.55,.066).rotation.z = a*.35;
      }
    }
  }
  function eyes(p,x,y,r) {
    const g = pivot(p,'alarm-light',x,y,.05);
    let lens;
    if(c.lamp === 2) {
      box(g,black,r*2.33,r*1.76,.245,0,0,.02);
      box(g,zinc,r*1.99,r*1.49,.058,0,0,.158);
      lens = box(g,ruby,r*1.71,r*1.19,.038,0,0,.196);
      box(g,frame,r*2.08,.066,.32,0,r*.77,.255).rotation.x = -.10;
      for(const a of [-1,1]) box(g,frame,.053,r*.75,.23,a*r*.98,r*.40,.275);
    } else {
      const hood = part(g,'hood',black,r*1.15,.33,r*1.12,0,0,.26);
      hood.rotation.x = Math.PI/2;
      faceCyl(g,black,r*1.28,r*1.28,.21,0,0,.015);
      faceCyl(g,zinc,r*1.07,r*1.07,.064,0,0,.131);
      lens = part(g,'sphere',ruby,r*.94,r*.94,.077,0,0,.164);
      if(c.lamp === 1) {
        for(const [dx,dy] of [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]]) {
          const dot = part(g,'sphere',ivory,.019,.019,.011,dx*r*.44,dy*r*.42,.23);
          dot.visible = false;
          (lens.userData.dots ??= []).push(dot);
        }
      }
    }
    lens.name = 'red-lens';
    lens.userData.active = false;
    return lens;
  }
  function arrowGeometry() {
    const outline = c.indicator === 1
      ? [[-.12,-.11],[.13,0],[-.12,.11]]
      : [[-.20,-.069],[.025,-.069],[.025,-.131],[.214,0],[.025,.131],[.025,.069],[-.20,.069]];
    const shape = new T.Shape();
    outline.forEach(([x,y],i)=>i ? shape.lineTo(x,y) : shape.moveTo(x,y));
    shape.closePath();
    return new T.ShapeGeometry(shape);
  }
  if(c.indicator !== 2) geometry.arrow = arrowGeometry();

  function signal(p,side,ry,low=false) {
    const g = pivot(p,'road-signal',0,ry,0);
    const vertical = c.lampLayout === 1;
    const r = c.lamp === 3 ? .167 : c.lampLayout === 2 ? .292 : .238;
    const span = r*1.39;
    box(g,frame,vertical ? r*1.39 : span*2+r*1.63,vertical ? span*2+r*1.49 : r*1.69,.145,0,0,-.015);
    const first = eyes(g,vertical ? 0 : -span,vertical ? span : 0,r);
    const second = eyes(g,vertical ? 0 : span,vertical ? -span : 0,r);
    fits.push({first,second});
    if(c.indicator !== 2) {
      const board = pivot(g,'direction-indicator',0,vertical ? -span-r-.24 : -r-.24,.099);
      box(board,zinc,1.10,.422,.170,0,0,0);
      box(board,black,1.02,.333,.058,0,0,.101);
      const arrows = [-1,1].map(x=>{
        const arrow = part(board,'arrow',unlitArrow,1,1,1,x*.253,0,.135);
        arrow.rotation.z = x < 0 ? Math.PI : 0;
        arrow.name = x*side > 0 ? 'arrow-positive-x' : 'arrow-negative-x';
        arrow.userData.active = false;
        return { arrow, bit:x*side>0 ? 1 : 2 };
      });
      arrowSets.push(...arrows);
    }
    if(low && c.barrier === 2) {
      box(g,frame,.30,.28,.13,0,-1.03,.039);
      box(g,ivory,.186,.143,.038,0,-1.03,.122);
    }
  }

  function stripedArm(p,L,h,d) {
    const light = c.stripe === 1 ? ivory : yellow;
    const dark = c.stripe === 1 ? vermilion : black;
    box(p,light,L,h,d,L/2,0,0);
    const margin = Math.min(.22,L*.16);
    const run = L-2*margin;
    const n = Math.max(1,Math.round(run / (c.stripe === 3 ? .53 : .91)));
    const pitch = run / n;
    if(c.stripe === 0) {
      const shape = new T.Shape();
      shape.moveTo(-.47,-.50);
      shape.lineTo(.11,-.50);
      shape.lineTo(.43,.50);
      shape.lineTo(-.15,.50);
      shape.closePath();
      geometry.slant ??= new T.ShapeGeometry(shape);
      if (!geometry.slantBack) {
        geometry.slantBack = geometry.slant.clone();
        geometry.slantBack.rotateY(Math.PI);
      }
      for(let i=0;i<n;i++) {
        const x = margin+(i+.5)*pitch;
        part(p,'slant',dark,pitch,h,1,x,0,d*.505);
        part(p,'slantBack',dark,pitch,h,1,x,0,-d*.505);
        box(p,dark,pitch*.58,.012,d,x+pitch*.14,h*.502,0);
        box(p,dark,pitch*.58,.012,d,x-pitch*.18,-h*.502,0);
      }
    } else {
      for(let i=0;i<n;i++) box(p,dark,pitch*.54,h+.009,d+.009,margin+(i+.5)*pitch,0,0);
    }
    box(p,dark,.11,h*1.19,d*1.38,L-.022,0,0);
  }

  function barrier(p,roadside,isExit) {
    if(c.barrier === 3) return;
    const small = c.barrier === 2 || c.barrier === 4;
    const y = c.barrier === 2 ? .84 : small ? 1.00 : 1.23;
    const g = pivot(p,isExit ? 'exit-barrier' : 'entrance-barrier',0,0,0,roadside>0 ? Math.PI : 0);
    plinth(g,small?.52:.78,small?.59:.79);
    box(g,black,small?.30:.43,y-.2,small?.36:.49,0,(y+.20)/2,0);
    box(g,c.barrier===2 ? ivory : yellow,small?.43:.62,.435,small?.43:.61,0,y-.09,0);
    box(g,yellowTrim,small?.40:.56,.068,small?.405:.56,0,y+.151,0);
    box(g,frame,small?.223:.35,.257,.026,0,y-.096,.319*(small?.72:1));
    for(const z of [-1,1]) faceCyl(g,silver,.065,.065,.025,0,y+.035,z*.318*(small?.72:1));
    const arm = pivot(g,'boom',0,y,.036);
    const span = road/2+.34;
    stripedArm(arm,span,small?.109:.145,small?.107:.138);
    box(arm,zinc,.32,.187,.179,-.11,0,0);
    box(arm,black,.326,.23,.33,-.367,0,0);
    const tip = box(arm,reflector,.18,.103,.15,span-.185,0,0);
    arms.push({arm,isExit,tip});
    if (c.barrier === 2) {
      box(arm,ivory,span*.78,.041,.07,span*.45,-.27,0);
      for (const x of [.135,.31,.49,.67,.81]) box(arm,vermilion,.032,.258,.059,span*x,-.138,0);
    }
  }

  for(const side of [-1,1]) {
    const entrance = -side;
    const approachZ = side*gap/2;
    const signalX = road/2+(c.mast===3 ? .72 : .61);
    const z = approachZ-side*.28;
    const foot = pivot(group,'warning-mast',entrance*signalX,0,z,side>0 ? 0 : Math.PI);
    const height = c.mast === 2 ? 2.83 : c.mast === 3 ? 6.67 : c.lampLayout === 2 ? 4.69 : 4.30;
    upright(foot,height,c.mast===3 ? 1.36 : 1);
    const faceY = c.mast === 2 ? 1.85 : c.lampLayout === 2 ? 3.12 : 2.71;
    alarmHousing(foot,height-.62);
    crossbuck(foot,height-.05);
    signal(foot,side,faceY,c.mast===2);
    const pedShorter = c.barrier === 2;
    const mountX = road/2+(pedShorter ? .34 : .52);
    if(c.barrier !== 3) {
      barrier(pivot(group,'barrier-base',entrance*mountX,0,approachZ+side*.39),entrance,false);
      if(c.barrier === 1) barrier(pivot(group,'barrier-base',-entrance*mountX,0,approachZ-side*.17),-entrance,true);
    }
    if(c.mast === 3) {
      const other = pivot(group,'gantry-mast',-entrance*signalX,0,z);
      upright(other,height,1.36);
      const gantry = pivot(group,'gantry',0,0,z,side>0 ? 0 : Math.PI);
      for(const lift of [0,.48]) box(gantry,mastPair[0],signalX*2+.32,.17,.25,0,height-.2+lift,0);
      const steps = Math.max(2,Math.ceil(signalX*2/1.11));
      for(let j=0;j<steps;j++) {
        const xx = ((j+.5)/steps-.5)*signalX*2;
        box(gantry,zinc,.105,.605,.153,xx,height+.035,0).rotation.z = (j%2 ? -1 : 1)*.71;
      }
      signal(gantry,side,height-.58);
    }
  }

  // Static fittings share draw calls. A boom keeps its own batches so it can swing
  // without moving the base, while signal and arrow faces can change materials.
  function batchFittings() {
    const changing = new Set();
    for (const {first,second} of fits) for (const lens of [first,second]) {
      changing.add(lens);
      for(const dot of lens.userData.dots || []) changing.add(dot);
    }
    for (const {arrow} of arrowSets) changing.add(arrow);
    for (const {tip} of arms) changing.add(tip);
    const stages = new Set([group,...arms.map(({arm})=>arm)]);
    const byStage = new Map();
    group.updateMatrixWorld(true);
    group.traverse(mesh=>{
      if(!mesh.isMesh || changing.has(mesh)) return;
      let stage=mesh.parent;
      while (!stages.has(stage)) stage=stage.parent;
      const sets=byStage.get(stage) ?? new Map();
      byStage.set(stage,sets);
      const key=mesh.geometry.id+':'+mesh.material.id;
      const pieces=sets.get(key) ?? [];
      sets.set(key,pieces);
      pieces.push(mesh);
    });
    const local = new T.Matrix4(), inverse = new T.Matrix4();
    for (const [stage,sets] of byStage) {
      inverse.copy(stage.matrixWorld).invert();
      for (const pieces of sets.values()) {
        if (pieces.length<2) continue;
        const batch = new T.InstancedMesh(pieces[0].geometry,pieces[0].material,pieces.length);
        batch.name = 'static-fittings';
        pieces.forEach((mesh,i)=>{
          batch.setMatrixAt(i,local.multiplyMatrices(inverse,mesh.matrixWorld));
          mesh.removeFromParent();
        });
        batch.instanceMatrix.needsUpdate = true;
        stage.add(batch);
        batches.push(batch);
      }
    }
  }
  function setLamp(lens,enabled) {
    if(lens.userData.active === enabled) return;
    lens.material = enabled ? red : ruby;
    lens.userData.active = enabled;
    for(const dot of lens.userData.dots || []) dot.visible = enabled;
  }

  function update(open,alarm,dir,time) {
    const t = Number.isFinite(time) ? Math.max(0,time) : 0;
    const p = Number.isFinite(open) ? clamp(open,0,1) : 1;
    const firstOn = Math.floor(t*2.5)%2 === 0;
    for(const {first,second} of fits) {
      setLamp(first,!!alarm && firstOn);
      setLamp(second,!!alarm && !firstOn);
    }
    for(const {arrow,bit} of arrowSets) {
      const enabled = !!alarm && !!(dir&bit);
      arrow.material = enabled ? amber : unlitArrow;
      arrow.userData.active = enabled;
    }
    for(const {arm,isExit,tip} of arms) {
      // Exit booms stay clear for longer while closing and rise first on opening.
      const q = c.barrier === 1 ? (isExit ? clamp(p/.74,0,1) : clamp((p-.24)/.76,0,1)) : p;
      arm.rotation.z = q*(Math.PI*.476);
      tip.material = alarm && firstOn ? red : reflector;
    }
  }
  let disposed = false;
  function dispose() {
    if(disposed) return;
    disposed = true;
    group.removeFromParent();
    group.clear();
    batches.forEach(batch=>batch.dispose());
    Object.values(geometry).forEach(g=>g.dispose());
    materials.forEach(m=>m.dispose());
  }

  batchFittings();
  update(1,false,0,0);
  return {group,update,dispose};
}

// The pulse caller owns its volume node, so it can mute tails immediately.
export function strike(ctx,destination,soundIndex,beatIndex=0,volume=1) {
  const index = choice(soundIndex,sounds.length);
  const odd = Number.isFinite(beatIndex) && Math.abs(Math.trunc(beatIndex)%2) === 1;
  const interval = [.53,.41,.55,.39,.61,.265,.83,.46,.76,.67,odd ? .57 : .44,.79][index];
  const level = Number.isFinite(volume) ? clamp(volume,0,1) : 0;
  if (!ctx || !destination || !level) return interval;
  const t = ctx.currentTime + .003;

  function tone(f,amp,duration,{delay=0,type='sine',attack=.009,glide=1,hold=0}={}) {
    const at = t+delay;
    const end = at+duration;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const max = amp*level*[1,.61,1,.94,.83,.86,1,.84,1.04,.95,1,.92][index];
    const floor = Math.min(.00008,max*.04);
    osc.type = type;
    osc.frequency.setValueAtTime(f,at);
    if(glide !== 1) osc.frequency.exponentialRampToValueAtTime(f*glide,end);
    env.gain.setValueAtTime(floor,at);
    env.gain.linearRampToValueAtTime(max,at+attack);
    if(hold) env.gain.setValueAtTime(max,at+attack+hold);
    env.gain.exponentialRampToValueAtTime(floor,end);
    osc.connect(env);
    env.connect(destination);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
    osc.start(at);
    osc.stop(end+.012);
  }
  function bell(f,length,amp=1,delay=0,bright=1) {
    // Inharmonic modes decay at different speeds, like a struck metal dome.
    tone(f,.072*amp,length,{delay,attack:.004});
    tone(f*1.508,.036*amp,length*.72,{delay,attack:.003});
    tone(f*2.086,.031*amp*bright,length*.49,{delay,attack:.003});
    tone(f*3.34,.017*amp*bright,length*.24,{delay,attack:.002});
    tone(f*4.19,.009*amp*bright,length*.105,{delay,attack:.001});
  }

  switch(index) {
    case 0:
      bell(713,1.18,.94,0,1.25);
      tone(738,.025,.74,{attack:.002});
      tone(2130,.014,.48,{attack:.001});
      break;
    case 1:
      tone(700,.085,.23,{attack:.014,hold:.122});
      tone(750,.066,.224,{attack:.017,hold:.118});
      break;
    case 2:
      tone(545,.096,.29,{attack:.045,hold:.020});
      tone(1090,.015,.21,{attack:.033});
      break;
    case 3:
      tone(1100,.085,.165,{type:'triangle',glide:1.08,attack:.017,hold:.041});
      tone(1650,.019,.114,{glide:.975,attack:.015});
      break;
    case 4:
      tone(375,.091,.336,{type:'triangle',attack:.019,hold:.14});
      tone(557,.031,.287,{glide:.987,attack:.012,hold:.090});
      tone(180,.028,.193,{attack:.025});
      break;
    case 5:
      tone(865,.090,.100,{type:'triangle',attack:.008,hold:.046});
      tone(1190,.023,.080,{attack:.010});
      break;
    case 6:
      bell(481,1.58,1,0,.72);
      tone(486,.019,.81,{attack:.007});
      break;
    case 7:
      tone(odd ? 565 : 889,.100,odd ? .30 : .18,
        {type:odd ? 'triangle' : 'sine',attack:odd?.017:.010,hold:.083});
      tone(odd?715:1333,.016,.132,{attack:.019});
      break;
    case 8:
      tone(795,.102,.212,{type:'triangle',attack:.008,glide:.89});
      tone(752,.072,.246,{type:'triangle',glide:.91,delay:.181});
      tone(260,.022,.080,{attack:.004,glide:.67});
      break;
    case 9:
      tone(702,.095,.211,{attack:.014,hold:.085});
      tone(704,.041,.243,{delay:.119,attack:.022});
      tone(690,.019,.247,{delay:.239,attack:.028});
      tone(1053,.024,.37,{attack:.043});
      break;
    case 10:
      tone(226,.027,.047,{attack:.002,glide:.47,type:'triangle'});
      tone(2489,.018,.034,{attack:.001,glide:.77});
      bell(odd ? 589 : 607,.76,odd ? .76 : .93,.015,1.04);
      break;
    case 11:
      tone(880,.084,.301,{type:'triangle',attack:.022,hold:.043});
      tone(1320,.018,.215,{attack:.018});
      tone(660,.081,.37,{type:'triangle',delay:.174,attack:.022,hold:.065});
      tone(990,.014,.262,{delay:.174,attack:.021});
      break;
  }

  return interval;
}
