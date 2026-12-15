import {lessonStep,origin,freshField} from './town-lesson-plan.mjs';
import {reveal,sketch} from './town-lesson-show.mjs';

const styles={
  film:['動画の街','公園とビルが並ぶ街','shop'],
  skyline:['大都会','高いビルがいっぱい','office'],
  green:['緑の街','公園と住宅','residential']
};
const sleep=ms=>new Promise(done=>setTimeout(done,ms));
export function startLesson(api){
  const {town,kit,canvas,orbit,commit,finish}=api;
  if(!freshField(town))return;
  const [x,y]=origin(town.land),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dialog=document.createElement('dialog');
  dialog.id='town-lesson';
  dialog.setAttribute('aria-labelledby','lesson-title');
  dialog.innerHTML=`<section class="lesson-sheet">
    <div class="lesson-top"><span id="lesson-count"></span><span id="lesson-plan"></span>
    <button type="button" id="lesson-manual">自分でつくる →</button></div>
    <h2 id="lesson-title" aria-live="polite"></h2>
    <p id="lesson-tip"></p>
    <div id="lesson-choices"></div>
    <button type="button" id="lesson-auto"></button>
    </section>`;
  document.body.append(dialog);
  const q=id=>dialog.querySelector('#lesson-'+id);
  const sheet=dialog.firstElementChild;
  let theme='film',step=0,active=true,busy=false,fast=false,auto=false,raf=0,skip=false;
  let restore=null,removeSketch=sketch(api,x,y),goal=null;
  const setSpace=()=>document.body.style.setProperty('--lesson-height',Math.ceil(dialog.getBoundingClientRect().height)+'px');
  const resize=new ResizeObserver(setSpace);
  function close(action='edit'){
    if(!active)return;
    active=false;cancelAnimationFrame(raf);resize.disconnect();
    restore?.(1);removeSketch?.();
    dialog.close();dialog.remove();
    document.body.classList.remove('in-lesson');
    document.body.style.removeProperty('--lesson-height');
    finish(action,step);
  }
  function camera(){
    if(!active)return;
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    const end=step===4&&!busy;
    const street=step===4&&busy;
    const pitch=step<2?1.16:street ? .66 : end ? .56 : .88;
    const width=street?263:end?404:step===3?386:404;
    const height=street?152:end?292:step===3?240:264;
    const yaw=end?1.04:street?1.36:step===3?1.32:Math.PI/2;
    const river=!step&&town.land.kind==='river',sea=!step&&town.land.kind==='coast';
    const next={x:x+(river?70:0),y:y+(sea?65:0)-(street?123:end?42:0),pitch,yaw,
      distance:Math.max(sea?404:height,(river?605:width)/aspect)/.88};
    const k=(!goal||reduced)?1:.075;
    for(const prop of Object.keys(next))orbit[prop]+=(next[prop]-orbit[prop])*k;
    goal=next;
    raf=requestAnimationFrame(camera);
  }
  function display(title,tip,choices=[]){
    q('title').textContent=title;q('tip').textContent=tip;
    q('count').textContent=step===4&&!busy?'完成！':Math.min(step+1-(busy?1:0),4)+' / 4';
    q('plan').textContent=step>0?styles[theme][0]:'街づくり';
    q('manual').textContent=step<2?'自分でつくる →':'ここから自分で →';
    q('choices').replaceChildren();
    for(const [key,label,description,fn] of choices){
      const b=document.createElement('button');
      b.type='button';b.dataset.choice=key;
      const image=key==='cab'?'views/front':'lesson/'+key;
      b.innerHTML='<img width="352" height="184" alt="" src="assets/'+image+'.webp"><strong>'+label+'</strong><small>'+description+'</small>';
      b.onclick=fn;q('choices').append(b);
    }
    q('auto').hidden=step===4&&!busy;
    q('auto').textContent=busy?'早送りする »':step===0?'動画の街をおまかせでつくる':step===3?'おすすめで仕上げる':'あとはおまかせ';
    dialog.scrollTop=0;setSpace();
    if(dialog.open)(q('choices').firstChild||q('auto')).focus({preventScroll:true});
  }
  function ask(){
    if(!active)return;
    busy=false;
    if(step===0)display('どんな街をつくる？','黄色い丸は駅の予定地。好きな街を選んでね。',Object.entries(styles).map(([key,[label,note]])=>[key,label,note,()=>{theme=key;step=1;ask();}]));
    if(step===1)display('どの線路で駅をつなぐ？',styles[theme][0]+'だね。駅を2つ作って、ぐるっと一周できるようにしよう。',[
      ['twin','複線の環状線','2本の電車がすれ違う',()=>build('twin')],
      ['single','単線の環状線','1本の電車でのんびり',()=>build('single')]
    ]);
    if(step===2)display('駅のまわりはどうする？','線路がつながったよ。次は「街をまとめて置く」を試そう。',[
      [theme,'街をまとめて置く',styles[theme][1],()=>build(theme)],
      ['roads','道路と広場だけ','建物はあとで自分で',()=>build('roads')]
    ]);
    if(step===3)display('駅の反対側には何をつくる？','通りをつないで、駅の前に並木をつくるよ。',[
      ['shop','商店街','お店と住宅とビル',()=>build('shop')],
      ['residential','住宅街','家と緑の通り',()=>build('residential')],
      ['office','ビル街','オフィスとホテル',()=>build('office')]
    ]);
    if(step===4)display('きみの街ができたよ！','電車で一周してみよう。あとから建物を一つずつ動かせるよ。',[
      ['go','発車する','電車を外から見る',()=>close('follow')],
      ['cab','運転席から出発','自分の街を走る',()=>close('front')]
    ]);
  }
  function waitForScene(){
    return new Promise(resolve=>{
      const next=()=>{
        if(!active||!api.loading())resolve();
        else setTimeout(next,80);
      };
      next();
    });
  }
  async function build(kind){
    if(busy||!active||step<1||step>3)return;
    busy=true;skip=false;
    const stage=['','track','square','avenue'][step];
    try{
      await waitForScene();
      if(!active)return;
      const patch=lessonStep(town,kit,stage,kind);
      const items=patch.rails||patch.props.slice(town.props.length);
      removeSketch?.();removeSketch=null;
      commit(patch);
      step++;
      const track=stage==='track';
      restore=reveal(api,track,items);
      restore(0);
      const phrases=track?['線路をつないでいるよ','カーブを曲がって、もうすぐ一周！','駅が2つできたよ！']:
        stage==='square'?['駅前に道をつなぐよ',kind==='roads'?'広場をつくるよ':'建物を並べているよ','駅前の通りができたよ！']:
        ['駅の反対側に通りをつくるよ','道に沿って建物を並べるよ','駅の前に木を植えたよ！'];
      const tip=track?'「'+town.stations[0].name+'」と「'+town.stations[1].name+'」を結ぶよ。':
        stage==='square'?'駅から広場へ、その先にぐるっと回れる道路ができるよ。':'「道路・緑」で、あとから木や道を足せるよ。';
      display(phrases[0],tip);
      const start=performance.now(),duration=reduced?0:fast?260:track?3650:3200;
      while(active&&!skip&&performance.now()-start<duration){
        const p=(performance.now()-start)/duration;
        restore(p);
        const phrase=phrases[p<.34?0:p<.73?1:2];
        if(q('title').textContent!==phrase)q('title').textContent=phrase;
        await new Promise(requestAnimationFrame);
      }
      if(!active)return;
      restore(1);restore=null;
      await waitForScene();
      if(!active)return;
      if(auto&&step<4){await sleep(reduced||fast?50:410);if(!active)return;busy=false;return build(step===2?theme:styles[theme][2]);}
      ask();
    }catch(error){
      if(!active)return;
      restore?.(1);restore=null;
      display('ここでいったん止めよう',error.message||'土地を確認してね。');
      q('auto').hidden=true;q('manual').focus();
    }
  }
  q('auto').onclick=()=>{
    if(busy){skip=true;fast=auto;return;}
    auto=true;
    if(!step)step=1;
    build(step===1?'twin':step===2?theme:styles[theme][2]);
  };
  q('manual').onclick=()=>close();
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  document.body.classList.add('in-lesson');ask();dialog.showModal();
  q('choices').firstChild.focus({preventScroll:true});
  resize.observe(sheet);setSpace();camera();
}
