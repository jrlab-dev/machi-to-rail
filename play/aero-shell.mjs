// 車体断面を前へ送りながら、上半円の中心と半径を滑らかに絞る。
// 上半分は直径2.94mのかまぼこ形。各断面は左右対称、X正方向が先頭。
export function aeroShell(p,cab,tail,style="standard"){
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
 // ガラスの上・下端に沿った断面。端ほど後ろに回り込ませ、前から見た窓尻を下げる。
 const rows=[[end,R,H,R],[5.22,1.47,2.79,1.51],[5.32,1.47,2.71,1.56],
 [5.39,1.47,2.62,1.61],[5.46,1.47,2.52,1.66],[5.56,1.47,2.43,1.67],
 [5.72,1.47,2.36,1.59],[6.07,1.46,2.29,1.43],[7.32,1.43,2.05,1.15],
 [8.63,1.28,1.76,.67],[8.92,1.22,1.65,.61],[9.16,1.14,1.56,.56],
 [9.42,1.015,1.46,.49],[9.57,.93,1.42,.45],[9.76,.8,1.36,.39],
 [9.94,.59,1.31,.33],[10.07,.38,1.26,.23],[10.14,.19,1.23,.13],[10.16,.02,1.22,.023]];
 const caps=rows.map(([x,w,h,r])=>arch(x,h,w,r));
 // 曲面上の窓枠を同じ頂点で共有。中央を高く保ち、両端を丸く閉じる。
 for(let j=0;j<=18;j++){
  const t=Math.abs(j-9)/9,s=Math.sign(j-9),z=Math.sin(t*Math.PI/2);
  const top=[7.56-2.23*t**2.6,3.19-.77*t**3.4,s*1.47*z];
  if(style==='gangway'){
   top[0]=5.84-.51*t;top[1]=4.08-1.66*(1-Math.cos(t*Math.PI/2));
  }
  if(style==='flat'){top[1]+=.44*(1-t*t);top[0]-=.25*(1-t);}
  if(style==='swept'){top[1]-=.24*(1-t);top[0]+=.10*(1-t);}
  const sill=[8.46-2.93*t**2.8,2.55-.27*t**2,s*z*(1.32+.15*t)];
  const mix=(a,b,u)=>a.map((v,k)=>v+(b[k]-v)*u);
  const start=caps[0][j],finish=caps[9][j];
  const rise=start[1]-top[1];
  for(let i=1;i<=3;i++){
   const u=[0,.32,.68,1][i];
   caps[i][j]=mix(start,top,u);caps[i][j][1]+=rise*(1-.45*t)*u*(1-u);
  }
  for(let i=4;i<=6;i++){
   caps[i][j]=mix(top,sill,(i-3)/3);
   if(t===1&&i<6)caps[i][j][0]=i===4?5.35:5.40;
  }
  for(let i=7;i<=8;i++)caps[i][j]=mix(sill,finish,i===7?.17:.60);
 }
 // 連結面と先端を固定し、長手方向の配分だけを変える。
 if(style==='flat'||style==='swept'){
  const short=style==='flat';
  for(const line of caps)for(const point of line){
   const f=(point[0]-end)/(10.16-end);
   point[0]+=(short?3.8:-3.25)*f*(1-f);
   point[1]+=(short?.50:-.69)*f*(1-f);
  }
 }
 for(let i=0;i<caps.length;i++)for(let j=0;j<=18;j++){
  const a=caps[Math.max(i-1,0)][j],b=caps[Math.min(i+1,caps.length-1)][j];
  const c=caps[i][Math.max(0,j-1)],d=caps[i][Math.min(18,j+1)];
  const [x,y,z]=b.map((v,k)=>v-a[k]),[u,v,w]=d.map((n,k)=>n-c[k]);
  const normal=[v*z-w*y,w*x-u*z,u*y-v*x],len=Math.hypot(...normal);
  caps[i][j].smooth=i===0?roofB[j].smooth:normal.map(n=>n/len);
 }
 for(let i=0;i<rows.length;i++)rows[i]=[caps[i][0][0],-caps[i][0][2],caps[i][0][1]];
 const lower=rows.map(([x,w,h],i)=>{
  const f=Math.max(0,(i-12)/6),floor=.64+.56*f*f;
  return [[x,h,w],[x,1.02+(floor-.64)*.33,w],[x,.78+(floor-.64)*.76,w*.94],[x,floor,w*.77],[x,floor,-w*.77],[x,.78+(floor-.64)*.76,-w*.94],[x,1.02+(floor-.64)*.33,-w],[x,h,-w]];
 });
 for(let i=0;i<rows.length-1;i++){
  for(let j=0;j<18;j++){
   const edge=Math.min(j,17-j),a=caps[i],b=caps[i+1];
   let key=i<3?'roof':'body',u=j/18,v=1-(i-3)/3,du=1/18,dv=1/3;
   if(i>=3&&i<6)key='windshield';
   if(i>=10&&i<13&&edge>=1&&edge<=7){
    key=tail?'red':'lamp';u=(j<9?8-edge:7-edge)/7;du=(j<9?-1:1)/7;
    v=1-(i-10)/3;
   }
   p.quad(key,a[j],a[j+1],b[j+1],b[j],u,v,u+du,v-dv);
  }
  const a=lower[i],b=lower[i+1];
  for(let j=0;j<7;j++)p.quad(j===0||j===6?'body':'skirt',a[j],a[j+1],b[j+1],b[j]);
 }
 for(const s of [-1,1]){
  const pt=(i,y)=>[rows[i][0],y,s*(rows[i][1]+.006)];
  const band=k=>{
    const t=(rows[k][0]-end)/(rows[12][0]-end);
    return [1.395-.14*t,1.632-.377*t];
   };
  for(let i=0;i<12;i++){
   const [a,b]=band(i),[c,d]=band(i+1);
   p.quad('stripe',pt(i,a),pt(i,b),pt(i+1,d),pt(i+1,c));
  }
 }
 p.box('body',10.155,1.215,0,.025,.071,.045);
}
