import * as T from 'three';

// One still per selection, using the game's existing WebGL context.
export function drawGate(renderer,canvas,spec,{width,depth},makeGate,lens){
 const scene=new T.Scene();
 scene.background=new T.Color(0xc4e8f5);
 const gate=makeGate(T,spec,{width,depth});
 scene.add(gate.group);
 const {width:w,height:h}=canvas;
 const target=new T.WebGLRenderTarget(w,h,{samples:2});
 target.texture.colorSpace=T.SRGBColorSpace;
 const previous=renderer.getRenderTarget();
 const cube=new T.BoxGeometry(),materials=[];
 function box(x,y,z,a,b,c,color){
   const mat=new T.MeshLambertMaterial({color});materials.push(mat);
   const obj=new T.Mesh(cube,mat);
   obj.scale.set(a,b,c);obj.position.set(x,y,z);scene.add(obj);
 }
 try{
   const sun=new T.DirectionalLight(0xfff3da,2.1);
   sun.position.set(4,10,8);
   scene.add(sun,new T.HemisphereLight(0xffffff,0xe2e9d3,1.8));
   const d=depth/2;
   box(0,-.22,0,80,.3,80,0x87b666);
   box(0,-.06,0,width,.1,78,0x616e78);
   for(let z=d+2;z<d+16;z+=2)box(0,0,z,.09,.02,1,0xffecaa);
   box(-width/4,.01,d+1.35,width*.47,.02,.23,0xffffff);
   for(const side of [-1,1])box(side*(width/2+.55),-.01,0,1.1,.04,70,0xd6d1be);
   for(const z of [-.75,.75])box(0,.04,z,70,.08,.1,0x4e5059);
   const span=spec.mast===3?9.25:6.9;
   const camera=new T.PerspectiveCamera(32,2,.1,80);
   const y=spec.mast===3?3.45:2.25;
   camera.position.set(-2.6,y+2.1,d+span*1.8);
   camera.lookAt(0,y,d);
   lens?.detailGate(gate,spec);
   gate.update(.08,true,1,.2);
   gate.illuminate?.(0,camera);
   renderer.setRenderTarget(target);
   renderer.render(scene,camera);
   const pixels=new Uint8Array(w*h*4);
   renderer.readRenderTargetPixels(target,0,0,w,h,pixels);
   const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h);
   for(let i=0;i<h;i++)img.data.set(pixels.subarray(i*w*4,(i+1)*w*4),(h-i-1)*w*4);
   ctx.putImageData(img,0,0);
 }finally{
   renderer.setRenderTarget(previous);
   target.dispose();gate.dispose();cube.dispose();materials.forEach(m=>m.dispose());
 }
}
