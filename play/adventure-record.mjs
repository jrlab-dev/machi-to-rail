// 冒険スタンプ帳の記録。印ごとに「1」だけを残し、街・車庫の保存とは混ぜない。
// 段階ごとに止められる。false にしても、端末に残した記録は消えない。
export const FEATURES={stamps:true,today:true,hidden:true};
const family='rail-adventure-v',prefix=family+'1:',todayKey=prefix+'today';
export const stampKey=id=>prefix+'stamp:'+id;
export const isRecordKey=key=>key===null||String(key).startsWith(family);

export const STAMPS=[
 {id:'train',name:'初乗車',hint:'列車を発車させる',got:'列車で旅を始めた',ask:'路面電車で街を巡る',place:'こもれびの待つ駅'},
 {id:'station',name:'駅到着',hint:'次の駅に停車する',got:'次の駅に停車した',ask:'次の駅まで走る',place:'駅のある街'},
 {id:'crossing',name:'踏切通過',hint:'遮断機が上がるまで見る',got:'踏切で列車を見送った',ask:'踏切で列車を見送る',place:'踏切'},
 {id:'mountain',name:'見晴らし駅',hint:'登山鉄道で山頂へ',got:'登山鉄道で山頂に到着',ask:'登山鉄道で山頂へ',place:'登山鉄道'},
 {id:'ship',name:'連絡船',hint:'未来島から船で出航する',got:'連絡船で海へ出た',ask:'海を渡る',place:'未来島の船のりば'},
 {id:'make',name:'車両工房',hint:'自作の電車を保存する',got:'自作の車両が完成した',ask:'オリジナル車両を作る',place:'電車工房'}
];
export const DECK={id:'deck',name:'海上都市船',got:'空から甲板に降り立った'};
export const HIDDEN={id:'hoshimi',name:'星見島',got:'ロケットの島を発見した'};
const normal=id=>STAMPS.some(s=>s.id===id);
export const stampOf=id=>STAMPS.find(s=>s.id===id)||(FEATURES.hidden&&[DECK,HIDDEN].find(s=>s.id===id)||null);

export const localDay=date=>[date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
export function readToday(raw){
 try{
  const row=JSON.parse(raw);
  return row&&/^\d{4}-\d\d-\d\d$/.test(row.day)&&normal(row.id)&&Object.keys(row).length===2?row:null;
 }catch{return null;}
}

export function createRecord({storage=()=>globalThis.localStorage,now=()=>new Date(),random=Math.random}={}){
 const memory=new Set();let picked=null;
 // 新しい版の記録がある端末では、この版から何も書き足さない。
 function writable(store){
  for(let i=0;i<store.length;i++){const key=store.key(i);if(key?.startsWith(family)&&!key.startsWith(prefix))return false;}
  return true;
 }
 function has(id){
  if(memory.has(id))return true;
  try{return storage().getItem(stampKey(id))==='1';}catch{return false;}
 }
 // 返り値 fresh＝今はじめて、saved＝端末に残せた。
 function earn(id){
  if(!stampOf(id)||has(id))return {fresh:false,saved:true};
  let saved=false;
  try{
   const store=storage();
   // 知らない値は壊さず、この画面の中だけで続ける。
   if(store.getItem(stampKey(id))===null&&writable(store)){store.setItem(stampKey(id),'1');saved=store.getItem(stampKey(id))==='1';}
  }catch{}
  if(!saved)memory.add(id);
  return {fresh:true,saved};
 }
 // 自分で開いたときだけ呼ぶ。その日の1つを決めたら、獲得後も選び直さない。
 function today(reachable){
  const day=localDay(now());let raw=null,row=null,protect=false;
  try{raw=storage().getItem(todayKey);row=raw===null?null:readToday(raw);protect=raw!==null&&!row;}catch{protect=true;}
  if(picked?.day===day)row=picked;
  if(row?.day!==day){
   const rest=STAMPS.map(s=>s.id).filter(id=>reachable.includes(id)&&!has(id));
   if(!rest.length)return null;
   row=picked={day,id:rest[Math.min(rest.length-1,Math.floor(random()*rest.length))]};
   if(!protect)try{const store=storage();if(writable(store))store.setItem(todayKey,JSON.stringify(row));}catch{}
  }
  return has(row.id)||!reachable.includes(row.id)?null:row.id;
 }
 return {has,earn,today};
}

// 街をまたぐ行き先。保存庫（collection）の指定だけを引き継ぐ。
export function destinationURL(id,base,collection=null){
 const [page,query]={
  train:['game.html','town=district&ride=tram'],station:['game.html','town=district'],crossing:['crossing.html',''],
  mountain:['game.html','town=mountain'],ship:['game.html','town=island&ride=ferry'],make:['game.html','town=workshop']
 }[id];
 const url=new URL(page,base);url.search=query;
 if(collection)url.searchParams.set('collection',collection);
 return url.href;
}
