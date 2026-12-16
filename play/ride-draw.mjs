import * as T from 'three';
import {customRide,pointLimit,isRail,rideCount} from './ride-path.mjs';
import {RIDES} from './ride-catalog.mjs';
const $=id=>document.getElementById(id);
const gap=(x,y,p)=>Math.hypot(x-p[0],y-p[1]);
function closest(x,y,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.min(1,Math.max(0,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);
}
function overlay(scene){
  const group=new T.Group(),pose=new T.Object3D(),color=new T.Color();
  scene.add(group);
  function batch(geometry,max,order,opacity=1){
    const m=new T.MeshBasicMaterial({transparent:true,opacity,depthTest:false,depthWrite:false});
    const b=new T.InstancedMesh(geometry,m,max);b.frustumCulled=false;b.renderOrder=order;b.count=0;group.add(b);
    return (x,y,w,d,a,c)=>{
      if(b.count>=max)return;
      pose.position.set(x,0,-y);pose.rotation.y=a;pose.scale.set(w,.5,d);pose.updateMatrix();
      b.setMatrixAt(b.count,pose.matrix);b.setColorAt(b.count++,color.set(c));
    };
  }
  const box=new T.BoxGeometry(),dot=new T.CylinderGeometry(.5,.5,1,24);
  const edge=batch(box,1360,111),line=batch(box,1360,112),pin=batch(dot,80,115);
  const fill=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.30,depthTest:false,depthWrite:false}));
  fill.renderOrder=110;group.add(fill);
  function band(path,tint){
    fill.visible=!!path;
    if(!path)return;
    const pos=[],index=[],w=path.width;
    path.samples.forEach(({x,y,a},i)=>{
      const j=i*2;
      for(const k of [-w,w])pos.push(x-k*Math.sin(a),0,-y-k*Math.cos(a));
      if(i)index.push(j-2,j-1,j,j-1,j,j+1);
    });
    if(!path.rail&&!path.loop)for(const sign of [-1,1]){
      const p=sign===1?path.samples.at(-1):path.samples[0],j=pos.length/3;
      pos.push(p.x,0,-p.y);
      for(let i=0;i<=24;i++){
        const a=p.a+sign*Math.PI/2-i*Math.PI/24;
        pos.push(p.x+w*Math.cos(a),0,-p.y-w*Math.sin(a));
        if(i)index.push(j,j+i,j+i+1);
      }
    }
    fill.geometry.dispose();fill.geometry=new T.BufferGeometry();
    fill.geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));fill.geometry.setIndex(index);
    fill.material.color.set(tint);
  }
  const platform=batch(box,4,113),mark=batch(dot,80,114);
  function draw(points,loop,result,index,scale){
    group.visible=true;
    for(const b of group.children)if(b.isInstancedMesh)b.count=0;
    const path=result.path,c=result.pending?'#38758a':result.error?'#be3c2e':result.water?'#074787':'#056757';
    band(path,c);
    const track=path?.samples||points.concat(loop&&points.length?[points[0]]:[]).map(([x,y])=>({x,y}));
    for(let i=1;i<track.length;i++){
      const p=track[i-1],q=track[i],x=(p.x+q.x)/2,y=(p.y+q.y)/2;
      const a=Math.atan2(q.y-p.y,q.x-p.x),l=Math.hypot(q.x-p.x,q.y-p.y);
      edge(x,y,l+.3,Math.max(1.1,scale*7),a,'#f7fff4');
      line(x,y,l+.24,Math.max(.8,scale*4),a,c);
    }
    for(const s of path?.stops||[]){
      const {x,y,a}=path.at(s);
      platform(x,y,path.span-2,Math.max(6,scale*9),a,'#fff9dc');
      platform(x,y,path.span-5,Math.max(3,scale*5),a,'#c3751e');
    }
    for(const {i,dir} of result.missing||[]){
      const [x,y]=points[i],dx=scale*Math.cos(dir),dy=scale*Math.sin(dir);
      for(const [w,color] of [[7,'#fffdf4'],[4,'#c33d20']]){
        line(x+dx*23,y+dy*23,scale*26,scale*w,dir,color);
        for(const a of [dir+.68,dir-.68])
          line(x+dx*36-scale*6*Math.cos(a),y+dy*36-scale*6*Math.sin(a),scale*14,scale*w,a,color);
      }
      mark(x,y,scale*29,scale*29,0,'#e65431');
    }
    points.forEach(([x,y],i)=>{
      const d=scale*(i===index?23:17);
      mark(x,y,d+4,d+4,0,'#fffdf4');
      pin(x,y,d,d,0,i===index?'#f49724':i===0?'#185467':'#183f39');
    });
    if(result.spot){
      const {x,y}=result.spot;mark(x,y,scale*27,scale*27,0,'#ffceb8');pin(x,y,scale*18,scale*18,0,'#e23d1e');
    }
    for(const b of group.children){
      if(!b.isInstancedMesh)continue;
      b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true;
    }
  }
  return {draw,hide(){group.visible=false;}};
}
export function createPathEditor({scene,scale,save,cancel}){
  const panel=$('ride-path');
  let current=null,selected=-1,history=[],check,ink,result,zoom;
  const note=panel.querySelector('p'),title=panel.querySelector('strong');
  function refresh(){
    const {kind,points,loop}=current,n=points.length;
    $('path-count').hidden=!isRail(kind);
    $('path-count').value=rideCount(current.count);
    result=check(current);
    result.pending=n<(loop?3:2);
    const label=isRail(kind)?'軌道':'航路';
    title.textContent=RIDES[kind][0]+' · '+n+'点'+(result.path?' · '+Math.round(result.path.length)+'m':'');
    note.classList.toggle('bad',!!result.error&&!result.pending&&selected<0);
    note.textContent=selected>=0?(selected+1)+'番の点を移す場所をタップ。もう一度押すと解除。':
      n===0?(loop?'地図を順に3か所以上タップ。最後は自動でつながるよ。':'地図を順にタップ。空いた所をドラッグすると地図が動くよ。'):
      result.pending?(loop?'あと'+(3-n)+'点で周回。最後は自動でつながるよ。':'次の点を地図に置いてね。'):
      result.error||(isRail(kind)?'金色は駅。':result.water?'水面を航行。':'水路も作ります。')+'地図で延長、直線で点を追加。点はドラッグか、点→移動先の順に押す。';
    $('path-mode').setAttribute('aria-pressed',String(loop));
    $('path-return').setAttribute('aria-pressed',String(!loop));
    $('path-delete').textContent=selected<0?'末尾を消す':'この点を消す';
    $('path-delete').disabled=!n;$('path-clear').disabled=!n;$('path-back').disabled=!history.length;
    $('path-save').textContent=label+'を完成';$('path-save').disabled=!!result.error;
    zoom=scale();ink.draw(points,loop,result,selected,zoom);
  }
  function change(points,loop=current.loop,count=current.count){
    history.push(current);if(history.length>64)history.shift();
    current=customRide(current.kind,points,loop,count);selected=-1;refresh();
  }
  function open(kind,existing,inspect){
    ink??=overlay(scene);check=inspect;
    current=existing?.points?existing:{kind,points:[],loop:false,count:existing?.count};
    selected=-1;history=[];panel.hidden=false;refresh();
  }
  function close(){current=null;panel.hidden=true;ink?.hide();history=[];check=result=null;}
  function tap(x,y){
    if(!current)return false;
    const points=current.points.slice(),point=[Math.round(x),Math.round(y)],tol=Math.max(2,scale()*13);
    if(selected>=0){
      if(gap(x,y,points[selected])<=tol*.5){selected=-1;refresh();return true;}
      points[selected]=point;change(points);return true;
    }
    const hit=points.findIndex(p=>gap(x,y,p)<=tol);
    if(hit>=0){selected=hit;refresh();return true;}
    const samples=result.path?.samples;
    let best=tol*.76,insert=points.length,corner=-1;
    if(samples){
      for(let i=1;i<samples.length;i++){
        const a=samples[i-1],b=samples[i],d=closest(x,y,[a.x,a.y],[b.x,b.y]);
        if(d<best){best=d;insert=a.segment+1;corner=a.curve?insert%points.length:-1;}
      }
      if(corner>=0){selected=corner;refresh();return true;}
    }
    if(points.length>=pointLimit){note.textContent='点は32個まで。点を選んで動かすか、消してね。';return true;}
    if(!samples)for(let i=1;i<points.length+(current.loop?1:0);i++){
      const d=closest(x,y,points[i-1],points[i%points.length]);
      if(d<best){best=d;insert=i;}
    }
    points.splice(insert,0,point);change(points);return true;
  }
  function grab([x,y],ground){
    if(!current)return;
    const before=current,prev=selected,tol=scale()*16;
    let i=-1,best=tol;
    before.points.forEach((p,j)=>{const d=gap(x,y,p);if(d<best){i=j;best=d;}});
    if(i<0)return;
    let preview=before;
    function move(e){
      if(current!==preview)return;
      const at=ground(e);if(!at)return;
      const points=before.points.slice();
      points[i]=before.points[i].map((v,j)=>Math.round(v+at[j]-[x,y][j]));
      current=preview=customRide(before.kind,points,before.loop,before.count);
      selected=-1;refresh();
    }
    return {move,end(e,commit){
      if(current!==preview)return;
      if(commit)move(e);
      const points=preview.points;
      current=before;selected=prev;
      if(commit&&gap(...points[i],before.points[i]))change(points);
      else if(preview!==before)refresh();
    }};
  }
  $('path-count').onchange=e=>change(current.points,current.loop,Number(e.target.value));
  $('path-mode').onclick=()=>{if(!current.loop)change(current.points,true);};
  $('path-return').onclick=()=>{if(current.loop)change(current.points,false);};
  $('path-delete').onclick=()=>change(current.points.filter((p,i)=>i!==(selected<0?current.points.length-1:selected)));
  $('path-back').onclick=()=>{if(history.length){current=history.pop();selected=-1;refresh();}};
  $('path-clear').onclick=()=>change([]);
  $('path-save').onclick=()=>{if(current&&!check(current).error)save(current.kind,current);};
  $('path-cancel').onclick=cancel;
  function rescale(){
    if(current&&Math.abs(zoom-scale())>.03*zoom){
      zoom=scale();ink.draw(current.points,current.loop,result,selected,zoom);
    }
  }
  return {open,close,tap,grab,rescale};
}
