// A driver's eye insert for models with opaque glass. All dimensions relative to the eye, +z forward.
import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
const trim={nbox:'#64d6ca',scania:'#ef916b',unic:'#eda347',sedan:'#7cd1ef',taxi:'#ffc757',police:'#68c8ef',van:'#e47463',work:'#75ccd2',aerial:'#f2c435',marking:'#43e1cb','mountain-tour-bus':'#f7d755','kindergarten-minibus':'#ff9661','sports-car':'#ff7057','fire-engine':'#ff8057','city-bus':'#ffcb65',ambulance:'#ff8176','camper-van':'#ffc38b',srv:'#bcdb8c'};
// Existing interiors have their own wheel and binnacle. Fit the display to each model's instrument face.
const panels={
 'family-wagon':[.595,.178,.302],ambulance:[.646,.176,.306],'sports-car':[.447,.207,.247],
 srv:[.514,.197,.29],'kei-truck':[.55,.271,.272],'city-bus':[.53,.198,.337],
 'fire-engine':[.745,.364,.347],'refuse-truck':[.68,.341,.317],'camper-van':[.466,.213,.285],'food-truck':[.545,.232,.314]
};
function dashboard(id){
 const parts=[],accent=trim[id],coach=id.endsWith('bus'),compact=['sedan','taxi','police','nbox'].includes(id);
 const rubber=coach?'#242c35':'#17222e',slate=coach?'#59666d':compact?'#32444e':'#364455',alloy='#9caeb8',black='#091421';
 const add=(geo,col,x,y,z,a=0,b=0)=>{
  const rgb=new T.Color(col),arr=new Float32Array(geo.attributes.position.count*3);
  for(let i=0;i<arr.length;i+=3)rgb.toArray(arr,i);
  geo.setAttribute('color',new T.BufferAttribute(arr,3));geo.rotateX(a).rotateZ(b).translate(x,y,z);parts.push(geo);
 };
 const box=(x,y,z,w,h,d,col,a,b)=>add(new T.BoxGeometry(w,h,d),col,x,y,z,a,b);
 const width=coach?2.34:compact?1.52:1.85,centre=coach?.55:compact?.34:.42;
 // The dashboard curves down to a fascia with a bright reveal, adjustable vents and a bank of switches.
 box(centre,-.555,.744,width,.37,.407,rubber);
 box(centre,-.389,.765,width,.067,.41,slate);
 box(centre,-.404,.547,width,.05,.046,slate,.55);
 box(centre,-.459,.54,width,.014,.012,accent);
 for(const x of[-.296,.305,centre+width*.39]){
  box(x,-.425,.527,.147,.086,.022,black);
  for(let j=0;j<4;j++)box(x,-.448+j*.017,.514,.134,.006,.015,alloy);
 }
 for(let k=0;k<5;k++)box(.25+k*.033,-.51,.522,.023,.038,.036,k===2?'#e95646':slate);
 for(const sign of [-1,1]){
  const x=centre+sign*width/2;
  box(x,-.625,0,.078,.6,1.92,slate);
  box(x,-.329,0,.079,.037,1.9,rubber);
  box(x,-.5,.035,.09,.02,1.6,accent);
  box(x-sign*.05,-.456,.07,.057,.026,.19,alloy);
  box(x,.09,compact?.57:.8,.084,compact?1.05:1,.106,slate,compact?-.59:-.23);
  box(x,.476,0,.13,.135,1.66,rubber);
  box(x+sign*.08,-.182,.38,.18,.026,.028,rubber);
  box(x,-.26,.38,.048,.165,.041,rubber);
  box(x+sign*.153,-.102,.38,.064,coach?.26:.157,.176,rubber);
  box(x+sign*.118,-.102,.38,.01,coach?.22:.13,.15,'#668998');
  box(x,.015,-.52,.11,.86,.124,rubber);
 }
 box(centre,.56,0,width,.12,1.53,coach?'#dfd7bd':'#b5b6b1');
 box(centre,.4,compact?.41:.68,width,.1,.16,slate);
 box(centre,.329,.457,.065,.135,.044,rubber);
 box(centre,.274,.452,.27,.083,.035,black);
 box(centre,.274,.433,.25,.068,.008,'#79919c');
 if(coach||!compact||id==='taxi'||id==='police'){
  // Auxiliary controls for the larger vehicles and service cars.
  const x=coach?.419:.36,w=coach?.31:.221;
  box(x,-.305,.694,w,.128,.159,rubber);
  box(x,-.296,.613,w-.03,.068,.01,black);
  for(let j=0;j<5;j++)box(x+w*(j-2)*.148,-.316,.604,.016,.025+j*.005,.014,id==='police'&&j%2?'#fa5934':accent);
  if(coach||id==='police')box(x+.075,-.19,.74,.012,.15,.012,black);
 }
 // Moulded instrument cowl, angled wheel, brushed spokes, column stalks.
 box(0,-.351,.721,.435,.27,.237,rubber);
 box(0,-.217,.717,.423,.028,.254,slate);
 for(const sign of [-1,1]){
  box(sign*.21,-.31,.714,.025,.14,.215,slate);
  box(sign*.14,-.423,.493,.16,.018,.023,rubber,0,sign*.15);
  box(sign*.215,-.411,.493,.064,.029,.03,slate);
 }
 const radius=coach?.214:compact?.178:.197,y=-.493,z=.441;
 add(new T.TorusGeometry(radius,.021,8,40),rubber,0,y,z,.39);
 add(new T.TorusGeometry(radius-.019,.004,5,40),alloy,0,y,z,.39);
 box(0,y,z,radius*2,.041,.033,alloy,.39);
 box(0,y-.089,z-.035,.037,.176,.023,slate,.39);
 box(0,y,z-.014,.135,.094,.048,rubber,.39);
 box(0,y,z-.04,.045,.012,.01,accent,.39);
 box(0,y,.552,.082,.079,.235,black);
 const g=mergeGeometries(parts);for(const part of parts)part.dispose();
 return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.12,emissive:'#101923'}));
}
function display(){
 const c=document.createElement('canvas');c.width=384;c.height=128;
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.generateMipmaps=false;
 const screen=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 screen.rotation.y=Math.PI;
 let last;
 function update(id,speed){
  if(last===id+':'+speed)return;
  last=id+':'+speed;
  const accent=trim[id]||'#65dfdd';
  ctx.clearRect(0,0,384,128);ctx.beginPath();ctx.roundRect(1,1,382,126,18);ctx.fillStyle='#081623';ctx.fill();ctx.strokeStyle='#526676';ctx.lineWidth=4;ctx.stroke();
  const coach=id.endsWith('bus'),service=['van','work','aerial','unic','scania','marking','refuse-truck','kei-truck','fire-engine'].includes(id);
  const ratio=Math.min(1,speed/(coach?80:service?100:120));
  const shade=ctx.createLinearGradient(0,4,0,122);
  shade.addColorStop(0,coach?'#344441':service?'#243640':'#1a2a3d');shade.addColorStop(.68,'#08131b');shade.addColorStop(1,'#122334');
  ctx.fillStyle=shade;ctx.fill();
  if(coach||service){
   // The two halves of the bar repeat the same speed from the centre out.
   for(const dir of [-1,1]){
    for(let j=0;j<9;j++){
     const x=192+dir*(78+j*10),h=coach?54:12+j*6;
     ctx.fillStyle=ratio*9>j?accent:'#425861';ctx.fillRect(x-3,88-h,7,h);
    }
    ctx.fillStyle=accent;ctx.fillRect(dir<0?28:267,96,89,3);
   }
  }else for(const x of [67,317]){
   const value=ratio;
   for(let i=0;i<=24;i++){
    const a=2.35+i*.197;ctx.beginPath();ctx.arc(x,69,45,a,a+.136);
    ctx.strokeStyle=i>20?'#ff8554':i<=24*value?accent:'#668094';ctx.lineWidth=i%4?4:9;ctx.stroke();
   }
   const a=2.35+Math.min(1,value)*4.72;ctx.strokeStyle='#ff9656';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,69);ctx.lineTo(x+36*Math.cos(a),69+36*Math.sin(a));ctx.stroke();
  }
  ctx.textAlign='center';ctx.font='bold 73px sans-serif';ctx.fillStyle='#f6ffff';ctx.fillText(speed,192,80);
  ctx.font='bold 25px sans-serif';ctx.fillStyle=accent;ctx.fillText('km/h',192,110);map.needsUpdate=true;
 }
 return {screen,update};
}
export function roadInterior(root){
 const group=new T.Group();group.visible=false;root.add(group);
 let meter,body,previousId;
 return {hide(){group.visible=false;},
  place(id,position,seat,speed){
   if(!meter){meter=display();group.add(meter.screen);}
   if(previousId!==id){
    if(body){group.remove(body);body.geometry.dispose();body.material.dispose();body=null;}
    if(!panels[id]){body=dashboard(id);group.add(body);}
    const [z,h,w]=panels[id]||[.586,.281,.39];
    meter.screen.position.set(0,-h,z);meter.screen.scale.set(w,w/3,1);previousId=id;
   }
   group.position.copy(position);group.quaternion.copy(seat.quaternion);group.visible=true;meter.update(id,speed);
  }};
}
// Vertex-alpha falloff is shared across the fleet. No shadow maps or images needed.
export function roadShade(){
 const geo=new T.PlaneGeometry(1,1,6,6),colors=[];
 for(let i=0;i<49;i++){
  const a=Math.abs(i%7-3)/3,b=Math.abs(Math.floor(i/7)-3)/3;
  colors.push(1,1,1,.68*(1-a**3)*(1-b**4));
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));geo.rotateX(-Math.PI/2);
 const mat=new T.MeshBasicMaterial({color:'#0e1723',transparent:true,vertexColors:true,depthWrite:false});
 return (group,b)=>{const m=new T.Mesh(geo,mat);m.scale.set((b.max.x-b.min.x)*1.32,1,(b.max.z-b.min.z)*1.18);m.position.set(0,.031,(b.min.z+b.max.z)*.5);group.add(m);return m;};
}
