export function buildFloor({box,obstacle,glow,glass,sign,round},y,trim,floor,side) {
  const accent=side==='west'?'#3e5864':'#295f62';
  const carpet=floor===8?'#88869c':'#7c9992';
  box(0,y+.02,-.45,4.5,.025,19,carpet);
  for(const x of [-2.08,2.08])box(x,y+.042,-.45,.035,.019,19,'#d7c4a3');
  for(const s of [-1,1]){
    for(const [z,room] of [[-5.5,s>0?'執務室':floor===8?'設計室':'会議室'],[3.1,s>0?'受付':'打ち合わせ室']]){
      const x=s*2.65;
      // Glass has a low screen band. Posts and panes share their collision line.
      obstacle(x,y+.38,z,.16,.76,3.42,'#a4b3ae');
      glass(x,y+1.81,z,.032,2.16,3.40,'#7fb5be');
      for(const off of [-1.72,0,1.72])box(x,y+1.59,z+off,.105,3.18,.075,'#4d6768');
      for(const h of [.77,1.48,2.92])box(x,y+h,z,.13,.061,3.43,'#667c79');
      for(const off of [-.40,-.30,-.20,-.10,.0,.1,.2,.3])box(x-s*.038,y+1.32,z+off,.010,.067,.054,'#deded2');
      box(s*5.8,y+1.60,z-1.75,6.29,3.2,.12,'#c7c9bc');
      sign(room,s*3.99,y+2.55,z+1.76,'#fff6dc',accent,2.65);
      glow(s*5.5,y+4.60,z,3.4,.034,1.05,'#f8eccc');
      if(s<0){
        obstacle(s*6.7,y+.50,z,2.73,1,1.39,'#907054');
        box(s*6.7,y+1.04,z,2.89,.15,1.51,'#caaa84');
        for(const o of [-.9,0,.9])for(const dz of [-.98,.98]){
          obstacle(s*6.7+o,y+.44,z+dz,.52,.89,.57,accent);
          box(s*6.7+o,y+.86,z+dz+Math.sign(dz)*.23,.46,.51,.10,'#8ca3a1');
        }
      }else for(const px of [5.05,8.7]){
        const deskZ=z-0.15;
        if(z<0&&Math.abs(px-7.6)<1.3)continue; // Elevator doorway and landing.
        obstacle(px,y+.46,deskZ,1.99,.91,1.18,'#9d7758');
        box(px,y+.99,deskZ,2.1,.12,1.27,'#e1c8a4');
        box(px,y+1.39,deskZ-.39,.70,.46,.072,'#354f5c');
        glow(px,y+1.40,deskZ-.349,.59,.34,.010,'#abdbdc');
        box(px,y+1.085,deskZ+.18,.57,.055,.24,'#eae8d9');
        obstacle(px,y+.49,deskZ+.99,.63,.98,.55,'#607579');
      }
    }
  }
  // The end of the central aisle overlooks a chart table or a scale model.
  const design=floor===8,wall=design?'#3c505e':'#305a60';
  box(0,y+2.22,10.40,8.72,4.21,.18,wall);
  for(const x of [-4.22,4.22])box(x,y+2.24,10.27,.085,4.05,.08,'#b7a481');
  for(const h of [.23,4.23])box(0,y+h,10.27,8.53,.063,.08,'#b7a481');
  sign(design?'甲板設計室':'海上運航室',0,y+3.49,10.25,'#fff2d2',wall,3.94,Math.PI);
  obstacle(0,y+.51,8.58,5.95,1.02,1.44,'#786753');
  box(0,y+1.06,8.58,6.12,.13,1.57,'#c5b798');
  if(design){
    // Successively smaller promenade decks and bridge on a two-cradle stand.
    for(const x of [-1.44,1.44])box(x,y+1.21,8.58,.17,.20,.68,wall);
    round(0,y+1.48,8.58,4.96,.39,.89,'#345461');
    for(let tier=0;tier<4;tier++){
      const span=4.47-tier*.65,level=y+1.72+tier*.15;
      round(-tier*.14,level,8.58,span,.17,.80-tier*.10,'#ede3cc');
      box(-tier*.14,level+.047,8.58-.32+tier*.042,span*.72,.051,.045,'#57838a');
    }
    round(-.63,y+2.51,8.58,.078,.68,.078,'#957751');
  }else{
    // A course plotted across a gridded navigation display.
    for(let j=-7;j<=7;j++)box(j*.48,y+1.98,10.28,.012,1.52,.018,'#648384');
    for(let j=-2;j<=2;j++)box(0,y+1.98+j*.32,10.28,7.32,.014,.018,'#648384');
    for(let j=0;j<30;j++){
      const x=-3.28+j*.224,h=2.0+.48*Math.sin(j*.19);
      glow(x,y+h,10.24,j%7===0?.14:.09,j%7===0?.14:.054,.025,'#ffcd80');
    }
    for(const x of [-1.83,0,1.83]){
      box(x,y+1.26,8.64,1.49,.31,.64,'#46575a');
      glow(x,y+1.426,8.64,1.25,.025,.47,'#88c4bd');
    }
  }
  sign(floor+'F  オフィス通り',0,y+3.28,-5.8,'#f7f1da',accent,4.8);
  for(const [x,z] of [[-9.8,-9.3],[9.7,7.3]]){
    obstacle(x,y+.30,z,.76,.60,.68,'#9b9788');
    for(let j=-1;j<=1;j++)box(x+j*.20,y+.87,z,.43,.86,.48,'#688970',j*.25);
  }
}
