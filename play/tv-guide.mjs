let guide;

export function openGuide(entry) {
  if (!guide) {
    const template = document.createElement('template');
    template.innerHTML = `<style>
#tv-guide {box-sizing:border-box;width:min(28rem,94vw);max-height:88vh;max-height:88dvh;overflow:auto;border:1px solid #b5cabc;border-radius:15px;padding:18px 20px;color:#173e32;background:#fffef9;font:1rem/1.55 system-ui,sans-serif}
#tv-guide::backdrop {background:#102c23a8}
#tv-guide h2 {margin:0;font-size:1.3rem}
#tv-guide select,#tv-guide button {font:inherit;min-height:44px;border:1px solid #688373;border-radius:9px;padding:6px 12px}
#tv-guide select {color:inherit;background:white}
#tv-guide li+li {margin-top:.5em}
#tv-guide footer {position:sticky;bottom:-18px;padding:8px 0;background:#fffef9}
#tv-guide button {color:white;background:#215c42;font-weight:700}
#tv-guide a {color:#165c42}
#tv-guide label {display:flex;align-items:center;flex-wrap:wrap;gap:8px}
#tv-guide details {padding-bottom:8px}
</style><dialog id="tv-guide" aria-labelledby="tv-guide-title"><h2 id="tv-guide-title">テレビで遊ぶ</h2><p>手元で運転すると、テレビにも同じ景色と操作ボタンが映ります。</p><label>使っている端末 <select id="tv-device"><option value="ios">iPhone・iPad</option><option value="android">Android</option><option value="pc">パソコン</option></select></label>
<section data-device="ios"><a href="./tv.html" target="_blank" rel="noopener" style="display:block;padding:12px;text-align:center;background:#166249;color:white;border-radius:10px;margin:12px 0;font-weight:bold">横画面の運転台で試す ↗</a><small>駅のある街を別タブで開きます。</small><ol><li>iPhone・iPadと、AirPlay対応テレビまたはApple TVを同じWi-Fiにつなぎます。</li><li>コントロールセンターで「画面ミラーリング」（四角が2枚重なったマーク）を押し、テレビの名前を選びます。</li><li>この画面に戻り、「案内を閉じる」を押します。</li></ol><details><summary>テレビが出ないとき・終了するとき</summary><p>テレビのAirPlay設定とWi-Fi名を確認してください。終わるときは「画面ミラーリング」で「ミラーリングを停止」を選びます。</p><a href="https://support.apple.com/ja-jp/102661" target="_blank" rel="noopener">Appleの図入り手順</a></details></section>
<section data-device="android" hidden><ol><li>スマホとGoogle Cast対応テレビ（またはChromecast）を同じWi-Fiにつなぎます。</li><li>Google Homeでテレビのタイルを長押しし、キャストアイコンから「画面をキャスト」を選びます。アプリを選ぶ場合は、ゲームを開いているブラウザを選びます。</li><li>この画面に戻り、「案内を閉じる」を押します。</li></ol><details><summary>テレビが出ないとき・終了するとき</summary><p>テレビのCast対応とWi-Fi名を確認してください。終わるときはGoogle Homeでキャストを停止します。</p><a href="https://support.google.com/googlecast/answer/6059461?hl=ja" target="_blank" rel="noopener">Googleの接続案内</a></details></section>
<section data-device="pc" hidden><ol><li>パソコンの映像出力とテレビをHDMIケーブルでつなぎます。</li><li>テレビの入力を、ケーブルを挿したHDMIに切り替えます。</li><li>パソコンの画面設定で「複製」または「ミラーリング」を選び、この画面に戻ります。</li></ol><details><summary>映らないとき・終了するとき</summary><p>テレビの入力番号と、パソコン側の映像出力を確認してください。終わるときはケーブルを外します。</p></details></section>
<footer><button data-close class="primary">案内を閉じる</button></footer></dialog>`;
    document.body.append(template.content);
    guide = document.querySelector('#tv-guide');
    const device = guide.querySelector('select');
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    device.value = ios ? 'ios' : /Android/i.test(navigator.userAgent) ? 'android' : 'pc';
    function showDevice() {
      for (const section of guide.querySelectorAll('[data-device]')) {
        section.hidden = section.dataset.device !== device.value;
      }
    }
    showDevice();
    device.addEventListener('change', showDevice);
    guide.querySelector('[data-close]').addEventListener('click', () => guide.close());
  }
  if (guide.open) return;
  const options = entry.closest('details');
  guide.addEventListener('close', () => {
    options.open = false;
    const menu = options.closest('#file-menu');
    if (menu) {
      menu.querySelector('#menu-close').click();
      document.querySelector('#menu').focus();
    } else {
      options.querySelector('summary').focus();
    }
  }, {once:true});
  guide.showModal();
}
