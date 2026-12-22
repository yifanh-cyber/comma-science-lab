/* 收藏只影響戰場顯示。戰鬥數值、題目、獎勵與計時交給既有引擎。 */
(function(w){
  'use strict';
  const H=w.SciHonor;
  function bind(hero,q,trial,boss){
    const report=document.getElementById('honorReport');
    const award=document.getElementById('myMedal');
    const route=w.SciAwake.metroParams(q);
    if(q.get('back')==='beast') route.set('back','beast');
    else if(q.get('lane')==='boss'||q.get('back')==='map'||/^(bio|phy|earth)-[12]$/.test(q.get('node'))) route.set('back','map');
    route.set('hero',hero);
    let prior,art='',done=false;
    function refresh(){
      report.hidden=true;
      report.replaceChildren();
      done=false;
      prior=H.xp(hero);
      const s=H.read();
      const medal=s.medals.find(m=>m.id===s.pinned);
      award.hidden=!medal;
      if(medal){
        award.src='assets/img/medals/'+medal.id+'.webp';
        award.alt=medal.name;award.title=medal.name;
      }
      art=H.art(hero,s.equipped[hero]);
      const figure=document.getElementById('meFig');
      figure.dataset.look=s.equipped[hero];
      // 戰績票從 alt 取得英雄名，造型獨立顯示。
      document.getElementById('meImg').title=H.skins.find(skin=>skin.id===s.equipped[hero]).name;
    }
    function item(name,img,param,id){
      const a=document.createElement('a');
      const image=document.createElement('img');
      image.alt='';image.src=img;
      const args=new URLSearchParams(route);
      args.set(param,id);
      a.href='collection.html?'+args;
      a.append(image,document.createTextNode(name+' ›'));
      report.appendChild(a);
    }
    function settle(won,state) {
      if(done||trial)return;
      done=true;
      const unlocked=H.record({hero,won,trial,boss:!!boss,total:state.total,
        ok:state.ok,maxCombo:state.maxCombo,lowHP:!!state.lowHP});
      const xp=H.xp(hero);
      const styles=H.skins.filter(s=>s.need>prior&&s.need<=xp);
      if(unlocked.saved&&!unlocked.medals.length&&!styles.length)return;
      const label=document.createElement('strong');
      label.textContent=unlocked.saved?'新收藏':'無法儲存收藏，請檢查瀏覽器空間。';
      report.appendChild(label);
      if(unlocked.saved){
        styles.forEach(s=>item(s.name,H.art(hero,s.id),'skin',s.id));
        unlocked.medals.forEach(id=>{
          const medal=H.medals.find(m=>m.id===id);
          if(medal)item(medal.name,'assets/img/medals/'+id+'.webp','medal',id);
        });
      }
      report.hidden=false;
    }
    refresh();
    return {refresh,settle,get art(){return art;}};
  }
  w.SciHonorBattle={bind};
})(window);
