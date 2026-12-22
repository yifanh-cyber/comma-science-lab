/* =========================================================
   逗點 AI 自然科學競技場 — 英雄選擇
   COMMA SCIENCE ARENA / select

   轉場的時序全部集中在 T 這個物件裡。
   調動畫節奏只動那裡，不要在程式各處散落 setTimeout ——
   散開之後就沒有人說得出完整的動畫到底多長。
   ========================================================= */
(function () {
  'use strict';

  const H = window.SciHeroes;
  const $ = (s) => document.querySelector(s);

  /* 轉場時序（毫秒）。對應 select.css 最上面那段註解。 */
  const T = {
    burst: 90,
    sweep: 220,
    bg: 360,
    detail: 400,     /* 面板本體掛上，內部元素再各自延遲 */
    nameStep: 70,    /* 名字每個字之間差多久 */
    total: 1400,
  };

  let busy = false;
  let bgFlip = false;   /* 現在顯示的是 #bg 還是 #bg2 */

  /* ---------- 卡片 ---------- */
  function renderRoster() {
    const cur = H.current().key;
    const box = $('#roster');
    box.innerHTML = '';

    H.list.forEach((h) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hcard' + (h.key === cur ? ' on' : '');
      b.style.setProperty('--hc', h.color);
      b.style.setProperty('--hc-rgb', h.rgb);
      b.setAttribute('aria-label', `${h.name}・${h.field}・${h.role}`);
      /* 卡片上掛稀有度。整排看過去就知道自己養到哪一隻了。 */
      const t = window.SciGear.tierOf(h.key);
      b.setAttribute('data-tier', t.key);
      b.innerHTML =
        `<span class="ring"></span><span class="ring r2"></span>` +
        `<span class="por"><img src="${h.img}" alt="" loading="lazy" decoding="async"></span>` +
        `<span class="meta"><b class="nm">${h.name}</b><span class="rl">${h.role}` +
        `<span class="rtag ${t.key}">${t.key}</span></span></span>`;
      b.addEventListener('click', () => open(h, b));
      box.appendChild(b);
    });
  }

  /* ---------- 特效 ---------- */

  /* 光球從被點的那張卡片中心炸開。
   * 用卡片的實際座標，不是螢幕中心 —— 從手指按的地方爆開，
   * 因果關係才連得起來。 */
  function burst(rect) {
    const el = document.createElement('div');
    el.className = 'burst';
    el.style.left = (rect.left + rect.width / 2) + 'px';
    el.style.top = (rect.top + rect.height / 2) + 'px';
    $('#fxlayer').appendChild(el);
    setTimeout(() => el.remove(), 800);
  }

  function sweep() {
    const el = document.createElement('div');
    el.className = 'sweep';
    $('#fxlayer').appendChild(el);
    setTimeout(() => el.remove(), 660);
  }

  function sparks(rect, n) {
    const layer = $('#fxlayer');
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      const ang = Math.random() * Math.PI * 2;
      const dist = 140 + Math.random() * 420;
      s.style.left = cx + 'px';
      s.style.top = cy + 'px';
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      s.style.setProperty('--dur', (520 + Math.random() * 620) + 'ms');
      layer.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  /* 背景交叉淡入。兩層輪流當前景，換的時候只改 opacity。 */
  function swapBg(src) {
    const show = bgFlip ? $('#bg') : $('#bg2');
    const hide = bgFlip ? $('#bg2') : $('#bg');
    show.style.backgroundImage = `url("${src}")`;
    show.style.opacity = '1';
    hide.style.opacity = '0';
    bgFlip = !bgFlip;
  }

  /* ---------- 介紹面板 ---------- */
  function fillDetail(h) {
    const back=new URLSearchParams(location.search);
    back.set('hero',h.key);
    if(back.get('back')==='metro')back.set('via','metro');
    back.set('back','select');
    $('#dAwake').href='awake.html?'+back;
    $('#dEn').textContent = h.en;

    /* 名字拆成單字，各自延遲彈出。
     * 延遲是在這裡算的而不是寫死在 CSS，因為名字長度不一定。 */
    $('#dName').innerHTML = [...h.name]
      .map((c, i) => `<span style="animation-delay:${600 + i * T.nameStep}ms">${c}</span>`)
      .join('');

    $('#dTags').innerHTML = [h.field, h.role, h.lane]
      .map((t) => `<span class="tag">${t}</span>`).join('');

    $('#dQuote').textContent = `「${h.quote}」`;
    $('#dDesc').textContent = h.desc;

    $('#dSkillName').textContent = `${h.skill.name} · ${h.skill.en}`;
    $('#dSkillDesc').textContent = h.skill.desc;
    $('#dFit').innerHTML = `<b>誰適合他：</b>${h.fit}`;

    const S = [['攻擊', 'atk'], ['防禦', 'def'], ['節奏', 'spd'], ['風險', 'risk']];
    $('#dStat').innerHTML = S.map(([label, k]) => {
      const v = h.stat[k];
      const pips = Array.from({ length: 5 }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('');
      return `<div><div class="k">${label}</div><div class="pips">${pips}</div></div>`;
    }).join('');

    const img = $('#dPorImg');
    img.src = h.img;
    img.alt = `${h.name}立繪`;

    /* 立繪與名字的動畫是 both 填充模式，面板關掉再開不會自己重播，
     * 所以每次都把節點換掉強制重跑。 */
    const por = $('#dPor');
    por.style.animation = 'none';
    void por.offsetWidth;
    por.style.animation = '';
    const info = $('#dInfo');
    info.style.animation = 'none';
    void info.offsetWidth;
    info.style.animation = '';
  }

  function open(h, card) {
    if (busy) return;
    busy = true;

    const rect = card.getBoundingClientRect();

    /* 整頁換色。--hero 一改，按鈕、光球、粒子、數值條全部跟著走。 */
    document.documentElement.style.setProperty('--hero', h.color);
    document.documentElement.style.setProperty('--hero-rgb', h.rgb);

    card.style.filter = 'brightness(4) saturate(0)';
    setTimeout(() => { card.style.filter = ''; }, 180);

    setTimeout(() => { burst(rect); sparks(rect, 26); }, T.burst);
    setTimeout(sweep, T.sweep);
    setTimeout(() => swapBg(h.scene), T.bg);
    setTimeout(() => {
      fillDetail(h);
      $('#detail').classList.add('on');
      $('#detail').dataset.hero = h.key;
    }, T.detail);

    setTimeout(() => { busy = false; }, T.total);
  }

  function close() {
    $('#detail').classList.remove('on');
  }

  /* ---------- 綁定 ---------- */
  $('#dBack').addEventListener('click', close);

  $('#dGo').addEventListener('click', () => {
    const key = $('#detail').dataset.hero;
    H.choose(key);
    const params=new URLSearchParams(location.search);
    if (params.get('back')==='metro') {
      const ret=new URLSearchParams({station:params.get('station')||'',line:params.get('line')||'all'});
      location.href='metro.html?'+ret;
    } else location.href = 'battle.html?hero=' + encodeURIComponent(key);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  /* ---------- 起始 ---------- */
  const start = H.current();
  document.documentElement.style.setProperty('--hero', start.color);
  document.documentElement.style.setProperty('--hero-rgb', start.rgb);
  $('#bg').style.backgroundImage = 'url("assets/img/scene/00-arena.webp")';
  renderRoster();
})();
