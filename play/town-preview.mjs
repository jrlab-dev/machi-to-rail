import {previewSound} from './speaker-output.mjs';
import {bindTownCaptions} from './town-captions.mjs';

// 街の切り替えは、既存の「平地」ボタン（または入口のリンク）に任せる。
const plain = document.querySelector('button[data-field="plain"],a[data-build="field-plain"]');
const chooser = document.querySelector('#town-chooser');
const preview = document.createElement('dialog');
preview.id = 'town-preview';
preview.setAttribute('aria-labelledby', 'town-preview-title');
preview.innerHTML = `
  <div class="preview-heading"><h2 id="town-preview-title">駅から街をつくろう！</h2>
    <button type="button" class="preview-close" aria-label="動画を閉じる" autofocus>×</button></div>
  <video width="1280" height="720" controls playsinline preload="none" aria-labelledby="town-preview-title" aria-describedby="preview-caption"></video>
  <p id="preview-caption">駅と線路を置いて、駅前に街をつくろう。</p>
  <div class="preview-actions">
    <button type="button" class="preview-build">平地でつくる →</button>
    <small>平地に作った街があれば、続きから開きます。</small>
  </div>`;
document.body.append(preview);
const movie = preview.querySelector('video');
const caption = preview.querySelector('#preview-caption');
const build = preview.querySelector('.preview-build');
const intro = caption.textContent;
bindTownCaptions(movie, caption);
movie.addEventListener('ended', () => {
  caption.textContent = '今度は、自分の街をつくってみよう！';
});
movie.addEventListener('error', () => {
  if (movie.hasAttribute('src')) caption.textContent = '動画を読み込めませんでした。閉じて、もう一度お試しください。';
});
function stop() {
  movie.pause();
  movie.removeAttribute('src');
  movie.load();
}
preview.addEventListener('close', () => { if (!preview.open) stop(); });
preview.querySelector('.preview-close').onclick = () => preview.close();
preview.addEventListener('keydown', event => event.stopPropagation());
chooser?.addEventListener('close', () => preview.close());
window.addEventListener('pagehide', () => {
  if (preview.open) { preview.close(); stop(); }
});
build.onclick = () => {
  preview.close();
  plain.click();
};
for (const button of document.querySelectorAll('.town-example')) {
  button.onclick = () => {
    const photo = button.querySelector('img').src;
    movie.poster = photo;
    caption.textContent = intro;
    build.textContent = plain.textContent.includes('つづき') ? '平地のつづきから →' : '平地でつくる →';
    preview.showModal();
    movie.src = new URL('build-town.mp4?v=20261214', photo).href;
    previewSound(movie);
    movie.play().catch(error => {
      if (error.name === 'NotAllowedError' && preview.open) caption.textContent = '動画の再生ボタンを押してね。';
    });
  };
  button.hidden = false;
}
