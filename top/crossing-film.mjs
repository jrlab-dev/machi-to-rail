const link=document.querySelector('.film-link');
if(link && typeof HTMLDialogElement!=='undefined' && HTMLDialogElement.prototype.showModal){
 const dialog=document.createElement('dialog');
 dialog.id='crossing-film';
 dialog.setAttribute('aria-label','踏切ゲームの紹介動画・30秒');
 dialog.innerHTML=`
   <div class="strip"><strong>カンカン！ 踏切ゲーム</strong><button type="button" autofocus>とじる ×</button></div>
   <video controls playsinline preload="none" width="1280" height="720" aria-label="踏切ゲームの紹介動画・30秒"></video>
   <p hidden>動画を読み込めませんでした。<a>動画を直接開く</a></p>
   <div class="after"><a>ふみきりであそぶ →</a></div>`;
 const player=dialog.querySelector('video'),error=dialog.querySelector('p');
 dialog.querySelector('.after a').href=document.querySelector('a[href*="/play/crossing.html"]').href;
 error.querySelector('a').href=link.href;
 document.body.append(dialog);
 link.setAttribute('aria-haspopup','dialog');
 link.setAttribute('aria-controls',dialog.id);
 link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
   event.preventDefault();
   document.querySelector('#town-demo')?.pause();
   error.hidden=true;
   dialog.showModal();
   player.poster='/top/crossing-game.webp?v=bell-2';
   player.src=link.href;
   player.play().catch(()=>{ /* 標準の再生ボタンからも開始できる */ });
 });
 player.addEventListener('error',()=>{if(dialog.open&&player.hasAttribute('src'))error.hidden=false;});
 function stop(){
   player.pause();
   player.removeAttribute('src');
   player.load();
 }
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 });
 dialog.addEventListener('close',stop);
 window.addEventListener('pagehide',()=>{if(dialog.open){stop();dialog.close();}});
}
