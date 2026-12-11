import * as T from 'three';
import {lakePoint,liftBerth,townBerth} from './lake-cruise-route.mjs?v=lake-lift-4';

const concrete='#83938b',steel='#355961',deepSteel='#264954',stone='#b1aa92',wood='#946e53';
const ivory='#efe0bd',gold='#e7ae56',glass='#6c99a0';
const lamp={color:'#f7dd9e',emissive:'#a66126',emissiveIntensity:.47};
const signal={color:'#edb45b',emissive:'#d57732',emissiveIntensity:.52};
const openSignal={color:'#a5d4a7',emissive:'#6bba82',emissiveIntensity:.47};
const palette=[['#ddd2af','#8d4839'],['#b5c5b8','#42666a'],['#e5ba9e','#635549'],
  ['#d8c3a4','#566b64'],['#d3ddd4','#914c42'],['#d6b79f','#77594d']];

function frame(parent,[x,y,z],direction=Math.PI*.75){
  const root=new T.Group();root.position.set(x,y,z);root.rotation.y=direction;parent.add(root);return root;
}
function streetLamp(root,kit,x,z,y=0){
  const {box,cylinder}=kit;
  cylinder(root,x,y+1.9,z,.092,3.8,steel);
  box(root,x,y+3.745,z,.25,.13,.58,steel);
  box(root,x,y+3.57,z-.18,.27,.2,.30,lamp);
}
function rails(root,kit,x0,x1,z,y,steps=Math.ceil((x1-x0)/3)){
  const {box}=kit;
  for(let i=0;i<=steps;i++)box(root,x0+(x1-x0)*i/steps,y+.55,z,.085,1.1,.085,steel);
  for(const h of [.43,1.02])box(root,(x0+x1)/2,y+h,z,x1-x0,.072,.072,steel);
}
function gable(root,kit,x,z,height,width,depth,color){
  const {box}=kit;
  const angle=.31,slope=(width/2+.53)/Math.cos(angle);
  for(const side of [-1,1]){
    const pitch=box(root,x+side*(width/2+.53)/2,height+Math.sin(angle)*slope/2,z,slope,.28,depth+.84,color);
    pitch.rotation.z=-side*angle;
    box(root,x+side*(width/2+.48),height-.10,z,.14,.17,depth+.87,'#706b57');
  }
}
function house(root,kit,x,z,i,side){
  const {box,cylinder}=kit,[plaster,roof]=palette[i%palette.length];
  const w=9.8+(i%3)*1.33,d=9+(i%2)*2.15,h=6.25+i%3*1.9;
  const group=frame(root,[x,.45,z],side===1?-Math.PI/2:Math.PI/2);
  box(group,0,h/2,0,w,h,d,plaster);box(group,0,.24,0,w+.13,.48,d+.13,stone);
  gable(group,kit,0,0,h,w,d,roof);
  box(group,2.3,h+.65,-1.6,.72,2.5,.79,'#aa7c65');
  box(group,2.3,h+2,-1.6,.84,.18,.88,stone);
  box(group,-.9,1.14,d/2+.025,1.27,2.25,.10,wood);
  box(group,-.9,2.33,d/2+.18,1.46,.14,.39,ivory);
  for(let y=3.55;y<h-1;y+=2.35)for(const x of [-2.8,0,2.8]){
    box(group,x,y,d/2+.035,1.3,1.46,.10,ivory);
    box(group,x,y,d/2+.10,1.03,1.18,.06,((i+y+x)>7?'#466573':glass));
    box(group,x,y,d/2+.15,.065,1.20,.05,ivory);
    box(group,x,y-.74,d/2+.16,1.38,.12,.23,stone);
  }
  if(i<4){
    box(group,1.82,1.32,d/2+.07,2.46,1.52,.10,glass);
    box(group,1.82,.54,d/2+.19,2.65,.16,.39,wood);
    for(let j=0;j<8;j++){
      box(group,(j-3.5)*.57,2.64,d/2+.59,.56,.10,1.25,j%2?ivory:roof).rotation.x=.19;
    }
    box(group,0,2.06,d/2+.046,.13,.27,.12,lamp);
  }
  if(i%2===0){
    cylinder(group,1.4,.20,d/2+.56,.29,.40,'#ad6f54',.34);
    cylinder(group,1.4,.66,d/2+.56,.43,.53,'#628352',.27);
  }
  kit.bake(group);
}
function planting(root,kit,x,z,index){
  const {box,cylinder}=kit;
  box(root,x,.61,z,2.65,.28,2.75,stone);
  box(root,x,.78,z,2.35,.07,2.49,'#718c67');
  cylinder(root,x,2.1,z,.17,2.8,'#755948');
  for(const [dx,dz,h,r] of [[0,0,4.1,1.69],[-.75,.32,3.54,1.33],[.76,-.30,3.69,1.35]]){
    cylinder(root,x+dx,h,z+dz,r,1.9,index%2?'#698354':'#527750',r*.48);
  }
}
function townHarbour(town,kit){
  const {box,sign,cylinder,bake}=kit;
  box(town,0,-2.95,32,149,6,79,'#838274');
  box(town,0,.19,32,149,.42,79,'#d1c5a9');
  box(town,0,.43,38,13.8,.14,64,'#9c9e8d');
  for(let z=-6;z<=71;z+=3.9){
    box(town,0,.403,z,148,.045,.046,'#a9a58e');
    for(const side of [-1,1]){
      box(town,side*7,.54,z,.23,.10,3.85,ivory);
      box(town,side*11,.43,z,.06,.10,3.85,'#a39d88');
    }
  }
  for(let i=0;i<12;i++)box(town,(i-5.5)*12,.403,32,.043,.04,77,'#a9a58e');
  box(town,0,.48,2,14,.18,7,'#b7ad94');
  box(town,0,-.72,-21.2,6.5,.55,28,wood);
  for(let z=-35;z<=-8;z+=1.38)box(town,0,-.43,z,6.45,.035,.094,'#795d49');
  for(const x of [-2.8,2.8])for(const z of [-33,-27,-21,-15,-9]){
    cylinder(town,x,-2.5,z,.17,5.15,wood);cylinder(town,x,.09,z,.16,.38,steel);
    box(town,x,-.38,z,.25,.11,.27,gold);
  }
  for(let i=0;i<4;i++)box(town,0,-.32+i*.22,-8.8+i*.54,6.5,.34,.72,stone);
  for(const [x0,x1] of [[-73,-4],[4,73]])rails(town,kit,x0,x1,-7,.41);
  for(const x of [-25,-12,12,25])streetLamp(town,kit,x,-5,.42);
  for(const side of [-1,1]){
    for(const [i,z] of [13,30,48,63].entries())house(town,kit,side*(17+i%2),z,i+(side>0?2:0),side);
    for(const [i,z] of [20,43,63].entries())house(town,kit,side*(37+i*2),z,i+4,side);
    for(const [i,z] of [4,23,40,58].entries())planting(town,kit,side*9.25,z,i);
    for(const z of [9,31,51])streetLamp(town,kit,side*7.7,z,.45);
    for(const x of [30,48,64]){
      box(town,side*x,.90,-4.6,2.75,.18,.57,wood);
      for(const dx of [-.9,.9])box(town,side*x+dx,.66,-4.6,.11,.48,.49,steel);
    }
  }
  const shelter=frame(town,[-8,.42,-2.5],0);
  box(shelter,0,3.2,0,6.4,.25,4.0,steel);
  for(const x of [-2.9,2.9])for(const z of [-1.65,1.65])box(shelter,x,1.6,z,.14,3.2,.14,steel);
  box(shelter,0,1.54,1.67,5.8,3.0,.12,'#bfd3ca');
  box(shelter,0,.67,1.1,4.6,.18,.63,wood);
  for(const x of [-3.37,3.37]){
    box(town,x,2.11,-5.96,.155,3.4,.22,steel);
    box(town,x,.52,-5.96,.52,.24,.5,stone);
  }
  sign(town,'湖の町 船着き場',0,3.62,-6.12,7.6,2.06,Math.PI);
  for(let row=0;row<4;row++){
    box(town,0,-.60-row*.73,-7.52,148,.032,.035,'#655e50');
    for(let x=-73+(row%2)*1.6;x<73;x+=3.2)box(town,x,-.98-row*.73,-7.53,.038,.73,.042,'#655e50');
  }
  sign(town,'遊覧船 のりば',-8,3.25,-4.55,4.1,1.05,Math.PI);
  bake(town);
}
export function createShore(kit){
  const {cylinder,bake}=kit,root=new T.Group();
  const town=frame(root,lakePoint(townBerth[0],64,202.5),-Math.PI*.75);
  townHarbour(town,kit);
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const buoy=lakePoint(839+i*27,16+side*23,200.59);
    const color=side===1?'#d87950':'#eee7d5';
    cylinder(root,...buoy,.65,1.12,color,.48);
    cylinder(root,buoy[0],201.24,buoy[2],.18,.25,signal);
  }
  const lift=frame(root,lakePoint(...liftBerth));
  const gate=makeLiftTop(lift,kit);
  bake(root);
  return {root,setGate:gate};
}

function waterGate(root,kit,z){
  const {box,bake}=kit;
  const door=new T.Group(),lights=new T.Group();root.add(door,lights);door.position.z=z;lights.position.z=z;
  box(door,0,0,0,22.6,10.7,1.12,deepSteel);
  for(let x=-10;x<=10;x+=2)box(door,x,0,0,.16,10.66,1.32,steel);
  for(const y of [-4,0,4]){
    box(door,0,y,-.61,22.3,.23,.16,concrete);box(door,0,y,.61,22.3,.23,.16,concrete);
  }
  box(door,0,-4.83,0,22.7,.29,1.34,gold);
  const shutLights=[],goLights=[];
  for(const x of [-12,12]){
    box(lights,x,4,0,.8,1.2,.7,deepSteel);
    shutLights.push(box(lights,x,4.1,0,.45,.40,.78,signal));
    goLights.push(box(lights,x,4.1,0,.45,.40,.78,openSignal));
  }
  bake(door);
  return opened=>{
    door.position.y=5+11*opened;
    shutLights.forEach(light=>{light.visible=opened<.96;});goLights.forEach(light=>{light.visible=opened>=.96;});
  };
}
function liftTopStructure(root,kit,base){
  const {box,strut,sign,bake}=kit;
  const top=frame(root,[0,base,0],0);
  for(const x of [-13.5,13.5]){
    box(top,x,.5,0,3,6.8,38,concrete);
    box(top,x,3.95,0,4,.34,40,stone);
    for(const z of [-16,16])box(top,x,15,z,1.3,30,1.6,steel);
    for(const z of [-14,0,14])box(top,x*.84,28.15,z,5.1,1.05,.89,steel);
    strut(top,[x,7,-16],[x,27.7,16],.73,steel);
    strut(top,[x,7,16],[x,27.7,-16],.73,steel);
  }
  box(top,0,30.5,0,29.6,.74,36.5,'#aebbb3');
  box(top,0,33,3,12.3,5.2,10,deepSteel);
  box(top,0,35.8,3,13.8,.49,11.2,steel);
  for(const x of [-4.5,-1.5,1.5,4.5])box(top,x,33.5,8.08,2.5,1.6,.10,glass);
  box(top,0,9.5,-18,27.6,1.13,2.12,steel);
  sign(top,'水上エレベーター',0,9.5,-19.15,13,3.08,Math.PI);
  for(const x of [-11,11])box(top,x,9,-18.2,.26,.28,.83,lamp);
  bake(top);
}
function makeLiftTop(root,kit){
  liftTopStructure(root,kit,0);
  waterGate(root,kit,16.8)(0);
  return waterGate(root,kit,-17);
}

function coastLand(root,kit){
  const {mesh}=kit,vertices=[],colors=[],indices=[];
  const n=43,columns=62;
  const tone=new T.Color(),rock=new T.Color('#506c63'),grass=new T.Color('#617e62');
  const sand=new T.Color('#b6a787'),slate=new T.Color('#34565a');
  for(let j=0;j<n;j++)for(let i=0;i<columns;i++){
    const x=(i-(columns-1)/2)*52,z=j*31-936;
    const wav=Math.sin(x*.013)+Math.sin(x*.024+1)*.36;
    const shore=30+wav*52+Math.abs(x)*.027;
    const rise=Math.max(0,shore-z),far=Math.abs(x);
    const channel=far<55&&z>-83;
    const peak=187+(Math.sin(x*.008+2)+Math.cos(x*.016))*43;
    const h=channel?-9:Math.min(1,rise/(112+far*.10))*peak+Math.max(0,Math.min(1,rise/150))*(Math.sin(x*.035+z*.049)*12+Math.cos(z*.042-x*.013)*9)-12;
    vertices.push(x,h,z);
    const fraction=Math.max(0,Math.min(1,h/126));
    tone.copy(h<10?sand:rock).lerp(h<79?slate:grass,fraction*.83).multiplyScalar(.87+.13*Math.sin(x*.029+z*.018)**2);
    colors.push(tone.r,tone.g,tone.b);
    if(i&&j){const k=j*columns+i;indices.push(k-columns-1,k-1,k,k-columns-1,k,k-columns);}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
  const land=mesh(root,g,{vertexColors:true,roughness:.93,side:T.FrontSide});
  land.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 cruiseRock;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n cruiseRock=position;');
    shader.fragmentShader='varying vec3 cruiseRock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float fold=cruiseRock.y+sin(cruiseRock.x*.041+cruiseRock.z*.013)*5.0;
      float bedding=sin(fold*.32+sin(cruiseRock.z*.047)*.7)*.064;
      float fissure=abs(sin(cruiseRock.x*.33+sin(cruiseRock.z*.21)*2.1+fold*.07));
      float stony=sin(cruiseRock.x*1.16+cruiseRock.z*.8)*sin(cruiseRock.y*1.67-cruiseRock.x*.62);
      float grain=(fissure-.5)*.11+stony*.042;
      diffuseColor.rgb*=1.0+bedding+grain;`);
  };
}
export function makeLowerShore(root,kit){
  const {box,strut,bake,sign}=kit;
  coastLand(root,kit);
  const fixed=new T.Group();root.add(fixed);
  liftTopStructure(fixed,kit,200);
  for(const side of [-1,1]){
    const x=side*14.5;
    box(fixed,x,2,65,3,6,114,concrete);
    box(fixed,x,5.18,65,3.6,.35,114,stone);
    for(const z of [-13,13])box(fixed,x,103,z,1.5,206,1.8,deepSteel);
    box(fixed,side*11.8,101,0,.33,202,.35,'#becec5');
    for(let h=8;h<200;h+=15){
      box(fixed,x,h,0,.92,.96,28,steel);
      strut(fixed,[x,h,-13],[x,h+15,13],.46,steel);
      if(h%30===8){
        box(fixed,x+side*.37,h+.65,-2,1.28,.22,26,'#7c9189');
        box(fixed,x-side*.92,h+3.18,12,.47,.26,.47,lamp);
      }
    }
    for(const z of [20,44,70,100,120])streetLamp(fixed,kit,x,z,5.20);
  }
  // The upper canal rests on a concrete aqueduct behind the moving tank.
  box(fixed,0,197,-65,31,5,96,concrete);
  box(fixed,0,199.96,-65,23,.12,96,'#4897a7');
  for(const side of [-1,1]){
    box(fixed,side*13.6,200,-65,4,5,96,stone);
    for(const z of [-35,-68,-101])box(fixed,side*10,97,z,6,195,8,concrete);
  }
  box(fixed,0,13.9,17.5,31,2.3,3,steel);
  box(fixed,0,8.4,-21.6,31.9,16.8,2.6,'#68807a');
  for(let h=20;h<200;h+=20){
    sign(fixed,h+' m',-15,h,14.1,6.5,2.5);
    box(fixed,-15,h,13.95,6.7,2.7,.22,steel);
  }
  sign(fixed,'海側水門',0,14.02,19.3,11.1,3);
  const gate=waterGate(root,kit,16.8);
  const platform=new T.Group();root.add(platform);
  box(platform,0,-1.47,0,22,1.42,33,'#405f68');
  const surface=box(platform,0,-.07,0,20.8,.095,31.6,{color:'#298997',roughness:.28});
  const clock={value:0};
  surface.material.onBeforeCompile=shader=>{
    shader.uniforms.tankTime=clock;
    shader.vertexShader='varying vec2 tankUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n tankUV=position.xz*vec2(20.8,31.6);');
    shader.fragmentShader='varying vec2 tankUV; uniform float tankTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 q=tankUV;
      q+=.26*sin(q.yx*2.6+tankTime)+.13*cos(q*3.8-q.yx*2.4-tankTime);
      q.y+=.31*sin(q.x*2.3+q.y*1.3+tankTime*.7);
      float ripple=sin(q.x*3.7+q.y*2.2+tankTime*1.5+sin(q.y*1.7-tankTime));
      float wave=sin(q.y*4.5-q.x*1.8-tankTime*2.2+ripple);
      float hull=length((q-vec2(0.,.2))/vec2(4.,11.5));
      float shade=smoothstep(.7,1.36,hull);
      float wall=min(10.4-abs(tankUV.x),15.8-abs(tankUV.y));
      diffuseColor.rgb*=mix(.35,1.,shade)*(.87+.13*wave+.1*ripple);
      diffuseColor.rgb+=vec3(.12,.23,.21)*(smoothstep(1.58,2.,wave+ripple)+.45*exp(-wall*3.));`);
  };
  for(const x of [-10.8,10.8]){
    box(platform,x,.8,0,1.1,2.7,33,deepSteel);
    box(platform,x,2.18,0,1.35,.21,33,gold);
    for(const z of [-12,-6,0,6,12])box(platform,x,1.6,z,.30,.27,.33,lamp);
  }
  for(const z of [-14.9,14.9])box(platform,0,-.14,z,20.8,.20,.23,steel);
  const strip={color:'#fff1bb',emissive:'#ffcb72',emissiveIntensity:.94};
  const weights=new T.Group(),ropes=new T.Group(),returns=new T.Group();
  root.add(weights,ropes,returns);
  const {cylinder}=kit;
  for(const s of [-1,1]){
    for(const z of [-10,10]){
      box(fixed,s*17,108,z,.44,216,.44,steel);
      box(fixed,s*14,216,z,7.2,1,1.2,steel);
      cylinder(fixed,s*14,217,z,3.25,.9,gold).rotation.x=Math.PI/2;
      cylinder(fixed,s*14,217,z,1,1.15,steel).rotation.x=Math.PI/2;
      box(ropes,s*10.8,.5,z,.21,1,.21,deepSteel);
      box(returns,s*17.2,.5,z,.21,1,.21,deepSteel);
      box(weights,s*17.2,0,z,2.9,8,3.3,steel);
      for(let k=-3;k<=3;k++)box(weights,s*17.2,k,z,3.1,.77,3.5,k%3?concrete:gold);
      box(platform,s*10.8,2.6,z,1.5,1.4,1.7,gold);
    }
    for(let z=-15;z<=15;z+=3){
      box(platform,s*10.2,2.13,z,.14,.21,1.45,strip);
      box(platform,s*10.8,2.77,z,.1,1.1,.1,ivory);
      box(platform,s*11.38,.1,z,.13,3.6,.25,steel);
    }
    box(platform,s*10.8,3.3,0,.12,.12,31,ivory);
    {
      const z=16*s;
      box(platform,0,-1.1,z,22,1.9,.8,deepSteel);
      box(platform,0,-.05,z,22,.25,.84,gold);
      for(let i=-9;i<=9;i+=2)box(platform,i,-1,z*1.028,.88,.5,.1,gold).rotation.z=.45;
    }
    // Fender piles and painted channel lights.
    for(let z=24;z<120;z+=8){
      box(fixed,s*12.94,2.22,z,.5,5,1.2,deepSteel);
      box(fixed,s*12.94,4,z,.54,.41,1.25,gold);
      box(fixed,s*12.65,4,z,.08,.16,.7,strip);
      box(fixed,s*14.5,5.9,z,.12,1.2,.12,steel);
      cylinder(fixed,s*13.7,5.63,z,.28,.55,deepSteel);
    }
    box(fixed,s*14.5,6.48,68,.12,.12,89,steel);
    box(fixed,s*12.93,1,65,.12,.3,113,stone);
    const paint=s===1?'#c54d36':'#16887d';
    cylinder(fixed,s*14.5,4,121,3.8,9,concrete);
    for(let i=0;i<4;i++)cylinder(fixed,s*14.5,10+i*3,121,2.5-i*.26,3,i%2?ivory:paint,2.24-i*.26);
    cylinder(fixed,s*14.5,20.7,121,2.4,.55,steel);
    cylinder(fixed,s*14.5,22,121,1.35,2.2,strip);
    cylinder(fixed,s*14.5,23.7,121,2,1.4,paint,.2);
    for(let i=0;i<4;i++){
      const x=s*(22+i*8),z=156+i*38;
      cylinder(fixed,x,.25,z,1.3,1.4,paint,.79);
      cylinder(fixed,x,1.55,z,.28,1.3,ivory);
      cylinder(fixed,x,2.4,z,.42,.44,lamp);
    }
  }
  for(const g of [weights,ropes,returns,platform,fixed])bake(g);
  return {setHeight(y,seconds){
    clock.value=seconds;
    platform.position.y=y;weights.position.y=206-y;
    ropes.position.y=y+3;ropes.scale.y=217-ropes.position.y;
    returns.position.y=weights.position.y+4;returns.scale.y=217-returns.position.y;
  },setGate:gate};
}
