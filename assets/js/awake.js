/* 英雄在結算時獲得答對題數。裝備、錯題本與魔王稱號各自維持原來的存檔。 */
(function (w) {
  'use strict';
  const tiers = ['R','SR','SSR','UR'];
  const steps = [0,10,30,60];
  const charge = [0,5,4,3];
  const stages = ['初遇','共鳴','覺醒','神契'];
  const heroes = {
    thunder:{skill:'天罰・萬雷崩滅',color:'#72bbff',pets:['小雷龍','雷角龍','蒼雷飛龍','九天雷龍'],damage:120,desc:'雷龍俯衝，追加 120 點傷害。'},
    life:{skill:'神凰・萬物復甦',color:'#68f1c5',pets:['小鳳鳥','翠羽鳳','聖樹鳳凰','不死神凰'],damage:60,desc:'追加 60 點傷害，回復最多 20 點生命。'},
    element:{skill:'禁術・九尾星爆',color:'#d1a2ff',pets:['小星狐','三尾靈狐','六尾星狐','九尾天狐'],damage:70,desc:'追加 70 點傷害。下一題若有三個以上選項，排除一個錯誤選項。'},
    titan:{skill:'終焉・地核崩裂',color:'#ff9c6d',pets:['小火獅','赤焰獅','熔岩聖獅','太陽神獅'],damage:60,desc:'追加 60 點傷害，擋下下一次答錯或超時的反擊。'},
    storm:{skill:'天狼・極夜風暴',color:'#87eefb',pets:['小雲狼','疾風狼','蒼穹翼狼','天狼神獸'],damage:75,desc:'追加 75 點傷害，下一題在順風加成外再延長 8 秒。'}
  };
  const prefix='commaScienceArena.awake.v1.';
  const valid = key => Object.prototype.hasOwnProperty.call(heroes,key);
  const number = value => Number.isSafeInteger(+value) && +value>0 ? +value : 0;
  function state(xp) {
    xp=number(xp);
    const i=steps.reduce((n,s,j)=>xp>=s?j:n,0);
    return {xp,i,tier:tiers[i],next:steps[i+1]||0,left:(steps[i+1]||xp)-xp,
      fraction:i===3?1:(xp-steps[i])/(steps[i+1]-steps[i])};
  }
  const memory=Object.create(null);
  function read(key) {
    if(!valid(key)) return state(0);
    if(key in memory) return state(memory[key]);
    try {return state(localStorage.getItem(prefix+key));} catch (_) {return state(0);}
  }
  function earn(key,correct) {
    const before=read(key);
    const gain=valid(key)?number(correct):0;
    const after=state(Math.min(before.xp+gain,Number.MAX_SAFE_INTEGER));
    let saved=!(key in memory);
    if(gain) {
      try {localStorage.setItem(prefix+key,String(after.xp));delete memory[key];saved=true;}
      catch (_) {memory[key]=after.xp;saved=false;}
    }
    return {before,after,gain,saved,up:after.i>before.i};
  }
  const img=(key,part)=>'assets/img/awake/'+key+'-'+String(part).toLowerCase()+'.webp';
  function play(key,i,mode,preview=false) {
    const h=heroes[key];
    if(!valid(key)||!tiers[i]) return Promise.resolve();
    return Promise.resolve().then(()=>w.SciAwakeFX?.play({
      key,mode,preview,tier:tiers[i],title:h.skill,subtitle:h.pets[i],color:h.color
    })).catch(()=>{}); // 沒有動畫時仍須結算、繼續出題
  }
  function metroParams(from) {
    const p=new URLSearchParams();
    const id=from.get('station')||from.get('topic');
    if(id && /^[a-z0-9_-]{1,64}$/i.test(id))p.set('station',id);
    if(['bio','phy','earth','all'].includes(from.get('line')))p.set('line',from.get('line'));
    return p;
  }
  w.SciAwake={tiers,steps,stages,charge,heroes,valid,state,read,earn,img,play,metroParams};
})(window);
