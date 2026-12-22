/* =========================================================
   逗點 AI 自然科學競技場 — 錯題魔獸
   COMMA SCIENCE ARENA / beasts

   錯題本沒有人會打開。所以這裡不做錯題本 ——
   答錯的題會自己長成一隻魔獸，站在那裡，越養越大。

   牠不是懲罰，是一個「非去處理不可」的提醒：
   看得到牠、知道牠是被自己餵大的、而且打贏牠之後牠會變成你的夥伴。
   錯過的東西最後站到你這邊來，這是這個機制唯一想講的話。

   四個階段完全對應美術：
     wild 原型 → weak 戰敗虛弱 → pure 淨化覺醒 → pet 收服夥伴
   ========================================================= */

(function (global) {
  'use strict';

  const K = 'commaScienceArena.beasts';

  /* 甦醒門檻。1 題就跳出來會變成每場都在被罵；
   * 5 題才跳，前面那四題的錯誤早就忘了。 */
  const WAKE = 3;

  /* 討伐失敗的代價。不扣的話，可以一直刷到贏為止，
   * 那隻魔獸就只是一個多按幾次的按鈕。 */
  const PENALTY = 2;

  const STAGES = ['wild', 'weak', 'pure', 'pet'];

  const STAGE_TEXT = {
    wild: { k: '原型', v: '牠正用你的錯誤餵自己。' },
    weak: { k: '戰敗虛弱', v: '打退一次了。牠還站得起來。' },
    pure: { k: '淨化覺醒', v: '黑氣散了，牠在等你把牠帶走。' },
    pet: { k: '收服夥伴', v: '牠站到你這邊了。' },
  };

  /* 五隻魔獸，各管一塊地盤。
   * 地盤是照「這隻長什麼樣」分的，不是照單元數量平均分 ——
   * 藤蔓不會去管電路，電磁魔將也不該出現在地科題裡。 */
  const LIST = [
    {
      id: 'vine', name: '噬光藤魔', pet: '森林守護靈',
      lane: 'bio', field: '生物全線', hex: '#4ade80',
      flavor: '牠靠吃掉光活著。你每放過一個生物單元，牠就多纏上一圈。',
      topics: ['bio-cell', 'bio-diffuse', 'bio-photo', 'bio-resp', 'bio-transport',
        'bio-digest', 'bio-circ', 'bio-nerve', 'bio-repro', 'bio-gene',
        'bio-evo', 'bio-eco', 'bio-lit', 'bio-exp'],
    },
    {
      id: 'acid', name: '腐蝕巨獸', pet: '晶泉靈獸',
      lane: 'phy', field: '物質與溶液', hex: '#a855f7',
      flavor: '密度、濃度、稀釋 —— 牠專挑那些「算得出來卻沒算」的題。',
      topics: ['ph-density', 'ph-conc', 'ph-dilute', 'ph-exp'],
    },
    {
      id: 'gravity', name: '重力暴君', pet: '星核巨人',
      lane: 'phy', field: '力與運動', hex: '#f97316',
      flavor: '力、功、壓力、浮力。牠站在那裡，讓你覺得每一題都比上一題重。',
      topics: ['ph-speed', 'ph-power', 'ph-pressure', 'ph-buoy'],
    },
    {
      id: 'electro', name: '電磁魔將', pet: '雷光機甲蜂',
      lane: 'phy', field: '熱與電', hex: '#3b82f6',
      flavor: '串聯還是並聯？牠就是在那一秒的猶豫裡長出來的。',
      topics: ['ph-heat', 'ph-ohm', 'ph-circuit', 'ph-lit'],
    },
    {
      id: 'rift', name: '裂地巨龍', pet: '大地聖龍',
      lane: 'earth', field: '地科全線', hex: '#ffb347',
      flavor: '板塊、鋒面、月相。牠把你跳過的地科單元全部疊成了自己的鱗片。',
      topics: ['ea-layer', 'ea-plate', 'ea-rock', 'ea-erode', 'ea-air', 'ea-front',
        'ea-typhoon', 'ea-ocean', 'ea-moon', 'ea-eclipse', 'ea-earthmove',
        'ea-star', 'ea-lit', 'ea-exp'],
    },
  ];

  const MAP = {};
  const OWNER = {};
  LIST.forEach((b) => {
    MAP[b.id] = b;
    b.topics.forEach((t) => { OWNER[t] = b.id; });
  });

  /* ---------- 存檔 ---------- */
  function read() {
    try {
      const v = JSON.parse(localStorage.getItem(K));
      return v && typeof v === 'object' ? v : {};
    } catch (e) { return {}; }
  }
  function write(v) {
    try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { /* 無痕模式 */ }
  }

  /* 一隻魔獸的狀態。壞掉的存檔要能退回乾淨的初始值 ——
   * 這張表會一直長，格式總有一天要改。 */
  function state(id) {
    const raw = read()[id] || {};
    const stage = STAGES.indexOf(raw.stage) < 0 ? 'wild' : raw.stage;
    return {
      stage,
      miss: Math.max(0, raw.miss | 0),       /* 還沒清掉的錯題數 */
      fed: Math.max(0, raw.fed | 0),         /* 累計餵過幾題，收服後不歸零 */
      topics: raw.topics && typeof raw.topics === 'object' ? raw.topics : {},
      born: raw.born || 0,
    };
  }
  function save(id, s) {
    const m = read();
    m[id] = s;
    write(m);
    return s;
  }

  const beastOf = (topicId) => OWNER[topicId] || null;
  const stageIndex = (id) => STAGES.indexOf(state(id).stage);

  /** 甦醒＝錯夠了而且還沒收服。收服之後不會再變回魔獸 ——
   *  已經站到你這邊的東西，不該因為你又錯一題就翻臉。 */
  function awake(id) {
    const s = state(id);
    return s.stage !== 'pet' && s.miss >= WAKE;
  }

  /** 答錯一題。回傳這一錯有沒有讓牠剛好甦醒 —— 用來決定要不要跳提示。 */
  function feed(topicId) {
    const id = beastOf(topicId);
    if (!id) return null;
    const s = state(id);
    const was = awake(id);
    s.miss += 1;
    s.fed += 1;
    s.topics[topicId] = (s.topics[topicId] | 0) + 1;
    if (!s.born) s.born = Date.now();
    save(id, s);
    return { id, justWoke: !was && awake(id) };
  }

  /** 討伐結果。贏了推進一階並清掉錯題，輸了牠再長兩題。 */
  function settle(id, won) {
    const s = state(id);
    if (!MAP[id]) return null;
    if (won) {
      const i = STAGES.indexOf(s.stage);
      s.stage = STAGES[Math.min(STAGES.length - 1, i + 1)];
      s.miss = 0;
    } else {
      s.miss += PENALTY;
    }
    return save(id, s);
  }

  /* 圖。wild 用原型圖（沒有後綴），其餘三階各有自己的檔名。 */
  function img(id, stage) {
    const st = stage || state(id).stage;
    const suf = { wild: '', weak: '-weakened', pure: '-purified', pet: '-pet' }[st];
    return `assets/img/monster/${id}${suf}.webp`;
  }

  /** 這一階該叫什麼。淨化之後就不再是魔獸的名字了 ——
   *  改名是「牠不一樣了」最便宜也最有效的講法。 */
  function nameOf(id, stage) {
    const b = MAP[id];
    const st = stage || state(id).stage;
    return (st === 'pure' || st === 'pet') ? b.pet : b.name;
  }

  /** 討伐時要出哪些單元的題。
   *  優先出你在這隻身上錯過的，錯越多次抽中機率越高 ——
   *  討伐戰如果隨機出題，就只是換了背景的普通戰鬥。 */
  function pool(id) {
    const b = MAP[id];
    const s = state(id);
    const weighted = [];
    Object.keys(s.topics).forEach((t) => {
      if (b.topics.indexOf(t) < 0) return;
      for (let i = 0; i < Math.min(5, s.topics[t]); i++) weighted.push(t);
    });
    return weighted.length ? weighted : b.topics.slice();
  }

  const pets = () => LIST.filter((b) => state(b.id).stage === 'pet');
  const awakened = () => LIST.filter((b) => awake(b.id));

  /* 夥伴加成。要真的進到數值裡，不能只是圖鑑上的一行字 ——
   * 這個站從第一天就在講「被動技能會真的改變戰鬥數值」。 */
  const HP_PER_PET = 6;
  const bonusHP = () => pets().length * HP_PER_PET;

  function reset() { write({}); }

  global.SciBeast = {
    LIST, MAP, STAGES, STAGE_TEXT, WAKE, HP_PER_PET,
    state, beastOf, stageIndex, awake, feed, settle,
    img, nameOf, pool, pets, awakened, bonusHP, reset,
  };
})(window);
