/* =========================================================
   逗點 AI 自然科學競技場 — 英雄資料
   COMMA SCIENCE ARENA / heroes

   被動技能不是裝飾，每一個對應一種「學習風格」，
   而且會真的改變戰鬥數值：

     雷霆戰神  衝連段      → 答得快的人
     生命獵手  單科深耕    → 喜歡專精一個主題的人
     元素魔導師 高風險高報酬 → 敢賭、不怕錯的人
     熔岩泰坦  高容錯      → 怕錯、不敢按的人（這個最重要）
     風暴女神  時間寬裕    → 慢熱、要想一下才按的人

   熔岩泰坦那一條是刻意放的。遊戲化最容易漏掉的一群，
   是本來就跟不上、一錯就想關掉的孩子 ——
   給他一個「選了就比較不會死」的角色，他才留得下來。
   ========================================================= */
(function (global) {
  'use strict';

  const HEROES = [
    {
      key: 'thunder',
      name: '雷霆戰神',
      en: 'THUNDER',
      field: '物理',
      role: '戰士',
      lane: '中路',
      color: '#3b82f6',
      rgb: '59, 130, 246',
      img: 'assets/img/hero/thunder.webp',
      laneKey: 'phy',
      action: 'assets/img/action/thunder.webp',
      boss: 'assets/img/boss/thunder.webp',
      scene: 'assets/img/scene/00-arena.webp',
      skill: { name: '導電', en: 'CONDUCT', desc: '連擊達 5 以上時，每一擊額外造成 15% 傷害。連得越久，打得越痛。' },
      quote: '電流不會停下來思考，它只選最快的那條路。',
      desc: '近身強攻型。力學、電學、能量轉換是他的主場，'
          + '沒有花招，就是把每一題用最短的時間砸下去。',
      fit: '適合算得快、手感來了就想一路衝到底的人。',
      stat: { atk: 5, def: 3, spd: 4, risk: 3 },
    },
    {
      key: 'life',
      name: '生命獵手',
      en: 'LIFE',
      field: '生物',
      role: '射手',
      lane: '上路',
      color: '#4ade80',
      rgb: '74, 222, 128',
      img: 'assets/img/hero/life.webp',
      laneKey: 'bio',
      action: 'assets/img/action/life.webp',
      boss: 'assets/img/boss/life.webp',
      scene: 'assets/img/scene/01-biology-forest.webp',
      skill: { name: '追獵', en: 'HUNT', desc: '連續答對同一個主題時，傷害每題再疊加 8%，換主題才會歸零。' },
      quote: '要獵到一樣東西，得先把牠的習性摸透。',
      desc: '遠程穩輸出型。細胞、遺傳、生態系是她的獵場，'
          + '不求爆發，靠的是在同一個單元裡一題一題把傷害堆起來。',
      fit: '適合喜歡把一個單元練到滾瓜爛熟，再換下一個的人。',
      stat: { atk: 4, def: 3, spd: 4, risk: 2 },
    },
    {
      key: 'element',
      name: '元素魔導師',
      en: 'ELEMENT',
      field: '化學',
      role: '法師',
      lane: '中路',
      color: '#a855f7',
      rgb: '168, 85, 247',
      img: 'assets/img/hero/element.webp',
      laneKey: 'phy',
      action: 'assets/img/action/element.webp',
      boss: 'assets/img/boss/element.webp',
      scene: 'assets/img/scene/02-physics-chemistry-lab.webp',
      skill: { name: '催化', en: 'CATALYZE', desc: '暴擊率提高 12%，但答錯時受到的傷害增加 25%。' },
      quote: '反應要快，是因為慢了就什麼都不會發生。',
      desc: '高爆發高風險型。濃度、反應式、元素性質是她的實驗場，'
          + '打得出全場最高的一下，也最容易把自己玩死。',
      fit: '適合有把握、敢賭，而且受得了失手的人。',
      stat: { atk: 5, def: 2, spd: 4, risk: 5 },
    },
    {
      key: 'titan',
      name: '熔岩泰坦',
      en: 'TITAN',
      field: '地質',
      role: '坦克',
      lane: '下路',
      color: '#f97316',
      rgb: '249, 115, 22',
      img: 'assets/img/hero/titan.webp',
      laneKey: 'earth',
      action: 'assets/img/action/titan.webp',
      boss: 'assets/img/boss/titan.webp',
      scene: 'assets/img/scene/03-volcanic-rift.webp',
      skill: { name: '岩甲', en: 'BASALT', desc: '答錯時受到的傷害減少 40%。錯了還站得住，就還有下一題。' },
      quote: '山不是一天崩的，也不是一天長出來的。',
      desc: '高耐打型。岩石循環、板塊、地層是他的地盤，'
          + '輸出不是最高，但他是這五個人裡最不怕錯的一個。',
      fit: '適合剛開始練、怕按錯、一錯就不想繼續的人。先活下來，再求打得痛。',
      stat: { atk: 3, def: 5, spd: 2, risk: 1 },
    },
    {
      key: 'storm',
      name: '風暴女神',
      en: 'STORM',
      field: '氣象',
      role: '輔助',
      lane: '下路',
      color: '#93c5fd',
      rgb: '147, 197, 253',
      img: 'assets/img/hero/storm.webp',
      laneKey: 'earth',
      action: 'assets/img/action/storm.webp',
      boss: 'assets/img/boss/storm.webp',
      scene: 'assets/img/scene/04-storm-station.webp',
      skill: { name: '順風', en: 'TAILWIND', desc: '每一題的作答時限延長 20 秒。想清楚再出手。' },
      quote: '風看起來沒有形狀，但它每一步都有道理。',
      desc: '節奏掌控型。氣團、鋒面、天氣圖是她的觀測範圍，'
          + '她不讓你打得更快，她讓你有時間打對。',
      fit: '適合要想一下才按得下去、不喜歡被時間追著跑的人。',
      stat: { atk: 3, def: 4, spd: 5, risk: 2 },
    },
  ];

  /* 受擊與倒下姿勢的檔名就是 key，從 key 推出來就好，
   * 不用每隻英雄再手寫兩行路徑 —— 寫十次就會有一次打錯。 */
  HEROES.forEach((h) => {
    h.hurt = `assets/img/pose/${h.key}-hit.webp`;
    h.down = `assets/img/pose/${h.key}-down.webp`;
    h.win = `assets/img/win/${h.key}.webp`;
  });

  const MAP = Object.create(null);
  HEROES.forEach((h) => { MAP[h.key] = h; });

  /* 目前出戰的英雄。沒選過就是雷霆戰神 —— 他是主視覺的中心，
   * 第一次進來的人看到的應該是海報上那個站最前面的。 */
  const KEY = 'commaScienceArena.hero';

  function current() {
    try {
      return MAP[localStorage.getItem(KEY)] || MAP.thunder;
    } catch (e) {
      return MAP.thunder;
    }
  }

  function choose(key) {
    if (!MAP[key]) return false;
    try { localStorage.setItem(KEY, key); } catch (e) { /* 無痕模式寫不進去，忽略 */ }
    return true;
  }

  global.SciHeroes = { list: HEROES, map: MAP, current, choose };
})(window);
