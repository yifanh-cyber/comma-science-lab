/* =========================================================
   逗點 AI 自然科學競技場 — 魔獸巢（頁面）
   COMMA SCIENCE ARENA / beast lair
   ========================================================= */

(function () {
  'use strict';

  const B = window.SciBeast;
  const A = window.SciArena;
  const pen = document.getElementById('pen');

  /* 四階各自的進度條刻度。用三格而不是百分比 ——
   * 「還要打兩次」比「進度 33%」好懂太多。 */
  const STEPS = ['wild', 'weak', 'pure', 'pet'];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  /* 牠最常吃你哪幾個單元。
   * 這一行才是整頁真正有用的資訊：魔獸是包裝，弱點清單是內容。 */
  function diet(s) {
    return Object.keys(s.topics)
      .sort((a, b) => s.topics[b] - s.topics[a])
      .slice(0, 4)
      .map((id) => {
        const t = A.INDEX[id];
        return t ? `<span class="d">${esc(t.name)}<i>${s.topics[id]}</i></span>` : '';
      })
      .join('');
  }

  function card(b) {
    const s = B.state(b.id);
    const i = STEPS.indexOf(s.stage);
    const tamed = s.stage === 'pet';
    const up = B.awake(b.id);

    /* 三種狀態要長得完全不一樣：
     * 沉睡（還沒錯夠）／甦醒（該去打了）／已收服（夥伴）。 */
    const mood = tamed ? 'tamed' : up ? 'awake' : 'sleep';

    const bar = STEPS.slice(1).map((_, k) =>
      `<i class="${i > k ? 'on' : ''}"></i>`).join('');

    const act = tamed
      ? `<p class="done">已收服 ・ 生命上限 +${B.HP_PER_PET}</p>`
      : up
        ? `<a class="btn btn-go" href="battle.html?beast=${b.id}&back=beast">⚔ 討伐 ${esc(B.nameOf(b.id, s.stage))}</a>`
        : `<p class="zzz">沉睡中 ・ 再錯 ${B.WAKE - s.miss} 題就會醒</p>`;

    return `<article class="bc ${mood}" style="--c:${b.hex}">
      <figure><img src="${B.img(b.id, s.stage)}" alt="${esc(B.nameOf(b.id, s.stage))}"></figure>
      <div class="info">
        <p class="fd"><i>NO.${esc(b.no)}</i>${esc(b.field)} ・ ${esc(b.place)}</p>
        <h2>${esc(B.nameOf(b.id, s.stage))}</h2>
        <p class="myth"><b>招牌迷思</b>${esc(b.lesson)}</p>
        <p class="st"><b>${B.STAGE_TEXT[s.stage].k}</b>${B.STAGE_TEXT[s.stage].v}</p>
        <div class="bar">${bar}<span>${tamed ? '已收服' : `還要討伐 ${3 - i} 次`}</span></div>
        <p class="fl">${esc(b.flavor)}</p>
        ${s.fed ? `<div class="diet"><span class="h">牠吃過的單元</span>${diet(s)}</div>` : ''}
        <p class="miss">${tamed
          ? `累計吃掉 ${s.fed} 題，全部還給你了`
          : `身上的錯題 <b>${s.miss}</b> 題 ・ 累計吃掉 ${s.fed} 題`}</p>
        ${act}
      </div>
    </article>`;
  }

  pen.innerHTML = B.LIST.map(card).join('');
})();
