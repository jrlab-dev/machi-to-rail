// 章やスタンプを書き換えず、初めて訪れたことだけを記録する。
const key=id=>'rail-discovered-v1:'+id;
export function found(id,host=globalThis){
 if(!['space','moon','moon-guide','ufo'].includes(id))return;
 for(const name of ['localStorage','sessionStorage']){
  try{const s=host[name];if(s.getItem(key(id))===null)s.setItem(key(id),'1');if(s.getItem(key(id))==='1')return;}catch{}
 }
}
export function discoveries(host=globalThis){
 const read=(k,name='localStorage')=>{try{return host[name].getItem(k);}catch{return null;}};
 const seen=id=>[read(key(id)),read(key(id),'sessionStorage')].includes('1');
 const row=k=>{try{const v=JSON.parse(read(k));return v?.v===1?v:null;}catch{return null;}};
 const done=row('rail-moon-v1')?.done;
 const saved=Array.isArray(done)&&done.every(id=>['line','ice','light','maglev','far','star','town'].includes(id));
 const farm=saved&&done.includes('line')&&done.includes('ice');
 const works=['rail-moon-way-v1','rail-moon-own-v1'].some(k=>{const a=row(k)?.lines;return Array.isArray(a)&&a.length===3&&a.some(l=>l&&typeof l==='object');});
 const moon=seen('moon')||!!(saved&&done.length)||works;
 const space=(moon&&!seen('moon-guide'))||seen('space')||read('rail-adventure-v1:stamp:hoshimi')==='1'||['1','2'].includes(read('rail-hoshimi-return-v1'));
 return {space,moon,farm,ufo:seen('ufo')};
}

export const destinations=[['space','🚀','宇宙の探索編','星見島の宇宙センターへ'],['moon','🌕','月の探索編','月の旅をつづける'],['farm','🌱','月面農園','育てる場所を選ぶ']];
