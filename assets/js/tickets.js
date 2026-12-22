/* =========================================================
   逗點 AI 自然科學競技場 — 車票圖鑑（頁面）
   COMMA SCIENCE ARENA / ticket collection page
   ========================================================= */

(function () {
  'use strict';

  const T = window.SciTicket;
  const $ = (s) => document.querySelector(s);

  const shelf = $('#shelf');
  const viewer = $('#viewer');
  const vstage = $('#vstage');
  const vnote = $('#vnote');

  const SECT = [
    { lane: 'bio', title: '🌿 生物線', hex: T.LINE.bio.hex },
    { lane: 'phy', title: '⚡ 理化線', hex: T.LINE.phy.hex },
    { lane: 'earth', title: '🌋 地科線', hex: T.LINE.earth.hex },
    { lane: 'gold', title: '🏆 段考總複習金票', hex: '#ffd23f' },
  ];

  let open = null;   /* 正在放大的那張票的 id */

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  /* 票面成品圖的縮圖。原圖一張 200 KB，這頁一次排 41 張 ——
   * 全上原圖等於開頁就下載 8 MB，卡片會一格一格慢慢浮出來。
   * 放大檢視與存檔才走原圖（ticket.js 的 render）。 */
  const face = (id) => `assets/img/ticket/pass/thumb/${id}.webp`;

  function stub(c) {
    const rec = T.get(c.id);
    const style = `--c:${c.hex}`;
    const art = `<img class="art" src="${face(c.id)}" alt="${esc(c.name)}" loading="lazy" decoding="async">`;
    if (!rec) {
      /* 沒拿到就直接給一條去搭車的路。
       * 圖鑑的空格如果只是空格，看完就關掉了。 */
      if (c.gold) return `<button class="tk off gold" type="button" style="${style}" aria-haspopup="dialog">${art}`
        + '<div class="cap"><p class="nm">正式戰首勝可得</p><span class="go">魔王圖鑑 ›</span></div></button>';
      const href = `battle.html?lane=${c.lane}&topic=${c.id}&node=${c.id}&back=metro`;
      return `<a class="tk off" style="${style}" href="${href}">${art}`
        + `<div class="cap"><p class="nm">${esc(c.name)}</p>`
        + '<span class="go">去搭這一站 ▸</span></div></a>';
    }
    const lv = T.island(rec, c.gold);
    return `<button class="tk${c.gold ? ' gold' : ''}" style="${style}" type="button" data-id="${c.id}">${art}`
      + `<div class="cap"><p class="nm">${esc(c.name)}</p>`
      + `<p class="lv">${lv === 8 ? 'LV.MAX' : 'LV.' + lv} ・ #${String(rec.n).padStart(3, '0')}</p></div></button>`;
  }

  function build() {
    const cat = T.catalog();
    const have = T.count();
    $('#tally').innerHTML = `已收藏 <b>${have}</b> / ${cat.length} 張`;

    shelf.innerHTML = SECT.map((s) => {
      const items = cat.filter((c) => c.lane === s.lane);
      const done = items.filter((c) => T.get(c.id)).length;
      return `<section class="sec" style="--c:${s.hex}">`
        + `<h2>${s.title}<span class="c">${done} / ${items.length}</span></h2>`
        + `<div class="grid">${items.map(stub).join('')}</div></section>`;
    }).join('');
  }

  /* ---------- 放大 ---------- */
  function show(id) {
    open = id;
    viewer.hidden = false;
    vstage.innerHTML = '<p class="wait">排版中…</p>';
    vnote.textContent = '';
    T.render(id).then((cv) => {
      if (open !== id) return;
      vstage.innerHTML = '';
      vstage.appendChild(cv);
      const m = T.meta(id);
      vnote.textContent = m.gold
        ? '段考總複習首勝金票。路網和推塔共用這一張，重打會保留原票號。'
        : '存下來的是 1600×700 的 PNG，可以直接丟群組。';
    }).catch(() => {
      vstage.innerHTML = '<p class="wait">浮島圖載入失敗，重新整理再試一次。</p>';
    });
  }

  function hide() {
    open = null;
    viewer.hidden = true;
    vstage.innerHTML = '';
  }

  shelf.addEventListener('click', (e) => {
    if (e.target.closest('.tk.off.gold')) {
      if (window.SciBossBook) window.SciBossBook.open();
      else location.href='metro.html';
      return;
    }
    const b = e.target.closest('.tk[data-id]');
    if (b) show(b.dataset.id);
  });

  $('#vclose').addEventListener('click', hide);
  viewer.addEventListener('click', (e) => { if (e.target === viewer) hide(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) hide(); });

  $('#vsave').addEventListener('click', () => {
    if (open) T.save(open);
  });

  /* ---------- 暱稱 ---------- */
  const nick = $('#nick');
  nick.value = T.nick();
  nick.addEventListener('input', () => {
    T.setNick(nick.value);
    /* 打開中的票要跟著改名。存下去才發現印的是舊名字，
     * 那張圖就白存了。 */
    if (open) show(open);
  });

  function refresh() {
    build();
    if (open && !T.get(open)) hide();
    if (document.activeElement !== nick) nick.value = T.nick();
  }
  window.addEventListener('pageshow', e => { if (e.persisted) refresh(); });
  window.addEventListener('storage', e => {
    if (!e.key || e.key==='commaScienceArena.tickets' || e.key==='commaScienceArena.nick') refresh();
  });
  build();
})();
