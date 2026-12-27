/* まちとレール アクセス解析（GA4）。
 * ゲームの処理は書き換えず、ボタンの操作と画面の変化を外から見て、回数と秒数だけを送る。
 * 電車の名前・写真・文字・街の配置など、作品の中身は送らない。
 * 数えない端末：?nocount=1 を一度開くと、その端末では読み込まない（?nocount=0 で戻す）。 */
const ID = 'G-W01HN3PX55';
const KEY = 'dev_nocount';
const CROSSING_GAME = '/play/crossing.html';
const CROSSING_GUIDE = '/guide/crossing/';
const crossingGame = location.pathname === CROSSING_GAME;
const crossingGuide = location.pathname === CROSSING_GUIDE || location.pathname === CROSSING_GUIDE + 'index.html';

function toast(msg) {
  const d = document.createElement('div');
  d.textContent = msg;
  d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;' +
    'background:#222;color:#fff;padding:10px 16px;border-radius:10px;font:14px/1.4 sans-serif;';
  (document.body || document.documentElement).appendChild(d);
  setTimeout(() => d.remove(), 4000);
}

function counted() {
  const q = new URLSearchParams(location.search).get('nocount');
  try {
    if (q === '1') localStorage.setItem(KEY, '1');
    if (q === '0') localStorage.removeItem(KEY);
    if (q === '1' || q === '0') toast(q === '1' ? 'この端末は かぞえません（アクセス解析オフ）' : 'この端末も かぞえます（アクセス解析オン）');
  } catch (e) {}
  // 端末保存ができないブラウザや案内の描画失敗時にも、除外指定を優先する。
  if (q === '1') return false;
  try { if (localStorage.getItem(KEY) === '1') return false; } catch { return false; }
  // 本番の住所以外（旧住所・手元の検査）では送らない。
  return location.hostname === 'rail.jr-genius.jp' && location.protocol === 'https:';
}

function start() {
  if (window.__railAnalytics || !counted()) return;
  window.__railAnalytics = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  const config = { allow_google_signals: false, allow_ad_personalization_signals: false };
  if (crossingGame || crossingGuide) {
    config.page_location = location.origin + (crossingGame ? CROSSING_GAME : CROSSING_GUIDE);
    config.page_referrer = crossingReferrer();
  }
  window.gtag('config', ID, config);
  if (crossingGame || location.pathname === '/play/game.html') watchCrossing();
  if (location.pathname === '/play/game.html') watchArcade();
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(tag);
  // ガイドの位置別に、ゲームへのリンクを押した操作だけを数える。
  // 行き先のURL・リンク文字列・作品情報は送らない。読み込み完了と発車は別イベント。
  if (location.pathname.startsWith('/guide/')) {
    onClick('main.article a[href^="/play/"]', (link, event) => {
      if (!event.isTrusted) return;
      send(link.closest('.launch') ? 'guide_play_top' : 'guide_play_end');
    });
  }
  if (document.getElementById('world') && document.getElementById('play')) watchGame();
  if (document.getElementById('accept') && document.getElementById('receive')) watchMove();
}

function crossingReferrer() {
  try {
    const referrer = new URL(document.referrer);
    if (!['https:', 'http:'].includes(referrer.protocol)) return '';
    const knownPaths = ['/', '/play/', '/play/index.html', CROSSING_GAME, CROSSING_GUIDE];
    const path = referrer.origin === location.origin && knownPaths.includes(referrer.pathname) ? referrer.pathname : '/';
    return referrer.origin + path;
  } catch {
    return '';
  }
}

function watchCrossing() {
  const actions = new Set(['start', 'kind', 'sound', 'workshop', 'save', 'keeper', 'guide']);
  const limits = { kind: 16, sound: 20 };
  const sent = new Set();
  let departs = 0;
  const fromGuide = new URLSearchParams(location.search).get('from') === 'guide';
  window.addEventListener('rail-crossing', event => {
    const { action, value } = event.detail || {};
    // 「はっしゃ！」で電車が出た回数。自動で来た電車は含まない。街の発車（depart）とは別に数える。
    if (action === 'depart' && crossingGame) {
      departs++;
      if (departs <= 50) send('crossing_depart', { nth: band(departs) });
      return;
    }
    if (!actions.has(action)) return;
    const limit = limits[action];
    if (limit && (!Number.isInteger(value) || value < 0 || value >= limit)) return;
    // 操作と選択肢をページ内で一度ずつ集計する。作品名や設定値は受け取らない。
    const key = limit ? action + ':' + value : action;
    if (sent.has(key)) return;
    sent.add(key);
    const params = limit ? { [action]: value, place: crossingGame ? 'crossing' : 'town' } : {};
    if (action === 'start' && fromGuide) { params.entry = 'guide'; send('crossing_guide_start'); }
    send('crossing_' + action, params);
  });
}

// 船のゲームセンター。遊んだ台、景品が何種類になったか、全部そろったかだけを数える。景品の名前は受け取らない。
// arcade_complete は全部そろった時の1回だけ。arcade_after_complete は、そろえた人がその後も遊んだ時（ページごとに1回）。
function watchArcade() {
  const steps = [1, 10, 30, 50];
  const sent = new Set();
  function once(name, params, key = name) {
    if (sent.has(key)) return;
    sent.add(key);
    send(name, params);
  }
  window.addEventListener('rail-arcade', event => {
    const { action, value, game } = event.detail || {};
    if (action === 'play' || action === 'again') {
      if (typeof game !== 'string' || !/^[a-z-]{1,20}$/.test(game)) return;
      once('arcade_play', { game }, 'play:' + game);
      if (action === 'again') once('arcade_after_complete');
    } else if (action === 'preview' || action === 'visit') {
      // ほかのゲームの紹介を見た人と、「あそぶ」を押した人。
      if (typeof game === 'string' && /^site-[a-z]{1,12}$/.test(game)) once('arcade_' + action, { game }, action + ':' + game);
    } else if (action === 'kind' && steps.includes(value)) once('arcade_kinds_' + value);
    else if (action === 'complete') once('arcade_complete');
  });
}

function send(name, params) {
  try { window.gtag('event', name, params || {}); } catch (e) {}
}
const $ = s => document.querySelector(s);
const band = n => (n > 20 ? '21+' : String(n));
// ボタンを押したとき（ゲーム側の処理より先に呼ばれるが、ゲームの動きは変えない）
function onClick(selector, fn) {
  document.addEventListener('click', e => {
    const el = e.target instanceof Element ? e.target.closest(selector) : null;
    if (el) { try { fn(el, e); } catch (err) {} }
  }, true);
}
// 条件が満たされるまで待つ（ゲームの処理が終わった後の画面を見る）
function after(test, ms, fn) {
  const t0 = Date.now();
  const tick = () => {
    let ok = false;
    try { ok = test(); } catch (e) {}
    if (ok) { try { fn(); } catch (e) {} return; }
    if (Date.now() - t0 < ms) setTimeout(tick, 200);
  };
  setTimeout(tick, 0);
}
// 見本の街・わたしの街などの種類だけ（名前や中身ではない）。
// 街の一覧は開いたときに作り直されるので、そのときの印を覚え、切り替えたらこちらで更新する。
let knownTown = '';
const townId = () => knownTown;
function readTownList() { knownTown = $('#town-chooser[open] .town-card[aria-current="true"]')?.dataset.townId || knownTown; }

// 遊び方別の到達人数。名前・座標・写真や保存庫のIDは読み取らない。
function watchProgress(){
  const world=$('#world'),sent=new Set();
  function once(key){
    if(!sent.has(key)){sent.add(key);send(key);}
  }
  world.addEventListener('stationplaced',()=>once('station_place'));
  world.addEventListener('fielddeparture',()=>once('town_depart'));
  const watchView=()=>{
    const mode=world.dataset.view;
    if(mode==='airliner')once('ride_plane');
    if(mode==='heli-ride')once('ride_heli');
    if(mode==='ship-deck')once('ride_ship');
  };
  new MutationObserver(watchView).observe(world,{attributes:true,attributeFilter:['data-view']});
  watchView();
  onClick('#next-stop button:first-child',()=>once('invite_build'));
  onClick('#next-stop button:last-child',()=>once('invite_stay'));
  new MutationObserver(()=>{
    if($('#next-stop'))once('town_invite');
  }).observe($('#stage'),{childList:true});
  let lesson=null;
  function watchLesson(){
    if(document.body.classList.contains('lake-cruise-active'))once('ride_ship');
    const box=$('#town-lesson[open]');
    if(box===lesson)return;
    lesson=box;
    if(!box)return;
    send('lesson_start');
    const count=box.querySelector('#lesson-count');
    let completed=false;
    function check(){
      if(!completed&&count.textContent==='完成！'){
        completed=true;
        send('lesson_complete');
      }
    }
    const changes=new MutationObserver(check);
    changes.observe(count,{childList:true});
    check();
    box.addEventListener('close',()=>{
      changes.disconnect();
      if(!completed)send('lesson_manual');
    },{once:true});
  }
  new MutationObserver(watchLesson).observe(document.body,{childList:true,attributes:true,attributeFilter:['class']});
  watchLesson();
  // 連絡船は出港時に記録。乗り場を開いただけ、または送迎バスなら数えない。
  function transfers(){
    const ferry=$('#ferry-menu');
    if(!ferry)return false;
    new MutationObserver(()=>{
      if(ferry.dataset.leg==='out'&&ferry.getAttribute('aria-label')==='街を結ぶ連絡船')once('ride_ship');
      if(!sent.has('reach_orbit')&&ferry.querySelector('.flight-altitude:not([hidden])')?.textContent.startsWith('400,000 m'))once('reach_orbit');
    }).observe(ferry,{childList:true,subtree:true,attributes:true,attributeFilter:['data-leg']});
    return true;
  }
  if(!transfers())after(()=>$('#ferry-menu'),180000,transfers);
}

function watchVisit(){
  // 端末の暦日で準備完了した日を基準にする。再読込で再訪を重複させない。
  try{
    const d=new Date(),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
    const key='rail-first-play-day',first=Number(localStorage.getItem(key));
    if(!Number.isInteger(first)||first<1||day<first){
      localStorage.setItem(key,String(day));send('play_first_day');
    }else if((day-first===1||day-first===7)&&localStorage.getItem('rail-return-day')!==String(day)){
      localStorage.setItem('rail-return-day',String(day));
      send(day-first===1?'play_day_1':'play_day_7');
    }
  }catch{}
  let from=document.hidden?null:performance.now(),total=0,timer;
  const goals=[[300000,'play_5min'],[900000,'play_15min']];
  function tick(){
    clearTimeout(timer);
    const now=performance.now();
    if(from!==null)total+=now-from;
    from=document.hidden?null:now;
    while(goals.length&&total>=goals[0][0])send(goals.shift()[1]);
    if(!goals.length)document.removeEventListener('visibilitychange',tick);
    else if(from!==null)timer=setTimeout(tick,Math.ceil(goals[0][0]-total));
  }
  document.addEventListener('visibilitychange',tick);
  tick();
}

function watchGame() {
  watchProgress();
  const t0 = Date.now();
  let departs = 0, saves = 0, switches = 0, ready = false;

  // 1：遊べる状態になった（読み込みにかかった秒数）
  after(() => $('#loading')?.hidden, 180000, () => {
    ready = true;
    watchVisit();
    send('play_ready', { sec: Math.round((Date.now() - t0) / 1000) });
  });

  // 2：発車（停止ではなく走り出したとき）
  onClick('#play', btn => {
    const was = btn.textContent;
    if (!was.includes('発車')) return;
    after(() => btn.textContent.includes('停止'), 2000, () => {
      departs++;
      if (departs <= 50) send('depart', { nth: band(departs), town: townId() });
    });
  });

  // 3：電車づくりを開いた／電車を保存した（保存できたときだけ「この端末に保存済み」が書き込まれる）
  onClick('#paint-open', () => send('workshop_open', {}));
  onClick('#paint-save', btn => {
    const status = $('#save-status');
    if (btn.disabled || !status) return;
    const kind = btn.textContent.includes('上書き') || btn.textContent.includes('変更') ? 'update' : 'new';
    const obs = new MutationObserver(() => {
      if (!status.textContent.includes('保存済み')) return;
      obs.disconnect();
      saves++;
      send('train_save', { kind, nth: band(saves) });
    });
    obs.observe(status, { childList: true, characterData: true, subtree: true });
    setTimeout(() => obs.disconnect(), 120000); // 上書きの確認に答える時間も見る
  });

  // 4：街を切り替えた（選んだ街の種類だけ）
  onClick('#mode-build, #town-menu-open', () => after(() => $('#town-chooser')?.open, 3000, readTownList));
  onClick('.town-card', card => {
    const to = card.dataset.townId || '';
    if (card.getAttribute('aria-current') === 'true') return;
    const toastEl = $('#toast');
    if (!toastEl) return;
    // 切り替えが済むと「街を開きました。」と案内が新しく書き込まれる（やめた・失敗したときは出ない）
    const obs = new MutationObserver(() => {
      if (!toastEl.textContent.startsWith('街を開きました')) return;
      obs.disconnect();
      knownTown = to; switches++;
      if (switches <= 30) send('town_switch', { to });
    });
    obs.observe(toastEl, { childList: true, characterData: true, subtree: true });
    setTimeout(() => obs.disconnect(), 60000);
  });
  onClick('#town-empty', () => send('town_build', { from: 'empty' }));
  onClick('#town-edit-current', () => send('town_build', { from: 'current', town: townId() }));

  // 5：街をファイルに保存・写真・録画
  onClick('#save-town', () => send('town_file_save', {}));
  onClick('#photo', () => send('photo_save', {}));
  onClick('#record, #auto-record', b => send('video_record', { auto: b.id === 'auto-record' ? 1 : 0 }));

  // 6：ページを離れた・閉じた（遊んだ秒数と回数。同じ内容なら2度送らない）
  let last = '';
  function leave() {
    const sec = Math.round((Date.now() - t0) / 1000);
    const key = [departs, saves, switches, ready].join('|');
    if (key === last) return;
    last = key;
    send('leave', {
      sec, ready: ready ? 1 : 0, departs: band(departs), saves: band(saves), switches: band(switches),
      town: townId(), transport_type: 'beacon'
    });
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
  window.addEventListener('pagehide', leave);
}

function watchMove() {
  // 旧住所からの作品を受け取れた（ファイルか、旧住所の画面からの直接コピーか）
  onClick('#accept', () => {
    const how = document.getElementById('file')?.files?.length ? 'file' : 'window';
    after(() => !document.getElementById('play')?.hidden, 30000, () => send('move_receive', { how }));
  });
}

// 専用ページのゲームモジュールより先に待ち受ける。Googleタグの取得中はdataLayerに積む。
if (!crossingGame && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
