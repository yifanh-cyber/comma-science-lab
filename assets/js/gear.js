/* =========================================================
   逗點 AI 自然科學競技場 — 裝備與稀有度
   COMMA SCIENCE ARENA / gear

   稀有度由低到高：R → SR → SSR → UR
   UR（Ultra Rare）是頂階。

   這套東西要同時做到兩件事，缺一個就不成立：

     1. 看得出來。每升一階，戰鬥畫面上的英雄就要更炫 ——
        R 乾淨、SR 起光環、SSR 加轉環與粒子、UR 整個人鍍金還會掃光。
        升級如果只是數字變大，國中生第二天就不想打了。

     2. 打得出來。每一階真的加傷害與暴擊率，
        不加數值的外觀獎勵，會被識破成「只是換皮」。

   升級資源是「科學結晶」，只能靠打贏賺 ——
   刻意不做任何花錢或看廣告的入口。
   ========================================================= */
(function (global) {
  'use strict';

  const TIERS = [
    { key: 'R',   name: '稀有',     en: 'RARE',
      color: '#7c8aa6', rgb: '124, 138, 166', atk: 0,    crit: 0,    cost: 0 },
    { key: 'SR',  name: '超稀有',   en: 'SUPER RARE',
      color: '#5ea0ff', rgb: '94, 160, 255',  atk: 0.08, crit: 0,    cost: 120 },
    { key: 'SSR', name: '極稀有',   en: 'SUPER SPECIAL RARE',
      color: '#a855f7', rgb: '168, 85, 247',  atk: 0.18, crit: 0.05, cost: 360 },
    { key: 'UR',  name: '究極稀有', en: 'ULTRA RARE',
      color: '#ffb347', rgb: '255, 179, 71',  atk: 0.32, crit: 0.10, cost: 900 },
  ];

  const IDX = Object.create(null);
  TIERS.forEach((t, i) => { IDX[t.key] = i; });

  /* 每個英雄一件專武，四階各有自己的名字。
   * 名字也要跟著升級 —— 只有數字變大、名字不變，
   * 升到頂也沒有「我拿到了什麼」的感覺。 */
  const GEAR = {
    thunder: {
      slot: '拳套', en: 'GAUNTLET',
      names: ['導電拳套', '雷鳴戰拳', '雷神·裁決之拳', '萬雷天罰·神罰拳'],
      flavor: [
        '纏上銅線的訓練用拳套。會導電，但也只是會導電而已。',
        '線圈密度提高了十倍，每一拳都帶著電弧出去。',
        '拳心嵌著一顆被馴服的雷核，落點方圓三尺都會先麻掉。',
        '它已經不是武器了。你揮拳，天就跟著打雷。',
      ],
    },
    life: {
      slot: '獵弓', en: 'BOW',
      names: ['藤蔓獵弓', '基因追蹤弓', '生命之樹·聖弓', '創世雙螺旋·永生弓'],
      flavor: [
        '野地裡隨手削的弓。拉得開、射得準，沒別的了。',
        '弓弦會記住獵物的氣味，同一個目標越射越準。',
        '弓身是活的，每命中一次就長出一圈新的年輪。',
        '箭矢離弦時會分裂成兩條螺旋，像在重寫目標的設計圖。',
      ],
    },
    element: {
      slot: '法杖', en: 'STAFF',
      names: ['試劑之杖', '催化魔導杖', '元素週期·賢者杖', '萬物煉成·創元權杖'],
      flavor: [
        '杖頂是一支還沒洗乾淨的試管。',
        '反應速率被強行拉快，代價是失手的時候也特別慘。',
        '一百一十八種元素在杖身裡自己排好了隊。',
        '它不召喚元素。它決定什麼東西可以存在。',
      ],
    },
    titan: {
      slot: '巨盾', en: 'SHIELD',
      names: ['玄武岩盾', '熔岩巨盾', '地核·不動壁', '盤古裂地·永恆壁壘'],
      flavor: [
        '一整塊玄武岩削出來的。重，但真的擋得住。',
        '盾面流著還沒冷卻的岩漿，撞上來的人會先被燙退。',
        '它連著地心。你推不動他，是因為你在推整顆星球。',
        '擋下攻擊的瞬間，腳下的地會裂開，吞掉那一擊。',
      ],
    },
    storm: {
      slot: '神器', en: 'RELIC',
      names: ['測風儀', '氣旋法器', '鋒面·天氣之冠', '創世風暴·司天神器'],
      flavor: [
        '刻度還很清楚的黃銅測風儀。看得懂風，就贏一半。',
        '能把一道亂流收進掌心，再決定它往哪裡去。',
        '冷鋒與暖鋒在冠上交會，雨什麼時候下由她說了算。',
        '她不再預報天氣。天氣等她開口。',
      ],
    },
  };

  const K_GEAR = 'commaScienceArena.gear';
  const K_CRY = 'commaScienceArena.crystal';
  const K_TOWER = 'commaScienceArena.towers';
  const K_CAP = 'commaScienceArena.crystal.cap';

  /* 每日可從戰鬥賺到的結晶上限。
   *
   * 用意是擋連點重刷，不是擋認真唸書的人：一天 1200 顆大約是五、六場勝仗，
   * 正常一天打兩三場碰不到；但也剛好湊不出 UR 的 900 再加 SSR 的 360，
   * 所以沒有人能在同一天把一把武器從 R 直接刷到頂。
   *
   * 每日特訓的車票獎勵走 addCrystal()，刻意不受這條限制 ——
   * 它本來一天就只有一次，不可能被刷。 */
  const DAY_CAP = 1200;
  const stamp = () => Math.floor((Date.now() + 8 * 3600000) / 86400000); // 臺灣午夜換日

  function read(key, fallback, unreadable = fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) { return unreadable; }
  }
  /* 回傳有沒有真的寫進去。無痕模式與容量已滿都會丟例外 ——
   * 升級要扣結晶又要改階級，寫得成不成功是必須問的，不能默默吞掉。 */
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  function allTiers() { return read(K_GEAR, {}) || {}; }

  /* 查不到或資料壞掉都退回最低階。存檔格式變動時不該讓人開不起來。 */
  function tierKeyOf(hero) {
    const k = allTiers()[hero];
    return IDX[k] == null ? TIERS[0].key : k;
  }
  function tierOf(hero) { return TIERS[IDX[tierKeyOf(hero)]]; }
  function indexOf(hero) { return IDX[tierKeyOf(hero)]; }

  function nextTier(hero) {
    const i = indexOf(hero);
    return i >= TIERS.length - 1 ? null : TIERS[i + 1];
  }

  function gearOf(hero) {
    const g = GEAR[hero];
    const i = indexOf(hero);
    return {
      tier: TIERS[i],
      next: nextTier(hero),
      slot: g.slot,
      en: g.en,
      name: g.names[i],
      nextName: i < TIERS.length - 1 ? g.names[i + 1] : null,
      flavor: g.flavor[i],
      max: i === TIERS.length - 1,
    };
  }

  /* 圖檔路徑。
   * 裝備 icon 四階都有；英雄進化圖只有 SR 以上三階 ——
   * R 階就是原本的戰鬥姿勢圖（還沒拿到專武），所以回 null 讓呼叫端退回去用。 */
  function gearImg(hero) {
    return `assets/img/gear/${hero}-${tierKeyOf(hero).toLowerCase()}.webp`;
  }
  function evoImg(hero) {
    const k = tierKeyOf(hero).toLowerCase();
    return k === 'r' ? null : `assets/img/evo/${hero}-${k}.webp`;
  }

  function crystal() {
    const n = read(K_CRY, 0);
    return typeof n === 'number' && n >= 0 ? n : 0;
  }
  function addCrystal(n) {
    const v = Math.max(0, crystal() + Math.round(n));
    write(K_CRY, v);
    return v;
  }

  /* 今天已經從戰鬥賺到幾顆、還剩多少額度。存檔壞掉或跨日都當作今天還沒賺。 */
  function earnedToday() {
    const r = read(K_CAP, null);
    return r && r.d === stamp() && Number.isSafeInteger(r.n) && r.n > 0 ? r.n : 0;
  }
  function capLeft() { return Math.max(0, DAY_CAP - earnedToday()); }

  /* 戰鬥結算專用的入帳。回傳真正入帳的顆數與餘額 ——
   * 結算畫面必須寫實際拿到多少，不能照抄 reward() 的理論值。 */
  function award(n) {
    const want = Math.max(0, Math.round(n));
    const allow = Math.min(want, capLeft());
    const before = crystal();
    /* 結晶寫成功才記今日額度。反過來寫的話，寫額度成功、寫結晶失敗，
     * 就會變成「沒拿到卻被記了一筆」，額度白白被吃掉。 */
    const ok = allow > 0 && write(K_CRY, before + allow);
    if (ok) write(K_CAP, { d: stamp(), n: earnedToday() + allow });
    const gain = ok ? crystal() - before : 0;
    return { want, gain, balance: crystal(), capped: allow < want, left: capLeft(),
             saved: allow === 0 || gain === allow };
  }

  function canUpgrade(hero) {
    const nx = nextTier(hero);
    return !!nx && crystal() >= nx.cost;
  }

  /* 升級。回傳升到的那一階，失敗回傳 null —— 呼叫端用這個判斷要不要播動畫。
   *
   * 這裡動到兩個存檔鍵（結晶、裝備階級），localStorage 沒有交易，
   * 所以順序與退路要自己顧。原本的寫法是「先扣結晶、再寫階級」，
   * 第二步失敗（容量滿、無痕）就會吞掉最多 900 顆結晶而什麼都沒升到。
   *
   * 改成：先寫階級，成功才扣結晶；扣不掉就把階級退回去。
   * 兩個方向的失敗都存在，但要選「寧可多給一階」而不是「寧可吃掉材料」——
   * 多一階學生不會來罵，材料不見會。 */
  function upgrade(hero) {
    const nx = nextTier(hero);
    const have = crystal();
    if (!nx || have < nx.cost) return null;

    const map = allTiers();
    const prev = Object.prototype.hasOwnProperty.call(map, hero) ? map[hero] : null;
    map[hero] = nx.key;
    if (!write(K_GEAR, map)) return null;

    if (!write(K_CRY, Math.max(0, have - nx.cost))) {
      if (prev === null) delete map[hero]; else map[hero] = prev;
      write(K_GEAR, map);
      return null;
    }
    return nx;
  }

  /* 一場戰鬥的結晶獎勵。輸了也給，但只給一點點 ——
   * 給零會讓人覺得剛剛那十分鐘白打了，給太多則不用贏也無所謂。 */
  function reward(won, grade) {
    if (!won) return 25;
    return 100 + ({ sss: 180, s: 120, a: 70, b: 35, c: 0 }[String(grade).toLowerCase()] || 0);
  }

  /* ---------- 推塔進度 ----------
   * 一座塔三種狀態：normal 未攻破 / damaged 打過但輸了 / won 已征服。
   * 「打過但輸了」要留下痕跡，不能跟沒打過長一樣 ——
   * 看到自己打裂過那座塔，比看到一座完好的塔更會想再去一次。 */
  const TOWER_STATES = ['normal', 'damaged', 'won'];

  function towers() {
    const t = read(K_TOWER, {});
    return t && typeof t === 'object' ? t : {};
  }
  function towerState(id) {
    const s = towers()[id];
    return TOWER_STATES.indexOf(s) < 0 ? 'normal' : s;
  }
  /* 征服過的塔不會因為之後輸一場就退回受損 ——
   * 已經學會的東西不該被一次手滑收回去。 */
  function setTower(id, won) {
    // 無法讀取舊紀錄時，不用空物件覆寫其他站。重試時以當下進度合併。
    const map = read(K_TOWER, {}, null);
    if (!map || typeof map !== 'object' || Array.isArray(map)) return null;
    const next = won ? 'won' : 'damaged';
    if (map[id] === 'won' || map[id] === next) return map[id];
    map[id] = next;
    return write(K_TOWER, map) && towerState(id) === next ? next : null;
  }

  global.SciGear = {
    TIERS, IDX, GEAR,
    tierKeyOf, tierOf, indexOf, nextTier, gearOf, gearImg, evoImg,
    crystal, addCrystal, canUpgrade, upgrade, reward,
    DAY_CAP, earnedToday, capLeft, award,
    towers, towerState, setTower,
  };
})(window);
