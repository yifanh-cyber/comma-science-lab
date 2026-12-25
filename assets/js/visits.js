/* 首頁右上角的到訪人次。
 *
 * 這個站沒有後端，所以「全站人次」只能跟站外的計數器要 ——
 * 這是整個 repo 裡第二個對外請求，第一個是 sci-music.js 抓本地配樂。
 *
 * 選 Abacus 的理由只有一個：它存的就只是一個整數。
 * 不發 cookie、不記 IP、不知道來的是誰，也拿不到作答或任何進度。
 * 換成一般的流量分析服務就會變成「把每位學生的來訪丟給第三方」，
 * 跟家長頁寫的那幾句話直接打架。
 *
 * 一個瀏覽器分頁的工作階段只加一次，重新整理不會灌水。
 * 服務掛掉、被擋、或離線時整個元件不出現 —— 首頁不會因為一個計數器壞掉。
 */
(function (w) {
  'use strict';

  const API = 'https://abacus.jasoncameron.dev';
  const NS = 'comma-science-lab';
  const KEY = 'site';
  const SEEN = 'commaScienceArena.visit.counted';

  /* 計數器是今天才掛上去的，站本身早就上線了，從 0 開始會顯示得比實際少。
   * 底數加在前端，遠端那個整數還是從 0 自己累加 ——
   * 以後要把底數收掉，改這一行就好，不會動到已經累積的次數。
   * 1217 不是 1220：上線前測了 3 次，扣掉之後第一位真實訪客看到的才是 1220。 */
  const BASE = 1217;

  const doc = w.document;
  if (doc.getElementById('siteVisits')) return;

  /* 這個工作階段已經算過就只讀數字，不要再加。
   * sessionStorage 被鎖住（無痕的某些設定）時當作沒算過，頂多多加一次。 */
  function counted() {
    try { return sessionStorage.getItem(SEEN) === '1'; } catch (_) { return false; }
  }
  function mark() {
    try { sessionStorage.setItem(SEEN, '1'); } catch (_) {}
  }

  const box = doc.createElement('div');
  box.id = 'siteVisits';
  box.hidden = true;
  box.style.cssText = [
    'position:absolute',
    'top:max(12px,env(safe-area-inset-top))',
    'right:max(16px,env(safe-area-inset-right))',
    'z-index:5',
    'display:inline-flex;align-items:center;gap:6px',
    'height:34px;padding:0 12px',
    'font:600 12px/1 var(--mono,ui-monospace,monospace)',
    'letter-spacing:.06em;white-space:nowrap',
    'color:var(--txt-dim,#8a91a6)',
    'background:rgba(10,12,20,.66)',
    'box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.14))',
    'border-radius:18px',
    'pointer-events:none'
  ].join(';');

  const eye = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  eye.setAttribute('viewBox', '0 0 24 24');
  eye.setAttribute('width', '15');
  eye.setAttribute('height', '15');
  eye.setAttribute('aria-hidden', 'true');
  eye.style.cssText = 'flex:none;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linejoin:round;stroke-linecap:round';
  eye.innerHTML = '<path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3"/>';

  const num = doc.createElement('b');
  num.style.cssText = 'font-weight:700;color:var(--gold,#ffb347)';

  const tail = doc.createElement('span');
  tail.textContent = '到訪';

  box.append(eye, num, tail);

  /* 音樂鈕也釘在同一個角落，疊上去會變成一團。
   * 它的寬度會隨字體與語系變，所以量它實際佔的位置，不要寫死數字。 */
  function place() {
    const music = doc.getElementById('railSound');
    const r = music && music.getBoundingClientRect();
    box.style.right = r && r.width
      ? 'calc(max(16px,env(safe-area-inset-right)) + ' + Math.round(r.width + 9) + 'px)'
      : 'max(16px,env(safe-area-inset-right))';
  }

  function show(n) {
    num.textContent = n.toLocaleString('zh-TW');
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', '全站累計到訪人次 ' + n.toLocaleString('zh-TW') + ' 次');
    box.title = '全站累計到訪人次（不記名，只累加總數）';
    doc.body.append(box);
    place();
    box.hidden = false;
    w.addEventListener('resize', place);
    // 音樂鈕是另一支 script 掛上去的，掛好之後位置會變，再量一次。
    w.setTimeout(place, 600);
  }

  const path = (counted() ? '/get/' : '/hit/') + NS + '/' + KEY;
  fetch(API + path, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      // 外部服務回傳的欄位名不在我們手上，兩種常見寫法都收。
      const n = d && Number(d.value != null ? d.value : d.count);
      if (!Number.isFinite(n) || n <= 0) return;
      mark();
      show(BASE + n);
    })
    .catch(() => {});
})(window);
