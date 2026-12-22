/* 自然競技場 • 科學列車
 * 每次結算各存一筆，和推塔最佳紀錄、結晶帳本分開。
 * 使用路網題庫原本的 topic 當主鍵。預覽不會寫入真實票夾。 */
(function () {
  'use strict';
  if (window.SciRail) return;
  const doc = document, byId = id => doc.getElementById(id);
  /* 圖鑑是離線單檔，票面全部內嵌成 data URI；正式站不能這樣 ——
   * 51 張票 11 MB 全塞進 HTML，開一次路網就要等它整包下載完。
   * 這裡只改「圖從哪裡來」，其餘流程原封不動照圖鑑檔。 */
  const base='assets/img/ticket/pass/';
  const stations = [{"id":"bio-cell","name":"細胞與顯微鏡","lane":"bio","code":"G01"},{"id":"bio-diffuse","name":"擴散與滲透","lane":"bio","code":"G02"},{"id":"bio-photo","name":"光合作用","lane":"bio","code":"G03"},{"id":"bio-resp","name":"呼吸作用","lane":"bio","code":"G04"},{"id":"bio-transport","name":"植物的運輸","lane":"bio","code":"G05"},{"id":"bio-digest","name":"消化與吸收","lane":"bio","code":"G06"},{"id":"bio-circ","name":"循環與呼吸","lane":"bio","code":"G07"},{"id":"bio-nerve","name":"神經與激素","lane":"bio","code":"G08"},{"id":"bio-repro","name":"細胞分裂與生殖","lane":"bio","code":"G09"},{"id":"bio-gene","name":"遺傳","lane":"bio","code":"G10"},{"id":"bio-evo","name":"演化與分類","lane":"bio","code":"G11"},{"id":"bio-eco","name":"生態系與能量流動","lane":"bio","code":"G12"},{"id":"bio-lit","name":"生活與時事","lane":"bio","code":"G13"},{"id":"bio-exp","name":"實驗與設計","lane":"bio","code":"G14"},{"id":"ph-density","name":"密度","lane":"phy","code":"B01"},{"id":"ph-conc","name":"濃度","lane":"phy","code":"B02"},{"id":"ph-dilute","name":"稀釋","lane":"phy","code":"B03"},{"id":"ph-speed","name":"速度與平均速率","lane":"phy","code":"B04"},{"id":"ph-heat","name":"熱量與比熱","lane":"phy","code":"B05"},{"id":"ph-power","name":"功與功率","lane":"phy","code":"B06"},{"id":"ph-pressure","name":"壓力","lane":"phy","code":"B07"},{"id":"ph-buoy","name":"浮力","lane":"phy","code":"B08"},{"id":"ph-ohm","name":"歐姆定律","lane":"phy","code":"B09"},{"id":"ph-circuit","name":"串聯與並聯","lane":"phy","code":"B10"},{"id":"ph-lit","name":"生活與時事","lane":"phy","code":"B11"},{"id":"ph-exp","name":"變因與操作","lane":"phy","code":"B12"},{"id":"ea-layer","name":"地球的構造","lane":"earth","code":"O01"},{"id":"ea-plate","name":"板塊與地震","lane":"earth","code":"O02"},{"id":"ea-rock","name":"岩石與礦物","lane":"earth","code":"O03"},{"id":"ea-erode","name":"風化與侵蝕","lane":"earth","code":"O04"},{"id":"ea-air","name":"大氣與氣壓","lane":"earth","code":"O05"},{"id":"ea-front","name":"氣團與鋒面","lane":"earth","code":"O06"},{"id":"ea-typhoon","name":"颱風與季風","lane":"earth","code":"O07"},{"id":"ea-ocean","name":"海水與洋流","lane":"earth","code":"O08"},{"id":"ea-moon","name":"月相與潮汐","lane":"earth","code":"O09"},{"id":"ea-eclipse","name":"日食與月食","lane":"earth","code":"O10"},{"id":"ea-earthmove","name":"地球的運動與四季","lane":"earth","code":"O11"},{"id":"ea-star","name":"太陽系與星體","lane":"earth","code":"O12"},{"id":"ea-lit","name":"生活與時事","lane":"earth","code":"O13"},{"id":"ea-exp","name":"觀測與模型","lane":"earth","code":"O14"},{"id":"bio-1","name":"生命之樹 1","lane":"bio","code":"GT1"},{"id":"bio-2","name":"生命之樹 2","lane":"bio","code":"GT2"},{"id":"duel-bio","name":"生物線自由對戰","lane":"bio","code":"G00"},{"id":"phy-1","name":"電磁反應塔 1","lane":"phy","code":"BT1"},{"id":"phy-2","name":"電磁反應塔 2","lane":"phy","code":"BT2"},{"id":"duel-phy","name":"理化線自由對戰","lane":"phy","code":"B00"},{"id":"earth-1","name":"火山岩塔 1","lane":"earth","code":"OT1"},{"id":"earth-2","name":"火山岩塔 2","lane":"earth","code":"OT2"},{"id":"duel-earth","name":"地科線自由對戰","lane":"earth","code":"O00"},{"id":"boss-final","name":"段考總複習","lane":"hub","code":"EX"}];
  const collection = new Map(stations.map(t => [t.id, t]));
  const stops = new Map(stations.filter(t=>/^([GBO])([0-9]{2})$/.test(t.code) && !t.code.endsWith("00")).map(t=>[t.id,t]));
  const lines = {
    bio:   ['生物線', '翠羽森光號', 'G', '#67f5bf', '#0b4941', '生命之樹'],
    phy:   ['理化線', '電弧飛梭號', 'B', '#75ceff', '#153e77', '電磁反應塔'],
    earth: ['地科線', '熔岩探勘號', 'O', '#ffab6b', '#793319', '火山岩塔'],
    hub:   ['中央站', '星軌特別號', 'EX', '#ffe390', '#633f73', '段考總複習']
  };
  const legacy = window.SciTicket;
  function getNick(){
    try { const nick=legacy?.nick?.() || JSON.parse(localStorage.getItem('commaScienceArena.nick')); return typeof nick==='string'?nick.slice(0,10):''; } catch {return ''}
  }
  function collectionLink(){
    const link=element('a','sr-btn sr-minor','車票圖鑑');
    link.href=base?'tickets.html':'../tickets.html';link.style.textDecoration='none';return link;
  }
  const prefix = 'commaScienceArena.rail.ticket.', volatile = new Map();
  const isLane = k => ['bio', 'phy', 'earth', 'hub'].includes(k);
  const label = t => t.sample ? '樣票' : t.won ? '通關' : '挑戰';
  const prettyTime = n => {
    const d = new Date(n);
    const z = x => String(x).padStart(2, '0');
    return d.getFullYear() + '.' + z(d.getMonth()+1) + '.' + z(d.getDate()) + '  ' + z(d.getHours()) + ':' + z(d.getMinutes());
  };
  function element(tag, cls, text) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function button(text, handler, cls = 'sr-btn') {
    const b = element('button', cls, text);
    b.type = 'button'; b.addEventListener('click', handler);
    return b;
  }
  function identity() {
    const q = new URLSearchParams(location.search);
    const hero = window.SciHeroes?.map[doc.documentElement.getAttribute('data-hero')];
    const node = q.get('node') || '';
    if (node === 'boss-final' || q.get('lane') === 'boss') {
      return { id:'boss-final', name:'段考總複習', lane:'hub', code:'EX' };
    }
    const unit = q.get('topic');
    const found = stops.get(unit) || stops.get(node);
    if (found) return {...found};
    // A newly added unit can still issue a ticket before its art is drawn.
    const live = window.SciArena?.INDEX[unit];
    if (live && isLane(live.lane)) return {id:live.id, name:live.name, lane:live.lane, code:lines[live.lane][2]+'+'};
    const tower = /^(bio|phy|earth)-([12])$/.exec(node);
    if (tower) {
      const [,,no] = tower, lane = tower[1];
      return {id:node, lane, code:lines[lane][2]+'T'+no, name:lines[lane][5]+' '+no};
    }
    const lane = isLane(q.get('lane')) && q.get('lane') !== 'hub' ? q.get('lane') : hero?.laneKey || 'phy';
    return {id:'duel-'+lane, lane, code:lines[lane][2]+'00', name:lines[lane][0]+'自由對戰'};
  }
  function issue(won) {
    const at = Date.now();
    const suffix = window.crypto?.randomUUID?.().slice(0, 8) || Math.random().toString(36).slice(2,10);
    const serial = (at.toString(36)+'-'+suffix).toUpperCase();
    const t = {...identity(), at, serial, won, hero:byId('meImg').alt,
      grade:byId('gradeImg').alt, acc:byId('stAcc').textContent,
      combo:byId('stCombo').textContent, secs:byId('stTime').textContent};
    try { localStorage.setItem(prefix+serial, JSON.stringify(t)); }
    catch { volatile.set(serial, t); }
    return t;
  }
  function tickets() {
    const data = new Map(volatile);
    try {
      for (let i=0, n=localStorage.length; i<n; i++) {
        const k = localStorage.key(i);
        if (!k?.startsWith(prefix)) continue;
        try {
          const t = JSON.parse(localStorage.getItem(k));
          if (t && typeof t.serial==='string' && k===prefix+t.serial && !t.sample &&
              typeof t.won==='boolean' && Number.isFinite(t.at) && isLane(t.lane) &&
              ['id','code','name','acc','grade','hero','combo','secs'].every(key=>typeof t[key]==='string')) data.set(t.serial, t);
        } catch { /* A single unreadable entry must not hide the others. */ }
      }
    } catch { /* Storage disabled. */ }
    return [...data.values()].sort((a,b)=>b.at-a.at);
  }
  // Each local bundle contains one WebP as data URI. This keeps file:// exports
  // origin-clean, without loading every station into a battle page.
  const cache = new Map();
  const source = window.SciRailImages = window.SciRailImages || Object.create(null);
  function art(key) {
    if (cache.has(key)) return cache.get(key);
    const promise = new Promise(resolve => {
      if (typeof Image==='undefined') { resolve(null); return; }
      const img = new Image();
      img.onload=()=>resolve(img); img.onerror=()=>resolve(null);
      /* 圖鑑檔走 source[key]（內嵌 data URI），正式站走真實檔案。
       * 兩邊都留著 —— 這支程式也可能被離線圖鑑引用。 */
      img.src = source[key] || base+key+'.webp';
    });
    cache.set(key,promise);
    promise.then(img=>{if (!img) cache.delete(key)});
    return promise;
  }
  function faceKey(t) { return collection.has(t?.id) ? t.id : 'pass-hub'; }
  function mini(t) {
    const el=element('img','sr-mini'); el.alt='';
    art(faceKey(t)).then(img=>{ if(img) el.src=img.src; else el.hidden=true; });
    return el;
  }
  const style=element('style');
  style.textContent="body.metro{height:auto;overflow-y:auto}\nbody.metro .mwrap{min-width:0}\n#result.on{display:flex;align-items:flex-start;overflow-y:auto;overscroll-behavior:contain}\n#result.on>.card{margin:auto;flex:none}\n.sr-bar,.sr-row,.sr-reward,.sr-btn,.sr-window{font-family:\"PingFang TC\",\"Microsoft JhengHei\",system-ui,sans-serif;box-sizing:border-box;line-height:1.5}\n.sr-bar,.sr-row,.sr-reward{display:flex;align-items:center;gap:14px;width:100%;background:#101d30;color:#edf4ff;padding:10px 15px;border:1px solid #304461;text-align:left;border-radius:12px;font-size:14px}\n.sr-bar{margin-top:16px;background:linear-gradient(115deg,#182543,#101629);color:#e2ebff}\n.sr-bar span{flex:1}\n.sr-window,.sr-window *{box-sizing:border-box}\n.sr-window{background:#091322;color:#f6f4e7;position:fixed;inset:0;margin:auto;max-height:91vh;max-height:91dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #556583;border-radius:20px;width:min(94vw,840px);max-width:96vw;box-shadow:0 22px 85px #0009;padding:0;text-align:left;color-scheme:dark}\n.sr-window::backdrop{background:rgba(1,6,14,.84);backdrop-filter:blur(6px)}\n.sr-content{padding:0 20px 20px}\n.sr-top{display:flex;position:sticky;top:0;z-index:1;background:#091322ef;align-items:center;justify-content:space-between;gap:12px;padding:15px 20px 9px}\n.sr-top h2{font:700 21px/1.5 \"PingFang TC\",\"Microsoft JhengHei\",system-ui;letter-spacing:.04em;margin:0;color:#ffe3a6}\n.sr-note,.sr-empty{color:#bbcadf;margin:5px 0 14px;line-height:1.65;font-size:14px;letter-spacing:0}\n.sr-empty{padding:30px 12px;background:#111f36;border-radius:14px;text-align:center;color:#fff}\n.sr-btn,.sr-row,.sr-reward{cursor:pointer;appearance:none;transition:background-color .2s,border-color .2s}\n.sr-btn{border:1px solid #ffde95;border-radius:10px;background:#ffdf95;color:#241c0b;padding:10px 15px;font-size:14px;font-weight:700;white-space:nowrap}\n.sr-btn:hover{background:#fff0bd}\n.sr-btn:disabled{opacity:.55}\n.sr-minor{background:#16233a;border-color:#324969;color:#e4efff}\n.sr-minor:hover,.sr-minor[aria-pressed=true]{border-color:#fcdc99;color:#ffdf90;background:#2b2c32}\n.sr-row,.sr-reward{background:linear-gradient(115deg,#152740,#0d182c);padding:7px 12px;gap:10px}\n.sr-reward{margin:14px 0 0;border-color:var(--ticket);position:relative;overflow:hidden}\n.sr-row:hover,.sr-reward:hover{border-color:var(--ticket);background:#1d2d48}\n.sr-btn:focus-visible,.sr-row:focus-visible,.sr-reward:focus-visible,.sr-field input:focus-visible{outline:3px solid #92deff;outline-offset:2px}\n.sr-mark,.sr-label{color:var(--ticket);font-weight:700}\n.sr-label{font-size:15px}\n.sr-info{flex:1;display:grid;gap:3px;min-width:0}\n.sr-info small{color:#d0dced;font-size:12px;font-weight:400;line-height:1.5}\n.sr-mark{font-size:15px;white-space:nowrap}\n.sr-mini{width:clamp(86px,18vw,134px);height:auto;display:block}\n.sr-bar .sr-mini,.sr-reward .sr-mini{width:96px}\n.sr-print{display:block;width:100%;aspect-ratio:16/9;height:auto;border-radius:14px;background:#0b1a2f;border:1px solid #38516f}\n.sr-tabs,.sr-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:15px 0 2px}\n.sr-rows{display:grid;gap:9px;margin:12px 0}\n.sr-field{display:flex;flex:auto;align-items:center;gap:10px;color:#c6d9ef;font-size:14px;white-space:nowrap}\n.sr-field input{background:#0e1c31;color:white;border:1px solid #516589;font:inherit;font-size:16px;min-width:0;width:130px;flex:1;border-radius:9px;padding:9px 11px;user-select:text}\n@media(max-width:610px){\n  body.metro .mhead{flex-wrap:wrap;gap:8px;justify-content:center}\n  body.metro .mhead .mt{order:-1;flex:1 0 100%}\n  body.metro .mhead .btn{font-size:13px;padding:11px}\n  .sr-window{width:96vw}.sr-top{padding:11px 12px}.sr-content{padding:0 12px 14px}\n  .sr-bar,.sr-row,.sr-reward{gap:8px;padding:8px;font-size:13px}\n  .sr-bar .sr-mini{display:none}.sr-reward .sr-mini{width:70px}\n  .sr-label{font-size:13px}.sr-info small{font-size:11px}\n  .sr-btn{padding:10px 11px;font-size:13px}\n  .sr-tabs{gap:5px}.sr-tabs .sr-btn{padding:8px 7px}\n  .sr-field{flex-basis:100%}.sr-actions>.sr-btn{flex:1}\n  #result.on{padding:10px}#result.on>.card{padding:17px 13px}\n  #result .card .btn{font-size:14px;padding:13px}\n}\n@keyframes sr-issue{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}\n@keyframes sr-flash{from{left:-50%}to{left:140%}}\n@media(prefers-reduced-motion:no-preference){\n .sr-reward,.sr-print{animation:sr-issue .36s ease-out}\n .sr-reward:after{position:absolute;content:\"\";width:20%;transform:skew(-24deg);background:linear-gradient(90deg,transparent,#fffa,transparent);opacity:.4;top:0;bottom:0;left:-50%;animation:sr-flash .86s ease .3s;pointer-events:none}\n}\n#result .tixget#tixGet{display:none!important}\n.sr-btn{text-decoration:none;text-align:center}\n.sr-bar{flex-wrap:wrap}\n@media(max-width:610px){.sr-bar>span{flex:1 0 100%}.sr-bar .sr-btn{flex:auto}}\n#result .sr-reward{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto;gap:3px 10px;padding:7px 12px 10px}\n#result .sr-reward .sr-mini{grid-column:1 / -1;width:100%;aspect-ratio:16/7;max-height:155px;object-fit:contain}\n#result .sr-reward .sr-info{display:block}#result .sr-reward .sr-info small{display:block}\n#result .sr-reward .sr-label{font-size:14px}\n#result .sr-reward .sr-mark{grid-column:2;align-self:center}\n@media(max-height:720px){#result .sr-reward .sr-mini{max-height:102px}#result .banner{max-width:225px}#result .gradepic{width:88px;height:88px}}\n";
  doc.head.appendChild(style);
  const dialog=element('dialog','sr-window');
  dialog.setAttribute('aria-labelledby','sr-heading');
  doc.body.appendChild(dialog);
  let version=0;
  function panel(title, hint) {
    ++version;
    const head=element('div','sr-top');
    const heading=element('h2','',title); heading.id='sr-heading';
    const close=button('關閉',()=>dialog.close(),'sr-btn sr-minor');
    head.append(heading,close);
    const content=element('div','sr-content');
    content.append(element('p','sr-note',hint));
    dialog.replaceChildren(head,content);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0; close.focus({preventScroll:true});
    return content;
  }
  dialog.addEventListener('click', e=>{
    if (e.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
  });

  function wallet() {
    const list=tickets();
    const unique=filter=>new Set(list.filter(t=>stops.has(t.id)&&filter(t)).map(t=>t.id)).size;
    const content=panel('我的車票', '共 '+list.length+' 張　到訪 '+unique(()=>true)+' / '+stops.size+' 站　通關 '+unique(t=>t.won)+' 站');
    const nav=element('div','sr-tabs'), rows=element('div','sr-rows');
    content.append(nav,rows);
    if(!byId('shelf')) content.append(collectionLink());
    function choose(key) {
      for (const b of nav.children) if(b.tagName==='BUTTON') b.setAttribute('aria-pressed',String(b.dataset.lane===key));
      const items=list.filter(t=>!key||t.lane===key);
      rows.replaceChildren();
      if (!items.length) {
        rows.append(element('p','sr-empty',list.length?'這條線還沒有車票。':'挑一站完成對戰，就能收到第一張車票。'));
        return;
      }
      let offset=0;
      function next() {
        const slice=items.slice(offset,offset+20); offset+=slice.length;
        for(const t of slice) {
          const b=button('',()=>show(t),'sr-row');
          b.style.setProperty('--ticket',lines[t.lane][3]);
          const info=element('span','sr-info');
          info.append(element('span','sr-label',t.code+'　'+t.name),element('small','',prettyTime(t.at)+'　'+t.hero+'　'+t.acc));
          b.append(mini(t),info,element('span','sr-mark',label(t)+' ›'));
          rows.append(b);
        }
        if(offset<items.length) {
          const more=button('再看 '+Math.min(20,items.length-offset)+' 張',()=>{more.remove();next()});
          rows.append(more);
        }
      }
      next();
    }
    for (const key of ['',...Object.keys(lines)]) {
      const b=button(key?lines[key][0]:'全部',()=>choose(key),'sr-btn sr-minor');
      b.dataset.lane=key; nav.append(b);
    }
    choose('');
    content.append(element('p','sr-note',volatile.size?'有車票暫時無法儲存，請先下載圖片。':'車票保存在目前瀏覽器，清除網站資料前請先下載。'));
  }

  function show(t) {
    const sample=!!t.sample;
    const content=panel(sample?'製作紀念樣票':label(t)+'紀念票',
      sample?'樣票只供預覽，完成一場對戰就能收藏正式車票。':
      volatile.has(t.serial)?'本場無法寫入票夾，離開前請先下載圖片。':'已收進我的車票。重玩同一站也會獲得新票號。');
    const token=version;
    const canvas=element('canvas','sr-print'); canvas.width=1600; canvas.height=900;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',[lines[t.lane][0],t.name,label(t),sample?'樣票':t.grade+' 級，正確率 '+t.acc+'，最高連擊 '+t.combo+'，歷時 '+t.secs].join('，'));
    const action=element('div','sr-actions'), field=element('label','sr-field','持票人');
    const nick=element('input'); nick.maxLength=10; nick.value=getNick(); nick.placeholder=t.hero||'科學旅人'; nick.autocomplete='off';
    field.append(nick);
    if(!sample)nick.addEventListener('change',()=>{
      const v=nick.value.trim().slice(0,10);
      try { if(legacy) legacy.setNick(v); else localStorage.setItem('commaScienceArena.nick',JSON.stringify(v)); } catch {}
      if(byId('nick')) byId('nick').value=v;
    });
    const save=button('下載車票 PNG',()=>{
      const link=element('a');
      link.download='科學列車-'+t.code+'-'+t.name+'-'+(sample?'樣票':t.serial)+'.png';
      link.href=canvas.toDataURL('image/png'); content.append(link); link.click(); link.remove();
    });
    save.disabled=true;
    action.append(field,save);
    if(!sample) { action.append(button('我的車票',wallet,'sr-btn sr-minor')); if(!byId('shelf'))action.append(collectionLink()); }
    content.append(canvas,action);
    art(faceKey(t)).then(face=>{
      if (token!==version) return;
      const refresh=()=>paint(canvas,t,nick.value.trim()||t.hero||'科學旅人',face);
      refresh(); nick.addEventListener('input',refresh); save.disabled=false;
      if(!face) content.append(element('p','sr-note','部分圖檔未載入，票號與成績仍會保留。'));
    });
  }
  function preview(id) {
    const stop=collection.get(id);
    if (stop) show({...stop,sample:true,at:Date.now(),hero:'科學旅人'});
  }
    function paint(canvas, t, name, face) {
    const ctx=canvas.getContext('2d');
    const [,train,,accent,glow]=lines[t.lane];
    const base='#07121f', white='#fff6de', muted='#c3d3e5';
    const grad=ctx.createLinearGradient(0,0,1600,900);
    grad.addColorStop(0,glow); grad.addColorStop(0.64,base); grad.addColorStop(1,'#101d32');
    ctx.fillStyle=grad; ctx.fillRect(0,0,1600,900);
    function text(word,x,y,size,color,max,width=600,align='left') {
      ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=color;
      ctx.font=width+' '+size+'px "PingFang TC","Microsoft JhengHei",system-ui,sans-serif';
      ctx.fillText(String(word),x,y,max);
    }
    if (face) ctx.drawImage(face,0,0,1600,700);
    if(!face || !collection.has(t.id)) {
      ctx.fillStyle='rgba(6,15,27,.88)';ctx.fillRect(45,208,1510,284);
      text(t.code+'   /   '+train,800,294,38,accent,1380,600,'center');
      text(t.name,800,396,76,white,1380,700,'center');
    }
    ctx.fillStyle=accent; ctx.fillRect(60,682,1480,2);
    const score=t.sample?['—','—','—','—']:[t.grade,t.acc,t.combo,t.secs];
    const fields=[['持票人',name,66,330],['評級',score[0],434,118],['正確率',score[1],595,155],
                  ['連擊',score[2],783,108],['時間',score[3],932,150]];
    for(const [k,v,x,len] of fields) {
      text(k,x,729,24,muted,len,500); text(v,x,779,42,white,len,700);
    }
    text(t.sample?'樣票  /  僅供預覽':'NO. '+t.serial,65,851,26,accent,425);
    text(prettyTime(t.at),540,851,26,muted,315,500);
    text(t.sample?'科學列車':'出戰  '+t.hero,932,851,26,muted,345);
    const ink=t.sample?muted:t.won?'#ffdf8e':accent;
    ctx.save(); ctx.translate(1396,785);ctx.rotate(-0.10);
    ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.strokeRect(-135,-60,270,120);
    ctx.lineWidth=1.5;ctx.strokeRect(-126,-51,252,102);
    text(label(t),0,-12,50,ink,230,800,'center');
    text(t.sample?'S A M P L E':t.won?'C L E A R':'C H A L L E N G E',0,30,18,ink,224,700,'center');
    ctx.restore();
  }


  window.SciRail=Object.freeze({preview,wallet,records:tickets,viewReceipt:serial=>{const t=tickets().find(t=>t.serial===serial);if(t)show(t)}});
  const result=byId('result');
  if (result) {
    let issued=false, reward;
    function settle(){
      if (!result.classList.contains('on')) {
        issued=false; reward?.remove(); reward=null; return;
      }
      if (result.dataset.practice==='true') return;
      const verdict=byId('verdictImg').alt;
      if (issued || !['VICTORY','DEFEAT'].includes(verdict)) return;
      issued=true;
      const t=issue(verdict==='VICTORY');
      if (t.won && stops.has(t.id) && legacy && !legacy.get(t.id)) legacy.award(t.id);
      // Only the per-round ticket is shown. Existing first-clear data remains untouched.
      if(byId('tixGet')) byId('tixGet').hidden=true;
      reward=button('',()=>show(t),'sr-reward');
      reward.setAttribute('aria-label',t.name+'，獲得一張'+label(t)+'票，點開查看');
      reward.style.setProperty('--ticket',lines[t.lane][3]);
      const info=element('span','sr-info');
      info.append(element('span','sr-label',t.code+'　'+t.name),element('small','',volatile.has(t.serial)?'無法存入票夾，請下載':label(t)+'票已入票夾 · 點開查看'));
      reward.append(mini(t),info,element('span','sr-mark','+1 ›'));
      byId('verdict').after(reward); result.scrollTop=0;
    }
    new MutationObserver(settle).observe(result,{attributes:true,attributeFilter:['class']});
    settle();
  }
  if (byId('board') && doc.body.classList.contains('metro')) {
    const bar=element('div','sr-bar');
    const open=button('',wallet,'sr-btn');
    const update=()=>{open.textContent='我的車票　'+tickets().length+' 張 ›'};
    bar.append(mini(null),element('span','','每場結算獲得一張車票，贏了再蓋通關章。'),open);
    if(!doc.querySelector('a[href="tickets.html"]')) bar.append(collectionLink());
    byId('board').before(bar); update();
    window.addEventListener('pageshow',update);
    window.addEventListener('storage',update);
  }
})();
