// Coordinates are metres east/north. A positive tangent angle turns north.
export const pathKinds=['mono','hang','boat','ship'],pointLimit=32;
export const isRail=k=>k==='mono'||k==='hang';
export const rideCount=n=>n===3||n===4?n:2;
// A 34/50/66 m platform plus a metre of track at either end.
export const stationSpan=n=>36+16*(rideCount(n)-2);
export const rideCars=(kind,count)=>isRail(kind)&&rideCount(count)>2?{count}:{};
export const margin=k=>isRail(k)?10:k==='ship'?32:15;
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const mod=(x,n)=>((x%n)+n)%n;
export function customRide(kind,points,loop,count){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2;
  return {kind,x,y,turn:0,points,loop,...rideCars(kind,count)};
}
export function pathBounds(r){
  const w=margin(r.kind);
  return {cx:r.x,cy:r.y,angle:0,hx:w+Math.max(...r.points.map(p=>Math.abs(p[0]-r.x))),hy:w+Math.max(...r.points.map(p=>Math.abs(p[1]-r.y)))};
}
function position(section,d){
  const {x,y,a,k}=section,b=a+k*d;
  return k?{x:x+(Math.sin(b)-Math.sin(a))/k,y:y+(Math.cos(a)-Math.cos(b))/k,a:b}:
    {x:x+d*Math.cos(a),y:y+d*Math.sin(a),a};
}
// Tangent fillets keep the swept waterway from folding over itself. Exact arc
// lengths are used for trains and cameras, the polygon is only for rendering.
export function buildPath({kind,points,loop,count}){
  const span=stationSpan(count);
  const rail=isRail(kind),n=points.length,width=margin(kind),radius=rail?32:kind==='ship'?42:21;
  const bad=error=>({error});
  if(n<(loop?3:2))return bad(loop?'周回は3点以上。地図に点を追加してね。':'地図を順にタップして始点と終点を決めてね。');
  if(n>pointLimit)return bad('点は32個までです。');
  const segs=[];
  for(let i=0;i<n-(loop?0:1);i++){
    const [x,y]=points[i],[u,v]=points[(i+1)%n],len=Math.hypot(u-x,v-y);
    if(len<8)return bad((i+1)+'番目の点と次の点を離してね。');
    segs.push({x,y,a:Math.atan2(v-y,u-x),len,head:0,tail:0,angle:0});
  }
  for(let i=loop?0:1;i<segs.length;i++){
    const next=segs[i],prev=segs.at(i-1),a=turn(next.a-prev.a);
    if(Math.abs(a)<1e-7)continue;
    const cut=radius*Math.tan(Math.abs(a)/2);
    prev.tail=next.head=cut;prev.angle=a;
  }
  const parts=[],samples=[],straights=[];
  let length=0;
  function add(x,y,a,len,k,segment){
    if(len<1e-7)return;
    const part={x,y,a,len,k,s:length,segment};parts.push(part);
    if(!k){
      const last=straights.at(-1);
      if(last&&Math.abs(last.end-length)<1e-6)last.end+=len;
      else straights.push({start:length,end:length+len});
    }
    length+=len;
  }
  for(const [i,q] of segs.entries()){
    const d=q.len-q.head-q.tail;
    if(d<-.00001)return bad((i+1)+'番目の点と次の点をもっと離すか、曲がりをゆるくしてね。');
    const start=position({...q,k:0},q.head),end=position({...q,k:0},q.len-q.tail);
    add(start.x,start.y,q.a,d,0,i);
    if(q.angle)add(end.x,end.y,q.a,Math.abs(q.angle)*radius,Math.sign(q.angle)/radius,i);
  }
  if(length>4800)return bad('全長は4,800mまで。少し短くしてね。');
  const min=rail?2*span+4:width*2+6;
  if(length<min&&rail&&rideCount(count)>2)return bad(count+'両は全長'+min+'mから。あと'+Math.ceil(min-length)+'m伸ばすか、両数を減らしてね。');
  if(length<min)return bad('もう少し伸ばしてね。全長'+min+'mから作れます。');
  function at(s){
    const u=loop?mod(s,length):clamp(s,0,length);
    let lo=0,hi=parts.length;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(parts[mid].s<=u)lo=mid;else hi=mid;}
    return position(parts[lo],u-parts[lo].s);
  }
  const stops=[];
  if(rail&&!loop){
    const first=straights[0],last=straights.at(-1);
    const missing=[
      {i:0,dir:segs[0].a+Math.PI,meters:span-(first?.start===0?first.end:0)},
      {i:n-1,dir:segs.at(-1).a,meters:span-(last&&last.end>=length-.001?length-last.start:0)}
    ].filter(d=>d.meters>1e-6);
    if(missing.length){
      const hint=missing.map(d=>(d.i?'終点':'始点')+' あと'+Math.ceil(d.meters-1e-6)+'m').join('・');
      return {error:'駅の直線を矢印の方へ伸ばしてね。'+hint,missing};
    }
    stops.push(span/2,length-span/2);
  }else if(rail){
    if(!segs.at(-1).angle&&straights.length>1&&straights[0].start===0){
      straights[0].start=straights.pop().start-length;
    }
    const eligible=straights.filter(p=>p.end-p.start>=span).map(p=>mod((p.start+p.end)/2,length));
    if(!eligible.length)return bad('駅を置けるように、'+span+'m以上の直線を1か所作ってね。');
    stops.push(eligible[0]);
    const second=eligible.slice(1).sort((a,b)=>Math.abs(Math.abs(a-stops[0])-length/2)-Math.abs(Math.abs(b-stops[0])-length/2))[0];
    if(second!=null&&Math.min(Math.abs(second-stops[0]),length-Math.abs(second-stops[0]))>Math.max(55,span))stops.push(second);
    stops.sort((a,b)=>a-b);
  }
  for(const part of parts){
    const count=Math.ceil(part.len/4);
    for(let i=0;i<count;i++){
      const d=part.len*i/count;
      samples.push({...position(part,d),s:part.s+d,segment:part.segment,curve:!!part.k});
    }
  }
  samples.push({...at(length),s:length});
  // Only test distant sections, not the two sides of the same bend.
  const bins=new Map(),gap=width*2+3;
  for(const p of samples){
    const i=Math.floor(p.x/gap),j=Math.floor(p.y/gap);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      for(const q of bins.get(a+','+b)||[]){
        const d=p.s-q.s;
        if(Math.min(d,loop?length-d:Infinity)>gap*1.4&&Math.hypot(p.x-q.x,p.y-q.y)<gap)
          return bad('コースが交差するか近すぎます。点を移動してね。');
      }
    }
    const key=i+','+j;
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(p);
  }
  return {kind,rail,loop,length,parts,samples,width,stops,at,...(rail?{span,count:rideCount(count)}:{})};
}
export function routeMotion(path){
  const {length,loop,rail,stops,kind}=path;
  if(!rail){
    const run=length/(kind==='ship'?4:5),rest=kind==='ship'?9:5;
    return seconds=>{
      if(loop)return {s:mod(seconds/run,1)*length,dir:1,rotation:0};
      const t=mod(seconds,2*(run+rest)),dir=t<run+rest?1:-1,u=t%(run+rest);
      const f=.5-.5*Math.cos(Math.PI*Math.min(1,u/run));
      return {s:length*(dir>0?f:1-f),dir,rotation:(dir>0?0:Math.PI)+Math.PI*(.5-.5*Math.cos(Math.PI*Math.max(0,u-run)/rest))};
    };
  }
  let cycle=0;
  const legs=stops.map((s,i)=>{
    const next=stops[(i+1)%stops.length],delta=next-s+(loop&&next<=s?length:0);
    const run=Math.max(8,Math.abs(delta)/10+4),start=cycle;
    cycle+=run+4;
    return {s,start,run,delta};
  });
  return seconds=>{
    const t=mod(seconds,cycle),leg=legs.find(l=>t<l.start+l.run+4)||legs.at(-1);
    const u=t-leg.start,v=Math.max(0,u-4),{run,delta}=leg;
    const travel=v<4?v*v/8:v>run-4?run-4-(run-v)**2/8:v-2;
    return {s:leg.s+delta*travel/(run-4),dir:Math.sign(delta),door:clamp(Math.min(u,4-u)*1.5,0,1)};
  };
}
