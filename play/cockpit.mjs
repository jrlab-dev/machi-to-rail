import * as T from 'three';

// Window rake, sill height and instruments follow the cab at the front of the model.
const profiles={
  original:{name:'通勤電車',limit:140,rake:.025,sill:.58,panel:'combined',finish:'#b4c6ba'},
  tram:{name:'路面電車',limit:80,rake:.035,sill:.48,panel:'dial',finish:'#cbb493'},
  steam:{name:'蒸気機関車',limit:80,rake:0,sill:.42,panel:'brass',finish:'#897861'},
  freight:{name:'電気機関車',limit:140,rake:.025,sill:.62,panel:'dial',finish:'#a8b7a5'},
  'limited-classic':{name:'特急',limit:140,rake:.052,sill:.56,panel:'dial',finish:'#cbbda6'},
  'limited-aero':{name:'未来特急',limit:140,rake:.18,sill:.44,panel:'digital',finish:'#93cfde'},
  'limited-stream':{name:'流線形特急',limit:140,rake:.14,sill:.50,panel:'combined',finish:'#a9bec1'},
  'limited-panorama':{name:'展望特急',limit:140,rake:.095,sill:.39,panel:'combined',finish:'#c1aba1'},
  maglev:{name:'リニア',limit:500,rake:.19,sill:.49,panel:'digital',finish:'#b5c7cb'},
  monorail:{name:'こざしきモノレール',limit:100,rake:.11,sill:.50,panel:'digital',finish:'#b3ccc9'},
  'suspended-monorail':{name:'けんすいしきモノレール',limit:100,rake:.063,sill:.46,panel:'combined',finish:'#b4bfd1'}
};
for(const [shape,rake] of [['short',.074],['long',.105],['retro',.145]]){
  profiles['express-'+shape]={name:'新幹線',limit:320,rake,sill:.54,panel:'combined',finish:'#ffffff'};
}

// The desk is a static, aspect-fitted texture. Only the inset gauge is
// uploaded again on a speed change. Coordinates below are in instrument pixels.
function tools(c){
  function shade(x,y,w,h,...colors){
    const g=c.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function rect(x,y,w,h,fill,r=0){
    c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function circle(x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function line(x,y,u,v,width,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function text(str,x,y,size,color,align='center',max=640){
    c.font='bold '+size+'px sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y,max);
  }
  return {shade,rect,circle,line,text};
}
function drawInstruments(c,{name,limit,panel},speed,night){
  const {shade,rect,circle,line,text}=tools(c);
  const brass=panel==='brass',dial=panel==='dial'||brass,digital=panel==='digital';
  const ink=brass?'#463825':night?'#acedd7':'#f0f5e9',accent=brass?'#ebc47e':dial?'#ffca81':'#69e7ce';
  rect(0,0,640,240,shade(0,0,0,240,'#070f15',brass?'#42342d':'#253940','#0a151a'));
  const t=Math.min(1,speed/limit);
  if(!digital){
    const x=128,y=120;
    circle(x,y,118,'#0c1013');
    circle(x,y,113,shade(0,0,0,205,...(brass?['#fff1bb','#b48141','#ffdb8d']:['#e2ebde','#54656a','#9faea9'])));
    circle(x,y,104,'#0f171b');
    circle(x,y,98,brass?shade(0,22,0,194,'#c6ad7b','#fff5d6','#dfc69a'):'#182529');
    const divisions=limit===140?35:limit===100?25:40;
    const at=f=>Math.PI*(.76+1.48*f);
    for(let i=0;i<=divisions;i++){
      const a=at(i/divisions),u=Math.cos(a),v=Math.sin(a),major=i%5===0,r=major?76:86;
      line(x+u*r,y+v*r,x+u*93,y+v*93,major?4:2,i>divisions*.92?'#ef814e':ink);
      if(major)text(Math.round(limit*i/divisions),x+u*61,y+v*61+7,19,ink);
    }
    text('km/h',x,177,18,ink);
    const u=Math.cos(at(t)),v=Math.sin(at(t));
    line(x-u*17,y-v*17+3,x+u*88,y+v*88+3,8,'#0006');
    line(x-u*17,y-v*17,x+u*88,y+v*88,6,brass?'#9b3c21':'#ff8051');
    circle(x,y,13,'#0d1619');circle(x,y,8,accent);
  }else{
    for(let i=0;i<40;i++)rect(27+i*14.8,190,11,24,i/40<t?accent:'#344e55',2);
    text('0',28,163,32,accent,'left');
    text(limit,610,163,32,accent,'right');
  }
  const mid=digital?320:438;
  const tag=brass?'#543a24':dial?'#343832':'#122a31';
  rect(mid-166,16,332,54,accent,7);rect(mid-163,19,326,48,tag,5);
  text(name,mid,56,33,brass?'#fff0c0':'#dcf7ed','center',305);
  const y=digital?166:197;
  text(speed,mid+47,y,digital?104:125,night?'#caffdf':'#fffcec','right',222);
  text('km/h',mid+62,y-4,31,accent,'left');
  if(!digital)for(let i=0;i<24;i++)rect(274+i*14,211,10,8,i/24<t?accent:'#435458',2);
  rect(0,0,640,240,shade(220,0,135,240,'#ffffff17','#ffffff04','#ffffff00'));
}
function drawDesk(c,p,W,H,w,h,night){
  const {shade,rect,circle,line}=tools(c),brass=p.panel==='brass',warm=brass||p.panel==='dial';
  const metal=warm?['#fee4ab','#856142','#b9996e']:['#ccd9d9','#52656b','#95a7a8'];
  const accent=warm?'#c99255':'#52afaa';
  c.save();c.translate(c.canvas.width/2,0);c.scale(c.canvas.width*H/W/300,c.canvas.height/300);
  const half=W*150/H,a=w*150/H,b=h*150/H,cy=128;
  rect(-half,0,2*half,300,shade(0,0,0,300,'#0e161a','#4b5759','#283235','#142126',p.finish,'#263537'));
  rect(-half,0,half*2,17,shade(0,0,0,17,p.finish,'#273335','#11191c'));
  rect(-half,222,half*2,78,shade(0,222,0,78,'#11191d','#465452',brass?'#8e633e':p.finish,'#5e655e','#1b2225'));
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    // Recessed equipment bays flank the speedometer on wide screens.
    const x=a+55,room=half-x;
    rect(x,32,room+10,172,'#ffffff36',10);
    rect(x,30,room+10,172,'#10191b',10);
    rect(x+4,34,room,164,shade(0,34,0,164,'#263032','#424e4d','#293333'),9);
    for(let k=0;k<9;k++){
      rect(x+20,56+k*15,Math.min(119,room),8,'#ffffff40',4);
      rect(x+20,54+k*15,Math.min(119,room),8,'#101719',4);
    }
    for(let j=0;j<Math.min(4,Math.floor((room-162)/65));j++){
      const u=x+191+j*65;
      rect(u-26,49,52,132,'#1a2526',8);
      circle(u,79,18,shade(0,61,0,36,...metal));circle(u,79,13,'#141b1b');
      circle(u,79,9,j%3===0?accent:'#a97448');circle(u-2,76,4,'#fff8');
      rect(u-16,107,32,58,'#080d10',6);
      rect(u-14,109,28,48,shade(0,109,0,48,'#909e9e','#343d3b','#505959'),4);
      line(u-7,120,u+7,120,4,'#dce1d3');
    }
    c.restore();
  }
  const rim=(d,fill)=>rect(-a-d,cy-b-d,2*(a+d),2*(b+d),fill,d+2);
  rim(26,'#0006');rim(23,shade(0,12,0,233,...metal));rim(19,'#131c1c');
  rim(15,shade(0,8,0,215,'#526064','#171f21','#394648'));rim(6,'#070f12');
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=s*(a+12),y=cy+k*(b-7);
    circle(x,y,5,'#12191a');circle(x,y,4,metal[0]);line(x-2,y-2,x+2,y+2,2,metal[1]);
  }
  rect(-a*.65,265,a*1.3,5,accent,2);
  if(night)rect(-half,0,half*2,300,'#09132977');
  c.restore();
}

export function createCockpit(camera){
  const root=new T.Group();root.name='front-cockpit';root.visible=false;camera.add(root);
  const face=new T.PlaneGeometry(1,1);
  function surface(color,order){
    const m=new T.MeshBasicMaterial({color,toneMapped:false,fog:false,transparent:true,depthTest:false,depthWrite:false});
    const mesh=new T.Mesh(face,m);mesh.renderOrder=100+order;root.add(mesh);return mesh;
  }
  function panel(width,height,order){
    const mesh=surface(0xffffff,order),canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    mesh.material.map=map;return {mesh,map,ctx:canvas.getContext('2d')};
  }
  const desk=panel(1536,320,4),screen=panel(640,240,5);
  const pillars=[-1,1].map(()=>[surface(0x263235,0),surface(0xffffff,1),surface(0x101719,2)]);
  const wiper=[surface(0x202626,0),surface(0x101517,0),surface(0x747b79,1)];
  function strip(m,x,y,u,v,d){
    m.scale.set(Math.hypot(u-x,v-y),d,1);
    m.rotation.z=Math.atan2(v-y,u-x);m.position.set((x+u)/2,(y+v)/2,-1);
  }
  let oldAspect,oldFov,oldType,oldSpeed,oldNight;
  function update({visible,speed=0,phase='day',type='original',foreground=false}){
    root.visible=visible;if(!visible)return;
    const p=profiles[type]||profiles.original,night=phase==='night',kmh=Math.round(Math.abs(speed)*3.6);
    root.scale.setScalar(foreground?.35:1);
    const changed=type!==oldType||night!==oldNight;
    if(changed||camera.aspect!==oldAspect||camera.fov!==oldFov){
      oldAspect=camera.aspect;oldFov=camera.fov;
      const v=Math.tan(T.MathUtils.degToRad(camera.fov/2)),w=v*camera.aspect;
      const height=v*Math.max(.51,p.sill),width=2*w,top=height-v;
      const h=Math.min(height*.64,width*.51*240/640),sw=h*640/240;
      desk.mesh.scale.set(width,height,1);desk.mesh.position.set(0,height/2-v,-1);
      screen.mesh.scale.set(sw,h,1);screen.mesh.position.set(0,top-height*128/300,-1);
      drawDesk(desk.ctx,p,width,height,sw,h,night);desk.map.needsUpdate=true;
      pillars.forEach(([frame,trim,seal],i)=>{
        const s=i*2-1,rake=Math.min(p.rake,.12);
        const x=s*w*(1-rake*1.5),u=s*w*(1+rake*.16),d=Math.min(.06*w,.085*v);
        strip(frame,x,v*1.04,u,-v,d);strip(trim,x-s*d*.12,v*1.04,u-s*d*.12,-v,d*.49);
        trim.material.color.set(type==='steam'?'#c9a063':p.finish).multiplyScalar(night?.16:.49);
        strip(seal,x-s*d*.49,v*1.04,u-s*d*.49,-v,d*.14);
      });
      wiper.forEach(m=>m.visible=type!=='steam');
      const t=Math.min(w*.014,v*.011);
      strip(wiper[0],w*.91,top-.01*v,w*.62,top+.15*v,t);
      strip(wiper[1],w*.48,top+.16*v,w*.83,top+.14*v,t*1.65);
      strip(wiper[2],w*.91,top,w*.62,top+.154*v,t*.35);
    }
    if(!changed&&oldSpeed===kmh)return;
    oldType=type;oldSpeed=kmh;oldNight=night;
    drawInstruments(screen.ctx,p,kmh,night);screen.map.needsUpdate=true;
  }
  return {root,update};
}
