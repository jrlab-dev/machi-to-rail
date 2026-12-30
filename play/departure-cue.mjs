// 発車を押した瞬間に出す合図。電車が動きだすまでの待ちが、止まって見えないようにする。
export const DOOR_WAIT=3.2,QUIET_WAIT=1.4;
// 音を出している時は発車チャイム、ホームのドアを見ている時は開け閉めが終わるまで待つ。どちらでもなければ早く出す。
export const departureWait=({audio,view})=>audio||view==='station-doors'?DOOR_WAIT:QUIET_WAIT;
// まだ一度も数えていない最初の停車だけを短くする。ドアが開いて待っている街（地下鉄・未来島・けんすい線）は、閉まりきる時間を残す。
export function quicken(state,wait){
 if(state?.stationPhase!=='dwell')return;
 if(state.dwell>=7.99){state.dwell=wait;state.dwellDuration=wait+(wait>2?.3:-.3);if(state.boarding)state.boarding=wait;}
 else if(wait===QUIET_WAIT&&(state.dwell===3||state.dwell===4))state.dwell=2.5;
}
// 次の駅ではふつうにドアが開くよう、短くした印を走りだしたら消す。
export function settle(state){if(state?.dwellDuration<4&&state.stationPhase!=='dwell')delete state.dwellDuration;}
// 小窓の絵。線路・レール1本・つり下げ・蒸気の4種類。押した瞬間に出せるよう、先に読んでおく。
export const cabKind=({hanging,island,train})=>hanging?'hang':island||train==='monorail'||train==='maglev'?'beam':train==='steam'?'steam':'rail';
const pictures=new Map();
let picture=null;
export function readyDeparture(kind){
 if(picture?.kind===kind)return;
 if(!pictures.has(kind)){const image=new Image();image.kind=kind;image.fetchPriority='low';image.src='assets/views/departure-'+kind+'.webp';pictures.set(kind,image);}
 picture=pictures.get(kind);
}
let box=null,timer=0,hinted=false,release=null;
export function hideDeparture(){clearTimeout(timer);box?.remove();box=null;release?.();release=null;}
// 運転席にいる時は小窓を出さず、目の前のレバーを動かして見せ、走りだしたら「自動」の位置へ戻す。人が触ったら手を離す。
function pushLever(lever,wait){
 const timers=[1,2,3].map((v,i)=>setTimeout(()=>{lever.value=String(v);},wait*1000*(.3+i*.2)));
 const drop=()=>{timers.forEach(clearTimeout);lever.removeEventListener('pointerdown',touch);lever.removeEventListener('input',touch);};
 const touch=()=>{drop();release=null;};
 lever.addEventListener('pointerdown',touch);lever.addEventListener('input',touch);
 release=()=>{drop();lever.value='0';};
}
export function showDeparture(stage,{wait,lever=null,muted,soundButton}){
 hideDeparture();
 if(!(wait>.4))return;
 // 音は勝手に出さない。初めての発車だけ、音のボタンを光らせて教える。
 if(muted&&!hinted&&soundButton){
  hinted=true;
  soundButton.classList.add('sound-hint');setTimeout(()=>soundButton.classList.remove('sound-hint'),7000);
 }
 if(lever)pushLever(lever,wait);
 else if(picture?.complete&&picture.naturalWidth){
  box=document.createElement('div');box.className='departure-cue';box.setAttribute('aria-hidden','true');
  box.style.setProperty('--wait',wait+'s');box.style.backgroundImage='url("'+picture.src+'")';
  stage.append(box);
 }
 timer=setTimeout(hideDeparture,(wait+1.2)*1000);
}
