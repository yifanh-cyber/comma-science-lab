/* 科學路網 • 原創配樂 67。僅觀察頁面狀態，不改題庫、計時、進度或獎勵。 */
(() => {
  'use strict';
  if (document.getElementById('railSound')) return;
  const $ = sel => document.querySelector(sel);
  const embedded = document.getElementById('railSongs');
  const page = embedded ? 'viewer' : (location.pathname.split('/').pop().split('.')[0] || 'index');
  const songs = {
    depart: ['浮島始發站', '首頁與探索'], study: ['星光自習室', '星圖與練習'],
    battle: ['軌道追擊', '一般戰鬥'], boss: ['終焉引擎', '魔王戰']
  };
  const prefsKey = embedded?'scienceRail.sound.demo.v1':'scienceRail.sound.v1', posKey = prefsKey + '.offset';
  const trial = !!window.SciBoss?.trial || (page === 'battle' && new URLSearchParams(location.search).get('trial') === '1');
  function read(key, session) {
    try { return JSON.parse((session ? sessionStorage : localStorage).getItem(key)) || {}; }
    catch (_) { return {}; }
  }
  function save(key, obj, session) {
    if (trial) return;
    try { (session ? sessionStorage : localStorage).setItem(key, JSON.stringify(obj)); } catch (_) {}
  }
  const pref = read(prefsKey);
  let enabled = pref.enabled !== false, volume = Number.isFinite(pref.volume) ? Math.max(1, Math.min(100, pref.volume)) : 31;
  let sfx = pref.sfx !== false;
  const setPrefs = () => save(prefsKey, { enabled, volume, sfx });
  const fx = window.SciSfx;
  if (fx) fx.toggle(sfx);
  const seen = read(posKey, true);
  let offsets = seen.time > Date.now() - 3600000 && seen.pos && typeof seen.pos === 'object' ? seen.pos : {};
  const host = document.createElement('span');
  host.id = 'railSound';
  host.style.cssText = 'display:inline-flex;align-items:center;vertical-align:middle;flex:0 0 auto;line-height:1;letter-spacing:0;position:relative;z-index:5';
  const ui = host.attachShadow({mode:'open'});
  const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5"/><ellipse cx="18" cy="15.5" rx="3" ry="2.5"/><path class="slash" d="M3 3l18 18"/></svg>';
  ui.innerHTML = `<style>
    *{box-sizing:border-box;font:inherit;line-height:1.35;letter-spacing:normal;text-transform:none}
    button,select,input{cursor:pointer;touch-action:manipulation}
    button,select{color:#e9f4ff;border:1px solid #3a5573;border-radius:9px;background:#122740}
    button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #f9d488;outline-offset:2px}
    button:hover,select:hover{border-color:#ffd88e}
    #main,#panel{font:600 14px/1.4 system-ui,"PingFang TC","Microsoft JhengHei",sans-serif;text-shadow:none}
    #main{white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 11px;height:34px;min-width:34px;font-size:13px;box-shadow:inset 0 1px #ffffff0a;background:linear-gradient(140deg,#203144,#101d31);border-color:#c9ac715e;color:#ffdda2;border-radius:18px}
    #main:not(.wide){padding:0;width:34px;height:32px}
    #main:not(.wide) b,#main:not(.off) .slash,#main.live svg,#main:not(.live) .bars{display:none}
    #main.live{color:#73edcf;border-color:#57ddbd85;background:#103431}
    #main.off{color:#bfd0e6;border-color:#7490a9a6}
    #main:hover{border-color:#ffda90}
    svg{display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round;width:18px;height:18px}
    .bars{display:flex;gap:2px;height:16px;align-items:center}
    i{width:2px;border-radius:2px;background:currentColor;height:70%;animation:vu 860ms ease-in-out infinite alternate}
    i:nth-child(2){height:100%;animation-delay:-.5s}i:nth-child(3){height:48%;animation-delay:-.3s}i:nth-child(4){height:79%;animation-delay:-.7s}
    @keyframes vu{0%{transform:scaleY(.32)}65%{transform:scaleY(1)}100%{transform:scaleY(.5)}}
    @media(prefers-reduced-motion:reduce){i{animation:none}}
    #panel{position:fixed;z-index:2147483640;inset:auto;margin:0;max-height:calc(100dvh - 20px);overflow:auto;width:min(302px,calc(100vw - 20px));color:#e9f2ff;background:linear-gradient(145deg,#122c43,#091527 72%);padding:15px 17px 16px;border:1px solid #526683;border-radius:15px;box-shadow:0 16px 53px #01061094;text-align:left;color-scheme:dark}
    [hidden]{display:none!important}
    .row{display:flex;align-items:center;justify-content:space-between;gap:8px}
    #status{color:#8eecd8;font-size:13px;font-weight:600}
    #current{font-size:19px;letter-spacing:.05em;display:block;color:#ffe1aa;margin:0 0 13px}
    #close{font:400 22px/1 system-ui;width:32px;height:32px;background:transparent;border:none;color:#c7d6e9}
    #panel button:not(#close){font-size:13px;min-width:65px;padding:7px 12px}
    #panel button[aria-pressed=true]{background:#164038;color:#a1f8dc;border-color:#327769}
    select{display:block;width:100%;font-weight:500;font-size:14px;padding:8px 6px;margin:12px 0}
    input{accent-color:#81efd2;display:block;width:100%;margin:5px 0 0;height:23px}
    label,output,.caption{color:#bccee4;font-weight:500;font-size:13px}
    .fx{margin-top:10px;border-top:1px solid #364b63;padding-top:12px}
    .caption{font-size:12px;margin-top:11px;line-height:1.55}
    @media(max-width:650px){#main.wide:not(.home):not(.quiz){padding:0;width:34px}#main.wide:not(.home):not(.quiz) b{display:none}}
    @media(max-width:525px){#main.quiz{padding:0;width:34px}#main.quiz b{display:none}}
  </style>
  <button id="main" type="button" aria-expanded="false" aria-controls="panel">${icon}<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>音樂</b></button>
  <div id="panel" popover="manual" role="group" aria-label="配樂設定" hidden>
    <div class="row"><span id="status" role="status"></span><button type="button" id="close" aria-label="收起音樂設定">×</button></div>
    <strong id="current"></strong>
    <div class="row">背景音樂<button type="button" id="play"></button></div>
    <select id="pick" aria-label="選擇配樂"><option value="">跟隨場景</option>${Object.entries(songs).map(([key,[name,scene]])=>'<option value="'+key+'">'+name+' · '+scene+'</option>').join('')}</select>
    <div class="row"><label for="gain">音樂音量</label><output for="gain" id="pct"></output></div>
    <input type="range" id="gain" min="1" max="100" step="1">
    <div class="row fx" ${fx?'':'hidden'}>遊戲音效<button type="button" id="effects"></button></div>
    <div class="caption" ${!trial && !embedded?'hidden':''}>${trial?'本場是試戰，聲音設定不會存檔。':'選擇曲目即可試聽。跟隨場景會播放自習曲。'}</div>
  </div>`;
  const get = id => ui.getElementById(id);
  const main=get('main'), panel=get('panel'), gain=get('gain'), pick=get('pick');
  let ctx, voice=null, channel, version=0, activated=false, pageGone=false, otherTab=false;
  let mode='', liveCombat=false, status='', song='', bank, loading=false;
  let cacheKey, cached, requested;
  const active = () => !pageGone && !document.hidden && enabled && activated && !otherTab;
  const selected = () => pick.value || mode;
  const isLive = () => !!voice && (!ctx || ctx.state==='running');
  function render() {
    const live = isLive();
    main.classList.toggle('live',live);
    main.classList.toggle('off',!enabled);
    const title = live ? (liveCombat?'關閉音樂':'音樂設定')+' · '+songs[song][0] : status || (loading?'正在載入配樂':'播放音樂');
    main.title=title;
    main.setAttribute('aria-label',title);
    main.querySelector('b').textContent=live?'播放中':(enabled?'音樂':'音樂已關');
    get('status').textContent = status || (loading?'載入配樂中…':live?'正在播放':!enabled?'音樂已關閉':otherTab?'其他分頁播放中':'按播放開始');
    get('current').textContent = songs[selected()][0];
    get('play').textContent = (live||loading)?'關閉':'播放';
    get('play').setAttribute('aria-pressed',String(live));
    gain.value=String(volume);
    get('pct').textContent=volume+'%';
    get('effects').textContent=sfx?'開啟中':'已關閉';
    get('effects').setAttribute('aria-pressed',String(sfx));
  }
  function position() {
    if (panel.hidden) return;
    const box=main.getBoundingClientRect(), w=panel.offsetWidth,h=panel.offsetHeight;
    panel.style.left=Math.max(10,Math.min(innerWidth-w-10,box.right-w))+'px';
    panel.style.top=Math.max(10,Math.min(innerHeight-h-10,box.bottom+h+10>innerHeight && box.top>=h+12?box.top-h-7:box.bottom+7))+'px';
  }
  function close(focus=false) {
    if (panel.hidden) return;
    if (panel.hidePopover && panel.matches(':popover-open')) panel.hidePopover();
    panel.hidden=true;
    main.setAttribute('aria-expanded','false');
    if (focus) main.focus({preventScroll:true});
  }
  function open() {
    panel.hidden=false;
    if (panel.showPopover) panel.showPopover();
    main.setAttribute('aria-expanded','true');
    position();
  }
  function scene() {
    let parent, before, wide=false;
    const modal=$('dialog#dialog[open],dialog#overlay[open]');
    liveCombat=false;
    mode=['daily','viewer','stars'].includes(page)?'study':'depart';
    if (page==='battle') {
      if ($('#result.on')) {
        parent=$('#resultLane') || $('#result .honors');
        mode=$('#verdictImg')?.alt==='VICTORY'?'depart':'study';
      } else if ($('#brief:not([hidden])')) {
        parent=$('#brief .bb-heading') || $('#brief .brief-row');
        mode=window.SciBoss?'boss':'study';
      } else {
        liveCombat=true;
        parent=$('#stage .topbar');
        mode=window.SciBoss?'boss':'battle';
      }
    } else if (modal) {
      before=modal.querySelector('#close');
      parent=before?.parentElement;
    } else if (page==='viewer') {
      parent=$('.topline .top .row'); wide=true;
    } else if (page==='index') {
      parent=document.body;wide=true;
      host.style.cssText+=';position:absolute;right:max(16px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top))';
    } else {
      parent=page==='tickets'?$('#albumTitle'):page==='metro'?$('#journey'):['daily','stars'].includes(page)?$('header .brand'):$('header h1');
      wide=['beast','forge','select','metro'].includes(page);
      if(page==='metro') {host.style.position='absolute';host.style.top='11px';host.style.right='3%';}
    }
    if (!parent) parent=document.body;
    if (host.parentElement!==parent) {
      close();
      parent.insertBefore(host,before || null);
      host.style.marginInlineStart=['daily','stars','viewer','index','metro'].includes(page)||liveCombat||modal?'0':'6px';
      main.classList.toggle('wide',wide);
      main.classList.toggle('quiz',page==='viewer');
      main.classList.toggle('home',page==='index');
    }
    if (liveCombat) main.removeAttribute('aria-expanded');
    else main.setAttribute('aria-expanded',String(!panel.hidden));
    update();
  }
  function level() {
    const damping=page==='battle' && !liveCombat && $('#result.on') ? .65 : 1;
    return (volume/100)*damping;
  }
  function mix(v,to,ms) {
    if (v.audio) { v.audio.volume=to; return; }
    const t=ctx.currentTime, param=v.amp.gain;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value,t);
    param.linearRampToValueAtTime(to,t+ms/1000);
  }
  function stop(ms=0) {
    const old=voice;voice=null;
    if (!old) return;
    if (old.audio) { offsets[old.key]=old.audio.currentTime;old.audio.pause(); }
    else {
      offsets[old.key]=(ctx.currentTime-old.start+old.offset)%old.node.buffer.duration;
      mix(old,0,ms);
      old.node.stop(ctx.currentTime+ms/1000);
    }
  }
  function suspend() {
    version++;loading=false;stop();status='';
    if (ctx?.state==='running') ctx.suspend().catch(()=>{});
    render();
  }
  function claim() {
    otherTab=false;
    if(channel) channel.postMessage('playing');
  }
  try {
    channel=new BroadcastChannel('scienceRail.audio.channel');
    channel.onmessage=e=>{
      if (e.data==='playing' && (voice||loading||activated)) {otherTab=true; suspend();}
    };
  } catch (_) {}
  async function load(key) {
    if (cached && cacheKey===key) return cached;
    let bytes;
    if (embedded) {
      if (!bank) bank=JSON.parse(embedded.textContent);
      const raw=atob(bank[key]);
      const buf=new Uint8Array(raw.length);
      for (let i=0;i<raw.length;i++) buf[i]=raw.charCodeAt(i);
      bytes=buf.buffer;
    } else {
      const response=await fetch('assets/audio/rail/'+key+'.mp3?v=67');
      if (!response.ok) throw new Error('mp3');
      bytes=await response.arrayBuffer();
    }
    const decoded=await ctx.decodeAudioData(bytes);
    if (selected()===key) {cacheKey=key;cached=decoded;}
    return decoded;
  }
  async function update() {
    const key=selected();
    if (!active()) { version++;loading=false;stop(105);render();return; }
    if (loading && requested===key) { render();return; }
    if (song===key && isLive()) { version++;loading=false;mix(voice,level(),110);render();return; }
    requested=key;
    const id=++version;
    status='';loading=true;render();
    let audio;
    try {
      const AC=window.AudioContext||window.webkitAudioContext;
      const useElement=!AC || (!embedded && location.protocol==='file:');
      let buffer;
      if (!useElement) {
        if (!ctx) {
          ctx=new AC();
          ctx.onstatechange=()=>{render();};
        }
        if (ctx.state!=='running') {
          await Promise.race([ctx.resume(),new Promise(resolve=>setTimeout(resolve,1400))]);
          if(ctx.state!=='running') throw new Error('resume');
        }
        if (id!==version || !active()) return;
        buffer=await load(key);
      } else {
        if (embedded && !bank) bank=JSON.parse(embedded.textContent);
        audio=new Audio(embedded?'data:audio/mpeg;base64,'+bank[key]:'assets/audio/rail/'+key+'.mp3');
        audio.loop=true;audio.volume=level();
        await audio.play();
      }
      if (id!==version || !active() || selected()!==key) {audio?.pause();return;}
      stop(370);
      const offset=Number.isFinite(offsets[key])?Math.max(0,offsets[key]):0;
      if (audio) {
        if (offset && audio.duration) audio.currentTime=offset%audio.duration;
        voice={key,audio};
      } else {
        const node=ctx.createBufferSource(),amp=ctx.createGain();
        node.buffer=buffer;node.loop=true;node.connect(amp);amp.connect(ctx.destination);
        amp.gain.value=0;
        node.onended=()=>{node.disconnect();amp.disconnect();};
        const start=ctx.currentTime;
        node.start(start,offset%buffer.duration);
        voice={node,amp,key,start,offset};
        mix(voice,level(),350);
      }
      song=key;claim();
    } catch (err) {
      audio?.pause();
      if(id!==version) return;
      stop();activated=false;
      status=(err.name==='NotAllowedError'||err.message==='resume')?'點一下播放音樂':'配樂載入失敗，點一下重試';
    } finally {if (id===version){loading=false;render();position();}}
  }
  function play() {
    enabled=true;activated=true;otherTab=false;status='';
    update();
  }
  function toggle() {
    if ((isLive()||loading)&&!otherTab) {enabled=false;status='';update();}
    else play();
    setPrefs();
  }
  main.onclick=()=>{
    if (liveCombat) { toggle(); return; }
    if (!panel.hidden) {close();return;}
    if (!isLive()&&!loading) {play();setPrefs();}
    open();
  };
  get('play').onclick=toggle;
  pick.onchange=()=>{play();setPrefs();};
  get('effects').onclick=()=>{sfx=!sfx;fx?.toggle(sfx);setPrefs();render();};
  gain.oninput=()=>{
    volume=Number(gain.value);
    if(voice) mix(voice,level(),65);
    render();
  };
  gain.onchange=setPrefs;
  get('close').onclick=()=>close(true);
  ui.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape' && !panel.hidden) {e.preventDefault();close(true);}
  });
  document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(host))close();},true);
  document.addEventListener('focusin',e=>{if(!e.composedPath().includes(host))close();},true);
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,true);
  document.addEventListener('click',e=>{
    if(!e.isTrusted || e.composedPath().includes(host) || !enabled || isLive())return;
    if (loading) {if(ctx?.state==='suspended') ctx.resume().catch(()=>{});return;}
    if (!e.target.closest('button,a,[role="button"]')) return;
    if (!activated && page==='viewer') return;
    if (e.target.closest('a[href]') && !e.target.closest('a[href^="#"]')) {
      if (!embedded) save(posKey,{time:Date.now(),pos:offsets,on:true},true);
      return;
    }
    play();
  },true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) suspend();
    else if(active()) update();
  });
  window.addEventListener('pagehide',()=>{
    pageGone=true;suspend();
    if (activated && !otherTab) save(posKey,{time:Date.now(),pos:offsets,on:enabled},true);
  });
  window.addEventListener('pageshow',e=>{
    if (e.persisted) {
      pageGone=false;
      const p=read(prefsKey), last=read(posKey,true);
      if (!trial) {
        enabled=p.enabled!==false;
        if (Number.isFinite(p.volume)) volume=Math.min(100,Math.max(1,p.volume));
        sfx=p.sfx!==false;if (fx) fx.toggle(sfx);
      }
      if(last.pos && typeof last.pos==='object') offsets=last.pos;
      scene();
    }
  });
  window.addEventListener('storage',e=>{
    if (e.key!==prefsKey||trial) return;
    const p=read(prefsKey);
    if (Number.isFinite(p.volume)) volume=Math.min(100,Math.max(1,p.volume));
    sfx=p.sfx!==false;if(fx) fx.toggle(sfx);
    if(p.enabled===false) {enabled=false;suspend();}
    else {enabled=true;if(voice) mix(voice,level(),65);render();}
  });
  if (page==='index') {
    const style=document.createElement('style');
    style.textContent='@media(max-width:720px),(max-height:720px){body.home .hwrap{padding-top:max(60px,calc(env(safe-area-inset-top) + 46px))}}';
    document.head.append(style);
  }
  if (page==='stars'||page==='daily') {
    const compact=document.createElement('style');
    compact.textContent=page==='stars'?
      '@media(max-width:425px),(min-width:920px) and (max-width:1070px){header .brand>svg{display:none}header .brand{gap:4px}} @media(max-width:355px){header{column-gap:4px}header .back{font-size:12px}header .brand h1{font-size:17px}}':
      '@media(max-width:400px){header .brand{gap:4px}header .top{gap:4px}#wallet svg{display:none}header .brand h1{font-size:15px;letter-spacing:0}}';
    document.head.append(compact);
  }
  if (!embedded && enabled && seen.on && seen.time>Date.now()-120000) activated=true;
  scene();
  const observer=new MutationObserver(scene);
  for(const el of document.querySelectorAll('#brief,#result,dialog#dialog,dialog#overlay')) {
    observer.observe(el,{attributes:true,attributeFilter:['open','hidden','class']});
  }
})();
