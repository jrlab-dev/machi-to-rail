import {gatePoint,planeLanding,heliLanding} from './island-entry.mjs?v=align-1';
import * as T from 'three';

// Elevated airside concourse, facing the apron. Heights below are walking surfaces.
export function buildAirportLounge(root,box,round,resources){
  const floor=10.20,steel='#435f65',silver='#a2b6b2',warm='#bf9770',cream='#e0dac9';
  const solid=[],colors=[],windows=[],facade=[],printed=[],uv=[];
  function quad(target,a,b,c,d,tint){
    const rgb=tint&&new T.Color(tint);
    for(const point of [a,b,c,a,c,d]){
      target.push(...point);
      if(rgb)colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  // A local frame makes the converging gates, sloping boarding ramps and
  // their railings follow the exact same paths as the passenger camera.
  function path(a,b){
    const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length;
    return {length,yaw:Math.atan2(-uz,ux),point(t,side=0,h=0){
      return [a[0]+ux*t-uz*side,a[1]+(b[1]-a[1])*t/length+h,a[2]+uz*t+ux*side];
    }};
  }
  function strip(p,t0,t1,s0,s1,y,tint){
    quad(solid,p.point(t0,s0,y),p.point(t1,s0,y),p.point(t1,s1,y),p.point(t0,s1,y),tint);
  }
  function prism(p,width,depth,tint){
    const l=p.length,h=width/2;
    strip(p,0,l,-h,h,0,tint);strip(p,0,l,-h,h,-depth,steel);
    for(const side of [-h,h])quad(solid,p.point(0,side),p.point(l,side),p.point(l,side,-depth),p.point(0,side,-depth),silver);
  }
  function pane(p,t0,t1,s,low,high){
    quad(windows,p.point(t0,s,low),p.point(t1,s,low),p.point(t1,s,high),p.point(t0,s,high));
  }
  function rail(p,t0,t1,s,top=1.08,skipStart=false){
    pane(p,t0,t1,s,.13,top-.06);
    for(const y of [.13,top]){
      const v=.035;quad(solid,p.point(t0,s,y-v),p.point(t1,s,y-v),p.point(t1,s,y+v),p.point(t0,s,y+v),silver);
    }
    const n=Math.max(1,Math.ceil((t1-t0)/3.1));
    for(let i=skipStart?1:0;i<=n;i++){
      const [x,y,z]=p.point(t0+(t1-t0)*i/n,s,top/2);
      box(x,y,z,.063,top,.063,steel);
    }
  }
  function ramp(a,b,width,edge,guard=true){
    const p=path(a,b);prism(p,width,.34,cream);
    for(const s of [-1,1]){
      const lateral=s*(width/2-.13);strip(p,0,p.length,lateral-.049,lateral+.049,.008,edge);
      if(guard)rail(p,0,p.length,lateral);
    }
    return p;
  }
  function directionMark(p,t,s,tint,size=1){
    const a=p.point(t-.34*size,s-.31*size,.022),b=p.point(t-.34*size,s+.31*size,.022);
    const c=p.point(t+.28*size,s,.022),d=p.point(t+.04*size,s,.022);
    quad(solid,a,d,c,b,tint);
  }
  function floorLane(points,tint){
    for(let i=1;i<points.length;i++){
      const p=path(points[i-1],points[i]);
      strip(p,.07,p.length-.05,-.24,.24,.013,tint);
      for(let t=1.1;t<p.length-.20;t+=2.2)directionMark(p,t,0,'#fff1cc',.64);
    }
  }
  const hall=path([1089,floor,57.8],[1089,floor,51.42]);
  prism(hall,27.2,.60,'#dedbd0');
  for(let s=-12;s<=12;s+=2)strip(hall,0,hall.length,s-.009,s+.009,.006,'#b7b9ae');
  for(let j=1;j<hall.length;j+=2)strip(hall,j-.01,j+.01,-13.6,13.6,.007,'#b7b9ae');
  // Follow the two gates around a shallow recessed viewing bay. Each section
  // of the curtain wall sits exactly on its slab edge, including the returns.
  const left=1075.4,right=1102.6,back=57.8,roof=16.95,wallHeight=roof-floor;
  const frontage=[[left,49.0],[1079.65,49.0],[1081.48,44.5],[1085.0,44.5],[1086.95,51.25],
    [1090.20,51.25],[1096.62,42.95],[1100.20,42.95],[1101.32,49.20],[right,49.20]];
  function curtain(ax,az,bx,bz,opening=0){
    const p=path([ax,floor,az],[bx,floor,bz]),n=Math.max(1,Math.ceil(p.length/3.5));
    const bar=(lo,hi,y,h,d,tint)=>{
      const [x,level,z]=p.point((lo+hi)/2,0,y);
      box(x,level,z,hi-lo,h,d,tint,p.yaw);
    };
    const bottom=opening||.20;
    quad(facade,p.point(0,0,bottom),p.point(p.length,0,bottom),
      p.point(p.length,0,wallHeight),p.point(0,0,wallHeight));
    if(!opening){
      bar(0,p.length,.117,.234,.23,'#a6b4ae');
      bar(0,p.length,.249,.052,.29,'#dde0d2');
    }else bar(0,p.length,opening,.13,.13,steel);
    bar(0,p.length,wallHeight-.07,.14,.17,steel);
    for(let i=0;i<=n;i++){
      const t=p.length*i/n,from=opening&&i>0&&i<n?opening:0;
      const [x,y,z]=p.point(t,0,(from+wallHeight)/2);
      box(x,y,z,.075,wallHeight-from,.115,steel,p.yaw);
    }
    bar(0,p.length,wallHeight-1.28,.055,.094,silver);
  }
  for(let i=1;i<frontage.length;i++){
    const [a,z]=frontage[i-1],[b,w]=frontage[i];
    quad(solid,[a,floor,51.42],[a,floor,z],[b,floor,w],[b,floor,51.42],'#dedbd0');
    quad(solid,[a,floor,z],[a,floor-.53,z],[b,floor-.53,w],[b,floor,w],silver);
    curtain(a,z,b,w,i===3||i===7?3.55:0);
  }
  // Route colours start where a passenger chooses between the two concourses.
  floorLane([[1086.8,floor,55.12],[1085.55,floor,51.2],[1083.35,floor,45.13]],'#257c85');
  floorLane([[1089.9,floor,55.12],[1094.52,floor,50.17],[1097.91,floor,43.16]],'#ad662d');
  curtain(left,49,left,back);curtain(right,49.20,right,49.9);
  curtain(right,49.9,right,53.1,3.55);curtain(right,53.1,right,back);
  curtain(left,back,right,back);
  // Brass threshold and small landing markers tie the station link to the concourse.
  box(1102.53,floor+.018,51.5,.29,.036,2.88,'#bc9e63');
  box(1101.95,floor+.012,51.5,1.1,.024,2.8,'#6b8a88');
  for(const x of [1102.14,1102.39,1102.64])box(x,floor+.036,51.5,.041,.021,2.63,'#e8c78b');
  // The side connection gradually reaches the existing station bridge at its own level.
  ramp([1102.55,floor,51.5],[1174.4,12.99,51.5],2.85,'#ac977a');
  for(const x of [1075.6,1102.4])for(const z of [49.4,57.55]){
    round(x,5.61,z,.50,8.54,.50,silver);
    round(x,(floor+roof)/2,z,.18,wallHeight,.18,steel);
  }
  for(const x of [1119,1141,1165])round(x,5.88+(x-1119)*.020,51.5,.46,9.04+(x-1119)*.040,.46,silver);
  // Light timber soffit, skylight slots and a tapered canopy over the apron.
  for(const [z,d] of [[46.55,7.7],[54.65,6.7]]){
    box(1089,17.11,z,27.8,.32,d,'#d1d6ca');
    for(let x=1075.7;x<1102.6;x+=1.15)box(x,16.86,z,.16,.19,d,warm);
    for(const x of [1080.55,1089.75,1097.8])box(x,16.834,z,.09,.025,d-.25,'#fff0ca');
  }
  for(const z of [42.75,50.5,51.32,57.85])box(1089,16.95,z,27.8,.34,.16,steel);
  quad(windows,[1075.3,17.12,50.45],[1102.7,17.12,50.45],[1102.7,17.12,51.33],[1075.3,17.12,51.33]);
  for(const x of [1079.2,1098.3]){
    for(const z of [51.6,55.8]){
      box(x,floor+.42,z,2.8,.08,.16,steel);
      for(const sx of [-1.05,1.05])box(x+sx,floor+.21,z,.08,.42,.68,silver);
      for(const sx of [-.92,0,.92]){
        box(x+sx,floor+.52,z,.80,.14,.74,'#517479');
        box(x+sx,floor+.89,z+.32,.80,.72,.13,'#517479');
        box(x+sx+.44,floor+.67,z,.047,.08,.59,silver);
      }
    }
  }
  // A single window seat beside the helicopter gate leaves the central view open.
  {
    const x=1096.15,z=51.30;
    box(x,floor+.25,z,.16,.50,.33,steel);
    box(x,floor+.51,z,.67,.13,.65,'#54777b');
    box(x,floor+.83,z+.26,.67,.62,.12,'#54777b');
    for(const side of [-1,1]){
      box(x+side*.34,floor+.65,z,.045,.18,.08,silver);
      box(x+side*.34,floor+.76,z,.055,.045,.48,steel);
    }
  }
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  function print(r,p,t,s,y,w,h){
    const a=p.point(t,s-w/2,y),b=p.point(t,s+w/2,y),c=p.point(t,s+w/2,y+h),d=p.point(t,s-w/2,y+h);
    quad(printed,a,b,c,d);
    const top=1-r/4,bot=top-.25;
    uv.push(0,bot,1,bot,1,top,0,bot,1,top,0,top);
  }
  for(const [kind,sign,color,dark,sx,sz,fx,fz] of [
    [0,'旅客機','#157f88','#214e55',1083,44,1078.2,34.4],
    [1,'ヘリコプター','#b87437','#71502f',1098.2,42.45,1102.3,34.2]
  ]){
    const direction=path([sx,floor,sz],[fx,floor,fz]);
    const mid=direction.point(-3.30),p=path(mid,[fx,floor,fz]);
    const levelAt=p.point,endHeight=kind?8.30:9.00;
    p.point=(t,s=0,h=0)=>levelAt(t,s,h+(endHeight-floor)*Math.max(0,t-3.30)/(p.length-3.30));
    // Flush landings overlap the lounge floor only at the floor seam.
    const sillZ=kind?42.95:44.5;
    const frontAt=(sillZ-mid[2])/(fz-mid[2])*p.length;
    prism(path(p.point(frontAt),p.point(3.30)),3.18,.34,cream);
    prism(path(p.point(3.30),p.point(p.length)),3.18,.34,cream);
    // The diagonal bridge meets the straight concourse edge with a flush triangular infill.
    const a=p.point(frontAt,-1.59),b=p.point(frontAt,1.59);
    quad(solid,a,b,[b[0],floor-.004,sillZ+.01],[a[0],floor-.004,sillZ+.01],cream);
    for(const side of [-1,1]){
      const s=side*1.44;
      rail(p,3.55,p.length,s);
      strip(p,.10,p.length,s-.055,s+.055,.015,color);
      const u=3.30;
      const [x,y,z]=p.point(u,s*.68);
      box(x,y+.46,z,1.06,.90,.31,'#79908c',p.yaw);
      box(x,y+.93,z,1.12,.12,.34,steel,p.yaw);
      const [ex,ey,ez]=p.point(u-.26,s*.68);
      box(ex,ey+.997,ez,.24,.017,.16,'#a9dcd2',p.yaw);
      box(x,y+.72,z,.075,.19,.34,color,p.yaw);
    }
    const outerSide=kind?1:-1;
    // The gantry is wider than the scanner pair, so its uprights leave the lane open.
    for(const s of [-1.48,1.48]){
      const [x,y,z]=p.point(3.95,s);
      box(x,y+1.67,z,.18,3.34,.15,silver,p.yaw);
    }
    const [bx,by,bz]=p.point(3.95);
    box(bx,by+3.14,bz,.24,.69,3.19,dark,p.yaw);
    const row=kind*128;
    ctx.fillStyle=dark;ctx.fillRect(0,row,1024,128);
    ctx.fillStyle=color;ctx.fillRect(0,row,200,128);
    ctx.fillStyle='#fff6dd';ctx.font='bold 87px sans-serif';ctx.textBaseline='middle';ctx.fillText(kind?'02':'01',41,row+65);
    ctx.font='bold 58px sans-serif';ctx.fillText(sign,224,row+48);
    ctx.font='28px sans-serif';ctx.fillStyle='#d2e1d4';ctx.fillText(kind?'HELICOPTER':'AIRLINER',228,row+97);
    ctx.fillStyle='#e4d1a2';ctx.font='bold 66px sans-serif';ctx.fillText('↑',908,row+66);
    print(kind,p,3.81,0,2.81,3.1,.65);
    // Low, warm edge lights make the way legible and keep the glass sides open.
    for(let t=4.8;t<p.length-.3;t+=2.05)for(const side of [-1,1]){
      const [x,y,z]=p.point(t,side*1.23,.046);
      box(x,y,z,.34,.072,.14,'#faf0cb',p.yaw);
    }
    for(let t=4.65;t<p.length-.20;t+=2.55)directionMark(p,t,0,color,.82);
    // Backlit outward route stripe, repeated at the lower gate and on its scanner.
    const [ix,iy,iz]=p.point(1.9,outerSide*1.46);
    box(ix,iy+.57,iz,.13,1.14,.14,color,p.yaw);

    const start=[fx,endHeight,fz];
    if(!kind){
      // Both sections use the same bisector at the bend. Floor, glass and rail meet at one post.
      const lower=path(start,planeLanding),last=path(planeLanding,gatePoint('plane',1.5));
      const bend=Math.tan((lower.yaw-last.yaw)/2);
      const before=lower.point,after=last.point;
      lower.point=(t,s=0,h=0)=>{
        const q=before(t-s*bend*t/lower.length,s,h);
        q[1]=before(t,0,h)[1];return q;
      };
      last.point=(t,s=0,h=0)=>{
        const q=after(t+s*bend*(1-t/last.length),s,h);
        q[1]=after(t,0,h)[1];return q;
      };
      for(const part of [lower,last]){
        prism(part,2.06,.30,cream);
        for(const s of [-.9,.9]){
          strip(part,0,part.length,s-.05,s+.05,.008,color);
          rail(part,0,part.length,s,1.08,part===last);
        }
      }
      directionMark(lower,lower.length*.54,0,color,1);
      directionMark(last,last.length*.62,0,color,1);
      const lip=path(gatePoint('plane',1.5),gatePoint('plane',.14));
      prism(lip,2.06,.24,cream);
      for(const side of [-1,1]){
        rail(lip,0,lip.length-.35,side*.9,1.08,true);
        strip(lip,0,lip.length,side*.9-.05,side*.9+.05,.009,color);
      }
      strip(lip,lip.length-.13,lip.length,-.73,.73,.01,'#e4ad48');
    }else{
      const lower=ramp(start,heliLanding,2.35,color);
      directionMark(lower,lower.length*.54,0,color,1);
      const padPath=path(heliLanding,gatePoint('heli',2.1,-1.10));
      strip(padPath,0,padPath.length,-.17,.17,.018,'#bb7941');
      directionMark(padPath,padPath.length*.68,0,'#fff1c2',1.1);
    }
  }
  function mesh(name,pos,mat,shades,mapUv){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    if(shades)g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
    if(mapUv)g.setAttribute('uv',new T.Float32BufferAttribute(mapUv,2));
    g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;root.add(m);resources.push(g,mat);
  }
  mesh('空港上階のロビーと搭乗橋',solid,new T.MeshStandardMaterial({vertexColors:true,roughness:.77,side:T.DoubleSide}),colors);
  mesh('出発ロビーの風除けガラス',windows,new T.MeshBasicMaterial({color:'#a7d8db',transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide}));
  // Reflect the hall's timber ceiling and light strips in the glazing.
  // The reflected ray is evaluated in world space, so the glints move as
  // passengers walk past angled panes. No offscreen reflection pass is needed.
  const glazing=new T.MeshBasicMaterial({color:'#8db9c6',transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide});
  glazing.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 glassPosition,glassNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n glassPosition=(modelMatrix*vec4(position,1.)).xyz;glassNormal=normalize(mat3(modelMatrix)*normal);');
    shader.fragmentShader='varying vec3 glassPosition,glassNormal;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      vec3 incident=normalize(glassPosition-cameraPosition), n=normalize(glassNormal);
      vec3 reflected=reflect(incident,n);
      float grazing=pow(1.-abs(dot(incident,n)),2.);
      float ceiling=(16.83-glassPosition.y)/max(.001,reflected.y);
      vec2 hit=glassPosition.xz+reflected.xz*ceiling;
      float inside=step(.025,reflected.y)*step(0.,ceiling)*step(1075.35,hit.x)*step(hit.x,1102.65)*step(42.75,hit.y)*step(hit.y,57.9);
      float stripe=abs(fract((hit.x-1075.7)/1.15+.5)-.5);
      float timber=(1.-smoothstep(.045,.13,stripe))*inside;
      float lightDist=min(abs(hit.x-1080.55),min(abs(hit.x-1089.75),abs(hit.x-1097.8)));
      float lamp=(1.-smoothstep(.035,.15,lightDist))*inside;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.73,.56),.60*inside);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.26,.19),timber*.47);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.91,.72),lamp);
      diffuseColor.a+=grazing*.11+inside*.13+lamp*.20;`);
  };
  mesh('二階出発ロビーの全面ガラス',facade,glazing);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;resources.push(texture);
  mesh('空港の搭乗口案内',printed,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}),null,uv);
}
