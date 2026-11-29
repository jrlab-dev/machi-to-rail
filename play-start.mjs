/* /play/?start=<名前> で、選んだ遊びから始める補助（ゲーム本体は書き換えない）。
 * 街：district・intercity・mountain・tokyo・island・suspended
 * workshop：電車工房を開く
 * ゲームが「街を切り替えますか？」と確かめるときは、自動では答えない（遊ぶ人が選ぶ）。
 * 一度動いたら住所から start を外し、再読み込みで繰り返さない。 */
const TOWNS = ['district', 'intercity', 'mountain', 'tokyo', 'island', 'suspended'];
const $ = s => document.querySelector(s);
const want = new URLSearchParams(location.search).get('start');

function dropParam() {
  try {
    const u = new URL(location.href);
    u.searchParams.delete('start');
    history.replaceState(history.state, '', u.pathname + (u.search || '') + u.hash);
  } catch (e) {}
}
function waitFor(test, ms) {
  return new Promise(ok => {
    const t0 = Date.now();
    const tick = () => {
      let v = false;
      try { v = test(); } catch (e) {}
      if (v) return ok(true);
      if (Date.now() - t0 > ms) return ok(false);
      setTimeout(tick, 200);
    };
    tick();
  });
}

async function run() {
  if (!want || !$('#world')) return;
  dropParam();
  if (!(await waitFor(() => $('#loading')?.hidden && !$('#mode-build')?.disabled, 120000))) return;
  if (want === 'workshop') {
    const b = $('#paint-open');
    if (b && !b.disabled) b.click();
    return;
  }
  if (!TOWNS.includes(want)) return;
  $('#mode-build')?.click();
  if (!(await waitFor(() => $('#town-chooser')?.open && $(`.town-card[data-town-id="${want}"]`), 5000))) return;
  const card = $(`.town-card[data-town-id="${want}"]`);
  if (card.getAttribute('aria-current') === 'true') {
    $('#town-close')?.click(); // すでにその街
    return;
  }
  card.click();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
else run();
