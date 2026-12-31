export const stations=[["西海岸空港", 191, 636], ["サンフランシスコ", 285, 463], ["ロッキー山脈", 549, 407], ["大平原", 815, 568], ["シカゴ", 1112, 478], ["ニューヨーク", 1324, 661], ["東海岸空港", 1333, 841], ["ロサンゼルス", 321, 911], ["ラスベガス", 488, 766], ["グランドキャニオン", 728, 862], ["ミシシッピ川", 1026, 935], ["フロリダ", 1226, 1100], ["坂の上", 308, 309], ["雪山展望台", 637, 261], ["湖畔公園", 1248, 413], ["女神の港", 1443, 603], ["映画村", 228, 821], ["峡谷展望台", 642, 1030], ["湿地公園", 1350, 1215]];
export const lines=[["A", "大陸横断特急", "#ad282d", [0, 1, 2, 3, 4, 5, 6]], ["B", "南部観光列車", "#124b9f", [0, 7, 8, 9, 10, 11, 6]], ["C", "山岳急行", "#007459", [8, 2, 13]], ["D", "大河線", "#783695", [4, 10]], ["E", "貨物専用線", "#494e50", [3, 10]], ["F", "坂道ケーブルカー", "#985110", [1, 12]], ["G", "映画村トラム", "#985110", [7, 16]], ["H", "峡谷の蒸気列車", "#985110", [9, 17]], ["J", "湖畔の高架電車", "#985110", [4, 14]], ["K", "地下鉄", "#985110", [5, 15]], ["L", "湿地モノレール", "#985110", [11, 18]]];
export const bends={"0,1": [[165, 552], [265, 539]], "1,2": [[391, 368], [439, 410]], "2,3": [[692, 332], [718, 517]], "3,4": [[950, 577], [991, 462]], "4,5": [[1212, 481], [1207, 634]], "0,7": [[153, 723], [323, 738]], "7,8": [[444, 925]], "8,9": [[515, 877]], "9,10": [[871, 827], [884, 947]], "10,11": [[1170, 965]], "11,6": [[1358, 992]], "8,2": [[389, 635], [588, 577], [416, 506]], "2,13": [[468, 348], [651, 320]], "4,10": [[1150, 671], [936, 768]], "3,10": [[891, 648], [932, 813], [936, 893]]};
export const coast=[[170, 185], [545, 171], [870, 199], [1170, 168], [1360, 216], [1530, 174], [1504, 446], [1460, 557], [1533, 596], [1390, 823], [1408, 944], [1315, 1050], [1425, 1300], [1276, 1295], [1130, 1135], [976, 1195], [870, 1290], [718, 1190], [524, 1200], [293, 1120], [163, 956], [87, 685], [161, 575], [68, 428], [102, 190], [170, 185]];
export const lakes=[[981, 256, 106, 44], [1064, 348, 35, 82], [1151, 284, 44, 68], [1233, 358, 61, 25], [1324, 311, 57, 26]];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function cut(p,n=3){
 for(let k=0;k<n;k++){
  let out=[p[0]];
  for(let i=1;i<p.length;i++)for(let t of [.25,.75])out.push(p[i].map((v,j)=>v*t+(1-t)*p[i-1][j]));
  out.push(p.at(-1));p=out;
 }
 return p;
}
export const heights=[15,16,61,14,18,17,15,15,21,43,16,15,32,105,20,11,14,41,14];
const offsets=[0,0,7,7,0,0,0,0,7,-10,0];
// Station endpoints for secondary platforms, separated from the main tracks
const shift={'1,0':[0,21],'1,6':[0,22],'2,8':[0,-15],'2,2':[0,-14],'3,4':[0,14],'3,10':[0,-16],'4,3':[8,13],'4,10':[-26,-17],'5,1':[0,-13],'6,7':[-12,-6],'7,9':[-5,13],'8,4':[12,-7],'9,5':[8,-10],'10,11':[12,7]};
export const routes=lines.map(([id,name,color,stops],i)=>{
 let pts=[],marks=[0],len=0;
 const point=j=>stations[j].slice(1).map((v,k)=>v+(shift[i+','+j]?.[k]||0));
 for(let j=1;j<stops.length;j++){
  const a=stops[j-1],b=stops[j];
  const path=cut([point(a),...bends[a+','+b]||[],point(b)],4);
  const arc=[0];
  for(let k=1;k<path.length;k++)arc.push(arc[k-1]+Math.hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]));
  for(let k=0;k<path.length;k++){
   if(k===0&&j>1)continue;
   const t=arc[k]/arc.at(-1);
   let y=heights[a]+(heights[b]-heights[a])*t*t*(3-2*t)+offsets[i];
   if(i===9)y=-17;
   pts.push([...path[k],y,len+arc[k]]);
  }
  len+=arc.at(-1);marks.push(len);
 }
 function at(s){
  s=clamp(s,0,len);
  let l=0,h=pts.length-1;
  while(h-l>1){let m=(l+h)>>1;if(pts[m][3]<s)l=m;else h=m}
  let [x,z,y,d]=pts[l],[u,v,w,e]=pts[h],t=(s-d)/(e-d);
  return {x:x+(u-x)*t,z:z+(v-z)*t,y:y+(w-y)*t,yaw:Math.atan2(x-u,z-v)};
 }
 return {id,name,color,stops,len,marks,at};
});
export function itinerary(a,b){
 const queue=[[a,[]]],seen=new Set([a]);
 for(const [s,legs] of queue){
  if(s===b)return legs;
  for(const r of routes)if(r.id!=='E'&&r.stops.includes(s))for(const t of r.stops)if(!seen.has(t)){
   seen.add(t);queue.push([t,[...legs,[r.id,s,t]]]);
  }
 }
}
export function landing(s){
 if(s===0||s===6)return s===0?[211,11,601]:[1284,11,802];
 const [,x,z]=stations[s];return [x,heights[s]+20,z];
}
