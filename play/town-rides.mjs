import {createPathEditor} from './ride-draw.mjs';
import {pathKinds,isRail} from './ride-path.mjs';
import * as T from 'three';
import {RIDES,rideRect,onWater} from './ride-catalog.mjs';
import {rideSite,suggestRide} from './ride-sites.mjs';

const $=id=>document.getElementById(id);
function controls(){
  $('editor').querySelector('.panel-title').insertAdjacentHTML('afterend',`
   <section id="ride-tools" hidden>
    <button id="ride-build">のりものを置く</button>
    <div id="ride-preview" hidden><strong></strong><p role="status"></p>
     <div><button id="ride-turn">↻ 回す</button><button id="ride-place">ここに置く</button><button id="ride-cancel">やめる</button></div>
    </div>
    <div id="ride-path" hidden><strong></strong><p role="status"></p>
      <div><button id="path-mode" aria-label="往復と周回を切り替える">⇄ 往復</button><button id="path-delete"></button><button id="path-back">1つ戻す</button></div>
      <div><button id="path-clear">引き直す</button><button id="path-save"></button><button id="path-cancel">やめる</button></div>
    </div>
   </section>`);
  document.body.insertAdjacentHTML('beforeend',`
   <dialog id="ride-menu" aria-labelledby="ride-heading">
    <div><h2 id="ride-heading">街ののりもの</h2><button id="ride-close" aria-label="閉じる">×</button></div>
    <p>駅や乗り場も一緒に置けます。各種類ひとつずつ。</p>
    <section></section>
   </dialog>`);
  $('camera-scroll').insertAdjacentHTML('afterbegin','<select id="ride-watch" aria-label="のりものに乗る" hidden></select>');
  $('stage').insertAdjacentHTML('beforeend',`<div id="ride-controls" hidden>
   <button id="ride-view">乗車視点</button><button id="ride-pause">一時停止</button><button id="ride-return">街に戻る</button></div>`);
  const css=document.createElement('style');
  css.textContent=`
  #stage.air-window{overflow:hidden}
  #stage.air-window::after{content:"";position:absolute;inset:-6% -4% -3%;pointer-events:none;border-radius:23% 23% 38% 38% / 37% 37% 20% 20%;box-shadow:inset 0 -10px 0 5px #64777b,inset 0 -14px 0 7px #213a40,0 0 0 30vw #203237}
  @media(max-width:600px){
   #camera-scroll:has(#ride-watch:not([hidden])) #traffic-picker{grid-row:1/span 2}
   #camera-scroll #ride-watch{min-height:37px;height:37px}
  }
  #ride-menu{width:min(490px,94vw);max-height:90dvh;overflow:auto;border:0;border-radius:18px;background:#fffcf5;color:#174840;padding:16px;box-sizing:border-box}
  #ride-menu::backdrop{background:#112e36a6}
  #ride-menu h2{font-size:19px;margin:0}
  #ride-menu>div,#ride-preview>div,#ride-controls:not([hidden]){display:flex;align-items:center;justify-content:space-between;gap:5px}
  #ride-menu>section{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  #ride-menu article{border-radius:12px;background:#e6f1e7;overflow:hidden;display:flex;flex-wrap:wrap;align-content:start}
  #ride-menu article:nth-child(3),#ride-menu article:nth-child(4){background:#e3f4fc}
  #ride-menu article:nth-child(5),#ride-menu article:nth-child(6){background:#f8edd2}
  #ride-menu article:nth-child(n+7){background:#e1f0f3}
  #ride-menu button,#ride-tools button,#ride-controls button{color:#15463f;background:#fffefa;border:1px solid #acc6bd;border-radius:9px;min-height:42px;padding:6px 9px;font-size:13px;font-weight:bold}
  #ride-menu button{flex:1;padding:5px}
  #ride-menu #ride-close{flex:0 0 44px;font-size:20px}
  #ride-menu [data-ride]{background:transparent;text-align:left;flex-basis:100%;padding:10px;border:0;line-height:1.5;font-size:clamp(12px,3.45vw,15px);min-height:74px}
  #ride-menu small{display:block;font-size:12px;font-weight:500;line-height:1.5;margin-top:3px}
  #ride-menu p,#ride-preview p{margin:6px 0 10px;font-size:13px;line-height:1.5}
  #ride-tools{margin-bottom:8px}
  #ride-tools #ride-build,#ride-tools #ride-place,#ride-menu [data-board],#camera-scroll #ride-watch{background:#176758;color:white;border-color:#176758}
  #ride-menu article button{min-width:0;white-space:normal}
  body:has(#ride-path:not([hidden])) #transport{display:none!important}
  #ride-menu [data-draw]{flex:1 0 100%;background:#fafffb;color:#11594e}
  #ride-path>div{display:flex;gap:5px;margin-top:6px}
  #ride-path button{flex:1;white-space:nowrap;padding:5px 3px;font-size:12px}
  #ride-tools #path-save,#ride-tools #path-mode[aria-pressed=true]{background:#176758;color:white}
  #ride-tools #ride-build{width:100%}
  #ride-path p{font-size:13px;line-height:1.45;margin:4px 0}
  #ride-path p.bad{color:#a23520}
  #ride-path button:disabled{opacity:.48}
  body:has(#ride-path:not([hidden])) #stage :is(#toast,#service-info,.stats){display:none!important}
  #editor:has(#ride-path:not([hidden])) .edit-history{display:none}
  #ride-menu article:has([data-draw]) [data-ride]{min-height:62px;padding:7px 9px}
  #ride-menu [data-draw]{min-height:38px}

  #ride-tools #ride-place{flex:1}
  #ride-tools #ride-place:disabled{opacity:.45}
  #ride-preview p.bad{color:#a63e28}
  #editor.ride-placing>:not(.panel-title):not(#ride-tools){display:none!important}
  #ride-controls{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);background:#153b39d9;z-index:8;border-radius:13px;padding:5px;white-space:nowrap}
  #stage:has(#ride-controls:not([hidden])) #toast{bottom:74px}
  #stage:has(#ride-controls:not([hidden])) #service-info{display:none!important}
  #camera-scroll #ride-watch{order:-1;width:145px;font-size:13px;border-radius:10px;min-height:42px}
  body.editing #ride-watch,body.customizing #ride-watch,#stage:has(#ride-controls:not([hidden])) .zoom{display:none!important}
  @media(hover:hover){#ride-menu button:hover,#ride-tools button:hover,#ride-controls button:hover{filter:brightness(.92);outline:2px solid #cf8726;outline-offset:-2px}}
  `;
  document.head.append(css);
}
export function createTownRides({scene,kit,current,move,scale,clearTools,commit,watch,say,inReplay}){
  controls();
  const entries=new Map(),menu=$('ride-menu'),editor=$('editor'),picker=$('ride-watch'),panel=$('ride-preview');
  const ghost=new T.Group(),mat=new T.MeshBasicMaterial({transparent:true,opacity:.53,depthTest:false});
  const box=new T.Mesh(new T.BoxGeometry(),mat),tip=new T.Mesh(new T.ConeGeometry(1,2,3),new T.MeshBasicMaterial({color:0xffffdd,depthTest:false,transparent:true}));
  box.renderOrder=100;tip.renderOrder=101;tip.rotation.z=-Math.PI/2;
  ghost.add(box,tip);scene.add(ghost);ghost.visible=false;
  let draft,inspect,focus=null,aboard=false,paused=false,elapsed=0,owner;
  const buttons=$('ride-controls');
  const paths=createPathEditor({scene,scale,save,cancel});
  function exit(){
    $('stage').classList.remove('air-window');
    if(focus){
      $('view-name').textContent='街全体';
      if(!inReplay()&&!current().rails.length)$('play').textContent='乗る';
    }
    focus=null;aboard=false;paused=false;buttons.hidden=true;picker.value='';
  }
  function cancel(){
    if(draft){
      const old=entries.get(draft.kind);if(old?.model)old.model.root.visible=true;
    }
    paths.close();draft=inspect=null;ghost.visible=false;panel.hidden=true;$('ride-build').hidden=false;
    editor.classList.remove('ride-placing');
    if(menu.open)menu.close();
  }
  function leave(){cancel();exit();}
  function choices(){
    const list=current().rides||[];
    const problem=list.some(r=>entries.get(r.kind)?.error);
    $('ride-build').textContent='のりものを置く　'+list.length+' / 8'+(problem?'　要確認':'');
    picker.replaceChildren(new Option('のりものに乗る',''));
    for(const {kind} of list)if(entries.get(kind)?.model)picker.add(new Option(RIDES[kind][0],kind));
    const wasHidden=picker.hidden;
    picker.hidden=picker.length===1;
    if(!picker.hidden&&picker.parentNode.firstChild!==picker)picker.parentNode.prepend(picker);
    if(wasHidden&&!picker.hidden)requestAnimationFrame(()=>$('camera-scroll').scrollLeft=0);picker.value=focus||'';
  }
  async function load(entry,ride,water,path){
    try{
      const {makeRide}=await import('./ride-models.mjs');
      if(entries.get(ride.kind)!==entry)return;
      const model=await makeRide(ride.kind,water,path);
      if(entries.get(ride.kind)!==entry){model.dispose();return;}
      entry.model=model;
      if(!path){model.root.position.set(ride.x,0,-ride.y);model.root.rotation.y=ride.turn*Math.PI/2;}
      model.root.visible=draft?.kind!==ride.kind;scene.add(model.root);
    }catch(e){
      if(entries.get(ride.kind)!==entry)return;
      console.error(e);entry.error='読込失敗・置き直してね';entry.key=null;
      say(RIDES[ride.kind][0]+'を読み込めませんでした。',true);
    }
    choices();if(menu.open)fillMenu();
  }
  function sync(enabled){
    leave();$('ride-tools').hidden=!enabled;
    const town=current(),list=enabled?town.rides||[]:[];
    if(owner!==town){elapsed=0;paused=false;owner=town;}
    const check=list.length&&rideSite(town,kit);
    const tall=list.filter(r=>['rope','cable','mono','hang'].includes(r.kind));
    for(const [kind,entry] of entries)if(!list.some(r=>r.kind===kind)){entry.model?.dispose();entries.delete(kind);}
    for(const r of list){
      const {error,water,path}=check(r),wide=(r.kind==='mono'||r.kind==='hang')&&!check(r,tall,true).error;
      const key=JSON.stringify([r,error,water,path?.level,path?.supports?.map(p=>[p.s,p.base])]);
      const old=entries.get(r.kind);if(old?.key===key){old.wide=wide;continue;}
      old?.model?.dispose();
      const entry={key,error,wide};entries.set(r.kind,entry);
      if(!error)load(entry,r,water,path);
    }
    choices();
  }
  function preview(){
    const [label,,w,h]=RIDES[draft.kind],{water,error}=inspect(draft);
    const note=panel.querySelector('p');
    panel.querySelector('strong').textContent=label+'　'+['→','↑','←','↓'][draft.turn];
    note.textContent=error||((onWater(draft.kind)?water?'海に置きます。':'湖も作ります。':'')+'地面をタップして場所を変えられます。');
    note.classList.toggle('bad',!!error);$('ride-place').disabled=!!error;
    ghost.visible=true;ghost.position.set(draft.x,1,-draft.y);ghost.rotation.y=draft.turn*Math.PI/2;
    box.scale.set(2*w,.4,2*h);mat.color.set(error?0xe04235:0x078d69);
    tip.position.set(.62*w,1,0);tip.scale.setScalar(Math.min(w*.22,h*.6));
  }
  function begin(kind,draw=false){
    leave();clearTools();$('toast').classList.add('toast-away');
    const existing=current().rides?.find(r=>r.kind===kind);
    draft=draw?{kind}:suggestRide(current(),kit,kind);inspect=rideSite(current(),kit);
    const old=entries.get(kind);if(old?.model)old.model.root.visible=false;
    panel.hidden=false;$('ride-build').hidden=true;editor.classList.add('ride-placing');editor.scrollTop=0;
    if(draw){
      panel.hidden=true;
      move(existing||suggestRide(current(),kit,kind),true);
      paths.open(kind,existing,inspect);return;
    }
    move(draft);preview();
  }
  function save(kind,ride){
    cancel();
    commit(t=>{
      const next=(t.rides||[]).filter(r=>r.kind!==kind);
      if(ride)next.push(ride);
      if(next.length)t.rides=next;else delete t.rides;
    },RIDES[kind][0]+(ride?'を置きました。編集を閉じると動きます。':'を片づけました。'));
    if(ride)move(ride);
  }
  function viewLabel(){
    $('stage').classList.toggle('air-window',aboard&&(focus==='plane'||focus==='heli'));
    if(!inReplay()&&!current().rails.length)$('play').textContent='降りる';
    $('view-name').textContent=RIDES[focus][0]+(aboard?'・乗車':'・追跡');
    $('ride-view').textContent=aboard?'外から見る':'乗車視点';
    $('ride-pause').textContent=paused?'再開':'一時停止';
  }
  function board(kind){
    if(!entries.get(kind)?.model)return;
    cancel();watch();focus=kind;picker.value=kind;buttons.hidden=false;$('toast').classList.add('toast-away');$('ride-pause').hidden=inReplay();viewLabel();
  }
  function fillMenu(){
    const list=menu.querySelector('section');list.replaceChildren();
    for(const [kind,[label,hint]] of Object.entries(RIDES)){
      const e=entries.get(kind),row=document.createElement('article');
      const add=(attr,text,fn)=>{
        const b=document.createElement('button');b.dataset[attr]=kind;b.textContent=text;b.onclick=fn;row.append(b);return b;
      };
      const custom=!!current().rides?.find(r=>r.kind===kind)?.points;
      const b=add('ride',label,()=>begin(kind,custom)),info=document.createElement('small');
      info.textContent=e?e.error?'要移動・'+e.error:e.model?(custom?'自作コース・タップで編集':'配置済み・タップで移動'):'読み込み中…':hint;
      b.append(info);
      if(pathKinds.includes(kind))add('draw',(isRail(kind)?'軌道':'航路')+(custom?'を編集':'を自分で引く'),()=>begin(kind,true));
      if(e){
        if(e.model)add('board','乗る',()=>board(kind));
        add('remove','撤去',()=>save(kind,null));
      }
      list.append(row);
    }
  }
  $('ride-build').onclick=()=>{fillMenu();menu.showModal()};
  $('ride-close').onclick=()=>menu.close();
  $('ride-turn').onclick=()=>{draft.turn=(draft.turn+1)%4;preview()};
  $('ride-cancel').onclick=cancel;
  $('ride-place').onclick=()=>{if(draft&&!inspect(draft).error)save(draft.kind,draft)};
  $('ride-view').onclick=()=>{aboard=!aboard;viewLabel()};
  $('ride-pause').onclick=()=>{paused=!paused;viewLabel()};
  $('ride-return').onclick=exit;
  picker.onchange=()=>picker.value?board(picker.value):exit();
  function tap(x,y){
    if(!draft)return false;
    if(paths.tap(x,y))return true;
    draft.x=Math.round(x);draft.y=Math.round(y);preview();return true;
  }
  function warning(){
    const blocked=[...entries].filter(([,entry])=>entry.error).map(([k])=>RIDES[k][0]);
    return blocked.length?blocked.join('・')+' は休止中です。「もどす」か「のりものを置く」で場所を変えてね。':'';
  }
  function play(){
    if(!entries.size)return false;
    if(focus)exit();
    else if(picker.length>1)board(picker.options[1].value);
    else say('のりものの置き場所と読み込みを確認してね。');
    return true;
  }
  const eye=new T.Vector3(),aim=new T.Vector3();
  function update(camera,dt,phase,hidden,replayTime){
    paths.rescale();
    if(!entries.size)return;
    if(!paused&&replayTime==null)elapsed+=dt;
    for(const [kind,{model,wide}] of entries){
      if(!model)continue;
      const {root,step}=model;
      root.visible=!hidden&&draft?.kind!==kind;
      if(!root.visible)continue;
      const close=kind===focus||(!focus&&camera.position.distanceToSquared(root.position)<150**2);
      const {x,y,z,a,d,front,cab,grade=0}=step(replayTime??elapsed,phase,close);
      if(kind!==focus)continue;
      const c=Math.cos(a),s=Math.sin(a),dist=d*Math.max(1,.94/camera.aspect);
      if(aboard&&cab){
        eye.set(cab.x,y+.7,-cab.y);aim.set(cab.x+20*Math.cos(cab.a),y-.7,-cab.y-20*Math.sin(cab.a));
      }else if(aboard){
        eye.set(x+c*front,y+1+grade*front,z-s*front);aim.set(x+c*(front+20),eye.y+grade*16-2,z-s*(front+20));
      }else{
        if(kind==='hang'||kind==='mono'){
          const side=-1;
          // Keep the sight line inside the reserved strip even between towers.
          const portrait=Math.min(1.6,Math.max(1,1/camera.aspect));
          const back=wide?21*portrait:20,offset=side*(wide?26:9.6),angle=cab?a:0;
          eye.set(x-back*Math.cos(angle)+offset*Math.sin(angle),y+(wide?15:28)*portrait,z+back*Math.sin(angle)+offset*Math.cos(angle));
        }else eye.set(x+dist*(s*.84-c*.52),y+dist*.43,z+dist*(c*.84+s*.52));
        aim.set(x,y,z);
      }
      camera.position.copy(root.localToWorld(eye));camera.lookAt(root.localToWorld(aim));
      camera.near=.12;camera.fov=aboard?65:49;camera.updateProjectionMatrix();
    }
  }
  return {sync,leave,exit,tap,play,update,warning,riding:()=>!!focus,drawing:()=>!!draft&&!$('ride-path').hidden,time:()=>elapsed,running:()=>!paused&&picker.length>1};
}
