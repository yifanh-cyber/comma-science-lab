/* 站票按固定 ID 收藏。查看、搜尋與換線不寫入戰績。 */
(() => {
  'use strict';
  const T=window.SciTicket, $=id=>document.getElementById(id);
  const shelf=$('shelf'), viewer=$('viewer'), sections=['bio','phy','earth','gold'];
  const cat=T.catalog(), byId=new Map(cat.map(t=>[t.id,t]));
  const names={bio:'生物線',phy:'理化線',earth:'地科線',gold:'段考總複習金票'};
  const lines={bio:'#77e3b7',phy:'#85caff',earth:'#ffb37b',gold:'#ffe197'};
  const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const thumb=t=>'assets/img/ticket/pass/thumb/'+t.id+'.webp?v=62a';
  const target=t=>'battle.html?'+new URLSearchParams({lane:t.lane,topic:t.id,node:t.id,back:'metro',line:t.lane});
  let lane='all',fresh=false,request=0,selected=null;
  function card(t,r){
    const label=t.code+' '+t.name,metal=t.gold?' gold':'';
    const a=r?'已收藏，檢視車票':t.gold?'開啟魔王圖鑑':'前往挑戰';
    const tag=r||t.gold?'button':'a';
    const link=r?'type="button" data-id="'+t.id+'" aria-haspopup="dialog"':t.gold?'type="button" aria-haspopup="dialog"':'href="'+esc(target(t))+'"';
    return '<'+tag+' class="tk'+(r?'':' off')+metal+'" '+link+' aria-label="'+esc(label+'，'+a)+'">'
       +'<img class="art" src="'+thumb(t)+'" loading="lazy" decoding="async" alt="">'
       +'<div class="cap"><span class="t-code">'+t.code+'</span><span class="nm">'+esc(t.name)+'</span></div>'
       +'<div class="t-sub"><span>'+(r?'LV.'+(t.gold?'MAX':T.island(r,false))+'　#'+esc(String(r.n).padStart(3,'0')):t.gold?'正式戰首勝可得':t.fresh?'新增站點':'主線站點')+'</span>'
       +'<span class="t-action">'+(r?'檢視車票':t.gold?'魔王圖鑑':'前往挑戰')+' ›</span></div></'+tag+'>';
  }
  function summary(book){
    const stops=cat.filter(t=>!t.gold),owned=stops.filter(t=>book[t.id]);
    const latest=cat.filter(t=>book[t.id]).sort((a,b)=>book[b.id].n-book[a.id].n)[0];
    const highlight=latest||stops.find(t=>t.fresh)||stops[0];
    $('tally').innerHTML='站票 <b>'+owned.length+'</b> / '+stops.length+'<span>金票 '+(book[T.HUB_ID]?'1':'0')+' / 1</span>';
    $('t-fill').style.width=owned.length/stops.length*100+'%';
    $('t-feature').innerHTML='<button type="button" data-page="'+highlight.id+'" aria-haspopup="dialog" aria-label="放大 '+esc(highlight.code+' '+highlight.name)+'">'
        +'<img src="assets/img/ticket/pass/'+highlight.id+'.webp?v=62a" alt="'+esc(highlight.name)+'">'
        +'<span>'+(latest?'最新收藏':'新站樣票')+'　'+esc(highlight.code+' '+highlight.name)+'　↗</span></button>';
  }
  function build(){
    const book=T.all();
    const word=$('t-query').value.trim().toLowerCase();
    const status=$('t-status').value;
    let count=0;
    shelf.innerHTML=sections.map(key=>{
      if(lane!=='all'&&key!==lane)return '';
      const line=cat.filter(t=>t.lane===key);
      const done=line.filter(t=>book[t.id]).length;
      const result=line.filter(t=>(!fresh||t.fresh) && (status==='any'||(status==='have')===!!book[t.id])
        && window.RailKeywords.match(t,word));
      if(!result.length)return '';
      count+=result.length;
      return '<section class="sec" style="--c:'+lines[key]+'"><h2>'+names[key]+' <span class="c">已收藏 '+done+' / '+line.length+'</span></h2>'
        +'<div class="grid">'+result.map(t=>card(t,book[t.id])).join('')+'</div></section>';
    }).join('')||'<div class="t-none"><p>目前沒有符合條件的車票。</p><button type="button" id="t-clear">清除篩選</button></div>';
    $('t-total').textContent='顯示 '+count+' 張';
  }
  function route(key){
    lane=key;
    for(const b of $('t-routes').children)b.setAttribute('aria-pressed',String(key===b.dataset.route));
    if(lane==='gold')fresh=false;
    $('t-fresh').disabled=lane==='gold';
    $('t-fresh').setAttribute('aria-pressed',String(fresh));build();
  }
  $('t-routes').addEventListener('click',e=>{const b=e.target.closest('[data-route]');if(b) route(b.dataset.route)});
  $('t-query').addEventListener('input',build);
  $('t-status').addEventListener('change',build);
  $('t-fresh').addEventListener('click',()=>{fresh=!fresh;route(lane)});
  function show(id) {
    const t=byId.get(id),r=T.get(id);
    if(!t||!r)return;
    const now=++request;selected=id;
    $('vtitle').textContent=t.code+'　'+t.name;
    $('vstage').textContent='載入中…';$('vnote').textContent='';$('vsave').disabled=true;
    if(!viewer.open)viewer.showModal();
    T.render(id).then(cv=>{
      if(request!==now||!viewer.open)return;
      if(!cv)throw Error('無此車票');
      cv.setAttribute('role','img');cv.setAttribute('aria-label',t.name+'紀念票');
      $('vstage').replaceChildren(cv);$('vsave').disabled=false;
      $('vnote').textContent='首勝 '+T.dateOf(r.t)+'　·　票號 #'+String(r.n).padStart(3,'0')+'　·　'+(t.gold?'魔王金票':'LV.'+T.island(r,false));
    }).catch(()=>{if(request===now)$('vstage').textContent='車票暫時無法載入，請關閉後再試。'});
  }
  shelf.addEventListener('click',e=>{
    if(e.target.closest('#t-clear')){$('t-query').value='';$('t-status').value='any';fresh=false;route('all');return}
    if(e.target.closest('.tk.off.gold')){if(window.SciBossBook)window.SciBossBook.open();else location.href='metro.html';return}
    const b=e.target.closest('.tk[data-id]');if(b)show(b.dataset.id);
  });
  $('t-feature').addEventListener('click',e=>{
    const id=e.target.closest('button')?.dataset.page;
    if(id)T.get(id)?show(id):window.SciRail?.preview(id);
  });
  $('vclose').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
  viewer.addEventListener('close',()=>{++request;selected=null;$('vstage').replaceChildren()});
  $('vsave').addEventListener('click',()=>{if(selected)T.save(selected)});
  const nick=$('nick');nick.value=T.nick();
  nick.addEventListener('input',()=>T.setNick(nick.value));
  function refresh() {
    summary(T.all());build();
    if(selected&&!T.get(selected))viewer.close();
    if(document.activeElement!==nick)nick.value=T.nick();
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  window.addEventListener('storage',e=>{
    if(!e.key||e.key==='commaScienceArena.tickets'||e.key==='commaScienceArena.nick')refresh();
  });
  refresh();
})();
