/* 錯題本只讀寫自己的紀錄。戰鬥中的題目會重新洗牌，保留學生實際看到的順序。 */
;(function () {
  'use strict';
  const KEY = 'commaScienceArena.review.v1';
  const byId = id => document.getElementById(id);
  const letter = i => String.fromCharCode(65 + i);
  const text = value => typeof value === 'string' ? value : '';
  const plain = value => text(value).replace(/<\/?b>/gi, '').replace(/<br\s*\/?>/gi, '\n');
  // 兩個入口顯示的粗體和換行格式不同。只在比對時忽略標記，保留最近一次作答的原文與選項。
  const key = x => JSON.stringify([x.topic, plain(x.ctx), plain(x.q), x.opts[x.ans]]);
  // 保留 v1 陣列供題庫與魔王讀取。暫存的是異動，重試前先合併其他分頁的新紀錄。
  const pending = new Map();
  let stored = [], lastRaw, unreadable = false, notice;
  const protect = e => { e.preventDefault(); e.returnValue = ''; };

  function snapshot(q, chosen) {
    if (!q || !text(q.q) || !Array.isArray(q.opts) || q.opts.length < 2 ||
        !q.opts.every(v => typeof v === 'string' || typeof v === 'number') ||
        !Number.isInteger(q.ans) || q.ans < 0 || q.ans >= q.opts.length || chosen === q.ans) return;
    return {
      topic: text(q.topic), topicName: text(q.topicName), tag: text(q.tag),
      kind: text(q.kind), lane: text(q.lane), ctx: text(q.ctx), q: q.q,
      opts: q.opts.map(v => plain(String(v))), ans: q.ans, why: text(q.why), explain: !!q.explain,
      ...(q.task === '單位核對' ? {task:q.task} : {}),
      ...(q.figure === 'bar' || q.figure === 'table' ? {figure:q.figure} : {}),
      mis: Array.isArray(q.mis) ? q.mis.map(text) : [],
      chosen: Number.isInteger(chosen) && chosen >= 0 && chosen < q.opts.length ? chosen : -1
    };
  }
  function unique(list, strict = false) {
    const result = [], seen = new Set();
    if (Array.isArray(list)) for (const raw of list) {
      const item = snapshot(raw, raw?.chosen);
      if (!item && strict) throw new Error('無法辨識錯題紀錄');
      if (!item || seen.has(key(item))) continue;
      seen.add(key(item));
      result.push(item);
    }
    return result;
  }
  function read() {
    try {
      const raw = localStorage.getItem(KEY) ?? '[]';
      if (raw !== lastRaw) {
        const list = JSON.parse(raw);
        if (!Array.isArray(list)) throw new Error('無法辨識錯題本');
        stored = unique(list, true);
        lastRaw = raw;
      }
      unreadable = false;
    } catch { unreadable = true; } // 讀不到舊紀錄時不可把它當空白覆寫
    if (!pending.size) return stored;
    return [...pending.values()].filter(Boolean).reverse()
      .concat(stored.filter(x => !pending.has(key(x))));
  }
  function flush() {
    const list = read();
    if (pending.size && !unreadable && !window.SciBoss?.trial) {
      try {
        const data = JSON.stringify(list);
        localStorage.setItem(KEY, data);
        if (localStorage.getItem(KEY) === data) {
          stored = list;
          lastRaw = data;
          pending.clear();
          window.removeEventListener('beforeunload', protect);
        }
      } catch { /* 容量不足或瀏覽器拒絕寫入，保留待補存的操作。 */ }
    }
    refresh();
  }
  function change(item, remove = false) {
    if (window.SciBoss?.trial) return;
    const id = key(item);
    pending.delete(id);
    pending.set(id, remove ? null : item);
    flush();
    if (pending.size) window.addEventListener('beforeunload', protect);
  }
  function showNotice() {
    if ((!pending.size && !unreadable) || window.SciBoss?.trial) {
      notice?.remove();
      return;
    }
    // 每日特訓與星圖也會寫錯題，但沒有載入 study.css。
    if (!notice) {
      notice = make('div', 'nb-unsaved');
      notice.setAttribute('role', 'alert');
      notice.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 12px;background:#452319;color:#ffe4be;font:600 14px/1.5 system-ui;flex:none';
      const retry = make('button', '', '重試');
      retry.style.cssText = 'margin-left:auto;padding:8px 12px;min-height:44px;flex:none;background:#ffe4be;color:#37200f;border:0;border-radius:7px;cursor:pointer';
      retry.onclick = () => {
        const reopen = unreadable && byId('reviewDialog')?.open && !pending.size;
        flush();
        if (reopen && !unreadable) open();
      };
      notice.append(make('span', ''), retry);
    }
    notice.firstChild.textContent = pending.size
      ? '錯題本有 ' + pending.size + ' 筆變更尚未儲存。請先保留此頁，確認儲存空間及權限後重試。'
      : '錯題本暫時無法讀取，請檢查儲存權限。';
    const dialog = document.querySelector('dialog[open]');
    const host = dialog || document.querySelector('#result .recap') || document.body;
    if (notice.parentNode !== host) {
      notice.style.position = host === document.body ? 'fixed' : 'static';
      notice.style.inset = 'auto 10px 10px';
      notice.style.zIndex = '9999';
      host.prepend(notice);
      if (dialog) dialog.addEventListener('close', showNotice, {once:true});
    }
  }
  function count() { return read().length; }
  function openPending(e) { e.preventDefault(); open(); }
  function refresh() {
    const n = count(), badge = byId('reviewCount'), button = byId('openReview');
    showNotice();
    if (badge) { badge.textContent = unreadable ? '!' : String(n); badge.hidden = !n && !unreadable; }
    if (button) {
      button.setAttribute('aria-label', unreadable ? '錯題本，讀取失敗' : '錯題本，待訂正 ' + n + ' 題');
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', openPending);
    }
    return n;
  }
  function record(roundArray, question, chosen) {
    const item = snapshot(question, chosen);
    if (!item) return;
    // 舊版星圖與特訓只傳題幹和情境。能比對時補回圖型，不改作答資料。
    if (!item.figure && item.ctx.startsWith('模擬資料')) {
      const source = window.SciBank?.ITEMS?.find(it => it.q === item.q && it.ctx === item.ctx);
      if (source?.figure) item.figure = source.figure;
    }
    if (Array.isArray(roundArray)) {
      const id = key(item);
      const updated = unique(roundArray).filter(x => key(x) !== id);
      updated.push(item);
      roundArray.splice(0, roundArray.length, ...updated);
    }
    change(item);
  }

  // 紀錄可能是舊版資料，只以純文字建立畫面。
  function make(tag, cls, content) {
    const el = document.createElement(tag);
    el.className = cls;
    if (content != null) el.textContent = content;
    if (tag === 'button') el.type = 'button';
    return el;
  }
  // 路網和車票頁不載入整份題庫。從原紀錄還原圖表，避免新版數據蓋掉當時的題目。
  function context(item, reveal = false) {
    const unit = item.task === '單位核對' || /欄設定單位/.test(item.q);
    const answer = item.opts[item.ans];
    const caption = answer.replace(/（[^（）]+）$/, '');
    const original = plain(item.ctx);
    const value = unit && !reveal && answer ? original.replaceAll(answer, () => caption) : original;
    const parts = /^(模擬資料　.+)\n([^／]+)／(.+?)　(.+)$/.exec(value);
    const pairs = parts?.[4].split('、').map(x => /^(.+)＝(-?\d+(?:\.\d+)?)$/.exec(x));
    if (!pairs?.every(Boolean)) return make('p', 'nb-context', value);
    const box = make('div', 'nb-context'), table = make('table', 'nb-chart');
    const head = make('tr', '');
    const max = Math.max(...pairs.map(pair => Number(pair[2])));
    const bar = (item.figure === 'bar' || unit) && max > 0;
    head.append(make('th', '', parts[2]), make('th', '', parts[3]));
    table.append(head);
    for (const [, label, num] of pairs) {
      const row = make('tr', ''), cell = make('td', '', num);
      if (bar) {
        const meter = make('i', 'nb-meter');
        meter.style.width = Math.max(0, Number(num) / max * 100) + '%';
        meter.setAttribute('aria-hidden', 'true');
        cell.append(meter);
      }
      row.append(make('td', '', label), cell);
      table.append(row);
    }
    box.append(make('p', '', parts[1]), table);
    return box;
  }
  function open(roundArray) {
    const round = Array.isArray(roundArray);
    const list = unique(round ? roundArray : read());
    const done = new Set();
    let index = 0;
    const dlg = byId('reviewDialog') || document.body.appendChild(make('dialog', ''));
    dlg.id = 'reviewDialog';
    dlg.setAttribute('aria-labelledby', 'reviewTitle');
    const top = make('div', 'nb-top');
    const island = make('img', 'nb-island');
    island.alt = '';
    const heading = make('div', 'nb-heading');
    const label = make('div', 'nb-label');
    const title = make('h2', 'nb-title');
    title.id = 'reviewTitle';
    heading.append(label, title);
    const close = make('button', 'nb-close', '關閉');
    close.setAttribute('data-close-review', '');
    close.onclick = () => dlg.close();
    top.append(island, heading, close);
    const body = make('div', 'nb-body'), foot = make('div', 'nb-foot');
    const status = make('span', 'nb-status');
    status.setAttribute('role', 'status');
    const next = make('button', 'nb-next', '下一題');
    foot.append(status, next);
    dlg.replaceChildren(top, body, foot);
    dlg.onkeydown = e => e.stopPropagation();
    next.onclick = () => {
      if (done.size === list.length) { dlg.close(); return; }
      do { index = (index + 1) % list.length; } while (done.has(index));
      draw();
    };
    function update() {
      const left = list.length - done.size;
      status.textContent = left ? '待訂正 ' + left + ' 題' : pending.size ? '本輪全部答對' : '全部訂正完成';
      next.hidden = left === 1 && !done.has(index);
      next.textContent = left ? '下一題' : '完成';
    }
    function draw() {
      const item = list[index];
      const station = window.SciArena?.INDEX?.[item?.topic];
      const imageId = station?.id || item?.topic;
      const art = /^(bio|ph|ea)-[a-z]+$/.test(imageId) && (!window.SciArena?.INDEX || station)
        ? imageId : 'capital';
      island.src = 'assets/img/metro/' + art + '.webp';
      label.textContent = (round ? '本場錯題' : '錯題本') + (item ? '　' + (index + 1) + ' / ' + list.length : '');
      title.textContent = item ? (item.topicName || station?.name || item.tag || '重新作答') : unreadable ? '暫時無法讀取錯題' : '目前沒有待訂正的題目';
      if (!item) {
        body.replaceChildren(make('p', 'nb-empty', '戰鬥中答錯或超時的題目會留在這裡，答對後就會移出錯題本。'));
        foot.hidden = true;
        return;
      }
      const q = make('p', 'nb-q', plain(item.q));
      q.tabIndex = -1;
      const opts = make('div', 'nb-options');
      const previous = item.chosen < 0 ? '原作答　超時未答'
        : '原作答　' + letter(item.chosen) + ' · ' + item.opts[item.chosen];
      const answer = make('details', 'nb-solution');
      const summary = make('summary', '', '查看解答與解析');
      const result = make('strong', 'nb-answer', '正解　' + letter(item.ans) + ' · ' + item.opts[item.ans]);
      answer.append(summary, result);
      if (item.mis[item.chosen]) answer.append(make('p', 'nb-mis', '原本的迷思　' + plain(item.mis[item.chosen])));
      if (item.why) answer.append(make('p', 'nb-why', plain(item.why)));
      const feedback = make('div', 'nb-feedback');
      feedback.setAttribute('role', 'status');
      item.opts.forEach((value, i) => {
        const option = make('button', 'retry-option');
        option.append(make('span', 'nb-key', letter(i)), make('span', '', value));
        opts.append(option);
        option.onclick = () => {
          if (done.has(index)) return;
          const ok = i === item.ans;
          if (!answer.parentNode) body.append(answer);
          option.classList.add(ok ? 'nb-ok' : 'nb-wrong');
          feedback.dataset.correct = String(ok);
          if (ok) {
            done.add(index);
            change(item, true);
            if (item.ctx) body.firstChild.replaceWith(context(item, true));
            for (const b of opts.children) b.disabled = true;
            feedback.textContent = pending.size ? '答對了！' : '答對了，這題已完成訂正。';
            answer.open = true;
            update();
            next.focus({preventScroll:true});
          } else {
            feedback.textContent = letter(i) + ' 還不對，再選一次。' +
              (item.mis[i] ? '留意這個迷思　' + plain(item.mis[i]) : '');
          }
          feedback.scrollIntoView({block:'nearest'});
        };
      });
      body.replaceChildren();
      if (item.ctx) body.append(context(item));
      body.append(q, opts, feedback, make('p', 'nb-prev', previous));
      update();
      body.scrollTop = 0;
      if (dlg.open) q.focus({preventScroll:true});
    }
    draw();
    if (!dlg.open) dlg.showModal();
    showNotice();
  }
  window.SciNotebook = { record, open, count, refresh };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh, {once:true});
  else refresh();
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) refresh(); });
})();

/* 票夾只負責查詢。由戰鬥頁在結算時呼叫 SciRail 發票，訂正不觸發結算。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const wallet = $('myPass');
  if (wallet && window.SciRail) {
    document.querySelector('.sr-bar')?.remove();
    const render = () => wallet.querySelector('span').textContent = '戰績票夾　'+SciRail.records().length+' 張';
    wallet.addEventListener('click', () => SciRail.wallet());
    window.addEventListener('pageshow', render);
    window.addEventListener('storage', render);
    render();
  }
  if (!$('brief')) return;
  const q = new URLSearchParams(location.search);
  const lines = {bio:['生物線','G'],phy:['理化線','B'],earth:['地科線','O']};
  const all=window.SciStations.LIST;
  const here=all.find(t=>t.id===q.get('topic'));
  const rail=q.get('back')==='metro', boss=q.get('node')==='boss-final'||q.get('lane')==='boss';
  const origin=q.get('line');
  const filter=here && (here.lane===origin || here.via?.includes(origin)) ? origin : 'all';
  const back = q.get('back')==='beast'||q.has('beast') ? 'beast.html'
    : q.get('back')==='map'||q.get('lane')==='boss' ? 'map.html'
    : here ? 'metro.html?station='+encodeURIComponent(here.id)+'&line='+filter : 'metro.html';
  const city = file => 'assets/img/metro/'+file+'.webp';
  function prepare({ids,lane,beast}) {
    const l = here?.lane || lane;
    const code = boss ? '中央站　EX' : (lines[l]?.[0]||'科學路網')+'　'+(here?.code||'');
    const multi = ids.length>1 || beast || boss;
    const title = $('briefTitle'), box = $('brief');
    document.body.dataset.route = l;
    document.body.style.setProperty('--panorama','url("'+new URL(boss?'assets/img/scene/boss-eclipse.webp':city('view-'+l),document.baseURI).href+'")');
    $('stage').inert=true;
    $('stationArt').src=city(boss?'capital':here?.id||ids[0]);
    $('stationCode').textContent = beast?'魔獸討伐':code;
    $('resultLane').textContent = $('stationCode').textContent;
    if (here && !multi) {
      title.textContent=here.name;
      $('introLabel').textContent='戰前重點';
      $('briefSub').hidden=true;
      if (SciGuide.questions[here.id] && SciGuide.answers[here.id]) {
        $('warmQ').textContent=SciGuide.questions[here.id];
        $('warmA').textContent=SciGuide.answers[here.id];
        $('warmup').hidden=false;
      }
    } else {
      box.classList.add('multi');
      if (!beast) {
        title.textContent=boss?'會考總複習':'本場挑戰';
        $('briefSub').textContent='這場會從以下 '+ids.length+' 個單元出題。點單元名稱可以展開重點。';
      }
      const cards = [...$('briefNotes').children];
      cards.forEach((card,i)=>{
        if(card.classList.contains('myth')) return;
        const d=document.createElement('details'), label=document.createElement('summary');
        d.className='unit-fold';
        label.textContent=card.querySelector('h5')?.textContent||SciArena.INDEX[ids[i]]?.name||'重點整理';
        card.querySelector('header')?.remove();
        card.replaceWith(d);d.append(label,card);d.open=i===0;
        d.addEventListener('toggle',()=>{ if (d.open) for(const other of $('briefNotes').querySelectorAll('details')) if (other!==d) other.open=false; });
      });
    }
    $('resultName').textContent=title.textContent;
    document.title=title.textContent+' ｜ 科學路網';
  }
  // 優先接續本線尚未通過的站。跨線時同步切換篩選，避免回程找不到所選站。
  function nextTarget() {
    const i=all.indexOf(here);
    const order=all.slice(i+1).concat(all.slice(0,i));
    const pending=order.filter(t=>SciGear.towerState(t.id)!=='won');
    const next=pending.find(t=>t.lane===here.lane)||pending[0];
    if (!next) {
      if (!all.every(t=>SciGear.towerState(t.id)==='won')) return null;
      return {label:'挑戰會考總複習',href:'battle.html?node=boss-final&back=metro'};
    }
    const params = new URLSearchParams({lane:next.lane,topic:next.id,node:next.id,back:'metro',line:filter==='all'?'all':next.lane});
    return {label:'下一站　'+next.name+'　→',href:'battle.html?'+params};
  }
  function finish({won,review,ok,total,beast}) {
    $('stage').inert=true;
    const rpt=$('result'), retry=$('reviewRound'), advance=$('nextStop');
    const next=won && rail && !beast && here && q.get('node')===here.id && nextTarget();
    rpt.dataset.won=String(won);
    $('scoreLabel').textContent=won?'挑戰成功':'挑戰結束';
    $('scoreNote').textContent='答對 '+ok+' / '+total+' 題'+(!review.length && ok===total?'　全答對！':'');
    retry.hidden=!review.length;
    retry.textContent='重練錯題　'+review.length+' 題';
    retry.onclick=()=>SciNotebook.open(review);
    advance.hidden=!next;
    if(next){advance.href=next.href;advance.textContent=next.label;}
    else advance.removeAttribute('href');
    $('again').className='btn btn-lg '+(next?'btn-ghost':'btn-go');
    $('reportDetails').open=false;
    $('reportDetails').hidden=$('debrief').hidden && $('misBox').style.display==='none';
    const to=$('toMap');
    to.hidden=false;
    to.href=back;
    to.textContent=$('leave').textContent;
    if (beast && !$('beastBox').hidden && $('beastBox').querySelector('a[href="beast.html"]')) to.hidden=true;
    if (!here && !boss) $('resultName').textContent=$('laneName').textContent;
    requestAnimationFrame(()=>{if(rpt.classList.contains('on'))(next ? advance : retry.hidden?$('again'):retry).focus({preventScroll:true});});
  }
  window.SciStudy={prepare,finish,returnTo:back};
})();
