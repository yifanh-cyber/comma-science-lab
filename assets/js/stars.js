(()=>{
 'use strict';
 const S=window.SciStations, C=window.StarCore, D=window.StarData, P=window.StarPractice;
 const {charts,illustration}=window.StarCharts;
 const $=id=>document.getElementById(id), params=new URLSearchParams(location.search), all=[...P.owner.keys()];
 const esc=v=>String(v).replace(/[&"<>']/g,a=>({'&':'&amp;','"':'&quot;',"'":'&#39;','<':'&lt;','>':'&gt;'}[a]));
 const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
 const status={new:'未練習',weak:'待加強',learning:'練習中',mastered:'已掌握'};
 const order={weak:0,learning:1,new:2,mastered:3},dlg=$('overlay'),inside=$('inside');
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/台/g,'臺').replace(/\s/g,'');
 const counts=(ids,state='mastered')=>ids.filter(k=>st(k)===state).length;
 const st=k=>C.state(records.get(k));
 const byNeed=keys=>keys.slice().sort((a,b)=>order[st(a)]-order[st(b)]||records.get(a).at-records.get(b).at);
 const own=(i)=>S.LIST.filter(t=>t.subject===charts[i].name);
 const labels=['生物','物理','化學','地科','跨科'];
 let records,station,active,focus='',line=params.get('line'),question,quizWeak=false,view='',lastChart=-1;
 function sync(){
   records=new Map(all.map(k=>[k,C.get(k)]));
   $('temporary').hidden=!C.temporary();
 }
 function route(t){
   const origin=line==='all'||line===t.lane||t.via?.includes(line)?line:t.lane;
   const back=new URLSearchParams({station:t.id,line:origin});
   $('home').href='metro.html?'+back;
   $('battle').href='battle.html?'+new URLSearchParams({lane:t.lane,topic:t.id,node:t.id,back:'metro',line:origin});
   try{if(focus)back.set('kp',focus);history.replaceState(null,'','?'+back)}catch{}
 }
 function go(t,k='',scroll=false){
   station=t;active=charts.findIndex(c=>c.name===station.subject);
   focus=t.kp.includes(k)?k:'';
   route(station);render(true);
   if(scroll&&matchMedia('(max-width:850px)').matches)$('station').scrollIntoView({block:'start'});
 }
 function render(reset=false){
   const chart=charts[active],stations=own(active),points=stations.flatMap(t=>t.kp);
   document.documentElement.style.setProperty('--tone',chart.color);
   $('total').textContent=counts(all);$('weakN').textContent=counts(all,'weak');
   $('weak').classList.toggle('pending',!!counts(all,'weak'));
   if(!$('subjects').children.length)$('subjects').innerHTML=charts.map((c,i)=>'<button data-i="'+i+'" style="--ink:'+c.color+'">'+icon(c.ico)+'<span>'+c.name+'</span><small>'+labels[i]+'</small><b></b></button>').join('');
   [...$('subjects').children].forEach((btn,i)=>{
     const list=own(i).flatMap(t=>t.kp);
     btn.setAttribute('aria-pressed',String(active===i));
     btn.querySelector('b').textContent=counts(list)+' / '+list.length;
   });
   $('latin').textContent='0'+(active+1)+'　/　'+chart.en;$('shape').textContent=chart.title;
   $('subjectCount').textContent=stations.length+' 站　·　'+points.length+' 個知識點';
   const map=$('starmap');
   if(lastChart!==active){
     map.innerHTML=illustration(chart)+stations.map((t,i)=>{
       const [x,y]=chart.pts[i];
       return '<button class="node'+(x>830?' nearRight':x<140?' nearLeft':'')+(y<80?' nearTop':y>520?' nearBottom':'')+'" data-t="'+t.id+'" style="left:'+x/10+'%;top:'+y/6.3+'%;--delay:-'+(i%7)*.36+'s"><i></i><b>'+t.code+'</b><span>'+esc(t.name)+'</span></button>'
     }).join('');
     lastChart=active;
   }
   for(const b of map.querySelectorAll('.node')){
     const t=S.get(b.dataset.t);
     const state=counts(t.kp,'weak')?'weak':counts(t.kp)===t.kp.length?'mastered':counts(t.kp,'new')<t.kp.length?'learning':'new';
     b.dataset.progress=state;b.setAttribute('aria-pressed',String(t===station));
     b.setAttribute('aria-label',t.code+' '+t.name+'，'+status[state]+'，掌握 '+counts(t.kp)+' / '+t.kp.length);
     b.style.zIndex=t===station?'4':'';
   }
   $('code').textContent=station.code+'　/　'+S.LINES[station.lane].name;
   $('stationName').textContent=station.name;
   $('stationName').classList.toggle('long',station.name.length>=7);
   const src='assets/img/metro/'+(station.art||station.id)+'.webp';
   if($('island').getAttribute('src')!==src)$('island').src=src;
   const done=counts(station.kp);
   $('stats').textContent='已掌握 '+done+' / '+station.kp.length;
   $('filled').style.width=(100*done/station.kp.length)+'%';
   const rows=$('rows'),previous=rows.scrollTop;
   rows.innerHTML=station.kp.map(k=>'<button data-k="'+k+'" class="row '+st(k)+(focus===k?' here':'')+'"><i></i><span>'+esc(D[k].title)+'</span><small>'+status[st(k)]+'</small>'+icon('next')+'</button>').join('');
   rows.scrollTop=reset?0:previous;
   const marked=rows.querySelector('.here');
   if(marked&&(reset||!dlg.open))rows.scrollTop=marked.offsetTop-rows.clientHeight/2+marked.offsetHeight/2;
   const pick=focus||byNeed(station.kp)[0];
   $('start').dataset.k=pick;
   $('startLabel').textContent=({weak:'加強練習',new:'開始練習',learning:'繼續練習',mastered:'再次練習'})[st(pick)];
   $('start').title=D[pick].title;
 }
 function modal(kind,title,category,body){
   view=kind;$('modalTitle').textContent=title;$('category').textContent=category;
   inside.innerHTML=body;dlg.dataset.view=kind;
   if(!dlg.open)dlg.showModal();
   dlg.scrollTop=0;inside.scrollTop=0;
 }
 const summary=k=>'<span class="resultText"><strong>'+esc(D[k].title)+'</strong><small>'+P.owner.get(k).code+'　'+esc(P.owner.get(k).name)+'　·　'+k+'</small></span>';
 function finder(kind){
   const find=kind==='find', weak=kind==='weak';
   const title=find?'搜尋星圖':weak?'待加強的觀念':charts[active].name+'站點';
   modal(kind,title,find?'85 站　/　562 個知識點':weak?'最近一次答錯或超時':'點選一站，在星圖上定位',
    (find?'<input id="query" type="search" autocomplete="off" aria-label="搜尋站碼、站名、知識點或代碼" placeholder="搜尋站碼、站名、知識點或代碼">':'')+
    '<p id="resultCount" role="status"></p><div id="results"></div>');
   function fill(){
     const word=normalize($('query')?.value||'');
     const list=weak?byNeed(all.filter(k=>st(k)==='weak')):find?all.filter(k=>{
       const t=P.owner.get(k),p=D[k];return [k,p.title,p.unit,t.name,t.code,t.subject,t.id].some(s=>normalize(s).includes(word));
     }):own(active);
     $('resultCount').textContent=weak?(list.length?'共 '+list.length+' 個，點選一項直接練習。':'目前沒有待加強的觀念。'):find?'找到 '+list.length+' 個知識點':'共 '+list.length+' 站';
     $('results').innerHTML=list.map(t=>typeof t==='string'?'<button class="choice '+st(t)+'" data-'+(weak?'train':'locate')+'="'+t+'"><i></i>'+summary(t)+'<small>'+ (weak?'練習':status[st(t)]) +'</small>'+icon('next')+'</button>':'<button class="choice" data-station="'+t.id+'"><b>'+t.code+'</b><strong>'+esc(t.name)+'</strong><small>'+counts(t.kp)+' / '+t.kp.length+'</small>'+icon('next')+'</button>').join('')||
       (weak?'<p class="copy">練習或正式戰鬥中答錯的知識點會出現在這裡。先從你想學的站點開始吧。</p><button class="gold" data-train="'+byNeed(station.kp)[0]+'">練習本站</button>':'<p class="copy">試試「密度」、「B28」或「BIO-001」。</p>');
     $('results').scrollTop=0;
   }
   if(find){$('query').addEventListener('input',fill);$('query').focus()}
   fill();
 }
 function lesson(k,fromWeak=false){
   if(!P.owner.has(k))return;
   quizWeak=fromWeak;
   go(P.owner.get(k),k);
   const data=D[k],r=records.get(k),q=question=P.choose(k,r);
   modal('quiz',data.title,station.code+'　'+station.name+'　/　'+k,
     '<div class="qMeta"><span>'+q.kind+'</span><small>'+status[st(k)]+'　·　連對不同題 '+r.proof.length+' / 2</small></div>'+
     (q.ctx?'<p class="context">'+esc(q.ctx)+'</p>':'')+'<h3 id="stem">'+esc(q.stem)+'</h3><div id="answers" class="'+(q.opts.length===2?'binary':'')+'">'+
     q.opts.map((a,i)=>'<button data-answer="'+i+'"><b>'+String.fromCharCode(65+i)+'</b><span>'+esc(a)+'</span></button>').join('')+'</div>'+
     '<div id="explain" role="status"></div><div id="quizActions"><span>星圖練習不消耗血量，也不發車票或結晶。</span></div>');
   $('close').focus({preventScroll:true});
 }
 function submit(i){
   if(!question||question.done||!Number.isInteger(i)||!question.opts[i])return;
   const q=question,k=q.id,ok=i===q.ans;
   q.done=true;
   const logged=C.record(k,ok,q.key,'practice');
   sync();render();
   [...$('answers').children].forEach((b,j)=>{
     b.disabled=true;
     if(j===q.ans){b.classList.add('right');b.setAttribute('aria-label','正解 '+b.textContent)}
     else if(j===i)b.classList.add('wrong');
   });
   const result=st(k),feedback=$('explain');
   feedback.innerHTML='<h3 class="'+(ok?'good':'again')+'">'+(ok?(result==='mastered'?'<span class="burst">'+icon('star')+'</span>答對了，已掌握這個觀念！':'答對了，再挑戰一道不同題目！'):'再想一想，正解是 '+String.fromCharCode(65+q.ans))+'</h3>'+
     '<p>'+esc(q.why)+'</p>'+(logged?.saved?'':'<p class="again">未能儲存，離開本頁後紀錄可能消失。</p>');
   const nextWeak=byNeed(all.filter(p=>p!==k&&st(p)==='weak'))[0];
   const next=quizWeak&&nextWeak?nextWeak:byNeed(station.kp.filter(p=>p!==k&&st(p)!=='mastered'))[0];
   const target=result!=='mastered'?k:next;
   const label=!ok?'換一道再試':result!=='mastered'?'再練一題':quizWeak&&nextWeak?'下一個弱點':'下一個觀念';
   $('quizActions').innerHTML='<button data-exit="1" class="sub">回星圖</button>'+(target?'<button class="gold" data-continue="'+target+'">'+label+icon('next')+'</button>':'<button class="gold" data-nextstation="1">探索下一站'+icon('next')+'</button>');
   const primary=$('quizActions').querySelector('.gold');primary.focus({preventScroll:true});
   requestAnimationFrame(()=>{if(dlg.open&&q===question)inside.scrollTop=inside.scrollHeight});
 }
 function help(){
   modal('help','如何點亮星圖','學習進度　/　儲存在這個瀏覽器',
    '<div class="helpCopy"><p>每顆星代表一個站，連線畫出星座，選站不受順序限制。點一顆星，再選一個知識點練習。</p>'+
    '<p><em>未練習</em>　還沒有對應的答題紀錄。</p><p><em class="learning">練習中</em>　已答對一題，換一道題再試。</p><p><em class="mastered">已掌握</em>　連續答對兩道不同的題目。整站都達成後，主星會變成金色。</p><p><em class="weak">待加強</em>　答錯或超時會重新計算。站內有待加強的知識點時，主星會顯示紅色。</p>'+
    '<p>只計算星圖練習，以及正式戰鬥中能對應到單一知識點的題目。試戰、訂正和過去的通關紀錄都不計入。</p><p>五張星圖涵蓋 562 個知識點。另有 32 項探究實作，分開評量。練習進度只留在目前裝置的這個瀏覽器和網址。</p></div><button class="gold" data-exit="1">知道了</button>');
 }
 $('subjects').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b&&+b.dataset.i!==active){const group=own(+b.dataset.i);go(group.find(t=>counts(t.kp,'weak'))||group.find(t=>counts(t.kp)<t.kp.length)||group[0])}});
 $('starmap').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){go(S.get(b.dataset.t),'',true);$('announce').textContent='已選擇 '+station.name}});
 $('rows').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)lesson(b.dataset.k)});
 $('start').onclick=()=>lesson($('start').dataset.k);
 $('search').onclick=()=>finder('find');$('allStations').onclick=()=>finder('stations');$('weak').onclick=()=>finder('weak');
 $('help').onclick=help;$('close').onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{
   if(e.target===dlg){dlg.close();return}
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   if(d.exit)dlg.close();
   if(d.station||d.locate){dlg.close();go(d.locate?P.owner.get(d.locate):S.get(d.station),d.locate||'',true)}
   if(d.train)lesson(d.train,view==='weak');
   if(d.answer!=null)submit(Number(d.answer));
   if(d.continue)lesson(d.continue,quizWeak);
   if(d.nextstation){dlg.close();const a=own(active);go(a[(a.indexOf(station)+1)%a.length])}
 });
 dlg.addEventListener('close',()=>{question=null;view='';if(focus){const b=$('rows').querySelector('.here');if(b)b.focus({preventScroll:true})}});
 document.addEventListener('keydown',e=>{if(!dlg.open&&e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();finder('find')}});
 function refresh(){sync();render();if(dlg.open&&view==='weak')finder('weak')}
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(C.prefix))refresh()});
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 sync();
 const requested=params.get('kp');
 go(P.owner.get(requested)||S.get(params.get('station'))||P.owner.get(byNeed(all)[0]),requested||'');
})();
