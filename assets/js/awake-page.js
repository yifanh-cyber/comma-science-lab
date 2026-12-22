(function () {
  'use strict';
  const H=window.SciHeroes, A=window.SciAwake, $=id=>document.getElementById(id);
  const q=new URLSearchParams(location.search);
  const back=q.get('back'),via=q.get('via')==='metro'||q.has('station');
  const station=A.metroParams(q);
  const railway='metro.html'+(station.size?'?'+station:'');
  let hero=H.map[q.get('hero')]||H.current(),stage=A.tiers.indexOf(q.get('tier'));
  let beast=false;
  const backPages={select:['回選角','select.html'+(via?'?back=metro&'+station:'')],forge:['回工坊','forge.html'],map:['回推塔','map.html']};
  if(Object.prototype.hasOwnProperty.call(backPages,back)){
    const [text,url]=backPages[back];
    $('back').querySelector('span').textContent=text;$('back').href=url;
  }else $('back').href=railway;

  // 法陣的刻度與星芒。全程沿用英雄原圖，切換時只變更光色與形態。
  $('ticks').innerHTML=Array.from({length:120},(_,i)=>{
    const mark=i%10===0?'<path d="M0-312 9-291 0-271-9-291Z" fill="#16243b" stroke-width="1.4"/><path d="M0-303 4-291 0-279-4-291Z" fill="currentColor"/><path d="M0-261 20-232 0-216-20-232Z"/>':'';
    return '<g transform="rotate('+i*3+')"><path d="M0-289v'+(i%5?6:18)+'"/>'+mark+'</g>';
  }).join('');
  $('dust').innerHTML=Array.from({length:58},(_,i)=>'<i style="left:'+((i*37)%100)+'%;top:'+((i*71)%98)+'%;animation-delay:-'+(i%13)*.4+'s;--size:'+(i%5===0?4:2)+'px"></i>').join('');
  for(const h of H.list) {
    const b=document.createElement('button');
    b.type='button';b.dataset.hero=h.key;b.style.setProperty('--shade',A.heroes[h.key].color);
    b.innerHTML='<picture><source media="(max-width:850px)" srcset="assets/img/metro/avatar-'+h.key+'.webp"><img alt="" src="'+A.img(h.key,'eyes')+'"></picture><span>'+h.name+'</span><b></b>';
    b.onclick=()=>{hero=h;stage=-1;beast=false;render();};
    $('roster').append(b);
  }
  A.tiers.forEach((t,i)=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.rank=t;
    b.innerHTML='<div><img alt=""><svg aria-hidden="true"><use href="#lock"/></svg></div><strong>'+t+'</strong>';
    b.onclick=()=>{stage=i;beast=true;render();};
    $('tiers').append(b);
  });
  function showFigure(){
    const image=$('figure');
    image.src=A.img(hero.key,beast?A.tiers[stage]:'fusion');
    image.alt=beast?A.tiers[stage]+' '+A.heroes[hero.key].pets[stage]:hero.name+'與'+A.heroes[hero.key].pets[3]+'的合體立繪';
    image.classList.toggle('pet',beast);
    $('switch').querySelector('span').textContent=beast?'查看英雄':'查看神獸';
    $('switch').setAttribute('aria-pressed',String(beast));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches && image.animate){
      image.animate([{opacity:.3,filter:'brightness(2)',transform:'scale(.88) translateX(-3%)'},{opacity:1,filter:'brightness(1)',transform:'none'}],{duration:440,easing:'cubic-bezier(.2,.75,.25,1)'});
    }
  }
  function render() {
    const key=hero.key,h=A.heroes[key],s=A.read(key);
    if(stage<0)stage=s.i;
    const t=A.tiers[stage],chosen=Math.max(1,stage);
    document.body.style.setProperty('--a',h.color);
    document.body.dataset.hero=key;
    $('name').textContent=hero.name;$('english').textContent=hero.en;
    $('role').textContent=hero.field+'  /  '+hero.role;
    $('rank').textContent=s.tier;
    $('rank').dataset.rank=s.tier;
    $('rank').title='目前階級 '+s.tier;
    $('xp').textContent=s.xp;
    $('next').textContent=s.next?'再答對 '+s.left+' 題升 '+A.tiers[s.i+1]:'已達最高階';
    $('fill').style.width=s.fraction*100+'%';
    $('vista').src=hero.scene;
    for(const b of $('roster').children) {
      b.setAttribute('aria-pressed',String(b.dataset.hero===key));
      b.querySelector('b').textContent=A.read(b.dataset.hero).tier;
    }
    Array.from($('tiers').children).forEach((b,i)=>{
      const tier=A.tiers[i];
      b.setAttribute('aria-pressed',String(stage===i));
      b.setAttribute('aria-label',tier+' '+h.pets[i]+(i>s.i?'，累計答對 '+A.steps[i]+' 題解鎖':i===s.i?'，目前階級':'，已解鎖'));
      b.querySelector('img').src=A.img(key,tier);
      b.classList.toggle('locked',i>s.i);
    });
    $('pet').textContent=h.pets[stage]+' ・ '+A.stages[stage];
    $('unlock').textContent=stage===s.i?'目前階級':stage>s.i?'預覽 · 累計答對 '+A.steps[stage]+' 題解鎖':'已解鎖';
    $('sigil').src='assets/img/fx/'+key+'-ultimate.webp';
    $('skill').textContent=h.skill;$('desc').textContent=h.desc;
    $('condition').textContent=stage?t+' 每場答對 '+A.charge[stage]+' 題，自動施放一次':'升到 SR 後，每場答對 5 題自動施放一次';
    const trial=new URLSearchParams({node:'boss-final',back:'metro',trial:'1',hero:key,awake:A.tiers[chosen]});
    if(['select','forge','metro','map'].includes(back))trial.set('origin',back);
    if(via)trial.set('via','metro');
    station.forEach((v,k)=>trial.set(k,v));
    $('trial').href='battle.html?'+trial;
    $('trial').querySelector('span').textContent=A.tiers[chosen]+' 魔王試戰';
    const dest=new URLSearchParams(station);
    dest.set('hero',key);
    if(['select','forge','metro','map','beast'].includes(back))dest.set('back',back);
    if(via)dest.set('via','metro');
    $('fromAwake').href='collection.html?'+dest;
    $('deploy').href=railway;
    $('deploy').querySelector('span').textContent='派'+hero.name+'出戰 · 前往路網';
    showFigure();
    const url=new URL(location.href);
    url.searchParams.set('hero',key);url.searchParams.set('tier',t);
    try {history.replaceState(null,'',url);} catch(_){/* 某些離線瀏覽器禁止改網址 */ }
  }
  $('switch').onclick=()=>{beast=!beast;showFigure();};
  $('evolution').onclick=()=>A.play(hero.key,stage,'evolve',true);
  $('playFx').onclick=()=>A.play(hero.key,Math.max(1,stage),'preview');
  $('playFx').onpointerenter=()=>window.SciAwakeFX?.warm(hero.key,A.tiers[stage],'preview');
  $('deploy').onclick=()=>H.choose(hero.key);
  $('help').onclick=()=>$('guide').showModal();
  $('guide').querySelector('.close').onclick=()=>$('guide').close();
  window.addEventListener('pageshow',ev=>{if(ev.persisted)render();});
  window.addEventListener('storage',ev=>{if(!ev.key||ev.key.startsWith('commaScienceArena.awake.')){stage=-1;render();}});
  render();
})();
