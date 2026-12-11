// A pair of commissioned-style harbour prints, painted once when the floor opens.
function harbourPrint(g,lighthouse){
  const width=640,height=360,horizon=192;
  function shape(points,color){
    g.fillStyle=color;g.beginPath();g.moveTo(...points[0]);
    for(const point of points.slice(1))g.lineTo(...point);
    g.closePath();g.fill();
  }
  g.fillStyle=lighthouse?'#eac4a1':'#c0d9d4';g.fillRect(0,0,width,height);
  const sunX=lighthouse?454:148;
  g.fillStyle='#ffe3a4';g.beginPath();g.arc(sunX,104,42,0,Math.PI*2);g.fill();
  for(const [x,y,w] of [[32,63,133],[274,85,92],[467,46,115],[80,110,55]]){
    shape([[x,y+4],[x+w*.24,y],[x+w*.66,y-3],[x+w,y+2],[x+w*.68,y+5]],'#f4dec0');
  }
  for(let layer=0;layer<2;layer++){
    const points=[[0,horizon+1]];
    for(let x=0;x<=width;x+=8){
      const crest=12+9*Math.sin(x*.022+layer)+17*Math.cos(x*.011+layer*3);
      points.push([x,horizon-12+layer*10-crest*(.6+.4*Math.sin(x*.008))]);
    }
    points.push([width,horizon+1]);shape(points,layer?'#638c8c':'#a1abaa');
  }
  g.fillStyle='#568e94';g.fillRect(0,horizon,width,height-horizon);
  for(let i=0;i<145;i++){
    const x=(i*193)%width,y=horizon+2+(i*71)%166;
    g.fillStyle=Math.abs(x-sunX)<32+(y-horizon)*.42?'#eacb91':i%3?'#78a6a5':'#467d83';
    g.fillRect(x,y,5+(i*17)%34,1+(y-horizon)/94);
  }
  if(lighthouse){
    shape([[0,219],[51,204],[100,200],[139,179],[183,170],[205,182],[244,191],[251,200],[288,211],[317,217],[0,234]],'#344f56');
    shape([[157,177],[165,101],[184,101],[194,176]],'#fff0cf');
    shape([[162,134],[188,134],[190,149],[160,149]],'#ad594a');
    g.fillStyle='#344f56';g.fillRect(161,94,26,9);g.fillRect(163,77,22,17);
    g.fillStyle='#fadd94';g.fillRect(167,80,13,12);
    shape([[158,77],[174,65],[190,77]],'#944d3d');
  }else{
    for(const [cx,base,size] of [[388,237,1],[489,213,.48]]){
      g.save();g.translate(cx,base);
      shape([[-47*size,0],[42*size,0],[28*size,10*size],[-33*size,10*size]],'#344e54');
      shape([[-5*size,-124*size],[-5*size,-6*size],[-45*size,-6*size]],'#fff0ca');
      shape([[1*size,-99*size],[33*size,-9*size],[1*size,-9*size]],'#b8674e');
      g.restore();
    }
  }
}

export function buildFloor({box,block,obstacle,sign,glow,round,panel},y,trim,floor,side) {
  const blue=side==='west'?'#366666':'#405e71';
  box(0,y+.018,-1,19,.026,14.7,'#b5a48f');
  // Offset oak boards run the length of the room, with grain baked into one surface.
  panel(0,y+.034,-.15,21.45,21.45,0,1024,1024,g=>{
    const oak=['#b99c79','#c2a581','#caae8b','#bca180','#cab091','#c4a98a'];
    g.fillStyle='#9d856b';g.fillRect(0,0,1024,1024);
    for(let column=0;column<40;column++){
      const x=column*26;
      for(let row=-1;row<7;row++){
        const z=row*174+(column*67)%174,tone=(column*13+row+12)%oak.length;
        g.fillStyle=oak[tone];g.fillRect(x+1,z+1,25,173);
        for(let grain=0;grain<4;grain++){
          const px=x+3+(grain*13+column*7)%20;
          g.fillStyle=grain%2?'#d0b696':'#b3997b';
          g.fillRect(px,z+7+(column*13+grain*31)%90,1,28+(grain*29)%68);
        }
      }
    }
  },-Math.PI/2);
  box(0,y+.036,-1,4.0,.017,17,'#a8664f');
  for(const x of [-1.84,1.84])box(x,y+.048,-1,.035,.008,17,'#d4ad80');
  for(const z of [-7.4,-3.6,.6])for(const x of [-7.7,-3.6,3.6,7.7]){
    if(x===7.7&&z===-7.4)continue; // Keep the elevator landing open.
    round(x,y+.52,z,.19,1.04,.19,'#72513f');
    round(x,y+.055,z,.63,.11,.55,'#805f48');
    round(x,y+.986,z,1.68,.12,1.43,'#8a644e');
    round(x,y+1.058,z,1.62,.048,1.37,'#ece0c9');
    block(x,y+1.0,z,1.57,.11,1.29);
    for(const dx of [-1,1]){
      block(x+dx,y+.53,z,.55,1.06,.69);
      for(const foot of [-.20,.20])for(const edge of [-.25,.25])
        box(x+dx+foot,y+.25,z+edge,.075,.48,.075,'#714d36');
      box(x+dx,y+.54,z,.64,.13,.74,'#72978c');
      box(x+dx*1.26,y+.88,z,.095,.67,.67,'#865d3d');
      box(x+dx*1.20,y+.93,z,.080,.42,.61,blue);
      round(x+dx*.43,y+1.087,z,.253,.02,.247,'#fff5dc');
      box(x+dx*.43,y+1.094,z-.02,.15,.014,.11,'#cbba9f');
      round(x+dx*.43,y+1.097,z-.24,.076,.019,.076,'#c5d8ce');
      round(x+dx*.43,y+1.157,z-.24,.022,.115,.022,'#a6c2ba');
      round(x+dx*.43,y+1.233,z-.24,.095,.075,.095,'#b3cec1');
      box(x+dx*.57,y+1.078,z+.17,.028,.015,.20,'#b7b4a7');
    }
    round(x,y+1.19,z-.04,.14,.21,.14,'#698c86');
    for(const [off,h] of [[-.07,.25],[.04,.30],[.09,.21]]){
      box(x+off,y+1.25+h/2,z-.04,.016,h,.016,'#637d59');
      for(let petal=0;petal<4;petal++){
        const angle=petal*Math.PI/2;
        box(x+off+.033*Math.cos(angle),y+1.25+h,z-.04+.033*Math.sin(angle),
          .059,.025,.060,petal%2?'#e8ba9d':'#da9379',.38*Math.cos(angle));
      }
      box(x+off,y+1.27+h,z-.04,.032,.021,.032,'#d5ad64');
    }
    round(x,y+3.10,z,.74,.25,.74,'#b58159');
    glow(x,y+2.972,z,.55,.035,.53,'#fff0bb');
    box(x,y+3.91,z,.036,1.41,.037,'#67574c');
  }
  // Slender timber ribs frame the hanging lights and lead the eye to the galley.
  for(const z of [-8.9,-4.9,-.9,3.1,7.1]){
    box(0,y+4.54,z,21.7,.28,.20,'#865f46');
    box(0,y+4.38,z,21.7,.055,.24,'#bc9869');
    for(const x of [-10.65,10.65]){
      box(x,y+2.22,z,.22,4.39,.27,'#997354');
      box(x,y+4.23,z,.53,.20,.38,'#b39169');
    }
  }
  for(const x of [-8,-4,0,4,8])box(x,y+4.69,-.05,.12,.13,21.1,'#b39773');
  for(const x of [-7.83,7.83]){
    box(x,y+2.59,10.34,5.09,2.98,.17,'#634a3b');
    box(x,y+2.59,10.235,4.91,2.80,.065,'#c19b63');
    panel(x,y+2.59,10.19,4.72,2.62,Math.PI,640,360,g=>harbourPrint(g,x>0));
    box(x,y+4.16,10.09,3.35,.11,.28,'#8e7049');
    glow(x,y+4.09,10.05,3.09,.035,.13,'#ffe5b0');
  }
  // The high cornice and lettering belong to the kitchen, above the opening.
  box(0,y+3.63,10.01,10.27,.76,.34,'#264d4e');
  for(const h of [3.28,3.98])box(0,y+h,9.80,10.37,.07,.17,'#bf9965');
  panel(0,y+3.63,9.82,6.45,.59,Math.PI,768,72,g=>{
    g.fillStyle='#264d4e';g.fillRect(0,0,768,72);g.fillStyle='#f3d6a0';
    g.textAlign='center';g.font='38px serif';g.fillText('O C E A N   T A B L E',384,49);
  });
  obstacle(-6.7,y+.55,5.4,5.5,1.1,1.15,'#84533f');
  box(-6.7,y+1.18,5.4,5.65,.16,1.28,'#d9c4a4');
  glow(-6.7,y+.96,4.796,5.35,.049,.02,'#f9d4a5');
  // Open galley facing the dining room. All fixtures sit against the rear wall.
  const timber='#81583f',tile=side==='west'?'#386967':'#43657b';
  obstacle(0,y+.55,9.58,9.6,1.10,1.13,timber);
  box(0,y+1.14,9.54,9.85,.14,1.38,'#e3cbaa');
  for(let j=-23;j<=23;j++)box(j*.20,y+.58,9.0,.079,.85,.055,'#ad7b52');
  box(0,y+2.04,10.42,9.65,2.03,.09,tile);
  for(let row=0;row<5;row++)box(0,y+1.35+row*.34,10.364,9.61,.018,.018,'#92a6a0');
  for(const x of [-4.83,4.83])box(x,y+2.16,9.62,.23,2.21,1.4,timber);
  box(0,y+3.21,9.64,10,.26,1.60,timber);
  glow(0,y+3.06,9.22,9.39,.034,.09,'#ffdf9f');
  for(const x of [-3.5,-2.55,-1.6]){
    for(let j=0;j<5;j++)round(x,y+1.23+j*.037,9.36,.52,.028,.52,'#f5e8cd');
  }
  for(const x of [.1,1.43]){
    round(x,y+1.37,9.44,.66,.31,.66,'#a39683');
    round(x,y+1.55,9.44,.71,.07,.71,'#c3baaa');
    round(x,y+1.62,9.44,.13,.09,.13,timber);
    for(const dx of [-.39,.39])box(x+dx,y+1.44,9.44,.20,.07,.10,timber);
  }
  box(.77,y+2.71,9.85,2.69,.28,.97,'#839391');
  box(.77,y+2.98,10.09,1.67,.40,.42,'#a3aeaa');
  // One painted menu sits inside the pass, above the plated lunches.
  panel(3.24,y+2.11,10.33,2.58,1.28,Math.PI,512,256,g=>{
    g.fillStyle='#70593e';g.fillRect(0,0,512,256);
    g.fillStyle='#234741';g.fillRect(8,8,496,240);
    g.fillStyle='#ddc493';g.font='17px serif';g.fillText('OCEAN TABLE   /   LUNCH',27,43);
    g.fillStyle='#fff2d7';g.font='bold 32px serif';g.fillText('本日のキッチン',25,86);
    g.fillStyle='#bca981';g.fillRect(26,103,455,2);
    g.fillStyle='#e7e2ca';g.font='23px sans-serif';
    g.fillText('白身魚の香草焼き',25,152);g.fillText('港の野菜スープ',25,198);
    g.strokeStyle='#baccae';g.lineWidth=3;g.beginPath();
    g.ellipse(400,157,44,18,-.14,0,2*Math.PI);g.stroke();
    g.beginPath();g.moveTo(357,157);g.lineTo(335,143);g.lineTo(335,174);g.closePath();g.stroke();
    g.fillRect(426,152,4,4);
  });
  for(const x of [2.72,3.62]){
    round(x,y+1.24,9.28,.65,.05,.46,'#f1e8cf');
    round(x,y+1.30,9.28,.38,.085,.17,'#d3a268');
    for(const dx of [-.08,.04,.13])box(x+dx,y+1.35,9.28,.065,.03,.074,'#76915a');
  }
  sign('オーシャン・テーブル',0,y+3.31,-7,'#fff2d1','#285b62',5.2);
  sign('お食事の受付',-6.7,y+2.36,5.74,'#fff2d9',trim,3.45);
  for(const z of [-6.6,2.2]){
    obstacle(-10.0,y+.32,z,.73,.64,.7,'#969489');
    for(const dx of [-.23,0,.23])box(-10+dx,y+.89,z,.4,.87,.44,'#728d72',dx);
  }
}
