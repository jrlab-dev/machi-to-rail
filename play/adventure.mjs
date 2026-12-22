// 冒険スタンプ帳の受付。ゲームと専用踏切の両方から使う。ここで失敗してもゲームは止めない。
import {FEATURES,createRecord,isRecordKey,stampOf} from './adventure-record.mjs?v=adventure-1';

const shownFor=2100;
function live(className,parent){
 const el=document.createElement('div');el.className=className;parent.append(el);return el;
}
// 開いている画面（船の操作など）の中で読み上げる。外側の案内は読み上げの対象外になるため。
function announce(text){
 const top=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
 const el=live('adventure-spoken',top);
 el.setAttribute('role','status');
 setTimeout(()=>{el.textContent=text;},60);setTimeout(()=>el.remove(),6000);
}
function chime(output){
 if(!output)return;
 const {context,gain}=output,start=context.currentTime+.02;
 for(const [i,pitch] of [784,1175].entries()){
  const tone=context.createOscillator(),volume=context.createGain(),at=start+i*.13;
  tone.type='sine';tone.frequency.value=pitch;
  volume.gain.setValueAtTime(0,at);volume.gain.linearRampToValueAtTime(.32,at+.015);volume.gain.exponentialRampToValueAtTime(.001,at+.5);
  tone.connect(volume).connect(gain);tone.onended=()=>{tone.disconnect();volume.disconnect();};
  tone.start(at);tone.stop(at+.52);
 }
}
// sound：音が出ている間だけ {context,gain} を返す。travel：行き先を調べる・移動する側の処理。
export function setupAdventure({sound=()=>null,travel,record=createRecord()}){
 const queue=[];let showing=false,book=null,loading=null,failed=false,warned=false;
 async function next(){
  if(showing||!queue.length)return;
  showing=true;
  const {id,saved}=queue.shift();let el=null;
  try{
   const {stampArt,stampMark}=await import('./adventure-art.mjs?v=adventure-1');
   const {name}=stampOf(id);
   el=live('adventure-pop',document.body);
   el.setAttribute('aria-hidden','true');
   el.innerHTML='<span>'+stampArt(id)+stampMark+'</span><b></b>';
   let text='記念印「'+name+'」を獲得';
   el.querySelector('b').textContent=text;
   if(!saved&&!warned){
    warned=true;text+='。この画面を閉じるまでの記録です';
    const note=document.createElement('small');note.textContent='この画面を閉じるまでの記録です';el.querySelector('b').append(note);
   }
   if(el.showPopover){el.setAttribute('popover','manual');el.showPopover();}
   announce(text);
   try{chime(sound());}catch{}
  }catch{} // 絵を読めないときも、記録と走行はそのまま続ける。
  setTimeout(()=>{el?.remove();showing=false;next();},el?shownFor:0);
 }
 function award(id){
  if(!FEATURES.stamps)return;
  try{
   const {fresh,saved}=record.earn(id);
   if(!fresh)return;
   queue.push({id,saved});book?.refresh();next();
  }catch{}
 }
 // 閉じたあとは focus の戻り先へ。重ねて押しても1冊だけ開く。
 async function open(back){
  if(!FEATURES.stamps||loading)return;
  try{
   // 読み込みに一度失敗したブラウザでも、もう一度押せば取り直す。
   const url=new URL('./adventure-book.mjs?v=adventure-1',import.meta.url);
   if(failed)url.searchParams.set('retry',String(Date.now()));
   loading=import(url.href);
   const {createBook}=await loading;
   book??=createBook({record,travel});
   book.open(back);
  }catch(error){failed=true;console.error(error);announce('旅の記念印帳を ひらけませんでした。もういちど おしてね。');return false;}
  finally{loading=null;}
  return true;
 }
 window.addEventListener('storage',event=>{if(isRecordKey(event.key))book?.refresh();});
 return {award,open,enabled:FEATURES.stamps};
}
