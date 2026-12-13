import * as T from 'three';

function flightDisplay(){
  const canvas=document.createElement('canvas');canvas.width=896;canvas.height=256;
  const g=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const pi=Math.PI;
  function text(s,x,y,size,color,align='center'){
    g.fillStyle=color;g.font='600 '+size+'px system-ui,sans-serif';g.textAlign=align;g.fillText(s,x,y);
  }
  function line(x,y,u,v,color,width){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  function disk(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();}
  function analog(x,y,value,max,unit){
    const r=48;disk(x,y,r,'#122024');disk(x,y,r-4,'#283538');
    for(let i=0;i<=24;i++){
      const a=(-220+i*260/24)*pi/180,l=i%4?4:9;
      line(x+(r-7)*Math.cos(a),y+(r-7)*Math.sin(a),x+(r-7-l)*Math.cos(a),y+(r-7-l)*Math.sin(a),'#cfdbd6',i%4?1.6:2.9);
    }
    const a=(-220+Math.min(1,Math.abs(value)/max)*260)*pi/180;
    line(x-6*Math.cos(a),y-6*Math.sin(a),x+31*Math.cos(a),y+31*Math.sin(a),'#f7dba3',3.3);disk(x,y,4,'#aec1bb');
    text(unit,x,y+22,10,'#c6d5d0');
  }
  function paint(altitude=0,speed=0,vertical=0,heading=0,bank=0,pitch=0){
    g.fillStyle='#111e24';g.fillRect(0,0,896,256);
    analog(64,67,altitude,450,'ALT · M');analog(64,185,speed,450,'KM/H');
    const x=130,w=325,cx=x+w/2,cy=133;
    g.save();g.beginPath();g.rect(x+3,4,w-6,248);g.clip();
    g.translate(cx,cy);g.rotate(-bank);g.translate(0,pitch*245);
    g.fillStyle='#528aa2';g.fillRect(-330,-490,660,490);g.fillStyle='#947050';g.fillRect(-330,0,660,490);
    line(-310,0,310,0,'#fff0cf',4);
    for(let i=-3;i<=3;i++)if(i){const half=i%2?19:34;line(-half,i*21,half,i*21,'#dfebe4',2);}
    g.restore();line(cx-73,cy,cx-22,cy,'#ffda69',5);line(cx-22,cy,cx-9,cy+9,'#ffda69',5);line(cx+9,cy+9,cx+22,cy,'#ffda69',5);line(cx+22,cy,cx+73,cy,'#ffda69',5);
    g.fillStyle='#14252bd9';g.fillRect(x,0,w,36);
    for(let mark=-3;mark<=3;mark++){
      const a=mark*Math.PI/12,px=cx+91*Math.sin(a),py=cy-75*Math.cos(a);
      line(px,py,px+Math.sin(a)*(mark%2?5:9),py-Math.cos(a)*(mark%2?5:9),'#e2ebdb',2);
    }
    for(let i=-2;i<=2;i++)if(i){
      text(String(Math.abs(i)*10),cx+48,cy+i*21+3,10,'#edede4');
    }
    text('HDG  '+String(heading).padStart(3,'0')+'°',cx,26,23,'#e9f0da');
    for(let j=-5;j<=5;j++){
      const u=cx+j*28,deg=(heading+j*5+360)%360;
      if(Math.abs(j)>2){
        line(u,29,u,35,'#b8d9d8',2);
        if(!(j%2))text(String(deg),u,21,14,'#acd5d6');
      }
    }
    const left=480;
    g.fillStyle='#192f36';g.fillRect(left,0,416,126);g.fillStyle='#172a30';g.fillRect(left,129,416,127);
    text('ALT',left+15,36,29,'#a9d3d6','left');text('m',877,100,28,'#a9d3d6','right');
    text(String(altitude),848,103,78,'#f1f4d6','right');
    text('GS',left+15,166,29,'#a9d3d6','left');text('km/h',882,232,26,'#a9d3d6','right');
    text(String(speed),802,232,76,'#d1f0d3','right');
    const climb=vertical>1?'▲':vertical<-1?'▼':'—';text(climb,left+27,92,27,'#e8c078');
    // Thin tape indicators read as movement even when the numbers are small.
    for(const [y,value,max] of [[113,altitude,450],[242,speed,450]]){
      g.fillStyle='#32505a';g.fillRect(497,y,378,7);
      g.fillStyle=y===113?'#72d3db':'#6ae5aa';g.fillRect(497,y,378*Math.min(1,Math.max(0,value/max)),7);
      for(let j=1;j<12;j++)line(497+j*31.5,y,497+j*31.5,y+7,'#192c32',2);
    }
    const sheen=g.createLinearGradient(300,0,390,256);
    sheen.addColorStop(0,'#8ed4ef23');sheen.addColorStop(.5,'#85bde00d');sheen.addColorStop(.51,'#8cb1de00');
    g.fillStyle=sheen;g.fillRect(0,0,896,256);
    texture.needsUpdate=true;
  }
  paint();return {texture,paint};
}

export function createHeliCabin(camera){
  const root=new T.Group();root.name='ヘリコプターの前席';root.visible=false;
  const points=[],colors=[];
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  function triangle(a,b,c,tint){
    const color=new T.Color(tint);
    for(const p of [a,b,c]){points.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b);}
  }
  function quad(a,b,c,d,tint){triangle(a,b,c,tint);triangle(a,c,d,tint);}

  // Elliptical, faceted extrusions leave a lit edge, satin frame and inner rubber seal.
  function tube(nodes,radius,tints,depth=1){
    const rings=nodes.map((p,i)=>{
      const prev=nodes[Math.max(0,i-1)],next=nodes[Math.min(nodes.length-1,i+1)];
      const axis=next.clone().sub(prev).normalize();
      const side=new T.Vector3().crossVectors(axis,Math.abs(axis.z)>.88?v(0,1,0):v(0,0,1)).normalize();
      const normal=new T.Vector3().crossVectors(axis,side).normalize();
      return Array.from({length:8},(_,k)=>{
        const a=k*Math.PI/4;
        return p.clone().addScaledVector(side,radius*Math.cos(a)).addScaledVector(normal,radius*depth*Math.sin(a));
      });
    });
    for(let i=1;i<rings.length;i++)for(let k=0;k<8;k++){
      const j=(k+1)%8;
      quad(rings[i-1][k],rings[i][k],rings[i][j],rings[i-1][j],tints[k]);
    }
  }
  const paint=['#5c6461','#747b73','#525b57','#343f3e','#2c3637','#283333','#414b46','#59635c'];
  const rubber=['#253130','#313d38','#37443f','#24302e','#172221','#172322','#222c2a','#26312e'];
  const left=[v(-.37,-.61,-1.16),v(-.485,.0,-1.05),v(-.57,.40,-.90),v(-.59,.54,-.70)];
  const right=[v(.64,-.56,-.93),v(.71,-.26,-.82),v(.74,.16,-.67),v(.72,.48,-.46)];
  for(const [nodes,r] of [[left,.017],[right,.031]]){
    tube(nodes,r,paint,.74);
    tube(nodes.map(p=>v(p.x-.012,p.y,p.z-.009)),r*.43,rubber);
  }
  // The door sill falls below the passenger's shoulder and curves up behind the seat.
  for(const side of [-1,1]){
    const x=side===1?.75:-1.36;
    const edge=[v(x*.83,-.55,-.96),v(x,-.61,-.64),v(x,-.63,-.19),v(x,-.62,.48),v(x*.96,-.49,.77)];
    // Seal each sill to the floor, including both curved end sections.
    const foot=p=>v(p.x*.90,-1.105,p.z*.83);
    for(let i=1;i<edge.length;i++){
      const a=edge[i-1],b=edge[i];
      quad(a,b,foot(b),foot(a),'#344448');
    }
    const rear=edge.at(-1),post=v(x*.98,.14,.72),top=v(x*.91,.50,.6);
    const aft=p=>v(-.30,p.y,p.z+.14);
    for(const [a,b] of [[foot(rear),rear],[rear,post],[post,top]])
      quad(a,b,aft(b),aft(a),'#42545a');
    tube(edge,.036,paint,.8);tube(edge.map(p=>v(p.x,p.y+.024,p.z)),.013,rubber);
    tube([v(x*.96,-.49,.77),v(x*.98,.14,.72),v(x*.91,.50,.6)],.031,paint);
    const front=side===1?right.at(-1):left.at(-1);
    tube([front,v(x*.94,.46,-.50),v(x,.51,-.15),v(x*.96,.51,.54),v(x*.91,.50,.6)],.031,rubber);
    tube([v(x*.98,-.66,.12),v(x*.93,-.64,.14),v(x*.93,-.64,.31),v(x*.98,-.66,.33)],.012,paint);
  }
  quad(v(-1.35,-1.08,.79),v(.76,-1.08,.79),v(.76,-1.08,-.36),v(-1.35,-1.08,-.36),'#353d40');
  // Both windscreen posts terminate against the curved forward roof bow.
  tube([left.at(-1),v(-.34,.56,-.76),v(.14,.57,-.74),v(.48,.55,-.66),right.at(-1)],.032,paint);
  tube([v(-1.04,-.53,-.86),v(-.66,-.55,-1.10),v(-.31,-.57,-1.26),v(.14,-.59,-1.23),v(.45,-.57,-1.09),v(.64,-.58,-.92)],.027,rubber,.7);

  // Subtle windscreen curvature is visible in its perimeter, seal, and fasteners.
  const curved=nodes=>new T.CatmullRomCurve3(nodes).getPoints(12);
  const metal=['#99a7a5','#c1c8bd','#8b9998','#596866','#445654','#536463','#7a8884','#a5ada2'];
  const grip=['#384448','#46565a','#35454b','#28373c','#202c32','#233137','#2b3a40','#3e4a4e'];
  const boxShape=new T.BoxGeometry(),roundShape=new T.SphereGeometry(1,14,9),matrix=new T.Object3D();
  const smallShape=new T.SphereGeometry(1,8,5),fastenerShape=new T.SphereGeometry(1,6,4);
  const light=v(-.4,.82,-.45).normalize(),normalMatrix=new T.Matrix3();
  function shape(geo,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    matrix.position.set(x,y,z);matrix.rotation.set(rx,ry,rz);matrix.scale.set(w,h,d);matrix.updateMatrix();
    normalMatrix.getNormalMatrix(matrix.matrix);
    const verts=geo.attributes.position,normals=geo.attributes.normal,c=new T.Color(color),point=v(0,0,0),n=v(0,0,0);
    for(let i=0;i<geo.index.count;i++){
      const j=geo.index.getX(i);point.fromBufferAttribute(verts,j).applyMatrix4(matrix.matrix);
      n.fromBufferAttribute(normals,j).applyMatrix3(normalMatrix).normalize();
      const shade=.67+.32*Math.max(0,n.dot(light))+.12*Math.max(0,n.z);
      points.push(point.x,point.y,point.z);colors.push(c.r*shade,c.g*shade,c.b*shade);
    }
  }
  const box=(...args)=>shape(boxShape,...args);
  function oval(x,y,z,w,h,d,...finish){
    const size=Math.max(w,h,d),geo=size<.013?fastenerShape:size<.04?smallShape:roundShape;
    shape(geo,x,y,z,w,h,d,...finish);
  }
  for(const nodes of [left,right]){
    const curve=curved(nodes);
    tube(curve,.008,metal,.8);
    for(const i of [1,4,7,10]){
      const p=curve[i];oval(p.x,p.y,p.z+.018,.007,.007,.005,'#ced0bb');
      box(p.x,p.y,p.z+.022,.008,.0018,.001,'#465252',0,0,.6);
    }
  }
  const fascia=curved([v(-1.14,-.52,-.96),v(-.58,-.46,-1.23),v(.05,-.48,-1.28),v(.63,-.53,-.98)]);
  tube(fascia,.016,metal);tube(fascia.map(n=>v(n.x,n.y-.019,n.z+.01)),.029,rubber);
  for(let i=1;i<fascia.length;i++){
    const a=fascia[i-1],b=fascia[i];
    quad(a,b,v(b.x*.96,-.81,b.z+.035),v(a.x*.96,-.81,a.z+.035),'#424e50');
  }
  // Binnacle hood, projecting leather lip and a real instrument shelf.
  const hood=[[-.78,-.53],[-.72,-.421],[-.47,-.382],[.18,-.389],[.26,-.424],[.32,-.505]];
  for(let i=1;i<hood.length;i++){
    const [x,y]=hood[i-1],[u,h]=hood[i],a=v(x,y,-.97),b=v(u,h,-.97);
    quad(a,b,v(u,h+.022,-1.16),v(x,y+.022,-1.16),'#4b5857');
    quad(a,b,v(u,h-.028,-.964),v(x,y-.028,-.964),'#263334');
    quad(v(x,y-.028,-.964),v(u,h-.028,-.964),v(u*.95,-.76,-.835),v(x*.95,-.76,-.835),'#3c4b4c');
  }
  for(const [x,y] of [hood[0],hood.at(-1)]){
    quad(v(x,y,-.97),v(x,y+.022,-1.16),v(x*.82,-.86,-1.16),v(x*.95,-.76,-.835),'#414d50');
  }
  // Padded overhang, turned edge and stitched seam around the coaming.
  const lipCurve=curved(hood.map(([x,y])=>v(x,y-.009,-.959)));
  tube(lipCurve,.018,grip,.72);
  tube(lipCurve.map(n=>v(n.x,n.y+.007,n.z+.010)),.0026,Array(8).fill('#9b9987'));
  // The forward bulkhead blends into both door liners, enclosing the footwell.
  const bulk=[v(-1.28,-.535,-.85),v(-.82,-.533,-1.02),v(-.48,-.508,-1.20),
    v(.13,-.50,-1.21),v(.48,-.538,-1.09),v(.66,-.563,-.92),v(.73,-.61,-.63)];
  for(let i=1;i<bulk.length;i++){
    const a=bulk[i-1],b=bulk[i],low=n=>v(n.x*.91,-.84,n.z+.11),foot=n=>v(n.x*.84,-1.08,n.z+.25);
    quad(a,b,low(b),low(a),'#526063');
    quad(low(a),low(b),foot(b),foot(a),'#38454a');
    tube([low(a),low(b)],.005,grip);
  }
  quad(v(-1.32,-1.08,-1.34),v(.80,-1.08,-1.34),v(.75,-1.08,.61),v(-1.27,-1.08,.61),'#353d40');
  quad(v(-1.26,-.79,-1.15),v(.73,-.79,-1.15),v(.73,-1.12,-1.13),v(-1.26,-1.12,-1.13),'#354145');
  for(const x of [.22,.38]){quad(v(x,-.99,-.76),v(x+.11,-.99,-.76),v(x+.11,-.92,-.82),v(x,-.92,-.82),'#82908b');}
  const mounts=[[-.604,.152],[-.304,.391],[.047,.267]];
  const faceZ=y=>-.949-(y+.46)*.36;
  const face=(x,y,lift=0)=>v(x,y,faceZ(y)+lift);
  const dialVertices=[],dialUV=[];
  for(const [index,[cx,width]] of mounts.entries()){
    const top=-.454,base=-.647,lo=cx-width/2,hi=cx+width/2;
    const corners=(margin,lift)=>[face(lo-margin,top+margin,lift),face(hi+margin,top+margin,lift),face(hi+margin,base-margin,lift),face(lo-margin,base-margin,lift)];
    const outer=corners(.023,.002),inner=corners(.012,.026),screen=corners(0,.015);
    for(const [shift,shade] of [[-.012,'#18282c'],[.005,'#647171']]){
      const a=lo-.023,b=hi+.023;
      tube([face(a,base-.021,shift+.020),face(b,base-.021,shift+.020)],.005,Array(8).fill(shade));
    }
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(outer[i],outer[j],inner[j],inner[i],i===0?'#71817c':'#384749');
      quad(inner[i],inner[j],screen[j],screen[i],i===2?'#73817b':'#223234');
    }
    const [u0,u1]=[[0,126/896],[130/896,455/896],[480/896,1]][index];
    const uv=[[u0,1],[u1,1],[u1,0],[u0,0]];
    for(const i of [0,3,2,0,2,1]){dialVertices.push(...screen[i].toArray());dialUV.push(...uv[i]);}
    for(const x of [lo-.007,hi+.007])for(const y of [top+.007,base-.007])
      oval(x,y,faceZ(y)+.031,.004,.004,.003,'#aab1a5');
  }
  // Physical retaining rings for the standby gauges, with knurled rims.
  for(const [y,r] of [[-.504,.040],[-.595,.040]]){
    const pts=[];
    for(let i=0;i<=32;i++){
      const a=i*Math.PI/16;pts.push(face(-.604+.057*Math.cos(a),y+r*Math.sin(a),.026));
    }
    tube(pts,.0055,metal,.8);
  }
  // Rotary encoders and protective guards below the display stack.
  for(const x of [-.45,-.16,-.047,.143]){
    const y=-.678,z=faceZ(y)+.028;
    oval(x,y,z,.021,.020,.012,'#1e3032');
    oval(x,y,z+.011,.017,.016,.009,'#72817d');
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;oval(x+.015*Math.cos(a),y+.014*Math.sin(a),z+.014,.0023,.0023,.004,'#293a3c');
    }
    box(x+.004,y+.005,z+.021,.003,.011,.002,'#e0d3b4',0,0,-.51);
  }
  for(let i=0;i<10;i++)box(-.53+i*.053,-.375,-1.045,.033,.005,.040,'#253438');
  for(let i=0;i<6;i++){
    const x=-.42+i*.075;
    box(x,-.711,-.834,.063,.046,.028,'#26393d',-.21);
    tube([v(x,-.709,-.817),v(x,-.699,-.802)],.005,metal);
    oval(x,-.699,-.801,.009,.005,.004,i===3?'#c59264':'#c7c7af');
    box(x,-.731,-.809,.019,.003,.005,'#9ca79f');
  }
  for(let i=0;i<5;i++){
    const x=-.107+i*.05,y=-.411;
    box(x,y,-.947,.046,.023,.015,'#1b2b31');
    box(x,y,-.938,.034,.009,.004,i===4?'#f2c581':'#78d8b3');
  }
  // A narrow central pedestal runs down between the two front seats.
  const deck=curved([v(-.27,-.706,-.867),v(-.27,-.718,-.77),v(-.27,-.775,-.57),v(-.27,-.854,-.38)]);
  // Layered lower housing with a radio tray and captive fasteners.
  for(const x of [-.68,.19]){
    quad(v(x,-.73,-.835),v(x+.065,-.73,-.835),v(x+.029,-.96,-.72),v(x-.033,-.96,-.72),'#303e40');
  }
  for(let i=1;i<deck.length;i++){
    const a=deck[i-1],b=deck[i],rail=(p,s)=>v(p.x+s,p.y,p.z);
    quad(rail(a,-.119),rail(a,.119),rail(b,.119),rail(b,-.119),'#546162');
    for(const side of [-.119,.119]){
      const p=rail(a,side),q=rail(b,side);quad(p,q,v(q.x,-1.08,q.z),v(p.x,-1.08,p.z),'#303e42');
    }
  }
  const consoleTop=z=>-.718-(z+.77)*.29;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const z=-.75+i*.065,x=-.346+j*.074,y=consoleTop(z);
    box(x,y+.01,z,.04,.022,.033,'#253438');
    box(x,y+.023,z-.004,.013,.003,.014,(i+j)%3===0?'#d9ad74':'#a9c4b2');
  }
  tube([v(-.369,-.703,-.78),v(-.369,-.78,-.52)],.006,metal);
  tube([v(-.171,-.703,-.78),v(-.171,-.78,-.52)],.006,metal);
  // Two gated levers sit at different detents beside the radio switchbank.
  for(const [x,z] of [[-.31,-.55],[-.235,-.53]]){
    box(x,consoleTop(z),z,.032,.012,.105,'#233034');
    tube([v(x,consoleTop(z),z),v(x,consoleTop(z)+.055,z-.027)],.007,metal);
    oval(x,consoleTop(z)+.058,z-.028,.025,.012,.018,'#546268');
  }
  const trim=['#a0a799','#aab1a2','#818d84','#59665f','#48564f','#59665e','#778579','#8d998c'];
  for(const x of [.165,-.75]){
    oval(x,-1.03,-.59,.24,.08,.27,'#5d6c6b');
    box(x,-.853,.196,.365,.45,.206,'#33464b',.10);
    box(x,-.84,.111,.329,.352,.075,'#536e70',.10);
    oval(x,-.82,.18,.21,.26,.085,'#637273',.10);
    box(x,-.604,.18,.26,.107,.109,'#485a5d');
    oval(x,-.57,.19,.145,.10,.065,'#677774',.10);
    for(const s of [-1,1]){
      tube(curved([v(x+s*.19,-.978,-.66),v(x+s*.199,-.96,-.54),v(x+s*.184,-.96,-.42)]),.005,trim);
      tube(curved([v(x+s*.14,-.67,.095),v(x+s*.16,-.80,.077),v(x+s*.15,-.92,.065)]),.004,trim);
    }
    const shaft=curved([v(x,-1.005,-.62),v(x,-.91,-.66),v(x+.03,-.72,-.73),v(x+.03,-.623,-.721)]);
    oval(x,-.985,-.62,.075,.045,.072,'#263238');
    for(let i=0;i<4;i++)oval(x,-.972+i*.013,-.625-i*.007,.051-i*.007,.011,.050-i*.007,'#303c40');
    tube(shaft,.014,metal);
    oval(x+.035,-.592,-.714,.041,.071,.041,'#28353b',-.19);
    oval(x+.03,-.551,-.725,.048,.029,.041,'#354449');
    oval(x+.058,-.538,-.704,.012,.005,.013,'#c78c64');
    box(x+.021,-.545,-.689,.018,.009,.006,'#9bac9c');
    tube([v(x+.007,-.563,-.745),v(x+.005,-.588,-.756)],.008,metal);
    oval(x+.016,-.531,-.715,.010,.006,.010,'#916458');
    for(let i=0;i<3;i++)tube([v(x+.009,-.584-i*.014,-.682),v(x+.059,-.584-i*.014,-.682)],.003,grip);
  }
  // Door cards and handles keep their shape when the passenger turns to the side.
  for(const x of [-1.30,.73]){
    const side=Math.sign(x);
    quad(v(x,-.61,-.63),v(x,-.62,.46),v(x,-1.095,.47),v(x,-1.095,-.63),'#4c595b');
    quad(v(x,-.608,-.63),v(x,-.62,.46),v(x-side*.024,-.68,.46),v(x-side*.024,-.68,-.63),'#596663');
    tube(curved([v(x-side*.035,-.683,-.62),v(x-side*.035,-.69,-.13),v(x-side*.035,-.68,.44)]),.005,trim);
    box(x-side*.006,-.794,-.09,.014,.016,1.024,'#a7bbae');
    box(x-side*.014,-.896,-.083,.041,.152,.69,'#253438');
    box(x-side*.033,-.899,-.083,.031,.136,.652,'#425457');
    const gripX=x-side*.07;
    tube(curved([v(x,-.69,-.44),v(gripX,-.67,-.39),v(gripX,-.67,-.23),v(x,-.69,-.19)]),.015,grip);
    box(x-side*.006,-.72,-.48,.015,.052,.097,'#63716f');
    box(x-side*.017,-.72,-.48,.014,.018,.065,'#baac88');
  }
  boxShape.dispose();roundShape.dispose();smallShape.dispose();fastenerShape.dispose();
  const shellGeo=new T.BufferGeometry();
  shellGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  shellGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const shellMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  root.add(new T.Mesh(shellGeo,shellMat));
  // Laminated glazing has a slight blue edge at grazing angles. The clear centre leaves the island in view.
  const glassVertices=[],glassIndex=[];
  for(let row=0;row<=5;row++)for(let col=0;col<=18;col++){
    const t=col/18,h=row/5,arc=(t-.5)*Math.PI*.81;
    const width=1.02-.12*h*h;
    glassVertices.push(-.29+Math.sin(arc)*width,-.53+h*1.08,-.54-Math.cos(arc)*(.73-.35*h*h));
    if(row&&col){const i=row*19+col;glassIndex.push(i-20,i-1,i,i-20,i,i-19);}
  }
  const glassGeo=new T.BufferGeometry();glassGeo.setAttribute('position',new T.Float32BufferAttribute(glassVertices,3));
  glassGeo.setIndex(glassIndex);glassGeo.computeVertexNormals();
  const glassMat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying float glint;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.0);vec3 n=normalize(normalMatrix*normal);
        glint=pow(1.0-abs(dot(normalize(-p.xyz),n)),3.0);gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying float glint;
      void main(){gl_FragColor=vec4(.65,.81,.83,.012+.16*glint);
      #include <colorspace_fragment>
      }`});
  const glazing=new T.Mesh(glassGeo,glassMat);glazing.name='ヘリ前席・曲面風防';root.add(glazing);
  const dialGeo=new T.BufferGeometry();
  dialGeo.setAttribute('position',new T.Float32BufferAttribute(dialVertices,3));
  dialGeo.setAttribute('uv',new T.Float32BufferAttribute(dialUV,2));
  const display=flightDisplay(),dialMat=new T.MeshBasicMaterial({map:display.texture,side:T.DoubleSide,toneMapped:false});
  const dials=new T.Mesh(dialGeo,dialMat);dials.name='ヘリ前席・飛行計器';root.add(dials);camera.add(root);
  let previous=null;
  return {update(visible,headingOffset=0,pitch=0,pose=null,seconds=0){
    root.visible=visible;
    if(!visible){if(!pose)previous=null;return;}
    root.rotation.set(-pitch,headingOffset,0,'XYZ');
    if(!pose)return;
    const dt=previous?seconds-previous.seconds:0;
    if(previous&&dt>=0&&dt<.18)return;
    const valid=previous&&dt>0&&dt<2;
    const data={altitude:Math.round(pose.y),speed:valid?Math.round(Math.hypot(pose.x-previous.x,pose.z-previous.z)*3.6/dt):0,
      vertical:valid?Math.round((pose.y-previous.y)/dt):0,heading:Math.round((450-pose.yaw*180/Math.PI)%360+360)%360,bank:pose.bank||0};
    display.paint(data.altitude,data.speed,data.vertical,data.heading,data.bank,pose.pitch||0);
    dials.userData.instruments=data;
    previous={x:pose.x,y:pose.y,z:pose.z,seconds};
  },dispose(){
    root.removeFromParent();shellGeo.dispose();dialGeo.dispose();shellMat.dispose();dialMat.dispose();glassGeo.dispose();glassMat.dispose();display.texture.dispose();
  }};
}
