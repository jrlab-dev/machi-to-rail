import * as T from 'three';

// Elevated airside concourse, facing the apron. Heights below are walking surfaces.
export function buildAirportLounge(root,box,round,resources){
  const floor=7.20,steel='#435f65',silver='#a2b6b2',warm='#bf9770',cream='#e0dac9';
  const solid=[],colors=[],windows=[],printed=[],uv=[];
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
  function rail(p,t0,t1,s,top=1.08){
    pane(p,t0,t1,s,.13,top-.06);
    for(const y of [.13,top]){
      const v=.035;quad(solid,p.point(t0,s,y-v),p.point(t1,s,y-v),p.point(t1,s,y+v),p.point(t0,s,y+v),silver);
    }
    const n=Math.max(1,Math.ceil((t1-t0)/3.1));
    for(let i=0;i<=n;i++){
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
  const hall=path([1089,floor,57.8],[1089,floor,49.65]);
  prism(hall,27.2,.60,'#dedbd0');
  for(let s=-12;s<=12;s+=2)strip(hall,0,hall.length,s-.009,s+.009,.006,'#b7b9ae');
  for(let j=1;j<hall.length;j+=2)strip(hall,j-.01,j+.01,-13.6,13.6,.007,'#b7b9ae');
  // Short glazed balustrade across the front, between the two exit bridges.
  rail(path([1087.75,floor,49.7],[1088.7,floor,49.7]),0,.95,0,.98);
  for(const [lo,hi] of [[1075.4,1081.5],[1096.4,1102.6]]){
    const bay=path([(lo+hi)/2,floor,49.65],[(lo+hi)/2,floor,44.5]);
    prism(bay,hi-lo,.45,'#dedbd0');rail(bay,0,bay.length,lo<1080?(hi-lo)/2:-(hi-lo)/2);
  }
  // The side connection gradually reaches the existing station bridge at its own level.
  ramp([1102.55,floor,51.5],[1174.4,12.99,51.5],2.85,'#ac977a');
  for(const x of [1076.4,1101.6])for(const z of [43.5,56.7]){
    round(x,4.03,z,.53,5.72,.53,silver);
    round(x,10.86,z,.23,7.32,.23,steel);
  }
  for(const x of [1119,1141,1165])round(x,5.44,51.5,.46,8.04,.46,silver);
  for(const x of [1075.8,1102.2]){
    for(const [z,end] of (x<1080?[[43.7,57.35]]:[[43.7,49.85],[53.12,57.35]])){
      const p=path([x,floor,z],[x,floor,end]);pane(p,0,p.length,0,.25,7.25);
      for(const y of [.23,3.15,7.25])box(x,floor+y,(z+end)/2,.08,.065,end-z,silver);
      for(let k=z;k<=end;k+=3.15)box(x,floor+3.65,k,.09,7.22,.09,steel);
    }
  }
  // Light timber soffit, skylight slots and a tapered canopy over the apron.
  for(const [z,d] of [[46.55,7.7],[54.65,6.7]]){
    box(1089,14.73,z,27.8,.32,d,'#d1d6ca');
    for(let x=1075.7;x<1102.6;x+=1.15)box(x,14.48,z,.16,.19,d,warm);
    for(const x of [1080.55,1089.75,1097.8])box(x,14.454,z,.09,.025,d-.25,'#fff0ca');
  }
  for(const z of [42.75,50.5,51.32,57.85])box(1089,14.57,z,27.8,.34,.16,steel);
  quad(windows,[1075.3,14.74,50.45],[1102.7,14.74,50.45],[1102.7,14.74,51.33],[1075.3,14.74,51.33]);
  for(const x of [1079.2,1098.3]){
    for(const z of [45.25,54.3]){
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
    const x=1094.4,z=50.18;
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
  for(const [kind,sign,color,dark,sx,sz,fx,fz,dx,dz] of [
    [0,'旅客機','#157f88','#214e55',1083,44,1078.2,34.4,1085.4,32.7],
    [1,'ヘリコプター','#b87437','#71502f',1094.2,44,1100.3,34.2,1106.3,33]
  ]){
    const direction=path([sx,floor,sz],[fx,floor,fz]);
    const mid=direction.point(-3.30),p=path(mid,[fx,floor,fz]);
    // Flush landings overlap the lounge floor only at the floor seam.
    const frontAt=(49.65-mid[2])/(fz-mid[2])*p.length;
    const outer=path(p.point(frontAt),p.point(p.length));prism(outer,3.18,.34,cream);
    // The diagonal bridge meets the straight concourse edge with a flush triangular infill.
    const a=p.point(frontAt,-1.59),b=p.point(frontAt,1.59);
    quad(solid,a,b,[b[0],floor-.004,49.66],[a[0],floor-.004,49.66],cream);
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
    // Backlit outward route stripe, repeated at the lower gate and on its scanner.
    const [ix,iy,iz]=p.point(1.9,outerSide*1.46);
    box(ix,iy+.57,iz,.13,1.14,.14,color,p.yaw);
    const landing=kind?5.58:floor;
    ramp([fx,floor,fz],[dx,landing,dz],2.35,color);
    if(!kind)ramp([dx,landing,dz],[1090.1,landing,24.5],2.15,color);
  }
  function mesh(name,pos,mat,shades,mapUv){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    if(shades)g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
    if(mapUv)g.setAttribute('uv',new T.Float32BufferAttribute(mapUv,2));
    g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;root.add(m);resources.push(g,mat);
  }
  mesh('空港上階のロビーと搭乗橋',solid,new T.MeshStandardMaterial({vertexColors:true,roughness:.77,side:T.DoubleSide}),colors);
  mesh('出発ロビーの風除けガラス',windows,new T.MeshBasicMaterial({color:'#a7d8db',transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide}));
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;resources.push(texture);
  mesh('空港の搭乗口案内',printed,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}),null,uv);
}
