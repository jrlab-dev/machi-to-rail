export const dimensions={half:10.7375,boiler:2.63,radius:.875,stack:[8.24,3.95],lamp:[9.69,3.77]};
export const axles=[[9.05,.43],[7.55,.43],[5.03,.875],[3.14,.875],[1.25,.875],[-.44,.49],[-1.69,.49],[-3.43,.43],[-5.06,.43],[-8.13,.43],[-9.76,.43]];
const {PI,sin,cos,sqrt}=Math;
export function crank(turn,side){
 const theta=-turn+(side<0?PI/2:0),dx=.33*cos(theta),dy=.33*sin(theta);
 const y=.875+dy,slide=3.14+dx+sqrt(2.68**2-(1.03-y)**2);
 return {dx,dy,y,slide,angle:Math.atan2(1.03-y,slide-3.14-dx)}
}
export function createExpress(T,street=false){
 const root=new T.Group(),parts=new Map(),materials=new Map(),wheels=[],links=[];
 const front=new T.Group(),rear=new T.Group();
 const carrier=(x,y)=>!street?root:x<-2.78?rear:x>7.3&&x<9.86&&y<.91?front:root;
 const black=0x161a20,blue=0x212932,iron=0x353c44,rim=0x869099,steel=0xb8c1c5,dark=0x090e13,bronze=0xc3a365,glass=0x547284;
 const boxGeo=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,24),bolt=new T.CylinderGeometry(1,1,1,10),lump=new T.DodecahedronGeometry(1),round=new T.SphereGeometry(1,24,12);
 function group(x,y,z){const g=new T.Group();g.position.set(x,y,z);carrier(x,y).add(g);return g}
 function add(c,x,y,z,w,h,d,geo=boxGeo,rx=0,ry=0,rz=0,parent=root){
  if(parent===root)parent=carrier(x,y);
  // 同じ台車内で形と表面仕上げを共有。色だけをインスタンスごとに持たせる。
  const base=parent.parent||parent,finish=c===steel?'steel':c===0xffffe2?'lamp':'body';
  const key=[base.id,finish,geo.id,parent!==base].join(':');
  if(!parts.has(key))parts.set(key,{base,geo,finish,items:[]});
  const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);o.updateMatrix();parts.get(key).items.push({matrix:o.matrix,c,parent})
 }
 const X=(c,x,y,z,l,r)=>add(c,x,y,z,r,l,r,r<.055?bolt:tube,0,0,PI/2);
 const Y=(c,x,y,z,l,r)=>add(c,x,y,z,r,l,r,r<.055?bolt:tube);
 const Z=(c,x,y,z,l,r)=>add(c,x,y,z,r,l,r,r<.055?bolt:tube,PI/2);
 const both=fn=>[-1,1].forEach(fn);
 const beam=(c,x,y,z,w,h,d,a=0,g=root)=>add(c,x,y,z,w,h,d,boxGeo,0,0,a,g);
 // 長い缶胴、締め帯、煙室、蒸気だめ
 X(blue,3.46,2.63,0,8.56,.978);X(black,8.49,2.63,0,1.99,1.008);
 for(const x of [.56,2.11,3.71,5.31,6.88,7.59,9.37])X(iron,x,2.63,0,.061,1.021);
 add(black,.18,2.12,0,2.05,1.47,2.02);
 add(black,4,3.54,0,3.01,.32,.72);add(blue,4,3.69,0,1.5,.27,.72);
 for(const x of [2.5,5.5])add(black,x,3.53,0,.55,.33,.37,round);
 for(const x of [1.15,1.42]){Y(bronze,x,3.69,0,.35,.083);Y(iron,x,3.85,0,.08,.105)}
 Y(black,8.24,3.69,0,.51,.327);Y(iron,8.24,3.91,0,.095,.37);Y(dark,8.24,3.963,0,.018,.286);
 Z(black,7.3,3.6,0,1.46,.266);both(s=>Z(iron,7.3,3.6,s*.728,.1,.27));
 // 煙室戸、止め金、ハンドル、独自の鋳物銘板
 add(black,8.271,1.601,0,2.468,.699,1.709);X(iron,9.48,2.63,0,.115,.988);X(dark,9.54,2.63,0,.09,.891);X(blue,9.604,2.63,0,.093,.824);
 for(let j=0;j<32;j++)X(rim,9.55,2.63+.939*cos(j*PI/16),.939*sin(j*PI/16),.055,.023);
 for(const y of [2.27,2.98]){add(iron,9.68,y,.761,.068,.086,.4);Y(rim,9.69,y,.861,.173,.04)}
 X(bronze,9.69,2.58,0,.095,.136);X(blue,9.75,2.58,0,.037,.10);X(bronze,9.79,2.58,0,.077,.05);
 for(let j=0;j<4;j++)add(bronze,9.78,2.58,0,.042,.517,.023,boxGeo,j*PI/4);
 Y(rim,9.77,2.37,0,.31,.02);
 function plate(x,y,z,a){
  const c=document.createElement('canvas');c.width=384;c.height=112;const p=c.getContext('2d');
  p.fillStyle='#e0bc77';p.fillRect(0,0,384,112);p.fillStyle='#211e20';p.fillRect(7,7,370,98);p.fillStyle='#ffe4a9';p.font='bold 80px sans-serif';p.textAlign='center';p.fillText('夜 岳  01',192,85);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(.762,.222),new T.MeshBasicMaterial({map}));m.rotation.y=a;m.position.set(x,y,z);root.add(m)
 }
 plate(9.675,3.105,0,PI/2);
 add(iron,9.33,3.58,0,.42,.19,.28);X(black,9.39,3.77,0,.44,.197);X(rim,9.615,3.77,0,.068,.179);X(0xffffe2,9.657,3.77,0,.035,.146);
 // 台枠、前梁と単一の自動連結器
 add(dark,4.04,1.09,0,12.23,.43,1.06);add(black,9.93,1.24,0,.74,.15,2.71);
 add(iron,10.1,.939,0,.234,.422,2.655);add(black,9.831,1.47,0,.397,.35,1.663);
 for(const x of [10.25,-10.25]){
  add(iron,x,.835,0,.75,.211,.212);add(iron,Math.sign(x)*10.57,.83,.045,.335,.314,.28);
  add(rim,Math.sign(x)*10.632,.825,-.126,.202,.264,.077)
 }
 both(s=>{
  for(let j=0;j<9;j++)X(rim,10.23,1.013,s*(.24+j*.121),.038,.025);
  X(black,10.244,1.229,s*1.09,.136,.093);X(0x9d3023,10.319,1.229,s*1.09,.028,.066);
  Y(rim,10.322,.644,s*.595,.45,.031);
  add(black,10.349,.503,s*.455,.071,.413,.061,boxGeo,s*.73);
  Z(rim,10.336,.36,s*.276,.112,.047);
  add(iron,10.244,.632,s*.972,.15,.253,.135);
  X(rim,10.36,.829,s*.596,.148,.065);
  Y(rim,10.036,1.56,s*1.266,.671,.026);Y(rim,9.31,1.56,s*1.266,.671,.026);
  X(rim,9.672,1.89,s*1.266,.78,.026);
  add(iron,9.987,.39,s*1.12,.457,.055,.484);add(iron,9.847,.67,s*1.12,.297,.055,.484);
  // 除煙板は前縁を斜めに切り、折り返しと補強を付ける。
  const sh=new T.Shape();sh.moveTo(6.72,1.87);sh.lineTo(6.72,3.2);sh.lineTo(7.16,3.5);sh.lineTo(9.28,3.5);sh.lineTo(9.55,3.08);sh.lineTo(9.55,1.86);sh.closePath();
  const panel=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.034,bevelEnabled:false}),new T.MeshStandardMaterial({color:0x1c232b,roughness:.47}));
  panel.position.z=s*1.355-.017;root.add(panel);
  X(iron,8.22,3.505,s*1.355,2.14,.025);X(iron,8.12,1.895,s*1.36,2.86,.036);
  for(const x of [7.05,8.97]){Z(iron,x,2.88,s*1.135,.442,.038);Y(iron,x,1.898,s*1.29,.669,.045)}
  for(let k=0;k<11;k++)Z(rim,6.96+k*.235,1.966,s*1.384,.021,.015);
  add(black,4.02,1.862,s*1.143,9.73,.105,.533);X(rim,4.048,1.901,s*1.41,9.69,.023);
  beam(black,9.084,1.59,s*1.129,.857,.145,.535,-.71);
  for(const y of [2.073,2.175,2.689])X(y>2.5?rim:iron,3.105,y,s*1.061,7.46,.034);
  for(let j=0;j<8;j++)Z(iron,j-.26,2.68,s*1.021,.143,.036);
  for(const x of [.35,.73]){Y(iron,x,2.31,s*1.211,.719,.127);Y(black,x,2.56,s*1.211,.285,.177)}
  X(iron,7.108,1.03,s*1.08,.894,.337);X(black,7.11,1.48,s*1.08,.926,.17);
  for(const x of [6.661,7.555])X(rim,x,1.03,s*1.08,.055,.335);
  X(iron,6.453,1.03,s*1.08,.792,.086);
  // 運転室と開口部
  add(black,-1.335,2.095,s*1.31,1.975,1.23,.083);
  for(const x of [-2.28,-1.344,-.393])add(blue,x,3.107,s*1.31,.094,1.149,.084);
  add(glass,-.887,3.103,s*1.305,.773,.736,.029);add(iron,-1.326,3.584,s*1.31,1.971,.18,.095);
  X(rim,-1.36,2.709,s*1.369,1.94,.028);
  plate(-1.15,2.31,s*1.359,s>0?0:PI);
  for(let j=0;j<4;j++)add(iron,-2.09,.557+j*.26,s*1.306,.523,.051,.223);
  for(const x of [-2.339,-1.826])Y(rim,x,1.016,s*1.398,1.07,.023);
  // 先台車・従台車の軸箱をばねと台枠で結ぶ。
  for(const [x,span,r] of [[8.3,1.5,.43],[-1.065,1.25,.49]]){
   beam(iron,x,r+.17,s*.971,span+.39,.119,.09);
   for(const dx of [-span/2,span/2]){
    beam(iron,x+dx,r,s*.98,.23,.264,.127);
    Z(rim,x+dx,r,s*1.055,.04,.061);
    beam(black,x+dx,r+.262,s*.579,.149,.538,.126)
   }
   for(let k=0;k<3;k++)beam(rim,x,r+.041*k,s*1.03,.524-.08*k,.023,.061)
  }
  for(const x of [1.25,3.14,5.03])beam(iron,x,.875,s*.642,.322,.456,.109);
  // 炭水車の台車と板ばね
  for(const x of [-4.245,-8.945]){
   add(iron,x,.626,s*.928,2.335,.158,.124);add(black,x,.46,s*.928,1.57,.083,.097);
   for(const dx of [-.815,.815]){add(iron,x+dx,.45,s*.96,.303,.312,.218);Z(rim,x+dx,.45,s*1.08,.042,.074)}
   for(let k=0;k<4;k++)add(rim,x,.489+k*.057,s*1.023,.594,.03,.077)
  }
  for(let j=0;j<37;j++)for(const y of [1.372,2.806])Z(iron,-9.987+j*.191,y,s*1.344,.04,.021);
  for(const x of [-9.96,-3.207])Y(rim,x,1.8,s*1.372,2.015,.025);
  for(let k=0;k<6;k++)add(iron,-10.119,.513+k*.39,s*1.237,.285,.041,.33)
 });
 for(const x of [-.35,-2.284]){
  add(black,x,2.373,0,.105,1.868,2.61);add(black,x,3.369,0,.135,.65,1.693);
  both(s=>add(glass,x,3.436,s*1.015,.069,.64,.53))
 }
 add(black,-1.28,3.736,0,2.377,.132,2.908);add(iron,-1.27,3.831,0,2.088,.135,1.735);
 add(black,-1.19,3.932,0,.772,.077,1.1);
 add(black,-2.55,1.37,0,.823,.235,1.934);
 add(iron,-6.52,1.046,0,7.521,.244,2.753);add(blue,-6.621,2.011,0,7.063,1.783,2.668);
 add(black,-5.394,2.99,0,4.47,.275,2.673);Y(iron,-9.094,2.96,0,.136,.49);
 let seed=71;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<360;i++){
  const x=rand()*3.94-1.97,z=rand()*2.16-1.08;
  add(i%4?dark:iron,x-5.39,3.108+.464*(1-(x/2)**2)*(1-(z/1.19)**2),z,.118+rand()*.13,.15,.189,lump,rand(),rand(),rand())
 }
 // ボックス動輪。リムと円形の肉抜き、釣合いおもりは同じ角度で回す。
 for(const [x,r] of axles){
  const g=group(x,r,0),big=r===.875;wheels.push({g,r});
  Z(iron,x,r,0,1.66,.127);
  both(s=>{
   Z(rim,x,r,s*.76,.16,r);Z(black,x,r,s*.85,.048,r-.047);
   const count=big?12:8;
   for(let j=0;j<count;j++){
    const a=2*PI*j/count+(big&&s<0?PI/2:0);
    if(big&&cos(a-(s<0?PI/2:0))<-.52)continue;
    add(dark,r*.66*cos(a),r*.66*sin(a),s*.885,r*.116,.026,r*.116,bolt,PI/2,0,0,g)
   }
   if(big){
    beam(iron,s<0?0:-.493,s<0?-.493:0,s*.882,.217,.911,.056,s<0?PI/2:0,g);
    beam(iron,s<0?0:.186,s<0 ? .186 : 0,s*.908,.341,.224,.057,s<0?PI/2:0,g)
   }
   Z(iron,x,r,s*.904,.076,r*.213)
  })
 }
 both(s=>{
  const tie=group(3.14,.875,s*.999),rod=group(3.14,.875,s*1.135),slider=group(5.6,1.03,s*1.135);
  links.push({s,tie,rod,slider});
  beam(steel,0,0,0,3.819,.116,.104,0,tie);
  for(const x of [-1.89,0,1.89]){
   add(rim,x,0,0,.186,.16,.186,tube,PI/2,0,0,tie);
   add(bronze,x,0,s*.088,.081,.046,.081,bolt,PI/2,0,0,tie)
  }
  beam(steel,1.34,0,0,2.68,.139,.087,0,rod);beam(iron,1.34,0,s*.048,2.33,.041,.015,0,rod);
  add(iron,0,0,0,.163,.142,.163,tube,PI/2,0,0,rod);
  beam(rim,0,0,0,.315,.245,.196,0,slider);beam(steel,.569,0,0,1.112,.074,.083,0,slider);
  beam(iron,5.866,1.234,s*1.118,1.428,.048,.108)
 });
 const moving=[],matrix=new T.Matrix4(),color=new T.Color();
 for(const {geo,finish,base,items} of parts.values()){
  if(!materials.has(finish))materials.set(finish,new T.MeshStandardMaterial({
   roughness:finish==='steel' ? .31 : .55,metalness:.18,emissive:finish==='lamp'?0xffda86:0
  }));
  const mesh=new T.InstancedMesh(geo,materials.get(finish),items.length);
  items.forEach(({matrix,c},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.setHex(c))});
  if(items[0].parent!==base){
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   moving.push({mesh,items})
  }
  base.add(mesh)
 }
 let lastDistance;
 function move(distance){
  if(distance===lastDistance)return;
  lastDistance=distance;
  for(const {g,r} of wheels)g.rotation.z=-distance/r;
  for(const {s,tie,rod,slider} of links){
   const {dx,y,angle,slide}=crank(distance/.875,s);
   tie.position.set(3.14+dx,y,s*.999);rod.position.set(3.14+dx,y,s*1.135);rod.rotation.z=angle;slider.position.x=slide
  }
  // 可動部分だけ、もとの車軸・リンクのローカル変換を反映する。
  for(const {g} of wheels)g.updateMatrix();
  for(const {tie,rod,slider} of links){tie.updateMatrix();rod.updateMatrix();slider.updateMatrix()}
  for(const {mesh,items} of moving){
   for(let i=0;i<items.length;i++){
    const item=items[i];
    mesh.setMatrixAt(i,matrix.multiplyMatrices(item.parent.matrix,item.matrix))
   }
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 move(0);
 // 長い配管や車輪を個々の球で包むと、運転席の後ろまで描画される。
 // 初期姿勢の箱から一度だけ球を求め、可動部には最大変位分の余裕を取る。
 for(const base of [root,front,rear])for(const mesh of base.children){
  if(!mesh.isInstancedMesh)continue;
  mesh.computeBoundingBox();
  mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new T.Sphere());
  if(mesh.instanceMatrix.usage===T.DynamicDrawUsage){
   mesh.boundingSphere.radius+=2;
   mesh.boundingBox.expandByScalar(2)
  }
 }
 const groups=[root,front,rear];
 function dispose(){
  const resources=new Set();
  for(const group of groups)group.traverse(o=>{
   if(!o.isMesh)return;
   if(o.isInstancedMesh)resources.add(o);
   resources.add(o.geometry);resources.add(o.material);
   if(o.material.map)resources.add(o.material.map)
  });
  for(const item of resources)item.dispose()
 }
 return {root,front,rear,move,dispose}
}

// 街の車両間隔に合わせる。動輪は缶胴と一体、先台車と炭水車は独立して線路に沿う。
export function cityEngine(T){
 const machine=createExpress(T,true);
 const scale=10/dimensions.half;
 const parts={body:new T.Group(),bogieFront:new T.Group(),bogieBack:new T.Group()};
 for(const [name,unit] of [['body',machine.root],['bogieFront',machine.front],['bogieBack',machine.rear]]){
  unit.scale.x=scale;parts[name].add(unit);
  unit.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 }
 // 発生した位置を保持し、カーブでも蒸気を車体と一緒に回さない。
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const brush=canvas.getContext('2d'),fade=brush.createRadialGradient(32,32,0,32,32,32);
 fade.addColorStop(0,'#ffffff');fade.addColorStop(.42,'#ffffff94');fade.addColorStop(1,'#ffffff00');
 brush.fillStyle=fade;brush.fillRect(0,0,64,64);
 const haze=new T.CanvasTexture(canvas);
 const clouds=Array.from({length:12},()=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false,color:0xe8e6df}));
  sprite.visible=false;parts.body.add(sprite);
  return {sprite,x:0,y:0,z:0,age:2}
 });
 let next=0,delay=0,stamp=0;
 function exhaust(q,dist){
  const now=performance.now(),dt=Math.min(.12,(now-stamp)/1000);stamp=now;
  const c=Math.cos(q[2]),s=Math.sin(q[2]),a=Math.cos(q[4]||0),b=Math.sin(q[4]||0),h=q[3]||0;
  delay-=dt;
  if(dist>=5)for(const puff of clouds)puff.age=2;
  if(dist>.0001&&dist<5&&delay<=0){
   const puff=clouds[next++%clouds.length],x=dimensions.stack[0]*scale,y=dimensions.stack[1];
   puff.x=q[0]+c*(a*x-b*y);puff.z=q[1]+s*(a*x-b*y);puff.y=h+b*x+a*y;
   puff.age=0;delay=.09
  }
  for(const puff of clouds){
   const m=puff.sprite,t=puff.age+=dt;
   if(t>=1){m.visible=false;continue}
   const dx=puff.x-q[0]+t*.37,dz=puff.z-q[1],dy=puff.y-h+t*2.55;
   const along=dx*c+dz*s;
   m.position.set(a*along+b*dy,a*dy-b*along,dx*s-dz*c);
   m.visible=true;m.scale.setScalar(.8+2.86*t);m.material.opacity=.57*(1-t)**1.6
  }
 }
 function release(){
  for(const puff of clouds)puff.sprite.material.dispose();
  haze.dispose();machine.dispose()
 }
 let previous=null,travel=0;
 function roll(body){
  if(previous){
   const dx=body[0]-previous[0],dy=body[1]-previous[1],dz=(body[3]||0)-(previous[3]||0);
   const along=dx*Math.cos(previous[2])+dy*Math.sin(previous[2]);
   const dist=Math.hypot(dx,dy,dz);exhaust(body,dist);
   if(dist<5)travel+=Math.sign(along)*Math.hypot(along,dz);
  }
  previous=body.slice();machine.move(travel/scale)
 }
 return {parts,roll,dispose:release,bodyAnchor:3.14*scale,bogieOffsets:[8.3*scale,-6.595*scale],bogieOffset:8.3*scale,doors:[],doorTargets:[],tail:false}
}
