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
let box=null,timer=0,hinted=false;
export function hideDeparture(){clearTimeout(timer);box?.remove();box=null;}
export function showDeparture(stage,{wait,muted,soundButton}){
 hideDeparture();
 if(!(wait>.4))return;
 box=document.createElement('div');box.className='departure-cue';box.setAttribute('aria-hidden','true');
 box.style.setProperty('--wait',wait+'s');
 const word=document.createElement('strong'),bar=document.createElement('i');
 word.textContent='しゅっぱつ しんこう！';box.append(word,bar);
 // 音は勝手に出さない。初めての発車だけ、音のボタンを光らせて教える。
 if(muted&&!hinted&&soundButton){
  hinted=true;
  const hint=document.createElement('small');hint.textContent='スピーカーの 絵を おすと 音が 出るよ';box.append(hint);
  soundButton.classList.add('sound-hint');setTimeout(()=>soundButton.classList.remove('sound-hint'),7000);
 }
 stage.append(box);
 timer=setTimeout(hideDeparture,(wait+1.6)*1000);
}
