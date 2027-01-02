import {speakerOutput} from './speaker-output.mjs';
import {visitChild} from './child-visits.mjs?v=child-visits-1';
import {detailGate} from './crossing-lens.mjs?v=field-1';
import * as T from 'three';
import {makeGate,presets,options,sounds,strike} from './crossing-kit.mjs?v=field-1';
import {consist,landscape,motor,traffic,setTrainWindowLights} from './crossing-scene.mjs?v=depart-1';
import {layout,service} from './crossing-run.mjs?v=depart-1';
import {readLibrary} from './train-library.mjs?v=rail-90';
import {designFor,normalizeDesign,DESIGN_PRESETS} from './train-design.mjs?v=rail-90';
import {TRAIN_TYPES,isMonorail} from './train-types.mjs?v=rail-90';
import {crossingAudibility} from './crossing-audibility.mjs?v=rail-90';
import {startHorn} from './cab-horn.mjs?v=steam-sound-1';
import {setupAdventure} from './adventure.mjs?v=adventure-1';
import {destinationURL} from './adventure-record.mjs?v=adventure-1';
import {createCrossingWatch} from './adventure-watch.mjs?v=adventure-1';

const $=s=>document.querySelector(s),canvas=$('canvas'),panel=$('section');
const send=(action,value)=>window.dispatchEvent(new CustomEvent('rail-crossing',{detail:{action,value}}));
let message;
function say(text,ms=2300){
 clearTimeout(message);$('#toast').textContent=text;$('#toast').hidden=false;
 message=setTimeout(()=>$('#toast').hidden=true,ms);
}
function read(key,fallback){return JSON.parse(localStorage.getItem(key)??JSON.stringify(fallback));}
const worksKey='rail-crossing-works-v1',recordKey='rail-crossing-book-v1',prefKey='rail-crossing-sounds-v1';
let works=[],prefs={},book={kind:[],sound:[],train:[],total:0,best:0},blocked=false;
function write(key,data){
 try{if(blocked)throw Error();localStorage.setItem(key,JSON.stringify(data));return true;}
 catch{say('ほぞんできません。あきようりょうを みてね');return false;}
}
function readWorks(){
 const list=read(worksKey,[]);
 if(!Array.isArray(list)||list.some(v=>!v||!presets[v.kind]||!sounds[v.sound]||typeof v.name!=='string'))throw Error();
 return list;
}
// 街の保存庫を読むだけ。庫がまだ無い端末では作らず、昔の保存場所を読む。
function savedTrains(){
 return new Promise(resolve=>{
  const old=()=>resolve(localStorage),timer=setTimeout(old,3000);
  const done=value=>{clearTimeout(timer);resolve(value);};
  try{
   const opening=indexedDB.open('machi-rail-works');
   opening.onupgradeneeded=()=>opening.transaction.abort();
   opening.onerror=e=>{e.preventDefault();done(localStorage);};
   opening.onsuccess=()=>{
    const db=opening.result;db.onversionchange=()=>db.close();
    try{
     const store=db.transaction('works').objectStore('works'),keys=['revision','rail-train-library-v2','rail-train-library-v1'],rows=keys.map(k=>store.get(k));
     rows[0].transaction.oncomplete=()=>{db.close();done(rows[0].result===undefined?localStorage:{getItem:k=>rows[keys.indexOf(k)]?.result??null});};
     rows[0].transaction.onabort=()=>{db.close();done(localStorage);};
    }catch{db.close();done(localStorage);}
   };
  }catch{done(localStorage);}
 });
}
const fleet=['original','tram','limited-classic','express-retro','steam','freight'].map(type=>({type,design:designFor({train:type})}));
fleet[0].design=normalizeDesign(DESIGN_PRESETS[5]);
try{fleet.push(...readLibrary(await savedTrains()).filter(v=>!isMonorail(v.type)));}catch{say('ほぞんした でんしゃを よめません');}
try{
 works=readWorks();prefs=read(prefKey,{});
 const saved=read(recordKey,book);
 if(!['kind','sound','train'].every(k=>Array.isArray(saved[k]))||!prefs||typeof prefs!=='object')throw Error();
 book=saved;
}catch{blocked=true;say('ほぞんを よめません。もとのさくひんを まもります');}
function collect(key,value){
 if(book[key].includes(value))return;
 book[key].push(value);write(recordKey,book);
}
const all=()=>[...presets,...works];
// Values stay in storage order. Only the presentation order changes.
const ordered=()=>[...presets.slice(8).map(x=>x.kind),...presets.slice(0,8).map(x=>x.kind),...works.map((_,i)=>presets.length+i)];
function group(select,label,ids,option){
 if(!ids.length)return;
 const g=document.createElement('optgroup');g.label=label;
 for(const i of ids)g.append(new Option(option(i),i));
 select.append(g);
}
function refreshChoices(i){
 const select=$('#kind');select.replaceChildren();
 group(select,'実物をお手本に',presets.slice(8).map(x=>x.kind),j=>'実例 '+presets[j].name);
 group(select,'オリジナル',presets.slice(0,8).map(x=>x.kind),j=>'創作 '+presets[j].name);
 group(select,'工房の作品',works.map((_,j)=>presets.length+j),j=>'★ '+works[j-presets.length].name);
 select.value=i;
}
let shortWait=false,trainChosen=false;
try{shortWait=read('rail-crossing-wait-v1','normal')==='short';}catch{}
// The child sends the train. While one is on its way, a press books the next one.
const departButton=$('#depart');
let queued=false;
departButton.onclick=()=>{
 if(!run||manual||work)return;
 if(run.depart())departed();
 else{queued=true;say('つぎの でんしゃも よんだよ',1300);}
};
function departed(){
 send('depart');say('🚃 しゅっぱつ しんこう！',1500);
 if(audible&&ac?.state==='running'){
   const far=ac.createGain();far.gain.value=.5;far.connect(gain);
   const release=startHorn(ac,far,train.type);
   setTimeout(()=>{release();setTimeout(()=>far.disconnect(),600);},480);
 }
}
function departLabel(s){
 departButton.hidden=manual||work;
 const text=queued?'つぎも くるよ':s.far||s.over?'はっしゃ！':'もう １ぽん！';
 if(departButton.lastElementChild.textContent!==text)departButton.lastElementChild.textContent=text;
 departButton.disabled=queued;departButton.classList.toggle('go',s.far||s.over);
}
const skipButton=$('#skip-wait');
skipButton.onclick=()=>{if(run?.skip())skipButton.hidden=true;};
let index=0,config,gate,place=0,day=0,view=0,manual=false,streak=0,round=0,speed=16,gap=3;
let passing,train,trainIndex=0,requestedTrain=0,ticket=0,run,road,clearScene,work=false,trial=-1,copy,lastTime=0,elapsed=0;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.06,260);
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});}
catch(e){$('#error').hidden=false;throw e;}
renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#error').hidden=false;});
const choices=(el,values,id)=>{el.replaceChildren(...values.map((x,i)=>new Option(x,i)));el.value=id;};
let ac,gain,audible=false,next=0,beat=0,preview=0;
function enable(on=true){
 try{
   ac??=new (window.AudioContext||window.webkitAudioContext)();
   if(!gain){gain=ac.createGain();gain.connect(speakerOutput(ac));}
   if(on)ac.resume().catch(()=>{enable(false);say('もういちど ♪ をおしてね');});
   audible=on;gain.gain.setTargetAtTime(on?.8:0,ac.currentTime,.012);
   $('#mute').textContent=on?'♪ おと あり':'♪ おとをだす';$('#mute').setAttribute('aria-pressed',on);
 }catch{say('おとを だせません');}
}
$('#mute').onclick=()=>{enable(!audible);if(audible)listen(2);};
function listen(count=5){enable();preview=count;next=0;beat=0;}
// A low, filtered wheel sound under the bell. One reusable buffer per page.
let railNoise;
function wheels(s){
 if(!audible||!ac||ac.state!=='running'||work||preview)return;
 for(const trainCar of s.trains){
   const x=trainCar.front;
   if(x< -14||x>train.length+14||x<(trainCar.next??-14))continue;
   const j=trainCar.beat=(trainCar.beat||0)+1;
   trainCar.next=x+(j%2?2:6.8);
   if(!railNoise){
     railNoise=ac.createBuffer(1,Math.floor(ac.sampleRate*.23),ac.sampleRate);
     const v=railNoise.getChannelData(0);
     for(let i=0;i<v.length;i++)v[i]=(Math.random()*2-1)*Math.exp(-i/v.length*5);
   }
   const node=ac.createBufferSource(),filter=ac.createBiquadFilter(),vol=ac.createGain();
   filter.frequency.value=j%2?490:380;
   vol.gain.value=.23*Math.min(1,(x+16)/15,(train.length+16-x)/15);
   node.buffer=railNoise;node.connect(filter).connect(vol).connect(gain);
   node.onended=()=>{node.disconnect();filter.disconnect();vol.disconnect();};node.start();
 }
}
function sound(alarm){
 if(!audible||ac.state!=='running'||(!preview&&!alarm)||ac.currentTime<next)return;
 const volume=preview?1:crossingAudibility(camera.position.toArray(),[[0,2,0]]);
 const at=config.sound>=12&&ac.currentTime-next<.09?next:ac.currentTime;
 next=at+strike(ac,gain,config.sound,beat++,volume);
 if(preview)preview--;
 if(volume>.02)collect('sound',config.sound);
}
document.addEventListener('visibilitychange',()=>{
 lastTime=0;
 if(ac){if(document.hidden)ac.suspend();else if(audible)enable();}
});
function keeperLabels(){
 const bare=config.barrier===3;
 $('#lower').textContent=bare?'② とめる':'② おろす';
 $('#raise').textContent=bare?'③ とおす':'③ あげる';
}
function rebuild(){
 keeperLabels();
 gate?.dispose();gate=makeGate(T,config,layout(config.kind));detailGate(gate,config);scene.add(gate.group);
}
// The child from the ropeway waits beside the road. Fetched once the first train is ready.
let childFile=null,child=null;
function meetChild(){
 child?.dispose();child=childFile?.createCrossingChild({parent:scene,size:layout(config.kind),day})??null;
}
function scenery(){
 meetChild();
 clearScene?.();clearScene=landscape(scene,config.kind,place,day);
 if(train)setTrainWindowLights(train.models[0],day!==0);
}
function restart(){
 if(!train)return;
 passing=createCrossingWatch();
 skipButton.hidden=true;queued=false;
 run=service({kind:config.kind,barrier:config.barrier,short:shortWait,speed,gap,length:train.length,round,manual});
}
function choose(i){
 index=i;const item=all()[i];config={...item};
 const s=item.id?item.sound:prefs[i];if(Number.isInteger(s)&&sounds[s])config.sound=s;
 refreshChoices(i);
 collect('kind',item.kind);send('kind',item.kind);send('sound',config.sound);
 preview=0;beat=0;next=0;round=0;
 rebuild();scenery();restart();
 const suggested=config.kind===15?1:0;
 if(!trainChosen&&requestedTrain!==suggested)changeTrain(suggested);
}
$('#kind').onchange=e=>choose(+e.target.value);
function move(step){
 const ids=ordered();choose(ids[(ids.indexOf(index)+step+ids.length)%ids.length]);
}
$('#prev').onclick=()=>move(-1);
$('#next').onclick=()=>move(1);
async function changeTrain(i){
 requestedTrain=i;const request=++ticket;
 try{
   const stock=await consist(fleet[i]);
   if(request!==ticket){stock.dispose();return;}
   if(train){scene.remove(...train.models);train.dispose();}
   trainIndex=i;train=stock;scene.add(...train.models);setTrainWindowLights(train.models[0],day!==0);
   restart();
 }catch(e){
   if(request!==ticket)return;
   requestedTrain=trainIndex;console.error(e);say('でんしゃを よみこめませんでした');if(!train)$('#error').hidden=false;
   if($('#train'))$('#train').value=trainIndex;
 }
}
const views=['ぜんたい','こどもの めせん','ぼうの そば','ランプの アップ','みちから','くるまの なか','でんしゃの うんてんせき'];
function point(s,{depth,width,single}){
 const w=width/2,d=depth/2,p=-w-(config.kind>=8?.47:0)-(config.mast===4||config.mast===3?.72:.61),h=config.mast===2?1.85:config.lampLayout===2?3.12:2.71;
 const ratio=camera.aspect,narrow=Math.max(1,.99/ratio);
 const tr=s.trains.find(t=>t.front<=14)??s.trains.at(-1),dir=tr.sign;
 const shots=[
   [-w-3.55,4.45,d+7.6,-1.45,2.26,1.6,46],
   [p-.84,1.03,d+3.28,p+1.03,2.19,d-.75,69],
   [p+1.2,1.3,d+1.6,1.4,1.22,d-.86,67],
   [p-.76,h-.15,d+2.65,p,h,d-.22,44],
   [.05,2.35,d+10,0,2,d-2,55],
   [-w*.44,1.52,d+3.4,0,1.86,d-3,78],
   [dir*tr.front,2.84,single?0:dir*2,dir*(tr.front+20),1.1,0,70]
 ];
 const id=work||view===6&&(tr.front>14||tr.front< -104)?0:view;
 let [x,y,z,a,b,c,f]=shots[id];
 if(id===0||id===4){
   const factor=(id===0?Math.min(1.9,narrow**.73):Math.min(2,narrow**.8))*(width<5?.76:width>9?1.1:1);
   x*=factor;z*=factor;y=b+(y-b)*factor;
   if(id===0){
     const high=config.mast===3||config.mast===4;
     if(high||ratio>1.9){x*=1.2;y+=1.5;z*=1.2;b=high?3.4:2.4;}
     if(ratio>=.75&&width<5){b=1.6;z+=2;}
   }
   if(id===0&&ratio<.75){x=-w-6;z=d+8.3;a=p+1.66;b=2.54;c=d-.75;y=3.5;f=56;if(config.mast===3||config.mast===4){z+=3;b=3.5;}}
 }else if(id===3){
   // Look past the upright arm, including on tall screens.
   if(config.kind>=8&&config.barrier!==3&&config.lamp!==4){
     const distance=Math.sqrt(narrow);
     x=p-1.34*distance;z=d+2.70*distance;f=42;
   }else z+=Math.max(0,narrow-1)*1.55;
 }
 if(id===6){
   // The front windscreen is the camera plane.
   x+=dir*.16;

 }
 $('#desk').hidden=id<5;$('#desk').classList.toggle('cab',id===6);
 camera.position.set(x,y,z);camera.lookAt(a,b,c);camera.fov=f;camera.updateProjectionMatrix();
}
function show(title){
 $('main').classList.add('panel');$('aside').hidden=false;$('strong').textContent=title;
 panel.replaceChildren();$('aside').scrollTop=0;
}
function close(){
 if(work){work=false;trial=-1;config=copy;rebuild();restart();}
 $('main').classList.remove('panel');$('aside').hidden=true;
}
$('#close').onclick=close;
document.onkeydown=e=>{if(e.key==='Escape')close();};
function el(tag,text='',parent=panel){
 const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
}
function pair(){const box=el('div');box.className='pair';return box;}
function button(name,fn,parent=panel,cls=''){
 const b=el('button',name,parent);b.onclick=fn;b.className=cls;return b;
}
function field(name,key,values,id,fn,parent=panel){
 const label=el('label',name,parent),select=el('select','',label);select.id=key;choices(select,values,id);
 select.onchange=()=>fn(+select.value);return select;
}
function audioField(){
 const tone=field('けいほうおん','tone',sounds,config.sound,n=>{
   config.sound=n;send('sound',n);listen();
   if(!work){
     if(config.id){
       try{
         const fresh=readWorks(),row=fresh.find(x=>x.id===config.id);
         if(!row)throw Error();
         row.sound=n;if(write(worksKey,fresh))works=fresh;
       }catch{say('おとを ほぞんできません');}
     }else{prefs[index]=n;write(prefKey,prefs);}
   }
 });
 tone.replaceChildren();
 const ids=sounds.map((_,i)=>i);
 group(tone,'録音や資料をお手本に',ids.slice(12),i=>sounds[i]);
 group(tone,'オリジナル',ids.slice(0,12),i=>sounds[i]);
 tone.value=config.sound;
 button('♪ もういちど きく',()=>listen());
}
$('#camera').onclick=()=>{
 show('カメラ と けしき');
 surroundings();const row=pair();
 views.forEach((v,i)=>button(v,()=>{view=i;close();},row,i===view?'gold':''));
};
function surroundings(){
 const row=pair();
 field('ばしょ','place',['えきまえ','たんぼ','うみべ','やま','じゅうたくがい'],place,n=>{place=n;scenery();},row);
 field('じかん','day',['ひる','ゆうがた','よる'],day,n=>{day=n;scenery();},row);
}
$('#settings').onclick=()=>{
 show('でんしゃ と おと');
 field('でんしゃ','train',fleet.map(x=>x.id?'★ '+x.design.name:TRAIN_TYPES[x.type]),trainIndex,i=>{trainChosen=true;changeTrain(i);});
 const row=pair(),speeds=[9,16,25],gaps=[1,3,7];
 field('はやさ','speed',['ゆっくり','ふつう','はやい'],speeds.indexOf(speed),i=>{speed=speeds[i];restart();},row);
 field('つぎの でんしゃ','gap',['つぎつぎ','ふつう','のんびり'],gaps.indexOf(gap),i=>{gap=gaps[i];restart();},row);
 if(config.kind>=8){
   field('ふみきりの まちじかん','wait-speed',['じっさいに ちかい','みじかく あそぶ'],Number(shortWait),i=>{
     shortWait=!!i;write('rail-crossing-wait-v1',shortWait?'short':'normal');restart();
   });
 }
 audioField();surroundings();
 el('p','★ は ほぞんした でんしゃ。モノレールは まちで はしらせてね。');
};
$('#workshop').onclick=()=>{
 send('workshop');work=true;copy={...config};show('ふみきり こうぼう');
 const name=el('input','',el('label','なまえ'));name.id='name';name.maxLength=24;name.value=config.id?config.name:'わたしのふみきり';
 const row=pair();
 button('▶ ためす',()=>{trial=0;listen(1);},row);
 button('★ ほぞん',()=>{
   let fresh;try{fresh=readWorks();}catch{return say('もとのさくひんを よめません');}
   const item={...config,name:name.value.trim()||'ふみきり',id:'gate-'+Date.now().toString(36)};
   fresh.push(item);
   if(!write(worksKey,fresh))return;
   works=fresh;send('save');close();choose(presets.length+works.length-1);say('★ ほぞんしたよ！ まちでも つかえるよ');
 },row,'gold');
 const names={bell:'けいほうき',mast:'はしら',mastColor:'はしらの いろ',lamp:'ランプ',lampLayout:'ならびかた',barrier:'しゃだんき',stripe:'ぼうの もよう',sign:'ひょうしき',indicator:'やじるし'};
 const parts=pair();
 for(const [key,values] of Object.entries(options)){
   field(names[key],key,values,config[key],n=>{config[key]=n;rebuild();},parts);
 }
 audioField();el('p','ほぞんすると あたらしい さくひんが ふえるよ。');
};
// 街のゲームと同じ端末の記録を使う。ここには保存前の街がないので、行き先はそのまま開く。
const adventure=setupAdventure({
 sound:()=>audible&&ac?.state==='running'?{context:ac,gain}:null,
 travel:{reachable:()=>['train','station','crossing','mountain','ship','make'],editing:()=>false,async go(id){
  if(id==='crossing')return {ok:true,arrive:close};
  location.assign(destinationURL(id,location.href,new URLSearchParams(location.search).get('collection')));
  return {ok:true};
 }}
});
$('#book').onclick=()=>{
 show('ふみきり ずかん');
 if(adventure.enabled){
  const open=button('旅の記念印帳',()=>adventure.open(()=>open.isConnected&&!$('aside').hidden?open:$('#book')),panel,'gold');
  open.setAttribute('aria-haspopup','dialog');
 }
 el('strong','🚃 '+book.total+' かい つうか　★ '+book.best+' れんぞく');
 if(!config.id&&config.kind>=8){
   el('strong','いまの ふみきり　'+config.name);
   el('p',[
     'かねを たたくと、カンカン！ うえの うごきを みてね。',
     'よこからも あかい ひかりが みえるよ。',
     'ひとが あるく せまい みち。くるまは こないよ。',
     'いりぐちが しまってから、でぐちが しまるよ。',
     'みちの うえにも ランプが あるよ。でんしゃが ２ほん くることも！',
     'せんろが １ぽん。ちいさな ふみきりだよ。',
     'ぼうが ないよ。あかい ランプと おとで しらせるよ。',
     'ぼうの とちゅうが まがるよ。うえを みてね。'
   ][config.kind-8]);
 }
 const row=pair();
 for(const [title,on] of [['はじめの１ほん',book.total>0],['おと はかせ',book.sound.length>=12],['８つの けしき',book.kind.length>=8],['おてほん ぜんぶ',book.kind.filter(k=>k>=8).length>=8],['こうぼう めいじん',works.length],['がかり ３れんぞく',book.best>=3],['１００ほん',book.total>=100]]){
   el('div',(on?'🏅 ':'○ ')+title,row).className='medal'+(on?' on':'');
 }
 for(const [key,title,values] of [['kind','みつけた ふみきり',presets.map(x=>x.name)],['sound','きいた おと',sounds],['train','とおった でんしゃ',TRAIN_TYPES]]){
   el('strong',title+'　'+book[key].length);el('p',book[key].map(i=>values[i]).join(' ・ ')||'これからのおたのしみ');
 }
 el('strong','つくった ふみきり　'+works.length);
 works.forEach((v,i)=>button('★ '+v.name,()=>{choose(i+presets.length);close();}));
};
$('#keeper').onclick=()=>{
 manual=!manual;round=0;restart();
 if(manual){send('keeper');view=0;}
 keeperLabels();
 $('#job').hidden=!manual;$('#keeper span').textContent=manual?'おまかせ':'ふみきりがかり';
 $('#keeper').setAttribute('aria-pressed',manual);streak=0;
};
for(const action of ['warn','lower','raise'])$('#'+action).onclick=()=>{
 if(!run?.press(action))return say('ひかった ボタンを おしてね',1100);
 if(action==='warn'&&!audible)enable();
 if(action==='raise'){
   const s=run.tick(0);
   if(!s.assist){
     streak++;book.best=Math.max(book.best,streak);write(recordKey,book);
     say('🌟 やったね！ '+streak+' れんぞく！');
     $('#toast').animate?.([{transform:'translateX(-50%) scale(.6)'},{transform:'translateX(-50%) scale(1.12)'},{transform:'translateX(-50%)'}],450);
   }else say('いっしょに できたね！');
 }
};
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||!gate)return;
 const dt=lastTime?Math.min(.065,(now-lastTime)/1000):0;lastTime=now;elapsed+=dt;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
 camera.aspect=w/h;
 if(run){
   const s=run.tick(work?0:dt),spec=layout(config.kind);
   if(work){
     if(trial>=0){trial+=dt;if(trial>6)trial=-1;}
     s.open=trial<0?1:Math.min(1,Math.max(0,1-(trial-.8)/1.6,(trial-4)/1.6));s.alarm=trial>=0;s.dir=3;
   }
   train.models.forEach((o,i)=>{
     const t=s.trains[i];o.visible=!work&&!!t&&t.front>=-110&&t.front<110+train.length;
     if(t){o.position.set(t.sign*t.front,0,spec.single?0:t.sign*2);o.rotation.y=t.sign>0?0:Math.PI;}
   });
   road?.(dt,s.blocked,{...spec,walk:spec.walk||work},view===5,day);
   gate.update(s.open,s.alarm,s.dir,elapsed);point(s,spec);if(child){if(work)child.root.visible=false;else child.tick(dt,s,train.length,camera);}sound(s.alarm);wheels(s);
   if(!work&&passing({closed:s.blocked&&s.open<=.05,train:s.pass>0,open:!s.blocked}))adventure.award('crossing');
   if(s.pass){book.total+=s.pass;collect('train',train.type);write(recordKey,book);}
   const dir=['','→','←','⇄'][s.dir],status=work?'こうぼう':manual?({warn:'♪ ならそう',lower:config.barrier===3?'みちを とめよう':'ぼうを おろそう',wait:'まってね '+dir,raise:config.barrier===3?'とおそう！':'あげよう！',done:'つぎも がんばろう'})[s.step]:s.alarm?(dir?'でんしゃ '+dir:'ひらくよ'):'つうか '+book.total+' かい';
   skipButton.hidden=work||!manual||!s.skip;departLabel(s);
   const message=(!work&&!manual&&config.kind>=8&&s.alarm&&s.remaining>0)
     ?'あと '+s.remaining+'びょう '+dir:s.blocked&&!s.alarm&&!work?'ひらくよ':status;
   if(s.alarm!==($('#status').dataset.signal==="on"))$('#status').dataset.signal=s.alarm?"on":"off";
   if($('#status').textContent!==message)$('#status').textContent=message;
   if(manual)for(const id of ['warn','lower','raise'])$('#'+id).classList.toggle('go',s.step===id);
   if(!work&&(s.done||queued&&s.over)){
     const called=queued;
     if(s.assist)streak=0;round++;restart();
     if(called){run.depart();departed();}
   }
 }else point({trains:[{front:-100,sign:1}],time:0},layout(config.kind));
 gate.illuminate(day,camera);renderer.render(scene,camera);
}
choose(8);requestAnimationFrame(frame);
motor().then(stock=>road=traffic(scene,stock)).catch(()=>say('くるまを よみこめません'));
changeTrain(0).then(()=>{if(train)send('start');return visitChild('crossing')?import('./town-child.mjs?v=town-child-2'):null;}).then(m=>{childFile=m;meetChild();}).catch(e=>console.warn('town-child',e));
