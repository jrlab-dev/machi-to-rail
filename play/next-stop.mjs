// 運転を止めず、動き出してから最初の停車でだけ誘う。
export function vacantLand(store){
  if(store.temporary)return null;
  return ['field-plain','field-river','field-coast'].find(id=>id!==store.active&&!store.slots[id])||null;
}
export function arrivalGate(){
  let moving=false;
  return (running,speed,dwell)=>{
    if(!running){moving=false;return false;}
    if(dwell){const arrived=moving;moving=false;return arrived;}
    if(speed>.5)moving=true;
    return false;
  };
}
export function drivingKey(e){
  if(e.isComposing||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||
     e.target?.isContentEditable||e.target?.closest?.('input,textarea,select,a,dialog,[role=textbox]'))return '';
  if(e.repeat)return '';
  return ({KeyP:'play',KeyW:'up',KeyS:'down',KeyR:'repeat'})[e.code]||'';
}
export function setupNextStop({canUse,keys,offer,begin,canvas}){
  const seen='rail-first-stop-v1';
  let done=false,shade=null,timer;
  try{done=window.localStorage.getItem(seen)==='1';}catch{}
  const arrived=arrivalGate();
  const play=document.getElementById('play');
  play.setAttribute('aria-keyshortcuts','P');
  play.title='P キーで発車・停止';
  function hide(){
    clearTimeout(timer);
    if(shade?.contains(document.activeElement))canvas.focus({preventScroll:true});
    shade?.remove();shade=null;
  }
  function invite(id){
    const place={'field-plain':'平地','field-river':'川のある平地','field-coast':'海辺'}[id];
    const card=document.createElement('aside');
    card.id='next-stop';
    card.setAttribute('aria-label','駅に着いたよ');
    card.innerHTML='<img alt="" src="assets/towns/district.webp"><div><strong>この電車で、きみの街を走ろう</strong><small></small><div><button type="button">街をつくる</button><button type="button">運転をつづける</button></div></div>';
    card.querySelector('small').textContent=place+'に駅と線路をいっしょにつくるよ。';
    const [go,stay]=card.querySelectorAll('button');
    go.onclick=()=>{
      const ok=canUse()&&offer()===id;
      hide();
      if(ok)begin(id);
    };
    stay.onclick=hide;
    shade=card;
    document.getElementById('stage').append(card);
    done=true;
    try{window.localStorage.setItem(seen,'1');}catch{}
    const expire=()=>{if(!card.contains(document.activeElement)&&!card.matches(':hover'))hide();else timer=setTimeout(expire,2000);};
    timer=setTimeout(expire,16000);
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&shade){hide();return;}
    const action=drivingKey(e);
    if(action&&canUse()&&keys(action))e.preventDefault();
  });
  return (playing,speed,dwell)=>{
    if(done&&!shade)return;
    if(!canUse()){hide();arrived(false);return;}
    if(shade){if(!offer())hide();return;}
    if(arrived(playing,speed,dwell)){
      const id=offer();
      if(id)invite(id);
    }
  };
}
