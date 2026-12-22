/* =========================================================
   逗點 AI 自然科學競技場 — 科學路網
   COMMA SCIENCE ARENA / network

   推塔地圖只有六座塔，看得到「今天打哪裡」，看不到「我學到哪裡」。
   這一頁把課本的每一個單元畫成一站，三科各一條線 ——
   一眼就知道自己這學期走到哪、哪一段還是暗的。

   三條線不是三條平行線，是穿過同一個轉運站的網絡。
   平行線看起來是三張進度條；交會在一起才是一張圖，
   而且那個交會點就是段考總複習該站的位置 —— 三科都要走到才進得去。
   ========================================================= */

(function () {
  'use strict';

  const G = window.SciGear;
  const A = window.SciArena;
  const board = document.getElementById('board');
  const legend = document.getElementById('legend');

  const HUB = [640, 380];
  const HUB_ID = 'boss-final';
  const GAP = 88;   /* 轉運站前後要留白，站點不能貼在它身上 */
  const OFF = 31;   /* 站名離路線的距離 */

  /* 轉折只用 90 度與 45 度 —— 這是捷運圖之所以是捷運圖的唯一規則。
   * hub 是 wp 裡等於轉運站的那一個點的索引，三條線都要穿過它。 */
  const LINES = [
    {
      key: 'bio', name: '生物線', icon: '🌿', lane: '上路', rgb: '74, 222, 128',
      wp: [[150, 120], [340, 120], [480, 260], [520, 260], [640, 380], [760, 500], [1120, 500]],
      hub: 4,
    },
    {
      key: 'phy', name: '理化線', icon: '⚡', lane: '中路', rgb: '59, 130, 246',
      wp: [[150, 660], [320, 660], [440, 540], [480, 540], [640, 380], [800, 220], [1120, 220]],
      hub: 4,
    },
    {
      key: 'earth', name: '地科線', icon: '🌋', lane: '下路', rgb: '249, 115, 22',
      wp: [[160, 300], [280, 300], [360, 380], [640, 380], [900, 380], [1000, 280], [1150, 280]],
      hub: 3,
    },
  ];

  const STATE_TEXT = { normal: '還沒搭過', damaged: '來過，沒過關', won: '已通車' };
  const stateOf = (topicId) => G.towerState(topicId);

  /* ---------- 路徑幾何 ----------
   * 把折線攤平成一條有長度的線，站就能「每隔幾公尺放一個」，
   * 不必為每一站手算座標 —— 改一個轉折點，所有站會自己重排。 */
  function measure(wp) {
    const segs = [];
    let total = 0;
    for (let i = 0; i < wp.length - 1; i++) {
      const [x1, y1] = wp[i];
      const [x2, y2] = wp[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      segs.push({ x1, y1, x2, y2, len, at: total, i });
      total += len;
    }
    return { segs, total };
  }
  function lenTo(P, wpIndex) {
    return wpIndex === 0 ? 0 : P.segs[wpIndex - 1].at + P.segs[wpIndex - 1].len;
  }
  function at(P, d) {
    const segs = P.segs;
    let s = segs[segs.length - 1];
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i].at + segs[i].len) { s = segs[i]; break; }
    }
    const t = Math.max(0, Math.min(1, (d - s.at) / s.len));
    return {
      x: s.x1 + (s.x2 - s.x1) * t,
      y: s.y1 + (s.y2 - s.y1) * t,
      dx: (s.x2 - s.x1) / s.len,
      dy: (s.y2 - s.y1) / s.len,
    };
  }
  /* 取 d1→d2 這一段的折線。跨過轉折點時要把轉折點也帶上，
   * 否則亮起來的那一段會從彎道上截彎取直。 */
  function slice(P, d1, d2) {
    const a = at(P, d1);
    const b = at(P, d2);
    const mid = P.segs
      .filter((s) => s.at > d1 && s.at < d2)
      .map((s) => [s.x1, s.y1]);
    return [[a.x, a.y]].concat(mid, [[b.x, b.y]]);
  }
  const poly = (pts) => pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');

  /* 站名掛在路線的法線方向上，左右交錯。
   * 一律往正上方推的話，斜線段的站名會直接壓在路線上。 */
  function label(p, up, off) {
    const s = up ? 1 : -1;
    const nx = p.dy * s;
    const ny = -p.dx * s;
    return {
      x: p.x + nx * off,
      y: p.y + ny * off + (ny < -0.3 ? -2 : ny > 0.3 ? 14 : 5),
      anchor: nx > 0.3 ? 'start' : nx < -0.3 ? 'end' : 'middle',
    };
  }

  /* ---------- 站名避讓 ----------
   * 三條線在中間擠成一團，光靠「左右交錯」一定會有站名疊在一起。
   * 疊起來的站名比沒有站名更糟 —— 看起來像壞掉。
   * 所以每個站名試幾個位置：先換邊，再往外推，挑第一個不撞人的。 */
  const FS = 12;
  function boxOf(lb, text) {
    const w = text.length * FS + 6;
    const x = lb.anchor === 'middle' ? lb.x - w / 2 : lb.anchor === 'end' ? lb.x - w : lb.x;
    return { x, y: lb.y - FS - 1, w, h: FS + 5 };
  }
  const hits = (a, b) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function place(taken, p, text, prefer) {
    let fallback = null;
    for (const off of [OFF, OFF + 22, OFF + 44]) {
      for (const up of (prefer ? [true, false] : [false, true])) {
        const lb = label(p, up, off);
        const box = boxOf(lb, text);
        if (!fallback) fallback = { lb, box };
        if (!taken.some((t) => hits(box, t))) { taken.push(box); return lb; }
      }
    }
    taken.push(fallback.box);
    return fallback.lb;
  }

  function build() {
    const rows = LINES.map((l) => {
      const topics = A.byLane(l.key);
      const P = measure(l.wp);
      const hubAt = lenTo(P, l.hub);

      /* 轉運站把線切成兩半，站分兩邊放。
       * 整條線平均分的話，一定會有一站剛好壓在轉運站上面。 */
      const k = Math.ceil(topics.length / 2);
      const m = topics.length - k;
      const ds = [];
      for (let i = 0; i < k; i++) ds.push(i * (hubAt - GAP) / (k - 1));
      for (let j = 0; j < m; j++) {
        ds.push(hubAt + GAP + j * (P.total - hubAt - GAP) / (m - 1));
      }

      return { l, P, topics, hubAt, stops: topics.map((t, i) => ({ t, d: ds[i], p: at(P, ds[i]) })) };
    });

    const allWon = rows.every((r) => r.topics.every((t) => stateOf(t.id) === 'won'));

    let rails = '';
    let lit = '';
    let dots = '';

    /* 已經被佔走的版面。先放轉運站與線名牌 ——
     * 它們的位置是固定的，站名要讓的是它們，不是反過來。 */
    const taken = [
      { x: HUB[0] - 34, y: HUB[1] - 34, w: 68, h: 68 },
      { x: HUB[0] - 118, y: HUB[1] + 46, w: 86, h: 22 },
    ];
    rows.forEach(({ stops }) => {
      const s0 = stops[0].p;
      taken.push({ x: s0.x - s0.dx * 80 - 46, y: s0.y - s0.dy * 80 - 19, w: 92, h: 38 });
      /* 站點本身也要讓 —— 站名壓在別條線的站上，那個站就點不到了。 */
      stops.forEach((s) => taken.push({ x: s.p.x - 13, y: s.p.y - 13, w: 26, h: 26 }));
    });

    rows.forEach(({ l, P, stops, hubAt }) => {
      const C = `rgba(${l.rgb}, 1)`;
      rails += `<polyline class="rail" points="${poly(l.wp)}" stroke="${C}"/>`;

      /* 亮起來的是「兩端都通車」的那幾段。
       * 整條線一次亮完的話，中間漏掉的單元就看不出來了 ——
       * 這張圖最重要的功能，是讓人看見自己跳過了什麼。 */
      const chain = stops.map((s) => ({ d: s.d, id: s.t.id }));
      chain.splice(stops.filter((s) => s.d < hubAt).length, 0, { d: hubAt, id: HUB_ID });
      for (let i = 0; i < chain.length - 1; i++) {
        const a = chain[i];
        const b = chain[i + 1];
        const ok = (n) => (n.id === HUB_ID ? allWon : stateOf(n.id) === 'won');
        if (ok(a) && ok(b)) {
          lit += `<polyline class="rail lit" points="${poly(slice(P, a.d, b.d))}" stroke="${C}"/>`;
        }
      }

      /* 線名牌，壓在起點外側，像月台端的路線標示。 */
      const s0 = stops[0].p;
      const bx = s0.x - s0.dx * 80;
      const by = s0.y - s0.dy * 80;
      rails +=
        `<g class="lbadge">`
        + `<rect x="${bx - 44}" y="${by - 17}" width="88" height="34" rx="17" fill="${C}"/>`
        + `<text x="${bx}" y="${by + 5}" text-anchor="middle">${l.icon} ${l.name}</text>`
        + `</g>`;

      stops.forEach((s, i) => {
        const st = stateOf(s.t.id);
        const lb = place(taken, s.p, s.t.name, i % 2 === 0);
        const href = `battle.html?lane=${l.key}&topic=${s.t.id}&node=${s.t.id}&back=metro`;
        dots +=
          `<a class="stn st-${st}" href="${href}" style="--c:${C}">`
          + `<title>${s.t.name}｜${STATE_TEXT[st]}</title>`
          /* 看不見的大圓是手指點的地方。
           * r=9 的站點用滑鼠剛好，用拇指會一直點空。 */
          + `<circle class="hit" cx="${s.p.x}" cy="${s.p.y}" r="24"/>`
          + `<circle class="dot" cx="${s.p.x.toFixed(1)}" cy="${s.p.y.toFixed(1)}" r="9" stroke="${C}"/>`
          + (st === 'won'
            ? `<path class="tick" d="M${(s.p.x - 4).toFixed(1)} ${s.p.y.toFixed(1)} l3 3.2 l5.2 -6"/>`
            : '')
          + `<text class="lb" x="${lb.x.toFixed(1)}" y="${lb.y.toFixed(1)}" text-anchor="${lb.anchor}">${s.t.name}</text>`
          + `</a>`;
      });
    });

    /* 中央轉運站。三條線全部通車才開 ——
     * 段考總複習本來就該是最後一件事，前面沒走完就進去，
     * 只會打出一場很難看的結算，然後再也不回來。 */
    const hubSt = stateOf(HUB_ID);
    const cls = allWon ? (hubSt === 'won' ? 'hub st-won' : 'hub') : 'hub locked';
    const inner =
      `<title>段考總複習${allWon ? '' : '｜三條線全部通車才開'}</title>`
      + `<circle class="hub-o" cx="${HUB[0]}" cy="${HUB[1]}" r="31"/>`
      + `<circle class="hub-i" cx="${HUB[0]}" cy="${HUB[1]}" r="21"/>`
      + `<text class="hub-e" x="${HUB[0]}" y="${HUB[1] + 9}" text-anchor="middle">${allWon ? '🏆' : '🔒'}</text>`
      /* 站名擺左下。擺正下方的話會剛好壓在生物線往右下的斜段上。 */
      + `<text class="lb hub-l" x="${HUB[0] - 32}" y="${HUB[1] + 64}" text-anchor="end">段考總複習</text>`;
    const hub = allWon
      ? `<a class="${cls}" href="battle.html?node=${HUB_ID}&back=metro">${inner}</a>`
      : `<g class="${cls}">${inner}</g>`;

    board.innerHTML =
      `<svg viewBox="0 0 1240 760" role="img" aria-label="科學路網">${rails}${lit}${hub}${dots}</svg>`;

    legend.innerHTML = rows.map(({ l, topics }) => {
      const done = topics.filter((t) => stateOf(t.id) === 'won').length;
      return `<div class="lg" style="--c:rgba(${l.rgb}, 1)">`
        + `<span class="i">${l.icon}</span>`
        + `<span class="n">${l.lane} ${l.name}</span>`
        + `<span class="p">${done} / ${topics.length}</span></div>`;
    }).join('');
  }

  build();
})();
