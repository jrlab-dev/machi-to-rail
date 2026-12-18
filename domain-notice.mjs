const collections=document.getElementById('rail-collections');
if(collections){
  collections.textContent='引っ越し・保存庫を選ぶ';
  collections.hidden=false;
}
import('/rail-analytics.mjs?v=journey-1').catch(()=>{});
if(location.pathname.startsWith('/play')&&new URLSearchParams(location.search).has('start'))import('/play-start.mjs?v=20261129').catch(()=>{});
