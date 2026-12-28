import {BufferAttribute} from 'three';
const original=new WeakMap();
export function isTrainWindow(material){
  return material?.userData?.cab_material==='TintGlass'||/^(TintGlass|GlassLook)(\.\d+)?$/.test(material?.name||'');
}
export function setTrainWindowLights(root,night){
  const seen=new Set();let windows=0;
  root.traverse(object=>{
    if(!object.isMesh)return;
    for(const material of Array.isArray(object.material)?object.material:[object.material]){
      if(!material?.emissive||seen.has(material))continue;
      if(material.userData?.coachLamp){
        material.emissive.setHex(night?0xbda47f:0);seen.add(material);continue;
      }
      const glass=isTrainWindow(material);
      if(!glass&&!material.userData?.stockLamp&&!/^(Headlight|HeadLight|Headlamp)(\.\d+)?$/.test(material.name))continue;
      seen.add(material);if(glass)windows++;
      if(!original.has(material))original.set(material,{color:material.emissive.clone(),intensity:material.emissiveIntensity});
      const saved=original.get(material);
      if(night){
        if(glass)material.emissive.set('#ffe6b3');else material.emissive.copy(material.color);
        material.emissiveIntensity=glass?.85:1.5;
      }
      else{material.emissive.copy(saved.color);material.emissiveIntensity=saved.intensity;}
    }
  });
  return windows;
}

// Sample a simple horizon in the reflected view direction. The current sky
// light drives its brightness. No reflection pass, environment download or
// copied meshes, including on long formations and in the workshop preview.
const reflectionLight=`
    float skyLight = 0.22;
    #if NUM_HEMI_LIGHTS > 0
      skyLight = min(1.0,length(hemisphereLights[0].skyColor)*0.52);
    #endif
`;
function glazing(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    ${reflectionLight}
    vec3 eye = normalize(vViewPosition);
    vec3 ray = inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float band = smoothstep(-0.15,0.06,ray.y);
    float edge = pow(1.0-clamp(dot(normal,eye),0.0,1.0),3.0);
    float streak = smoothstep(0.91,0.99,abs(ray.x*0.62+ray.z*0.78+ray.y*0.31));
    vec3 sky = mix(vec3(0.027,0.052,0.069),vec3(0.17,0.31,0.41),band);
    sky += (0.15*streak+0.08*(1.0-smoothstep(0.0,0.08,abs(ray.y-0.06))));
    outgoingLight += sky*(0.26+edge*0.57)*skyLight;
    #include <opaque_fragment>`);
}
function clearcoat(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    ${reflectionLight}
    vec3 eye = normalize(vViewPosition);
    vec3 ray = inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float edge = 1.0-clamp(dot(eye,normal),0.0,1.0);
    float sheen = 1.0-smoothstep(0.0,0.22,abs(ray.y-0.32));
    outgoingLight += (1.0-skyLight)*(diffuseColor.rgb*vec3(.19,.20,.23)+vec3(.011,.015,.023));
    outgoingLight += (vec3(0.016,0.026,0.032)+0.046*sheen)*(0.26+edge*edge)*skyLight;
    #include <opaque_fragment>`);
}
// Separate the roof reflection, waist and lower sill without changing the livery.
function laminated(shader){
  glazing(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
    outgoingLight = max(vec3(0.),outgoingLight*1.10-.011*skyLight);
    float skyline = smoothstep(-.14,.29,ray.y);
    float glint = 1.0-smoothstep(.015,.075,abs(ray.y-.18+.12*ray.x));
    outgoingLight += (vec3(.017,.097,.187)*skyline + vec3(.17,.25,.31)*glint)*skyLight;
    #include <opaque_fragment>`);
}
function enamel(shader){
  clearcoat(shader);
  shader.vertexShader='varying float railHeight;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    railHeight = (mat3(modelMatrix)*transformed).y;
    #include <project_vertex>`);
  shader.fragmentShader='varying float railHeight;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
    float crown = smoothstep(-.23,.48,ray.y);
    float top = smoothstep(.0,.88,inverseTransformDirection(normal,viewMatrix).y);
    float waist = smoothstep(.82,2.92,railHeight);
    float shoulder = 1.-smoothstep(.0,.15,abs(railHeight-3.29));
    float piping = 1.-smoothstep(.0,.055,abs(railHeight-1.10));
    float softbox = 1.-smoothstep(.0,.12,abs(ray.y-.53));
    float bright = 1.-smoothstep(.0,.050+min(.05,.4*fwidth(ray.y)),abs(ray.y-.54));
    float rim = 1.-smoothstep(.012,.070+min(.07,fwidth(railHeight)),abs(railHeight-3.17));
    outgoingLight += skyLight*rim*vec3(.085,.103,.125);
    float value = dot(diffuseColor.rgb, vec3(.25,.63,.12));
    vec3 chroma = diffuseColor.rgb-vec3(value);
    outgoingLight *= (.88+.27*waist)*(.91+.18*crown);
    outgoingLight = max(outgoingLight*.70, outgoingLight+skyLight*(.18*chroma-.008));
    outgoingLight += skyLight*(.32*diffuseColor.rgb+.054)*shoulder;
    outgoingLight += skyLight*(.23*softbox+.34*bright+.095*piping)*vec3(.96,.99,1.);
    outgoingLight += skyLight*(.15*diffuseColor.rgb*top+vec3(.028,.052,.085)*crown*edge);
    outgoingLight += diffuseColor.rgb*(.10+.18*crown)*(1.-skyLight);
    #include <opaque_fragment>`);
}
export function finishTrain(root,type=''){
  const seen=new Set();
  root.traverse(o=>{
    if(!o.isMesh)return;
    // Paint surfaces are owned by this consist. Keep the cached source meshes intact.
    const a=o.geometry?.attributes,uv=a?.uv1;
    if(type&&uv?.array instanceof Float32Array&&o.material?.name?.startsWith('Paint_')&&o.material.name!=='Paint_roof'&&!uv.isInterleavedBufferAttribute&&uv.itemSize===2){
      const values=uv.array;
      const packed=new Uint16Array(values.length);
      let i=0;
      for(;i<values.length;i++){
        const v=values[i];
        if(!(v>=0&&v<=1))break;
        packed[i]=Math.round(v*65535);
      }
      if(i===values.length)o.geometry.setAttribute('uv1',new BufferAttribute(packed,2,true));
    }
    if(type.startsWith('limited-')&&a?.uv&&!o.material.map&&!o.material.userData.decorationSurface)o.geometry.deleteAttribute('uv');
    if(type.startsWith('limited-')&&a?.normal?.array instanceof Float32Array&&!a.normal.isInterleavedBufferAttribute){
      o.geometry.setAttribute('normal',new BufferAttribute(Int8Array.from(a.normal.array,v=>Math.round(Math.max(-1,Math.min(1,v))*127)),3,true));
    }
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(!m.isMeshStandardMaterial||seen.has(m))continue;
      seen.add(m);
      if(isTrainWindow(m)||/^CabGlass/.test(m.name)||m.userData.windscreen){
        m.roughness=.25;m.onBeforeCompile=type?laminated:glazing;
      }else if(/^Paint_(body|stripe|face|door|mask)|^(Iron|Brass|WheelSteel|RodSteel)/.test(m.name)||m.userData.decorationSurface||(type&&m.name==='Paint_roof')){
        m.roughness=Math.min(m.roughness,.42);m.onBeforeCompile=type&&(/^Paint_/.test(m.name)||m.userData.decorationSurface)?enamel:clearcoat;
      }
    }
  });
}
