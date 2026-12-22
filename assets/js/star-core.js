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
  function record(id,ok,evidence,source){
    if(!known.has(id)||typeof ok!=='boolean'||typeof evidence!=='string'||!evidence.trim()||
      evidence.length>4096||!['practice','battle'].includes(source))return null;
    const old=get(id);
    const proof=ok ? [...old.proof.filter(k=>k!==evidence),evidence].slice(-2) : [];
    const obj={tried:old.tried+1,correct:old.correct+Number(ok),proof,at:Date.now(),source,last:evidence};
    let saved=true;
    if(unreadable.has(id)){draft.set(id,obj);return {saved:false,state:state(obj),data:obj}}
    try{w.localStorage.setItem(prefix+id,JSON.stringify(obj));draft.delete(id);blocked=false}
    catch{saved=false;draft.set(id,obj)}
    return {saved,state:state(obj),data:obj};
  }
  w.StarCore=Object.freeze({get,state,record,prefix,temporary:()=>blocked||draft.size>0});
})(window);
