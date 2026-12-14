const video = document.querySelector('#town-demo');
const start = video.nextElementSibling;
start.hidden = false;
video.controls = false;
function showControls() {
  start.hidden = true;
  video.controls = true;
}
function playMovie() {
  showControls();
  video.focus({preventScroll: true});
  video.play().catch(showControls);
}
start.addEventListener('click', playMovie);
document.querySelector('.movie-jump')?.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  document.querySelector('#town-movie').scrollIntoView({behavior: 'instant', block: 'center'});
  playMovie();
});
video.addEventListener('play', showControls);
video.addEventListener('error', showControls);

const summary = document.querySelector('#town-summary');
const intro = summary.textContent;
const compact = matchMedia('(max-width: 860px)');
const steps = [
  [0, "駅から、街をつくろう。"],
  [4.5, "平地を開いて「複線の環状線」を選ぼう"],
  [8, "丸い印が駅。「ここに置く」で決定！"],
  [11.5, "２つの駅が、ぐるっとつながった！"],
  [17.5, "次は「街をまとめて置く」を選ぼう"],
  [20.5, "黄色いところに、道と建物ができるよ"],
  [23.5, "「ここに置く」で、駅前がにぎやかに！"],
  [28, "駅ビルのとなりには、噴水のある公園も。"],
  [31, "駅の反対側に「商店街」をつくろう"],
  [33.5, "線路から少し離れた、空き地をタップ"],
  [36, "向きと場所を見て「ここに置く」"],
  [38, "道の両側に、お店が並んだ！"],
  [40, "左には「住宅街」を置こう"],
  [44.5, "右には「駅前ビル街」を置こう"],
  [49.5, "道が２か所、途切れてるね。「道路・緑」へ"],
  [51.5, "「直線道路」で道をつなごう"],
  [53.5, "すき間を１つずつタップ"],
  [56.5, "１本の通りができた！"],
  [58, "道具をスクロールして「木」を選ぼう"],
  [60, "駅に沿って木を植えたら、並木道に。"],
  [63, "「×」で編集を終えて、街をながめよう"],
  [65, "さっき植えた木が、駅の手前に見えるよ"],
  [68, "「発車」を押して、出発！"],
  [70.5, "駅を出たら、ビル街のほうへ。"],
  [75.5, "自分でつくった街を、電車が走る。"],
  [80, "運転席からは、こんな景色！"],
  [83.5, "昼も、夕方も、夜も。"],
  [88, "きみは、どんな街をつくる？"],
  [90, "さっきの街を、もっと大きく！"],
  [93.5, "街に空港をつくって、飛行機で出発！"],
  [98.33, "ほかの街にも行ってみよう。ビルの谷間を走りぬけて…"],
  [100, "赤い鉄橋を渡って、山の上へ！"],
  [102.5, "モノレールで海の上を走ろう"],
  [104.17, "船に乗りかえて、灯台のそばへ。"],
  [106.67, "ビルの屋上から、ヘリで空へ！"],
  [109.17, "飛行機で海をひとっ飛び！"],
  [111.67, "きみは、どの列車で行こう？"],
  [115, "まちとレール　つくった街を、走ろう。"]
];

function showStep() {
  const time = video.currentTime;
  const show = !video.ended && !video.error && time > 0 && (compact.matches || video.paused);
  const cue = show ? steps.filter(([at]) => at <= time).pop() : null;
  const copy = cue ? cue[1] : intro;
  if (summary.textContent !== copy) {
    summary.textContent = copy;
    summary.classList.toggle('movie-tip', show);
  }
}
for (const event of ['timeupdate', 'play', 'pause', 'ended', 'seeked', 'error']) {
  video.addEventListener(event, showStep);
}
compact.addEventListener('change', showStep);
