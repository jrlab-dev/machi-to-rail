export function buildFloor({box,obstacle,sign},y,trim,floor,side) {
  const signColor=side==='west'?'#3e5864':'#295f62';
  const carpet=floor===8?'#9e9db1':'#8da5a0';
  box(0,y+.02,-.6,3.7,.025,19,carpet);
  for(const s of [-1,1]){
    for(const z of [-3.5,4.8]){
      box(s*2.65,y+2,z+1.7,.14,3.95,3.3,'#9eada9');
      box(s*2.65,y+1.16,z+1.7,.16,.09,3.3,'#e9d5a8');
      box(s*2.65,y+2.5,z-.1,.18,3.2,.18,'#637b7c');
      box(s*6.5,y+1.95,z+3.5,7.5,3.9,.12,'#d7d7c7');
      for (const x of [5,8.2]){
        obstacle(s*x,y+.55,z-.9,2.1,1.1,1.2,'#9d7758');
        box(s*x,y+1.16,z-.9,2.17,.12,1.28,'#e7cda5');
        box(s*x,y+1.44,z-1.16,.71,.46,.11,'#43616d');
        box(s*x,y+1.26,z-.45,.54,.05,.23,'#f0e9d5');
        obstacle(s*x,y+.53,z+.4,.66,1.06,.63,'#607579');
      }
    }
  }
  sign(floor+'F  オフィス通り',0,y+3.2,-5.5,'#f7f1da',signColor,4.8);
  sign(floor===8?'設計室':'会議室',-6,y+2.77,2.8,'#fff1d6',trim,2);
  sign('受付',6,y+2.77,2.8,'#fff1d6',trim,2);
}
