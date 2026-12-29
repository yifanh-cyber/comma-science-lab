/* =========================================================
   逗點 AI 自然科學競技場 — 首頁的每日任務卡
   COMMA SCIENCE ARENA / home daily

   首頁本來只有「選擇英雄」三個按鈕，每日特訓藏在路網頁裡，
   從首頁進來的人根本不知道有這個東西。
   這支把它拉到第一眼就看得到。

   刻意不載題庫。首頁現在只有三支 js，
   要把今天的三站站名算出來得多載十五支題庫檔加星圖引擎 ——
   為了一張卡片讓首頁慢下來不划算。
   所以這裡只讀 localStorage：有紀錄就講進度，沒紀錄就講規格。

   名字是選填的。問一次，跳過就不再問，
   家長頁答應過不需要輸入姓名，這裡不能變成一道關卡。
   ========================================================= */

(function (w) {
  'use strict';

  const DAILY = 'commaScienceArena.daily.v1.';
  const NICK = 'commaScienceArena.nick';
  const GREET = 'commaScienceArena.greet.v1';
  const doc = w.document;

  /* 跟 star-core.js 同一套台灣日。這裡不依賴它，首頁沒有載。 */
  const fmt = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  function today() {
    const p = {};
    for (const x of fmt.formatToParts(Date.now())) p[x.type] = x.value;
    return [p.year, p.month, p.day].join('-');
  }

  /* localStorage 可能被無痕或設定擋掉。擋掉就當作什麼都沒有，卡片照常出現。 */
  function read(key) {
    try { return w.localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, val) {
    try { w.localStorage.setItem(key, val); return true; } catch (e) { return false; }
  }
  function json(key, fallback) {
    const raw = read(key);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }

  function nick() {
    const s = json(NICK, '');
    return typeof s === 'string' && s.trim() ? s.trim().slice(0, 10) : '';
  }

  /* 今天的特訓走到哪了。
   * 存檔格式見 daily-engine.js：收完六題會長出 ticket，在那之前只有 a[]。 */
  function progress() {
    const row = json(DAILY + today(), null);
    if (!row || typeof row !== 'object') return { state: 'none' };
    if (row.ticket) {
      return { state: 'done', rank: row.ticket.rank, n: row.ticket.n, correct: row.ticket.correct };
    }
    const n = Array.isArray(row.a) ? row.a.length : 0;
    return n > 0 ? { state: 'going', done: n } : { state: 'none' };
  }

  /* 累計搭過幾天車。只數有車票的那幾天。 */
  function days() {
    let n = 0;
    try {
      for (let i = 0; i < w.localStorage.length; i++) {
        const key = w.localStorage.key(i);
        if (!key || key.indexOf(DAILY) !== 0) continue;
        const row = json(key, null);
        if (row && row.ticket) n++;
      }
    } catch (e) { return 0; }
    return n;
  }

  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
  ));

  function build() {
    const box = doc.createElement('dialog');
    box.id = 'homeGreet';
    box.className = 'hg';
    box.setAttribute('aria-labelledby', 'hgTitle');
    box.innerHTML =
      '<div class="hg-pane">' +
        '<button type="button" class="hg-x" id="hgClose" aria-label="關閉">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5"/></svg>' +
        '</button>' +

        /* 第一步：問名字。 */
        '<section class="hg-step" data-step="name" hidden>' +
          '<p class="hg-eyebrow">COMMA SCIENCE ARENA</p>' +
          '<h2 class="hg-h" id="hgTitle">歡迎來到科學競技場</h2>' +
          '<p class="hg-sub">要怎麼稱呼你？之後的車票和任務卡都會印上這個名字。</p>' +
          '<label class="hg-field"><span class="hg-vh">你的暱稱</span>' +
            '<input id="hgNick" type="text" maxlength="10" placeholder="例如：小逗" ' +
              'autocomplete="off" enterkeyhint="done" spellcheck="false">' +
          '</label>' +
          '<div class="hg-act">' +
            '<button type="button" class="hg-go" id="hgSave" disabled>就這個名字</button>' +
          '</div>' +
          '<p class="hg-fine">取個暱稱就好，不用真名。只存在這台裝置，不會上傳。</p>' +
        '</section>' +

        /* 第二步：今天的任務。 */
        '<section class="hg-step" data-step="task" hidden>' +
          '<p class="hg-eyebrow">今日任務</p>' +
          '<h2 class="hg-h" id="hgHello"></h2>' +
          '<p class="hg-sub" id="hgLine"></p>' +
          '<div class="hg-card">' +
            '<div class="hg-train" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="15" rx="3"/>' +
              '<path d="M6 7h12M6 12h12M9 18l-4 4m10-4 4 4M8 15h1m6 0h1M7 21h10M12 8v3"/></svg>' +
            '</div>' +
            '<div class="hg-body">' +
              '<b>每日特訓列車</b>' +
              '<span class="hg-facts">3 站<i></i>6 題<i></i>約 5 分鐘</span>' +
              '<span class="hg-why" id="hgWhy"></span>' +
            '</div>' +
            '<span class="hg-badge" id="hgBadge" hidden></span>' +
          '</div>' +
          '<div class="hg-act">' +
            '<button type="button" class="hg-ghost" id="hgLater">今天先不用</button>' +
            '<a class="hg-go" id="hgGo" href="daily.html?from=home">出發特訓</a>' +
          '</div>' +
        '</section>' +
      '</div>';
    doc.body.append(box);
    return box;
  }

  function fill(box) {
    const who = nick();
    const p = progress();
    const n = days();

    box.querySelector('#hgHello').textContent = (who || '旅客') + '你好';

    const line = box.querySelector('#hgLine');
    const why = box.querySelector('#hgWhy');
    const go = box.querySelector('#hgGo');
    const badge = box.querySelector('#hgBadge');

    if (p.state === 'done') {
      line.textContent = '今天的特訓已經完成了，車票收好了。';
      why.textContent = '六題答對 ' + p.correct + ' 題。明天會換一組新的觀念。';
      go.textContent = '看今天的車票';
      go.href = 'daily.html?from=home&wallet=1';
      badge.hidden = false;
      badge.textContent = p.rank + '　第 ' + p.n + ' 張';
    } else if (p.state === 'going') {
      line.textContent = '今天的特訓還差 ' + (6 - p.done) + ' 題。';
      why.textContent = '接著上次的地方繼續，答過的不會重來。';
      go.textContent = '繼續特訓';
      badge.hidden = false;
      badge.textContent = p.done + ' / 6';
    } else {
      line.textContent = n > 0
        ? '今天的特訓還沒出發。'
        : '每天三站六題，系統按你的弱點排，答完發一張限定車票。';
      why.textContent = n > 0
        ? '已經累計搭了 ' + n + ' 天。累計完成即可，漏一天也不歸零。'
        : '第一次搭車會從最基礎的三站開始。';
      go.textContent = '出發特訓';
      badge.hidden = true;
    }
  }

  function start() {
    const day = today();
    const seen = json(GREET, null) || {};
    // 今天跳過一次就不再跳，重新整理首頁不該一直彈。
    // 但名字是必填的：還沒取名就繼續問，不然會卡在「旅客你好」出不來。
    if (seen.seen === day && nick()) return;

    const box = build();
    const steps = {};
    for (const s of box.querySelectorAll('.hg-step')) steps[s.dataset.step] = s;

    /* 名字是必填的，所以那一步不給關：關掉就沒有名字可以印。
     * 右上角的叉叉收起來，Esc 也擋下 —— 留著一個關不掉的叉叉更讓人火大。 */
    function show(name) {
      for (const key in steps) steps[key].hidden = key !== name;
      box.querySelector('#hgClose').hidden = name === 'name';
      if (name === 'task') fill(box);
      const focus = box.querySelector(name === 'name' ? '#hgNick' : '#hgGo');
      if (focus) setTimeout(() => { try { focus.focus(); } catch (e) {} }, 60);
    }

    function close() {
      try { box.close(); } catch (e) { box.remove(); }
    }

    const field = box.querySelector('#hgNick');
    const save = box.querySelector('#hgSave');

    box.querySelector('#hgClose').addEventListener('click', close);
    box.querySelector('#hgLater').addEventListener('click', close);
    field.addEventListener('input', () => { save.disabled = !field.value.trim(); });
    save.addEventListener('click', () => {
      const v = field.value.trim().slice(0, 10);
      if (!v) { field.focus(); return; }
      write(NICK, JSON.stringify(v));
      show('task');
    });
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); save.click(); }
    });
    // 名字那一步按 Esc 不關。任務卡那一步照常可以關。
    box.addEventListener('cancel', (e) => {
      if (!steps.name.hidden) e.preventDefault();
    });
    box.addEventListener('close', () => box.remove());

    show(nick() ? 'task' : 'name');
    write(GREET, JSON.stringify({ asked: 1, seen: day }));

    if (typeof box.showModal === 'function') box.showModal();
    else box.setAttribute('open', '');
  }

  /* 首頁上的常駐入口。
   *
   * 任務卡按「今天先不用」關掉之後，首頁當天就沒有路通到每日特訓了，
   * 所以這一格一定要在，跟彈窗沒有關係。
   *
   * 迷思診斷室（adaptive-entry68.js）本來也是接在 .hact 後面自成一條，
   * 兩條橫幅上下疊著太擠 —— 把它搬進同一列，變成左右兩格。
   * 它那顆是另一支 script 做的，樣式寫在 cssText 裡，這裡一個字都不動，
   * 只是換個位置；搬家不會動到它自己掛的那幾個 href 更新事件。 */
  function entry() {
    const hact = doc.querySelector('.hact');
    if (!hact || doc.querySelector('.hentry')) return;

    const p = progress();
    const tail = p.state === 'done' ? '今天已完成 ✓'
      : p.state === 'going' ? '還差 ' + (6 - p.done) + ' 題'
      : '3 站・6 題・5 分鐘';

    const row = doc.createElement('div');
    row.className = 'hentry';

    const mine = doc.createElement('a');
    mine.className = 'hentry-daily';
    mine.href = p.state === 'done' ? 'daily.html?from=home&wallet=1' : 'daily.html?from=home';
    mine.textContent = '每日特訓列車 · ' + tail;
    mine.setAttribute('aria-label', '每日特訓列車，' + tail);
    row.append(mine);
    hact.after(row);

    const other = doc.querySelector('[data-adaptive68]');
    if (!other) return;
    const host = other.parentNode;
    row.append(other);
    // 搬走之後它原本那層只剩上下邊界，留著會多一塊空白。
    if (host && host !== row && !host.children.length && host.parentNode) host.remove();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();

  /* 迷思診斷室那支排在本檔之後，要等它掛上去才搬得動。 */
  if (doc.readyState === 'complete') entry();
  else doc.addEventListener('DOMContentLoaded', entry);
})(window);
