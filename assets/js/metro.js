/* 科學路網沿用現有題庫與通關紀錄。選站不寫入學習進度。 */
(() => {
  'use strict';
  const A = window.SciArena;
  const G = window.SciGear;
  const $ = id => document.getElementById(id);
  const icon = key => '<svg class="ico" aria-hidden="true"><use href="#i-' + key + '"/></svg>';
  const art = file => 'assets/img/metro/' + file + '.webp';
  const lines = [
    {key:'bio', name:'生物線', prefix:'G'},
    {key:'phy', name:'理化線', prefix:'B'},
    {key:'earth', name:'地科線', prefix:'O'}
  ];
  const stations = lines.flatMap(line => {
    line.stops = A.byLane(line.key).map((t,i) => ({
      id:t.id, name:t.name, lane:t.lane, route:line.name,
      code:line.prefix + String(i+1).padStart(2,'0')
    }));
    return line.stops;
  });
  const states = {normal:'未挑戰', damaged:'待再戰', won:'已通車'};
  const questions = window.SciGuide.questions;

  let filter = 'all';
  let selected;
  const visible = () => filter === 'all' ? stations : lines.find(l=>l.key===filter).stops;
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

  function drawRoutes() {
    const fragment = document.createDocumentFragment();
    controls.clear();
    for (const line of lines) {
      const row = newNode('section','row');
      row.setAttribute('aria-label',line.name);
      row.dataset.line = line.key;
      const lead = newNode('div','lead');
      lead.innerHTML = '<img class="train" alt="" src="' + art('train-'+line.key) + '">' +
        '<h3>' + icon(line.key) + line.name + '<span class="numbers">' + wonCount(line.stops) +
        '<small> / ' + line.stops.length + '</small></span></h3>';
      const track = newNode('div','track');
      track.style.setProperty('--cols', Math.ceil(line.stops.length / 2));
      line.stops.forEach((t,i) => {
        const stop = newNode('button','stop '+t.state);
        stop.dataset.id = t.id;
        stop.setAttribute('aria-label',line.name+' '+t.code+' '+t.name+'，'+states[t.state]);
        const pin = newNode('span','pin');
        pin.innerHTML = stateIcon(t);
        const label = newNode('span','label',t.name);
        const num = newNode('span','code',t.code);
        stop.append(pin,label,num);
        if (i && t.state==='won' && line.stops[i-1].state==='won') stop.classList.add('linked');
        stop.addEventListener('click',()=>choose(t));
        stop.addEventListener('keydown',ev=>{
          if (!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key)) return;
          ev.preventDefault();
          const index = ev.key==='Home' ? 0 : ev.key==='End' ? line.stops.length-1 :
            (i + (ev.key==='ArrowLeft' ? -1 : 1) + line.stops.length) % line.stops.length;
          const target = line.stops[index];
          controls.get(target.id).focus();
          choose(target);
        });
        controls.set(t.id,stop);
        track.appendChild(stop);
      });
      row.append(lead,track);
      fragment.appendChild(row);
    }
    $('routes').replaceChildren(fragment);
    const complete = wonCount(stations);
    const unlocked = complete === stations.length && complete > 0;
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
    $('progress').innerHTML = '<b>'+complete+'</b> / '+stations.length+' 站';
    $('requirement').textContent = won ? '已通關 · 再挑戰' : unlocked ? '挑戰首領' : '全線通車後解鎖';
    document.querySelectorAll('.merge path').forEach((p,i)=>{
      const line = lines.find(l=>p.classList.contains('from-'+l.key));
      p.classList.toggle('lit',line.stops.every(t=>t.state==='won'));
    });
  }

  function choose(t) {
    if (!t) return;
    const changedLine = !selected || selected.lane!==t.lane;
    const changed = !selected || selected.id!==t.id;
    selected=t;
    const changeHero=document.querySelector('.player');
    document.querySelector('#awakeLink').href='awake.html?back=metro&station='+encodeURIComponent(t.id)+'&line='+filter;
    $('collectLink').href='collection.html?back=metro&station='+encodeURIComponent(t.id)+'&line='+filter;
    changeHero.href='select.html?back=metro&station='+encodeURIComponent(t.id)+'&line='+filter;
    for (const [id,button] of controls) button.setAttribute('aria-pressed',String(id===t.id));
    $('journey').dataset.line=t.lane;
    $('dock').dataset.line=t.lane;
    if (changedLine) $('scenery').src=art('view-'+t.lane);
    $('island').src=art(t.id);
    if (changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('island').animate?.([{opacity:0.5,scale:'.86'},{opacity:1,scale:'1'}],{duration:330,easing:'ease-out'});
    }
    $('routeCode').innerHTML=icon(t.lane)+t.route+' <b>'+t.code+'</b>';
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
      a.href='battle.html?lane='+encodeURIComponent(t.lane)+'&topic='+encodeURIComponent(t.id)+'&node='+encodeURIComponent(t.id)+'&back=metro&line='+filter;
      a.setAttribute('aria-label',label+'，'+t.route+' '+t.name);
    }
  }

  function loadCards() {
    if (filter === 'all' && !compact.matches) return;
    for (const t of visible()) {
      const el = controls.get(t.id);
      if (el.querySelector('img')) continue;
      const img = newNode('img','mini');
      img.alt=''; img.loading='lazy'; img.decoding='async'; img.src=art(t.id);
      el.prepend(img);
    }
  }

  function applyFilter(key) {
    filter=key;
    $('board').classList.toggle('focused',key!=='all');
    for (const row of $('routes').children) row.hidden=key!=='all' && row.dataset.line!==key;
    for (const btn of $('filters').children) btn.setAttribute('aria-pressed',String(btn.dataset.line===key));
    loadCards();
    choose(selected && visible().includes(selected) ? selected : recommend(visible()));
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

  const compact = matchMedia('(max-width: 1159px)');
  compact.addEventListener?.('change', loadCards);
  function step(direction) {
    const list = visible();
    choose(list[(list.indexOf(selected)+direction+list.length)%list.length]);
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
  const requestedStop=visible().find(t=>t.id===requested.get('station'));
  if(requestedStop) choose(requestedStop);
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
