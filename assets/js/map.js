/* =========================================================
   逗點 AI 自然科學競技場 — 三路推塔地圖
   COMMA SCIENCE ARENA / map

   三條路對應三個科目，每條路兩座塔：
     🌿 上路 生物   生命之樹
     ⚡ 中路 理化   電磁反應塔
     🌋 下路 地科   火山岩塔

   第二座塔要先打下第一座才開。
   不是為了卡關 —— 是為了讓「下一步該做什麼」永遠只有一個答案。
   六座塔全開在那裡，學生會站在原地選到放棄。
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const G = window.SciGear;
  const H = window.SciHeroes;
  const HERO = H.current();

  document.documentElement.setAttribute('data-hero', HERO.key);
  document.documentElement.style.setProperty('--hero', HERO.color);
  document.documentElement.style.setProperty('--hero-rgb', HERO.rgb);

  /* 座標是素材 manifest 給的百分比（相對 1920×1080 底圖左上角）。
   * 寫死在這裡是對的 —— 它是那張圖的一部分，換圖才會變，
   * 放進設定檔反而會讓人以為可以隨便調。 */
  const LANES = [
    {
      key: 'bio', name: '生物', lane: '上路', icon: 'bio', tower: '生命之樹',
      art: 'bio', towers: [[22.5, 14.5], [60.5, 8.5]],
    },
    {
      key: 'phy', name: '理化', lane: '中路', icon: 'phy', tower: '電磁反應塔',
      art: 'physics', towers: [[32, 55.5], [73, 29.5]],
    },
    {
      key: 'earth', name: '地科', lane: '下路', icon: 'earth', tower: '火山岩塔',
      art: 'earth', towers: [[43, 76], [89.5, 50]],
    },
  ];

  const BASE = [9.5, 69];
  const BOSS = [91, 13];

  const STATE_TEXT = { normal: '未攻破', damaged: '受損', won: '已征服' };

  const id = (lane, i) => `${lane}-${i + 1}`;

  /* 圖示一律引用 map.html 內嵌的 sprite，不再用 emoji ——
   * emoji 在不同系統會長成不同樣子，而且跟頂欄的線條圖示擺在一起會打架。 */
  const ico = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  /* BOSS 要六座塔全倒才開。
   * 會考總複習本來就該是最後一件事 —— 前面沒推完就去打，
   * 只會打出一場很難看的結算，然後再也不回來。 */
  function allTowersWon() {
    return LANES.every((l) => l.towers.every((_, i) => G.towerState(id(l.key, i)) === 'won'));
  }

  function build() {
    const pins = $('#pins');
    pins.innerHTML = '';

    LANES.forEach((l) => {
      l.towers.forEach((pos, i) => {
        const tid = id(l.key, i);
        const st = G.towerState(tid);
        /* 第一座永遠開著；第二座要等第一座倒。 */
        const locked = i > 0 && G.towerState(id(l.key, i - 1)) !== 'won';

        const a = document.createElement(locked ? 'div' : 'a');
        a.className = `pin lane-${l.key} st-${st}` + (locked ? ' locked' : '');
        a.style.left = pos[0] + '%';
        a.style.top = pos[1] + '%';
        if (!locked) a.href = `battle.html?lane=${l.key}&node=${tid}&back=map`;

        /* 底圖本身就畫了六座塔，所以這裡放的是「節點徽章」而不是另一座塔 ——
         * 直接把塔的去背圖貼上去會變成重影，而且透視也對不起來。
         * 徽章有框、有狀態環，一眼看得出是可以點的 UI。 */
        a.innerHTML =
          `<span class="badge"><img src="assets/img/tower/${l.art}-${st}.webp" alt="">`
          + `<i class="ring"></i><b class="no">${i + 1}</b></span>`
          + `<span class="tip"><b>${ico(l.icon)}${l.tower} ${i + 1}</b>`
          + `<i>${locked ? '要先打下前一座' : STATE_TEXT[st]}</i></span>`;
        pins.appendChild(a);
      });
    });

    /* 基地是自己家，不能打，但要標出來 ——
     * 沒有起點的話，三條路看起來只是三堆散落的塔。 */
    const base = document.createElement('div');
    base.className = 'pin base';
    base.style.left = BASE[0] + '%';
    base.style.top = BASE[1] + '%';
    base.innerHTML = `<span class="dot"></span><span class="tip"><b>你的基地</b><i>${HERO.name}</i></span>`;
    pins.appendChild(base);

    const open = allTowersWon();
    const boss = document.createElement(open ? 'a' : 'div');
    boss.className = 'pin boss' + (open ? '' : ' locked');
    boss.style.left = BOSS[0] + '%';
    boss.style.top = BOSS[1] + '%';
    if (open) boss.href = 'battle.html?lane=boss';
    /* 寫出在等的是哪一隻，皇冠才不只是一個「最後一關」的泛稱。
     * 還沒清塔也看得到名字 —— 下面有試戰與圖鑑可以先去認人。 */
    const waiting = window.SciBossBook?.pick().name;
    boss.innerHTML = `<span class="crown">${ico('crown')}</span>`
      + `<span class="tip"><b>會考總複習${waiting ? ' · ' + waiting : ' BOSS'}</b>`
      + `<i>${open ? '六座塔已清，上' : '六座塔全部征服後開啟'}</i></span>`;
    pins.appendChild(boss);

    legend();
  }

  function legend() {
    $('#legend').innerHTML = LANES.map((l) => {
      const done = l.towers.filter((_, i) => G.towerState(id(l.key, i)) === 'won').length;
      return `<div class="lg lane-${l.key}">`
        + `<span class="i">${ico(l.icon)}</span>`
        + `<span class="n">${l.lane} ${l.name}</span>`
        + `<span class="p">${done} / ${l.towers.length}</span></div>`;
    }).join('');
  }

  build();
}());
