// 車体断面を前へ送りながら、上半円の中心と半径を滑らかに絞る。
// 上半分は直径2.94mのかまぼこ形。各断面は左右対称、X正方向が先頭。
export function aeroShell(p,cab,tail){
 const end=cab?5.07:9.84,start=-9.84,R=1.47,H=2.84;
 const strip=(key,a,b,u,v)=>{for(let j=0;j<a.length-1;j++)p.quad(key,a[j],a[j+1],b[j+1],b[j],j/(a.length-1),u,(j+1)/(a.length-1),v)};
 const arch=(x,h=H,r=R,b=R,edge=15)=>Array.from({length:19},(_,i)=>{
  const f=Math.abs(i-9);
  const a=Math.sign(i-9)*(f<=7?f*(90-edge)/7:90-edge+(f-7)*edge/2)*Math.PI/180;
  return [x,h+b*Math.cos(a),r*Math.sin(a)];
 });
 const skirt=(x,w,y)=>[[x,y,-w],[x,.78,-w*.94],[x,.64,-w*.77],[x,.64,w*.77],[x,.78,w*.94],[x,y,w]];
 const roofA=arch(start),roofB=arch(end);
 for(const line of [roofA,roofB])for(const v of line)v.smooth=[0,(v[1]-H)/R,v[2]/R];
 strip('roof',roofA,roofB,0,1);
 p.box('skirt',0,.51,0,10.35,.34,2.39);
 p.box('hardware',0,.33,0,9.86,.12,2.08);
 strip('skirt',skirt(start,R,1.02),skirt(end,R,1.02),0,1);
 for(const s of [-1,1]){
  for(const [a,b] of [[start,-8.01],[-6.75,3.58],[4.84,end]]){
   const z=s*R;
   p.quad('side',[a,1.02,z],[b,1.02,z],[b,H,z],[a,H,z],(a+10)/20,0,(b+10)/20,1);
  }
  p.box('sill',(start+end)/2,1,s*1.465,end-start,.045,.026);
  p.box('stripe2',(start+end)/2,H+.02,s*1.47,end-start,.033,.017);
  const z=s*1.477,x=-3.25,w=s*.93;
  p.quad('badge',[x-w,1.07,z],[x+w,1.07,z],[x+w,1.32,z],[x-w,1.32,z]);
 }
 for(const x of cab?[start]:[start,end]){
  const edge=[...arch(x),...skirt(x,R,1.02).reverse()];
  for(let i=0;i<edge.length;i++)p.quad('body',[x,2,0],edge[i],edge[(i+1)%edge.length],[x,2,0]);
  p.box('hardware',Math.sign(x)*9.89,2.12,0,.34,2.15,1.27);
  p.box('window',Math.sign(x)*10.07,2.47,0,.025,.74,.78);
 }
 if(!cab)return;
 // X, 半幅, 窓下端の高さ, 丸屋根の高さ。キャノピーの外縁も同じ断面を使う。
 const rows=[[end,R,H,R],[5.55,R,2.82,1.46],[5.83,1.469,2.77,1.43],
 [6.32,1.46,2.64,1.36],[6.94,1.45,2.4,1.21],[7.53,1.42,2.13,1.02],
 [8.05,1.37,1.94,.86],[8.31,1.33,1.85,.79],[8.40,1.31,1.82,.77],
 [8.85,1.21,1.67,.65],[9.21,1.10,1.55,.56],[9.32,1.056,1.51,.54],
 [9.45,.99,1.47,.51],[9.50,.96,1.46,.49],[9.74,.8,1.38,.42],
 [9.94,.59,1.31,.33],[10.07,.38,1.26,.23],[10.14,.19,1.23,.13],[10.16,.02,1.22,.023]];
 const caps=rows.map(([x,w,h,r],i)=>arch(x,h,w,r,[15,12,10,8,7,9,15,24,27,22][i]));
 // Across all finishes use the same surface normals, including along the glass seal.
 for(let i=0;i<caps.length;i++)for(let j=0;j<=18;j++){
  const a=caps[Math.max(i-1,0)][j],b=caps[Math.min(i+1,caps.length-1)][j];
  const [,w,h,r]=rows[i],v=caps[i][j],ny=(v[1]-h)/(r*r),nz=v[2]/(w*w);
  const nx=-((b[1]-a[1])*ny+(b[2]-a[2])*nz)/(b[0]-a[0]);
  const len=Math.hypot(nx,ny,nz);
  v.smooth=[nx/len,ny/len,nz/len];
 }
 const lower=rows.map(([x,w,h],i)=>{
  const f=Math.max(0,(i-12)/6),floor=.64+.56*f*f;
  return [[x,h,w],[x,1.02+(floor-.64)*.33,w],[x,.78+(floor-.64)*.76,w*.94],[x,floor,w*.77],[x,floor,-w*.77],[x,.78+(floor-.64)*.76,-w*.94],[x,1.02+(floor-.64)*.33,-w],[x,h,-w]];
 });
 for(let i=0;i<rows.length-1;i++){
  for(let j=0;j<18;j++){
   const edge=Math.min(j,17-j),a=caps[i],b=caps[i+1];
   let key=i<2?'roof':'body';
   if(i>=2&&i<8&&edge>=2)key=i===7?'face':'windshield';
   if(i>=2&&i<=7&&edge===1)key='face';
   if(i>=10&&i<=12&&edge>=1&&edge<=7)key=i===11&&edge>1&&edge<7?(tail?'red':'lamp'):'face';
   p.quad(key,a[j],a[j+1],b[j+1],b[j],j/18,1-(i-2)/5,(j+1)/18,1-(i-1)/5);
  }
  const a=lower[i],b=lower[i+1];
  for(let j=0;j<7;j++)p.quad(j===0||j===6?'body':'skirt',a[j],a[j+1],b[j+1],b[j]);
 }
 for(const s of [-1,1]){
  const pt=(i,t)=>{const [x,w,h]=rows[i];return [x,1.02+(h-1.02)*t,s*(w+.006)]};
  for(let i=0;i<12;i++){
   const a=.21+i*.032,b=a+.13*(1-i/12),c=.21+(i+1)*.032,d=c+.13*(1-(i+1)/12);
   p.quad('stripe',pt(i,a),pt(i,b),pt(i+1,d),pt(i+1,c));
  }
 }
 p.box('skirt',10.155,1.215,0,.025,.071,.045);
}
