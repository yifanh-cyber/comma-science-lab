/* 一個知識點有自己的紀錄。只取連續答對的兩種不同題目。保留上一題供下次練習避開。 */
((w)=>{
  'use strict';
  const prefix='commaScienceArena.stars.v1.', known=new Set(w.SciStations.LIST.flatMap(t=>t.kp));
  const draft=new Map(),unreadable=new Set();
  let blocked=false;
  const empty=()=>({tried:0,correct:0,proof:[],at:0,source:'',last:''});
  function valid(s) {
    return s && Number.isSafeInteger(s.tried) && s.tried>0 && Number.isSafeInteger(s.correct) &&
      s.correct>=0 && s.correct<=s.tried && Number.isSafeInteger(s.at) && s.at>=0 &&
      ['battle','practice'].includes(s.source) && typeof s.last==='string' && s.last.length>0 &&
      Array.isArray(s.proof) && s.proof.length<=Math.min(2,s.correct) && new Set(s.proof).size===s.proof.length &&
      s.proof.every(k=>typeof k==='string' && k.length>0 && k.length<=4096) &&
      (s.proof.length ? s.proof.includes(s.last) : s.correct<s.tried);
  }
  function get(id){
    if(!known.has(id))return empty();
    if(draft.has(id))return draft.get(id);
    let raw;
    try{raw=w.localStorage.getItem(prefix+id)}catch{blocked=true;unreadable.add(id);return empty()}
    unreadable.delete(id);
    blocked=unreadable.size>0;
    if(raw)try{const obj=JSON.parse(raw); if(valid(obj))return obj}catch{}
    return empty();
  }
  const state=s=>s.proof.length===2?'mastered':s.proof.length?'learning':s.tried?'weak':'new';
  // 使用台北的日曆日，跨午夜即可換日。以 UTC 做純日期加法，不套用裝置時區。
  const intervals=[1,3,7,14];
  const taipei=new Intl.DateTimeFormat('en',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
  function day(ms=Date.now()){
    if(!Number.isFinite(ms)||Math.abs(ms)>8640000000000000)return '';
    const p=Object.fromEntries(taipei.formatToParts(ms).map(({type,value})=>[type,value]));
    return [p.year,p.month,p.day].join('-');
  }
  function add(iso,n){
    if(typeof iso!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(iso))return '';
    const ms=Date.parse(iso+'T00:00:00Z');
    if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==iso)return '';
    return new Date(ms+n*86400000).toISOString().slice(0,10);
  }
  function schedule(rec){
    const r=rec.spaced;
    if(r&&Number.isInteger(r.level)&&r.level>=0&&r.level<=intervals.length&&
       add(r.start,0)&&add(r.last,0)&&
       (r.level ? r.last>=add(r.start,intervals[r.level-1]) : r.last===r.start))return r;
    // 第 63 版沒有單獨記錄掌握日期。以最後一次有效作答日作為起點，讀取時不寫回。
    const start=Number.isFinite(rec.at)?day(rec.at):'';
    return {start,last:start,level:0};
  }
  function dueDate({start,level,last}){
    if(!start||level===intervals.length)return '';
    const planned=add(start,intervals[level]),tomorrow=add(last,1);
    return planned>tomorrow?planned:tomorrow;
  }
  function review(rec,today=day()){
    if(rec?.proof?.length!==2)return {due:false,next:'',level:0};
    const r=schedule(rec),next=dueDate(r);
    return {due:!!next&&today>=next,next,level:r.level};
  }
  function record(id,ok,evidence,source){
    if(!known.has(id)||typeof ok!=='boolean'||typeof evidence!=='string'||!evidence.trim()||
      evidence.length>4096||!['practice','battle'].includes(source))return null;
    const old=get(id);
    const proof=ok ? [...old.proof.filter(k=>k!==evidence),evidence].slice(-2) : [];
    const obj={tried:old.tried+1,correct:old.correct+Number(ok),proof,at:Date.now(),source,last:evidence};
    if(proof.length===2){
      const today=day(obj.at);
      const r=old.proof.length===2?schedule(old):null;
      const next=r&&dueDate(r);
      obj.spaced=!r?.start ? {start:today,level:0,last:today}
        : next&&today>=next ? {start:r.start,level:r.level+1,last:today} : r;
    }
    let saved=true;
    if(unreadable.has(id)){draft.set(id,obj);return {saved:false,state:state(obj),data:obj}}
    try{w.localStorage.setItem(prefix+id,JSON.stringify(obj));draft.delete(id);blocked=false}
    catch{saved=false;draft.set(id,obj)}
    return {saved,state:state(obj),data:obj};
  }
  w.StarCore=Object.freeze({get,state,record,prefix,day,review,temporary:()=>blocked||draft.size>0});
})(window);
