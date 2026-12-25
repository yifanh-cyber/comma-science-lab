/* =========================================================
   逗點 AI 自然科學競技場 — 題目引擎（理化 · 原型）
   COMMA SCIENCE ARENA / engine

   每個產生器回傳一題：
     { q, opts[4], ans, mis[4], why, tag }

   mis 是「迷思標記」—— 四個選項各自對應哪一個錯誤概念，
   答對的那個是 null。這是整個產品跟一般題庫 App 的分界線：
   錯不是只有「錯」，是「他把體積除以質量了」。
   學生端看到的是傷害沒打出去，家長端看到的是迷思清單。

   注意：這一版只有理化（中路）。生物與地科是知識題，
   沒辦法用隨機數生成變化，要走人工題庫，不在這支檔案裡。
   ========================================================= */
(function (global) {
  'use strict';

  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[R(0, a.length - 1)];

  /* 浮點運算會跑出 2.7000000000000002 這種東西，
   * 題目和選項都要經過這裡才輸出。四捨五入到小數第三位夠用了 ——
   * 國中理化的數字不會細到那後面。 */
  const N = (n) => String(Math.round(n * 1000) / 1000);

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = R(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* 組選擇題。
   * wrongs 可以是純數字，也可以是 { v, mis } —— 後者才會被記成迷思。
   * 刻意不要求每個錯選項都掛迷思：有些干擾項就只是數字錯了，
   * 硬要編一個迷思名稱出來，診斷報告就會開始說謊。 */
  function mc(o) {
    const unit = o.unit || '';
    const seen = new Set([N(o.correct)]);
    const items = [{ text: N(o.correct) + unit, ok: true, mis: null }];

    for (const w of o.wrongs || []) {
      const v = typeof w === 'number' ? w : w.v;
      const k = N(v);
      if (!Number.isFinite(v) || v <= 0 || seen.has(k)) continue;
      seen.add(k);
      items.push({ text: k + unit, ok: false, mis: (typeof w === 'object' ? w.mis : null) || null });
    }

    /* 干擾項撞號或算出負數時會不夠四個，拿倍率補。
     * guard 是防呆：correct 很小的時候補出來的值容易一直撞號，
     * 沒有上限這裡會無窮迴圈。 */
    let guard = 0;
    while (items.length < 4 && guard++ < 60) {
      const f = o.correct * pick([0.25, 0.5, 1.5, 2, 3, 4]);
      const k = N(f);
      if (!(f > 0) || seen.has(k)) continue;
      seen.add(k);
      items.push({ text: k + unit, ok: false, mis: null });
    }

    shuffle(items);
    return {
      q: o.q,
      opts: items.map((i) => i.text),
      ans: items.findIndex((i) => i.ok),
      mis: items.map((i) => i.mis),
      why: o.why,
      tag: o.tag || '',
    };
  }

  /* ---------------------------------------------------------
     產生器
     --------------------------------------------------------- */

  const G = {};

  /* 密度 —— 質量除以體積。
   * 最常見的錯是把它倒過來算成 V/m，所以那個一定要放進選項，
   * 不放的話學生用錯公式也可能矇對（因為剩下三個更離譜）。 */
  G['ph-density'] = () => {
    const V = pick([2, 4, 5, 8, 10, 20, 25, 40, 50]);
    const d = pick([0.8, 1.2, 2, 2.5, 2.7, 4, 5, 8]);
    const m = V * d;
    const 物 = pick(['金屬塊', '石塊', '塑膠方塊', '合金零件', '礦石樣本']);
    return mc({
      q: `一塊${物}的質量是 ${N(m)} 公克，體積是 ${V} 立方公分。它的密度是多少？`,
      correct: d,
      unit: ' g/cm³',
      wrongs: [
        { v: V / m, mis: '密度公式倒置（算成體積÷質量）' },
        { v: m * V, mis: '把除法做成乘法' },
        m - V > 0 ? m - V : m + V,
      ],
      why: `密度 = 質量 ÷ 體積 = ${N(m)} ÷ ${V} = ${N(d)} g/cm³`,
      tag: '密度',
    });
  };

  /* 重量百分濃度 —— 分母是溶液（溶質＋溶劑），不是溶劑。
   * 這是國中化學最大宗的錯誤，a/b 那個干擾項是主角。 */
  G['ph-conc'] = () => {
    /* 先定溶液總重與濃度，再回推溶質 —— 直接抽溶質和水會算出 14.286 %。 */
    const 溶液 = pick([100, 200, 250, 400, 500]);
    const c = pick([4, 5, 8, 10, 12, 20, 25]);
    const 溶質 = (溶液 * c) / 100;
    const 水 = 溶液 - 溶質;
    const 物 = pick(['食鹽', '糖', '硝酸鉀', '硫酸銅']);
    return mc({
      q: `將 ${溶質} 公克的${物}完全溶解在 ${水} 公克的水中，所得溶液的重量百分濃度是多少？`,
      correct: c,
      unit: ' %',
      wrongs: [
        { v: (溶質 / 水) * 100, mis: '濃度分母用溶劑，沒有用溶液' },
        { v: (水 / 溶液) * 100, mis: '算成溶劑的百分比' },
        溶質,
      ],
      why: `濃度 = 溶質 ÷ 溶液 × 100% = ${溶質} ÷ (${溶質}+${水}) × 100% = ${N(c)}%`,
      tag: '濃度',
    });
  };

  /* 稀釋 —— 加水之後溶質不變，只有溶液變重。
   * 錯的人通常以為濃度會直接按加水量等比下降。 */
  G['ph-dilute'] = () => {
    /* 數字是倒推出來的，不是抽出來再相除。
     * 先定「稀釋成幾倍」，原濃度與稀釋後濃度就都會是整數 ——
     * 直接抽會跑出 53.846 %，學生看到那種選項會先懷疑題目再懷疑自己。 */
    const 倍 = pick([4, 5]);
    const 原濃 = pick(倍 === 4 ? [24, 36, 48, 60] : [20, 40, 60]);
    const 原液 = pick([100, 200, 300]);
    const 溶質 = (原液 * 原濃) / 100;
    const 加水 = 原液 * (倍 - 1);
    const c = 原濃 / 倍;
    return mc({
      q: `有一瓶 ${原液} 公克的水溶液，其中含有 ${溶質} 公克的溶質。再加入 ${加水} 公克的水之後，濃度變成多少？`,
      correct: c,
      unit: ' %',
      wrongs: [
        { v: 原濃, mis: '忘了加水會改變溶液總重' },
        { v: 原濃 / (倍 - 1), mis: '把加水量當成稀釋倍數（加 3 倍的水不等於稀釋成 3 倍）' },
        { v: ((溶質 + 加水) / (原液 + 加水)) * 100, mis: '以為加水會增加溶質' },
      ],
      why: `加水不會改變溶質。溶質仍是 ${溶質} g，溶液變成 ${原液}+${加水}=${原液 + 加水} g，`
        + `濃度 = ${溶質} ÷ ${原液 + 加水} × 100% = ${N(c)}%`,
      tag: '稀釋',
    });
  };

  /* 歐姆定律（單一電阻）。三個量抽一個問。 */
  G['ph-ohm'] = (variant) => {
    const I = pick([0.2, 0.5, 1, 1.5, 2, 2.5, 3]);
    const Rr = pick([4, 5, 6, 8, 10, 12, 20, 25]);
    const V = I * Rr;
    const 問 = ['V','I','R'][variant] || pick(['V', 'I', 'R']);

    if (問 === 'V') {
      return mc({
        q: `電流 ${N(I)} 安培通過一個 ${Rr} 歐姆的電阻，這個電阻兩端的電壓是多少？`,
        correct: V, unit: ' V',
        wrongs: [{ v: Rr / I, mis: '歐姆定律公式變形錯誤' }, { v: I / Rr, mis: '歐姆定律公式變形錯誤' }, I + Rr],
        why: `V = IR = ${N(I)} × ${Rr} = ${N(V)} V`,
        tag: '歐姆定律',
      });
    }
    if (問 === 'I') {
      return mc({
        q: `電壓 ${N(V)} 伏特加在一個 ${Rr} 歐姆的電阻上，通過的電流是多少？`,
        correct: I, unit: ' A',
        wrongs: [{ v: V * Rr, mis: '歐姆定律公式變形錯誤' }, { v: Rr / V, mis: '歐姆定律公式變形錯誤' }, V - Rr],
        why: `I = V ÷ R = ${N(V)} ÷ ${Rr} = ${N(I)} A`,
        tag: '歐姆定律',
      });
    }
    return mc({
      q: `某電阻兩端電壓為 ${N(V)} 伏特，通過的電流為 ${N(I)} 安培。這個電阻是多少？`,
      correct: Rr, unit: ' Ω',
      wrongs: [{ v: V * I, mis: '歐姆定律公式變形錯誤' }, { v: I / V, mis: '歐姆定律公式變形錯誤' }, V + I],
      why: `R = V ÷ I = ${N(V)} ÷ ${N(I)} = ${Rr} Ω`,
      tag: '歐姆定律',
    });
  };

  /* 串並聯總電阻。
   * 並聯直接相加是這個單元的頭號迷思，而且學生常覺得
   * 「並聯之後電阻變大」—— 所以干擾項裡一定要有 R1+R2。 */
  G['ph-circuit'] = (variant) => {
    /* 電阻值是成對抽的，不是各抽各的。
     * 並聯總電阻要是整數，不然正確答案會長成 6.667 Ω ——
     * 四個選項裡唯一有小數的那個，不用會算也知道是答案。 */
    const [a, b] = shuffle(pick([
      [3, 6], [4, 12], [6, 12], [5, 20], [10, 15], [12, 24], [9, 18], [20, 30],
      [2, 2], [4, 4], [6, 6], [10, 10], [20, 20],
    ]).slice());
    const 串 = variant==null ? Math.random() < 0.5 : variant===0;
    const 串值 = a + b;
    const 並值 = (a * b) / (a + b);

    if (串) {
      return mc({
        q: `兩個電阻 ${a} Ω 與 ${b} Ω 以<b>串聯</b>方式連接，總電阻是多少？`,
        correct: 串值, unit: ' Ω',
        wrongs: [{ v: 並值, mis: '串並聯公式用反' }, { v: a * b, mis: '以為串聯是相乘' }, Math.abs(a - b) || a],
        why: `串聯：R總 = R₁ + R₂ = ${a} + ${b} = ${串值} Ω`,
        tag: '串並聯',
      });
    }
    return mc({
      q: `兩個電阻 ${a} Ω 與 ${b} Ω 以<b>並聯</b>方式連接，總電阻是多少？`,
      correct: 並值, unit: ' Ω',
      wrongs: [
        { v: 串值, mis: '並聯誤用相加（以為並聯電阻變大）' },
        { v: a * b, mis: '只做了分子沒有除以總和' },
        Math.abs(a - b) || a,
      ],
      why: `並聯：R總 = (R₁×R₂) ÷ (R₁+R₂) = (${a}×${b}) ÷ ${串值} = ${N(並值)} Ω。`
        + `並聯的總電阻一定比任何一個分電阻小。`,
      tag: '串並聯',
    });
  };

  /* 平均速度 —— 總距離除以總時間，不是兩段速度相加除以二。
   * 這題的干擾項就是那個「速度的平均」，而且它看起來非常合理。 */
  G['ph-speed'] = () => {
    /* 從「兩段各自的速率」倒推距離，而不是直接抽距離。
     * 兩段速率差取 2×總時間的倍數，正確答案跟那個干擾項才會同時是整數 ——
     * 干擾項長得比答案乾淨的話，這題就白出了。 */
    const [t1, t2] = pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]]);
    const v1 = pick([40, 50, 60, 70, 80]);
    const v2 = v1 + 2 * (t1 + t2) * pick([1, 2]) * pick([1, -1]);
    const d1 = v1 * t1;
    const d2 = v2 * t2;
    const avg = (d1 + d2) / (t1 + t2);
    const 速平 = (v1 + v2) / 2;
    return mc({
      q: `一輛車先用 ${t1} 小時行駛 ${d1} 公里，接著用 ${t2} 小時行駛 ${d2} 公里。`
        + `全程的平均速率是多少？`,
      correct: avg, unit: ' km/hr',
      wrongs: [
        { v: 速平, mis: '把兩段「速度」平均，而不是用總距離除以總時間' },
        { v: (d1 + d2) / Math.max(t1, t2), mis: '分母沒有把時間相加' },
        { v: d1 / t1, mis: '只算了第一段' },
      ],
      why: `平均速率 = 總距離 ÷ 總時間 = (${d1}+${d2}) ÷ (${t1}+${t2}) = ${N(avg)} km/hr。`
        + `不能把兩段速率相加除以二 —— 那樣會得到 ${N(速平)}，只有兩段時間相同時才會對。`,
      tag: '速度',
    });
  };

  /* 熱量 Q = mcΔT。水的比熱取 1 cal/g·°C。
   * 兩個經典錯：忘了乘質量、用末溫而不是溫差。 */
  G['ph-heat'] = () => {
    const m = pick([50, 100, 200, 250, 400, 500]);
    const t0 = pick([10, 15, 20, 25, 30]);
    const t1 = t0 + pick([10, 15, 20, 25, 30, 40, 50]);
    const dT = t1 - t0;
    const Q = m * 1 * dT;
    return mc({
      q: `將 ${m} 公克的水從 ${t0}°C 加熱到 ${t1}°C，需要吸收多少熱量？（水的比熱為 1 cal/g·°C）`,
      correct: Q, unit: ' 卡',
      wrongs: [
        { v: m * t1, mis: '用末溫代入，沒有用溫度差' },
        { v: dT, mis: '忘了乘以質量' },
        { v: m + dT, mis: '公式記成相加' },
      ],
      why: `Q = m × c × ΔT = ${m} × 1 × (${t1}−${t0}) = ${m} × ${dT} = ${N(Q)} 卡`,
      tag: '熱量',
    });
  };

  /* 功與功率。
   * 「有出力但沒有位移就沒有作功」是這單元的核心，
   * 但那要用概念題問，這裡先做計算。 */
  G['ph-power'] = () => {
    const F = pick([20, 25, 40, 50, 60, 80, 100]);
    const d = pick([2, 3, 4, 5, 8, 10]);
    const W = F * d;
    /* 時間只能挑整除功的，功率才會是整數。候選一定非空（1 永遠整除）。 */
    const t = pick([2, 4, 5, 8, 10].filter((n) => W % n === 0).concat(W % 3 === 0 ? [3] : []));
    const P = W / t;
    return mc({
      q: `用 ${F} 牛頓的水平力，將物體沿施力方向推動 ${d} 公尺，共花費 ${t} 秒。`
        + `這段過程的功率是多少？`,
      correct: P, unit: ' W',
      wrongs: [
        { v: W, mis: '算出了功，但沒有再除以時間' },
        { v: F / t, mis: '漏掉位移' },
        { v: F * d * t, mis: '把時間乘上去而不是除' },
      ],
      why: `先算功：W = F × d = ${F} × ${d} = ${N(W)} 焦耳。`
        + `再算功率：P = W ÷ t = ${N(W)} ÷ ${t} = ${N(P)} 瓦特`,
      tag: '功與功率',
    });
  };

  /* 壓力 P = F/A。
   * 單位要小心：題目給平方公分，算出來是 N/cm²，
   * 不要混進 N/m² 的數字去當干擾項，那會變成在考單位換算，
   * 國中這裡的重點是「面積越大壓力越小」。 */
  G['ph-pressure'] = () => {
    const A = pick([2, 4, 5, 8, 10, 20, 25]);
    const P = pick([2, 3, 4, 5, 6, 10]);
    const F = A * P;
    return mc({
      q: `一個物體以 ${N(F)} 牛頓的力垂直壓在面積 ${A} 平方公分的桌面上，所產生的壓力是多少？`,
      correct: P, unit: ' N/cm²',
      wrongs: [
        { v: A / F, mis: '壓力公式倒置（算成面積÷力）' },
        { v: F * A, mis: '把除法做成乘法' },
        { v: F, mis: '把力直接當成壓力' },
      ],
      why: `壓力 = 力 ÷ 受力面積 = ${N(F)} ÷ ${A} = ${N(P)} N/cm²。`
        + `同樣的力，面積越大壓力越小。`,
      tag: '壓力',
    });
  };

  /* 浮力（阿基米德）。水的密度取 1 g/cm³，
   * 所以「排開的體積是幾 cm³，浮力就是幾公克重」—— 數字很乾淨。
   * 迷思：以為浮力永遠等於物重（那只有漂浮時成立）。 */
  G['ph-buoy'] = () => {
    const V = pick([20, 30, 40, 50, 60, 80, 100]);
    const d = pick([2, 2.5, 3, 4, 5, 8]);
    const m = V * d;
    return mc({
      q: `一個體積 ${V} 立方公分的物體完全浸沒在水中，物體的質量為 ${N(m)} 公克。`
        + `它所受到的浮力是多少？（水的密度為 1 g/cm³）`,
      correct: V, unit: ' 公克重',
      wrongs: [
        { v: m, mis: '以為浮力等於物體重量（只有漂浮時才成立）' },
        { v: m - V, mis: '把視重當成浮力' },
        { v: m * V, mis: '公式混淆' },
      ],
      why: `浮力 = 排開液體的重量。完全浸沒時排開的體積等於物體體積 ${V} cm³，`
        + `水每 1 cm³ 重 1 公克重，所以浮力 = ${V} 公克重。`
        + `物體重 ${N(m)} 公克重 > 浮力，所以它會下沉。`,
      tag: '浮力',
    });
  };

  /* ---------------------------------------------------------
     主題表
     lane 是三路：bio（上）/ phy（中）/ earth（下）。
     這一版只有中路有東西，上下兩路留著是為了讓地圖那一頁
     現在就能畫出三條線，不用等題庫寫完才動工。
     --------------------------------------------------------- */
  const TOPICS = [
    { id: 'ph-density', name: '密度', lane: 'phy', grade: 8 },
    { id: 'ph-conc', name: '濃度', lane: 'phy', grade: 8 },
    { id: 'ph-dilute', name: '稀釋', lane: 'phy', grade: 8 },
    { id: 'ph-speed', name: '速度與平均速率', lane: 'phy', grade: 8 },
    { id: 'ph-heat', name: '熱量與比熱', lane: 'phy', grade: 8 },
    { id: 'ph-power', name: '功與功率', lane: 'phy', grade: 9 },
    { id: 'ph-pressure', name: '壓力', lane: 'phy', grade: 8 },
    { id: 'ph-buoy', name: '浮力', lane: 'phy', grade: 8 },
    { id: 'ph-ohm', name: '歐姆定律', lane: 'phy', grade: 9 },
    { id: 'ph-circuit', name: '串聯與並聯', lane: 'phy', grade: 9 },
  ];

  /* 生物與地科走人工題庫（sci-bank.js）。
   * 併進同一張主題表，呼叫端就不必知道一題是算出來的還是寫出來的 ——
   * 這件事只有這裡要分辨。 */
  const BANK = global.SciBank || null;
  const KNOWN = BANK ? TOPICS.concat(BANK.TOPICS) : TOPICS;

  /* 站別清單每一頁都要，題庫檔只有出題的頁面要 ——
   * 這兩件事以前綁在一起：沒載齊 bank-*.js 的頁面，byLane() 就會少掉幾站，
   * 而且完全不報錯，畫面看起來也一模一樣。正是「機制默默消失」那一類災情。
   * 站別的唯一真相是 sci-stations.js，缺的站一律從那裡補回來。
   * 題庫載齊時 EXTRA 會是空陣列，行為與以前完全相同。 */
  const SEEN = new Set(KNOWN.map((t) => t.id));
  const EXTRA = (global.SciStations?.LIST || [])
    .filter((s) => !SEEN.has(s.id) && ['bio', 'phy', 'earth'].includes(s.lane))
    .map((s) => ({ id: s.id, name: s.name, lane: s.lane }));
  const ALL = KNOWN.concat(EXTRA);

  const INDEX = Object.create(null);
  ALL.forEach((t) => {
    const stop=global.SciStations?.get(t.id);
    if (stop) t.name=stop.name;
    INDEX[t.id] = t;
  });

  function byLane(lane) { return ALL.filter((t) => t.lane === lane); }

  /* 素養題與實驗題要常出現。
   * 理化有十個計算主題、只有兩個素養／實驗主題，平均抽的話
   * 中路會變成一直在算數字 —— 但會考的主力從來不是算術。
   * 做法是給這兩類主題多放幾張籤，而不是把計算題刪掉：
   * 計算還是要練，只是不該佔掉八成。 */
  const WEIGHT = 8;
  const isCore = (id) => /-(lit|exp)$/.test(id);

  function drawFrom(pool) {
    const bag = [];
    pool.forEach((t) => {
      const n = isCore(t.id) ? WEIGHT : 1;
      for (let i = 0; i < n; i++) bag.push(t);
    });
    return pick(bag);
  }

  /* 抽一題。
   * topicId 可以是主題 id，也可以是路線名（bio / phy / earth）—— 後者在那一路裡隨機。
   * 兩個都沒給就全主題隨機，Boss 戰用的就是這個。 */
  function question(topicId) {
    let id = topicId;
    if (!INDEX[id]) {
      const lane = byLane(id);
      id = drawFrom(lane.length ? lane : ALL).id;
    }
    if (global.SciDeck) return global.SciDeck.draw(id);
    // 沒載題庫的頁面（例如選站路網）只列站、不抽題；真的被呼叫到就回 null，不要整頁壞掉。
    const q = G[id] ? G[id]() : BANK ? BANK.question(id) : null;
    if(!q)return null;
    q.topic = id;
    q.topicName = INDEX[id].name;
    q.lane = INDEX[id].lane;
    q.tag = q.tag || INDEX[id].name;
    return q;
  }

  global.SciArena = { TOPICS: ALL, INDEX, byLane, question, _G: G };
})(window);
