/* 智慧選題只排列呼叫端已去重的候選，不補題、不推進星圖、不另存作答。 */
((w)=>{
  'use strict';
  // 依解題步驟估計練習層次，並非教師審定難度或學生的能力分數。
  const direct=new Set(['讀取指標','分組依據','單位核對','名次','排序','端點比較','紀錄核對']);
  const reasoning=new Set(['雙組加權','基準差額','平均參考線','還原低值','排除極端值','中位數','本站精選']);
  function level(c){
    if(c.mode==='judge'||c.mode==='match'||direct.has(c.task))return 1;
    if(c.form==='會考素養'||reasoning.has(c.task))return 3;
    if(c.mode==='calc'||c.item?.ctx||c.form==='生活應用'||c.form==='實驗判讀')return 2;
    return 1;
  }
  function task(c){
    // 同一個「檢視報告」範本有數個資料編號，輪替時合併辨識。
    if(c.task&&c.task!=='獨立四選一')return c.task.replace(/^檢視報告\d+$/,'檢視報告');
    return c.mode==='bank'?(c.form||'bank'):c.mode;
  }
  const cold={target:1,need:0};
  function progress(kp,trial){
    if(!kp||trial||!w.StarCore)return cold;
    try{
      const core=w.StarCore,rec=core.get(kp);
      switch(core.state(rec)){
        case 'weak': return {target:1,need:44,weak:true};
        case 'learning': return {target:2,need:10};
        case 'mastered': return {target:3,need:core.review(rec).due?18:-26};
        default: return cold;
      }
    }catch{return cold}
  }
  function rank(cards,opts={}){
    if(cards.length<2)return cards.slice();
    // 每次抽題只讀每個知識點一次，下一題重新讀取，包含星圖的暫存作答。
    const recent=(opts.recent||[]).filter(Boolean).slice(0,8);
    const last=recent[0],lastPoint=opts.lastPoint||last?.kp;
    const stats=new Map(),families=new Map(),tasks=new Map();
    recent.forEach((c,i)=>{
      if(c.family&&!families.has(c.family))families.set(c.family,i);
      const kind=task(c);
      if(i<4&&!tasks.has(kind))tasks.set(kind,i);
    });
    const scored=cards.map(c=>{
      if(!stats.has(c.kp))stats.set(c.kp,progress(c.kp,opts.trial||w.SciBoss?.trial));
      const p=stats.get(c.kp);
      const family=c.family?families.get(c.family):undefined;
      const kind=tasks.get(task(c));
      const repeatedPoint=c.kp&&c.kp===lastPoint;
      const streak=repeatedPoint&&recent[1]?.kp===c.kp;
      // 先隔開連續相同資料、連續相同問法及第三道同觀念。
      // 只有一個指定知識點時，仍保留原計畫的候選。
      const cost=(family===0?4:0)+(kind===0?2:0)+(streak?1:0);
      let score=p.need;
      if(repeatedPoint)score+=p.weak?8:-14;
      if(kind!==undefined)score-=4*(4-kind);
      if(family!==undefined)score-=6*(8-family);
      if(last?.form&&last.form===c.form)score-=9;
      // 同條件下優先正式題，保留判斷和配對作為不同情境不足時的補充。
      if(c.mode==='judge'||c.mode==='match')score-=30;
      if(c.task==='本站精選'&&family===undefined)score+=6;
      score-=Math.abs(level(c)-p.target)*14;
      return {c,cost,score:score+Math.random()*12};
    });
    return scored.sort((a,b)=>a.cost-b.cost||b.score-a.score).map(x=>x.c);
  }
  w.SciSmart77=Object.freeze({rank});
})(window);
