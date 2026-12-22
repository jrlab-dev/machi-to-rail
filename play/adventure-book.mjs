// 冒険スタンプ帳の画面。開いたときだけ読み込む。
import {FEATURES,HIDDEN,DECK,STAMPS,stampOf} from './adventure-record.mjs?v=adventure-1';
import {stampArt,stampMark} from './adventure-art.mjs?v=adventure-1';

function make(tag,className='',text=''){
 const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;
}
export function createBook({record,travel}){
 const dialog=make('dialog');dialog.id='adventure-book';dialog.setAttribute('aria-labelledby','adventure-title');
 const head=make('div','adventure-head'),title=make('h2','','旅の記念印帳'),close=make('button','adventure-close','閉じる');
 title.id='adventure-title';close.type='button';head.append(title,close);
 const pages=make('div','adventure-pages'),list=make('ul','adventure-list'),extra=make('div','adventure-extra');
 pages.append(list,extra);
 const today=make('div','adventure-today'),ask=make('button','adventure-ask','今日の行き先を探す'),card=make('div','adventure-card');
 ask.type='button';ask.setAttribute('aria-expanded','false');card.id='adventure-card';ask.setAttribute('aria-controls',card.id);card.hidden=true;
 const status=make('p','adventure-status');status.setAttribute('role','status');
 today.append(ask,card,status);today.hidden=!FEATURES.today;
 dialog.append(head,pages,today);document.body.append(dialog);
 let back=null,busy=false,drawn='';

 function stamp(tag,{id,name,hint,got},has){
  const item=make(tag,'adventure-stamp'+(has?' got':'')),picture=make('span','adventure-art');
  picture.innerHTML=stampArt(id)+(has?stampMark:'');
  item.append(picture,make('strong','',name),make('small','',has?got:hint));
  return item;
 }
 function refresh(){
  const state=[...STAMPS,DECK,HIDDEN].map(s=>Number(record.has(s.id))).join('');
  if(state===drawn)return;
  drawn=state;
  list.replaceChildren(...STAMPS.map(s=>stamp('li',s,record.has(s.id))));
  // 海上都市船は予告のみ。星見島は発見前に枠も読み上げも出さない。
  extra.replaceChildren();
  if(FEATURES.hidden){
   if(record.has(DECK.id))extra.append(stamp('div',DECK,true));
   else{
    const mystery=make('div','adventure-mystery');
    mystery.append(make('b','','？'),make('strong','','秘密の行き先'),make('small','','未来島の空から探そう'));
    extra.append(mystery);
   }
   if(record.has(HIDDEN.id))extra.append(stamp('div',HIDDEN,true));
  }
 }
 function fold(){card.hidden=true;card.replaceChildren();status.textContent='';ask.hidden=false;ask.setAttribute('aria-expanded','false');}
 function button(text,className,action){
  const b=make('button',className,text);b.type='button';b.onclick=action;return b;
 }
 function suggest(){
  const id=record.today(travel.reachable()),choice=id&&stampOf(id);
  const text=make('div');card.replaceChildren();
  if(choice){
   const picture=make('span','adventure-art');picture.innerHTML=stampArt(id);
   const saving=travel.editing();
   const actions=make('div','adventure-actions');
   const go=button(saving?'保存して移動':'移動する','adventure-go',()=>leave(id));
   actions.append(go,button(saving?'ここに残る':'閉じる','',()=>{fold();ask.focus();}));
   text.append(make('strong','',choice.ask),make('small','','行き先　'+choice.place),actions);
   card.append(picture,text);
  }else{
   text.append(make('strong','','今日は自由に旅をしよう'));
   card.append(text);
  }
  ask.hidden=!!choice;ask.setAttribute('aria-expanded','true');card.hidden=false;status.textContent='';
  if(choice)card.querySelector('button').focus();
  card.scrollIntoView?.({block:'nearest'});
 }
 // go の返り値は {ok,arrive}。then という名前にすると await が終わらなくなる。
 // 保存と移動の準備が終わるまで画面を閉じない。止まったら理由を出し、今の街に残る。
 async function leave(id){
  if(busy)return;
  busy=true;
  const buttons=[...dialog.querySelectorAll('button')];for(const b of buttons)b.disabled=true;
  status.textContent=stampOf(id).place+'へ移動中…';
  let result;
  try{result=await travel.go(id);}catch(error){result={message:error?.message};}
  busy=false;for(const b of buttons)b.disabled=false;
  if(result?.ok){back=null;dialog.close();result.arrive?.();return;}
  status.textContent=result?.message||'移動できませんでした。今の街で続けられます。';
  card.querySelector('button')?.focus();
 }
 ask.onclick=suggest;
 close.onclick=()=>{if(!busy)dialog.close();};
 dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault();});
 // ゲーム側の Escape や発車キーへ渡さない。
 dialog.addEventListener('keydown',event=>{event.stopPropagation();if(busy&&event.key==='Escape')event.preventDefault();});
 dialog.addEventListener('close',()=>{
  fold();
  const target=typeof back==='function'?back():back;back=null;
  if(target?.isConnected)target.focus({preventScroll:true});
 });
 return {refresh,open(target){
  if(dialog.open)return;
  back=target;fold();refresh();dialog.showModal();dialog.scrollTop=0;close.focus({preventScroll:true});
 }};
}
