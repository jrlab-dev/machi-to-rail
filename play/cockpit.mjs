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
// Layouts are selected by equipment first, then by service for the shared commuter body.
const layouts={
  mountain:['登山電車','#42685b','#ffdc8a','heritage'],
  tokyo:['地下環状線','#475865','#75e4fc','glass'],
  trip:['特急','#553f39','#efb966','panorama'],
  original:['通勤電車','#536561','#8ae7cc','hybrid'],
  steam:['蒸気機関車','#42342d','#efc376','boiler'],
  tram:['路面電車','#704b32','#f5cb84','heritage'],
  freight:['電気機関車','#48594e','#f6cd6e','industrial'],
  'limited-classic':['特急','#663e35','#ffcc79','heritage'],
  'limited-panorama':['展望特急','#624439','#ffd28a','panorama'],
  'limited-stream':['流線形特急','#344857','#99dced','hybrid'],
  'limited-aero':['未来特急','#215367','#7ddcf8','glass'],
  maglev:['リニア','#192b44','#8adfff','linear'],
  monorail:['モノレール','#426961','#88efd6','glass'],
  'suspended-monorail':['けんすい線','#455a6b','#a6dcff','industrial'],
  'express-short':['高速電車','#384961','#a2e0ff','linear'],
  'express-long':['高速電車','#28444c','#8aebde','linear'],
  'express-retro':['高速電車','#456257','#e5f1ac','panorama']
};
export function cabLayout(type,service){
  const key=type==='original'&&['mountain','tokyo','trip'].includes(service)?service:type;
  const [name,body,accent,layout]=Object.hasOwn(layouts,key)?layouts[key]:layouts.original;
  return {...(profiles[type]||profiles.original),key,name,body,accent,layout};
}

function meter(c,x,y,r,value,limit,unit,light,accent,night){
  const {shade,circle,line,text}=tools(c);
  c.save();c.translate(x,y);c.scale(r/120,r/120);
  const fg=light?'#202928':night?'#a2e2c4':'#f0f4e9';
  circle(0,4,120,'#0009');circle(0,0,120,'#101416');
  circle(0,0,115,shade(0,-115,0,230,light?'#fff2ce':'#d5dfdd','#353938',light?'#ca9e62':'#889492'));
  circle(0,0,108,'#0d1519');
  circle(0,0,100,light?(night?'#c19e65':'#f4ecd7'):'#132328');
  const angle=t=>Math.PI*(.74+1.52*t);
  const divisions=limit===140?35:limit===100||limit===500?25:40;
  for(let i=0;i<=divisions;i++){
    const t=angle(i/divisions),u=Math.cos(t),v=Math.sin(t),big=i%5===0,d=big?74:86;
    line(u*d,v*d,u*96,v*96,big?4:2,i>divisions*.93?'#ed673c':fg);
    if(big)text(Math.round(limit*i/divisions),u*60,v*60+7,limit>200?17:20,fg);
  }
  text(unit,0,60,19,fg);
  const a=angle(Math.min(1,value/limit)),u=Math.cos(a),v=Math.sin(a);
  line(-u*20,-v*20+3,u*89,v*89+3,9,'#0005');
  line(-u*20,-v*20,u*89,v*89,6,light?'#bb3723':'#ff894c');
  circle(0,0,13,'#111919');circle(0,0,7,accent);
  circle(0,0,99,shade(-80,-88,140,168,'#ffffff45','#ffffff05','#0001'));
  c.restore();
}
function drawInstruments(c,p,speed,night,notch,closed,bc){
  const {shade,rect,line,text}=tools(c),{name,limit,layout,accent}=p;
  const white=night?'#d1f3da':'#fffff5',mode=notch==null?'自動':notch===0?'切':notch>0?'P'+notch:'B'+(-notch);
  const ink=notch<0?'#ffaf69':accent,glass=layout==='glass',linear=layout==='linear';
  rect(0,0,960,260,shade(0,0,0,260,'#05090e',glass||linear?'#102436':'#202b2b','#091115'));
  function digits(x,y,size){
    text(speed,x+44,y,size,white,'right',size*1.84);
    text('km/h',x+57,y-3,36,accent,'left');
  }
  function power(x,y,w){
    rect(x,y,w,70,'#050c11',6);
    for(let i=-5;i<=5;i++){
      const on=notch!=null&&(i===0?notch===0:i*notch>0&&Math.abs(i)<=Math.abs(notch));
      rect(x+6+(i+5)*(w-9)/11,y+9,(w-9)/11-4,52,on?ink:i===0?'#a5b4ae':'#36464a',3);
    }
  }
  if(p.key==='original'||p.key==='tokyo'){
    meter(c,149,129,123,speed,limit,'km/h',false,accent,night);
    rect(297,16,338,56,closed?'#72d9aa':'#ffc173',4);
    text(closed?'戸 閉':'開 扉',466,58,41,'#142421');
    digits(464,210,140);
    rect(658,14,288,232,'#14242e',9);
    text(mode,802,94,77,ink);
    power(670,110,264);
    text('BC  '+bc+' kPa',802,226,37,white);
  }else if(linear){
    text(name,27,55,40,accent,'left');text(mode,920,66,62,ink,'right');
    digits(535,122,132);
    for(let i=0;i<=40;i++){
      const x=51+i*21.4;
      line(x,151,x,i%5===0?185:166,i%5===0?4:2,white);
      if(i%5===0)text(Math.round(limit*i/40),x,222,27,white);
    }
    const end=856*Math.min(1,speed/limit);
    rect(51,132,856,14,'#293d4b');rect(51,132,end,14,accent);rect(44+end,124,14,54,'#ffc45c');
    power(25,72,205);
  }else if(glass){
    const mono=p.key==='monorail';
    const cx=mono?812:148;
    meter(c,cx,130,117,speed,limit,'km/h',false,accent,night);
    const x=mono?28:702;
    rect(x,20,230,220,'#1b3844',9);text(mode,x+115,117,80,ink);power(x+12,150,206);
    rect(285,18,390,54,accent,4);text(name,480,59,38,'#0a2029');
    digits(525,213,141);
  }else{
    const vintage=['heritage','boiler','industrial'].includes(layout),reverse=layout==='panorama';
    meter(c,reverse?820:140,130,124,speed,limit,'km/h',vintage,accent,night);
    const x=reverse?18:682;
    if(layout==='boiler'||layout==='industrial'||layout==='heritage'){
      meter(c,x+130,130,110,Math.max(0,-(notch??0)),4,'B',true,accent,night);
    }else{
      text(mode,x+130,119,80,ink);power(x+10,152,240);
    }
    rect(280,20,400,59,vintage?'#080c0c':'#21373e',5);
    text(name,298,64,40,accent,'left',230);
    text(vintage?mode:'km/h',663,65,44,ink,'right',125);
    if(vintage)digits(525,221,139);
    else text(speed,480,225,155,white);
  }
  rect(0,0,960,260,shade(200,0,100,260,'#ffffff15','#fff0','#0001'));
}
function drawDesk(c,p,W,H,w,h,night,count){
  const {shade,rect,circle,line,text}=tools(c),{body,layout,accent}=p;
  const boiler=layout==='boiler',wood=layout==='heritage'||layout==='panorama',glass=layout==='glass'||layout==='linear';
  const metal=boiler?['#ffedb4','#835126','#dba25a']:['#d1d9d7','#464f51','#8f9b9d'];
  c.save();c.translate(c.canvas.width/2,0);c.scale(c.canvas.width*H/W/300,c.canvas.height/300);
  const half=W*150/H,a=w*150/H,b=h*150/H,cy=136;
  const screw=(x,y)=>{circle(x,y,6,'#0b1215');circle(x,y,4,'#abb7af');line(x-3,y-2,x+3,y+2,2,'#1c262a')};
  const casing=(x,y,w,h,r=8)=>{
    rect(x-3,y-4,w+6,h+10,'#0006',r+2);
    rect(x,y,w,h,shade(0,y,0,h,'#81918f','#20282b','#070d0f','#596061'),r);
    rect(x+6,y+6,w-12,h-12,'#11191c',r);
  };
  rect(-half,0,2*half,300,shade(0,0,0,300,'#080d0e',body,'#273131','#131919',body));
  rect(-half,0,2*half,23,shade(0,0,0,23,p.finish,body,'#0b1215'));
  rect(-half,230,2*half,70,shade(0,230,0,70,'#0a1013',body,wood?'#ae7a51':p.finish,body,'#14191c'));
  // Recess the side shelves under a raised instrument hood.
  c.clearRect(-half,0,half*2,36);
  c.beginPath();
  c.moveTo(-half,34);c.lineTo(-a-123,34);c.lineTo(-a-47,0);
  c.lineTo(a+47,0);c.lineTo(a+123,34);c.lineTo(half,34);
  c.lineTo(half,75);c.lineTo(-half,75);c.closePath();
  c.fillStyle=shade(0,0,0,75,p.finish,body,'#0b1216',body);c.fill();
  // Offset instrument housings and separate switch shelves.
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    const x=a+32,room=half-x;
    if(room<60){c.restore();continue}
    if(boiler){
      for(let j=0;j<4;j++){
        const u=x+24+j*62;
        rect(u,0,38,300,shade(u,0,38,0,'#4b2317','#f3b574','#7e4225','#331c13'));
        for(const y of [34,198])rect(u-6,y,50,25,shade(u,0,50,0,...metal),4);
      }
      circle(x+168,139,87,'#261e1c');circle(x+168,139,77,'#ab3f24');circle(x+168,139,62,'#201918');
      for(let j=0;j<6;j++)line(x+168,139,x+168+67*Math.cos(j*Math.PI/3),139+67*Math.sin(j*Math.PI/3),12,'#a03b22');
      circle(x+168,139,23,'#d6ab60');
    }else{
      const size=Math.min(345,room-12);
      casing(x,41,size,177);
      if(size>152&&(s===1||glass)){
        c.save();c.translate(x+size/2,0);c.scale(s*Math.min(1,size/330),1);
        rect(-149,47,298,154,'#10252c',6);
        if(s===1){
          rect(-146,50,292,31,body);text('編 成',0,74,22,'#e3efe7');
          const width=268/count;
          for(let i=0;i<count;i++){
            const u=-134+i*width;
            rect(u,101,width-4,42,accent,4);
            if(width>22)text(i+1,u+(width-4)/2,132,22,'#142b33');
            rect(u,155,width-4,7,'#699298');
          }
          for(let i=0;i<6;i++)rect(-132+i*45,180,39,11,'#415b5f');
        }else{
          // Identification plate and a diagram of the running gear.
          text(p.key==='monorail'?'モノレール':p.name,0,88,29,accent);
          c.save();c.scale(3/count,1);
          for(let j=0;j<count;j++){
            const x=(j-(count-1)/2)*83;
            rect(x-36,111,72,32,accent,5);
            for(let k=-1;k<=1;k++)rect(x+k*20-7,117,14,12,'#203842',2);
            for(const u of [-20,20])circle(x+u,147,7,'#92a8ac');
          }
          c.restore();rect(-132,157,264,p.key==='monorail'?15:5,'#9eafb4',2);
        }
        c.restore();
      }else{
        const cols=Math.max(1,Math.floor((size-24)/64)),step=(size-22)/cols;
        for(let j=0;j<cols;j++){
          const u=x+11+(j+.5)*step;
          rect(u-step*.43,48,step*.86,55,shade(0,48,0,55,'#89928d',j===1?accent:'#485452','#233432'),4);
          circle(u,151,27,'#000');circle(u,151,22,shade(0,130,0,42,...metal));
          line(u,151,u+(j%2?7:-5),128,14,'#1d2426');
          circle(u+(j%2?7:-5),128,9,'#d5dbd5');
        }
      }
      const u=x+size+21;
      casing(u,44,193,171);
      if(s===1){
        for(let i=0;i<8;i++)rect(u+18,62+17*i,157,9,'#05090a',5);
      }else{
        // Radio handset and its mounting clips.
        rect(u+43,62,107,139,shade(u,0,107,0,'#0d1113','#51595b','#111619'),23);
        for(const y of [62,155]){
          rect(u+24,y,145,44,shade(0,y,0,44,'#8d9594','#313537','#101317'),14);
          for(let j=0;j<6;j++)rect(u+63+j*12,y+13,5,22,'#0a1214',2);
        }
        rect(u+58,119,75,12,'#a7a39a',3);
      }
      for(let j=0;j<4;j++){
        const v=u+243+j*80;
        circle(v,97,33,'#141a1d');circle(v,94,28,shade(0,64,0,59,...metal));
        circle(v,94,22,shade(0,73,0,43,'#ddd9c9',j===0?'#a94a36':'#313d41','#12191a'));
        rect(v-26,152,52,25,'#c8c5af',3);line(v-16,164,v+16,164,4,'#485054');
      }
      for(let j=0;j<7;j++){
        const v=x+58+j*64;
        rect(v-28,247,56,37,'#0a1012',6);
        rect(v-23,246,46,29,shade(0,246,0,29,'#f3f1e3',j===2?accent:'#777e79','#313838'),5);
      }
    }
    c.restore();
  }
  const rim=(d,fill,r)=>rect(-a-d,cy-b-d,2*(a+d),2*(b+d),fill,r);
  rim(25,'#0006',23);rim(21,shade(0,5,0,255,body,'#0b1216',body),18);
  rim(15,shade(0,8,0,250,...metal),14);rim(11,'#0b1012',10);
  for(const s of [-1,1])for(const k of [-1,1])screw(s*(a+15),cy+k*(b-8));
  rect(-a*.64,271,a*1.28,7,accent,3);
  if(night)rect(-half,0,half*2,300,'#07132188');
  c.restore();
}

// The instruments use a separate texture. A speed change never redraws the enamel worktop.
function faceplate(c,p,ratio,night,count,aspect){
 const w=c.canvas.width,h=c.canvas.height,W=aspect*400;
 c.save();c.scale(w/W,h/400);c.translate(W/2,0);
 const {rect,circle,line,text,shade}=tools(c);
 const vintage=p.classic,paint=vintage?'#d2ccad':p.body;
 const metal=shade(0,0,0,400,'#dde1d5','#83877c','#434844');
 const fill=(y,d,...colors)=>rect(-W/2,y,W,d,shade(0,y,0,d,...colors));
 fill(0,400,'#101719','#273136','#101316');
 fill(2,31,'#040809',paint,'#393d39','#0e1315');
 fill(34,224,'#121717',paint,paint,'#565f58');
 fill(262,138,'#212829',paint,paint,'#252e2c');
 fill(266,8,'#0a1012','#454c46');
 const half=W*ratio/2;
 rect(-half-18,33,2*half+36,226,'#0007',19);
 rect(-half-11,36,2*half+22,217,metal,14);
 rect(-half-9,38,2*half+18,214,'#131d20',13);
 function screw(x,y){
  circle(x,y+1,5,'#161a1a');circle(x,y,4,shade(x-2,y-3,4,7,'#eeeeea','#434845'));
  line(x-2,y+2,x+2,y-2,1.3,'#15191a');
 }
 function plate(x,y,w,h){
  rect(x-3,y-2,w+6,h+7,'#101316b0',8);rect(x,y,w,h,'#242b2a',6);
  for(const a of [x+9,x+w-9])for(const b of [y+9,y+h-9])screw(a,b)
 }
 for(const sign of [-1,1]){
  const width=Math.min(260,W/2-half-40),x=sign*(half+28+width/2);
  if(width>64){
   plate(x-width/2,55,width,180);
   const n=Math.min(4,Math.floor((width-8)/42));
   for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*44;
    for(let i=0;i<3;i++){
     const y=88+45*i;
     rect(u-20,y-17,40,33,shade(u,y-17,0,33,'#0d1110','#73776b'),3);
     rect(u-18,y-15,36,28,(j===0&&i===0)?'#bbe9a4':'#cccab6',2);
     text(['電源','保安','非常','予備','連結','運転','確認','暖房','通話','放送','室内','灯'][i*4+j],u,y+4,14,'#252a25');
    }
   }
   for(let j=-3;j<=3;j++)line(x-width*.32,212+j*2.5,x+width*.32,212+j*2.5,1.7,'#080e0d');
  }
  if(W/2>half+width+122){
   const u=sign*(half+width+100);
   for(let i=0;i<13;i++)rect(u-44,82+i*10,88,6,'#171e20',3)
   for(const y of [54,229,316])screw(u,y)
  }
 }
 const box=Math.min(half*1.05,360);
 plate(-box/2,292,box,80);
 for(let i=0;i<5;i++){
  const x=(i-2)*box*.177;
  rect(x-16,298,32,19,'#f1eada',2);
  text(['灯','前照','計器','通話','放送'][i],x,312,12,'#121819');
  circle(x,343,17,'#101417');circle(x,341,13,metal);circle(x,341,10,'#1b2425');
  line(x,341,x,329,7,'#aab1a9');line(x-1,341,x-1,330,2,'#fff');
 }
 if(night)rect(-W/2,0,W,400,'#0713218a');
 c.restore()
}
function gaugeBank(c,p,speed,night,notch,bc,closed){
 const {rect,circle,text,shade,line}=tools(c)
 const ink=night?'#a4dbb8':'#e6e9dc',mode=notch==null?'自動':notch===0?'切':notch>0?'P'+notch:'B'+(-notch)
 const tint=p.classic?'#4c594d':'#20282c'
 rect(0,0,960,432,shade(0,0,0,432,'#10191b',tint,'#1a2426'))
 function dial(x,y,r,current,max,unit,div){
  c.save();c.translate(x,y);c.scale(r/200,r/200)
  circle(0,5,200,'#0a0e10')
  circle(0,0,197,shade(-140,-180,250,355,'#f6f5de','#575f5c','#222724','#bdbeb2','#5d635f'))
  circle(0,0,187,'#151b1a');circle(0,0,178,shade(0,-172,0,334,'#737568',ink,ink,'#b5bcad'))
  for(let i=0;i<=div*5;i++){
   const a=2.36+4.7*i/(div*5),u=Math.cos(a),v=Math.sin(a),major=i%5===0
   line(u*167,v*167,u*(major?137:152),v*(major?137:152),major?5:2,i>div*4.7?'#b62c23':'#1e2420')
   if(major)text(Math.round(i*max/(div*5)),u*111,v*111+10,30,'#121a17')
  }
  text(unit,0,91,29,'#1e2b25');
  const a=2.36+4.7*Math.min(current/max,1),u=Math.cos(a),v=Math.sin(a)
  line(-u*39,6-v*39,u*148,6+v*148,10,'#0004')
  line(-u*39,-v*39,u*148,v*148,8,'#c53822');circle(0,0,19,'#232a28');circle(0,0,11,'#a1aaa7')
  circle(-3,-3,5,'#f7f7e7')
  c.restore()
 }
 const slow=p.classic&&!p.key.startsWith('limited');
 dial(214,216,201,speed,slow?80:p.limit,'km/h',slow?8:7)
 dial(792,218,156,bc,600,'kPa',6)
 rect(431,35,187,361,'#091110',15)
 rect(441,48,167,58,closed?'#a4eba7':'#ffb34e',6)
 text(closed?'戸 閉':'開 扉',524,91,42,'#172715')
 rect(444,122,161,78,'#192c29',6);text(mode,524,182,62,notch<0?'#ffad6f':'#b6ead5')
 text(String(speed),524,308,88,night?'#9cf5bb':'#fff6dd')
 text('km/h',524,362,34,'#a0c5bd')
 text('ブレーキ',792,412,32,ink)
 rect(0,0,960,432,shade(20,0,140,380,'#ffffff1a','#fff0','#0001'))
}
// Camera-relative metal controls. Surface normals are lit in local coordinates so
// the specular edge on a handle remains visible inside tunnels and against sunlight.
function fixtures(parent){
 const group=new T.Group();parent.add(group)
 const steel='#abb4b2',rubber='#141a1b',brass='#ba9250'
 let last='',grips=[]
 function metalMesh(parts){
  const pos=[],rgb=[]
  for(const [g,col] of parts){
   const color=new T.Color(col),v=g.attributes.position,n=g.attributes.normal
   for(let j=0;j<(g.index?.count||v.count);j++){
    const i=g.index?g.index.getX(j):j
    const light=.37+.48*Math.max(0,n.getY(i))+.4*Math.max(0,n.getZ(i))+.22*Math.max(0,-n.getX(i))
    const shine=Math.pow(Math.max(0,-.32*n.getX(i)+.71*n.getY(i)+.62*n.getZ(i)),18)*(col===rubber?.12:.62)
    pos.push(v.getX(i),v.getY(i),v.getZ(i))
    rgb.push(color.r*light+shine,color.g*light+shine,color.b*light+shine)
   }
   g.dispose()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthTest:true,depthWrite:true,fog:false,toneMapped:false})
  const mesh=new T.Mesh(geo,mat);mesh.renderOrder=108;group.add(mesh);return mesh
 }
 return (w,v,p,notch,night,closed)=>{
  const key=[w,v,p.key,p.classic,p.single].join(':')
  if(last!==key){
   last=key;grips=[]
   for(const m of [...group.children]){m.geometry.dispose();m.material.dispose();group.remove(m)}
   const unit=Math.min(v,w*.84),r=unit*.089
   const base=[]
   function part(a,geo,x,y,z,col,rx=0,rz=0){
    geo.rotateX(rx);geo.rotateZ(rz);geo.translate(x,y,z);a.push([geo,col])
   }
   const box=(a,x,y,z,b,h,d,col)=>part(a,new T.BoxGeometry(b,h,d),x,y,z,col)
   const cyl=(a,x,y,z,r,h,col,rz=0)=>part(a,new T.CylinderGeometry(r,r,h,32),x,y,z,col,0,rz)
   const width=w*.99
   // Sun shield and the projecting, sloped lower shelf.
   box(base,0,-v*.311,-.945,width*1.91,.024*v,.064,'#252c2c')
   box(base,0,-v*.309,-.913,width*1.91,.006*v,.004,'#777e75')
   for(const s of [-1,1]){
    const x=s*Math.min(w*.393,v*.63),y=-v*.765
    cyl(base,x,y,-.878,r*.47,r*.47,'#111516')
    cyl(base,x,y+r*.20,-.878,r*.405,r*.20,steel)
    cyl(base,x,y+r*.34,-.878,r*.34,r*.15,s<0?'#bb372a':'#357659')
    const X=s*Math.min(w*.608,v*.95),Y=-v*.691,Z=-.812
    if(s===1&&p.single){
     for(let j=-1;j<=1;j++){
      cyl(base,X+r*j*.79,Y+r*.32,Z,r*.37,r*.68,rubber)
      cyl(base,X+r*j*.79,Y+r*.69,Z,r*.29,r*.1,j===0?brass:steel)
     }
     continue
    }
    box(base,X,Y-r*.58,Z,r*3.12,r*1.7,r*2.5,p.classic?'#c8c3a4':'#414c4d')
    box(base,X,Y+r*.29,Z,r*3.16,r*.115,r*2.5,steel)
    cyl(base,X,Y+r*.37,Z,r*1.2,r*.12,rubber)
    cyl(base,X,Y+r*.48,Z,r*1.06,r*.16,steel)
    cyl(base,X,Y+r*.6,Z,r*.94,r*.12,rubber)
    for(let j=-3;j<=3;j++){
     const a=j*.37
     cyl(base,X+Math.sin(a)*r*.79,Y+r*.69,Z+Math.cos(a)*r*.79,r*.047,r*.06,j===0?brass:steel)
    }
    const arm=[]
    if(p.single){
     box(arm,0,r*.58,0,r*.43,r*1.33,r*.42,steel)
     box(arm,0,r*1.05,0,r*.5,r*.46,r*.55,rubber)
     cyl(arm,0,r*1.33,0,r*.38,r*2.42,rubber,Math.PI/2)
     for(const side of [-1,1]){
      cyl(arm,side*r*1.19,r*1.33,0,r*.39,r*.12,steel,Math.PI/2)
      cyl(arm,side*r*1.28,r*1.33,0,r*.27,r*.1,side<0?rubber:'#9f4723',Math.PI/2)
     }
     for(let i=-6;i<=6;i++)cyl(arm,i*r*.15,r*1.33,0,r*.39,r*.04,'#31393b',Math.PI/2)
    }else{
    cyl(arm,0,r*.46,0,r*.34,r*.92,steel)
    cyl(arm,0,r*.87,0,r*.48,r*.22,brass)
    cyl(arm,0,r*1.02,0,r*.46,r*.19,rubber)
    cyl(arm,-s*r*.91,r*1.19,0,r*.19,r*1.94,steel,Math.PI/2)
    cyl(arm,-s*r*1.67,r*1.19,0,r*.365,r*1.7,rubber,Math.PI/2)
    for(let i=0;i<10;i++)cyl(arm,-s*(.98+.14*i)*r,r*1.19,0,r*.378,r*.045,'#272c2b',Math.PI/2)
    cyl(arm,-s*r*2.55,r*1.19,0,r*.29,r*.09,steel,Math.PI/2)
    }
    const m=metalMesh(arm);m.position.set(X,Y+r*.7,Z);grips.push(m)
   }
   metalMesh(base)
  }
  const value=notch||0
  if(p.single)grips[0].rotation.x=-value*.165
  else grips[0].rotation.y=-Math.max(0,value)*.21
  if(grips[1])grips[1].rotation.y=Math.min(0,value)*.21
  for(const m of group.children)m.material.color.setScalar(night?.42:1)
 }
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
  const desk=panel(2048,640,4),screen=panel(960,432,5),hardware=fixtures(root);
  const pillars=[-1,1].map(()=>[surface(0x263235,0),surface(0xffffff,1),surface(0x101719,2)]);
  const wiper=[surface(0x202626,0),surface(0x101517,0),surface(0x747b79,1)];
  function strip(m,x,y,u,v,d){
    m.scale.set(Math.hypot(u-x,v-y),d,1);
    m.rotation.z=Math.atan2(v-y,u-x);m.position.set((x+u)/2,(y+v)/2,-1);
  }
  let oldAspect,oldFov,oldType,oldSpeed,oldNight,oldCount,oldNotch,oldAux,cached;
  function update({visible,speed=0,phase='day',type='original',foreground=false,notch=null,service='',count=1,closed=true,brakeKPa=Math.max(0,-notch)*80}){
    root.visible=visible;if(!visible)return;
    const id=type+':'+service;
    if(id!==oldType){
      cached=cabLayout(type,service);
      cached.classic=cached.layout==='heritage';
      cached.single=!cached.classic&&type!=='freight'&&type!=='steam';
    }
    const p=cached,night=phase==='night',kmh=Math.round(Math.abs(speed)*3.6);
    root.scale.setScalar(foreground?.35:1);
    const changed=id!==oldType||night!==oldNight||count!==oldCount;
    const analog=p.classic||type==='freight',aux=closed+':'+brakeKPa;
    const v=Math.tan(T.MathUtils.degToRad(camera.fov/2)),w=v*camera.aspect;
    hardware(w,v,p,notch,night,closed);
    if(changed||camera.aspect!==oldAspect||camera.fov!==oldFov){
      const controls=globalThis.document?.getElementById?.('cab-control')||globalThis.document?.getElementById?.('master');
      if(controls){
        controls.style.setProperty('--grip',(p.single?Math.min(37.4,58.5/camera.aspect):Math.min(32,50/camera.aspect))+'%');
        controls.style.setProperty('--grip-px',(Math.min(.32,.50/camera.aspect)*controls.parentElement.clientWidth)+'px');
        controls.classList.toggle('twin',!p.single);
      }
      oldAspect=camera.aspect;oldFov=camera.fov;
      const height=v*.66,width=2*w,top=height-v;
      const ratio=analog?432/960:260/960;
      const h=Math.min(height*(analog?.525:.59),width*.55*ratio),sw=h/ratio;
      desk.mesh.scale.set(width,height,1);desk.mesh.position.set(0,height/2-v,-1);
      screen.mesh.scale.set(sw,h,1);screen.mesh.position.set(0,top-height*(analog?.366:136/300),-1);
      if(analog)faceplate(desk.ctx,p,sw/width,night,count,width/height);
      else drawDesk(desk.ctx,p,width,height,sw,h,night,count);
      desk.map.needsUpdate=true;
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
    if(!changed&&oldAux===aux&&oldSpeed===kmh&&oldNotch===notch)return;
    oldType=id;oldCount=count;oldNotch=notch;oldSpeed=kmh;oldNight=night;
    oldAux=aux;
    if(analog)gaugeBank(screen.ctx,p,kmh,night,notch,brakeKPa,closed);
    else{
      screen.ctx.save();screen.ctx.scale(1,432/260);
      drawInstruments(screen.ctx,p,kmh,night,notch,closed,brakeKPa);screen.ctx.restore();
    }
    screen.map.needsUpdate=true;
  }
  return {root,update};
}
