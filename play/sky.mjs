import * as T from 'three';

// One static panorama shared by every camera; no cloud meshes or per-frame work.
export function createSky(night=false){
  const dusk=night==='sunset';night=night===true;const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,512);
  gradient.addColorStop(0,night?'#050d20':dusk?'#647c9e':'#3288d2');gradient.addColorStop(.28,night?'#101e37':dusk?'#cfa8a0':'#79b9e8');
  gradient.addColorStop(.5,night?'#17283e':dusk?'#eac4a3':'#d8e8f0');gradient.addColorStop(1,night?'#17283e':dusk?'#eac4a3':'#d8e8f0');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
  // Fixed cloud banks and stars stay in place when the camera or time changes.
  let seed=318;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  if(night){
    for(let i=0;i<650;i++){
      const x=rand()*1024,y=65+rand()*174;
      ctx.fillStyle='rgba(230,241,255,'+((.28+rand()*.7)*Math.min(1,(240-y)/55))+')';
      ctx.beginPath();ctx.arc(x,y,i%13===0?.83:.28+rand()*.34,0,Math.PI*2);ctx.fill();
    }
  }else{
    for(const [x,y,w,h] of [[89,223,80,17],[236,233,50,9],[360,204,69,18],[509,230,64,14],[673,218,84,19],[851,231,58,10],[940,198,72,16]]){
      for(let i=0;i<21;i++){
        const u=rand()*2-1,r=(1-u*u)*(.35+.65*rand()),v=h*r;
        ctx.save();ctx.translate(x+u*w*.83,y-v*.55);ctx.scale(w*(.1+.26*r),3+v*.72);
        const puff=ctx.createRadialGradient(0,0,0,0,0,1);
        const rgb=dusk?(r>.47?'255,221,167':'167,123,135'):(r>.47?'255,255,255':'226,239,249');
        puff.addColorStop(0,'rgba('+rgb+',.48)');puff.addColorStop(.58,'rgba('+rgb+',.35)');puff.addColorStop(1,'rgba('+rgb+',0)');
        ctx.fillStyle=puff;ctx.fillRect(-1,-1,2,2);ctx.restore();
      }
    }
  }
  const texture=new T.CanvasTexture(canvas);texture.mapping=T.EquirectangularReflectionMapping;
  texture.colorSpace=T.SRGBColorSpace;return texture;
}
