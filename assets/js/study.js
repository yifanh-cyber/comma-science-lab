/* 錯題本只讀寫自己的紀錄。戰鬥中的題目會重新洗牌，保留學生實際看到的順序。 */
;(function () {
  'use strict';
  const KEY = 'commaScienceArena.review.v1', MAX = 80;
  const byId = id => document.getElementById(id);
  const letter = i => String.fromCharCode(65 + i);
  const text = value => typeof value === 'string' ? value : '';
  const plain = value => text(value).replace(/<\/?b>/gi, '').replace(/<br\s*\/?>/gi, '\n');
  const key = x => JSON.stringify([x.topic, x.ctx, x.q, x.opts[x.ans]]);
  let memory = [], temporary = false;

  function snapshot(q, chosen) {
    if (!q || !text(q.q) || !Array.isArray(q.opts) || q.opts.length < 2 ||
        !q.opts.every(v => typeof v === 'string' || typeof v === 'number') ||
        !Number.isInteger(q.ans) || q.ans < 0 || q.ans >= q.opts.length || chosen === q.ans) return;
    return {
      topic: text(q.topic), topicName: text(q.topicName), tag: text(q.tag),
      kind: text(q.kind), lane: text(q.lane), ctx: text(q.ctx), q: q.q,
      opts: q.opts.map(String), ans: q.ans, why: text(q.why), explain: !!q.explain,
      mis: Array.isArray(q.mis) ? q.mis.map(text) : [],
      chosen: Number.isInteger(chosen) && chosen >= 0 && chosen < q.opts.length ? chosen : -1
    };
  }
  function unique(list) {
    const result = [], seen = new Set();
    if (Array.isArray(list)) for (const raw of list) {
      const item = snapshot(raw, raw?.chosen);
      if (!item || seen.has(key(item))) continue;
      seen.add(key(item));
      result.push(item);
      if (result.length === MAX) break;
    }
    return result;
  }
  function read() {
    if (!temporary) {
      let raw;
      try { raw = localStorage.getItem(KEY); } catch { temporary = true; return memory; }
      try { memory = unique(JSON.parse(raw || '[]')); } catch { memory = []; }
    }
    return memory;
  }
  function save(list) {
    memory = list.slice(0, MAX);
    try { localStorage.setItem(KEY, JSON.stringify(memory)); temporary = false; }
    catch { temporary = true; }
    refresh();
  }
  function count() { return read().length; }
  function openPending(e) { e.preventDefault(); open(); }
  function refresh() {
    const n = count(), badge = byId('reviewCount'), button = byId('openReview');
    if (badge) { badge.textContent = String(n); badge.hidden = !n; }
    if (button) {
      button.setAttribute('aria-label', '錯題本，待訂正 ' + n + ' 題');
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', openPending);
    }
    return n;
  }
  function record(roundArray, question, chosen) {
    const item = snapshot(question, chosen);
    if (!item) return;
    const different = x => key(x) !== key(item);
    if (Array.isArray(roundArray)) {
      const updated = unique(roundArray).filter(different);
      updated.push(item);
      roundArray.splice(0, roundArray.length, ...updated.slice(-MAX));
    }
    if (!window.SciBoss?.trial) save([item, ...read().filter(different)]);
  }

  // DOM 只接受純文字。題庫的 <b> 標記不影響題意，選項則與戰鬥一樣逐字呈現。
  function make(tag, cls, content) {
    const el = document.createElement(tag);
    el.className = cls;
    if (content != null) el.textContent = content;
    if (tag === 'button') el.type = 'button';
    return el;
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
      status.textContent = left ? '待訂正 ' + left + ' 題' : '全部訂正完成';
      if (temporary) status.textContent += ' · 僅暫存於本頁';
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
      title.textContent = item ? (item.topicName || station?.name || item.tag || '重新作答') : '目前沒有待訂正的題目';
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
          option.classList.add(ok ? 'nb-ok' : 'nb-wrong');
          feedback.dataset.correct = String(ok);
          if (ok) {
            done.add(index);
            if (!window.SciBoss?.trial) save(read().filter(x => key(x) !== key(item)));
            for (const b of opts.children) b.disabled = true;
            feedback.textContent = '答對了，這題已完成訂正。';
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
      if (item.ctx) body.append(make('p', 'nb-context', plain(item.ctx)));
      body.append(q, opts, feedback, make('p', 'nb-prev', previous), answer);
      update();
      body.scrollTop = 0;
      if (dlg.open) q.focus({preventScroll:true});
    }
    draw();
    if (!dlg.open) dlg.showModal();
  }
  window.SciNotebook = { record, open, count, refresh };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh, {once:true});
  else refresh();
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) refresh(); });
})();

/* 票夾只負責查詢。發票沿用 sci-rail.js 的結算觀察器，訂正不觸發結算。 */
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
  const all=Object.keys(lines).flatMap(lane => SciArena.byLane(lane).map((t,i) => ({
    id:t.id,name:t.name,lane,code:lines[lane][1]+String(i+1).padStart(2,'0')
  })));
  const here=all.find(t=>t.id===q.get('topic'));
  const rail=q.get('back')==='metro', boss=q.get('node')==='boss-final'||q.get('lane')==='boss';
  const filter=here && here.lane===q.get('line') ? here.lane : 'all';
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
        title.textContent=boss?'段考總複習':'本場挑戰';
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
      return {label:'挑戰段考總複習',href:'battle.html?node=boss-final&back=metro'};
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
