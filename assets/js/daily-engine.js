/* 每次點擊先重讀當天紀錄。相同瀏覽器以 Web Locks 排隊，同一題只結算一次。
   先保存進度與終點票再發獎。額外獎勵不在讀檔時重播。 */
((w)=>{
 'use strict';
 const C=w.StarCore,P=w.StarPractice,S=w.SciStations,D=w.StarData;
 const prefix='commaScienceArena.daily.v1.',memory=new Map(),unreadable=new Set();
 const ranks=['R','SR','SSR','UR'], names=['蒸汽探索號','雷光疾風號','星際穿梭號','銀河神域號'], levels=[0,2,5,7];
 const gifts=[
   ['科學結晶','結晶 +30','gem'],['強化零件','雷光裝甲','gear'],['限定車票','極光票面','ticket'],
   ['英雄覺醒','覺醒能量','star'],['星光軌道','光翼特效','wing'],['稀有素材','結晶 +60','box'],['神祕寶箱','結晶 +100','chest']
 ];
 const rank=n=>n>=7?'UR':n>=5?'SSR':n>=2?'SR':'R';
 const giftNo=n=>(Math.max(1,n)-1)%7;
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 const day=C.day;
 const lock=fn=>w.navigator?.locks?.request ? w.navigator.locks.request(prefix+'lock',fn) : Promise.resolve().then(fn);
 let disabled=false;
 function planOK(list){
  return Array.isArray(list)&&list.length===3&&new Set(list.map(t=>t?.station)).size===3&&
   list.every(t=>t&&P.owner.get(t.id)?.id===t.station&&D[t.id]&&typeof t.reason==='string'&&typeof t.kind==='string');
 }
 function validTicket(t,key){
  return t&&t.day===key&&validDate(key)&&Number.isSafeInteger(t.n)&&t.n>0&&t.rank===rank(t.n)&&
   t.total===6&&Number.isInteger(t.correct)&&t.correct>=0&&t.correct<=6&&typeof t.hero==='string'&&
   Array.isArray(t.fixed)&&t.fixed.every(x=>typeof x==='string')&&
   Array.isArray(t.stops)&&t.stops.length===3&&t.stops.every(v=>v&&typeof v.id==='string'&&
     typeof v.name==='string'&&typeof v.title==='string'&&typeof v.code==='string'&&[0,1,2].includes(v.correct))&&
   t.stops.reduce((n,v)=>n+v.correct,0)===t.correct;
 }
 function validSession(r,key){
  if(!r||r.day!==key||!validDate(key)||!w.SciAwake.valid(r.hero)||!planOK(r.plan))return false;
  if(r.ticket)return validTicket(r.ticket,key);
  return Array.isArray(r.quiz)&&r.quiz.length===6&&r.quiz.every((q,i)=>q?.id===r.plan[Math.floor(i/2)].id&&
    typeof q.key==='string'&&typeof q.stem==='string'&&typeof q.why==='string'&&
    Array.isArray(q.opts)&&[2,4].includes(q.opts.length)&&q.opts.every(x=>typeof x==='string')&&
    Number.isInteger(q.ans)&&q.ans>=0&&q.ans<q.opts.length)&&
   Array.isArray(r.a)&&r.a.length<6&&r.a.every((x,i)=>Number.isInteger(x)&&x>=0&&x<r.quiz[i].opts.length);
 }
 const clone=o=>JSON.parse(JSON.stringify(o));
 function read(d){
  if(memory.has(d))return clone(memory.get(d));
  let raw;
  try{raw=w.localStorage.getItem(prefix+d)}catch{disabled=true;unreadable.add(d);return null}
  if(raw===null)return null;
  try{const o=JSON.parse(raw);if(validSession(o,d))return o}catch{}
  unreadable.add(d);return null;
 }
 function write(row){
  const d=row.day;
  if(!disabled&&!unreadable.has(d)&&!memory.has(d)){
    try{w.localStorage.setItem(prefix+d,JSON.stringify(row));return true}catch{}
  }
  memory.set(d,clone(row));return false;
 }
 function tickets(){
  const found=new Map();
  try{
   for(let i=0;i<w.localStorage.length;i++){
     const key=w.localStorage.key(i);
     if(!key?.startsWith(prefix))continue;
     const date=key.slice(prefix.length);
     if(!validDate(date))continue;
     const item=read(date);
     if(item?.ticket)found.set(date,item.ticket);
   }
  }catch{disabled=true}
  for(const [date,r] of memory)if(r.ticket)found.set(date,r.ticket);
  return [...found.values()].sort((a,b)=>b.day.localeCompare(a.day));
 }
 function today(){
   const d=day(), saved=read(d);
   if(saved)return saved;
   return {day:d,plan:w.DailyPlan.make(d),hero:w.SciHeroes.current().key,a:[]};
 }
 function begin(prior){
   return lock(()=>{
    const d=day();
    if(prior.day!==d)return {changed:true,row:today()};
    let row=read(d);
    if(row){redeem(row);w.SciDeck?.showDaily(row);return {row}}
    if(w.SciDeck){
      const fresh=w.SciDeck.pairCheck();
      if(!planOK(prior.plan)||!prior.plan.every(t=>fresh(t.id)))return {changed:true,row:today()};
    }
    row={day:d,hero:w.SciHeroes.current().key,plan:prior.plan,a:[],quiz:[],wasWeak:[]};
    if(!planOK(row.plan))throw Error('無法建立路線');
    if(w.SciDeck){
      row.quiz=w.SciDeck.planQuiz(row.plan);
      if(!row.quiz)return {changed:true,row:today()};
      row.wasWeak=row.plan.map(({id})=>C.state(C.get(id))==='weak');
    }else for(const {id} of row.plan){
      const old=C.get(id), first=P.choose(id,old);
      const second=P.choose(id,{last:first.key,proof:[first.key]});
      if(!second||first.key===second.key)throw Error('缺少第二題');
      row.quiz.push(first,second);row.wasWeak.push(C.state(old)==='weak');
    }
    if(!validSession(row,d))throw Error('路線題目異常');
    write(row);w.SciDeck?.showDaily(row);return {row};
   });
 }
 function makeTicket(row){
   const n=tickets().filter(x=>x.day<row.day).length+1;
   const stops=row.plan.map(({station,id},i)=>{
     const a=i*2,t=S.get(station);
     return {id,station,code:t.code,name:t.name,title:D[id].title,correct:[a,a+1].filter(j=>row.a[j]===row.quiz[j].ans).length};
   });
   return {day:row.day,n,rank:rank(n),hero:w.SciHeroes.map[row.hero].name,
     correct:stops.reduce((s,t)=>s+t.correct,0),total:6,stops,
     fixed:stops.filter((t,i)=>row.wasWeak?.[i]&&t.correct===2).map(t=>t.title)};
 }
 function grant(row){
  const t=row.ticket,i=giftNo(t.n), amount=[30,0,0,0,0,60,100][i];
  if(amount){
    const key='commaScienceArena.crystal';
    const raw=w.localStorage.getItem(key),before=raw==null?0:JSON.parse(raw);
    if(!Number.isSafeInteger(before)||before<0)return false;
    w.SciGear.addCrystal(amount);
    return w.SciGear.crystal()===before+amount;
  }
  if(i===3&&t.correct>0){
    const raw=w.localStorage.getItem('commaScienceArena.awake.v1.'+row.hero);
    if(raw!==null&&!/^\d+$/.test(raw))return false;
    return w.SciAwake.earn(row.hero,t.correct).saved;
  }
  return true;
 }
 /* 補發，而且只補 failed。
  * failed 是 grant() 明確回報沒發成功才寫下的，代表一毛都沒動到存檔，重試安全。
  * 以前連這種都不補，容量滿或無痕擋掉一次寫入，學生就只剩一行
  * 「無法確認獎勵入帳」，而且再也不會變。
  *
  * pending 絕對不能補。answer() 是先寫 pending、再發獎、再改成 done，
  * 最後那次寫入要是失敗，獎已經發出去了但存檔還停在 pending ——
  * 從存檔上分不出它是「還沒發」還是「發了沒記到」，補下去就是發兩次。 */
 function redeem(row){
  const t=row?.ticket;
  if(!t||t.reward!=='failed')return t||null;
  let paid=false;
  try{paid=grant(row)}catch{}
  if(paid){t.reward='done';write(row)}
  return t;
 }
 const claim=d=>lock(()=>redeem(read(d)));
 function answer(view,index,chosen){
  return lock(()=>{
    const d=day(),row=read(d);
    if(view.day!==d||!row||row.ticket||row.a.length!==index||!row.quiz[index]||
        JSON.stringify(row.quiz[index])!==JSON.stringify(view.quiz?.[index]))return {changed:true,row:row||today()};
    const q=row.quiz[index];
    if(!Number.isInteger(chosen)||chosen<0||chosen>=q.opts.length)throw Error('請重新選擇');
    const ok=chosen===q.ans;
    w.SciDeck?.showDaily(row);
    row.a.push(chosen);
    if(index===5){
      row.ticket=makeTicket(row);
      row.ticket.reward='pending';
      delete row.quiz;delete row.a;delete row.wasWeak;
    }
    const saved=write(row);
    let progress=null;
    if(saved||disabled||memory.has(d)){
      try{progress=C.record(q.id,ok,q.key,'practice')}catch{}
    }
    if(row.ticket){
      let paid=false;
      if(saved)try{paid=grant(row)}catch{}
      row.ticket.reward=!saved?'temporary':paid?'done':'failed';
      write(row);
    }
    return {row,ok,progress,saved};
  });
 }
 w.DailyEngine=Object.freeze({today,tickets,begin,answer,claim,rank,ranks,names,gifts,levels,giftNo,prefix,day,temporary:()=>disabled||memory.size>0||unreadable.has(day())||C.temporary()||!!w.SciDeck?.temporary()});
})(window);
