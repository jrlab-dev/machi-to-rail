import * as T from 'three';

// Interior coordinates are metres from the passenger or driver seat, +X forward.
const cabSections={
  'express-long': [[.85,1.35,-.70],[2.1,1.36,-.57],[4.8,1.22,-.69],[8.2,.92,-.96],[10.7,.53,-1.15],[11.8,.08,-1.34]],
  'express-short': [[.82,1.34,-.66],[1.8,1.30,-.48],[3.3,1.17,-.60],[5.1,.88,-.86],[6.1,.50,-1.04],[6.5,.08,-1.20]],
  'express-retro': [[.75,1.40,-.63],[1.6,1.38,-.53],[2.6,1.24,-.61],[3.6,.98,-.83],[4.15,.62,-1.08],[4.50,.08,-1.39]]
};
const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88,emissive:0x17191b});
function builder(){
  const points=[],colors=[],tint=new T.Color();
  function face(vertices,color){
    tint.set(color);
    for(const p of vertices){points.push(...p);colors.push(tint.r,tint.g,tint.b);}
  }
  function quad(a,b,c,d,color){face([a,b,c,a,c,d],color);}
  function box(x,y,z,w,h,d,color){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,u=y+h/2,v=y-h/2;
    quad([a,u,l],[a,u,r],[b,u,r],[b,u,l],color);
    quad([a,v,l],[b,v,l],[b,v,r],[a,v,r],color);
    quad([a,v,r],[b,v,r],[b,u,r],[a,u,r],color);
    quad([b,v,l],[a,v,l],[a,u,l],[b,u,l],color);
    quad([a,v,l],[a,v,r],[a,u,r],[a,u,l],color);
    quad([b,v,r],[b,v,l],[b,u,l],[b,u,r],color);
  }
  function finish(mat=material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();g.computeBoundingSphere();return new T.Mesh(g,mat);
  }
  return {face,quad,box,finish};
}
function saloon(){
  const {box,quad,face,finish}=builder();
  const cream='#e2d9c7',trim='#aca391',rubber='#555953',cloth='#445e76';
  box(0,1.13,0,13,.15,3.12,'#726f68');box(0,3.27,0,13,.12,3.15,cream);
  for(const s of [-1,1]){
    const z=s*1.51;
    box(0,1.54,z,13,.68,.11,cream);box(0,2.99,z,13,.42,.11,cream);
    box(0,1.85,s*1.46,13,.07,.19,trim);
    box(0,2.98,s*1.29,13,.07,.43,'#bdb4a2');
    box(0,3.08,s*1.09,13,.045,.06,'#fff1c9');
    for(let i=-4;i<=4;i++){
      const x=i*1.45;
      for(const edge of [-1,1]){
        box(x+edge*.60,2.33,z,.058,.91,.10,rubber);
        box(x,2.33+edge*.46,z,1.23,.052,.10,rubber);
        for(const end of [-1,1]){
          const xx=x+edge*.58,yy=2.33+end*.44;
          face([[xx,yy,z],[xx-edge*.088,yy,z],[xx,yy-end*.088,z]],rubber);
        }
      }
      box(x+.726,2.33,z,.20,.92,.10,cream);
      if(Math.abs(i)>2)continue;
      for(const seatZ of [.64,1.12]){
        const back=x-.57,sz=s*seatZ;
        box(x-.28,1.56,sz,.59,.16,.45,cloth);
        // A raked back with rounded shoulders and a separate tray on its rear.
        const rim=[[-.21,1.57],[.21,1.57],[.22,2.11],[.18,2.23],[.13,2.27],[-.13,2.27],[-.18,2.23],[-.22,2.11]];
        const edge=(i,depth)=>{const [z,y]=rim[i];return [back-(y-1.57)*.16+depth,y,sz+z];};
        for(let k=0;k<rim.length;k++){
          const j=(k+1)%rim.length;
          face([[back+.03,1.94,sz],edge(k,.09),edge(j,.09)],cloth);
          face([[back-.11,1.94,sz],edge(j,-.065),edge(k,-.065)],'#425468');
          quad(edge(k,-.065),edge(j,-.065),edge(j,.09),edge(k,.09),'#566b7c');
        }
        box(back-.038,2.19,sz,.178,.15,.28,'#e4dfce');
        box(back-.125,1.91,sz,.026,.28,.33,'#6b7883');
        box(back-.146,2.03,sz,.015,.035,.07,'#484e52');
      }
      box(x-.24,1.75,s*.41,.43,.065,.055,'#63676a');
    }
  }
  for(const x of [-6.42,6.42]){
    box(x,2.19,0,.13,2.08,3.12,cream);
    box(x-Math.sign(x)*.08,2.14,0,.05,1.89,.84,'#8d9291');
    box(x-Math.sign(x)*.12,2.43,0,.04,.67,.51,'#56696d');
  }
  return finish();
}
function nose(type){
  const {quad,finish}=builder(),sections=cabSections[type];
  // Crown and shoulders taper independently. The far end belongs to this driving cab.
  const ring=([x,width,top])=>[-1,-.72,-.33,0,.33,.72,1].map(k=>[x,top-.39*k*k,k*width]);
  for(let i=1;i<sections.length;i++){
    const a=ring(sections[i-1]),b=ring(sections[i]);
    for(let k=1;k<a.length;k++)quad(a[k-1],a[k],b[k],b[k-1],['#c0c0c0','#dddddd','#f5f5f5','#ffffff','#eaeaea','#c9c9c9'][k-1]);
  }
  const mesh=finish(material.clone());mesh.name='cab-bonnet';return mesh;
}
export function createExpressInterior(){
  const root=new T.Group(),noses=new Map();let cabin;
  root.visible=false;
  function update({type,mode,pose,offset,height,color}){
    const front=mode==='front',active=!!pose&&(front?Object.hasOwn(cabSections,type):mode==='left'||mode==='right');
    root.visible=active;if(!active)return;
    let part;
    if(front){part=noses.get(type);if(!part){part=nose(type);noses.set(type,part);root.add(part);}part.material.color.set(color);}
    else{if(!cabin){cabin=saloon();root.add(cabin);}part=cabin;}
    for(const child of root.children)child.visible=child===part;
    root.position.set(pose[0],pose[3]||0,-pose[1]);root.rotation.set(0,pose[2],pose[4]||0,'YXZ');
    part.position.set(offset,front?height:0,0);
  }
  return {root,update};
}
