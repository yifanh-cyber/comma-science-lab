/* =========================================================
   逗點 AI 自然科學競技場 — 裝備工坊
   COMMA SCIENCE ARENA / forge

   這一頁只做一件事：讓「再打一場」有理由。
   所以結晶餘額、下一階長什麼樣、還差多少，
   三件事必須同時看得到 —— 缺任何一件，升級就不會變成動機。
   ========================================================= */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const H = window.SciHeroes;
  const G = window.SciGear;

  let cur = H.current();

  /* 場景固定用主競技場。工坊換背景會讓人以為自己還在選英雄。 */
  document.documentElement.style.setProperty(
    '--scene', `url("${new URL('assets/img/scene/00-arena.webp', location.href).href}")`);

  /* ---------- 左邊的英雄清單 ---------- */
  function renderList() {
    const box = $('#flist');
    box.innerHTML = '';
    H.list.forEach((h) => {
      const t = G.tierOf(h.key);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'frow' + (h.key === cur.key ? ' on' : '');
      b.setAttribute('data-tier', t.key);
      b.innerHTML =
        `<span class="pic"><img alt=""></span>` +
        `<span><span class="nm"></span><br><span class="tr">${t.key} ／ ${t.name}</span></span>`;
      b.querySelector('img').src = h.img;
      b.querySelector('.nm').textContent = h.name;
      b.addEventListener('click', () => { cur = h; H.choose(h.key); render(); });
      box.appendChild(b);
    });
  }

  /* ---------- R ● SR ● SSR ● UR 進度條 ---------- */
  function renderTrack(idx) {
    const box = $('#fTrack');
    box.innerHTML = '';
    G.TIERS.forEach((t, i) => {
      if (i > 0) {
        const l = document.createElement('div');
        l.className = 'link' + (i <= idx ? ' done' : '');
        box.appendChild(l);
      }
      const n = document.createElement('div');
      n.className = 'node' + (i <= idx ? ' done' : '') + (i === idx ? ' now' : '');
      n.style.setProperty('--n-rgb', t.rgb);
      n.textContent = t.key;
      box.appendChild(n);
    });
  }

  /* ---------- 主畫面 ---------- */
  function render() {
    const g = G.gearOf(cur.key);
    const idx = G.indexOf(cur.key);

    document.documentElement.setAttribute('data-hero', cur.key);
    document.documentElement.style.setProperty('--hero', cur.color);
    document.documentElement.style.setProperty('--hero-rgb', cur.rgb);

    $('#fcard').setAttribute('data-tier', g.tier.key);
    $('#fFig').setAttribute('data-tier', g.tier.key);
    /* 立繪隨階級換成「穿上專武」的版本。R 階還沒有專武，用原本的戰鬥姿勢。 */
    $('#fImg').src = G.evoImg(cur.key) || cur.action || cur.img;
    $('#fImg').alt = cur.name;
    $('#fGear').src = G.gearImg(cur.key);
    $('#fGear').alt = g.name;
    $('#bigR').textContent = g.tier.key;

    $('#fSlot').textContent = `${g.en} ／ ${cur.name}的${g.slot}`;
    $('#fName').innerHTML = '';
    $('#fName').append(g.name);
    const tag = document.createElement('span');
    tag.className = 'rtag ' + g.tier.key;
    tag.textContent = g.tier.key;
    $('#fName').appendChild(tag);

    $('#fFlavor').textContent = g.flavor;

    /* 下一階的增幅也一起顯示 —— 看得到變多少，才會想去賺。 */
    const nx = g.next;
    $('#fAtk').innerHTML = pct(g.tier.atk) +
      (nx ? `<span class="up">→ ${pct(nx.atk)}</span>` : '');
    $('#fCrit').innerHTML = pct(g.tier.crit) +
      (nx ? `<span class="up">→ ${pct(nx.crit)}</span>` : '');

    renderTrack(idx);

    const btn = $('#fUp');
    const cost = $('#fCost');
    if (!nx) {
      btn.disabled = true;
      btn.textContent = '已達頂階';
      cost.innerHTML = `${g.name} 無法再強化。`;
      cost.classList.remove('no');
    } else {
      const have = G.crystal();
      const ok = have >= nx.cost;
      btn.disabled = !ok;
      btn.textContent = `強化到 ${nx.key} ｜ ${g.nextName}`;
      cost.innerHTML = ok
        ? `需要 <b>${nx.cost}</b> 科學結晶`
        : `還差 <b>${nx.cost - have}</b> 科學結晶`;
      cost.classList.toggle('no', !ok);
    }

    $('#fCollection').href='collection.html?back=forge&hero='+encodeURIComponent(cur.key);
    $('#fGo').href = 'battle.html?hero=' + encodeURIComponent(cur.key);
    $('#cry').textContent = G.crystal();
    renderList();
  }

  function pct(v) { return '+' + Math.round(v * 100) + '%'; }

  /* ---------- 升級演出 ----------
   * 白爆 → 光束炸開 → 稀有度字樣砸下來 → 新名字浮出。
   * 演出跑完才更新畫面，不然新舊狀態會在動畫中間打架。 */
  function playUpgrade(tier, name) {
    const up = $('#up');
    up.setAttribute('data-tier', tier.key);
    $('#upBig').textContent = tier.key;
    $('#upName').textContent = name;
    $('#upEn').textContent = tier.en;

    [...up.querySelectorAll('.rays')].forEach((r) => r.remove());
    const n = tier.key === 'UR' ? 16 : 10;
    for (let i = 0; i < n; i++) {
      const r = document.createElement('div');
      r.className = 'rays';
      r.style.setProperty('--a', (i * (360 / n)) + 'deg');
      r.style.animation = `ray-out ${700 + Math.random() * 400}ms ease-out ${Math.random() * 120}ms both`;
      up.appendChild(r);
    }

    up.classList.add('on');
    if (window.SciSfx) window.SciSfx.kill();
    setTimeout(() => { up.classList.remove('on'); render(); }, 1500);
  }

  $('#fUp').addEventListener('click', () => {
    const g = G.gearOf(cur.key);
    const t = G.upgrade(cur.key);
    /* 按鈕是亮的卻升不上去，只剩「存檔寫不進去」這一個原因。
     * 不講的話學生會一直按，還以為是自己結晶算錯了。 */
    if (!t) {
      if (g.next && G.crystal() >= g.next.cost) {
        const cost = $('#fCost');
        cost.textContent = '存檔寫入失敗，結晶沒有扣除。請關閉無痕瀏覽或清出瀏覽器空間後再試。';
        cost.classList.add('no');
      }
      return;
    }
    playUpgrade(t, g.nextName);
  });

  render();
})();
