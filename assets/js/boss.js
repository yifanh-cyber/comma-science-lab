/* 兩個入口共用同一個首領進度。尚未解鎖可試戰，練習場不寫入紀錄。 */
(() => {
  'use strict';
  const q=new URLSearchParams(location.search);
  const viaMap=q.get('lane')==='boss';
  if (!viaMap && q.get('node')!=='boss-final') return;
  const book=window.SciBossBook;
  const trial=q.get('trial')==='1'||!book.eligible(viaMap);
  const b=book.byKey(q.get('foe'))||book.pick(), quiz=SciBossQuiz.create();
  const $=id=>document.getElementById(id), body=document.body;
  const lanes={bio:'生物',phy:'理化',earth:'地科'};
  const forms=book.phases.map((_,i)=>book.src(b,i));
  const foe={...b,img:forms[0],action:forms[0],hurt:null,down:null,win:null};
  const scenes=['reactor','eclipse','eclipse'];
  const art=key=>'assets/img/scene/boss-'+key+'.webp';
  const cssURL=file=>'url("'+new URL(file,document.baseURI).href+'")';
  const nospin=matchMedia('(prefers-reduced-motion: reduce)');
  const labels=['初始型態','狂暴型態','終極型態'];
  const branch=q.get('lane')==='boss'?'map.html':'metro.html';
  const locationName=['核心反應爐','日蝕競技場','日蝕競技場'];
  const status=trial?'試戰':'正式戰';
  let phase=0,playing=false;
  body.classList.add('boss-battle');
  body.dataset.bossKey=b.key;body.dataset.phase='normal';
  body.style.setProperty('--boss-rgb',b.rgb);
  const sparkle='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9z"/></svg>';
  const routeIcon={
    bio:'M5 19C0 10 11 4 21 3 22 13 15 22 5 19ZM3 22 16 8m-6 7 5 0m-5 0v-4',
    phy:'M14 2 3 14h8l-1 8 11-13h-8z',
    earth:'M2 19 9 7l3 5 5-9 6 16zM8 19l4-7m2-3 3 2 2-2'
  };
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" stroke-width="1.8" fill="none"><path d="'+routeIcon[k]+'"/></svg>';
  const ring='<svg class="sigil" viewBox="0 0 400 400" fill="none" stroke="currentColor" aria-hidden="true">'+
    '<circle cx="200" cy="200" r="182"/><circle cx="200" cy="200" r="175" stroke-dasharray="1 6.64" stroke-width="5"/><circle cx="200" cy="200" r="162"/>'+
    Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 200 200)" d="M183 19 200 11 217 19 200 28Z M200 35V44"/>').join('')+'</svg>';
  function mount(){
    for (const file of [...forms,art('reactor'),art('eclipse')]) { const img=new Image();img.src=file; }
    $('foeFig').removeAttribute('data-tier');
    $('foeName').textContent=b.name;
    $('laneName').textContent='會考總複習 · '+status;
    $('foeHP').insertAdjacentHTML('beforeend','<span class="phase-line f70"></span><span class="phase-line f30"></span>');
    $('stage').querySelector('.hud').insertAdjacentHTML('afterend','<div class="boss-track"><span id="arenaName"></span><div id="phaseSteps">'+book.names.map((n,i)=>'<span>'+['Ⅰ','Ⅱ','Ⅲ'][i]+' '+n+'</span>').join('')+'</div><span id="subjectTick"></span></div>');
    const v=document.createElement('div');
    v.id='bossSwitch';v.hidden=true;v.setAttribute('role','status');
    v.innerHTML='<div>'+ring+'<img alt=""></div><p></p><h2></h2><small></small>';
    body.appendChild(v);
    setPhase(0);
  }
  function prepare(hunt){
    const box=$('brief'), back=$('briefLeave'), go=$('briefGo');
    const shell=document.createElement('div');shell.className='boss-shell';
    shell.innerHTML='<div class="bb-top"><span id="backDock"></span><div class="bb-heading">'+book.badge+'會考總複習</div><button type="button" id="viewBossBook" aria-haspopup="dialog">魔王圖鑑　'+book.count()+'/5</button></div>'+
      '<div class="bb-body"><section class="bb-art"><div class="boss-sign">'+sparkle+' FINAL BOSS　/　'+b.number+sparkle+'</div><h1>'+b.name+'</h1>'+
      '<div class="bb-display">'+ring+'<div class="bb-flare"></div><img id="bossPreview" alt=""></div>'+
      '<div class="bb-phases" aria-label="預覽魔王進化">'+['100%','70%','30%'].map((hp,i)=>'<button type="button"><img src="'+forms[i]+'" alt=""><span>'+book.names[i]+'<small>HP '+hp+'</small></span></button>').join('')+'</div></section>'+
      '<section class="bb-plan"><div class="bb-kicker">'+sparkle+(trial?'試戰模式':'正式挑戰')+'</div>'+
      '<h2>本場六個單元</h2><p>生物、理化、地科輪流出題。點選單元先複習。</p>'+
      '<div id="topicRows"></div>'+
      (hunt ? '<div class="bb-hunt"><b>追獵</b>每連對 3 題加 8%，答錯或超時歸零。</div>' : '')+
      '<div class="bb-gold"><img src="assets/img/ticket/pass/boss-final.webp" alt="會考總複習金票"><div><strong>首勝稱號　'+b.title+'</strong><span>正式戰首勝獲金票，路網與推塔共用。</span></div></div>'+
      '<div class="bb-begin"><div id="launchDock"></div><small id="trialTip"></small></div></section></div>';
    shell.querySelector('#backDock').appendChild(back);
    back.href=branch;back.textContent=viaMap?'回推塔':'回路網';
    shell.querySelector('#launchDock').appendChild(go);
    go.firstChild.nodeValue=trial?'開始試戰':'挑戰魔王';
    box.replaceChildren(shell);
    document.title=b.name+' ｜ 會考總複習';
    $('trialTip').textContent=trial?'試戰不存檔、不發獎。'+(book.eligible(false)||book.eligible(true)?'可從圖鑑進入正式戰。':'正式戰需通過 40 站或攻下 6 座塔。'):'進場動畫結束後開始計時。';
    $('viewBossBook').onclick=()=>book.open(b.key);
    $('resultName').textContent=b.name;$('resultLane').textContent='會考總複習　'+status;
    const steps=[...shell.querySelectorAll('.bb-phases button')];
    function preview(i){
      const image=$('bossPreview');image.src=forms[i];image.alt=b.name+'・'+labels[i];
      steps.forEach((el,n)=>el.setAttribute('aria-pressed',String(i===n)));
      if (!nospin.matches) image.animate([{opacity:.2,transform:'scale(.84)'},{opacity:1,transform:'scale(1)'}],{duration:380,easing:'ease-out'});
    }
    steps.forEach((el,i)=>el.onclick=()=>preview(i));preview(0);
    for (const [lane,name] of Object.entries(lanes)) {
      const row=document.createElement('div');row.dataset.sch=lane;
      row.innerHTML='<strong>'+icon(lane)+name+'</strong>';
      for(const id of quiz.ids.filter(k=>SciArena.INDEX[k].lane===lane)){
        const link=document.createElement('button');link.type='button';
        link.textContent=SciArena.INDEX[id].name;link.setAttribute('aria-haspopup','dialog');
        link.onclick=()=>openLesson(id,lane);row.append(link);
      }
      $('topicRows').append(row);
    }
  }
  function openLesson(id,lane){
    const d=document.createElement('dialog');
    d.className='bcodex boss-lesson';d.setAttribute('aria-labelledby','topicHeading');
    d.innerHTML='<div class="bc-top" data-sch="'+lane+'"><h2 id="topicHeading">'+icon(lane)+SciArena.INDEX[id].name+'</h2><button type="button" aria-label="關閉複習">×</button></div><div class="lesson-scroll">'+SciNote.card(id)+'</div>';
    d.querySelector('button').onclick=()=>d.close();
    d.onclose=()=>d.remove();body.appendChild(d);d.showModal();
  }
  function setPhase(i){
    phase=i;body.dataset.phase=book.phases[i];
    document.documentElement.style.setProperty('--scene',cssURL(art(scenes[i])));
    $('foeFace').src=$('foeImg').src=forms[i];$('foeImg').alt=b.name+'・'+labels[i];
    $('arenaName').textContent=locationName[i];
    [...$('phaseSteps').children].forEach((el,n)=>el.className=i===n?'current':n<i?'past':'');
  }
  // 切換時舊題已鎖定，下題只在轉場結束才產生。
  function reveal(i,done){
    const v=$('bossSwitch');
    $('stage').classList.add('in-cut');$('stage').inert=true;
    setPhase(i);
    v.querySelector('img').src=forms[i];
    v.querySelector('p').textContent='PHASE　0'+(i+1)+'　/　'+locationName[i];
    v.querySelector('h2').textContent=i===0?b.name:labels[i];
    v.querySelector('small').textContent=i===0?'魔王降臨':b.name+'　進化';
    v.hidden=false;
    const time=nospin.matches?160:i===0?1550:1280;
    setTimeout(()=>{
      v.hidden=true;
      $('stage').classList.remove('in-cut');$('stage').inert=false;
      done();
    },time);
  }
  function enter(done){
    playing=true;
    quiz.reset();
    $('subjectTick').textContent='';
    $('opts').replaceChildren();
    reveal(0,done);
  }
  function damage(hp,max,dmg){
    // 即使高階裝備暴擊，也不能一擊越過下一整個型態。
    const limit=phase===0?Math.floor(max*.30)+1:phase===1?1:0;
    return Math.min(dmg,Math.max(0,hp-limit));
  }
  function transition(hp,max,done){
    if (phase===0 && hp<=max*.70){reveal(1,done);return true;}
    if (phase===1 && hp<=max*.30){reveal(2,done);return true;}
    return false;
  }
  const topicLane=item=>SciArena.INDEX[item.topic]?.lane;
  const subject=item=>lanes[topicLane(item)]||'自然';
  function question(item){
    const lane=topicLane(item);
    $('subjectTick').textContent=subject(item);
    $('subjectTick').dataset.sch=lane;
    document.querySelector('.qzone').dataset.sch=lane;
  }
  function finish({won,seen,freshGold}){
    if(!playing)return;
    playing=false;
    const report=SciBossQuiz.report(seen);
    const recap=$('bossReport')||document.createElement('div');
    recap.id='bossReport';
    const loot=$('bossLoot')||document.createElement('div');loot.id='bossLoot';
    const award=won&&!trial?book.award(b):null;
    // 單獨更新補存成功的金票，不再呼叫圖鑑發獎。
    function showGold(fresh){
      if (!award || !window.SciTicket?.get('boss-final')) return;
      const goldBtn=document.createElement('button');goldBtn.type='button';
      goldBtn.innerHTML=book.badge+(fresh?'獲得總複習首通金票':'總複習金票已收藏')+'　›';
      goldBtn.onclick=()=>SciTicket.save('boss-final');goldBtn.title='儲存金票圖片';goldBtn.setAttribute('aria-label',goldBtn.textContent.replace('›','')+'，儲存金票圖片');
      loot.append(goldBtn);
    }
    $('scoreLabel').textContent=(trial?'試戰 ・ ':'')+(won?'擊敗魔王':'挑戰結束');
    $('resultName').textContent=b.name;
    $('verdict').textContent=won?(trial?'試戰成功':'討伐成功'):'再試一次，從這場錯題開始';
    loot.replaceChildren();
    if(award){
      const trophy=document.createElement('button');trophy.type='button';trophy.onclick=()=>book.open(b.key);
      trophy.innerHTML='<img src="'+forms[2]+'" alt=""><span><small>'+(award.fresh?'新收藏　解鎖稱號':'收藏戰績　第 '+award.n+' 勝')+'</small><strong>'+b.title+'</strong></span><b>圖鑑 ›</b>';
      loot.append(trophy);
      showGold(freshGold);
      if(award.temporary)loot.append('本次稱號僅暫存在這個分頁。');
    } else if (trial) loot.textContent='這是試戰。成績、錯題和獎勵都不會寫入紀錄。';
    else loot.textContent='擊敗魔王後可收藏「'+b.title+'」稱號。';
    $('result').querySelector('.honors').append(loot);
    recap.innerHTML='<div class="br-scores">'+report.lanes.map(lane=>'<div data-sch="'+lane.key+'"><span>'+icon(lane.key)+lane.name+'</span><b>'+(lane.pct===null?'—':lane.pct+'%')+'</b><small>答對 '+lane.ok+' / '+lane.n+'</small><i style="--pct:'+(lane.pct||0)+'%"></i></div>').join('')+'</div>';
    const extra=document.createElement('div');extra.className='br-weak';
    if(report.weak.length) {
      extra.innerHTML='<strong>推薦補強</strong>';
      for(const t of report.weak){
        const a=document.createElement('a');a.href='metro.html?station='+encodeURIComponent(t.id)+'&line='+t.lane;
        a.textContent=t.name+'　錯 '+t.wrong+' 題 ›';extra.append(a);
      }
    }else extra.textContent='三科全答對，這場沒有需要補強的單元。';
    recap.append(extra);
    $('result').querySelector('.revisit').after(recap);
    $('toMap').href=branch;$('toMap').textContent=viaMap?'回推塔':'回路網';
    $('again').textContent='再次挑戰';
    $('nextStop').hidden=true;
    return showGold;
  }
  window.SciBoss={foe,quiz,trial,mount,prepare,enter,damage,transition,finish,question,subject};
})();
