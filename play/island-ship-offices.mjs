function drawExhibit(g,design){
  const w=896,h=360;
  g.fillStyle=design?'#193948':'#123f47';g.fillRect(0,0,w,h);
  g.strokeStyle='#41636a';g.lineWidth=1;
  for(let x=0;x<w;x+=28){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
  for(let y=0;y<h;y+=28){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  function line(points,ink,width=2,fill=false){
    g.beginPath();for(const [i,[x,y]] of points.entries())i?g.lineTo(x,y):g.moveTo(x,y);
    g.strokeStyle=ink;g.lineWidth=width;g.stroke();
    if(fill){g.fillStyle=ink;g.fill();}
  }
  g.fillStyle='#f5e7bf';g.font='bold 28px sans-serif';
  g.fillText(design?'甲板設計室':'海上運航室',30,45);
  g.fillStyle='#acccca';g.font='15px monospace';
  g.fillText(design?'HULL & DECK   /   ELEVATION':'PILOT CHART   /   FUTURE ISLAND',30,70);
  if(design){
    const cream='#dedabd';
    line([[77,226],[199,225],[226,203],[690,203],[722,216],[819,213],[785,243],[201,254],[117,247],[77,226]],cream);
    for(let i=0;i<4;i++){
      const x=234+i*23,y=201-i*14,end=686-i*42;
      line([[x,y],[x+14,y-10],[end,y-10],[end+12,y]],'#9fc6c5');
      for(let px=x+26;px<end;px+=14)g.fillRect(px,y-7,5,3);
    }
    line([[420,148],[431,95],[442,148]],cream);
    for(const x of [100,800])line([[x,266],[x,300]],cream,1);
    line([[100,287],[800,287]],cream,1);
    g.fillText('船体側面図',380,320);
  }else{
    // Closed coastal contours keep sea, land and the plotted passage distinct.
    for(const [cx,cy,rx,ry] of [[210,164,107,42],[598,245,131,47],[720,125,57,22]]){
      for(const scale of [1.40,1.20,1]){
        const pts=[];
        for(let j=0;j<=80;j++){
          const a=j*Math.PI/40,r=scale*(1+.18*Math.sin(3*a+cx)+.10*Math.cos(5*a));
          pts.push([cx+rx*r*Math.cos(a),cy+ry*r*Math.sin(a)]);
        }
        line(pts,scale===1?'#698f82':'#477578',2,scale===1);
      }
    }
    const ports=[[146,203],[337,239],[466,164],[640,150]];
    g.setLineDash([9,6]);line(ports,'#f3c779',4);g.setLineDash([]);
    for(const [i,label] of ['未来島港','沖の灯台','外海航路','都市船'].entries()){
      const [x,y]=ports[i];g.fillStyle='#f8dc99';g.beginPath();g.arc(x,y,6,0,Math.PI*2);g.fill();
      g.font='bold 19px sans-serif';g.fillText(label,x+8,y+25);
    }
    line([[823,121],[831,84],[839,121],[831,113],[823,121]],'#edcf95',2);
    g.fillText('N',824,78);
  }
}

export function buildFloor({box,obstacle,glow,glass,sign,round,panel},y,trim,floor,side) {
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
  panel(0,y+2.23,10.25,8.14,3.32,Math.PI,896,360,g=>drawExhibit(g,design));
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
