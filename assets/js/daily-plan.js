/* 只讀取星圖紀錄。今日路線開始後，由每日特訓頁保存原選站，答題時不重排。 */
((w)=>{
  'use strict';
  const intro=[
    ['BIO-008','比一比植物和動物的細胞。'],
    ['PHYS-002','從不同尺度挑出合適的長度單位。'],
    ['EARTH-005','跟著一滴水走一趟水循環。']
  ];
  const reasons={
    weak:'上次沒答對，先把這個觀念練熟。',
    review:'到了複習日，試試看還記不記得。',
    learn:'已經答對一題，換一道再試試。',
    new:'這個觀念還沒練過，今天來挑戰。',
    refresh:'這個觀念已掌握，換道題暖身。'
  };
  const priority=['weak','review','learn','new','refresh'];
  const targets=[
    ['weak','review','new'],['weak','review'],['weak','new'],['review','new'],
    ['weak'],['review'],['new'],[]
  ];

  // 一站可能同時有新觀念和待複習項目。必要時改選另一站的弱點，保留三種任務。
  function assign(kinds,pools,chosen=[]){
    if(chosen.length===kinds.length)return chosen;
    // 每類一站只留一個候選。另兩站最多排除兩個候選。
    for(const c of pools[kinds[chosen.length]].slice(0,3)){
      if(chosen.some(p=>p.station===c.station))continue;
      const plan=assign(kinds,pools,chosen.concat(c));
      if(plan)return plan;
    }
    return null;
  }
  const compare=(a,b)=>a.rank<b.rank?-1:a.rank>b.rank?1:a.at-b.at||a.turn-b.turn;
  function make(day=w.StarCore.day()){
    const ms=Date.parse(day+'T00:00:00Z');
    if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==day)
      throw new RangeError('請使用 YYYY-MM-DD 格式的台灣日期。');
    const serial=ms/86400000,stations=w.SciStations.LIST,C=w.StarCore;
    const pools={weak:[],review:[],learn:[],new:[],refresh:[]};
    const enough=w.SciDeck?.pairCheck()||(()=>true);
    let seen=false;
    for(const t of stations){
      let latest=0;
      const best={};
      for(const [i,id] of t.kp.entries()){
        const rec=C.get(id),state=C.state(rec);
        if(state!=='new')seen=true;
        latest=Math.max(latest,rec.at);
        if(!enough(id))continue;
        const review=state==='mastered'?C.review(rec,day):null;
        const kind=review ? (review.due?'review':'refresh') : state==='learning'?'learn':state;
        // 弱點看最近一次失手，複習看最早到期日，其他舊觀念先練最久沒碰的。
        const rank=kind==='weak'?-rec.at:kind==='review'?review.next:rec.at;
        const candidate={id,station:t.id,lane:t.lane,kind,at:rec.at,rank,turn:(i-serial%t.kp.length+t.kp.length)%t.kp.length};
        if(!best[kind]||compare(candidate,best[kind])<0)best[kind]=candidate;
      }
      // 未練習項目同分時，優先沒練過的站，再選久未造訪的站。
      if(best.new)best.new.rank=latest;
      for(const c of Object.values(best))pools[c.kind].push(c);
    }
    if(!seen&&intro.every(([id])=>enough(id)))return intro.map(([id,reason])=>({id,station:stations.find(t=>t.kp.includes(id)).id,kind:'intro',reason}));
    for(const pool of Object.values(pools)){
      // 用台灣日輪替同分站點，不受瀏覽器時區或隨機抽題影響。
      pool.forEach((c,i)=>{c.turn=(i-serial%pool.length+pool.length)%pool.length});
      pool.sort(compare);
    }
    let chosen;
    for(const kinds of targets){
      chosen=assign(kinds,pools);
      if(chosen)break;
    }
    // 缺少某個類別就按實際學習狀態補站。同優先度下，盡量走不同路線。
    for(const kind of priority){
      while(chosen.length<3){
        const options=pools[kind].filter(c=>!chosen.some(p=>p.station===c.station));
        if(!options.length)break;
        const first=options[0];
        chosen.push(options.find(c=>c.rank===first.rank&&c.at===first.at&&!chosen.some(p=>p.lane===c.lane))||first);
      }
    }
    return chosen.sort((a,b)=>priority.indexOf(a.kind)-priority.indexOf(b.kind))
      .map(({id,station,kind})=>({id,station,kind,reason:reasons[kind]}));
  }
  w.DailyPlan=Object.freeze({make});
})(window);
