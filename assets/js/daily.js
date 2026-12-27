((w)=>{
 'use strict';
 const E=w.DailyEngine,C=w.StarCore,S=w.SciStations,D=w.StarData,offline=!!w.DailyOffline;
 const $=id=>document.getElementById(id),dialog=$('dialog'),panel=$('panel'),query=new URLSearchParams(location.search);
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const icon=n=>'<svg aria-hidden="true"><use href="#i-'+n+'"/></svg>';
 const art=r=>w.DailyArt?.[r]||'assets/img/daily/'+r.toLowerCase()+'.webp';
 const island=t=>w.DailyIslands?.[t.id]||'assets/img/metro/'+(t.art||t.id)+'.webp';
 const url=(page,params)=>page+'.html?'+new URLSearchParams(params);
 const labels={weak:'弱點修復',review:'到期複習',learn:'接續練習',new:'探索新知',intro:'新手首航',refresh:'熟練挑戰'};
 const lines={bio:'生物',phy:'理化',earth:'地科'};
 const state={weak:'待加強',learning:'練習中',mastered:'已掌握'};
 let row,all=[],current='R',selected='R',busy=false,token=0,timer,mode='';
 function toast(s){
   const n=$('notice');clearTimeout(timer);
   if(dialog.open)$('dialog').append(n);else document.body.append(n);
   n.textContent=s;n.hidden=false;timer=setTimeout(()=>n.hidden=true,3600);
 }
 function modal(kind,label,name,content){
   token++;mode=kind;
   $('overline').textContent=label;$('dlgName').textContent=name;panel.innerHTML=content;
   dialog.dataset.mode=kind;
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;$('close').focus({preventScroll:true});$('notice').hidden=true;
 }
 function close(){token++;mode='';dialog.close();$('notice').hidden=true}
 function warning(){
   $('warning').hidden=!E.temporary();
   if(w.SciDeck?.temporary()){
     $('warning').textContent='無法讀寫出題紀錄，特訓已暫停。請檢查瀏覽器儲存設定與剩餘空間，再重新整理。';
     return;
   }
   $('warning').textContent='目前有資料只能暫存，關閉頁面後可能消失。特訓紀錄無法儲存時不會發放獎勵，請先下載車票。';
 }
 function route(){
   const t=S.get(query.get('station')),kp=query.get('kp'),line=query.get('line'),params={};
   if(t){params.station=t.id;if(line==='all'||line===t.lane||t.via?.includes(line))params.line=line}
   const back=$('back'),from=query.get('from');
   if(offline){
     back.href='#';back.querySelector('svg').innerHTML='<path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3v.2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z"/>';back.onclick=e=>{e.preventDefault();help()};back.querySelector('span').textContent='試玩說明';
     $('atlas').hidden=true;$('info').hidden=true;back.setAttribute('aria-label','試玩說明');return;
   }
   if(t)back.href=url('metro',params);
   if(t?.kp?.includes(kp))params.kp=kp;
   if(t)$('atlas').href=url('stars',params);
   if(from==='stars'){back.href=$('atlas').href;back.querySelector('span').textContent='回星圖';$('atlas').hidden=true}
   if(from==='tickets'){back.href='tickets.html';back.querySelector('span').textContent='回圖鑑'}
 }
 function showRank(r){
   selected=r;
   const i=E.ranks.indexOf(r),preview=r!==current,n=all.length,locked=E.levels[i]>n;
   $('hero').dataset.rank=r;
   if($('heroArt').dataset.rank!==r){
     $('heroArt').dataset.rank=r;$('heroArt').src=art(r);$('heroArt').alt=E.names[i];
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('heroArt').animate?.([{opacity:.56,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],{duration:580,easing:'ease-out'});
   }
   $('rank').textContent=r;
   $('owned').textContent=preview?(locked?'預覽　·　累計 '+E.levels[i]+' 天解鎖':'已收藏　·　列車回顧'):'目前搭乘';
   $('trainName').textContent=E.names[i];
   $('training').textContent=preview?['點亮第一盞車燈，從雲端車站啟程。','雷光裝甲展開，穿越風暴山脈。','展開星光雙翼，在星河間穿梭。','金龍守護航線，直抵銀河深處。'][i]:
     row.ticket?'今日已抵達終點，明天再來一趟！':row.a.length?'進度已保留，從第 '+(row.a.length+1)+' 題繼續。':row.plan.length<3?'要有三站各兩道新題才能發車。今天先到星圖練習吧。':row.plan[0].kind==='intro'?'從細胞到水循環，開啟你的第一趟旅程。':'依照你的星圖，選出今天最值得練的三站。';
   $('goText').textContent=preview?'返回我的列車':row.ticket?'查看今日車票':row.plan.length<3?(offline?'特訓說明':'前往星圖'):row.a.length?'繼續特訓':'出發特訓';
   for(const b of $('ranks').children)b.setAttribute('aria-pressed',String(b.dataset.rank===r));
 }
 function paint(r=E.today()){
   row=r;all=E.tickets();current=E.rank(all.length);
   const n=all.length,done=!!r.ticket,k=done?6:r.a.length,day=E.giftNo(done?n:n+1);
   $('date').textContent=r.day.replaceAll('-','.');
   $('ticketN').textContent=n;$('trainCount').innerHTML=icon('train')+(done?'全程完成':k+' / 6 題');
   $('hero').classList.toggle('wings',n>=5);
   $('ranks').innerHTML=E.ranks.map((v,i)=>'<button data-rank="'+v+'" aria-label="'+v+' '+E.names[i]+(v===current?' 目前搭乘':' 預覽')+'">'+v+'</button>').join('');
   showRank(current);
   $('stops').innerHTML=r.plan.map(({id,station,kind},i)=>{
     const t=S.get(station),active=Math.floor(k/2)===i,completed=k>i*2+1;
     return '<button class="stop '+t.lane+(active?' active':'')+'" data-stop="'+i+'">'+
       '<span class="islet"><img src="'+island(t)+'" alt=""><span class="order">'+(completed?icon('check'):'0'+(i+1))+'</span></span>'+
       '<span class="caption"><span class="stationCode">'+escape(t.code)+'　'+escape(lines[t.lane])+'線</span>'+
       '<strong>'+escape(t.name)+'</strong><span class="focus">'+escape(D[id].title)+'</span>'+
       '<span class="status">'+(completed?'已完成':escape(labels[kind]||'主題練習'))+'</span></span>'+
       '<span class="pair" aria-label="已作答 '+Math.max(0,Math.min(2,k-2*i))+' 題">'+[0,1].map(j=>'<i class="'+(k>i*2+j?'lit':'')+'"></i>').join('')+'</span></button>';
   }).join('');
   $('dayN').textContent='累計 '+n+' 天';
   $('gifts').innerHTML=E.gifts.map(([name,desc,ico],i)=>{
      const got=done?i<=day:i<day;
      return '<button class="prize '+(got?'got':i===day?'now':'')+'" data-gift="'+i+'" aria-label="第 '+(i+1)+' 天 '+name+' '+desc+'">'+
        '<span>DAY '+(i+1)+'</span>'+icon(ico)+'<strong>'+desc+'</strong>'+(got?'<i>'+icon('check')+'</i>':'')+'</button>';
   }).join('');
   const next=E.levels.findIndex(x=>x>n);
   $('milestone').innerHTML=icon('star')+(next===-1?'四階列車已全數解鎖':'再完成 '+(E.levels[next]-n)+' 天，解鎖 '+E.ranks[next]+' '+E.names[next]);
   warning();
 }
 function help(){
   modal('help','DAILY EXPRESS　／　01','特訓說明',
    '<div class="guide">'+(offline?'<p class="callout">這是離線試玩版，進度與正式站分開。使用同一個瀏覽器、同一個檔案才能延續進度。</p>':'')+
    '<h3>三站、六題，完成就有票</h3><p>每站練同一個觀念的兩道新題。會跳過戰鬥和星圖已出過的題目，也會避開相同問句。若該觀念剩不到兩題，會安排別的觀念。首航走訪三科，之後優先安排弱點、到期複習與新觀念。出發後題目固定，中途離開可在當天繼續。</p>'+
    '<h3>讓星星變成鑽石</h3><p>連續答對兩道不同題目，星圖就會點亮。從掌握當天起算，第 1、3、7、14 天回來複習。到期答對可升一級，四次都完成就有鑽石星芒。答錯後重新練習。</p>'+
    '<h3>每天收藏一張</h3><p>台灣時間午夜換日。每日票與七日獎勵各領一次，不影響車站首勝、戰績票或魔王。進度存在這台裝置的瀏覽器，清除網站資料會一併清除進度。</p></div>'+
    '<button class="gold full" id="rules">查看升階規則 '+icon('next')+'</button>');
   $('rules').onclick=rules;
 }
 function rules(){
   modal('help','TRAIN EVOLUTION','七日獎勵與升階',
    '<div class="guide"><p>累計完成 7 天就能解鎖全部列車。缺席不扣天數，第 8 天起重複七日獎勵，列車保留最高階。</p>'+
    E.names.map((v,i)=>'<button data-view="'+i+'" class="model" data-rank="'+E.ranks[i]+'"><img alt="" src="'+art(E.ranks[i])+'"><strong>'+E.ranks[i]+'　'+v+'</strong><span>'+(i?'第 '+E.levels[i]+' 天':'首航')+'</span>'+icon('right')+'</button>').join('')+
    '<h3>每七天一輪</h3><p>第 1、6、7 天分別獲得 30、60、100 顆結晶。第 4 天每答對一題，出發時的英雄就多 1 點覺醒能量。</p><p>第 2、5 天首次完成可解鎖雷光裝甲和星光軌道，之後持續保留。每輪第 3 天的限定票帶有極光邊框。</p></div>');
   for(const b of panel.querySelectorAll('[data-view]'))b.onclick=()=>{close();showRank(b.dataset.rank);$('hero').scrollIntoView({block:'start'})};
 }
 function stop(i){
   const p=row.plan[i],t=S.get(p.station),cur=row.ticket?3:Math.floor(row.a.length/2);
   if(i===cur)return start();
   const result=row.ticket?.stops[i].correct??row.a?.slice(i*2,i*2+2).filter((a,j)=>row.quiz[i*2+j].ans===a).length;
   modal('station',t.code+'　／　第 '+(i+1)+' 站',t.name,
     '<div class="guide"><img class="spot" src="'+island(t)+'" alt=""><h3>'+escape(D[p.id].title)+'</h3><p>'+escape(p.reason)+'</p><p>'+(i<cur?'這站答對 '+result+' / 2 題。': '先完成前面的車站，就能抵達這一站。')+'</p></div>'+
     '<button class="gold full" id="resume">'+(row.ticket?'查看今日車票':'繼續今日路線')+icon('next')+'</button>');
   $('resume').onclick=start;
 }
 function changed(r){
   close();paint(r);toast(r.ticket?'今天的車票已存入票夾。':'路線進度已更新，請從目前的車站繼續。');
 }
 function blocked(){
   modal('help','每日特訓','出題紀錄無法讀寫','<div class="guide"><p>為避免重複出題，已暫停特訓。請確認瀏覽器允許儲存資料、裝置空間足夠，再重新整理。</p></div>');
 }
 async function start(){
   if(busy)return;
   if(row.day!==E.day())return changed(E.today());
   if(row.ticket)return ticket(row.ticket);
   if(w.SciDeck?.temporary())return blocked();
   if(row.plan.length<3)return offline?help():location.assign($('atlas').href);
   busy=true;
   try{
     const out=await E.begin(row);if(out.blocked)return blocked();if(out.changed||out.row.ticket)return changed(out.row);
     paint(out.row);question();
   }catch(e){toast('無法開啟今日路線，請重新整理。');console.error(e)}
   finally{busy=false}
 }
 function question(){

   const i=row.a.length,p=row.plan[Math.floor(i/2)],q=row.quiz[i],t=S.get(p.station);
   modal('quiz','第 '+(Math.floor(i/2)+1)+' 站　／　'+t.code+' '+t.name+'　 ·　'+(i+1)+' / 6',D[p.id].title,
    '<div class="bar">'+Array.from({length:6},(_,j)=>'<i class="'+(j<i?'on':j===i?'at':'')+'"></i>').join('')+'</div>'+
    '<div class="kind">'+escape(q.kind)+'　·　'+escape(labels[p.kind]||'主題練習')+'</div>'+
    (q.ctx?'<span class="context data66">'+(window.SciFigure.chart(q)||escape(q.ctx))+'</span>':'')+'<h3 id="stem">'+escape(q.stem)+'</h3>'+
    '<div id="options" class="'+(q.opts.length===2?'two':'')+'">'+q.opts.map((v,j)=>'<button data-opt="'+j+'"><b>'+String.fromCharCode(65+j)+'</b>'+escape(v)+'</button>').join('')+'</div>'+
    '<div id="feedback" role="status" hidden></div><button id="advance" class="gold full" hidden></button>');
   const choices=[...panel.querySelectorAll('[data-opt]')],seq=token;
   for(const b of choices)b.onclick=async()=>{
     if(busy||seq!==token)return;
     busy=true;choices.forEach(c=>c.disabled=true);
     try{
       const ans=Number(b.dataset.opt),out=await E.answer(row,i,ans);
       if(out.changed)return changed(out.row);
       paint(out.row);if(seq!==token)return;
       choices[q.ans].classList.add('yes');if(!out.ok)b.classList.add('no');
       /* 每日特訓答錯也要進錯題本。以前只有正式戰會寫，
        * 天天練特訓的人錯題本卻永遠是空的，整個訂正機制等於沒作用。 */
       const source=S.get(q.origin)||t;
       if(!out.ok)w.SciNotebook?.record(null,{
         topic:source.id,topicName:source.name,tag:q.focus||D[p.id].title,kind:q.kind,lane:source.lane,
         ctx:q.ctx,q:q.stem,opts:q.opts,ans:q.ans,why:q.why
       },ans);
       const fb=$('feedback'),advance=$('advance'),review=C.review(out.progress?.data);
       fb.hidden=false;fb.className=out.ok?'yes':'no';
       fb.innerHTML='<strong>'+(out.ok?'答對了！':'正解是 '+String.fromCharCode(65+q.ans))+'</strong>'+
        (q.focus?'<p>本題重點　'+escape(q.focus)+'</p>':'')+'<p>'+escape(q.why)+'</p>'+
        '<small>'+(!out.progress?.saved?'星圖進度未能儲存':state[out.progress.state]+(review.level===4?'　◆ 鑽石星芒':review.next?'　·　下次複習 '+review.next.replaceAll('-','.'):'') )+'</small>';
       advance.hidden=false;advance.innerHTML=(i===5?'查看限定車票':i%2?'前往下一站':'下一題')+icon('next');
       advance.onclick=async()=>{
         if(advance.disabled)return;
         advance.disabled=true;
         if(E.day()!==row.day)return changed(E.today());
         if(row.ticket)return ticket(row.ticket);
         // begin 與其他頁的出題共用同一把鎖。續答前核對進度，保留舊版未完的題目順序。
         try{
           const res=await E.begin(row);
           if(seq!==token)return;
           if(res.blocked)return blocked();
           if(res.changed||res.row.ticket||res.row.a.length!==row.a.length)return changed(res.row);
           row=res.row;question();
         }catch{advance.disabled=false;toast('進度未能確認，請再試一次。')}
       };
       advance.focus({preventScroll:true});advance.scrollIntoView({block:'nearest'});
     }catch(e){toast('這題未能確認，請重新開啟特訓。');console.error(e)}
     finally{busy=false}
   };
 }
 function gallery(i){
   const r=E.ranks[i];
   modal('art','列車圖鑑　／　'+(i+1)+' ・ 4',r+'　'+E.names[i],
     '<img class="largeArt" alt="'+E.names[i]+'" src="'+art(r)+'">'+
     '<div class="galleryNav"><button id="artLeft" aria-label="上一輛列車">'+icon('left')+'</button><span>'+
     (E.levels[i]>all.length?'完成第 '+E.levels[i]+' 天解鎖':r===current?'目前搭乘':'已收藏')+
     '</span><button id="artRight" aria-label="下一輛列車">'+icon('right')+'</button></div>');
   $('artLeft').onclick=()=>gallery((i+3)%4);$('artRight').onclick=()=>gallery((i+1)%4);
 }
 $('gallery').onclick=()=>gallery(E.ranks.indexOf(selected));
 function wallet(){
   all=E.tickets();
   modal('wallet','DAILY COLLECTION　／　'+all.length+' 張','限定票夾',
    !all.length?'<div class="empty">'+icon('ticket')+'<h3>你的第一張票，就在終點。</h3><p>完成今天的六題，收藏當日限定車票。</p><button class="gold" id="first">開始特訓 '+icon('next')+'</button></div>':
    '<div class="collection">'+all.map((t,i)=>'<button class="model" data-day="'+t.day+'" data-i="'+i+'" data-rank="'+t.rank+'"><img src="'+art(t.rank)+'" alt=""><strong>'+t.day.replaceAll('-','.')+'<small>'+t.rank+'　'+E.names[E.ranks.indexOf(t.rank)]+'</small></strong><span>'+t.correct+' / 6</span>'+icon('right')+'</button>').join('')+'</div>');
   if($('first'))$('first').onclick=start;
   for(const b of panel.querySelectorAll('[data-day]'))b.onclick=()=>ticket(all[Number(b.dataset.i)]);
 }
 async function ticket(t){
   /* 打開車票就順手補發一次。發放失敗的票以前只能看著那行字，永遠拿不到獎勵。 */
   try{const fresh=await E.claim(t.day);if(fresh)t=fresh}catch{}
   const g=E.giftNo(t.n),gain=g===3?escape(t.hero)+' 覺醒能量 +'+t.correct:E.gifts[g][1];
   const status=t.reward==='done'?gain:t.reward==='temporary'?'暫存車票，未發放獎勵':t.reward==='failed'?'獎勵尚未入帳，下次開啟這張票會自動補發':'獎勵狀態待確認';
   modal('ticket',t.day.replaceAll('-','.')+'　／　累計第 '+t.n+' 天','抵達終點！答對 '+t.correct+' / 6 題',
     '<div id="pass" class="'+(g===2?'foil':'')+'">正在製作車票…</div>'+
     '<div class="payout">'+icon(E.gifts[g][2])+status+'</div>'+
     (t.fixed.length?'<p class="fix">修復弱點　'+escape(t.fixed.join('、'))+'</p>':'')+
     '<div class="scores">'+t.stops.map((v,i)=>'<button data-score="'+i+'"><b>'+escape(v.code)+'</b><span>'+escape(v.title)+'</span><span>'+v.correct+' / 2</span>'+icon('right')+'</button>').join('')+'</div>'+
     '<div class="foot"><button id="list">'+icon('ticket')+' 限定票夾</button><button class="gold" id="save" disabled>'+icon('save')+' 下載車票</button></div>');
   const seq=token;
   $('list').onclick=wallet;
   for(const b of panel.querySelectorAll('[data-score]'))b.onclick=()=>{
     const v=t.stops[b.dataset.score];
     if(!offline){location.assign(url('stars',{station:v.station,kp:v.id}));return}
     modal('help',v.code+'　／　'+v.name,v.title,'<div class="guide"><h3>觀念整理</h3><p>'+escape(D[v.id]?.concept)+'</p></div><button class="gold full" id="ret">回到車票</button>');
     $('ret').onclick=()=>ticket(t);
   };
   try{
     const canvas=await w.DailyPass.render(t);if(seq!==token)return;
     $('pass').replaceChildren(canvas);$('save').disabled=false;
     $('save').onclick=async()=>{try{await w.DailyPass.save(canvas,t)}catch{toast('無法下載，請保留這個畫面。')}};
   }catch{if(seq===token)$('pass').textContent='未能繪製車票，成績已記錄在票夾。'}
 }
 $('ranks').onclick=e=>{const b=e.target.closest('button[data-rank]');if(b&&b.tagName==='BUTTON')showRank(b.dataset.rank)};
 $('left').onclick=()=>showRank(E.ranks[(E.ranks.indexOf(selected)+3)%4]);
 $('right').onclick=()=>showRank(E.ranks[(E.ranks.indexOf(selected)+1)%4]);
 $('go').onclick=()=>selected===current?start():showRank(current);
 $('stops').onclick=e=>{const b=e.target.closest('[data-stop]');if(b)stop(Number(b.dataset.stop))};
 $('gifts').onclick=rules;$('info').onclick=help;$('how').onclick=rules;$('wallet').onclick=wallet;
 $('close').onclick=close;dialog.oncancel=()=>{token++;mode=''};
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
 function update(){
   if(!row||busy)return;
   if(row.day!==E.day())return changed(E.today());
   if(!dialog.open){const before=selected,was=current;paint();if(was===current&&before!==current)showRank(before)}
 }
 w.addEventListener('pageshow',e=>{if(e.persisted)update()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
 w.addEventListener('storage',e=>{
   if(!row||busy)return;
   if(!e.key||e.key===E.prefix+row.day){if(mode==='quiz')changed(E.today());else{paint();if(mode==='wallet')wallet()}}
   else if(!row.quiz&&!row.ticket&&e.key.startsWith(C.prefix)&&!dialog.open)paint();
 });
 setInterval(()=>{if(row&&E.day()!==row.day)update()},20000);
 route();paint();if(query.get('wallet')==='1')wallet();
})(window);
