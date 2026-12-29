// Each atlas tile covers four bays by four storeys. Dimensions in metres drive
// the repeat count, so a taller building gains floors without stretching glass.
const tileSize = 128;
const wall = ['#96aeb4','#d2cabc','#d5cabb','#baafa4','#d8cec0','#a6b2bb'];
const glass = ['#688998','#8da7b0','#607989','#a3b5bb','#748f9b','#b2bfc0'];
let sharedMaterial;

function makeAtlas(T) {
  const canvas = document.createElement('canvas');
  canvas.width = 4 * tileSize;
  canvas.height = 2 * tileSize;
  const ctx = canvas.getContext('2d');
  function rect(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  const lights = [[0,5,14],[2,8,13],[2,4,9,12],[6,13],[1,8,10],[3,5,12],[]];
  for (let kind = 0; kind < 8; kind++) {
    ctx.save();
    ctx.translate(kind % 4 * tileSize, Math.floor(kind / 4) * tileSize);
    rect(wall[kind] || '#afb7b8', 0, 0, tileSize, tileSize);
    for (let floor = 0; floor < 4; floor++) {
      for (let bay = 0; bay < 4; bay++) {
        const x = bay * 32, y = floor * 32;
        if (kind === 7) {
          rect('#a4aeb0', x, y, 32, 1);
          rect('#bdc3c1', x, y, 1, 32);
          continue;
        }
        const v = (floor*11 + bay*7 + kind + floor*bay) % 17;
        const inset = [1,2,4,5,3,1,1][kind], top = [1,5,3,5,2,2,1][kind];
        const w = 32 - 2*inset, h = [28,17,24,19,25,26,29][kind];
        const u=x+inset, t=y+top, tower=kind===0||kind===5;
        const lit = lights[kind].includes(floor*4+bay);
        // Cast recess, lintel and lower lip into the existing atlas.
        rect('#495862',u,t,w,h);
        const pane=ctx.createLinearGradient(0,t,0,t+h);
        pane.addColorStop(0,lit?'#e49b58':tower?'#7494ac':'#536b77');
        pane.addColorStop(.32,lit?'#ffe0a1':tower?'#adc8d5':glass[v%6]);
        pane.addColorStop(1,lit?'#cf9160':tower?'#3a596e':'#3c545e');
        ctx.fillStyle=pane;ctx.fillRect(u+1,t+1,w-2,h-2);
        rect('#172e424a',u+1,t+1,w-2,2);
        rect('#ffffff49',u+1,t+h-1,w-1,1);
        if(v%4===1&&!lit){
          const drop=4+v%7;
          rect('#d7cab6',u+1,t+1,w-2,drop);
          for(let r=2;r<drop;r+=2)rect('#8c827b80',u+1,t+r,w-2,1);
        }
        if(lit){
          rect('#fff6cb',u+3,t+4,w-7,1);
          rect('#7a4b3977',u+2,t+h-6,6,5);
          rect('#66463c99',u+w-8,t+h-9,4,8);
        }else if(tower){
          rect('#2c425633',u+1,t+h-9,9,8);
          rect('#21374733',u+10,t+h-6,8,5);
        }
        // Soft side folds and a recessed window reveal, baked once into the atlas.
        if(!tower && kind!==6 && v%4!==1 && v%3!==0){
          const left=2+v%5, right=2+(v*3)%5;
          for(const [edge,size] of [[u+1,left],[u+w-1-right,right]]){
            rect(lit?'#b17a52ba':'#d6d5cb99',edge,t+1,size,h-2);
            for(let i=1;i<size;i+=2)rect('#382e3844',edge+i,t+2,1,h-3);
          }
        }
        rect('#192c404d',u+1,t+1,2,h-2);
        rect('#1d2b393f',u+1,t+1,w-2,1);
        rect('#f7f6dc4a',u+w-2,t+2,1,h-3);
        rect(tower?'#486374':'#798384',x+15,t+1,1,h-2);
        rect('#e5e9dc9e',x+16,t+1,1,h-2);
        if(kind===2){
          rect('#546470',x,y+19,32,11);
          rect('#93adb3',x+1,y+20,30,8);
          rect('#e6e7d9',x,y+18,32,2);
          rect('#707f85',x+15,y+20,1,8);
          rect('#d8d1bc',x,y+29,32,3);
          if((floor+bay*3)%5===0){rect('#8e7859',x+2,y+15,9,4);rect('#62805b',x+3,y+12,7,4);}
        }else if(kind===6){
          rect('#2a4755',x+1,y+7,31,2);
          rect('#ffe8b6',x+3,y+4,26,1);
          if((bay+floor)%4===0){
            rect('#38464b',x+3,y+9,26,21);
            rect('#7f9b9d',x+5,y+10,22,19);
            rect('#3f535b',x+15,y+9,2,21);
            rect('#dce3dd',x+12,y+17,1,5);
            rect('#dce3dd',x+19,y+17,1,5);
          }else{
            rect('#304654',x+1,y+24,30,6);
            rect('#d0ad80',x+1,y+23,30,1);
            for(let k=0;k<3;k++){
              const size=3+(k*3+v)%7;
              rect(['#e7c595','#869990','#cf9878'][(v+k)%3],x+3+k*9,y+23-size,6,size);
            }
          }
        }else if(tower){
          rect('#cad7da',x,y,2,32);
          rect('#496578',x,y+28,32,4);
          rect('#a6bcc9',x,y+28,32,1);
        }else{
          rect('#f1e7d9',u-1,t+h,w+2,1);
          rect('#71695e66',u-1,t+h+1,w+2,2);
          rect('#968f8190',x,y+31,32,1);
        }
      }
    }
    if (kind === 7) {
      rect('#959e9d', 0, 0, 128, 128);
      rect('#d6d7cf', 2, 2, 124, 124);
      rect('#b7bab3', 4, 4, 120, 120);
      for (let x = 19; x < 123; x += 19) rect('#adb1ac', x, 5, 1, 117);
      rect('#8a9390', 10, 11, 33, 22);
      rect('#d2d2c5', 9, 9, 31, 19);
      rect('#737e82',42,18,49,2);
      rect('#737e82',89,19,2,63);
      rect('#e3e4dc',42,17,48,1);
      rect('#e3e4dc',88,19,1,61);
      for (const x of [76,90]) {
        rect('#9a9f9a', x + 2, 82, 12, 24);
        rect('#d0d1c9', x, 80, 12, 24);
        for (let y = 83; y < 102; y += 3) rect('#9ca6a4', x + 2, y, 8, 1);
      }
    }
    ctx.restore();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function material(T) {
  if (sharedMaterial) return sharedMaterial;
  const m = new T.MeshStandardMaterial({map: makeAtlas(T), roughness: .79});
  // The two hosts share the same day, amber dusk and blue night sun colours.
  // One clock for all batches, no per-building timers or extra draw passes.
  const evening = {value:0};
  let sun, start = null;
  m.onBeforeRender = (_,scene) => {
    if (!sun || sun.parent!==scene) sun=scene.children.find(child=>child.isDirectionalLight);
    const light=sun?.color;
    if (light && light.r-light.b>.5) {
      const now=performance.now();
      start ??= now;
      evening.value=Math.min(1,(now-start)/14000);
    } else {
      start=null;
      evening.value=light && light.b>light.r ? 1 : 0;
    }
  };
  m.onBeforeCompile = shader => {
    shader.uniforms.urbanEvening = evening;
    shader.vertexShader = 'attribute vec4 urbanTile;\nvarying vec3 urbanUv; varying vec2 facadeInfo;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      bool roof = abs(normal.y) > 0.5;
      float width = abs(normal.x) > 0.5 ? length(instanceMatrix[2].xyz) : length(instanceMatrix[0].xyz);
      float bays = max(1.0, floor(width / 2.85 + 0.5));
      facadeInfo = vec2(uv.y, urbanTile.w*4.0 + urbanTile.z);
      vec2 frontage = uv * vec2(bays, urbanTile.y) * 0.25 + urbanTile.zw;
      if (urbanTile.x == 7.0) frontage = vec2(0.43, 0.52);
      urbanUv = vec3(roof ? uv * 0.99 + 0.005 : frontage, roof ? 7.0 : urbanTile.x);
    `);
    shader.fragmentShader = 'uniform float urbanEvening; varying vec3 urbanUv; varying vec2 facadeInfo;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      vec2 tile = vec2(mod(urbanUv.z, 4.0), 1.0-floor(urbanUv.z/4.0));
      vec2 atlasSize = vec2(4.0, 2.0);
      // Keep the footprint inside the facade tile at smaller mip levels.
      vec2 dx=dFdx(urbanUv.xy), dy=dFdy(urbanUv.xy);
      float widthPx=max(length(dx),length(dy));
      float spread=1.0+0.48*smoothstep(0.024,0.13,widthPx);
      float edge=clamp(0.60*max(0.0,widthPx-0.018)*spread,0.004,0.085);
      // Rotate complete window bays, keeping the derivatives and the lit-pane density.
      vec2 coord = urbanUv.xy;
      if (urbanUv.z < 5.5) {
        vec2 block = floor(coord);
        float phase = dot(block, vec2(.37,.61)) + block.x*block.y*.13 + facadeInfo.y*.43;
        coord.x += .25*floor(4.0*fract(phase));
      }
      vec2 withinTile = clamp(fract(coord), edge, 1.0-edge);
      vec3 paint = textureGrad(map, (tile+withinTile)/atlasSize,
        dx*spread/atlasSize, dy*spread/atlasSize).rgb;
      // Tint diffuse light only. Keep the original paint for night emission.
      vec3 finish = paint;
      float pane = 0.;
      if (urbanUv.z < 5.5) {
        float heightShade = smoothstep(0.0,.65,facadeInfo.x);
        pane = fract(dot(floor(urbanUv.xy*4.0),vec2(.31871,.73211)) + facadeInfo.y);
        finish *= (.76+.30*heightShade)*(.94+.12*pane);
        if (urbanUv.z < .5 || urbanUv.z > 4.5) {
          float lit = smoothstep(.09,.34,paint.r-paint.b);
          float horizon = 1.0-smoothstep(.0,.34,abs(normalize(vViewPosition).y+.09));
          vec3 tint = mix(vec3(.70,.82,.94),vec3(1.13,1.32,1.45),facadeInfo.x);
          tint += vec3(.51,.25,.09)*horizon;
          finish *= mix(tint,vec3(1.0),lit);
        }
      }
      // Attenuate the lower wall and the shopfront beneath the projecting fascia.
      if(urbanUv.z<6.5){
        float foot=smoothstep(0.,urbanUv.z>5.5?.32:.09,facadeInfo.x);
        finish*=.67+.33*foot;
        if(urbanUv.z>5.5) finish*=1.-.23*smoothstep(.72,1.,facadeInfo.x);
      }
      float lamp=1.;
      if(urbanUv.z<5.5 && widthPx<.095){
        float nearPane=1.-smoothstep(.042,.095,widthPx);
        float room=pane;
        // Stagger a subset of warm rooms, with some already lit during the day.
        lamp=1.-nearPane*smoothstep(.22,.32,room)*(1.-smoothstep(room-.15,room,urbanEvening));
        vec3 eye=normalize(vViewPosition);
        float facing=abs(dot(eye,vNormal));
        float glint=1.-smoothstep(.0,.30,abs(facing-.47));
        float blue=smoothstep(.012,.12,paint.b-paint.r);
        float warm=smoothstep(.12,.30,paint.r-paint.b);
        finish=mix(finish,vec3(.41,.62,.81)*paint.g,(1.-lamp)*warm);
        finish+=vec3(.075,.10,.13)*(glint*nearPane*blue);
      }
      diffuseColor.rgb *= finish;
    `);
    // Only warm interior panes contribute a little light after dark.
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      totalEmissiveRadiance += paint * (lamp * 0.28 * smoothstep(0.12, 0.27, paint.r-paint.b));
    `);
  };
  sharedMaterial = m;
  return m;
}

const tints = ['#fffaf3','#f5f5f1','#e7edf1','#efdfd1','#e7e7de','#f8efdf','#e3eaf0'];
function parts(lot, add) {
  const {w, h, d, kind, near} = lot;
  const tint = tints[Math.abs(lot.seed) % tints.length];
  if (lot.plinth) add(0, -.65, 0, w + 3, .65, d + 3, 7, '#c2bfb2');
  if (!near) {
    add(0, 0, 0, w, h, d, kind, tint);
    return;
  }
  const base = Math.min(h * .22, kind === 4 ? 5.1 : 3.8);
  const top = kind === 5 ? h * .78 : h;
  add(0, 0, 0, w * .96, base, d * .96, 6, tint);
  add(0, base, 0, w * .96, top - base, d * .96, kind, tint);
  add(0, base - .26, 0, w, .26, d, 7, '#ddd8cb');
  if (kind === 5) add(-w * .045, top, 0, w * .83, h - top, d * .81, kind, tint);
  if (kind === 3 || kind === 4) {
    const awning = ['#75938a','#ae7862','#7e879c'][lot.seed % 3];
    add(0, base * .79, d * .476, w * .77, .38, d * .046, 7, awning);
  }
  if (kind === 2) {
    const floors = Math.max(1, Math.round((h - base) / 3.25));
    for (let i = 1; i < floors; i++) {
      add(0, base + i * (h - base) / floors - .14, 0, w, .14, d, 7, '#e9e4da');
    }
  }
  // Vertical fins are painted into the glass tile. Solid side slabs obscured windows.
  const cap = kind === 5 ? .83 : .98;
  add(kind === 5 ? -w * .045 : 0, h, 0, w * cap, .22, d * cap, 7, '#d1d3cb');
  add(-w * .18, h + .22, -d * .15, w * .26, Math.min(3.2, h * .08), d * .21, 7, '#d0ccc1');
  add(w * .15, h + .22, d * .11, Math.min(3.8,w*.22), .86, Math.min(2.5,d*.19), 7, '#abb6b4');
}

// One draw for the close buildings and one for the background per street group.
// Ownership follows the host renderer's InstancedMesh disposal lifecycle.
export function addUrbanBuildings(T, group, lots) {
  const dummy = new T.Object3D();
  const color = new T.Color();
  for (const near of [false, true]) {
    const pieces = [];
    const buildings = lots.filter(lot => Boolean(lot.near) === near);
    for (const lot of buildings) {
      const angle = lot.rotation || 0, cos = Math.cos(angle), sin = Math.sin(angle);
      parts(lot, (x, y, z, w, h, d, tile, tint) => {
        const floors = tile === 6 ? 1 : Math.max(1, Math.round(h / (tile === 2 ? 3.25 : 3.85)));
        pieces.push({x: lot.x + x*cos + z*sin, y: (lot.y ?? 0) + y + h/2,
          z: lot.z + z*cos - x*sin, w, h, d, angle, tile, floors, tint, seed: lot.seed});
      });
    }
    if (!pieces.length) continue;
    const geometry = new T.BoxGeometry();
    const mesh = new T.InstancedMesh(geometry, material(T), pieces.length);
    const tiles = new Float32Array(pieces.length * 4);
    pieces.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.y = p.angle;
      dummy.scale.set(p.w, p.h, p.d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(p.tint));
      tiles.set([p.tile, p.floors, (p.seed & 3) / 4, ((p.seed >>> 2) & 3) / 4], i * 4);
    });
    geometry.setAttribute('urbanTile', new T.InstancedBufferAttribute(tiles, 4));
    mesh.name = near ? 'urban-street-fronts' : 'urban-skyline';
    mesh.userData.buildingCount = buildings.length;
    mesh.castShadow = near;
    mesh.receiveShadow = near;
    mesh.computeBoundingSphere();
    mesh.addEventListener('dispose', () => geometry.dispose());
    group.add(mesh);
  }
}
