// Each seated character occupies one 192 px atlas cell. These are the measured
// undersides of their hips at the rear of the pose, counted from the top.
const hipPixel=[153,153,160,153,155,158,173,168,171,159,158,158,150,162];
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export const hipLevel=id=>1-hipPixel[id]/192;
export const longitudinal=type=>['original','tram','monorail','suspended-monorail'].includes(type);

// Seat local +Z is forward and y=0 is the actual cushion surface. The picture
// is folded over the seat's front edge: feet and shins have their own depth.
export function riderVertex(id,u,v,{height,width,front,twist=0}){
  const hip=hipLevel(id),y=(v-hip)*height;
  // Keep the photographed hands, knees and shins in proportion. The entire
  // seated pose turns in the seat; a soft recline puts the shoulders further
  // back while a small forward offset brings both feet past the upholstery.
  const angle=Math.abs(twist)||.42, mirror=twist<0?-1:1;
  const x=mirror*(u-.51)*width*Math.cos(angle);
  const knee=id===7||id===8?.62:.55;
  const fore=front+(knee-u)*width*Math.sin(angle)-y*.25;
  const foot=.072*smooth((hip+.045-v)/.075)*smooth((knee+.08-u)/.08);
  const depth=fore+foot;
  return [x,y<0?y*smooth((depth-front)/.018):y,depth];
}

export function cabinSeat(type,side,slot){
  if(type==='freight')return null;
  if(longitudinal(type)){
    const tram=type==='tram',mono=type==='monorail'||type==='suspended-monorail';
    const sx=tram?.62:mono?.78:1,sy=tram?.92:1,sz=tram?.78:1;
    // Each bench has 2.75 m of cushion between the vestibule screens.
    const places=tram?[1.0,2.0]:[1.50,.72,2.28];
    const bench=Math.floor(slot/places.length);
    const x=places[slot%places.length]+3*(bench%2?1:-1)*Math.ceil(bench/2);
    return {x:x*sx,y:1.545*sy,z:side*1.14*sz,yaw:side>0?Math.PI:0,
      height:tram?.71:.87,width:Math.min(.85,.80*sx/.70),front:.25*sz,twist:0};
  }
  const row=Math.floor(slot/2);
  return {x:row*1.45-.28,y:1.64,z:side*(slot%2?.64:1.12),yaw:Math.PI/2,
    height:.87,width:.64,front:.295,twist:side*.94};
}
