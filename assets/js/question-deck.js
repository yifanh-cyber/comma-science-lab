/* V79。三個入口共用同一份出題紀錄。不把選項位置、重新登入英雄或日曆換日當成新題。 */
((w)=>{
 'use strict';
 const C=w.StarCore,P=w.StarPractice,S=w.SciStations,B=w.SciBank;
 const ns='commaScienceArena.',key=ns+'shown.v1',daily=ns+'daily.v1.';
 const lock=fn=>w.navigator?.locks?.request?w.navigator.locks.request(daily+'lock',fn):Promise.resolve().then(fn);
 const clean=x=>String(x||'').normalize('NFKC').replace(/<\/?(?:br|b|em|i|sup|sub|strong)\s*\/?>/gi,'').replace(/[\s\u200B-\u200D\uFEFF]/gu,'').replace(/[。?？!！]+$/g,'');
 const raw=(ctx,q)=>JSON.stringify([clean(ctx),clean(q)]);
 const same=new Map(w.SciLinkedQuestions||[]);
 const canonical=(ctx,q)=>{const k=raw(ctx,q);return same.get(k)||k};

 // 以情境＋題幹核對錯題本，另用短題號保存新題，降低本機紀錄容量。
 const indexed=new Map();
 for(const it of B.ITEMS)if(it.qid&&!same.has(raw(it.ctx,it.q)))same.set(raw(it.ctx,it.q),it.qid);
 // 保留舊題的出題 ID。舊版 B31 有兩道等值題；舊版 G13 與另兩題的問句相同。
 // 這三道已拆出新問法，只有讀到舊版作答才額外排除舊的互斥組。
 const editions=w.SciEditions79, moved=new Map(), previousText=new Map(), oldProof=new Map();
 const split=['old:3993a6214c5b6a','q66:024a3464ea5dbc'];
 const splitIds=split.map(x=>'v79:'+x);
 for(const [now,prior] of editions.rows()){
   const oldId=now.qid||raw(prior.ctx,prior.q);
   const b31=split.includes(prior.id), g13=prior.id==='old:2dcaa2176c5eca';
   const uid=b31||g13?'v79:'+prior.id:oldId;
   const proof=now.qid||'bank:'+prior.t+':'+prior.q;
   const oldText=raw(prior.ctx,prior.q);
   same.set(raw(now.ctx,now.q),uid);
   previousText.set(oldText,oldId);
   oldProof.set(proof,oldId); oldProof.set('bank:'+prior.t+':'+prior.q,oldId);
   if(b31)moved.set(oldId,splitIds);
   if(g13){
     const others=B.ITEMS.filter(x=>clean(x.q)===clean(prior.q)).map(x=>canonical(x.ctx,x.q));
     moved.set(oldId,[uid,...others]);
   }
 }
 const deep=w.SciDedup77.create(B.ITEMS,canonical,w.StarData);
 const group=id=>deep.key(same.get(id)||id);
 const allGroups=ids=>new Set(Array.from(ids,group));
 // 對外仍用原題號。讀到過去任一版本，就視為這一組已出。
 const originals=new Set();
 const dayOwner=new Map(),groups=new Map(),points=new Map(),signals=new Map(),hist=new Map(),trialSeen=new Set();
 const evidence=(t,q)=>'bank:'+t+':'+q;
 const lastShown=[];
 let broken=false,cache;
 function add(m,k,c){if(!m.has(k))m.set(k,[]);m.get(k).push(c)}
 function register(c){
   add(groups,c.station,c);
   c.group=group(c.uid);
   indexed.set(c.uid,c);
   c.family=c.item?.case66||'';
   c.form=c.item?.form||c.item?.kind||c.mode;
   c.task=c.item?.task||'';
   if(c.kp){add(points,c.kp,c);if(!dayOwner.has(c.group))dayOwner.set(c.group,c.kp)}
   if(c.key)add(signals,c.key,c.uid);
 }
 for(const it of B.ITEMS){
   const t=S.get(it.t);if(!t)continue;
   const kp=w.StarLegacy.resolve(it),label=w.StarLegacy.detail(it);
   // 戰鬥按原站出題，星圖與每日特訓按知識點收錄。保留原始題號。
   const prior=editions.previous(it),uid=canonical(it.ctx,it.q);
   const key=prior&&split.includes(prior.id)?uid:it.qid||evidence(it.t,prior?.q||it.q);
   register({station:it.t,kp,label,item:it,mode:'bank',key,uid});
   if(prior)add(signals,evidence(it.t,it.q),uid);
 }
 // 同一知識點下，舊別名共用原題的星圖證據。即使自選複習，也不能靠兩個版本點亮星星。
 // signals 仍保留各自的舊 key，以便辨識升版前的紀錄。
 for(const cards of points.values())for(const c of cards){
   if(!c.label)continue;
   const source=cards.find(x=>!x.label&&x.uid===c.uid);
   if(source)c.key=source.key;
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
 // V71 前的兩道舊題僅有題幹識別，修訂用詞後仍沿用舊紀錄。
 for(const [station,old,prefix] of [
   ['bio-diffuse','下列哪一個過程需要細胞消耗能量？','下列哪一個過程是逆著濃度差'],
   ['ph-ohm','將一根均勻金屬線拉長為原來的 2 倍，體積、溫度及電阻率不變，拉長後仍均勻。電阻變為原來的幾倍？','將一根均勻金屬線拉長為原來的 2 倍，材質']
 ]){
   const it=B.ITEMS.find(x=>x.t===station&&x.q.startsWith(prefix));
   if(!it)continue;
   const id=canonical(it.ctx,it.q);
   add(signals,evidence(station,old),id);
   same.set(raw(it.ctx,old),id);
 }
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
   if(oldProof.has(key))return [oldProof.get(key)];
   if(key.startsWith('q66:'))return [];
   if(key.startsWith('calc:'))return [key];
   const m=/^bank:(ph-[^:]+):([\s\S]+)$/.exec(key);
   if(!m)return [];
   const [,station,q]=m;
   if(station!=='ph-circuit'&&!w.StarLegacy?.lookup({topic:station,q}))return [];
   const i=station==='ph-ohm'?(/^電流/.test(q)?0:/^電壓/.test(q)?1:2):station==='ph-circuit'&&/並聯/.test(q)?1:0;
   return ['calc:'+station+':'+i];
 }
 const idFor=q=>q.deckId||known(q.key)[0]||deep.find(q.stem||q.q,canonical(q.ctx,q.stem||q.q));
 function read(k){try{return w.localStorage.getItem(k)}catch{broken=true;return null}}
 function remember(id,shown){
   if(!id||originals.has(id))return false;
   originals.add(id);
   for(const uid of moved.get(id)||[id]){
     const g=group(uid);
     if(!hist.has(g))hist.set(g,hist.size);
   }
   if(shown)lastShown.push(id);
   return true;
 }
 function refresh(){
   const s=read(key);
   if(s===cache)return;
   cache=s;
   if(s===null)return;
   try{
     const rows=JSON.parse(s);
     if(!Array.isArray(rows)||!rows.every(x=>typeof x==='string'))throw Error();
     for(const id of rows)remember(id,true);
   }catch{broken=true}
 }
 function mark(ids){
   refresh();
   let changed=false;
   for(const id of ids)if(remember(id,true))changed=true;
   if(!changed||broken)return !broken;
   try{
     const s=JSON.stringify([...originals]);
     w.localStorage.setItem(key,s);
     if(read(key)!==s){broken=true;return false}
     cache=s;
     return true;
   }catch{broken=true;return false}
 }
 // 讀取既有證據時不改寫星圖和錯題本。
 refresh();
 const importId=id=>remember(id,false);
 for(const [kp] of points){
   const r=C.get(kp);
   for(const k of [r.last,...r.proof])known(k).forEach(importId);
 }
 try{
   const list=JSON.parse(read(ns+'review.v1')||'[]');
   if(Array.isArray(list))for(const r of list)if(r?.topic&&typeof r.q==='string'){
     const past=previousText.get(raw(r.ctx,r.q));
     importId(past||deep.find(r.q,canonical(r.ctx,r.q)));
     if(!canonical(r.ctx,r.q).startsWith('q66:')&&!signals.has(evidence(r.topic,r.q)))known(evidence(r.topic,r.q)).forEach(importId);
   }
 }catch{}
 // 當天列車的未答題保留給原班次。只有已顯示或作答的題才永久排除。
 function reserved(){
   const result=new Set();
   try{
     const row=JSON.parse(read(daily+C.day())||'null');
     if(Array.isArray(row?.quiz))for(const q of row.quiz)if(q?.key){
       const id=idFor(q);
       for(const uid of moved.get(id)||[id])result.add(group(uid));
     }
   }catch{}
   return result;
 }
 function snapshot(){
   refresh();
   return {seen:hist,reserved:reserved()};
 }
 function available(c,ctx,review=false){
   return !ctx.reserved.has(c.group)&&(!ctx.seen.has(c.group)||review);
 }
 function distinct(items){return [...new Map(items.map(c=>[c.group,c])).values()]}
 function candidates(kp,ctx,exclude=[],review=false){
   if(broken)return [];
   const blocked=allGroups(exclude);
   return distinct((points.get(kp)||[]).filter(c=>available(c,ctx,review)&&!blocked.has(c.group)));
 }
 function chooseCard(cards,last,review,local,source,trial=false){
   if(!cards.length)return null;
   if(review){
     const unseen=cards.filter(c=>!hist.has(c.group));
     if(!unseen.length)return cards.slice().sort((a,b)=>hist.get(a.group)-hist.get(b.group))[0];
     cards=unseen;
   }
   // 一局內優先選沒用過的資料組。僅剩同組的其他問法時，仍不可解開同題限制。
   const previous=Array.from(local,id=>indexed.get(id)).filter(Boolean).reverse();
   const used=new Set(previous.map(c=>c.family).filter(Boolean));
   const different=cards.filter(c=>!c.family||!used.has(c.family));
   if(different.length)cards=different;
   const recent=previous.slice(0,8);
   for(let i=lastShown.length-1;i>=0&&recent.length<8;i--){
     const c=indexed.get(lastShown[i]);
     if(c&&!recent.includes(c))recent.push(c);
   }
   return w.SciSmart77.rank(cards,{source,recent,lastPoint:indexed.get(last)?.kp||last,trial})[0];
 }
 function asPractice(c){
   let q;
   if(c.item){
     const it=c.item,raw=B.build(it),plain=P.plain;
     q={key:c.key,kind:it.form||'觀念應用',task:it.task||'',figure:it.figure||'',case66:it.case66||'',ctx:plain(it.ctx),stem:plain(it.q),opts:raw.opts.map(plain),ans:raw.ans,why:plain(it.why)||w.StarData[c.kp].concept};
     if(c.label){
       q.origin=c.station;
       q.focus=c.label.focus;
       if(c.label.inquiry)q.inquiry=c.label.inquiry;
     }
   }else q=P.concept(c.kp,c.mode);
   return {...q,id:c.kp,deckId:c.uid};
 }
 function practice(kp,review=false,exclude=new Set()){
   const ctx=snapshot(),old=C.get(kp);
   const cards=candidates(kp,ctx,exclude,review);
   const last=known(old.last)[0];
   const avoid=allGroups([old.last,...old.proof].flatMap(known));
   const prefer=cards.filter(c=>!avoid.has(c.group));
   const c=chooseCard(prefer.length?prefer:cards,last,review,exclude,'practice');
   if(!c)return null;
   const q=asPractice(c);return mark([c.uid])?q:null;
 }
 // 同義題可能跨站。特訓排班和取題採相同歸屬，三站不會同時保留同一道題。
 function dayCards(kp,ctx,exclude){
   return candidates(kp,ctx,exclude).filter(c=>dayOwner.get(c.group)===kp);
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
       const c=chooseCard(dayCards(t.id,ctx,used),last,false,used,'daily');
       if(!c)return null;
       used.add(c.uid);last=c.uid;out.push(asPractice(c));
     }
   }
   return out;
 }
 function showDaily(row){
   return !row?.quiz||mark(row.quiz.slice(0,row.a.length+1).map(idFor));
 }
 function asBattle(c){
   const t=S.get(c.station);let q;
   if(c.mode==='calc')q=w.SciCalc77.build(c);
   else if(c.item)q=B.build(c.item);
   else{
      const x=asPractice(c);
      q={q:x.stem,ctx:x.ctx,ans:x.ans,opts:x.opts,why:x.why,mis:x.opts.map(()=>null),kind:'base'};
   }
   const kp=c.kp||w.StarLegacy?.lookup({...q,topic:t.id});
   return {...q,qid:c.item?.qid,case66:c.family,form:c.item?.form,task:c.item?.task,figure:c.item?.figure,kp:kp||undefined,topic:t.id,topicName:t.name,lane:t.lane,tag:c.label?.focus||q.tag||t.name,
     deckId:c.uid,proofKey:c.key||c.uid};
 }
 function fight(trial=false){
   const drawn=new Set(),used=new Set();
   let last='',review=false;
   function take(q){
     const g=group(q.deckId);
     if(trial)trialSeen.add(g);
     else if(!mark([q.deckId]))return null;
     drawn.add(q.deckId);used.add(g);last=q.kp;
     return q;
   }
   function draw(ids,challenge=null){
     const ctx=snapshot();
     if(broken&&!trial)return null;
     const blocked=g=>used.has(g)||(trial&&trialSeen.has(g));
     if(challenge){
       const id=canonical(challenge.ctx,challenge.q),g=deep.find(challenge.q,id);
       if(!ctx.seen.has(g)&&!ctx.reserved.has(g)&&!blocked(g))return take({...challenge,deckId:g});
     }
     // 保留各模式指定的出題站和科目。即使已同意複習，也會先找完範圍內所有新題。
     const topics=[...new Set(ids)];
     for(const replay of (review?[false,true]:[false])){
       for(const id of topics){
         const list=distinct((groups.get(id)||[]).filter(c=>!blocked(c.group)&&available(c,ctx,replay)));
         if(!list.length)continue;
         const c=chooseCard(list,last,replay,drawn,'battle',trial);
         const q=asBattle(c);q.revisited=ctx.seen.has(c.group);return take(q);
       }
     }
     return null;
   }
   function canReview(ids){
     const held=reserved();
     return (!broken||trial)&&ids.some(id=>(groups.get(id)||[]).some(c=>!used.has(c.group)&&
       !(trial&&trialSeen.has(c.group))&&!held.has(c.group)&&hist.has(c.group)));
   }
   return {draw,canReview,allowReview(){review=true},get count(){return drawn.size}};
 }
 const direct=fight();
 w.SciDeck=Object.freeze({lock,fight,draw:id=>direct.draw([id]),left:kp=>candidates(kp,snapshot()).length,practice,planQuiz,pairCheck,showDaily,temporary:()=>broken,
   canPracticeReview(kp,exclude){return candidates(kp,snapshot(),exclude,true).some(c=>hist.has(c.group))},
   remaining(id){const ctx=snapshot();return broken?0:distinct((groups.get(id)||[]).filter(c=>available(c,ctx))).length}});
})(window);
