import * as T from 'three';

function instrumentTexture(){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=224;
  const g=canvas.getContext('2d');
  g.fillStyle='#343e40';g.fillRect(0,0,768,224);
  function circle(x,y,r,color){
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  function dial(x,label,angle,attitude=false){
    const y=110,r=75;
    circle(x,y,r+9,'#20282a');circle(x,y,r+5,'#73807c');circle(x,y,r+2,'#222c2d');circle(x,y,r,'#152021');
    g.save();g.beginPath();g.arc(x,y,r-7,0,Math.PI*2);g.clip();
    if(attitude){
      g.fillStyle='#557f92';g.fillRect(x-r,y-r,2*r,r);g.fillStyle='#93765c';g.fillRect(x-r,y,2*r,r);
      g.strokeStyle='#e4ddbf';g.lineWidth=2;g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.stroke();
      for(let i=-2;i<=2;i++)if(i){g.fillStyle='#e8e2c9';g.fillRect(x-(i%2?12:20),y+15*i,i%2?24:40,2);}
    }
    g.restore();
    for(let i=0;i<=40;i++){
      const a=(-220+i*7)*Math.PI/180,l=i%5===0?10:5;
      g.strokeStyle=i>33&&!attitude?'#dfb582':'#d6dfcd';g.lineWidth=i%5===0?2.6:1.6;
      g.beginPath();g.moveTo(x+(r-5)*Math.cos(a),y+(r-5)*Math.sin(a));g.lineTo(x+(r-5-l)*Math.cos(a),y+(r-5-l)*Math.sin(a));g.stroke();
      if(i%10===0&&!attitude){
        g.fillStyle='#e9e8d4';g.font='12px sans-serif';g.textAlign='center';
        g.fillText(String(i*3),x+(r-24)*Math.cos(a),y+4+(r-24)*Math.sin(a));
      }
    }
    if(attitude){
      g.strokeStyle='#f0c075';g.lineWidth=4;g.beginPath();g.moveTo(x-33,y+2);g.lineTo(x-9,y+2);g.lineTo(x,y+9);g.lineTo(x+9,y+2);g.lineTo(x+33,y+2);g.stroke();
    }else{
      g.save();g.translate(x,y);g.rotate(angle);g.fillStyle='#f0e3bd';g.beginPath();g.moveTo(-12,-3);g.lineTo(r-10,0);g.lineTo(-12,3);g.fill();g.restore();circle(x,y,5,'#8d9892');
    }
    g.fillStyle=attitude?'#f0ddba':'#abb8ac';g.font='11px sans-serif';g.textAlign='center';g.fillText(label,x,y+33);
  }
  dial(105,'KNOTS',-2.2);dial(302,'ALT',-.9);dial(665,'ATT',0,true);
  g.save();g.translate(-192,0);
  g.fillStyle='#182225';g.fillRect(598,34,129,153);g.fillStyle='#344b4d';g.fillRect(608,44,109,91);
  for(let i=0;i<3;i++){
    g.fillStyle='#7bada0';g.fillRect(620,60+23*i,9,6);
    g.fillStyle='#a0c9a9';g.fillRect(637,60+23*i,46-i*7,5);
  }
  for(const x of [621,656,692]){circle(x,160,8,'#657370');circle(x,160,4,'#2f3b3d');}
  g.restore();
  for(const x of [12,756])for(const y of [12,212]){
    circle(x,y,4,'#a3a8a0');g.fillStyle='#384544';g.fillRect(x-2.5,y-.65,5,1.3);
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}

export function createHeliCabin(camera){
  const root=new T.Group();root.name='ヘリコプターの前席';root.visible=false;
  const points=[],colors=[];
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  function triangle(a,b,c,tint){
    const color=new T.Color(tint);
    for(const p of [a,b,c]){points.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b);}
  }
  function quad(a,b,c,d,tint){triangle(a,b,c,tint);triangle(a,c,d,tint);}

  // Elliptical, faceted extrusions leave a lit edge, satin frame and inner rubber seal.
  function tube(nodes,radius,tints,depth=1){
    const rings=nodes.map((p,i)=>{
      const prev=nodes[Math.max(0,i-1)],next=nodes[Math.min(nodes.length-1,i+1)];
      const axis=next.clone().sub(prev).normalize();
      const side=new T.Vector3().crossVectors(axis,Math.abs(axis.z)>.88?v(0,1,0):v(0,0,1)).normalize();
      const normal=new T.Vector3().crossVectors(axis,side).normalize();
      return Array.from({length:8},(_,k)=>{
        const a=k*Math.PI/4;
        return p.clone().addScaledVector(side,radius*Math.cos(a)).addScaledVector(normal,radius*depth*Math.sin(a));
      });
    });
    for(let i=1;i<rings.length;i++)for(let k=0;k<8;k++){
      const j=(k+1)%8;
      quad(rings[i-1][k],rings[i][k],rings[i][j],rings[i-1][j],tints[k]);
    }
  }
  const paint=['#5c6461','#747b73','#525b57','#343f3e','#2c3637','#283333','#414b46','#59635c'];
  const rubber=['#253130','#313d38','#37443f','#24302e','#172221','#172322','#222c2a','#26312e'];
  const left=[v(-.37,-.61,-1.16),v(-.485,.0,-1.05),v(-.57,.40,-.90),v(-.59,.54,-.70)];
  const right=[v(.64,-.56,-.93),v(.71,-.26,-.82),v(.74,.16,-.67),v(.72,.48,-.46)];
  for(const [nodes,r] of [[left,.017],[right,.031]]){
    tube(nodes,r,paint,.74);
    tube(nodes.map(p=>v(p.x-.012,p.y,p.z-.009)),r*.43,rubber);
  }
  // The door sill falls below the passenger's shoulder and curves up behind the seat.
  for(const side of [-1,1]){
    const x=side===1?.75:-1.36;
    const edge=[v(x*.83,-.55,-.96),v(x,-.61,-.64),v(x,-.63,-.19),v(x,-.62,.48),v(x*.96,-.49,.77)];
    tube(edge,.036,paint,.8);tube(edge.map(p=>v(p.x,p.y+.024,p.z)),.013,rubber);
    tube([v(x*.96,-.49,.77),v(x*.98,.14,.72),v(x*.91,.50,.6)],.031,paint);
    const front=side===1?right.at(-1):left.at(-1);
    tube([front,v(x*.94,.46,-.50),v(x,.51,-.15),v(x*.96,.51,.54),v(x*.91,.50,.6)],.031,rubber);
    tube([v(x*.98,-.66,.12),v(x*.93,-.64,.14),v(x*.93,-.64,.31),v(x*.98,-.66,.33)],.012,paint);
  }
  // Both windscreen posts terminate against the curved forward roof bow.
  tube([left.at(-1),v(-.34,.56,-.76),v(.14,.57,-.74),v(.48,.55,-.66),right.at(-1)],.032,paint);
  tube([v(-1.04,-.53,-.86),v(-.66,-.55,-1.10),v(-.31,-.57,-1.26),v(.14,-.59,-1.23),v(.45,-.57,-1.09),v(.64,-.58,-.92)],.027,rubber,.7);

  // The low binnacle has a projecting glare shield and a recessed, raked instrument face.
  const panelStart=points.length, panelShift=.19;
  const top=[v(-.78,-.53,-.90),v(-.70,-.432,-.97),v(-.14,-.424,-.99),v(.02,-.485,-.99),v(.08,-.554,-1.02)];
  for(let i=1;i<top.length;i++){
    const a=top[i-1],b=top[i],back=p=>v(p.x,p.y+.025,p.z-.19),lip=p=>v(p.x,p.y-.023,p.z+.005);
    quad(a,b,back(b),back(a),'#394442');
    quad(lip(a),lip(b),b,a,'#242e2c');
    quad(lip(a),v(a.x,-.78,a.z+.065),v(b.x,-.78,b.z+.065),lip(b),'#424a47');
  }
  // Shallow defroster slots break up the fabric-covered top of the glare shield.
  for(let i=0;i<12;i++){
    const x=-.60+i*.031, y=-.422+(x+.60)*.013, z=-1.055-(x+.60)*.036;
    quad(v(x,y,z),v(x+.012,y,z),v(x+.012,y+.004,z-.035),v(x,y+.004,z-.035),'#202c2b');
  }
  for(let i=panelStart;i<points.length;i+=3)points[i]+=panelShift;
  const shellGeo=new T.BufferGeometry();
  shellGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  shellGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const shellMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const shell=new T.Mesh(shellGeo,shellMat);root.add(shell);
  const dialGeo=new T.BufferGeometry();
  dialGeo.setAttribute('position',new T.Float32BufferAttribute([
    -.695,-.473,-.950, -.13,-.465,-.970, -.13,-.635,-.927,
    -.695,-.473,-.950, -.13,-.635,-.927, -.695,-.643,-.907
  ],3));
  dialGeo.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,1,1,0,0,0],2));
  const texture=instrumentTexture();
  const dialMat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});
  const dials=new T.Mesh(dialGeo,dialMat);dials.position.x=panelShift;root.add(dials);camera.add(root);
  return {update(visible,headingOffset=0,pitch=0){
    root.visible=visible;
    if(visible)root.rotation.set(-pitch,headingOffset,0,'XYZ');
  },dispose(){
    root.removeFromParent();shellGeo.dispose();dialGeo.dispose();shellMat.dispose();dialMat.dispose();texture.dispose();
  }};
}
