import * as T from 'three';

// Window rake, sill height and instruments follow the cab at the front of the model.
const profiles={
  original:{name:'通勤電車',limit:140,rake:.025,sill:.58,panel:'combined',finish:'#b4c6ba'},
  tram:{name:'路面電車',limit:80,rake:.035,sill:.48,panel:'dial',finish:'#cbb493'},
  steam:{name:'蒸気機関車',limit:80,rake:0,sill:.42,panel:'brass',finish:'#897861'},
  freight:{name:'電気機関車',limit:140,rake:.025,sill:.62,panel:'dial',finish:'#a8b7a5'},
  'limited-classic':{name:'特急',limit:140,rake:.052,sill:.56,panel:'dial',finish:'#cbbda6'},
  'limited-stream':{name:'流線形特急',limit:140,rake:.14,sill:.50,panel:'combined',finish:'#a9bec1'},
  'limited-panorama':{name:'展望特急',limit:140,rake:.095,sill:.39,panel:'combined',finish:'#c1aba1'},
  maglev:{name:'リニア',limit:500,rake:.19,sill:.49,panel:'digital',finish:'#b5c7cb'},
  monorail:{name:'こざしきモノレール',limit:100,rake:.11,sill:.50,panel:'digital',finish:'#b3ccc9'},
  'suspended-monorail':{name:'けんすいしきモノレール',limit:100,rake:.063,sill:.46,panel:'combined',finish:'#b4bfd1'}
};
for(const [shape,rake] of [['short',.074],['long',.105],['retro',.145]]){
  profiles['express-'+shape]={name:'新幹線',limit:320,rake,sill:.54,panel:'combined',finish:'#ffffff'};
}

function drawInstruments(ctx,profile,speed,night){
  const {name,limit,panel}=profile,brass=panel==='brass',dial=brass||panel==='dial';
  ctx.fillStyle=brass?'#333029':night?'#0b1518':'#122027';ctx.fillRect(0,0,640,240);
  function label(str,x,y,size,color,align='center'){
    ctx.textAlign=align;ctx.font='600 '+size+'px sans-serif';ctx.fillStyle=color;ctx.fillText(str,x,y);
  }
  function disc(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
  function line(x,y,xx,yy,width,color){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  if(panel==='digital'){
    const mint=night?'#94d0bd':'#b4efd9';
    label(name,40,48,27,mint,'left');
    label(speed,398,158,110,'#eefbf2','right');label('km/h',420,155,32,mint,'left');
    const ratio=Math.min(1,speed/limit);
    for(let i=0;i<35;i++){
      ctx.fillStyle=i/35<ratio?'#6de6bf':'#324b4c';ctx.fillRect(42+i*16,181,12,18);
    }
    label('0',42,223,16,mint,'left');label(limit,600,223,16,mint,'right');return;
  }
  const cx=dial?332:144,cy=120,tint=brass?'#473e2c':night?'#b2d9c2':'#e3e9df';
  disc(cx,cy,109,brass?'#b39863':'#84918d');disc(cx,cy,104,'#192021');disc(cx,cy,96,brass?'#e0cda2':'#263032');
  const at=f=>Math.PI*(.76+1.48*f);
  const divisions=limit===500?50:limit===140?35:limit===100?25:40;
  for(let i=0;i<=divisions;i++){
    const a=at(i/divisions),c=Math.cos(a),s=Math.sin(a),major=i%5===0;
    line(cx+c*(major?72:82),cy+s*(major?72:82),cx+c*89,cy+s*89,major?3:1.5,tint);
    if(major)label(Math.round(limit*i/divisions),cx+c*60,cy+s*60+5,15,tint);
  }
  label('km/h',cx,cy+52,15,tint);
  const a=at(Math.min(1,speed/limit));line(cx-Math.cos(a)*12,cy-Math.sin(a)*12,cx+Math.cos(a)*78,cy+Math.sin(a)*78,4,'#ff925d');disc(cx,cy,8,'#929b94');
  if(dial){
    // An enamel identification plate sits beside the mechanical instrument.
    ctx.fillStyle=brass?'#9d8863':'#74827d';ctx.fillRect(21,91,145,57);
    ctx.fillStyle=brass?'#493f30':'#243030';ctx.fillRect(25,95,137,49);
    label(name,94,127,21,brass?'#f0dfb5':'#e9e5d9');
    for(const x of [490,536,582]){
      disc(x,88,12,'#8c8e80');disc(x,88,8,brass?'#574b39':'#3d4d48');
      line(x-3,88,x+3,88,2,'#b6b4a2');
    }
    return;
  }
  label(name,310,68,25,'#b8c6c1','left');
  line(310,84,597,84,2,'#445958');
  label(speed,497,177,86,'#f0f1dc','right');label('km/h',512,172,27,'#b5c3ba','left');
}

export function createCockpit(camera){
  const root=new T.Group();root.name='front-cockpit';root.visible=false;camera.add(root);
  const face=new T.PlaneGeometry(1,1);
  function surface(color,z){
    const mesh=new T.Mesh(face,new T.MeshBasicMaterial({color,toneMapped:false}));
    mesh.position.z=z;root.add(mesh);return mesh;
  }
  const desk=surface(0xffffff,-1),screen=surface(0xffffff,-.997);
  let finish;
  const frame=[surface(0x414b47,-1),surface(0x414b47,-1)];
  const seals=[surface(0x222829,-.998),surface(0x222829,-.998)];
  const arm=surface(0x353b39,-1.01),blade=surface(0x252b29,-1.012);
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=240;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;screen.material.map=map;
  // These surfaces are fixed to the driver's eye, ahead of every world-space bonnet.
  [desk,arm,blade,...frame,...seals,screen].forEach((part,i)=>{
    // Draw the solid cab after transparent world effects, including platform glows.
    part.material.transparent=true;
    part.material.depthTest=part.material.depthWrite=false;
    part.renderOrder=100+i;
  });
  let oldAspect,oldFov,oldType,oldSpeed,oldNight;
  function update({visible,speed=0,phase='day',type='original',foreground=false}){
    root.visible=visible;if(!visible)return;
    const profile=profiles[type]||profiles.original;
    if(!finish){
      finish=new T.TextureLoader().load(new URL('./assets/cab-desk.webp',import.meta.url).href);
      finish.colorSpace=T.SRGBColorSpace;desk.material.map=finish;desk.material.needsUpdate=true;
    }
    root.scale.setScalar(foreground?.35:1);
    if(camera.aspect!==oldAspect||camera.fov!==oldFov||type!==oldType){
      oldAspect=camera.aspect;oldFov=camera.fov;
      const v=Math.tan(T.MathUtils.degToRad(camera.fov/2)),w=v*camera.aspect;
      const {rake,sill}=profile;
      arm.visible=blade.visible=type!=='steam';
      const height=v*sill,width=2*w,base=-v,top=base+height;
      desk.scale.set(width,height,1);desk.position.y=base+height/2;
      // Seat the live display inside the bezel in the desk artwork.
      const h=Math.min(height*.46,width*.55*240/640);
      screen.scale.set(h*640/240,h,1);
      screen.position.set(width*.017,(base+height*.574)*.997,-.997);
      for(let i=0;i<2;i++){
        const side=2*i-1;
        const angle=Math.atan(rake*w/v),pillar=rake>.06?.075:.045;
        frame[i].rotation.z=seals[i].rotation.z=side*angle;
        frame[i].scale.set(w*pillar,v*2.06/Math.cos(angle),1);frame[i].position.x=side*w*(.986-rake);
        seals[i].scale.set(w*.009,v*2.06/Math.cos(angle),1);seals[i].position.x=side*w*(.986-rake-pillar/2-.003);
      }
      function wiper(part,x1,y1,x2,y2,thickness){
        const dx=x2-x1,dy=y2-y1;part.scale.set(Math.hypot(dx,dy),thickness,1);
        part.rotation.z=Math.atan2(dy,dx);part.position.x=(x1+x2)/2;part.position.y=(y1+y2)/2;
      }
      wiper(arm,w*.93,top,w*.66,top+v*.18,v*.009);
      wiper(blade,w*.51,top+v*.19,w*.84,top+v*.17,v*.014);
    }
    const kmh=Math.round(Math.abs(speed)*3.6),night=phase==='night';
    if(type===oldType&&kmh===oldSpeed&&night===oldNight)return;
    oldType=type;oldSpeed=kmh;oldNight=night;
    desk.material.color.set(profile.finish).multiplyScalar(night?.38:1);screen.material.color.setScalar(night?.72:1);
    drawInstruments(ctx,profile,kmh,night);map.needsUpdate=true;
  }
  return {root,update};
}
