/* =========================================================
   逗點 AI 自然科學競技場 — 答題攻擊系統
   COMMA SCIENCE ARENA / battle

   這支檔案要證明的只有一件事：作答本身就是戰鬥行為。
   不是答完 10 題跳出「恭喜完成」，是每一次點擊都要打出去、
   打中要有回饋、連續打中要越打越痛、慢了或錯了會被反打。

   佈局依照示意圖 01-duel：左邊是我、右邊是敵方英雄。
   敵方是另一個英雄而不是一隻 BOSS —— 對手有臉，輸贏才有感覺。

   數值刻意放在最上面一整塊，調手感的時候只動那裡。
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 數值 ---------- */
  const CFG = {
    foeHP: 500,
    meHP: 100,

    baseDmg: 62,            /* 一題的基礎傷害。500 血約 6～8 題打完。
                             * 原本是 1000 血、12～16 題，實測下來太長 ——
                             * 一場拖到十幾分鐘，想「順手打一場」就會變成不想打。
                             * 砍半之後一場大約五分鐘，跟每日特訓同一個量級。 */
    comboStep: 0.16,        /* 每一段連擊加成 */
    comboCap: 2.6,          /* 連擊倍率上限 */
    fastSec: 5,             /* 幾秒內算快 */
    fastBonus: 1.3,
    midSec: 10,
    midBonus: 1.12,
    critRate: 0.15,
    critMul: 2,

    qSec: 60,               /* 每題時限。原本 25 秒是照「背過就會」的題抓的，
                             * 但素養題與實驗題要先讀完一段情境或一組數據，
                             * 25 秒光讀題就用掉一半，變成在考打字速度。
                             * 快答加成看的是作答秒數本身（fastSec），
                             * 不是剩餘比例，所以放寬時限不會讓加成變好拿。 */
    foeDmg: 16,             /* 答錯被反打扣的血 */
    foeRamp: 3,             /* 每錯一次，之後每次多扣這麼多 —— 不能讓人無限試錯 */
    timeoutDmg: 22,         /* 超時比答錯更痛，逼人要快 */
  };

  /* ---------- DOM ---------- */
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage');
  const floats = $('#floats');
  const comboEl = $('#combo');
  const meFig = $('#meFig');
  const foeFig = $('#foeFig');

  /* ---------- 出戰英雄 ----------
   * 網址帶 ?hero= 優先（從選擇頁直接打過來），沒有就讀上次選的。
   * 被動技能在 hit() 與 miss() 裡生效，不是只有換個顏色。 */
  const H = window.SciHeroes;
  const Q = new URLSearchParams(location.search);
  const boss = window.SciBoss;
  // 選站連結必須指向實際可出題的同一站，避免抽錯題仍能拿票。
  const topicParam=Q.get('topic'), nodeParam=Q.get('node');
  const station=window.SciStations?.get(topicParam || nodeParam);
  const entry=topicParam || window.SciStations?.get(nodeParam) ||
    (Q.get('back')==='metro' && nodeParam && nodeParam!=='boss-final');
  const mixedBattle=Q.has('beast') && (!!nodeParam || !!boss);
  if (mixedBattle || entry && (!station || !topicParam || (nodeParam && nodeParam!==topicParam)
    || (Q.get('lane') && Q.get('lane')!==station.lane) || Q.has('beast') || !!boss
    || !window.SciArena?.INDEX?.[station.id] || (station.fresh && !window.SciBank?._byTopic?.[station.id]?.length))) {
    const warning=document.createElement('main');
    warning.style.cssText='padding:12vh 6vw;text-align:center;background:#101e32;color:#fff1d0;min-height:100vh';
    warning.innerHTML='<h1>這一站尚未準備好</h1><p>請回路網重新選站。本場尚未開始，不會記錄成績。</p><a class="btn btn-go" href="metro.html">回到路網</a>';
    stage.replaceWith(warning);
    return;
  }
  if (!boss && (Q.get('node')==='boss-final'||Q.get('lane')==='boss')) {
    stage.hidden = true;
    const notice = document.createElement('main');
    notice.style.cssText = 'padding:12vh 6vw;text-align:center;background:#101e32;color:#fff1d0;min-height:100vh';
    notice.innerHTML = '<h1>魔王戰尚未載入完成</h1><p>本場尚未開始，進度不受影響。</p><button class="btn btn-go">重新載入</button> <a class="btn btn-ghost">返回</a>';
    notice.querySelector('button').onclick = () => location.reload();
    notice.querySelector('a').href = Q.get('lane')==='boss' ? 'map.html' : 'metro.html';
    stage.replaceWith(notice);
    return;
  }
  const trial = !!boss?.trial;
  if (boss) {
    // 六個單元輪流出題，三階都至少需答對一題。
    CFG.foeHP = 1800;
    if (trial) $('#result').dataset.practice = 'true';
  }

  const HERO = (() => {
    const key = new URLSearchParams(location.search).get('hero');
    if (key && H.map[key]) { if(!trial) H.choose(key); return H.map[key]; }
    return H.current();
  })();

  const awake = window.SciAwakeBattle.create(HERO.key,trial,Q);

  /* 對手隨機挑一個不是自己的英雄。同一場不換人，
   * 中途換對手會讓前面打掉的血變得沒有意義。 */
  const FOE = (() => {
    if (boss) return boss.foe;
    const pool = H.list.filter((h) => h.key !== HERO.key);
    return pool[Math.floor(Math.random() * pool.length)];
  })();

  document.documentElement.setAttribute('data-hero', HERO.key);
  document.documentElement.style.setProperty('--hero', HERO.color);
  document.documentElement.style.setProperty('--hero-rgb', HERO.rgb);
  document.documentElement.style.setProperty('--foe', FOE.color);
  document.documentElement.style.setProperty('--foe-rgb', FOE.rgb);
  /* 要用絕對網址。var() 是在 arena.css 裡被代入的，
   * 相對路徑會以那支 CSS 的位置（assets/css/）當基準，路徑會爛掉。 */
  document.documentElement.style.setProperty(
    '--scene', `url("${new URL(HERO.scene, location.href).href}")`);

  /* 頭像用立繪（有臉），場上用戰鬥姿勢圖（去背、有動作）。
   * 兩種圖不能互換：立繪是半身構圖，放到場上只會看到一張臉。 */
  const meImg = $('#meImg');
  const foeImg = $('#foeImg');

  $('#meFace').src = 'assets/img/metro/avatar-'+HERO.key+'.webp';
  meImg.alt = HERO.name;

  $('#foeFace').src = boss ? FOE.img : 'assets/img/metro/avatar-'+FOE.key+'.webp';
  foeImg.src = FOE.action;
  foeImg.alt = FOE.name;

  /* 從推塔地圖打過來時，路線由那座塔決定，不是由英雄決定。
   * 英雄的本命路只是沒指定時的預設 —— 否則熔岩泰坦就永遠只能打地科，
   * 但他想去攻生物塔的時候應該要攻得成。 */
  const LANES = { bio: '🌿 上路 生物', phy: '⚡ 中路 理化', earth: '🌋 下路 地科' };
  const LANE = station?.lane || (LANES[Q.get('lane')] ? Q.get('lane') : HERO.laneKey);

  /* topic 指定單一單元（科學路網的一站），沒給就整條路隨機（推塔）。
   * SciArena.question() 本來就兩種都吃，所以這裡只要把參數傳下去。 */
  const TOPIC = (() => {
    if (boss) return null;
    const t = Q.get('topic');
    return t && window.SciArena.INDEX[t] ? t : null;
  })();

  /* 進度節點。推塔記塔、路網記站，存的是同一張表 ——
   * 兩邊的 id 不會撞（bio-1 對 bio-cell），沒必要為此開第二個 key。 */
  const NODE = boss ? 'boss-final' : (station?.id || Q.get('node'));
  const STUDY = window.SciStudy;
  const BACK = Q.get('back') === 'metro' ? 'metro.html'
    : Q.get('back') === 'beast' ? 'beast.html' : 'map.html';

  /* 討伐錯題魔獸。對手不是英雄而是一隻魔獸，題目只從牠地盤裡出 ——
   * 這一場要打的是自己錯過的東西，不是隨機的新題。 */
  for (const link of [document.getElementById('leave'),document.getElementById('briefLeave')]) {
    link.href=STUDY.returnTo;
    link.textContent=link.getAttribute('href')==='map.html'?'回推塔':link.getAttribute('href')==='beast.html'?'回魔獸巢':'回路網';
  }
  const B = window.SciBeast;
  /* 所有戰鬥入口統一走這一道判定。
   * 魔獸巢的按鈕本來就看 awake()，但網址列與結算畫面的「再打一場」
   * 完全沒檢查 —— 同一隻魔獸兩條路徑兩套規則，而且繞過去的那條
   * 剛好是比較好按的。沒資格打就退回魔獸巢，不要默默讓他打。 */
  const BEAST = (() => {
    if (boss) return null;
    const k = Q.get('beast');
    if (!k || !B || !B.MAP[k]) return null;
    if (!B.awake(k)) { location.replace('beast.html'); return null; }
    return k;
  })();
  const BPOOL = BEAST ? B.pool(BEAST) : null;
  const BSTAGE = BEAST ? B.state(BEAST).stage : null;

  /* 這一階的迷思判定題。開打第一題固定出它 ——
   * 剛剛簡報講的那件事，馬上就考，中間不要隔著別的題。
   * 它不決定勝負，只決定「你有沒有真的把那張卡看進去」。 */
  const CHAL = BEAST ? B.challenge(BEAST) : null;
  let chalUsed = false;

  /* 討伐場換成牠的巢穴。打藤魔卻站在風暴台上，
   * 「每一隻有自己的地盤」這句話就不成立。 */
  if (BEAST && B.MAP[BEAST].scene) {
    document.documentElement.style.setProperty(
      '--scene', `url("${new URL(B.MAP[BEAST].scene, location.href).href}")`);
  }

  /* 純路線場（沒指定單元、也不是討伐）本來是整條線亂抽。
   * 整條線十四站，開打前根本預告不了考什麼 —— 簡報就只能列站名。
   * 所以這裡先抽定本場的五個單元：簡報有東西可講，這一場也才有主題。 */
  const LPOOL = (() => {
    if (boss) return boss.quiz.ids;
    if (BEAST || TOPIC) return null;
    const take = (bag, n) => {
      const out = [];
      while (out.length < n && bag.length) {
        out.push(bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
      }
      return out;
    };
    const all = (window.SciArena.byLane(LANE) || []).map((t) => t.id);
    if (all.length <= 5) return all.length ? all : null;
    return take(all.slice(), 5);
  })();

  $('#laneName').textContent = BEAST
    ? `👹 討伐 ${B.nameOf(BEAST)}`
    : TOPIC
      ? `${LANES[LANE].split(' ')[0]} ${window.SciArena.INDEX[TOPIC].name}`
      : (LANES[LANE] || `${HERO.lane} ｜ ${HERO.field}`);
  $('#skillChip').textContent = `${HERO.skill.name} ${HERO.skill.en}`;
  const bossHunt = !!boss && HERO.key === 'life';
  function showHunt() {
    if (!bossHunt) return;
    const chip = $('#skillChip');
    chip.textContent = '追獵 +' + (8 * S.hunt) + '%';
    chip.dataset.active = String(S.hunt > 0);
    chip.title = '每連答對 3 題，傷害加 8%。答錯或超時歸零。';
  }

  /* ---------- 裝備 ----------
   * 稀有度同時掛在立繪（決定光效）與血條旁的徽章（讓人看得到自己是哪一階）。
   * 對手給一樣的階級 —— 自己是 UR 卻對上一個光禿禿的人，打起來沒有壓力。 */
  const G = window.SciGear;
  const MY = G.gearOf(HERO.key);
  document.documentElement.setAttribute('data-tier', MY.tier.key);
  meFig.setAttribute('data-tier', MY.tier.key);
  foeFig.setAttribute('data-tier', MY.tier.key);

  /* 立繪本身就要看得出階級 —— 強化完回到戰場，身上是真的多了那把武器。
   * 光效會跟著 data-tier 變，但那是加在人外面的；換圖才是換人。
   * R 階還沒有專武，evoImg 回 null，退回原本的戰鬥姿勢。 */
  const honor = window.SciHonorBattle.bind(HERO.key,Q,trial,boss);
  const outfit = () => honor.art || G.evoImg(HERO.key) || HERO.action;
  meImg.src = outfit();

  [['#meName', HERO.name], ['#foeName', FOE.name]].forEach(([sel, nm]) => {
    const el = $(sel);
    el.textContent = nm;
    const tag = document.createElement('span');
    tag.className = 'rtag ' + MY.tier.key;
    tag.textContent = MY.tier.key;
    tag.title = '裝備階級 ' + MY.tier.key;
    el.appendChild(tag);
  });

  /* 討伐場：把對面那個英雄換成魔獸。
   * 這要在名牌與階級徽章都掛完之後才做 —— 前面那段是照英雄寫的，
   * 先換掉會被後面的程式再蓋回去。 */
  if (BEAST) {
    const b = B.MAP[BEAST];
    const src = B.img(BEAST, BSTAGE);
    $('#foeFace').src = src;
    foeImg.src = src;
    foeImg.alt = B.nameOf(BEAST, BSTAGE);
    $('#foeName').textContent = B.nameOf(BEAST, BSTAGE);
    document.documentElement.style.setProperty('--foe', b.hex);
    foeFig.removeAttribute('data-tier');

    /* 魔獸是被自己餵大的，所以牠的血就是錯題數。
     * 錯越多打越久 —— 這一條是整個機制的重點，不能用固定值帶過。 */
    CFG.foeHP = 700 + Math.min(12, B.state(BEAST).miss) * 60;
  }

  /* 站姿與倒地圖。討伐場沒有「倒地版」的魔獸圖，
   * 所以倒下時沿用同一張，靠 .die 的濾鏡與旋轉去演。 */
  if (boss) boss.mount();
  const FOE_IDLE = BEAST ? B.img(BEAST, BSTAGE) : FOE.action;
  const FOE_DOWN = BEAST ? FOE_IDLE : FOE.down;

  /* 收服的夥伴站在身後。每一隻多給一點血 ——
   * 「被動會真的改變數值」這句話，在這裡要兌現。 */
  const PETS = B ? B.pets() : [];
  if (PETS.length) {
    CFG.meHP += B.bonusHP();
    $('#pets').innerHTML = PETS.map((b) =>
      `<img src="${B.img(b.id, 'pet')}" alt="${b.pet}" title="${b.pet}：生命上限 +${B.HP_PER_PET}">`
    ).join('');
  }

  /* 風暴女神的時限加成要在出題前就吃進去，所以直接改設定值。
   * 時限從 25 秒放寬到 60 秒之後，原本的 +8 秒只剩 +13%，
   * 這個英雄「時間寬裕」的賣點就沒了，所以一起加大到 +20 秒。 */
  if (HERO.key === 'storm') CFG.qSec += 20;

  /* ---------- 狀態 ---------- */
  let S = null;

  function reset() {
    S = {
      deck: window.SciDeck.fight(trial),
      stars: window.StarBridge?.begin(TOPIC, trial),
      foeHP: CFG.foeHP,
      meHP: CFG.meHP,
      combo: 0,
      maxCombo: 0,
      lowHP: false,
      ok: 0,
      total: 0,
      crits: 0,
      wrongs: 0,
      hunt: 0,            /* 追獵層數，魔王戰每連對三題增加一層。 */
      lastTopic: null,
      review: [],
      mis: [],            /* 這一場踩到的迷思 */
      seen: {},           /* 這一場考到的單元：{ id: { n, wrong } } */
      woke: null,         /* 這一場餵醒了哪一隻錯題魔獸 */
      t0: 0,              /* 本題開始時間 */
      raf: null,
      locked: false,
      over: false,
      q: null,
      startedAt: Date.now(),
    };
    showHunt();
  }

  /* ---------- 畫面小工具 ---------- */

  function shake(kind) {
    const cls = 'sh-' + kind;
    stage.classList.remove('sh-hit', 'sh-crit', 'sh-kill');
    /* 連續兩次同樣的 class 不會重播動畫，要先強制 reflow。 */
    void stage.offsetWidth;
    stage.classList.add(cls);
    setTimeout(() => stage.classList.remove(cls), 300);
  }

  /* 受擊換圖。
   * 只抖動不換姿勢的話，挨打看起來像是畫面在晃，不像人被打到。
   * timer 存在元素上：連續命中時要讓後一次的計時覆蓋前一次，
   * 不然第一次的「換回去」會把第二次的受擊圖提前擦掉。 */
  function pose(img, src, ms) {
    if (!src) return;
    if (img._back == null) img._back = img.src;
    clearTimeout(img._t);
    img.src = src;
    img._t = setTimeout(() => { img.src = img._back; img._back = null; }, ms);
  }

  /* 同樣要強制 reflow，不然連續命中只會播第一次。 */
  function replay(el, cls, ms) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  }

  /* 傷害數字。x 是相對於 #floats 的百分比，y 是像素。
   * 刻意加一點隨機偏移 —— 每次都從同一個點冒出來會看起來很機械。 */
  function float(text, kind, x, y) {
    const el = document.createElement('div');
    el.className = 'fx ' + kind;
    el.textContent = text;
    el.style.left = (x + (Math.random() * 10 - 5)) + '%';
    el.style.top = (y + (Math.random() * 16 - 8)) + 'px';
    floats.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  function setBar(sel, cur, max) {
    const pct = Math.max(0, (cur / max) * 100);
    const root = $(sel);
    root.querySelector('.fill').style.width = pct + '%';
    root.querySelector('.ghost').style.width = pct + '%';
    root.querySelector('.num').textContent = Math.max(0, Math.round(cur)) + ' / ' + max;
  }

  function showCombo() {
    if (S.combo < 2) { comboEl.classList.remove('on'); return; }
    comboEl.querySelector('.n').textContent = S.combo;
    comboEl.classList.add('on');
    replay(comboEl, 'pop', 260);
  }

  /* ---------- 計時 ----------
   * 用 requestAnimationFrame 畫那條線，不用 CSS transition ——
   * 因為答題中途要能中斷，transition 中斷會從當下位置重新補間，
   * 線會往回跳一下，看起來像出 bug。 */
  function startTimer() {
    const bar = $('#timerBar');
    const line = bar.querySelector('i');
    const secEl = $('#timerSec');
    const total = CFG.qSec + S.extraSec;
    bar.classList.remove('warn');
    S.t0 = performance.now();

    const tick = () => {
      const el = (performance.now() - S.t0) / 1000;
      const left = Math.max(0, 1 - el / (CFG.qSec + S.extraSec));
      line.style.width = (left * 100) + '%';
      /* 最後五秒給到小數一位，讓人知道真的來不及了。 */
      const restSec = Math.max(0, total - el);
      if (secEl) secEl.textContent = (restSec <= 5 ? restSec.toFixed(1) : Math.ceil(restSec)) + 's';
      /* 警戒線看剩幾秒，不看剩幾成 ——
       * 時限放寬到 60 秒之後，三成等於還有 18 秒就開始閃紅，
       * 一題有四分之一的時間在警告，看久了就不當它是警告了。 */
      if (restSec <= 8) bar.classList.add('warn');
      if (left <= 0) { timeout(); return; }
      S.raf = requestAnimationFrame(tick);
    };
    S.raf = requestAnimationFrame(tick);
  }

  function stopTimer() {
    if (S.raf) cancelAnimationFrame(S.raf);
    S.raf = null;
  }

  /* ---------- 出題 ---------- */
  function noNew(ids){
    const dlg=document.createElement('dialog');
    dlg.className='empty-questions';
    dlg.setAttribute('aria-labelledby','emptyTitle');
    dlg.innerHTML='<small>科學路網　／　出題紀錄</small><h2 id="emptyTitle">這個範圍的新題已用完</h2>'+
      '<p>已跳過其他關卡練過的題目和相同問句。換站可找新題，選擇複習也不會重出本場的題目。</p>'+
      '<div><a href="metro.html">換站找新題</a><button type="button">複習已做題</button></div>';
    const revisit=S.deck.canReview(ids);
    if(window.SciDeck.temporary()&&!trial){
      dlg.querySelector('h2').textContent='出題紀錄無法讀寫';
      dlg.querySelector('p').textContent='為避免重複出題，戰鬥已暫停。請確認瀏覽器允許儲存資料、裝置空間足夠，再重新整理。這場不判輸贏。';
      dlg.querySelector('a').textContent='回路網';
      dlg.querySelector('button').textContent='重新整理';
      dlg.querySelector('button').onclick=()=>location.reload();
    }else if(!revisit){
      dlg.querySelector('p').textContent='本場可用的不同題目都已出完。這場不判輸贏，也不會發獎。';
      dlg.querySelector('button').remove();
    }else dlg.querySelector('button').onclick=()=>{
      dlg.close();dlg.remove();S.deck.allowReview();nextQuestion(ids);
    };
    dlg.addEventListener('cancel',e=>{e.preventDefault();location.assign(STUDY.returnTo)});
    document.body.append(dlg);dlg.showModal();
  }
  async function nextQuestion(retry) {
    if(S.over||S.drawing)return;
    const game=S;
    game.drawing=true;game.locked=true;
    let ids=Array.isArray(retry)?retry:null,challenge=null;
    if(!ids){
      if(boss){
        const first=boss.quiz.next(),lane=window.SciArena.INDEX[first].lane;
        ids=[first,...boss.quiz.ids.filter(id=>id!==first&&window.SciArena.INDEX[id].lane===lane)];
      }else{
        const pool=BPOOL||LPOOL;
        ids=pool?.length?[pool[Math.floor(Math.random()*pool.length)],...pool]:
          TOPIC?[TOPIC]:window.SciArena.byLane(LANE).map(t=>t.id);
        if(CHAL&&!chalUsed){
          chalUsed=true;
          const b=B.MAP[BEAST];
          challenge={topic:b.core,topicName:'迷思判定 ・ '+b.lesson,ctx:b.clue,q:CHAL.q,
            opts:CHAL.o.slice(),ans:CHAL.a,why:CHAL.why,mis:[],kind:'myth',explain:true};
        }
      }
    }
    try{game.q=await window.SciDeck.lock(()=>game===S&&!game.over?game.deck.draw(ids,challenge):null)}
    finally{game.drawing=false}
    if(game!==S||game.over)return;
    if(!game.q)return noNew(ids);
    if(boss)boss.question(S.q);
    S.locked = false;
    S.total++;

    /* 記下這一場真的考到哪些單元。戰後覆盤只整理這幾個 ——
     * 把整條線的重點全倒出來，等於沒有整理。 */
    if (S.q.topic) {
      const e = S.seen[S.q.topic] || (S.seen[S.q.topic] = { n: 0, wrong: 0, name: S.q.topicName });
      e.n++;
    }

    $('#roundNo').textContent = '第 '+S.total+' 題';
    $('.qzone').scrollTop=0;
    $('#qTag').textContent = (boss ? boss.subject(S.q) + ' ・ ' : '')  + S.q.topicName + (S.q.form?' ・ '+S.q.form:'') + (S.q.revisited?' ・ 自選複習':'') + (window.SciDeck.temporary()?' ・ 紀錄暫存':'');
    $('#qText').innerHTML = S.q.q;
    $('#why').innerHTML = '';

    /* 情境前言。素養題與實驗題才有，一般題目要把這一塊收起來，
     * 不然會留一條空白的灰框在題幹上面。 */
    const ctx = $('#qCtx');
    ctx.innerHTML = window.SciFigure.chart(S.q) || S.q.ctx || '';
    ctx.classList.toggle('data66',!!S.q.qid);
    ctx.hidden = !S.q.ctx;
    $('.qzone').setAttribute('data-kind', S.q.kind || 'base');

    const opts = $('#opts');
    opts.innerHTML = '';
    opts.classList.toggle('long', S.q.opts.some((t) => t.length > 16));
    S.q.opts.forEach((text, i) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.type = 'button';
      b.innerHTML = `<span class="k">${'ABCD'[i]}</span><span class="v"></span>`;
      b.querySelector('.v').textContent = text;
      b.addEventListener('click', () => answer(i));
      opts.appendChild(b);
    });

    S.extraSec = awake.prepare(S.q, opts);
    startTimer();
  }

  function lockOptions(chosen, correct) {
    S.locked = true;
    // 按鈕、鍵盤和超時共用一次鎖答。後續必殺技及結算不再重算。
    S.stars?.answer(S.q, chosen);
    [...$('#opts').children].forEach((b, i) => {
      b.disabled = true;
      if (i === correct) b.classList.add('ok');
      else if (i === chosen) b.classList.add('ng');
      else b.classList.add('dim');
    });
  }

  /* ---------- 作答 ---------- */
  async function answer(i) {
    if (S.locked || $('#opts').children[i]?.disabled) return;
    stopTimer();

    const sec = (performance.now() - S.t0) / 1000;
    const correct = i === S.q.ans;
    lockOptions(i, S.q.ans);

    if (correct) hit(sec);
    else miss(i);

    showWhy(correct, i);

    // 同一題只算一次。必殺技演出期間保持鎖答、停表，結束後保留原本的讀題時間。
    if (correct && awake.ready(S.ok)) {
      const startFx = Date.now();
      const bonus = await awake.release();
      S.startedAt += Date.now()-startFx;
      const extra = boss ? boss.damage(S.foeHP, CFG.foeHP, bonus.damage) : bonus.damage;
      const dealt = Math.min(S.foeHP, extra);
      if (dealt) {
        S.foeHP -= dealt;
        setBar('#foeHP', S.foeHP, CFG.foeHP);
        replay(foeFig, 'hit', 240);
        float('必殺 ' + dealt, 'crit', 76, 120);
      }
      const heal = Math.min(CFG.meHP-S.meHP, bonus.heal);
      if (heal>0) {
        S.meHP += heal;
        setBar('#meHP', S.meHP, CFG.meHP);
        float('回復 +' + heal, 'aw-heal', 24, 130);
      }
    }

    /* 答對停短一點、答錯停久一點 —— 答錯的時候才是需要看解說的時候，
     * 兩邊同樣長度的話，答對的人會覺得拖，答錯的人會覺得來不及讀。 */
    /* 迷思判定題答對也要留時間讀正解，不能用答對的 950 毫秒帶過。 */
    setTimeout(afterAnswer, (correct && !S.q.explain) ? 950 : 2400);
  }

  function hit(sec) {
    S.ok++;
    S.combo++;
    S.maxCombo = Math.max(S.maxCombo, S.combo);

    let mul = Math.min(CFG.comboCap, 1 + (S.combo - 1) * CFG.comboStep);
    if (sec <= CFG.fastSec) mul *= CFG.fastBonus;
    else if (sec <= CFG.midSec) mul *= CFG.midBonus;

    /* 雷霆戰神 · 導電 —— 連擊 5 以上額外 15%。 */
    if (HERO.key === 'thunder' && S.combo >= 5) mul *= 1.15;

    /* 魔王戰交替出三科，當下第 3、6、9… 題即享加成。一般戰保留同主題追獵。 */
    if (HERO.key === 'life') {
      S.hunt = bossHunt ? Math.floor(S.combo / 3)
        : (S.lastTopic === S.q.topic ? S.hunt + 1 : 0);
      showHunt();
      mul *= 1 + S.hunt * 0.08;
    }
    S.lastTopic = S.q.topic;

    /* 裝備稀有度。外觀變炫的同時數值也要真的變強，
     * 不然升級就只是換皮，第二次就不會再想去升。 */
    mul *= 1 + MY.tier.atk;

    /* 元素魔導師 · 催化 —— 暴擊率 +12%（受傷加成在 defMul 裡）。 */
    const rate = CFG.critRate + MY.tier.crit + (HERO.key === 'element' ? 0.12 : 0);
    const crit = Math.random() < rate;
    if (crit) { mul *= CFG.critMul; S.crits++; }

    const raw = Math.round(CFG.baseDmg * mul);
    const dmg = boss ? boss.damage(S.foeHP, CFG.foeHP, raw) : raw;
    S.foeHP = Math.max(0, S.foeHP - dmg);

    /* 先出手、再命中。順序反過來的話會變成「被打了才揮拳」。 */
    replay(meFig, 'act', 280);
    setTimeout(() => {
      replay(foeFig, 'hit', 240);
      /* 魔獸沒有受擊圖，換圖會變成換成另一隻。pose() 吃到 null 會直接跳過。 */
      pose(foeImg, (BEAST || boss) ? null : FOE.hurt, 420);
    }, 90);

    shake(crit ? 'crit' : 'hit');
    float(crit ? dmg + '!' : String(dmg), crit ? 'crit' : 'dmg', 76, 120);
    setBar('#foeHP', S.foeHP, CFG.foeHP);
    showCombo();

    if (window.SciSfx) window.SciSfx.hit(S.combo, crit);
  }

  function miss(chosen) {
    window.SciNotebook.record(S.review,S.q,chosen);
    S.combo = 0;
    S.hunt = 0;
    showHunt();
    S.wrongs++;
    comboEl.classList.remove('on');

    const m = S.q.mis[chosen];
    if (m && !S.mis.includes(m)) S.mis.push(m);
    if (S.q.topic && S.seen[S.q.topic]) S.seen[S.q.topic].wrong++;

    /* 答錯的題餵給那一科的魔獸。
     * 討伐場裡不餵 —— 在討伐現場答錯還讓牠更肥，那場仗就打不完了。 */
    if (B && !BEAST && !trial && S.q.topic) {
      const r = B.feed(S.q.topic);
      if (r && r.justWoke) S.woke = r.id;
    }

    const dmg = Math.round((CFG.foeDmg + (S.wrongs - 1) * CFG.foeRamp) * defMul());
    takeDamage(dmg, '-' + dmg);
  }

  /* 被反打。答錯與超時共用，差別只在扣多少與飄什麼字。 */
  function takeDamage(dmg, text) {
    if (awake.block()) {
      float('護盾抵擋', 'aw-heal', 24, 130);
      return;
    }
    S.meHP = Math.max(0, S.meHP - dmg);
    replay(meFig, 'hit', 240);
    if (S.meHP <= CFG.meHP * .25) S.lowHP = true;
    if (!honor.art) pose(meImg, HERO.hurt, 420);
    setBar('#meHP', S.meHP, CFG.meHP);
    shake('hit');
    float(text, 'miss', 24, 150);
    if (window.SciSfx) window.SciSfx.miss();
  }

  /* 受傷倍率。熔岩泰坦減 40%，元素魔導師加 25%，其他人 1 倍。
   * 答錯與超時共用這一個，不然坦克會變成「只有答錯才耐打」。 */
  function defMul() {
    if (HERO.key === 'titan') return 0.6;
    if (HERO.key === 'element') return 1.25;
    return 1;
  }

  function timeout() {
    if (S.locked) return;
    window.SciNotebook.record(S.review,S.q,-1);
    stopTimer();
    S.combo = 0;
    S.hunt = 0;
    showHunt();
    comboEl.classList.remove('on');
    lockOptions(-1, S.q.ans);
    if (S.q.topic && S.seen[S.q.topic]) S.seen[S.q.topic].wrong++;

    const dmg = Math.round(CFG.timeoutDmg * defMul());
    takeDamage(dmg, '超時 -' + dmg);

    showWhy(false, -1);
    setTimeout(afterAnswer, 2400);
  }

  function showWhy(correct, chosen) {
    const m = chosen >= 0 ? S.q.mis[chosen] : null;
    $('#why').innerHTML =
      (m ? `<span class="mis">你踩到的是：${m}</span>` : '') +
      (correct && !S.q.explain ? '' : S.q.why);
  }

  function afterAnswer() {
    if (S.foeHP <= 0) return win();
    if (S.meHP <= 0) return lose();
    if (boss && boss.transition(S.foeHP, CFG.foeHP, nextQuestion)) return;
    nextQuestion();
  }

  /* ---------- 結束 ---------- */

  /* 倒下是終局，不能用 pose() —— 那個會在幾百毫秒後換回去。
   * 清掉 _back 和計時器，免得正在播的受擊動畫把倒地圖蓋掉。 */
  function fall(img, src) {
    clearTimeout(img._t);
    img._back = null;
    if (src) img.src = src;
  }

  function win() {
    S.over = true;
    fall(foeImg, boss ? null : FOE_DOWN);
    foeFig.classList.add('die');
    shake('kill');
    if (window.SciSfx) window.SciSfx.kill();
    /* 擊倒之後才換勝利姿勢，不是同一幀。
     * 同時換的話畫面上會變成「對手倒下時我已經在慶祝了」——
     * 要讓人先看到敵人倒，再看到自己擺姿勢，這兩件事的先後順序就是爽感。 */
    setTimeout(() => { fall(meImg, honor.art || HERO.win); meFig.classList.add('cheer'); }, 260);
    setTimeout(() => finish(true), 1100);
  }

  /* 輸掉本來只給 700ms，倒地動畫自己就要 620ms —— 等於人還沒躺平，
   * 結算卡就蓋上來了，看起來像當機而不是戰敗。
   * 贏的時候有「敵人倒下 → 自己擺姿勢」兩拍，輸的時候也該有：
   * 被打倒 → 對手站起來得意 → 畫面褪色沉下去。
   * 輸掉需要時間消化，太快切走他只會覺得被系統打斷。 */
  function lose() {
    S.over = true;
    shake('kill');
    fall(meImg, honor.art || HERO.down);
    meFig.classList.add('die');
    if (window.SciSfx) window.SciSfx.lose();
    /* 畫面開始失溫。要等 shake 播完再加 —— 兩個都是 #stage 上的
     * animation，早一步就會把抖動吃掉（shake 在 300ms 時自己收手）。 */
    setTimeout(() => stage.classList.add('wiped'), 300);
    /* 對手補上勝利姿勢 —— 要讓人知道自己是被誰打倒的。
     * 討伐場沒有魔獸的勝利圖，就讓牠原地亮起來。 */
    setTimeout(() => {
      if (!BEAST && !boss && FOE.win) fall(foeImg, FOE.win);
      foeFig.classList.add('gloat');
    }, 340);
    setTimeout(() => finish(false), 2000);
  }

  /* 評級。
   * 正確率是主項，連擊是加分 —— 只看正確率的話，
   * 慢慢磨也能拿 S，那就沒有「打電動」的壓迫感了。 */
  function grade(won) {
    if (!won) return { g: 'c', v: '這一場輸在哪，下面寫給你看' };
    const acc = S.ok / Math.max(1, S.total);
    /* SSS 要「全對」才拿得到，不是算出來剛好很高。
     * 門檻如果是 97%，學生永遠不知道自己差在哪一題；
     * 「一題都不能錯」反而是最清楚的目標。
     *
     * 這裡刻意不加連擊門檻 —— 滿血對打大約七題就結束，
     * 要求連擊 10 的話 SSS 會變成永遠拿不到的獎，那不如不要放。 */
    if (acc === 1) return { g: 'sss', v: '零失誤，全場壓制' };
    if (acc >= 0.9) return { g: 's', v: '完美勝利' };
    if (acc >= 0.8) return { g: 'a', v: '穩定輸出' };
    if (acc >= 0.65) return { g: 'b', v: '拿下了，但還有空間' };
    return { g: 'c', v: '險勝' };
  }

  // 三筆紀錄分開確認。重試只處理失敗項目，沿用同一票號，不重跑戰鬥結算。
  const progress = '關卡進度', pass = boss ? '魔王首通金票' : '首通紀念票';
  function saveRound(won) {
    const pending = new Map(), at = Date.now();
    let freshGold = false;
    const T = window.SciTicket;
    if (NODE) pending.set(progress, () => G.setTower(NODE, won));
    if (won && (station || boss)) {
      pending.set(pass, () => {
        const fresh = T?.award(NODE, at);
        freshGold = !!boss && !!fresh;
        return fresh || T?.get(NODE);
      });
    }
    const receipt = window.SciRail?.issueRound?.(won);
    pending.set('戰績票', () => receipt?.());
    function flush() {
      for (const [name, save] of pending) if (save()) pending.delete(name);
    }
    flush();
    return {pending, flush, get freshGold() { return freshGold; }};
  }
  function warnLeaving(event) {
    event.preventDefault();
    event.returnValue = true;
  }
  function showPending(saves, stats, showGold) {
    const {pending, flush} = saves;
    const panel = document.createElement('div'), note = document.createElement('p');
    const retry = document.createElement('button');
    const label = $('#scoreLabel'), normal = label.textContent;
    const failed = [...pending.keys()].join('、');
    panel.id = 'saveRound';
    note.setAttribute('role', 'status');
    retry.type = 'button';
    retry.textContent = '重試儲存';
    panel.append(note, retry);
    label.after(panel);
    window.addEventListener('beforeunload', warnLeaving);
    function draw() {
      panel.dataset.pending = String(pending.size > 0);
      label.textContent = pending.has(progress) ? normal + ' · 進度待存' : normal;
      if (pending.size) {
        note.textContent = '尚未儲存「' + [...pending.keys()].join('、') +
          '」。請先檢查瀏覽器儲存空間與權限，離開或再打一場前請重試。';
        $('#nextStop').hidden = true;
      } else {
        window.removeEventListener('beforeunload', warnLeaving);
        note.textContent = '已補存「' + failed + '」。';
        retry.remove();
        // 用最新路網重算下一站，只更新導覽，沒有發獎副作用。
        if (!boss) STUDY.finish(stats);
      }
    }
    retry.onclick = () => {
      const missingGold = boss && pending.has(pass);
      flush();
      if (missingGold && !pending.has(pass)) showGold?.(saves.freshGold);
      draw();
    };
    draw();
    requestAnimationFrame(() => retry.focus({preventScroll:true}));
  }

  /* 魔獸的結算。兩件事：討伐場推進階段，一般場告訴他剛剛餵大了誰。
   * 餵大的那一隻一定要在結算畫面上講出來 ——
   * 錯題如果沒有在當下被指認，下一場就又忘了。 */
  function settleBeast(won) {
    const box = $('#beastBox');
    if (!B) { box.hidden = true; return; }

    if (BEAST) {
      const after = B.settle(BEAST, won);
      const nm = B.nameOf(BEAST, after.stage);
      box.hidden = false;
      box.className = 'beastbox ' + (won ? 'up' : 'down');
      box.querySelector('img').src = B.img(BEAST, after.stage);
      box.querySelector('.k').textContent = won
        ? (after.stage === 'pet' ? '收服成功 ／ TAMED' : '討伐成功 ／ PURGED')
        : '討伐失敗 ／ FAILED';
      box.querySelector('.n').textContent = nm;
      box.querySelector('.d').textContent = won
        ? B.STAGE_TEXT[after.stage].v
        : `牠又吃掉了你兩題。現在身上還有 ${after.miss} 題。`;
      const go = box.querySelector('a');
      go.href = 'beast.html';
      go.textContent = '回魔獸巢';
      /* 收服之後沒有「再打一場」—— 牠已經是夥伴了。
       * 留著按下去也只會被入口判定擋回魔獸巢，那不如不要出現。 */
      $('#again').hidden = after.stage === 'pet';
      return;
    }

    if (!S.woke) { box.hidden = true; return; }
    const id = S.woke;
    /* 甦醒的不一定是原型 —— 打退過一次的魔獸再被餵飽，
     * 醒來時是「戰敗虛弱」的樣子。名字和圖都要跟著當下的階級走。 */
    const st = B.state(id).stage;
    box.hidden = false;
    box.className = 'beastbox warn';
    box.querySelector('img').src = B.img(id, st);
    box.querySelector('.k').textContent = '錯題魔獸甦醒 ／ AWAKENED';
    box.querySelector('.n').textContent = B.nameOf(id, st);
    box.querySelector('.d').textContent = B.MAP[id].flavor;
    const go = box.querySelector('a');
    go.href = `battle.html?beast=${id}&back=beast`;
    go.textContent = '現在就討伐';
  }

  function finish(won) {
    if (S.settled) return;
    S.settled = true;
    const r = grade(won);
    const acc = Math.round((S.ok / Math.max(1, S.total)) * 100);
    const secs = Math.round((Date.now() - S.startedAt) / 1000);

    /* 評級與勝敗都換成畫好的圖。
     * 重播一次才會有「砸下來」的動畫 —— 直接換 src 的話，
     * 連贏兩場時第二場的 SSS 會無聲無息地出現在那裡。 */
    const gEl = $('#gradeImg');
    gEl.src = `assets/img/result/${r.g}.webp`;
    gEl.alt = r.g.toUpperCase();
    replay(gEl, 'in', 900);

    $('#verdictImg').src = `assets/img/result/${won ? 'victory' : 'defeat'}.webp`;
    $('#verdictImg').alt = won ? 'VICTORY' : 'DEFEAT';
    $('#verdict').textContent = r.v;

    /* MVP 只給全對。
     * 給得太浮濫就變成參加獎 —— 它要值得被截圖。 */
    $('#mvpImg').hidden = !(won && S.ok === S.total && S.total > 0);

    /* 回寫推塔進度，並把「回地圖」那顆按鈕打開。
     * 從地圖打過來的人，下一步是回去看那座塔塌了沒 ——
     * 不給他路回去，推塔就只是一張圖。 */
    if (!trial) settleBeast(won);

    if (NODE && !trial) {
      const back = $('#toMap');
      back.hidden = false;
      back.href = BACK;
      back.textContent = BACK === 'metro.html'
        ? (won ? '回路網看進度' : '回路網')
        : (won ? '回地圖看進度' : '回地圖');
    }

    $('#stAcc').textContent = acc + '%';
    $('#stCombo').textContent = S.maxCombo;
    $('#stCrit').textContent = S.crits;
    $('#stTime').textContent = secs + 's';
    const saves = trial ? null : saveRound(won);

    /* 結晶入帳。差多少就能升下一階要寫出來 ——
     * 「再打一場」的理由必須在結算畫面上就看得到，
     * 要人自己回工坊去查，那一場就不會有下一場。 */
    const got = G.reward(won, r.g);
    /* award() 會套每日上限，回報的是真正入帳的顆數。
     * 畫面一定要寫實際拿到多少 —— 寫理論值而餘額沒動，會被當成程式吃掉結晶。 */
    const paid = trial ? null : G.award(got);
    const have = trial ? G.crystal() : paid.balance;
    $('#loot').hidden = trial;
    const nx = G.nextTier(HERO.key);
    $('#loot').innerHTML =
      `<span class="gem"></span><b>+${trial ? got : paid.gain}</b> 科學結晶` +
      `<span class="bal">（共 ${have}）</span>` +
      (!trial && paid.capped
        ? `<span class="hint">今天的結晶已達上限 ${G.DAY_CAP} 顆，明天再來領</span>`
        : nx
          ? (have >= nx.cost
              ? `<span class="hint ok">可以把 ${MY.name} 強化到 ${nx.key} 了</span>`
              : `<span class="hint">再 ${nx.cost - have} 顆就能強化到 ${nx.key}</span>`)
          : `<span class="hint ok">${MY.name} 已是頂階</span>`);

    /* 入帳失敗的提醒原本只在魔王戰出現，可是結晶沒寫進去的風險每一場都一樣，
     * 一般戰反而更常被當成「我剛剛明明有拿到」。一律檢查。
     * 達到上限不算失敗，所以只在「該給卻一顆都沒進帳」時才報。 */
    if (!trial && !paid.saved) {
      $('#loot').textContent = '結晶未能入帳，請檢查瀏覽器儲存空間。';
    }
    debrief();

    const box = $('#misBox');
    if (S.mis.length) {
      box.style.display = '';
      box.querySelector('ul').innerHTML = S.mis.map((m) => `<li>${m}</li>`).join('');
    } else {
      box.style.display = 'none';
    }

    const stats = {won,review:S.review,ok:S.ok,total:S.total,beast:BEAST};
    STUDY.finish(stats);
    const showGold = boss?.finish({won,seen:S.seen,freshGold:saves?.freshGold});
    if (saves?.pending.size) showPending(saves, stats, showGold);
    awake.finish(S.ok);
    honor.settle(won,S);
    S.stars?.finish();
    $('#result').classList.add('on');
  }

  $('#tixSave').addEventListener('click', () => {
    if (NODE && window.SciTicket) window.SciTicket.save(NODE);
  });

  /* ---------- 知識卡：開打前的簡報、結束後的覆盤 ----------
   * 同一份資料用兩次。前面是提示，後面是統整 ——
   * 中間那場仗的作用，是讓這兩次之間產生落差。 */
  const NOTE = window.SciNote;
  const IDX = window.SciArena.INDEX;
  const nameOf = (id) => (IDX[id] ? IDX[id].name : id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* 這一關開打前要先講哪幾個單元。
   * 一站一個單元；討伐場講牠吃最多的那幾個；整條線就只列範圍。 */
  function briefTopics() {
    if (TOPIC) return [TOPIC];
    if (BEAST) {
      /* 討伐場：招牌迷思永遠排第一，後面接牠吃最多的那幾個。 */
      const b = B.MAP[BEAST];
      const s = B.state(BEAST);
      const fed = Object.keys(s.topics)
        .filter((id) => id !== b.core && b.topics.indexOf(id) >= 0)
        .sort((a, b2) => s.topics[b2] - s.topics[a]);
      return [b.core].concat(fed).filter(Boolean).slice(0, 3);
    }
    /* 純路線場抽定的那五站。 */
    return LPOOL ? LPOOL.slice() : [];
  }

  function showBrief(done) {
    const box = $('#brief');
    function present() {
      box.hidden = false;
      $('#briefGo').addEventListener('click', () => { box.hidden = true; done(); }, { once: true });
    }
    if (boss) {
      stage.inert = true;
      boss.prepare(bossHunt);
      awake.brief();
      present();
      return;
    }
    if (!NOTE) { done(); return; }

    const ids = briefTopics().filter((id) => NOTE.has(id));

    if (!ids.length) { done(); return; }

    if (BEAST) {
      const b = B.MAP[BEAST];
      $('#briefTitle').textContent = `討伐前複習 ・ ${B.nameOf(BEAST)}`;
      $('#briefSub').textContent = `${b.place} ／ ${b.lesson}。牠就是靠這個誤解長大的，先看懂，再去把牠打回來。`;
    } else if (TOPIC) {
      $('#briefTitle').textContent = `${nameOf(ids[0])} ・ 上車前重點`;
      $('#briefSub').textContent = '先讀三個重點，留意容易混淆的觀念。準備好了再開始計時。';
    } else {
      $('#briefTitle').textContent = `本場範圍 ・ ${ids.length} 個單元`;
      $('#briefSub').textContent = '這一場只考下面這幾站，開打前已經抽好了。每張卡三個重點，最後一行是最多人栽的地方。';
    }

    /* 討伐場先掛一張「牠的迷思」—— 那是這一場真正要打的東西。 */
    const head = BEAST ? (() => {
      const b = B.MAP[BEAST];
      return `<article class="note myth">
        <header><h5>牠的迷思</h5><span class="tally">${esc(b.lesson)}</span></header>
        <ul><li>${esc(b.clue)}</li></ul>
        <p class="trap"><b>正解</b>${esc(b.truth)}</p>
      </article>`;
    })() : '';

    /* 只有一張卡時，標題已經寫了單元名，卡片裡不用再寫一次。 */
    $('#briefNotes').innerHTML = head + ids
      .map((id) => NOTE.card(id, (ids.length > 1 || BEAST) ? { name: nameOf(id) } : {})).join('');

    STUDY.prepare({ids,lane:LANE,beast:BEAST});
    present();
  }

  /* 戰後覆盤。只整理這一場真的考到的單元，答錯的排前面並標起來 ——
   * 「剛剛那題為什麼錯」要在還記得的時候回答，不是回家查。 */
  function debrief() {
    const wrap = $('#debrief');
    if (!NOTE) { wrap.hidden = true; return; }

    const ids = Object.keys(S.seen)
      .filter((id) => NOTE.has(id))
      .sort((a, b) => (S.seen[b].wrong - S.seen[a].wrong) || (S.seen[b].n - S.seen[a].n))
      .slice(0, 5);

    if (!ids.length) { wrap.hidden = true; return; }

    const bad = ids.filter((id) => S.seen[id].wrong).length;
    $('#debriefSub').textContent = bad
      ? `這一場考到 ${ids.length} 個單元，其中 ${bad} 個你有失手。失手的排在最前面。`
      : `這一場考到 ${ids.length} 個單元，你全部守住了。再看一次，讓它留下來。`;
    $('#debriefNotes').innerHTML = ids.map((id) => {
      const e = S.seen[id];
      return NOTE.card(id, {
        name: nameOf(id),
        wrong: e.wrong > 0,
        tally: e.wrong ? `錯 ${e.wrong} / ${e.n} 題` : `${e.n} 題全對`,
      });
    }).join('');
    wrap.hidden = false;
  }

  /* ---------- 開場 ---------- */
  function start() {
    reset();
    awake.reset();
    stage.inert=false;
    $('#result').classList.remove('on');
    $('#result .sr-reward')?.remove();
    $('#saveRound')?.remove();
    window.removeEventListener('beforeunload', warnLeaving);
    stage.classList.remove('wiped');
    foeFig.classList.remove('die', 'gloat');
    meFig.classList.remove('die', 'cheer');
    /* 再打一場要把倒地圖換回站姿，不然新的一場會從屍體開始。 */
    honor.refresh();
    fall(meImg, outfit());
    fall(foeImg, FOE_IDLE);
    setBar('#foeHP', CFG.foeHP, CFG.foeHP);
    setBar('#meHP', CFG.meHP, CFG.meHP);
    comboEl.classList.remove('on');
    if (boss) {
      S.locked = true;
      boss.enter(() => { S.startedAt = Date.now(); nextQuestion(); });
    } else nextQuestion();
  }

  /* 討伐場要重整而不是 start()。
   * 魔獸的階級與血量是在載入時算的，直接重開只會拿到上一階的那隻。 */
  $('#again').addEventListener('click', () => {
    if (BEAST) location.reload();
    else if ($('#saveRound')?.dataset.pending === 'true' &&
             !window.confirm('還有未存的紀錄。確定放棄補存，直接再打一場嗎？')) return;
    else start();
  });

  /* 鍵盤 1～4 選答案。國中生在電腦上玩的時候會想用鍵盤，
   * 而且用鍵盤才按得快，快了才打得出高倍率 —— 這是刻意留的上限。 */
  document.addEventListener('keydown', (e) => {
    if (!S || S.locked || S.over || document.querySelector('dialog[open]')) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 4) {
      const b = $('#opts').children[n - 1];
      if (b) b.click();
    }
  });

  /* 先簡報再開打。「再打一場」不會再看一次 —— 那時候他已經看過了。 */
  showBrief(start);
})();
