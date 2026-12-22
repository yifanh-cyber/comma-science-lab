/* 科學路網沿用現有題庫與通關紀錄。選站不寫入學習進度。
 *
 * 擴站後的站點不再由陣列順序推站碼，一律讀 SciStations（85 站的單一真相來源）。
 * 版面也不是三條直線了：每條線先切成「區段」，一個區段一小段鐵軌，
 * 區段會自己換行，看起來像有支線；別線掛了 via 標記的站再補一段「轉乘站」。
 */
(() => {
  'use strict';
  const A = window.SciArena;
  const G = window.SciGear;
  const S = window.SciStations;
  const $ = id => document.getElementById(id);
  const icon = key => '<svg class="ico" aria-hidden="true"><use href="#i-' + key + '"/></svg>';
  const art = file => 'assets/img/metro/' + file + '.webp';
  // 本線用每站獨立的浮島，從其他路線看轉乘站時顯示轉乘建築。
  const island = t => art(t.art || t.id);
  const sceneFor = t => {
    if (!t.fresh) return art('view-' + t.lane);
    const region = t.id === 'ea-scale' ? 'sky'
      : t.via ? 'hub'
      : t.lane === 'phy' ? (t.subject === '化學' ? 'chemistry' : 'physics')
      : t.lane;
    return art('expansion/scene/' + region);
  };

  const lines = ['bio', 'phy', 'earth'].map(key => S.LINES[key]);
  const stations = S.LIST;                      // 進度只算本線，轉乘不重複計分
  const legacy = stations.filter(t => !t.fresh); // 舊 40 站：魔王解鎖條件照舊
  const byId = new Map(stations.map(t => [t.id, t]));
  for (const t of stations) t.route = S.LINES[t.lane].name;

  const states = {normal:'未挑戰', damaged:'待再戰', won:'已通車'};
  const questions = window.SciGuide.questions;
  const subjects = [...new Set(stations.map(t => t.subject))];

  /* ---------- 版面模型：線 → 區段 → 站 ---------- */
  /* 轉乘站會在兩條線各出現一次，所以按鈕要用「線:站」當鍵，不能只用站 id。 */
  const slotKey = (lane, id) => lane + ':' + id;
  const layout = lines.map(line => {
    const segs = S.sectionsOf(line.key).map(sec => ({
      key: sec.key, name: sec.name,
      stops: sec.codes.map(code => S.byCode(code)).filter(Boolean)
    }));
    const transfer = stations.filter(t => t.lane !== line.key && (t.via || []).includes(line.key));
    if (transfer.length) segs.push({key: line.key + '-transfer', name: '轉乘站', transfer: true, stops: transfer});
    return {line, segs, own: S.ownedBy(line.key)};
  });

  let filter = 'all';
  let query = '';
  let subject = 'all';
  let onlyNew = false;
  let selected;

  const matches = t =>
    (subject === 'all' || t.subject === subject) &&
    (!onlyNew || !!t.fresh) &&
    window.RailKeywords.match(t,query);
  /* 上一站／下一站只走本線的站，轉乘站不會被走兩次。 */
  const visible = () => stations.filter(t =>
    (filter === 'all' || t.lane === filter) && matches(t));
  // 本線進度只算歸屬站。搜尋與回程保留這一線也能抵達的轉乘站。
  const reachable = () => stations.filter(t =>
    (filter === 'all' || t.lane === filter || t.via?.includes(filter)) && matches(t));
  const recommend = list => list.find(t=>t.state==='damaged') || list.find(t=>t.state==='normal') || list[0];
  const controls = new Map();
  const wonCount = list => list.filter(t=>t.state==='won').length;
  const stateIcon = t => t.state==='won' ? icon('done') : t.state==='damaged' ? icon('retry') : '';
  const newNode = (tag, cls, text) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  function drawStop(t, lane, seg, i) {
    const stop = newNode('button','stop '+t.state);
    stop.dataset.id = t.id;
    stop.dataset.slot = slotKey(lane, t.id);
    if (t.fresh) stop.classList.add('fresh');
    if (t.via) stop.classList.add('junction');
    if (t.lane !== lane) stop.classList.add('offline');
    stop.setAttribute('aria-label', t.route+' '+t.code+' '+t.name+'，'+states[t.state] +
      (t.via ? '，轉乘站' : '') + (t.fresh ? '，新站' : ''));
    const pin = newNode('span','pin');
    pin.innerHTML = stateIcon(t);
    const label = newNode('span','label',t.name);
    const num = newNode('span','code',t.code);
    stop.append(pin,label,num);
    if (i && t.state==='won' && seg.stops[i-1].state==='won') stop.classList.add('linked');
    stop.addEventListener('click',()=>choose(t));
    stop.addEventListener('keydown',ev=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key)) return;
      ev.preventDefault();
      const available = seg.stops.filter(matches), n=available.length;
      if (!n) return;
      const index = ev.key==='Home' ? 0 : ev.key==='End' ? n-1 :
        (available.indexOf(t) + (ev.key==='ArrowLeft' ? -1 : 1) + n) % n;
      const target = available[index];
      controls.get(slotKey(lane,target.id))?.focus();
      choose(target);
    });
    controls.set(slotKey(lane,t.id),stop);
    return stop;
  }

  function drawRoutes() {
    const fragment = document.createDocumentFragment();
    controls.clear();
    for (const {line, segs, own} of layout) {
      const row = newNode('section','row');
      row.setAttribute('aria-label',line.name);
      row.dataset.line = line.key;
      const lead = newNode('div','lead');
      lead.innerHTML = '<img class="train" alt="" src="' + art('train-'+line.key) + '">' +
        '<h3>' + icon(line.key) + line.name + '<span class="numbers">' + wonCount(own) +
        '<small> / ' + own.length + '</small></span></h3>' +
        '<span class="trainname">' + line.train + '</span>';
      const box = newNode('div','segs');
      for (const seg of segs) {
        const unit = newNode('div','seg' + (seg.transfer ? ' seg-transfer' : ''));
        unit.dataset.seg = seg.key;
        unit.style.setProperty('--n', seg.stops.length);
        unit.setAttribute('aria-label', line.name + ' ' + seg.name);
        unit.appendChild(newNode('span','seg-name',seg.name));
        const track = newNode('div','track');
        seg.stops.forEach((t,i)=>track.appendChild(drawStop(t,line.key,seg,i)));
        unit.appendChild(track);
        box.appendChild(unit);
      }
      row.append(lead,box);
      fragment.appendChild(row);
    }
    $('routes').replaceChildren(fragment);

    /* 魔王照舊看核心 40 站 —— 擴站不該把已經解鎖的人重新鎖回去。 */
    const core = wonCount(legacy);
    const unlocked = core === legacy.length && core > 0;
    const won = unlocked && G.towerState('boss-final')==='won';
    const hub = $('hub');
    hub.classList.toggle('unlocked',unlocked);
    if (unlocked) {
      hub.href = 'battle.html?node=boss-final&back=metro';
      hub.removeAttribute('aria-disabled');
    } else {
      hub.removeAttribute('href');
      hub.setAttribute('aria-disabled','true');
    }
    $('city').src = art('capital');
    $('gate').innerHTML = icon(unlocked?'crown':'lock');
    $('progress').innerHTML = '<b>'+wonCount(stations)+'</b> / '+stations.length+' 站';
    $('requirement').textContent = won ? '已通關 · 再挑戰' : unlocked ? '挑戰首領' :
      '核心 ' + legacy.length + ' 站通車後解鎖（' + core + '／' + legacy.length + '）';
    document.querySelectorAll('.merge path').forEach(p=>{
      const line = lines.find(l=>p.classList.contains('from-'+l.key));
      p.classList.toggle('lit',legacy.filter(t=>t.lane===line.key).every(t=>t.state==='won'));
    });
  }

  function choose(t) {
    if (!t) return;
    const scene = sceneFor(t);
    const changed = !selected || selected.id!==t.id;
    selected=t;
    const changeHero=document.querySelector('.player');
    document.querySelector('#awakeLink').href='awake.html?back=metro&station='+encodeURIComponent(t.id)+'&line='+filter;
    if($('dailyLink')) $('dailyLink').href='daily.html?from=metro&station='+encodeURIComponent(t.id)+'&line='+filter;
    if($('atlasLink')) $('atlasLink').href='stars.html?station='+encodeURIComponent(t.id)+'&line='+filter;
    $('collectLink').href='collection.html?back=metro&station='+encodeURIComponent(t.id)+'&line='+filter;
    changeHero.href='select.html?back=metro&station='+encodeURIComponent(t.id)+'&line='+filter;
    for (const button of controls.values()) button.setAttribute('aria-pressed',String(button.dataset.id===t.id));
    $('journey').dataset.line=t.lane;
    $('dock').dataset.line=t.lane;
    if ($('scenery').getAttribute('src') !== scene) $('scenery').src=scene;
    $('island').src=island(t);
    if (changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('island').animate?.([{opacity:0.5,scale:'.86'},{opacity:1,scale:'1'}],{duration:330,easing:'ease-out'});
    }
    const via = (t.via || []).filter(k=>k!==t.lane).map(k=>S.LINES[k].name).join('、');
    $('routeCode').innerHTML=icon(t.lane)+t.route+' <b>'+t.code+'</b>' +
      (via ? '<span class="via">可轉乘 '+via+'</span>' : '');
    $('reason').textContent=t.state==='won' ? '已通車' : t.state==='damaged' ? '待再戰' :
      recommend(visible())===t ? '推薦下一站' : '未挑戰';
    $('reason').className='type '+t.state;
    $('topic').textContent=t.name;
    $('topic').classList.toggle('long', t.name.length>6);
    $('prompt').textContent=questions[t.id] || '選好單元，就能出發挑戰。';
    const label = t.state==='damaged' ? '再次挑戰' : t.state==='won' ? '複習本站' : '出發挑戰';
    $('action').textContent=label;
    $('dockTopic').textContent=t.name;
    $('dockLine').textContent=t.route+' '+t.code;
    $('dockDepart').innerHTML=label;
    for(const a of [$('depart'),$('dockDepart')]){
      a.removeAttribute('aria-disabled');
      a.href='battle.html?lane='+encodeURIComponent(t.lane)+'&topic='+encodeURIComponent(t.id)+'&node='+encodeURIComponent(t.id)+'&back=metro&line='+filter;
      a.setAttribute('aria-label',label+'，'+t.route+' '+t.name);
    }
  }

  function loadCards() {
    if (filter === 'all' && !compact.matches) return;
    for (const [slot,el] of controls) {
      if (el.querySelector('img')) continue;
      const t = byId.get(slot.slice(slot.indexOf(':')+1));
      const img = newNode('img','mini');
      img.alt=''; img.loading='lazy'; img.decoding='async';
      img.src = t.fresh && t.via && el.classList.contains('offline')
        ? art('expansion/interchange/' + t.id) : island(t);
      el.prepend(img);
    }
  }

  /* 搜尋、科目、只看新站都只是把不合的站淡掉，整段都沒中就把區段收起來，
   * 這樣鐵軌不會留下一截斷掉的空軌。 */
  function refine() {
    for (const [slot,el] of controls) {
      const t = byId.get(slot.slice(slot.indexOf(':')+1));
      el.disabled=!matches(t);
      el.classList.toggle('dim',el.disabled);
    }
    for (const row of $('routes').children) {
      let live = 0;
      for (const seg of row.querySelector('.segs').children) {
        const hit = [...seg.querySelectorAll('.stop')].some(s=>!s.classList.contains('dim'));
        seg.hidden = !hit;
        if (hit) live++;
      }
      row.classList.toggle('empty',!live);
      if (filter==='all') row.hidden = !live;
    }
    const hits=reachable(), total=hits.length, own=visible();
    $('found').textContent = (query || subject!=='all' || onlyNew)
      ? (total ? '符合 ' + total + ' 站' : '找不到符合的站，請調整篩選')
      : filter==='all' ? stations.length + ' 站全線營運中' : '本線 '+own.length+' 站 · 轉乘 '+(total-own.length)+' 站';
    for (const id of ['prev','next']) $(id).disabled=!own.length || (own.length===1 && total===1);
    if(total) choose(hits.includes(selected) ? selected : recommend(own) || recommend(hits));
    else {
      for(const id of ['depart','dockDepart']){
        $(id).removeAttribute('href'); $(id).setAttribute('aria-disabled','true');
        $(id).setAttribute('aria-label','目前沒有符合的站');
      }
      $('action').textContent=$('dockDepart').textContent='請調整篩選';
      $('dockTopic').textContent='找不到符合的站';
      $('dockLine').textContent='';
    }
  }

  function applyFilter(key) {
    filter=key;
    $('board').classList.toggle('focused',key!=='all');
    for (const row of $('routes').children) row.hidden=key!=='all' && row.dataset.line!==key;
    for (const btn of $('filters').children) btn.setAttribute('aria-pressed',String(btn.dataset.line===key));
    loadCards();
    refine();
  }
  for (const line of [{key:'all',name:'全線總覽'},...lines]) {
    const btn = newNode('button','line-filter');
    btn.dataset.line=line.key;
    btn.innerHTML=icon(line.key)+line.name;
    btn.addEventListener('click',()=>{
      const atTop = window.scrollY < 1;
      applyFilter(line.key);
      if (!atTop && typeof window.scrollTo==='function') window.scrollTo({top:0,behavior:'instant'});
    });
    $('filters').appendChild(btn);
  }

  /* ---------- 找站工具 ---------- */
  for (const name of subjects) {
    const opt = document.createElement('option');
    opt.value = name; opt.textContent = name;
    $('subject').appendChild(opt);
  }
  $('search').addEventListener('input',()=>{ query=$('search').value.trim(); refine(); });
  $('search').addEventListener('search',()=>{ query=$('search').value.trim(); refine(); });
  $('subject').addEventListener('change',()=>{ subject=$('subject').value; refine(); });
  $('onlyNew').addEventListener('click',()=>{
    onlyNew=!onlyNew;
    $('onlyNew').setAttribute('aria-pressed',String(onlyNew));
    refine();
  });

  const compact = matchMedia('(max-width: 1159px)');
  compact.addEventListener?.('change', loadCards);
  function step(direction) {
    const list = visible();
    if (!list.length) return;
    const i=list.indexOf(selected);
    choose(list[i<0 ? (direction<0 ? list.length-1 : 0) : (i+direction+list.length)%list.length]);
  }
  $('prev').addEventListener('click',()=>step(-1));
  $('next').addEventListener('click',()=>step(1));
  function refresh() {
    const hero = window.SciHeroes.current();
    $('avatar').src=art('avatar-'+hero.key);
    $('avatar').alt=hero.name;
    for (const t of stations) t.state = G.towerState(t.id);
    drawRoutes();
    applyFilter(filter);
  }
  const requested=new URLSearchParams(location.search);
  if (lines.some(l=>l.key===requested.get('line'))) filter=requested.get('line');
  selected=null;
  refresh();
  const requestedStop=stations.find(t=>t.id===requested.get('station'));
  if(requestedStop && reachable().includes(requestedStop)) choose(requestedStop);
  // 手機捲到下方選站時，仍可直接挑戰，不必回到頂端。
  function updateDock(){
    $('dock').hidden=$('depart').getBoundingClientRect().bottom>0;
  }
  updateDock();
  window.addEventListener('scroll',updateDock,{passive:true});
  window.addEventListener('resize',updateDock);
  window.addEventListener('pageshow',e=>{if(e.persisted) refresh();updateDock()});
  window.addEventListener('storage',e=>{
    if (!e.key || e.key==='commaScienceArena.towers' || e.key==='commaScienceArena.hero') refresh();
  });
})();
