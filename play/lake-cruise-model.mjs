import * as T from 'three';

export function cruiseKit(){
  const resources=new Set();
  const materials=new Map();
  const geometry=new T.BoxGeometry();resources.add(geometry);
  const material=color=>{
    if(!materials.has(color)){
      const m=new T.MeshStandardMaterial({color,roughness:.74});
      materials.set(color,m);resources.add(m);
    }
    return materials.get(color);
  };
  function box(root,x,y,z,w,h,d,color){
    const mesh=new T.Mesh(geometry,material(color));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);root.add(mesh);
    return mesh;
  }
  function cylinder(root,x,y,z,r,h,color,top=r){
    const g=new T.CylinderGeometry(top,r,h,12);resources.add(g);
    const mesh=new T.Mesh(g,material(color));mesh.position.set(x,y,z);root.add(mesh);
    return mesh;
  }
  function sign(root,text,x,y,z,w,h,angle=0){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=144;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#163b45';ctx.fillRect(0,0,512,144);
    ctx.strokeStyle='#7ac2bf';ctx.lineWidth=8;ctx.strokeRect(8,8,496,128);
    ctx.fillStyle='#fff8e5';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 52px sans-serif';ctx.fillText(text,256,74,464);
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    const g=new T.PlaneGeometry(w,h),m=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});
    [texture,g,m].forEach(r=>resources.add(r));
    const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.rotation.y=angle;root.add(mesh);
  }
  function dispose(){resources.forEach(r=>r.dispose());}
  return {box,cylinder,sign,dispose};
}
export function createCruiseBoat({box,cylinder,sign}){
  const root=new T.Group();root.name='湖と海の遊覧船';
  const hull='#155a62',cream='#f4e8cc',wood='#b9865c',glass='#4e8794';
  box(root,0,.35,-1,7.4,1.8,19,hull);
  const bow=new T.Group();bow.position.z=9.7;root.add(bow);
  box(bow,-1.62,.38,0,3.3,1.76,6.4,hull).rotation.y=-.44;
  box(bow,1.62,.38,0,3.3,1.76,6.4,hull).rotation.y=.44;
  box(root,0,1.33,-.1,7.25,.25,21,cream);
  box(root,0,1.48,1,6.65,.18,19,wood);
  box(root,0,4.12,-1.6,6.4,.4,13.7,cream);
  box(root,0,3.02,5.28,5.9,1.8,.12,glass);
  box(root,0,2.1,5.32,6.1,.17,.16,cream);
  for(const x of [-3,3]){
    for(const z of [-7.8,-5,-2.1,.8,3.7,5.25])box(root,x,2.78,z,.17,2.6,.17,cream);
    for(const z of [-8,-4,0,4,8.5])cylinder(root,x*1.16,1.92,z,.06,.9,cream);
    box(root,x*1.16,2.39,0,.09,.09,18,cream);
    for(const z of [-5,-2,1])box(root,x*.58,1.85,z,1.4,.42,.66,'#296d79');
  }
  cylinder(root,0,5.24,-2,.10,1.9,cream);
  box(root,.54,5.9,-2,1.1,.46,.07,'#e79143');
  sign(root,'湖の遊覧船',0,2.46,-10.55,3.8,1,Math.PI);
  return root;
}
