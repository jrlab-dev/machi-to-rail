export function buildFloor({box,block,obstacle,sign,glow,round},y,trim,floor,side) {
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
  sign('オーシャン・テーブル',0,y+3.31,-7,'#fff2d1','#285b62',5.2);
  sign('お食事の受付',-6.7,y+2.36,5.74,'#fff2d9',trim,3.45);
  for(const z of [-6.6,2.2]){
    obstacle(-10.0,y+.32,z,.73,.64,.7,'#969489');
    for(const dx of [-.23,0,.23])box(-10+dx,y+.89,z,.4,.87,.44,'#728d72',dx);
  }
}
