/* 對局內使用開場階級快照。下一場才套用結算時提升的新階級。 */
(function (w) {
  'use strict';
  const A=w.SciAwake;
  const $=id=>document.getElementById(id);
  function create(key,trial,params) {
    const hero=A.heroes[key],hud=$('awakeHud'),report=$('awakeReport');
    const tryTier=trial && params.get('trial')==='1' ? A.tiers.indexOf(params.get('awake')) : -1;
    const fromAwake=tryTier>0;
    const back=A.metroParams(params);
    back.set('hero',key);
    if (['select','forge','map','metro'].includes(params.get('origin')))back.set('back',params.get('origin'));
    if (fromAwake)back.set('tier',A.tiers[tryTier]);
    if(params.get('via')==='metro')back.set('via','metro');
    if(!fromAwake && (params.get('back')==='map'||params.get('lane')==='boss'))back.set('back','map');
    const href='awake.html?'+back;
    let startXP=0,tier=0,cast=false,shield=false,pending=false,settled=false;

    function redirect() {
      if (!fromAwake)return;
      ['briefLeave','leave','toMap'].forEach(id=>{
        const a=$(id);
        if(!a)return;
        a.href=href;a.textContent='回覺醒';a.hidden=false;
      });
    }
    function brief() {
      if(!fromAwake)return;
      redirect();
      const tip=$('trialTip');
      if(tip) tip.textContent=A.tiers[tryTier]+' 覺醒試戰 · 答對 '+A.charge[tryTier]+' 題施放「'+hero.skill+'」。不存檔、不發獎。';
    }
    function paint(n,message) {
      const cap=A.charge[tier];
      const total=startXP+n;
      const label=message||(cast?(shield?'護盾就緒':'已施放'):cap?'蓄能 '+n+'/'+cap:
        trial?'試戰不計分':total>=A.steps[1]?'結算升 SR':'累積 '+total+'/'+A.steps[1]);
      $('awStatus').textContent=label;
      $('awMeter').style.width=(cast?100:Math.min(100,100*(cap?n/cap:(trial?startXP:total)/A.steps[1])))+'%';
      hud.title=A.tiers[tier]+' '+hero.pets[tier]+' ・ '+(cap?hero.skill+'　'+hero.desc:'結算累計答對 10 題，下一場開啟必殺技');
    }
    function reset() {
      const state=A.read(key);
      startXP=state.xp;tier=fromAwake?tryTier:state.i;
      cast=shield=pending=settled=false;
      report.hidden=true;
      hud.style.setProperty('--pet',hero.color);
      hud.dataset.tier=A.tiers[tier];hud.dataset.casts='0';hud.dataset.casting='false';
      $('awPet').src=A.img(key,A.tiers[tier]);$('awRank').textContent=A.tiers[tier];
      $('awPet').alt=hero.pets[tier];
      hud.hidden=false;paint(0);
      if(tier)w.SciAwakeFX?.warm(key,A.tiers[tier],'battle');
    }
    function ready(n) {
      paint(n);
      return !!tier && !cast && n>=A.charge[tier];
    }
    async function release() {
      cast=true;
      hud.dataset.casts='1';hud.dataset.casting='true';
      paint(0,'施放中');
      try { await A.play(key,tier,'battle'); }
      finally { hud.dataset.casting='false'; }
      shield=key==='titan';
      pending=key==='element'||key==='storm';
      paint(0,pending?(key==='element'?'準備排除':'準備加時'):'');
      return {damage:hero.damage,heal:key==='life'?20:0};
    }
    function prepare(q,opts) {
      if(!pending){if(cast)paint(0);return 0;}
      pending=false;
      if(key==='storm'){paint(0,'本題 +8 秒');return 8;}
      if(q.opts.length>=3){
        const wrong=Array.from(opts.children).filter((b,i)=>i!==q.ans);
        const b=wrong[Math.floor(Math.random()*wrong.length)];
        b.disabled=true;b.classList.add('aw-removed');
        b.setAttribute('aria-label','已由星狐排除的錯誤選項');
        paint(0,'已排除一項');
      }else paint(0,'本題不排除');
      return 0;
    }
    function block() {
      if(!shield)return false;
      shield=false;paint(0,'護盾抵擋');return true;
    }
    function finish(correct) {
      if(settled)return;
      settled=true;
      const outcome=trial?null:A.earn(key,correct);
      const i=outcome?outcome.after.i:tier;
      const prefix=A.tiers[i]+' '+hero.pets[i];
      let title=prefix,detail='試戰不累積覺醒進度';
      if(outcome) {
        const {after,saved,gain,up,capped}=outcome;
        title=(up?'覺醒升階 · ':'')+prefix+'　+'+gain+' 題';
        detail=!saved?'瀏覽器無法儲存，本次進度僅留在此頁':
          capped?'今天這位英雄的覺醒值已達上限 '+A.DAY_CAP+' 題，明天繼續':
          '累計答對 '+after.xp+' 題'+(after.next?'，再 '+after.left+' 題升 '+A.tiers[i+1]:' ・ 已達最高階');
      }
      report.style.setProperty('--pet',hero.color);
      report.innerHTML='<img alt=""><div><strong></strong><small></small></div><a>看覺醒 ›</a>';
      report.querySelector('img').src=A.img(key,A.tiers[i]);
      report.querySelector('strong').textContent=title;
      report.querySelector('small').textContent=detail;
      report.querySelector('a').href=href;
      report.hidden=false;redirect();
      if(outcome?.up) {
        const replay=document.createElement('button');
        replay.type='button';replay.textContent='重播進化';
        replay.onclick=()=>A.play(key,i,'evolve');
        report.querySelector('div').append(replay);
        A.play(key,i,'evolve');
      }
    }
    return {brief,reset,ready,release,prepare,block,finish};
  }
  w.SciAwakeBattle={create};
})(window);
