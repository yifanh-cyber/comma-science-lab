/* V66。三個入口共用同一份出題紀錄。不把選項位置、重新登入英雄或日曆換日當成新題。 */
((w)=>{
 'use strict';
 const C=w.StarCore,P=w.StarPractice,S=w.SciStations,B=w.SciBank;
 const ns='commaScienceArena.',key=ns+'shown.v1',daily=ns+'daily.v1.';
 const lock=fn=>w.navigator?.locks?.request?w.navigator.locks.request(daily+'lock',fn):Promise.resolve().then(fn);
 const clean=x=>String(x||'').normalize('NFKC').replace(/<\/?(?:br|b|em|i|sup|sub|strong)\s*\/?>/gi,'').replace(/[\s\u200B-\u200D\uFEFF]/gu,'').replace(/[。?？!！]+$/g,'');
 const raw=(ctx,q)=>JSON.stringify([clean(ctx),clean(q)]);
 const same=new Map(w.SciLinkedQuestions||[]);
 const canonical=(ctx,q)=>{const k=raw(ctx,q);return same.get(k)||k};
 const pick=xs=>xs[Math.floor(Math.random()*xs.length)];

 // 以情境＋題幹核對錯題本，另用短題號保存新題，降低本機紀錄容量。
 const indexed=new Map();
 for(const it of B.ITEMS)if(it.qid&&!same.has(raw(it.ctx,it.q)))same.set(raw(it.ctx,it.q),it.qid);
 const dayOwner=new Map(),groups=new Map(),points=new Map(),signals=new Map(),hist=new Map(),trialSeen=new Set();
 const evidence=(t,q)=>'bank:'+t+':'+q;
 const lastShown=[];
 let broken=false,cache;
 function add(m,k,c){if(!m.has(k))m.set(k,[]);m.get(k).push(c)}
 function register(c){
   add(groups,c.station,c);
   indexed.set(c.uid,c);
   c.family=c.item?.case66||'';
   c.form=c.item?.form||c.item?.kind||c.mode;
   c.task=c.item?.task||'';
   if(c.kp){add(points,c.kp,c);if(!dayOwner.has(c.uid))dayOwner.set(c.uid,c.kp)}
   if(c.key)add(signals,c.key,c.uid);
 }
 for(const it of B.ITEMS){
   const t=S.get(it.t);if(!t)continue;
   const kp=it.kp||w.StarLegacy?.lookup(it);
   register({station:it.t,kp:t.kp.includes(kp)?kp:null,item:it,mode:'bank',key:it.qid||evidence(it.t,it.q),uid:canonical(it.ctx,it.q)});
 }
 // 原題修正文義後，保留舊站星圖與錯題本的識別。
 const oldAir='大氣層中，氣溫隨高度增加而「下降」的是哪一層？';
 const air=B.ITEMS.find(it=>it.t==='ea-air'&&it.q.startsWith('最靠近地表、'));
 if(air){
   const uid=canonical(air.ctx,air.q);
   add(signals,evidence(air.t,oldAir),uid);
   same.set(raw('',oldAir),uid);
 }
 const tape=B.ITEMS.find(it=>it.t==='ph-accel'&&it.q==='這樣分段處理的主要用意是？');
 if(tape)same.set(raw(tape.ctx.replace('每 5 個點距（連續 6 點）取為一段','每 5 點取為一段'),tape.q),canonical(tape.ctx,tape.q));
 for(const t of S.LIST){
   for(const kp of t.kp)for(const mode of ['judge','match']){
     const id=mode+':'+kp;
     register({station:t.id,kp,mode,key:id,uid:id});
   }
   if(w.SciArena?._G?.[t.id]){
     const count=t.id==='ph-ohm'?3:t.id==='ph-circuit'?2:1;
     for(let i=0;i<count;i++)register({station:t.id,mode:'calc',index:i,uid:'calc:'+t.id+':'+i});
   }
 }
 function known(key){
   if(typeof key!=='string'||!key)return [];
   if(signals.has(key))return signals.get(key);
   if(key.startsWith('q66:'))return [];
   if(key.startsWith('calc:'))return [key];
   const m=/^bank:(ph-[^:]+):([\s\S]+)$/.exec(key);
   if(!m)return [];
   const [,station,q]=m;
   if(station!=='ph-circuit'&&!w.StarLegacy?.lookup({topic:station,q}))return [];
   const i=station==='ph-ohm'?(/^電流/.test(q)?0:/^電壓/.test(q)?1:2):station==='ph-circuit'&&/並聯/.test(q)?1:0;
   return ['calc:'+station+':'+i];
 }
 const idFor=q=>q.deckId||known(q.key)[0]||canonical(q.ctx,q.stem||q.q);
 function read(k){try{return w.localStorage.getItem(k)}catch{broken=true;return null}}
 function refresh(){
   const s=read(key);
   if(s===cache)return;
   cache=s;
   if(!s)return;
   try{
     const rows=JSON.parse(s);
     if(!Array.isArray(rows)||!rows.every(x=>typeof x==='string'))throw Error();
     for(const id of rows)if(!hist.has(id)){hist.set(id,hist.size);lastShown.push(id)}
   }catch{broken=true}
 }
 function mark(ids){
   refresh();
   let changed=false;
   for(const id of ids)if(id&&!hist.has(id)){hist.set(id,hist.size);lastShown.push(id);changed=true}
   if(!changed||broken)return;
   try{const s=JSON.stringify([...hist.keys()]);w.localStorage.setItem(key,s);cache=s}catch{broken=true}
 }
 // V64 仍看得見的答題證據和錯題都可採用，讀取時不改玩家資料。
 refresh();
 function importId(id){if(id&&!hist.has(id))hist.set(id,hist.size)}
 for(const [kp] of points){
   const r=C.get(kp);
   for(const k of [r.last,...r.proof])known(k).forEach(importId);
 }
 try{
   const list=JSON.parse(read(ns+'review.v1')||'[]');
   if(Array.isArray(list))for(const r of list)if(r?.topic&&typeof r.q==='string'){
     importId(canonical(r.ctx,r.q));
     if(!canonical(r.ctx,r.q).startsWith('q66:')&&!signals.has(evidence(r.topic,r.q)))known(evidence(r.topic,r.q)).forEach(importId);
   }
 }catch{}
 // 當天列車的未答題保留給原班次。只有已顯示或作答的題才永久排除。
 function reserved(){
   const result=new Set();
   try{
     const row=JSON.parse(read(daily+C.day())||'null');
     if(Array.isArray(row?.quiz))for(const q of row.quiz)if(q?.key)result.add(idFor(q));
   }catch{}
   return result;
 }
 function snapshot(){
   refresh();
   return {seen:new Set(hist.keys()),reserved:reserved()};
 }
 function available(c,ctx,review=false){
   return !ctx.reserved.has(c.uid)&&(!ctx.seen.has(c.uid)||review);
 }
 function distinct(items){return [...new Map(items.map(c=>[c.uid,c])).values()]}
 function candidates(kp,ctx,exclude=new Set(),review=false){
   return distinct((points.get(kp)||[]).filter(c=>available(c,ctx,review)&&!exclude.has(c.uid)));
 }
 // 依實際出題順序拉開同一組資料，保留不同的解題任務。
 function space(cards,local=[]){
   if(cards.length<2)return cards;
   const recent=[],sameCase=new Set(),tasks=new Set(),lastTypes=new Set();
   let lastPoint;
   function addRecent(c){
     if(!c||recent.length>=8)return;
     if(!recent.length){lastTypes.add(c.form);lastPoint=c.kp}
     if(c.task&&c.task!=='獨立四選一'&&recent.length<4)tasks.add(c.task);
     if(c.family)sameCase.add(c.family);
     recent.push(c.uid);
   }
   for(const id of [...local].reverse())addRecent(indexed.get(id));
   // 同一分頁也可接續上一場及每日列車。每次僅需回看最接近的八筆。
   for(let i=lastShown.length-1;i>=0&&recent.length<8;i--){
     const id=lastShown[i];if(!recent.includes(id))addRecent(indexed.get(id))
   }
   let pool=cards;
   const prefer=fn=>{const a=pool.filter(fn);if(a.length)pool=a};
   const used=new Set([...local].map(id=>indexed.get(id)?.family).filter(Boolean));
   prefer(c=>!c.family||!used.has(c.family));
   prefer(c=>!c.family||!sameCase.has(c.family));
   if(pool.every(c=>c.family&&sameCase.has(c.family))){
     const ages=new Map();
     recent.forEach((id,i)=>{const f=indexed.get(id)?.family;if(f&&!ages.has(f))ages.set(f,i)});
     const max=Math.max(...pool.map(c=>ages.get(c.family)));
     prefer(c=>ages.get(c.family)===max);
   }
   const answeredTasks=new Set([...local].map(id=>indexed.get(id)?.task).filter(t=>t&&t!=='獨立四選一'));
   prefer(c=>!answeredTasks.has(c.task));
   prefer(c=>!tasks.has(c.task));
   prefer(c=>!lastTypes.has(c.form));
   prefer(c=>c.kp!==lastPoint);
   const feature=pool.find(c=>c.task==='本站精選');
   if(feature&&pool.some(c=>c.family)){
     // 每站有多種圖表，先保留需要科學推論的那一題作為該組入口。
     pool=pool.filter(c=>c.family!==feature.family||c===feature);
   }
   return pool;
 }
 function chooseCard(cards,last,review=false,local=[]){
   if(!cards.length)return null;
   if(!review)cards=space(cards,local);
   const diff=cards.filter(c=>c.uid!==last&&c.kp!==last);
   if(diff.length)cards=diff;
   if(review){
     const unseen=cards.filter(c=>!hist.has(c.uid));if(unseen.length)cards=unseen;
     else return [...cards].sort((a,b)=>hist.get(a.uid)-hist.get(b.uid))[0];
   }
   const primary=cards.filter(c=>c.mode==='bank'||c.mode==='calc');
   return pick(primary.length?primary:cards);
 }
 function asPractice(c){
   let q;
   if(c.item){
     const it=c.item,raw=B.build(it),plain=P.plain;
     q={key:c.key,kind:it.form||'觀念應用',task:it.task||'',figure:it.figure||'',case66:it.case66||'',ctx:plain(it.ctx),stem:plain(it.q),opts:raw.opts.map(plain),ans:raw.ans,why:plain(it.why)||w.StarData[c.kp].concept};
   }else q=P.concept(c.kp,c.mode);
   return {...q,id:c.kp,deckId:c.uid};
 }
 function practice(kp,review=false,exclude=new Set()){
   const ctx=snapshot(),old=C.get(kp);
   const cards=candidates(kp,ctx,exclude,review);
   const last=known(old.last)[0];
   const avoid=new Set([old.last,...old.proof].flatMap(known));
   const prefer=cards.filter(c=>!avoid.has(c.uid));
   const c=chooseCard(prefer.length?prefer:cards,last,review,exclude);
   if(!c)return null;
   const q=asPractice(c);mark([c.uid]);return q;
 }
 // 同義題可能跨站。特訓排班和取題採相同歸屬，三站不會同時保留同一道題。
 function dayCards(kp,ctx,exclude){
   return candidates(kp,ctx,exclude).filter(c=>dayOwner.get(c.uid)===kp);
 }
 function pairCheck(){
   const ctx=snapshot();
   return kp=>dayCards(kp,ctx).length>=2;
 }
 function planQuiz(plan){
   const ctx=snapshot(),used=new Set(),out=[];
   for(const t of plan){
     let last=known(C.get(t.id).last)[0];
     for(let i=0;i<2;i++){
       const c=chooseCard(dayCards(t.id,ctx,used),last,false,used);
       if(!c)return null;
       used.add(c.uid);last=c.uid;out.push(asPractice(c));
     }
   }
   return out;
 }
 function showDaily(row){
   if(row?.quiz)mark(row.quiz.slice(0,row.a.length+1).map(idFor));
 }
 function asBattle(c){
   const t=S.get(c.station);let q;
   if(c.mode==='calc')q=w.SciArena._G[t.id](c.index);
   else if(c.item)q=B.build(c.item);
   else{
      const x=asPractice(c);
      q={q:x.stem,ctx:x.ctx,ans:x.ans,opts:x.opts,why:x.why,mis:x.opts.map(()=>null),kind:'base'};
   }
   const kp=c.kp||w.StarLegacy?.lookup({...q,topic:t.id});
   return {...q,qid:c.item?.qid,case66:c.family,form:c.item?.form,task:c.item?.task,figure:c.item?.figure,kp:kp||undefined,topic:t.id,topicName:t.name,lane:t.lane,tag:q.tag||t.name,
     deckId:c.uid,proofKey:c.key||c.uid};
 }
 function fight(trial=false){
   const drawn=new Set();let last='',lastMode='',review=false;
   function take(q){
     drawn.add(q.deckId);last=q.kp;lastMode=q.deckId.split(':')[0];
     if(trial)trialSeen.add(q.deckId);else mark([q.deckId]);
     return q;
   }
   function draw(ids,challenge=null){
     const ctx=snapshot();if(trial)trialSeen.forEach(id=>ctx.seen.add(id));
     if(challenge){
       const id=canonical(challenge.ctx,challenge.q);
       if(!ctx.seen.has(id)&&!ctx.reserved.has(id)&&!drawn.has(id))return take({...challenge,deckId:id});
     }
     const topics=[...new Set(ids)];
     // 依原關卡抽中的站優先，其餘候選只從同場簡報範圍取用。
     for(const replay of (review?[false,true]:[false])){
       for(const id of topics){
         let list=(groups.get(id)||[]).filter(c=>!drawn.has(c.uid)&&available(c,ctx,replay));
         if(!list.length)continue;
         if(lastMode==='judge'||lastMode==='match'){
           const d=list.filter(c=>c.mode!==lastMode);if(d.length)list=d;
         }
         const c=chooseCard(list,last,replay,drawn);
         const q=asBattle(c);q.revisited=ctx.seen.has(c.uid);return take(q);
       }
     }
     return null;
   }
   function canReview(ids){
     const held=reserved();
     return ids.some(id=>(groups.get(id)||[]).some(c=>!drawn.has(c.uid)&&!held.has(c.uid)));
   }
   return {draw,canReview,allowReview(){review=true},get count(){return drawn.size}};
 }
 const direct=fight();
 w.SciDeck=Object.freeze({lock,fight,draw:id=>direct.draw([id]),left:kp=>candidates(kp,snapshot()).length,practice,planQuiz,pairCheck,showDaily,temporary:()=>broken,
   remaining(id){const ctx=snapshot();return distinct((groups.get(id)||[]).filter(c=>available(c,ctx))).length}});
})(window);
