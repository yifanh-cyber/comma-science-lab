/* 終點站的五位守關者。圖鑑可以先看外觀，勝場及稱號只認正式討伐。 */
(() => {
  'use strict';
  const KEY='commaScienceArena.boss.v1';
  const beasts=[
    ['thunder','雷核巨鉗','破雷者','電流沿著甲殼流向雙鉗。當核心由藍轉金，八道電弧會一起放電。','#66caff','67,172,255'],
    ['life','噬日花皇','森境守望者','沉睡的花苞從地下吸取水分。一旦盛開，整座車站都會被藤蔓纏住。','#f89b6c','252,122,47'],
    ['element','幻晶魔導','幻晶解讀者','每顆碎晶都能折射光線。魔導師展開晶翼時，只有胸前的核心不會移動。','#dc91ff','196,94,255'],
    ['titan','熔岩巨像','熔岩征服者','外殼冷卻成黑色岩石，底下的熔岩仍在流動。石甲碎裂時，小心那雙火拳。','#ff9053','255,102,35'],
    ['storm','風眼靈鷲','追風者','牠把雷雲藏在羽翼下。風眼裡的平靜，只是下一陣狂風的前奏。','#7eeaff','91,213,255']
  ].map(([key,name,title,story,color,rgb],i)=>({key,name,title,story,color,rgb,number:'0'+(i+1)}));
  const phases=['normal','rage','final'], names=['初始','狂暴','終極'];
  const src=(b,i)=>'assets/img/bossform/'+b.key+'-'+phases[i]+'.webp';
  const byKey=k=>beasts.find(b=>b.key===k);
  let local=null;
  function state(){
    let s=local;
    if (!s) try{s=JSON.parse(localStorage.getItem(KEY));}catch{}
    const wins={};
    for(const {key} of beasts){
      const n=s?.wins?.[key];
      if(Number.isSafeInteger(n)&&n>0) wins[key]=n;
    }
    return {wins,last:byKey(s?.last)?.key||null};
  }
  function award(b){
    const s=state(),fresh=!s.wins[b.key];
    s.wins[b.key]=(s.wins[b.key]||0)+1;
    s.last=b.key;
    try{localStorage.setItem(KEY,JSON.stringify(s));local=null;}catch{local=s;}
    return {fresh,n:s.wins[b.key],temporary:!!local};
  }
  function eligible(map){
    // 舊主線 40 站與 6 座塔各自保留通關資格，新增站不更動門檻。
    const lanes=['bio','phy','earth'];
    const ids=map ? lanes.flatMap(k=>[k+'-1',k+'-2'])
      : window.SciStations ? SciStations.LIST.filter(t=>!t.fresh).map(t=>t.id)
      : lanes.flatMap(k=>SciArena.byLane(k).map(t=>t.id));
    return ids.length===(map?6:40) && ids.every(id=>SciGear.towerState(id)==='won');
  }
  function pick(){
    const s=state();
    return beasts.find(b=>!s.wins[b.key])||beasts[(beasts.findIndex(b=>b.key===s.last)+1)%beasts.length];
  }
  const params=new URLSearchParams(location.search);
  // 從推塔地圖開圖鑑時也算推塔路線，否則兩邊都通關的人會被送回路網。
  const mapRoute=params.get('lane')==='boss'||/\/map\.html$/.test(location.pathname);
  const count=()=>Object.keys(state().wins).length;
  const badge='<svg viewBox="0 0 28 26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M2 6l7 5 5-9 5 9 7-5-3.5 14h-17zM6 24h16M5 16h18"/><path fill="currentColor" stroke="none" d="M14 8l2.5 4-2.5 3-2.5-3z"/></svg>';
  let updateOpenBook;
  function refresh(){
    for (const b of document.querySelectorAll('.boss-open')) b.innerHTML=badge+'魔王圖鑑 <small>'+count()+' / 5</small>';
    updateOpenBook?.();
  }
  function open(key){
    let selected=byKey(key)||byKey(state().last)||pick(),step=2;
    const d=document.createElement('dialog');
    d.className='bcodex';d.setAttribute('aria-labelledby','codexTitle');
    d.innerHTML='<div class="bc-top"><h2 id="codexTitle">'+badge+'魔王圖鑑</h2><span>已收藏 '+count()+' / 5</span><button type="button" aria-label="關閉圖鑑">×</button></div>'+
      '<div class="bc-record"><div class="bc-view"><img alt=""><div></div></div><div class="bc-info"><small></small><h3></h3><p></p><div class="bc-title"></div><div class="bc-actions"><a class="bc-play"></a><a class="bc-alt"></a></div><div class="bc-tip"></div></div></div><div class="bc-list"></div>';
    const $=s=>d.querySelector(s);
    $('.bc-top button').onclick=()=>d.close();
    const add=(place,html,fn)=>{
      const btn=document.createElement('button');btn.type='button';btn.innerHTML=html;btn.onclick=fn;$(place).append(btn);return btn;
    };
    const fields=names.map((name,i)=>add('.bc-view div',name,()=>{step=i;paint();}));
    const card=beasts.map(b=>add('.bc-list','<img src="'+src(b,2)+'" alt=""><span>'+b.name+'</span><small>'+(state().wins[b.key]?'已收藏':'未收錄')+'</small>',()=>{selected=b;paint();}));
    function paint(){
      const b=selected, n=state().wins[b.key];
      d.style.setProperty('--boss-rgb',b.rgb);
      $('.bc-view img').src=src(b,step);$('.bc-view img').alt=b.name+'・'+names[step];
      $('.bc-info small').textContent='NO. '+b.number+'　'+(n?'已擊敗 '+n+' 次':'尚未擊敗');
      $('.bc-info h3').textContent=b.name;
      $('.bc-info p').textContent=b.story;
      $('.bc-title').textContent=(n?'獲得稱號　':'首勝稱號　')+b.title;
      const road=eligible(false), tower=eligible(true), unlocked=road||tower;
      const practice=!unlocked||!!window.SciBoss?.trial;
      const start=(link,trial)=>{
        const viaMap=trial?mapRoute:tower&&(mapRoute||!road);
        const search=new URLSearchParams(viaMap?'lane=boss':'node=boss-final&back=metro');
        search.set('foe',b.key);
        if(trial){
          search.set('trial','1');
          if(byKey(params.get('hero'))) search.set('hero',params.get('hero'));
        }
        link.href='battle.html?'+search.toString();
        link.textContent=trial?'試戰魔王':'正式挑戰';
      };
      start($('.bc-play'),practice);
      const alternate=$('.bc-alt');
      alternate.hidden=!unlocked;
      if(unlocked) start(alternate,!practice);
      else alternate.removeAttribute('href');
      $('.bc-tip').textContent=unlocked?'試戰不存紀錄，正式挑戰才計入收藏。':'通過原主線 40 站或攻下 6 座塔後可正式挑戰。';
      $('.bc-top span').textContent='已收藏 '+count()+' / 5';
      const wins=state().wins;
      card.forEach((x,i)=>{
        x.setAttribute('aria-pressed',String(beasts[i]===b));
        x.querySelector('small').textContent=wins[beasts[i].key]?'已收藏':'未收錄';
      });
      fields.forEach((x,i)=>x.setAttribute('aria-pressed',String(step===i)));
    }
    updateOpenBook=paint;
    d.addEventListener('close',()=>{if(updateOpenBook===paint)updateOpenBook=null;d.remove();},{once:true});
    document.body.append(d);paint();d.showModal();
  }
  for (const btn of document.querySelectorAll('.boss-open')) btn.onclick=()=>open();
  window.addEventListener('storage',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
  window.SciBossBook={beasts,byKey,src,state,open,count,award,eligible,pick,phases,names,badge};
})();
