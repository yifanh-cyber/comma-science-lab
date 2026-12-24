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

  /* 八隻魔獸，各管一塊地盤。
   * 地盤是照「這隻長什麼樣」分的，不是照單元數量平均分 ——
   * 藤蔓不會去管電路，電磁魔將也不該出現在地科題裡。
   *
   * core 是牠的招牌迷思，challenge 是打牠每一階必答的那一題。
   * 討伐不只是再打一場 —— 要在牠最擅長的那個誤解上，當面答對。 */
  const LIST = [
    {
      id: 'vine', no: '001', name: '噬光藤魔', pet: '森林守護靈',
      lane: 'bio', field: '細胞與植物', hex: '#4ade80',
      place: '翡翠雨林', scene: 'assets/img/scene/01-biology-forest.webp',
      core: 'bio-photo', lesson: '植物的養分來源',
      clue: '藤蔓纏住了根和葉。植物的乾重增加，碳從哪裡來？',
      truth: '植物利用光能，把二氧化碳中的碳固定成有機物。',
      flavor: '牠靠吃掉光活著。你每放過一個生物單元，牠就多纏上一圈。',
      topics: ['bio-cell', 'bio-diffuse', 'bio-photo', 'bio-transport',
        'bio-gene', 'bio-evo', 'bio-exp',
        'bio-enzyme', 'bio-response', 'bio-biotech', 'bio-resources'],
      challenge: {
        weak: {
          q: '樹木增加的乾重中，碳主要來自哪裡？',
          o: ['空氣中的二氧化碳', '根吸收的土壤顆粒'], a: 0,
          why: '植物行光合作用時，會利用二氧化碳和水製造有機物。碳主要來自二氧化碳。',
        },
        pure: {
          q: '植物的根從土壤主要吸收什麼？',
          o: ['已經做好的澱粉', '水和礦物質'], a: 1,
          why: '根吸收水和礦物質，葉片可利用水和二氧化碳進行光合作用。',
        },
        pet: {
          q: '萵苣沒有種在土裡，仍能在水耕槽裡長大。製造有機物所需的碳主要來自哪裡？',
          o: ['空氣中的二氧化碳', '水分子中的碳'], a: 0,
          why: '水分子只含氫和氧。水耕植物也能透過葉片取得空氣中的二氧化碳。',
        },
      },
    },
    {
      id: 'moth', no: '006', name: '晝夜幽蛾', pet: '曦葉蝶靈',
      lane: 'bio', field: '動物生理與生態', hex: '#34d399',
      place: '暮光溫室', scene: 'assets/img/scene/beast-moth.webp',
      core: 'bio-resp', lesson: '植物的呼吸作用',
      clue: '左翅藏著太陽，右翅托著月亮。哪一邊的葉片正在呼吸？',
      truth: '有光時，光合作用和呼吸作用可以同時進行。',
      flavor: '牠白天夜裡都在呼吸。你以為植物天一亮就不呼吸了，那口氣就餵給了牠。',
      topics: ['bio-resp', 'bio-digest', 'bio-circ', 'bio-nerve',
        'bio-repro', 'bio-eco', 'bio-lit',
        'bio-immune', 'bio-homeostasis', 'bio-conservation'],
      challenge: {
        weak: {
          q: '植物在白天有光照時，還會進行呼吸作用嗎？',
          o: ['會，呼吸作用整天都在進行', '不會，白天只行光合作用'], a: 0,
          why: '呼吸作用是細胞取得能量的方式，日夜都在進行。白天只是光合作用的量超過它。',
        },
        pure: {
          q: '把盆栽放在黑暗中一整夜，密閉容器裡的氣體會怎麼變化？',
          o: ['氧氣增加、二氧化碳減少', '氧氣減少、二氧化碳增加'], a: 1,
          why: '沒有光就沒有光合作用，只剩呼吸作用消耗氧氣、放出二氧化碳。',
        },
        pet: {
          q: '某片葉子在特定光照下，容器內的二氧化碳濃度維持不變。這代表什麼？',
          o: ['葉子停止了所有代謝活動', '光合作用與呼吸作用的速率相等'], a: 1,
          why: '兩者同時進行且互相抵消，氣體才會看起來沒變。這叫補償點，不是停止。',
        },
      },
    },
    {
      id: 'acid', no: '002', name: '腐蝕巨獸', pet: '晶泉靈獸',
      lane: 'phy', field: '物質與溶液', hex: '#a855f7',
      place: '雙核感應實驗室', scene: 'assets/img/scene/02-physics-chemistry-lab.webp',
      core: 'ph-conc', lesson: '溶液的濃度',
      clue: '水晶池越來越滿，原本的鹽跑到哪裡了？',
      truth: '重量百分濃度要用溶質質量除以整份溶液質量，再乘上 100%。',
      flavor: '密度、濃度、稀釋 —— 牠專挑那些「算得出來卻沒算」的題。',
      topics: ['ph-density', 'ph-conc', 'ph-dilute',
        'ph-matter', 'ph-separate', 'ph-solubility', 'ph-periodic', 'ph-atom',
        'ph-material', 'ph-reaction', 'ph-formula', 'ph-redox',
        'ph-ion', 'ph-acid', 'ph-rate', 'ph-organic'],
      challenge: {
        weak: {
          q: '10 克食鹽完全溶入 90 克水中。食鹽水的重量百分濃度是多少？',
          o: ['約 11.1%', '10%'], a: 1,
          why: '溶液總質量為 100 克，食鹽占其中 10 克，所以濃度為 10%。',
        },
        pure: {
          q: '把這 100 克、濃度 10% 的食鹽水加進 100 克純水，沒有灑出。新濃度是多少？',
          o: ['5%', '10%'], a: 0,
          why: '鹽仍然是 10 克，溶液增加到 200 克。10 除以 200 等於 0.05。',
        },
        pet: {
          q: '一杯 200 克、濃度 5% 的糖水只蒸發掉 100 克水，糖仍全部溶解。新濃度是多少？',
          o: ['2.5%', '10%'], a: 1,
          why: '糖的質量維持 10 克，剩餘溶液是 100 克，糖占 10%。',
        },
      },
    },
    {
      id: 'gravity', no: '003', name: '重力暴君', pet: '星核巨人',
      lane: 'phy', field: '力與運動', hex: '#f97316',
      place: '粒子環競技場', scene: 'assets/img/scene/00-arena.webp',
      core: 'ph-speed', lesson: '合力與運動',
      clue: '牠把石球往前推，石球前進時一定還有向前的合力嗎？',
      truth: '合力為零時，原本靜止的物體保持靜止，原本運動的物體保持等速度運動。',
      flavor: '力與功。牠站在那裡，讓你覺得每一題都比上一題重。',
      topics: ['ph-speed', 'ph-power', 'ph-exp',
        'ph-measure', 'ph-force', 'ph-accel', 'ph-newton', 'ph-gravity',
        'ph-energy', 'ph-lever', 'ph-evidence'],
      challenge: {
        weak: {
          q: '冰球在水平冰面上滑動。若完全沒有摩擦力與空氣阻力，放手後會怎樣？',
          o: ['保持原本的速度直線前進', '沒有手推就慢慢停下'], a: 0,
          why: '冰球受到的重力與支持力平衡，水平方向沒有外力。合力為零，速度就不變。',
        },
        pure: {
          q: '公車在平直路段等速直線行駛，受到的合力如何？',
          o: ['向前，因為公車向前跑', '合力為零'], a: 1,
          why: '引擎帶來的驅動力和阻力平衡。車子有速度，卻沒有加速度。',
        },
        pet: {
          q: '太空探測器關掉引擎、遠離任何星球後，會怎麼運動？',
          o: ['速度逐漸變慢後停住', '以原速度直線前進'], a: 1,
          why: '沒有外力就沒有加速度。要停下來，必須有一個反方向的力。',
        },
      },
    },
    {
      id: 'whale', no: '007', name: '沉錨浮力鯨', pet: '澄海鯨靈',
      lane: 'phy', field: '壓力與浮力', hex: '#38bdf8',
      place: '沉錨船塢', scene: 'assets/img/scene/beast-whale.webp',
      core: 'ph-buoy', lesson: '浮力與排水量',
      clue: '牠背著沉重的錨，卻能停在水中。別只盯著錨的重量。',
      truth: '物體靜止漂浮時，排開的水重等於物體的重量。',
      flavor: '牠背著錨浮在那裡，就為了讓你以為「重的一定會沉」。',
      topics: ['ph-pressure', 'ph-buoy',
        'ph-waves', 'ph-optics', 'ph-color', 'ph-phase'],
      challenge: {
        weak: {
          q: '一艘鋼鐵貨輪浮在水面上。它受到的浮力大小等於什麼？',
          o: ['貨輪本身的總重量', '鋼鐵的密度乘以體積'], a: 0,
          why: '靜止漂浮時浮力與重量平衡，所以浮力就等於整艘船的重量。',
        },
        pure: {
          q: '同一塊木頭分別浮在水和濃鹽水上。在哪一種液體裡，它沉入的體積比較少？',
          o: ['水', '濃鹽水'], a: 1,
          why: '浮力都等於木頭的重量。液體密度越大，只需排開較少體積就夠了。',
        },
        pet: {
          q: '一顆石頭在空氣中秤得 5 牛頓，完全浸入水中秤得 3 牛頓。它受到的浮力是多少？',
          o: ['3 牛頓', '2 牛頓'], a: 1,
          why: '視重減少的量就是浮力。5 減 3 等於 2 牛頓，也就是排開水的重量。',
        },
      },
    },
    {
      id: 'electro', no: '004', name: '電磁魔將', pet: '雷光機甲蜂',
      lane: 'phy', field: '熱與電', hex: '#3b82f6',
      place: '風暴觀測台', scene: 'assets/img/scene/04-storm-station.webp',
      core: 'ph-circuit', lesson: '串聯電路',
      clue: '電流穿過第一顆燈泡，還剩下多少？',
      truth: '穩定的串聯電路只有一條通路，各處電流相等。',
      flavor: '串聯還是並聯？牠就是在那一秒的猶豫裡長出來的。',
      topics: ['ph-heat', 'ph-ohm', 'ph-circuit', 'ph-lit',
        'ph-transfer', 'ph-charge', 'ph-electricity', 'ph-magnet',
        'ph-induction', 'ph-battery', 'ph-electrolysis', 'ph-energychoice'],
      challenge: {
        weak: {
          q: '兩顆相同燈泡串聯接在電池上。通過第二顆燈泡的電流，和第一顆相比如何？',
          o: ['比較小，電流被用掉了一些', '完全相同'], a: 1,
          why: '串聯只有一條通路，電流不會被消耗掉。被消耗的是電能，不是電流。',
        },
        pure: {
          q: '串聯電路再多接一顆燈泡，整條電路的電流會如何變化？',
          o: ['變小', '不變'], a: 0,
          why: '總電阻變大，在電壓不變下電流變小。所以串聯燈泡越多越暗。',
        },
        pet: {
          q: '並聯的兩顆燈泡，其中一顆燒斷了。另一顆會怎樣？',
          o: ['跟著熄滅', '仍然亮著'], a: 1,
          why: '並聯各有各的通路。這也是家裡電器並聯、一個壞掉不會全黑的原因。',
        },
      },
    },
    {
      id: 'rift', no: '005', name: '裂地巨龍', pet: '大地聖龍',
      lane: 'earth', field: '地球的身體', hex: '#ffb347',
      place: '玄武岩裂谷', scene: 'assets/img/scene/03-volcanic-rift.webp',
      core: 'ea-plate', lesson: '板塊與地震',
      clue: '最危險的震動，一定來自規模最大的那一次嗎？',
      truth: '規模描述地震本身的大小，震度描述各地感受到的搖晃程度。',
      flavor: '板塊、岩石、侵蝕。牠把你跳過的地科單元全部疊成了自己的鱗片。',
      topics: ['ea-layer', 'ea-plate', 'ea-rock', 'ea-erode',
        'ea-earthmove', 'ea-lit', 'ea-exp',
        'ea-water', 'ea-strata', 'ea-slope'],
      challenge: {
        weak: {
          q: '同一次地震，在不同縣市測到的「規模」會不一樣嗎？',
          o: ['會，離震央越近規模越大', '不會，規模只有一個數值'], a: 1,
          why: '規模描述這次地震釋放的能量，只有一個值。各地不同的是震度。',
        },
        pure: {
          q: '台灣位於哪兩個板塊的交界帶上？',
          o: ['歐亞板塊與菲律賓海板塊', '太平洋板塊與印澳板塊'], a: 0,
          why: '菲律賓海板塊向歐亞板塊擠壓，把台灣推高，也帶來頻繁地震。',
        },
        pet: {
          q: '規模 6 的地震所釋放的能量，大約是規模 5 的幾倍？',
          o: ['約 2 倍', '約 32 倍'], a: 1,
          why: '規模每增加 1，能量約增為 32 倍。數字只差 1，威力差很多。',
        },
      },
    },
    {
      id: 'fox', no: '008', name: '蝕影月狐', pet: '望月星狐',
      lane: 'earth', field: '天氣與天文', hex: '#c084fc',
      place: '弦月觀星臺', scene: 'assets/img/scene/beast-fox.webp',
      core: 'ea-moon', lesson: '月相與月食',
      clue: '三條尾巴各藏著一輪月亮。是誰讓月亮看起來有圓有缺？',
      truth: '月相看的是月球受光面的可見比例。月食才涉及地球的影子。',
      flavor: '牠用尾巴遮住月亮，讓你把月相的圓缺記成地球的影子。',
      topics: ['ea-air', 'ea-front', 'ea-typhoon', 'ea-ocean',
        'ea-moon', 'ea-eclipse', 'ea-star',
        'ea-scale', 'ea-climate'],
      challenge: {
        weak: {
          q: '月亮每個月的圓缺變化，主要是什麼造成的？',
          o: ['地球的影子遮住月球', '月球繞地球時受光面角度改變'], a: 1,
          why: '月相是視角問題。地球影子遮住月球那是月食，一年只有幾次。',
        },
        pure: {
          q: '月食一定發生在哪一個月相？',
          o: ['滿月', '新月'], a: 0,
          why: '要讓地球的影子落在月球上，必須是日、地、月成一線且月球在外側，也就是滿月。',
        },
        pet: {
          q: '既然月球每個月都會經過滿月，為什麼不是每個月都有月食？',
          o: ['月球公轉軌道與地球公轉軌道有約 5 度夾角', '月球有時離地球太遠'], a: 0,
          why: '軌道面傾斜，大多數滿月時月球從地球影子的上方或下方經過。',
        },
      },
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

  /* 站別是會長的。擴站那次新增 45 站，沒人記得回來把新站掛進上面的 topics，
   * 結果那 45 站答錯完全不會長魔獸 —— 畫面上看不出任何異常，只是機制悄悄不見了。
   * 所以漏掛的站一律退給同路線的第一隻魔獸，寧可認錯主人也不要沒有主人。
   * 站別 id 的前綴就是路線，這裡不依賴 SciStations（beast.html 沒載那支）。 */
  const LANE_OF = { bio: 'bio', ph: 'phy', ea: 'earth' };
  const LANE_FALLBACK = {};
  LIST.forEach((b) => { if (!LANE_FALLBACK[b.lane]) LANE_FALLBACK[b.lane] = b.id; });

  function beastOf(topicId) {
    if (OWNER[topicId]) return OWNER[topicId];
    const lane = LANE_OF[String(topicId || '').split('-')[0]];
    const fallback = lane && LANE_FALLBACK[lane];
    if (fallback) console.warn('[beast] ' + topicId + ' 沒有掛在任何魔獸的 topics，暫由 ' + fallback + ' 接手');
    return fallback || null;
  }
  const stageIndex = (id) => STAGES.indexOf(state(id).stage);

  /** 甦醒判定。只有「還沒碰過」的原型需要錯夠三題才叫得出來；
   *  一旦打過一次（虛弱、淨化），牠就一直站在那裡等你打完，直到收服。
   *
   *  本來每一階都要重新錯三題，結果是：想收集魔獸的學生得「故意答錯」
   *  才能繼續 —— 那等於用獎勵去買錯誤答案，整個機制的方向是反的。
   *  而且結算畫面的「再打一場」根本沒走這個判定，兩條路徑規則還不一樣。
   *
   *  收服之後不會再變回魔獸 —— 已經站到你這邊的東西，
   *  不該因為你又錯一題就翻臉。 */
  function awake(id) {
    const s = state(id);
    if (s.stage === 'pet') return false;
    if (s.stage !== 'wild') return true;
    return s.miss >= WAKE;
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
    // 舊版存檔的錯題保留在原魔獸。改版後答錯的題目依目前的分配記錄。
    const previous = {
      "vine": [
        "bio-resp",
        "bio-digest",
        "bio-circ",
        "bio-nerve",
        "bio-repro",
        "bio-eco",
        "bio-lit"
      ],
      "acid": [
        "ph-exp"
      ],
      "gravity": [
        "ph-buoy",
        "ph-pressure"
      ],
      "rift": [
        "ea-air",
        "ea-front",
        "ea-typhoon",
        "ea-ocean",
        "ea-moon",
        "ea-eclipse",
        "ea-star"
      ]
    };
    const allowed = new Set([...b.topics, ...(previous[id] || [])]);
    const weighted = [];
    Object.keys(s.topics).forEach((t) => {
      if (!allowed.has(t)) return;
      for (let i = 0; i < Math.min(5, s.topics[t]); i++) weighted.push(t);
    });
    return weighted.length ? weighted : b.topics.slice();
  }

  /** 這一階的迷思判定題。wild 階打的是通往 weak 的那一題，依此類推。
   *  已經收服就沒有下一題了。 */
  function challenge(id) {
    const b = MAP[id];
    if (!b || !b.challenge) return null;
    const next = STAGES[STAGES.indexOf(state(id).stage) + 1];
    return next ? b.challenge[next] || null : null;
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
    img, nameOf, pool, challenge, pets, awakened, bonusHP, reset,
  };
  // 沿用原本的魔獸巢、戰鬥與存檔。預覽形態不參與戰鬥，也不會推進收服進度。
  if (typeof document !== 'undefined') {
    const petsRow = document.getElementById('pets');
    if (petsRow) petsRow.style.flexWrap = 'wrap';
    const pen = document.getElementById('pen');
    if (pen) {
      const css = document.createElement('style');
      css.textContent = `
body.lair {background:radial-gradient(ellipse at 48% -12%,#173042,transparent 65%),#080e19;background-attachment:fixed}
.lair .lwrap {max-width:none;padding-inline:clamp(18px,2.6vw,56px)}
.lair .lhead{flex-wrap:wrap}
.lair .lhint{color:#c6d3e0}
.lair .pen{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:16px}
.lair .bc{position:relative;flex-direction:column;align-items:stretch;min-width:0;padding:0;gap:0;background:#101b2b;clip-path:none;border:1px solid #30425b;border-radius:15px;overflow:hidden}
.lair .bc .info{padding:15px 19px 18px}
.lair .bc figure{position:relative;isolation:isolate;width:100%;aspect-ratio:2.07/1;background-position:center;background-size:cover;display:grid;place-items:center}
.lair .bc figure:before{content:'';position:absolute;inset:0;background:linear-gradient(0deg,#101b2b,transparent 29%,#0001 64%,#040d1dbf);z-index:-1}
.lair .bc figure img{width:92%;height:93%;object-fit:contain;position:absolute}
.lair .bc.sleep figure img{filter:drop-shadow(0 8px 9px #02071499)}
.lair .bc.sleep h2,.lair .bc h2{color:#fff;font-size:23px}
.lair .bc .fd{font-size:12px;letter-spacing:.09em}
.lair .bc .st,.lair .bc .bar span,.lair .bc .zzz,.lair .bc .miss{color:#c0cde2}
.lair .bc .fl{font-size:14px;line-height:1.6}
.lair .bc .st b{background:color-mix(in srgb,var(--c),white 24%)}
.lair .bc figure .inspect{cursor:pointer;position:absolute;inset:0;background:none;border:0;color:white}
.lair .inspect span{position:absolute;right:12px;bottom:12px;font-size:13px;border-radius:22px;padding:7px 12px;background:#061120ca;border:1px solid #ffffff52}
.lair .inspect:hover span{border-color:var(--c);color:var(--c)}
.lair .inspect:focus-visible{outline:3px solid white;outline-offset:-5px}
.lair .den-count{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding-top:17px;color:#a4e8db;font-size:14px}
.lair .den-count span{color:#d1d9eb;font-size:12px}
#den-detail{width:min(580px,94vw);max-height:93dvh;overflow-y:auto;padding:0;color:#fff;border:1px solid var(--accent);border-radius:17px;background:#0d192b;box-shadow:0 14px 80px #000b}
#den-detail::backdrop{background:#030811ca;backdrop-filter:blur(6px)}
#den-detail header{display:flex;align-items:center;justify-content:space-between;padding:14px 19px}
#den-detail small{color:var(--accent);letter-spacing:.09em}
#den-detail h2{margin:3px 0 0;font-size:24px}
#den-detail button{cursor:pointer;border:1px solid #405069;background:#152238;color:#e1ecfc;border-radius:9px;min-height:42px;font:600 14px var(--sans)}
#den-detail .den-close{font-size:23px;min-width:42px}
#den-detail .den-display{height:min(42dvh,380px);background:var(--bg) center/cover;display:grid;place-items:center;position:relative;isolation:isolate}
#den-detail .den-display:before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse,#080f1920 10%,#050e1a88 88%);z-index:-1}
#den-detail .den-display img{width:95%;height:96%;object-fit:contain;position:absolute;filter:drop-shadow(0 4px 15px #07091b99)}
#den-detail .den-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:14px}
#den-detail button[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:#1c3046}
#den-detail .den-clue{margin:4px 20px 10px;line-height:1.6;text-align:center;color:#edf6ff;font-size:15px}
#den-detail .den-now{padding:0 17px 17px;text-align:center;line-height:1.6;color:#c2cfe0;font-size:13px}
@media(prefers-reduced-motion:no-preference){#den-detail .den-display img{animation:den-unveil .42s ease both}@keyframes den-unveil{0%{opacity:0;transform:translateY(12px) scale(.84);filter:brightness(2.3)}70%{transform:translateY(-2px) scale(1.03)}100%{opacity:1;transform:none}}}
@media(max-width:760px){.lair .pen{grid-template-columns:minmax(0,1fr)}.lair .lhead{justify-content:center;gap:8px}.lair .lhead .mt{order:-1;flex-basis:100%}.lair .lhead .btn{font-size:12px;padding:10px 12px}.lair .bc figure{aspect-ratio:1.8/1}.lair .lwrap{padding:12px 10px 35px}.lair .bc .info{padding:12px 16px 17px}}
`;
      document.head.appendChild(css);
      const control = (tag, cls, text) => {
        const el=document.createElement(tag);
        if (cls) el.className=cls;
        if (tag==='button') el.type='button';
        if (text !== undefined) el.textContent=text;
        return el;
      };
      function inspect(b) {
        const dialog = control('dialog');
        dialog.id='den-detail';
        dialog.setAttribute('aria-labelledby','den-name');
        dialog.style.setProperty('--accent',b.hex);
        const header=control('header'),title=control('div'),name=control('h2');
        name.id='den-name';
        name.setAttribute('aria-live','polite');
        title.append(control('small','',b.no+'　/　'+b.field),name);
        const close=control('button','den-close','×');
        close.setAttribute('aria-label','關閉圖鑑');
        close.addEventListener('click',()=>dialog.close());
        header.append(title,close);
        const display=control('div','den-display'),tabs=control('div','den-tabs');
        display.style.setProperty('--bg','url("'+b.scene+'")');
        const current=state(b.id).stage;
        const line=control('p','den-clue',b.clue);
        const caption=control('div','den-now','目前進度為「'+STAGE_TEXT[current].k+'」。預覽其他形態不會改變進度。');
        function show(st) {
          name.textContent=nameOf(b.id,st);
          const art=control('img');
          art.src=img(b.id,st);
          art.alt=name.textContent+'・'+STAGE_TEXT[st].k;
          display.replaceChildren(art);
          Array.from(tabs.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(STAGES[i]===st)));
        }
        STAGES.forEach((stage,i)=>{
          const button=control('button','',['原型','虛弱','淨化','收服'][i]);
          button.addEventListener('click',()=>show(stage));
          tabs.append(button);
        });
        dialog.append(header,display,tabs,line,caption);
        dialog.addEventListener('close',()=>dialog.remove(),{once:true});
        dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
        document.body.append(dialog);
        show(current);
        dialog.showModal();
      }
      function arrange() {
        if (document.getElementById('den-total')) return;
        const cards=Array.from(pen.querySelectorAll('.bc'));
        if (cards.length!==LIST.length) return;
        const count=control('div','den-count','已收服 '+pets().length+' / '+LIST.length+'　生命上限 +'+bonusHP());
        count.id='den-total';
        count.append(control('span','','點選魔獸，查看四種形態'));
        pen.before(count);
        cards.forEach((card,i)=>{
          const b=LIST[i],figure=card.querySelector('figure');
          if (!figure || !b) return;
          card.style.order=awake(b.id)?'0':state(b.id).stage==='pet'?'3':Number(b.no)>=6?'1':'2';
          figure.style.backgroundImage='url("'+b.scene+'")';
          const button=control('button','inspect');
          button.setAttribute('aria-label','查看'+b.name+'四階圖鑑');
          button.setAttribute('aria-haspopup','dialog');
          button.append(control('span','','四階圖鑑 ↗'));
          button.addEventListener('click',()=>inspect(b));
          figure.append(button);
        });
      }
      if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',arrange,{once:true});
      else arrange();
    }
  }
})(window);
