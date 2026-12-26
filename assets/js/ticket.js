/* =========================================================
   逗點 AI 自然科學競技場 — 紀念車票
   COMMA SCIENCE ARENA / ticket

   打贏一站，發一張票。票上有站名、那時候的浮島、還有自己的暱稱。
   票是畫在 canvas 上的 PNG，不是網頁截圖 ——
   學生要的是可以存進相簿、丟進群組的那張圖，不是一個連結。

   浮島只有八階，而第八階（銀河黃金神域）保留給三線通車的金票。
   一般票最高只畫到 LV.7：最後那張圖要是平常就看得到，
   通車那天就沒有東西好給了。
   ========================================================= */

(function (global) {
  'use strict';

  const K_T = 'commaScienceArena.tickets';
  const K_N = 'commaScienceArena.nick';

  const SANS = '"PingFang TC","Noto Sans TC","Microsoft JhengHei",-apple-system,sans-serif';
  const MONO = 'ui-monospace,"SF Mono",Menlo,monospace';
  const BG = '#0b0c14';

  const LINE = {
    bio: { name: '生物線', icon: '🌿', lane: '上路', hex: '#4ade80' },
    phy: { name: '理化線', icon: '⚡', lane: '中路', hex: '#3b82f6' },
    earth: { name: '地科線', icon: '🌋', lane: '下路', hex: '#f97316' },
  };

  const HUB_ID = 'boss-final';
  const GOLD = { hex: '#ffd23f', icon: '🏆', name: '會考總複習', lineName: '魔王首勝', lane: '金票' };

  /* 浮島八階。名字直接印在票根上 ——
   * 「LV.3」只是個數字，「生命森林」才會讓人想起那天打到哪裡。 */
  const CITY = [
    '暗蝕廢墟', '核心重啟', '生命森林', '科學實驗塔',
    '飛船啟航', '能量環展開', '神獸守城', '銀河黃金神域',
  ];
  const CITY_MAX_NORMAL = 7;

  /* ---------- 存檔 ---------- */
  function read(key, fallback, unreadable = fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) { return unreadable; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }

  function all() {
    const m = read(K_T, {});
    return m && typeof m === 'object' ? m : {};
  }
  function get(id) { return all()[id] || null; }
  function count() {
    const receipts = all();
    return catalog().filter(t => receipts[t.id]).length;
  }

  function nick() {
    const s = read(K_N, '');
    return typeof s === 'string' && s.trim() ? s.trim() : '';
  }
  function setNick(s) {
    write(K_N, String(s || '').trim().slice(0, 10));
    return nick();
  }

  /* 發票。已經有的不重發 —— 票號代表「第幾張」，
   * 重打同一站就換一個號碼的話，這本圖鑑就沒有先後可言了。 */
  function award(id, at = Date.now()) {
    const m = read(K_T, {}, null);
    if (!m || typeof m !== 'object' || Array.isArray(m) || m[id] || !meta(id)) return null;
    const last = Object.values(m).reduce((n,r) => Number.isSafeInteger(r?.n) ? Math.max(n,r.n) : n,0);
    m[id] = { n: last + 1, t: at };
    if (!write(K_T, m)) return null;
    const saved = get(id);
    return saved?.n === m[id].n && saved.t === at ? saved : null;
  }

  /* 第幾張票 → 第幾階浮島。六張升一階，一般票封頂在 LV.7。 */
  function island(rec, gold) {
    if (gold) return 8;
    return Math.min(CITY_MAX_NORMAL, 1 + Math.floor((rec.n - 1) / 6));
  }
  const cityImg = (lv) => `assets/img/city/city-0${lv}.webp`;

  /* 以固定站碼為準。轉乘共用同一 ID，收藏 85 張站票另加 1 張金票。 */
  function catalog() {
    const out = global.SciStations.LIST.map(t => ({
      id:t.id, code:t.code, name:t.name, lane:t.lane, subject:t.subject,
      fresh:!!t.fresh, via:t.via, kp:t.kp, hex:LINE[t.lane].hex,
      icon:LINE[t.lane].icon, lineName:LINE[t.lane].name, laneName:LINE[t.lane].lane, gold:false
    }));
    out.push({
      id: HUB_ID, code: 'EX', name: GOLD.name, lane: 'gold',
      hex: GOLD.hex, icon: GOLD.icon,
      lineName: GOLD.lineName, laneName: GOLD.lane,
      gold: true,
    });
    return out;
  }

  function meta(id) {
    return catalog().filter((c) => c.id === id)[0] || null;
  }

  /* ---------- 票面原圖 ----------
   * 票長什麼樣子是老闆畫的，不是這支程式畫的。
   * 這裡只負責把站名、暱稱、票號疊上去 ——
   * 原圖放進 assets/img/ticket/ 就會自動接上，
   * 座標是比例（0～1），換成別的尺寸也不用改程式。
   *
   * 原圖還沒進來之前走 drawPlain()：純文字的暫代票，
   * 能收集、能存檔，但不假裝自己是美術稿。 */
  /* 關卡票面成品。老闆已經把代號、站名、提問、浮島全部畫進去了，
   * 一個 id 一張 —— 這裡只負責找到檔案。 */
  const PASS = (id) => `assets/img/ticket/pass/${id}.webp?v=62a`;

  const TPL = {
    bio: 'assets/img/ticket/bio.webp',
    phy: 'assets/img/ticket/phy.webp',
    earth: 'assets/img/ticket/earth.webp',
    gold: 'assets/img/ticket/gold.webp',
  };

  /* 疊字的位置。全部是比例，換尺寸不用改程式。
   * max 是這一格的寬度上限 —— 「生態系與能量流動」這種長站名
   * 不壓一下會直接壓過撕票線。 */
  const SLOT = {
    line:    { x: 0.065, y: 0.20, size: 0.055, weight: 700, align: 'left', max: 0.623 },
    name:    { x: 0.065, y: 0.46, size: 0.145, weight: 800, align: 'left', max: 0.633 },
    id:      { x: 0.065, y: 0.545, size: 0.038, weight: 500, align: 'left', max: 0.600, mono: true },
    who:     { x: 0.065, y: 0.80, size: 0.082, weight: 700, align: 'left', max: 0.397 },
    date:    { x: 0.065, y: 0.885, size: 0.038, weight: 500, align: 'left', max: 0.396 },
    serial:  { x: 0.855, y: 0.26, size: 0.082, weight: 700, align: 'center', max: 0.190, mono: true },
    city:    { x: 0.855, y: 0.50, size: 0.060, weight: 700, align: 'center', max: 0.187, mono: true },
    cityName:{ x: 0.855, y: 0.57, size: 0.040, weight: 600, align: 'center', max: 0.187 },
  };

  /* 票根上的浮島開窗。票面原圖在這一塊是透明的，
   * 所以順序是「先畫浮島 → 再蓋票面 → 最後印字」。 */
  const WINDOW = { x: 574 / 1200, y: 336 / 560, w: 270 / 1200, h: 160 / 560 };

  /* ---------- 暫代票面 ---------- */
  const W = 1200, H = 560;
  const X = 24, Y = 24, TW = W - 48, TH = H - 48;
  const CUT = X + Math.round(TW * 0.745);   /* 撕票線 */
  const R = 18, NOTCH = 20;

  const cache = {};
  function img(src) {
    if (cache[src]) return cache[src];
    cache[src] = new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error('載入失敗：' + src));
      im.src = src;
    });
    return cache[src];
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* 滿版置中裁切。浮島都畫在正中央，所以裁兩側不會裁掉主角。 */
  function cover(ctx, im, x, y, w, h) {
    const s = Math.max(w / im.width, h / im.height);
    const dw = im.width * s, dh = im.height * s;
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function text(ctx, s, x, y, font, fill, align, sp) {
    ctx.font = font;
    ctx.fillStyle = fill;
    ctx.textAlign = align || 'left';
    ctx.letterSpacing = sp || '0px';
    ctx.fillText(s, x, y);
    ctx.letterSpacing = '0px';
  }

  const pad2 = (n) => String(n).padStart(2, '0');
  function dateOf(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
  }

  /** 畫一張票。沒有這張票就回 null —— 沒搭過的站不該有票可以存。
   *
   *  有票面原圖就疊字在原圖上，沒有就走暫代版。
   *  判斷方式是「圖載不載得起來」而不是寫死的開關 ——
   *  原圖丟進資料夾就該自己生效，不必再回來改一行 true。 */
  function render(id) {
    const m = meta(id);
    const rec = get(id);
    if (!m || !rec) return Promise.resolve(null);

    const lv = island(rec, m.gold);
    const who = nick() || '無名旅客';
    const key = m.gold ? 'gold' : m.lane;

    /* 這一站有成品票面就直接用。代號、站名、提問、浮島全都已經畫在圖上，
     * 程式再疊任何字都只會蓋掉他排好的版 —— 所以這條路不疊字，整張滿版。
     * 載不起來（新開的站還沒有票面）才退回「空白票面＋疊字」那條舊路。 */
    return img(PASS(m.id))
      .then(flat)
      .catch(() => Promise.all([img(TPL[key]), img(cityImg(lv))])
        .then(([tpl, city]) => drawOn(tpl, city, m, rec, lv, who))
        .catch(() => img(cityImg(lv)).then((im) => drawPlain(im, m, rec, lv, who))));
  }

  /* 成品票面原樣進 canvas。還是走 canvas 而不是直接給 <img>，
   * 是因為「存成圖片」要靠 toBlob —— 兩邊共用同一條出口。 */
  function flat(im) {
    const cv = document.createElement('canvas');
    cv.width = im.naturalWidth;
    cv.height = im.naturalHeight;
    cv.getContext('2d').drawImage(im, 0, 0);
    return cv;
  }

  /* 老闆的票面原圖 + 浮島 + 疊字。這支函式只做排版，不畫任何圖形。 */
  function drawOn(tpl, city, m, rec, lv, who) {
    const cv = document.createElement('canvas');
    cv.width = tpl.naturalWidth;
    cv.height = tpl.naturalHeight;
    const ctx = cv.getContext('2d');

    /* 浮島先畫進票根的開窗，再讓票面蓋上去 ——
     * 票面那一塊是透明的，蓋上去才會有壓在玻璃底下的樣子。 */
    const win = {
      x: WINDOW.x * cv.width, y: WINDOW.y * cv.height,
      w: WINDOW.w * cv.width, h: WINDOW.h * cv.height,
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(win.x, win.y, win.w, win.h);
    ctx.clip();
    cover(ctx, city, win.x, win.y, win.w, win.h);
    ctx.restore();

    ctx.drawImage(tpl, 0, 0, cv.width, cv.height);

    const ink = m.gold ? '#2a1d00' : '#ffffff';
    ctx.textBaseline = 'alphabetic';
    const put = (slot, s) => {
      if (!s) return;
      const f = SLOT[slot];
      const px = Math.round(f.size * cv.height);
      ctx.font = `${f.weight} ${px}px ${f.mono ? MONO : SANS}`;
      ctx.fillStyle = ink;
      ctx.textAlign = f.align;
      ctx.fillText(s, f.x * cv.width, f.y * cv.height, f.max * cv.width);
    };

    put('line', `${m.icon} ${m.lineName}${m.gold ? '' : ' ／ ' + m.laneName}`);
    put('name', m.name);
    put('id', m.id.toUpperCase());
    put('who', who);
    put('date', `${dateOf(rec.t)} ・ ${m.gold ? '會考首勝紀念金票' : '單程紀念票'}`);
    put('serial', '#' + String(rec.n).padStart(3, '0'));
    put('city', lv === 8 ? 'LV.MAX' : 'LV.' + lv);
    put('cityName', CITY[lv - 1]);

    return cv;
  }

  /* 暫代票面。原圖還沒進來時先讓整條流程跑得動 ——
   * 收集、票號、存圖都是真的，只有這張臉是暫時的。 */
  function drawPlain(im, m, rec, lv, who) {
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d');

      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, W, H);

      /* ---- 票面 ---- */
      ctx.save();
      roundRect(ctx, X, Y, TW, TH, R);
      ctx.clip();

      cover(ctx, im, X, Y, TW, TH);

      /* 壓一層由左而右的暗幕。
       * 圖整張亮著很好看，但站名會讀不出來 —— 票上最重要的是站名。 */
      let g = ctx.createLinearGradient(X, 0, CUT, 0);
      g.addColorStop(0, 'rgba(8,9,16,.95)');
      g.addColorStop(0.55, 'rgba(8,9,16,.74)');
      g.addColorStop(1, 'rgba(8,9,16,.28)');
      ctx.fillStyle = g;
      ctx.fillRect(X, Y, CUT - X, TH);

      /* 票根整塊壓暗，印小字用。 */
      ctx.fillStyle = 'rgba(8,9,16,.88)';
      ctx.fillRect(CUT, Y, X + TW - CUT, TH);

      /* 左緣的路線色條，就是月台上那條色帶。 */
      ctx.fillStyle = m.hex;
      ctx.fillRect(X, Y, 16, TH);

      ctx.restore();

      /* ---- 外框與撕票線 ---- */
      ctx.strokeStyle = m.gold ? 'rgba(255,210,63,.85)' : 'rgba(255,255,255,.22)';
      ctx.lineWidth = 2;
      roundRect(ctx, X + 1, Y + 1, TW - 2, TH - 2, R);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,.3)';
      ctx.setLineDash([9, 9]);
      ctx.beginPath();
      ctx.moveTo(CUT, Y + NOTCH + 6);
      ctx.lineTo(CUT, Y + TH - NOTCH - 6);
      ctx.stroke();
      ctx.setLineDash([]);

      /* 撕票口。兩個半圓咬進票的上下緣，沒有它就只是一張卡片。 */
      [Y, Y + TH].forEach((cy) => {
        ctx.beginPath();
        ctx.arc(CUT, cy, NOTCH, 0, Math.PI * 2);
        ctx.fillStyle = BG;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.22)';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      /* ---- 主票面 ---- */
      const L = X + 54;

      text(ctx, 'COMMA SCIENCE ARENA ／ 科學路網', L, Y + 62, `500 19px ${MONO}`, 'rgba(255,255,255,.5)', 'left', '3px');

      /* 路線牌。捷運票上的線名就是這樣一顆圓角色塊。 */
      ctx.font = `700 25px ${SANS}`;
      const pill = `${m.icon} ${m.lineName}${m.gold ? '' : ' ／ ' + m.laneName}`;
      const pw = ctx.measureText(pill).width + 40;
      ctx.fillStyle = m.hex;
      roundRect(ctx, L, Y + 92, pw, 48, 24);
      ctx.fill();
      text(ctx, pill, L + 20, Y + 124, `700 25px ${SANS}`, '#0b0c14');

      text(ctx, m.name, L, Y + 246, `800 78px ${SANS}`, '#f2f5ff', 'left', '1px');
      text(ctx, m.id.toUpperCase(), L, Y + 288, `500 20px ${MONO}`, 'rgba(255,255,255,.42)', 'left', '4px');

      /* 持票人。這一行是整張票真正被收藏的理由。 */
      text(ctx, '持票人 ／ PASSENGER', L, Y + 378, `500 17px ${MONO}`, 'rgba(255,255,255,.45)', 'left', '2px');
      text(ctx, who, L, Y + 434, `700 44px ${SANS}`, m.gold ? '#ffd23f' : '#f2f5ff', 'left', '2px');

      text(ctx,
        `${dateOf(rec.t)} 發行 ・ ${m.gold ? '會考首勝紀念金票' : '單程紀念票'} ・ 已通車`,
        L, Y + 478, `500 20px ${SANS}`, 'rgba(255,255,255,.55)');

      /* ---- 票根 ---- */
      const C = CUT + (X + TW - CUT) / 2;

      text(ctx, '票號 NO.', C, Y + 86, `500 16px ${MONO}`, 'rgba(255,255,255,.45)', 'center', '2px');
      text(ctx, '#' + String(rec.n).padStart(3, '0'), C, Y + 138, `700 44px ${MONO}`, m.hex, 'center');

      text(ctx, '浮空主城 CITADEL', C, Y + 216, `500 16px ${MONO}`, 'rgba(255,255,255,.45)', 'center', '2px');
      text(ctx, lv === 8 ? 'LV.MAX' : 'LV.' + lv, C, Y + 262, `700 34px ${MONO}`, '#f2f5ff', 'center');
      text(ctx, CITY[lv - 1], C, Y + 296, `600 21px ${SANS}`, 'rgba(255,255,255,.72)', 'center', '1px');

      /* 條碼。資訊量是零，但沒有它就不像一張票。 */
      let bx = C - 92;
      for (let i = 0; bx < C + 92; i++) {
        const w = [2, 3, 5, 7][(rec.n * 7 + i * 13 + m.id.length * 3) % 4];
        ctx.fillStyle = 'rgba(255,255,255,.62)';
        ctx.fillRect(bx, Y + 352, w, 56);
        bx += w + 4;
      }
      text(ctx, '逗點教室 COMMA', C, Y + 448, `500 15px ${MONO}`, 'rgba(255,255,255,.4)', 'center', '2px');
      text(ctx, '以知識為武器', C, Y + 478, `600 18px ${SANS}`, 'rgba(255,255,255,.55)', 'center', '3px');

      return cv;
  }

  function fileName(id) {
    const m = meta(id);
    return `逗點車票-${m ? m.name : id}.png`;
  }

  /** 存成圖片。手機能叫系統分享面板就叫，叫不動就退回下載。 */
  function save(id) {
    return render(id).then((raw) => {
      if (!raw) return false;
      /* 存出去的版本在票的下方接一條網址＋QR 的窄帶。
       * 票面本身一個像素都不動，畫面上預覽的也還是原本那張。 */
      const m = meta(id);
      const cv = global.SciShareFrame
        ? global.SciShareFrame.stamp(raw, { title: m ? m.name + ' ・ 逗點 AI 自然科學競技場' : undefined })
        : raw;
      return new Promise((res) => {
        cv.toBlob((blob) => {
          const name = fileName(id);
          const file = new File([blob], name, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file] }).then(() => res(true)).catch(() => res(true));
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          res(true);
        }, 'image/png');
      });
    });
  }

  global.SciTicket = {
    LINE, HUB_ID, CITY,
    all, get, count, nick, setNick, award,
    island, cityImg, catalog, meta, render, save, dateOf,
  };
})(window);
