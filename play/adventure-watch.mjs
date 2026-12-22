// 冒険スタンプの成立を、ゲームで実際に進んだ状態だけから判定する。画面の文言や計測には頼らない。
export function createJourney(){
 let owner=null,moved=0;
 return {
  // 自分で発車を押したとき。背景や実演の列車では呼ばない。
  depart(id){owner=id;moved=0;},
  // before・after は同じコマの進行の前後。乗り場への移し替えなど、走行以外の停車は含めない。
  step(id,before,after,dt){
   const won=[];
   if(owner===null||!before?.playing)return won;
   if(id!==owner){owner=null;return won;}
   const firstMove=moved<1;
   moved+=Math.max(0,after.speed||0)*dt;
   if(moved<1)return won;
   if(firstMove)won.push('train');
   if(before.stationPhase!=='dwell'&&after.stationPhase==='dwell'){
    won.push('station');
    if(after.stopKind==='terminal'&&after.label==='見晴らし')won.push('mountain');
   }
   return won;
  }
 };
}

// 閉鎖 → 閉じている間の通過 → 開放、が同じ踏切でそろったときに1回だけ true。
export function createCrossingWatch(){
 let stage=0;
 return ({closed,train,open})=>{
  if(open){const done=stage===2;stage=0;return done;}
  if(closed&&!stage)stage=1;
  if(closed&&train&&stage===1)stage=2;
  return false;
 };
}

// 名前・色・形・音のどれかを自分で変えたか。見本や既存の電車をそのまま保存しただけなら false。
export function editedByHand(made,samples){
 const text=JSON.stringify(made);
 return !samples.some(sample=>JSON.stringify(sample)===text);
}
