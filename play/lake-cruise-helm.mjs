import * as T from 'three';
import {headingDegrees,relativeContact} from './lake-cruise-navigation.mjs?v=helm-5';
import {lakePoint,lakeSail,canalSail,seaHarbour,openSeaExit,recovery} from './lake-cruise-route.mjs?v=cruise-water-4';

const tau=Math.PI*2;
const contacts=(points)=>points.map(([x,,z])=>[x,z]);
const lake=contacts([lakeSail[0],lakeSail.at(-1),canalSail.at(-1)]);
const sea=[[seaHarbour.x,seaHarbour.z],[seaHarbour.x,seaHarbour.z-openSeaExit]];
for(const side of [-1,1]){
  for(let i=0;i<6;i++){
    const [x,,z]=lakePoint(839+i*27,16+side*23);
    lake.push([x,z,'buoy']);
  }
  sea.push([seaHarbour.x-side*14.5,seaHarbour.z-121,'light']);
  for(let i=0;i<4;i++)sea.push([seaHarbour.x-side*(22+i*8),seaHarbour.z-156-i*38,'buoy']);
}
function echoes(position,yaw,frame,home,phase){
  const marks=frame?sea.slice():lake;
  if(frame){
    const x=recovery.x,z=recovery.z+23,c=Math.cos(frame.yaw),s=Math.sin(frame.yaw);
    marks.push([frame.x+x*c+z*s,frame.z-x*s+z*c,'ship']);
  }
  let target;
  if(frame){
    const inner=['harbourHome','seaGateHome','raising','lowering'].includes(phase);
    const exit=['harbour','seaGate','oceanHome'].includes(phase);
    target=inner?0:exit?1:home?0:marks.length-1;
  }else{
    target=phase==='canal'||phase==='gate'?2:phase==='canalHome'||phase==='lakeGateHome'?1:home?0:1;
  }
  const dots=marks.map(([x,z,kind],i)=>({...relativeContact(x-position.x,z-position.z,yaw),kind,goal:i===target}));
  const far=Math.hypot(dots[target].right,dots[target].ahead);
  return {dots,range:[150,300,600,1200,2500,5000,10000].find(r=>r>=far*1.08)||15000};
}

function instrumentation(){
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=320;
  const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const ivory='#fff3ce',amber='#ffbc58',green='#68ffba',aqua='#83e4e9';
  function text(str,x,y,size,color=ivory){
    ctx.font='bold '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=color;ctx.fillText(str,x,y);
  }
  function path(x,y,x1,y1,color,w=2){
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke();
  }
  function arc(x,y,r,color,w=2,a=0,b=tau){
    ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
  }
  function plate(x,y,w,h,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,13);ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle='#55676b';ctx.stroke();
  }
  function speedometer(kmh){
    ctx.save();ctx.translate(167,162);
    const scale=kmh>200?Math.ceil(kmh/200)*200:200;
    const point=n=>(.75+n*1.5)*Math.PI;
    arc(0,0,147,'#677a7b',7);arc(0,0,136,'#172f38',8);
    arc(0,0,127,aqua,5,point(0),point(.82));arc(0,0,127,'#ee6849',6,point(.82),point(1));
    for(let i=0;i<=40;i++){
      const a=point(i/40),x=Math.cos(a),y=Math.sin(a),r=i%5?114:104;
      path(x*124,y*124,x*r,y*r,ivory,i%5?2:5);
      if(i>0&&i<40&&!(i%10))text(String(Math.round(scale*i/40)),x*84,y*84,23);
    }
    const a=point(kmh/scale);
    path(0,0,Math.cos(a)*109,Math.sin(a)*109,'#ff7044',8);
    arc(0,0,9,amber,15);
    ctx.fillStyle='#06151e';ctx.fillRect(-57,29,114,58);
    text(String(Math.round(kmh)),0,58,55);text('km/h',0,104,23,aqua);
    ctx.restore();
  }
  function radar(time,position,yaw,frame,home,phase){
    const {dots,range}=echoes(position,yaw,frame,home,phase);
    ctx.save();ctx.translate(1115,160);
    const shade=ctx.createRadialGradient(0,0,4,0,0,145);
    shade.addColorStop(0,'#115042');shade.addColorStop(1,'#031b1d');
    ctx.fillStyle=shade;ctx.beginPath();ctx.arc(0,0,145,0,tau);ctx.fill();
    for(let i=1;i<=4;i++)arc(0,0,36*i,i===4?'#87bea6':'#327663',i===4?4:2);
    for(let i=0;i<12;i++){
      const a=i*tau/12;path(0,0,144*Math.sin(a),144*Math.cos(a),'#387965',1.5);
    }
    const sweep=time*1.64;
    for(let i=0;i<32;i++){
      const a=sweep-i*.024;
      path(0,0,141*Math.cos(a),141*Math.sin(a),'rgba(75,255,160,'+(.27-i*.008)+')',4);
    }
    path(0,-16,0,-143,'#b6ffde',2);
    for(const d of dots){
      const x=d.right*140/range,y=-d.ahead*140/range;
      if(Math.hypot(x,y)>142)continue;
      ctx.fillStyle=d.goal?amber:d.kind==='buoy'?green:ivory;
      ctx.fillRect(x-4,y-4,8,8);
      if(d.goal)arc(x,y,11,amber,4);
    }
    ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(-9,10);ctx.lineTo(9,10);ctx.fill();
    ctx.restore();
    return range;
  }
  function draw(time,position,yaw,kmh,frame,home,slow,phase){
    ctx.fillStyle='#0c1b21';ctx.fillRect(0,0,1280,320);
    plate(5,5,324,310,'#06151e');plate(950,5,325,310,'#06151e');
    speedometer(kmh);
    const range=radar(time,position,yaw,frame,home,phase);
    plate(346,9,588,120,'#031a23');
    text('船首方位',442,40,24,aqua);
    const heading=headingDegrees(yaw);
    text(String(heading).padStart(3,'0')+'°',444,91,50);
    ctx.save();ctx.beginPath();ctx.rect(545,15,374,108);ctx.clip();
    for(let i=heading-37;i<=heading+37;i++){
      if(i%5)continue;
      const x=732+(i-heading)*5.5,n=(i+360)%360;
      path(x,70,x,i%15?83:98,aqua,3);
      if(!(i%15)&&Math.abs(i-heading)<29)text(['北','北東','東','南東','南','南西','西','北西'][n/45]||String(n),x,42,24);
    }
    path(732,69,732,118,amber,6);ctx.restore();
    plate(346,143,286,163,'#082128');plate(648,143,286,163,'#082128');
    text('自動操舵',420,170,24,green);
    text(kmh<.5?'停船':slow?'徐行':'巡航',410,222,30,amber);
    text('レーダー',858,170,24,green);
    text(range>=1000?(range/1000)+' km':range+' m',866,222,27);
    const sheen=ctx.createLinearGradient(220,0,268,320);
    sheen.addColorStop(0,'#b9e8fd2f');sheen.addColorStop(.54,'#b2e1f40a');sheen.addColorStop(.55,'#86abcd00');
    ctx.fillStyle=sheen;ctx.fillRect(0,0,1280,320);
    texture.needsUpdate=true;
  }
  return {draw,texture};
}

export function createHelm(boat,kit){
  const {box,mesh,cylinder,strut,bake}=kit;
  const base=new T.Group();boat.add(base);base.rotation.y=Math.PI;base.position.set(0,2.55,4.18);
  const brass={color:'#c69343',metalness:.48,roughness:.32},dark='#132c34',rim='#334d55',black='#0c1922';
  const wood='#884121',trim='#c77a3f';
  const frameGroup=new T.Group();boat.add(frameGroup);
  for(const side of [-1,1]){
    box(frameGroup,side*1.05,3.12,5.077,.089,1.48,.095,wood);
    box(frameGroup,side*1.05,3.12,5.018,.022,1.43,.025,brass);
  }
  box(frameGroup,0,3.83,5.025,6.35,.2,.14,wood);
  box(frameGroup,0,3.749,4.943,6.35,.019,.036,brass);
  for(let i=0;i<9;i++)
    box(frameGroup,0,3.995,2.39+i*.29,6.34,.026,.286,i%2?'#834a31':'#7d442d');
  const liner={color:'#f3c983',emissive:'#ffcd81',emissiveIntensity:.62};
  for(const side of [-1,1]){
    box(frameGroup,side*.54,3.958,4.13,.44,.058,.172,dark);
    box(frameGroup,side*.54,3.922,4.13,.38,.022,.121,liner);
    box(frameGroup,side*.95,3.958,3.56,.051,.061,2.44,brass);
  }
  const strip=document.createElement('canvas');strip.width=768;strip.height=96;
  const line=strip.getContext('2d'),routeTexture=new T.CanvasTexture(strip);
  routeTexture.colorSpace=T.SRGBColorSpace;
  const routeMaterial=new T.MeshBasicMaterial({map:routeTexture,toneMapped:false});
  const routeSign=new T.Mesh(new T.PlaneGeometry(1.5,.188),routeMaterial);
  routeSign.position.set(0,3.857,4.914);routeSign.rotation.y=Math.PI;frameGroup.add(routeSign);
  box(frameGroup,0,3.857,4.945,1.55,.221,.052,dark);
  bake(frameGroup,true);
  const dash=new T.Group();base.add(dash);dash.rotation.x=-.31;
  box(base,0,-.73,-.19,2.82,.88,.64,dark);
  box(base,0,-.285,.074,2.94,.073,.45,wood);
  box(base,0,-.243,.289,2.92,.016,.025,brass);
  box(dash,0,0,-.088,2.84,.58,.16,rim);
  box(dash,0,.296,-.057,2.93,.066,.326,wood);
  box(dash,0,.283,.106,2.94,.027,.024,trim);
  box(dash,0,.255,.044,2.88,.018,.057,brass);
  // Burr walnut upholstery on the chart table and mitred brass instrument surrounds.
  for(const side of [-1,1]){
    box(dash,0,.234*side,.018,1.845,.009,.025,brass);
    box(dash,.922*side,0,.018,.009,.47,.025,brass);
    for(let i=0;i<7;i++)box(base,side*(.125+i*.185),-.244,.104,.18,.012,.33,i%2?'#7c432a':'#86482b');
  }
  const inst=instrumentation();
  const screenMaterial=new T.MeshBasicMaterial({map:inst.texture,toneMapped:false});
  const screen=new T.Mesh(new T.PlaneGeometry(1.84,.46),screenMaterial);dash.add(screen);
  screen.position.z=.006;
  const wheel=new T.Group();base.add(wheel);wheel.position.set(0,-.227,.352);wheel.rotation.x=-.43;
  const spin=new T.Group();spin.scale.setScalar(.91);wheel.add(spin);
  function ring(group,x,y,z,r,thick,color){
    const hoop=mesh(group,new T.TorusGeometry(r,thick,10,64),color);hoop.position.set(x,y,z);return hoop;
  }
  ring(spin,0,0,0,.278,.024,wood);ring(spin,0,0,.019,.278,.006,trim);
  ring(spin,0,0,0,.245,.009,brass);
  for(let i=0;i<8;i++){
    const a=i*tau/8,x=Math.sin(a),y=Math.cos(a);
    strut(spin,[0,0,0],[x*.292,y*.292,0],.024,brass);
    const grip=cylinder(spin,x*.315,y*.315,0,.017,.098,i===0?brass:wood,.022);
    grip.rotation.z=-a;
    cylinder(spin,x*.37,y*.37,0,.022,.018,brass).rotation.z=-a;
  }
  for(const [z,r,h,color] of [[-.11,.053,.245,black],[.01,.082,.058,brass],[.043,.063,.014,dark],[.055,.024,.018,brass]]){
    cylinder(spin,0,0,z,r,h,color).rotation.x=Math.PI/2;
  }
  ring(spin,0,0,.055,.055,.004,brass);
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    box(spin,.167*Math.sin(a),.167*Math.cos(a),.004,.027,.139,.024,wood).rotation.z=-a;
    box(spin,.275*Math.sin(a),.275*Math.cos(a),.017,.024,.046,.021,brass).rotation.z=-a;
  }
  const amberLED={color:'#ffc674',emissive:'#df8923'},greenLED={color:'#61ebc6',emissive:'#199d78'};
  for(const side of [-1,1]){
    box(dash,side*1.16,0,.007,.392,.462,.044,dark);
    for(const row of [-1,0,1])for(const col of [-1,0,1]){
      const x=side*1.16+col*.109,y=row*.135;
      box(dash,x,y,.046,.078,.092,.04,black);
      box(dash,x,y+.009,.071,.059,.066,.025,rim).rotation.x=.24;
      box(dash,x,y+.024,.087,.036,.009,.008,row===1?amberLED:greenLED);
    }
    for(const x of [.945,1.38])for(const y of [-.2,.2])
      cylinder(dash,x*side,y,.018,.011,.023,brass).rotation.x=Math.PI/2;
  }
  // Two engine controls share the selected travel speed.
  const levers=new T.Group();base.add(levers);levers.position.set(1.01,-.274,.28);
  box(base,1.01,-.31,.29,.312,.127,.36,black);
  for(const x of [-.068,.068]){
    cylinder(levers,x,.139,0,.015,.29,brass);
    cylinder(levers,x,.29,0,.039,.118,x<0?black:'#ad3e22').rotation.z=Math.PI/2;
    box(base,1.01+x,-.24,.29,.038,.012,.29,rim);
  }
  for(const side of [-1,1]){
    box(base,side*.584,-.638,.145,.733,.594,.026,wood);
    for(let i=0;i<5;i++)box(base,side*(.314+i*.135),-.638,.166,.125,.528,.02,'#683924');
    cylinder(base,side*.39,-.493,.198,.032,.052,brass).rotation.x=Math.PI/2;
  }
  bake(dash,true);bake(spin,true);bake(base,true);
  let last=-1,turn=0;
  function update(time,position,yaw,kmh,frame,home,slow,phase,steer,dt,aspect,night,route){
    const narrow=aspect<1;
    base.scale.setScalar(narrow?.79:1);
    routeSign.visible=narrow;routeMaterial.color.setScalar(night?.63:1);
    if(narrow&&strip.title!==route){
      strip.title=route;
      line.fillStyle='#061820';line.fillRect(0,0,768,96);
      line.fillStyle='#ffce79';line.font='bold 52px sans-serif';line.textAlign='center';
      line.fillText(route,384,67,735);routeTexture.needsUpdate=true;
    }
    screenMaterial.color.setScalar(night?.58:1);
    turn+=(steer-turn)*(1-Math.exp(-dt*5));
    spin.rotation.z=turn;
    levers.rotation.x+=(-Math.min(1,kmh/24)*(slow?.32:.82)-levers.rotation.x)*(1-Math.exp(-dt*4));
    if(time-last>=.099||last<0){
      inst.draw(time,position,yaw,kmh,frame,home,slow,phase);last=time;
    }
  }
  return {base,frameGroup,update,dispose(){
    frameGroup.removeFromParent();routeSign.geometry.dispose();routeMaterial.dispose();routeTexture.dispose();
    base.removeFromParent();inst.texture.dispose();screen.geometry.dispose();screenMaterial.dispose();
  }};
}
