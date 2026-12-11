export function buildFloor({box,block,obstacle,sign,glow,round,panel},y,trim,floor,side) {
  const blue=side==='west'?'#366666':'#405e71';
  box(0,y+.018,-1,19,.026,14.7,'#b5a48f');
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
      obstacle(x+dx,y+.53,z,.55,1.06,.69,blue);
      box(x+dx,y+.54,z,.64,.13,.74,'#72978c');
      box(x+dx*1.26,y+.86,z,.13,.66,.72,blue);
      round(x+dx*.43,y+1.087,z,.253,.02,.247,'#fff5dc');
      box(x+dx*.43,y+1.094,z-.02,.15,.014,.11,'#cbba9f');
      round(x+dx*.43,y+1.097,z-.24,.076,.019,.076,'#c5d8ce');
      round(x+dx*.43,y+1.157,z-.24,.022,.115,.022,'#a6c2ba');
      round(x+dx*.43,y+1.233,z-.24,.095,.075,.095,'#b3cec1');
      box(x+dx*.57,y+1.078,z+.17,.028,.015,.20,'#b7b4a7');
    }
    box(x,y+1.18,z-.04,.13,.22,.13,'#758477');
    round(x,y+3.10,z,.74,.25,.74,'#b58159');
    glow(x,y+2.972,z,.55,.035,.53,'#fff0bb');
    box(x,y+3.91,z,.036,1.41,.037,'#67574c');
  }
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
  for(let j=0;j<6;j++){
    const z=-6.6+j*2.5;
    for(const x of [-5.8,5.8])box(x,y+.033,z,7.36,.004,.017,'#a18e76');
  }

  sign('オーシャン・テーブル',0,y+3.31,-7,'#fff2d1','#285b62',5.2);
  sign('お食事の受付',-6.7,y+2.36,5.74,'#fff2d9',trim,3.45);
  for(const z of [-6.6,2.2]){
    obstacle(-10.0,y+.32,z,.73,.64,.7,'#969489');
    for(const dx of [-.23,0,.23])box(-10+dx,y+.89,z,.4,.87,.44,'#728d72',dx);
  }
}
