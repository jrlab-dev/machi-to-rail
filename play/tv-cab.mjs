const el = selector => document.querySelector(selector);
const controls = ['brake','coast','go','horn','pause','sound'];
const bridge = window.railLink;
const remote = bridge?.role === 'remote';
const dialog = el('dialog');
const frame = document.createElement('iframe');
const game = selector => frame.contentDocument?.querySelector(selector);
let ready = false;
function render(status) {
  ready = !!status;
  for (const key of controls) el('#'+key).disabled = !ready;
  if (!ready) { el('#state').textContent='準備中'; return; }
  el('b').textContent = status.speed;
  if (remote) el('#speed').style.setProperty('--level', Math.min(100,status.speed/54*100)+'%');
  el('#state').textContent = status.label;
  el('#pause').textContent = status.running ? '停止' : '発車';
  el('#sound').setAttribute('aria-pressed', String(status.sound));
}
function command(key) {
  if (!ready || !controls.includes(key)) return;
  if (remote) return bridge.send(key);
  if (key==='horn') game('#cab-horn').click();
  else if (key==='sound') game('#sound').click();
  else if (key==='pause' && game('#play').textContent.includes('停止')) game('#play').click();
  else {
    const lever = game('#cab-lever');
    lever.value = key==='brake' ? -4 : key==='coast' ? 0 : 3;
    lever.dispatchEvent(new Event('input',{bubbles:true}));
  }
  read();
}
function read() {
  const camera = JSON.parse(game('#world').dataset.telemetry || '{}').camera;
  const running = game('#play').textContent.includes('停止');
  const status = {running, speed:running ? Math.round(Math.abs(camera?.speed || 0)*3.6) : 0,
    label:running ? game('#cab-control output').textContent : '停車中',
    sound:game('#sound').getAttribute('aria-pressed')==='true'};
  render(status);
  bridge?.update(status);
}
function stop() {
  if (ready && !remote && game('#play')?.textContent.includes('停止')) command('pause');
}
for (const key of controls) el('#'+key).onclick = () => command(key);
render(null);
if (remote) {
  document.body.className='remote';
  el('#exit').hidden=el('#help').hidden=true;
  bridge.connect(render);
} else {
  el('#help').onclick=()=>dialog.showModal();
  const audio=el('audio');
  el('#listen').onclick=async()=>{
    try {
      audio.currentTime=0;
      await audio.play();
      el('#result').textContent='聞こえなければ、テレビの消音と音量を確認してね。';
    } catch { el('#result').textContent='警笛を再生できませんでした。もう一度押してね。'; }
  };
  dialog.onclose=()=>{
    audio.pause();
    if(!frame.isConnected) startCab();
  };
  el('#start').onclick=()=>dialog.close();
  if (!bridge) dialog.showModal();
  else startCab();
}
function startCab() {
  el('#start').textContent='運転台に戻る';
  frame.title='駅のある街の運転席';
  frame.src='./game.html?town=district';
  el('footer').before(frame);
  const fail = setTimeout(()=>{
    el('#info').textContent='読込に失敗';
    el('#help').textContent='再読込';
    el('#help').onclick=()=>location.reload();
  },45000);
  let started=false;
  const timer=setInterval(()=>{
    if (!game('#loading')?.hidden) return;
    if (!started) {
      started=true;
      const css=frame.contentDocument.createElement('style');
      css.textContent='body> :not(main),main> :not(#stage),#stage> :not(#world){display:none!important}html body main,html body main #stage{position:fixed!important;inset:0!important;height:100%!important;width:100%!important}';
      frame.contentDocument.head.append(css);
      game('[data-camera="front"]').click();
    }
    if (game('#cab-control').hidden) return;
    clearInterval(timer);
    clearTimeout(fail);
    read();
    setInterval(read,250);
    bridge?.host(command,stop);
  },150);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
}
