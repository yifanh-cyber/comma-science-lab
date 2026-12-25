/* 第 60 版。舊存檔一律唯讀，只有正式戰結算、主動換裝或佩戴勳章會寫入收藏。 */
(function (w) {
  'use strict';
  const prefix='commaScienceArena.', key='honor.v1', receiptKey='rail.ticket.';
  const heroes=['thunder','life','element','titan','storm'];
  const skins=[
    ['base','原始造型',0],['mecha','未來機甲',5],['ice','冰晶聖域',10],
    ['eastern','東方神話',30],['galaxy','銀河星宿',60],['fallen','暗黑墮神',100]
  ].map(([id,name,need])=>({id,name,need}));
  const medals=[
    ['awaken','初次覺醒','完成 1 場正式戰鬥',1],
    ['hundred','百戰英雄','累計完成 100 題',100],
    ['thousand','千題霸主','累計完成 1,000 題',1000],
    ['combo','完美連擊','單場連對 10 題，建議挑戰正式會考魔王戰',10],
    ['perfect','不敗戰神','單場全對並獲勝',1],
    ['comeback','逆轉之王','生命曾降至 25% 以下，仍逆轉獲勝',1],
    ['biology','生命學者','通過生物線全部車站',14],
    ['matter','元素大師','通過理化線全部車站',12],
    ['earth','大地先知','通過地科線全部車站',14],
    ['tamer','魔獸馴服師','收服 5 隻錯題魔獸',5],
    ['streak','堅持之心','連續 7 天完成正式戰鬥',7],
    ['divine','自然之神','攻下三路共 6 座塔，並在正式戰擊敗會考魔王',7]
  ].map(([id,name,desc,target])=>({id,name,desc,target}));
  // 收藏頁不需要下載整份自然題庫。列舉正式站 ID，避免把推塔或自由對戰當成車站。
  // 擴站到 85 站時沒有人回來改這份清單，三面路線勳章就一直停在舊的 14／12／14 ——
  // 學生把新站全打完，進度條仍顯示滿格或對不上。改讀 sci-stations.js 這份唯一真相。
  // 沒載到站表才退回舊的 40 站；退成空陣列會讓 target 變 0，反而直接送章。
  const LEGACY_ROUTES={
    biology:'cell diffuse photo resp transport digest circ nerve repro gene evo eco lit exp'.split(' ').map(k=>'bio-'+k),
    matter:'density conc dilute speed heat power pressure buoy ohm circuit lit exp'.split(' ').map(k=>'ph-'+k),
    earth:'layer plate rock erode air front typhoon ocean moon eclipse earthmove star lit exp'.split(' ').map(k=>'ea-'+k)
  };
  const LANES={biology:'bio',matter:'phy',earth:'earth'};
  const LANE_NAMES={biology:'生物線',matter:'理化線',earth:'地科線'};
  function routesNow(){
    const all=w.SciStations&&w.SciStations.LIST;
    if(!Array.isArray(all)||!all.length)return LEGACY_ROUTES;
    const out={};
    for(const id of Object.keys(LANES))out[id]=all.filter(s=>s.lane===LANES[id]).map(s=>s.id);
    return Object.values(out).every(ids=>ids.length)?out:LEGACY_ROUTES;
  }
  /* 百戰英雄與千題霸主吃的是「累計完成題數」，而這個數字一天能漲多少原本沒有上限 ——
   * 用試戰以外的最短一場反覆重開，千題霸主一個晚上就能掛到手。
   * 一天 200 題是正常作答碰不到的量（一場六到十題，等於要連打二十場以上）。 */
  const DAY_TOTAL_CAP=200;
  const towers=['bio-1','bio-2','phy-1','phy-2','earth-1','earth-2'];
  const beasts=['vine','moth','acid','gravity','whale','electro','rift','fox'];
  const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
  const plus=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
  const day=ms=>Math.floor((ms+8*3600000)/86400000); // 臺灣午夜
  function get(id){
    try{
      const data=JSON.parse(w.localStorage.getItem(prefix+id));
      return data && typeof data==='object' && !Array.isArray(data)?data:{};
    }catch(_){return {};}
  }
  let temporary=null;
  const saved=()=>temporary||get(key);
  function save(state,keep){
    try{w.localStorage.setItem(prefix+key,JSON.stringify(state));temporary=null;return true;}
    catch(_){if(keep)temporary=state;return false;}
  }
  function xp(hero){
    if(!heroes.includes(hero))return 0;
    try{
      if(w.SciAwake)return count(w.SciAwake.read(hero).xp);
      return count(Number(w.localStorage.getItem(prefix+'awake.v1.'+hero)));
    }catch(_){return 0;}
  }
  const correctSum=()=>heroes.reduce((n,h)=>plus(n,xp(h)),0);
  const unlocked=(h,id)=>heroes.includes(h)&&skins.some(s=>s.id===id&&xp(h)>=s.need);
  function skin(hero,profile=saved()){
    const id=profile.equipped?.[hero];
    return unlocked(hero,id)?id:'base';
  }
  function art(hero,id=skin(hero)){
    return heroes.includes(hero)&&id!=='base'&&skins.some(s=>s.id===id)?
      'assets/img/skins/'+hero+'-'+id+'.webp':'';
  }
  function equip(hero,id){
    if(!unlocked(hero,id))return false;
    const state=saved();
    return save({...state,equipped:{...state.equipped,[hero]:id}},false);
  }
  function pin(id){
    const state=saved();
    if(id!==''&&!view({...legacy,...state}).medals.some(m=>m.id===id&&m.earned))return false;
    return save({...state,pinned:id},false);
  }
  function addDay(state,d){
    if(state.lastDay>=d)return;
    state.streak=state.lastDay===d-1?count(state.streak)+1:1;
    state.bestStreak=Math.max(count(state.bestStreak),state.streak);
    state.lastDay=d;
  }
  // 只在還沒有正式收藏結算的舊帳號讀取票夾。戰績票沒有作答總數，不從百分比反推。
  function previous(){
    const state={maxCombo:0},days=new Set();
    const now=Date.now();
    try{
      const store=w.localStorage;
      for(let i=0,n=store.length;i<n;i++){
        const k=store.key(i);
        if(!k?.startsWith(prefix+receiptKey))continue;
        const r=get(k.slice(prefix.length));
        if(!r.serial||k!==prefix+receiptKey+r.serial||r.sample||r.trial||
          typeof r.won!=='boolean'||!count(r.at)||r.at>now||
          !['bio','phy','earth','hub'].includes(r.lane)||
          !['id','code','name','acc','grade','hero','combo','secs'].every(field=>typeof r[field]==='string'))continue;
        days.add(day(r.at));
        state.completed=true;
        state.maxCombo=Math.max(state.maxCombo,count(Number(r.combo)));
        if(r.won&&r.acc==='100%')state.perfect=true;
      }
    }catch(_){}
    [...days].sort((a,b)=>a-b).forEach(d=>addDay(state,d));
    return state;
  }
  const legacy=saved().recorded?{}:previous();
  const profile=()=>({...legacy,...saved()});
  function view(s){
    const stations=get('towers'),passes=get('tickets'),pets=get('beasts'),wins=get('boss.v1').wins;
    const won=id=>stations[id]==='won'||(count(passes[id]?.n)>0&&count(passes[id]?.t)>0);
    const cleared=towers.filter(id=>stations[id]==='won').length;
    const boss=s.boss===true||heroes.some(h=>count(wins?.[h]))||won('boss-final');
    const total=Math.max(count(s.total),correctSum());
    const streak=[0,1].includes(day(Date.now())-count(s.lastDay))?count(s.streak):0;
    const progress={
      hundred:total,thousand:total,combo:count(s.maxCombo),perfect:+(s.perfect===true),comeback:+(s.comeback===true),
      tamer:beasts.filter(id=>pets[id]?.stage==='pet').length,streak,divine:cleared+Number(boss)
    };
    const routes=routesNow();
    for(const [id,ids] of Object.entries(routes))progress[id]=ids.filter(won).length;
    progress.awaken=Number(s.completed===true||total>0||boss||cleared>0||progress.tamer>0||
      progress.biology+progress.matter+progress.earth>0);
    const earned=new Set(Array.isArray(s.earned)?s.earned:[]);
    if(count(s.bestStreak)>=7)earned.add('streak');
    const list=medals.map(m=>{
      // 路線勳章的門檻就是那條路線現在有幾站，寫死的數字會跟著擴站一起過期。
      const ids=routes[m.id];
      const target=ids?ids.length:m.target;
      const desc=ids?'通過'+LANE_NAMES[m.id]+'全部 '+target+' 站':m.desc;
      const value=earned.has(m.id)?target:Math.min(target,progress[m.id]);
      return {...m,target,desc,value,earned:value>=target};
    });
    return {
      medals:list, total,streak,
      pinned:list.some(m=>m.earned&&m.id===s.pinned)?s.pinned:'',
      equipped:Object.fromEntries(heroes.map(hero=>[hero,skin(hero,s)]))
    };
  }
  const read=()=>view(profile());
  const earnedIds=summary=>summary.medals.filter(m=>m.earned).map(m=>m.id);
  // 先保留進場時的狀態。勝利寫入塔、首通票與覺醒值之後，仍可辨識本場新解鎖的勳章。
  let before=read();
  function record(r){
    if(!r||r.trial||w.SciBoss?.trial||!heroes.includes(r.hero)||typeof r.won!=='boolean'||
       !count(r.total)||count(r.ok)!==r.ok||r.ok>r.total)return {medals:[],saved:false};
    const state=profile();
    const old=new Set(earnedIds(before).concat(Array.isArray(state.earned)?state.earned:[]));
    // 呼叫時本場答對數已計入 XP，先排除它，再累加實際總題數。保留同分頁前一場的下限。
    const previousTotal=Math.max(count(state.total),before.total,correctSum()-r.ok);
    // 每日上限。跨日就重新計數；今天剩多少額度就只認多少題。
    const today=day(Date.now());
    if(state.totalDay!==today){state.totalDay=today;state.todayTotal=0;}
    const room=Math.max(0,DAY_TOTAL_CAP-count(state.todayTotal));
    const counted=Math.min(r.total,room);
    state.todayTotal=count(state.todayTotal)+counted;
    state.total=plus(previousTotal,counted);
    state.recorded=true;
    state.completed=true;
    state.maxCombo=Math.max(count(state.maxCombo),Math.min(count(r.maxCombo),r.ok));
    if(r.won&&r.total===r.ok)state.perfect=true;
    if(r.won&&r.lowHP===true)state.comeback=true;
    if(r.won&&r.boss===true)state.boss=true;
    addDay(state,day(Date.now()));
    before=view(state);
    state.earned=earnedIds(before);
    return {medals:state.earned.filter(id=>!old.has(id)),saved:save(state,true)};
  }
  w.SciHonor={skins,medals,read,record,equip,pin,xp,skin,art};
})(window);
