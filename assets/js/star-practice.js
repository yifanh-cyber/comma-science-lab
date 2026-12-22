/* 單點練習與正式戰鬥共用同一答題識別。練習不呼叫戰鬥、結晶、車票或錯題本。 */
((w)=>{
  'use strict';
  const D=w.StarData, S=w.SciStations, source=new Map(), owner=new Map(), groups=new Map();
  for(const t of S.LIST) for (const id of t.kp){
    owner.set(id,t);source.set(id,[]);
    if(!groups.has(t.subject))groups.set(t.subject,[]);
    groups.get(t.subject).push(id);
  }
  const plain=v=>String(v||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/?(?:b|em|i|sup|sub|strong)>/gi,'');
  const mix=a=>{
    const b=a.slice();
    for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
    return b;
  };
  for(const it of w.SciBank?.ITEMS||[]){
    const id=it.kp??w.StarLegacy?.lookup(it);
    if(!owner.has(id)||owner.get(id).id!==it.t||!it.q||!it.a||it.w?.length!==3)continue;
    const opts=[it.a,...it.w.map(a=>a[0])].map(plain);
    if(new Set(opts).size!==4||opts.includes(''))continue;
    source.get(id).push({key:'bank:'+it.t+':'+it.q,kind:'觀念應用',stem:plain(it.q),ctx:plain(it.ctx),opts,why:plain(it.why)||D[id].concept});
  }
  function compose(id,old,mode){
    const data=D[id], station=owner.get(id);
    if(!station)return null;
    // 同一正誤題的兩種敘述共用一個證據，不能只靠反覆猜對錯升級。
    const yes=Math.random()<.5;
    const judge={key:'judge:'+id,kind:'觀念判斷',ctx:'判斷下面的說法是否正確。',stem:yes?data.concept:data.trap,opts:yes?['正確','有誤']:['有誤','正確'],why:data.concept,fixed:true};
    // 優先使用其他單元的敘述，以減少同一標題可能對應兩個正解的情況。
    const others=mix(groups.get(station.subject).filter(k=>owner.get(k)!==station&&D[k].unit!==data.unit));
    const chosen=others.length>=3?others:mix([...owner.keys()].filter(k=>owner.get(k).subject!==station.subject));
    const match={key:'match:'+id,kind:'觀念配對',ctx:'下列四個說法各有主題，請找出最符合指定觀念的一項。',stem:'哪一項最能說明「'+data.title+'」？',opts:[data.concept,...chosen.slice(0,3).map(k=>D[k].concept)],why:data.concept};
    const list=mode?[mode==='judge'?judge:match]:[...mix(source.get(id)),judge,match], q=list.find(t=>t.key!==old.last&&!old.proof.includes(t.key))||list.find(t=>t.key!==old.last);
    const opts=q.fixed?['正確','有誤']:mix(q.opts);
    return {...q,id,opts,ans:opts.indexOf(q.opts[0])};
  }
  function choose(id,old=w.StarCore.get(id)){
    return w.SciDeck?w.SciDeck.practice(id):compose(id,old);
  }
  function concept(id,mode){return compose(id,{last:'',proof:[]},mode)}
  w.StarPractice=Object.freeze({choose,concept,plain,owner,bankCount:id=>source.get(id)?.length||0});
})(window);
