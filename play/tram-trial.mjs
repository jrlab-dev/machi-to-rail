// 検索から来た人の路面電車と新幹線の試遊。保存した街・車庫を読まず、書かず、この画面の中だけで走らせる。
export const TRIAL_OPEN=true;
const rides={
 tram:{train:'tram',towns:['district','mountain'],hello:'路面電車「こもれび」'},
 shinkansen:{train:'express-long',towns:['intercity'],hello:'新幹線「すみれのかぜ」'},
 'shinkansen-short':{train:'express-short',towns:['intercity'],hello:'新幹線「あかねのつばさ」'},
 'shinkansen-retro':{train:'express-retro',towns:['intercity'],hello:'新幹線「あおぞらひかり」'}
};
// おためしで走らせる車種。ふつうの起動なら null。
export function trialTrain(search){
 const query=new URLSearchParams(search),id=query.get('ride');
 return TRIAL_OPEN&&Object.hasOwn(rides,id)&&rides[id].towns.includes(query.get('town'))?rides[id].train:null;
}
export const trialHello=train=>'おためしの '+Object.values(rides).find(r=>r.train===train).hello+'だよ。「▶ 発車」で はしるよ。';
// localStorage と同じ形の入れ物。閉じると消える。
export function trialStorage(){
 const values=new Map();
 return {
  getItem:key=>values.get(key)??null,setItem(key,value){values.set(key,String(value));},removeItem(key){values.delete(key);},
  key:index=>[...values.keys()][index]??null,get length(){return values.size;}
 };
}
// 保存した街があるかを見るだけ。保存庫を新しく作らない。
export async function hasSavedTown({storage=()=>window.localStorage,database=()=>window.indexedDB,collection=null}={}){
 if(collection)return true;
 try{if(storage().getItem('rail-town-v2')!==null)return true;}catch{}
 try{
  const idb=database();
  if(idb.databases&&!(await idb.databases()).some(d=>d.name==='machi-rail-works'))return false;
  return await new Promise(resolve=>{
   const opening=idb.open('machi-rail-works');
   opening.onupgradeneeded=()=>opening.transaction.abort();
   opening.onerror=opening.onblocked=()=>resolve(false);
   opening.onsuccess=()=>{
    const db=opening.result;
    try{
     const found=db.transaction('works').objectStore('works').getKey('rail-town-v2');
     found.onsuccess=()=>resolve(found.result!==undefined);found.onerror=()=>resolve(false);
    }catch{resolve(false);}finally{db.close();}
   };
  });
 }catch{return false;}
}
export function homeURL(base,saved,collection=null){
 const url=new URL(saved?'game.html':'./',base);
 url.search=saved?'town=resume':'';
 if(collection)url.searchParams.set('collection',collection);
 return url.href;
}
export async function setupTrialBar(collection){
 document.body.classList.add('tram-trial');
 const nav=document.querySelector('header nav'),note=document.createElement('strong'),home=document.createElement('a');
 note.id='trial-note';note.textContent='おためし';
 home.id='trial-home';home.textContent='街をえらぶ';home.href=homeURL(location.href,false,collection);
 nav.append(note,home);
 if(await hasSavedTown({collection})){home.textContent='自分の街にもどる';home.href=homeURL(location.href,true,collection);}
}
