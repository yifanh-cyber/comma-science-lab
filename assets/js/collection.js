(function(){
  'use strict';
  const $=id=>document.getElementById(id),H=window.SciHeroes,C=window.SciHonor;
  const q=new URLSearchParams(location.search);
  const station=window.SciAwake.metroParams(q), target=q.get('back');
  const route='metro.html'+(station.size?'?'+station:'');
  const paths={
    select:['回選角','select.html'+(station.size||q.get('via')==='metro'?'?back=metro&'+station:'')],
    forge:['回工坊','forge.html'],beast:['回魔獸巢','beast.html'],map:['回推塔','map.html']
  };
  const [backName,backLink]=Object.prototype.hasOwnProperty.call(paths,target)?paths[target]:['回路網',route];
  $('home').href=backLink;$('home').title=backName;$('home').setAttribute('aria-label',backName);
  const palette={base:'#9ec4ff',mecha:'#78e4ff',ice:'#aceaff',eastern:'#ffd887',galaxy:'#baa4ff',fallen:'#ff8572'};
  const labels={base:'ORIGINAL',mecha:'MECHA',ice:'FROST',eastern:'MYTH',galaxy:'GALAXY',fallen:'FALLEN'};
  const short=id=>id==='base'?'原裝':C.skins.find(s=>s.id===id).name;
  const pic=(hero,id)=>C.art(hero,id)||window.SciGear.evoImg(hero)||H.map[hero].action;
  const medalArt=id=>'assets/img/medals/'+id+'.webp';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  let state=C.read(), hero=H.list.find(h=>h.key===q.get('hero'))||H.current();
  const preferred=()=>state.equipped[hero.key]==='base'?'galaxy':state.equipped[hero.key];
  let chosen=C.skins.find(s=>s.id===q.get('skin'))?.id||preferred();
  let medal=state.medals.find(m=>m.id===q.get('medal'))?.id||state.pinned||'awaken';
  let badges=q.get('tab')==='medals'||q.has('medal'),timer;
  function toast(msg){
    clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;
    timer=setTimeout(()=>$('toast').hidden=true,2300);
  }
  function remember(){
    const url=new URL(location.href);
    url.searchParams.set('hero',hero.key);
    url.searchParams.delete('tab');
    url.searchParams.delete(badges?'skin':'medal');
    url.searchParams.set(badges?'medal':'skin',badges?medal:chosen);
    try{history.replaceState(null,'',url);}catch(_){}
  }
  function openTab(isMedal){
    badges=isMedal;
    draw();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function card(root,kind,id,html,onClick){
    const b=document.createElement('button');
    b.type='button';b.dataset[kind]=id;b.innerHTML=html;b.onclick=onClick;
    $(root).appendChild(b);return b;
  }
  const icon='<i class="sign"></i>';
  for(const h of H.list){
    const b=card('roster','hero',h.key,'<img alt="" src="assets/img/metro/avatar-'+h.key+'.webp"><span>'+h.name+'</span>',()=>{
      if(hero!==h){hero=h;chosen=preferred();draw();}
    });
    b.title=h.name;
    b.setAttribute('aria-label',h.name);
  }
  C.skins.forEach(s=>{
    const b=card('skinList','skin',s.id,'<img alt=""><span>'+short(s.id)+'</span>'+icon,()=>{chosen=s.id;draw();});
    b.style.setProperty('--hue',palette[s.id]);
  });
  C.medals.forEach(m=>card('medalList','medal',m.id,
    '<img alt="" src="'+medalArt(m.id)+'"><span>'+m.name+'</span>'+icon,()=>{medal=m.id;draw();}));
  function decorate(b,active,locked,worn,caption){
    b.setAttribute('aria-pressed',String(active));
    b.classList.toggle('locked',locked);
    b.classList.toggle('on',worn);
    b.setAttribute('aria-label',caption+(locked?'，尚未解鎖':worn?'，使用中':'，已解鎖'));
    b.querySelector('.sign').innerHTML=locked?svg('lock'):worn?svg('check'):'';
  }
  function progress(key,heading,status,msg,value,limit){
    $(key+'Title').textContent=heading;
    $(key+'Status').textContent=status;
    $(key+'Rule').textContent=msg;
    $(key+'Progress').style.width=Math.min(100,(limit?100*value/limit:100))+'%';
  }
  function display(src,caption,legend,color){
    const node=$('heroArt');
    if(node.getAttribute('src')!==src){
      node.src=src;node.alt=caption;
      if(!reduce.matches&&node.animate) {
        node.getAnimations().filter(a=>a.id==='reveal').forEach(a=>a.cancel());
        node.animate([{opacity:.25,transform:'scale(.86) translateY(6%)',filter:'brightness(2.35)'},
          {opacity:1,transform:'scale(1.03) translateY(0)',offset:.62},
          {opacity:1,transform:'none'}],{id:'reveal',duration:520,easing:'cubic-bezier(.22,.67,.36,1)'});
      }
    }
    $('legend').textContent=legend;$('artName').textContent=caption;
    $('zoomArt').setAttribute('aria-label','放大欣賞'+caption);
    document.body.style.setProperty('--light',color);
  }
  function skinPanel(){
    const n=C.xp(hero.key), active=state.equipped[hero.key];
    const s=C.skins.find(v=>v.id===chosen), locked=n<s.need, worn=active===chosen;
    $('heroName').textContent=hero.name;
    $('heroEnglish').textContent=hero.en;
    $('school').textContent=hero.field+' · '+hero.role;
    $('unlocked').textContent='限定造型 '+C.skins.filter(s=>s.need&&n>=s.need).length+' / 5';
    $('roster').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hero===hero.key)));
    Array.from($('skinList').children).forEach((b,i)=>{
      const choice=C.skins[i], src=pic(hero.key,choice.id);
      const img=b.querySelector('img');
      if(img.getAttribute('src')!==src)img.src=src;
      decorate(b,chosen===choice.id,n<choice.need,choice.id===active,short(choice.id));
    });
    const missing=s.need-n;
    const next=C.skins.find(s=>s.need>n);
    const message=locked?'再答對 '+missing+' 題即可解鎖':next?'再答對 '+(next.need-n)+' 題解鎖「'+next.name+'」':'已集齊這位英雄的五套限定造型';
    const goal=locked?s.need:next?.need;
    progress('skin',locked?'解鎖進度':worn?'穿戴中':'已解鎖',goal?n+' / '+goal+' 題':'答對 '+n+' 題',message,n,goal);
    $('equip').disabled=locked||worn&&chosen==='base';
    $('equip').innerHTML=locked?svg('lock')+'尚未解鎖':worn?chosen==='base'?'原裝使用中':'卸下造型':chosen==='base'?'換回原裝':svg('shield')+'穿上造型';
    $('go').href=route;
    $('go').querySelector('span').textContent=H.current().key===hero.key?'前往路網':'選定出戰';
    $('go').title='派'+hero.name+'穿著'+short(active)+'前往路網';
    display(pic(hero.key,chosen),s.name,labels[s.id]+'　·　'+(worn?'穿戴中':'試穿預覽'),palette[s.id]);
  }
  function medalPanel(){
    const selected=state.medals.find(m=>m.id===medal);
    const worn=state.pinned===medal, earned=selected.earned;
    $('earned').textContent='已獲得 '+state.medals.filter(m=>m.earned).length+' / 12';
    Array.from($('medalList').children).forEach((b,i)=>{
      const m=state.medals[i];
      decorate(b,medal===m.id,!m.earned,state.pinned===m.id,m.name);
    });
    progress('medal',worn?'佩戴中':earned?'已獲得':'獲得條件',selected.value+' / '+selected.target,selected.desc,selected.value,selected.target);
    $('pin').disabled=!earned;
    $('pin').innerHTML=!earned?svg('lock')+'尚未獲得':worn?'卸下勳章':svg('award')+'佩戴勳章';
    const lane=({biology:'bio',matter:'phy',earth:'earth'})[medal];
    const [link,cta]=['divine','combo'].includes(medal)?['map.html','前往推塔']:medal==='tamer'?['beast.html','前往魔獸巢']:
      [lane?'metro.html?line='+lane:route,lane?'前往'+({bio:'生物',phy:'理化',earth:'地科'})[lane]+'線':'前往路網'];
    $('study').href=link;$('study').innerHTML=cta+svg('leftLong');
    const order=String(state.medals.indexOf(selected)+1).padStart(2,'0');
    display(medalArt(medal),selected.name,'MEDAL  '+order+'　·　'+(worn?'佩戴中':earned?'已獲得':'勳章預覽'),'#ffce80');
  }
  function draw(){
    document.body.dataset.tab=badges?'medals':'skins';
    document.body.dataset.style=badges?'medal':chosen;
    $('roster').hidden=badges;
    $('wardrobe').hidden=badges;$('achievements').hidden=!badges;
    $('skinsTab').setAttribute('aria-pressed',String(!badges));
    $('badgesTab').setAttribute('aria-pressed',String(badges));
    $('skinCount').textContent=H.list.reduce((n,h)=>n+C.skins.filter(s=>s.need&&C.xp(h.key)>=s.need).length,0)+' / 25';
    $('badgeCount').textContent=state.medals.filter(m=>m.earned).length+' / 12';
    $('skinNow').textContent=badges?'累計作答 '+state.total+' 題':'已穿戴 · '+short(state.equipped[hero.key]);
    const current=state.medals.find(m=>m.id===state.pinned);
    $('medalNow').innerHTML=badges?'連續學習 '+state.streak+' 天':(current?'<img alt="" src="'+medalArt(current.id)+'">'+current.name:svg('award')+'未佩戴勳章')+' ›';
    $('medalNow').disabled=badges;
    const toAwake=new URLSearchParams(station);
    toAwake.set('hero',hero.key);
    if(['map','metro','forge','select'].includes(target))toAwake.set('back',target);
    if(q.get('via')==='metro')toAwake.set('via','metro');
    $('awake').href='awake.html?'+toAwake;
    if(badges)medalPanel();else skinPanel();
    remember();
  }
  function updated(ok,msg) {
    state=C.read();draw();
    toast(ok?msg:'目前無法儲存，請檢查瀏覽器的儲存空間。');
    if(ok&&!reduce.matches) $('heroArt').animate([{filter:'brightness(2.5) saturate(1.3)'},{filter:'brightness(1)'}],{duration:580});
  }
  $('go').onclick=()=>H.choose(hero.key);
  $('equip').onclick=()=>{
    const id=state.equipped[hero.key]===chosen?'base':chosen;
    const ok=C.equip(hero.key,id);
    if(ok)chosen=id;
    updated(ok,hero.name+'已換上'+short(id));
  };
  $('pin').onclick=()=>{
    const id=state.pinned===medal?'':medal;
    updated(C.pin(id),id?'已佩戴「'+state.medals.find(m=>m.id===id).name+'」':'已卸下勳章');
  };
  $('medalNow').onclick=()=>{medal=state.pinned||medal;openTab(true);};
  $('skinsTab').onclick=()=>openTab(false);
  $('badgesTab').onclick=()=>openTab(true);
  function step(n){
    const a=badges?state.medals:C.skins;
    const i=a.findIndex(m=>m.id===(badges?medal:chosen));
    const id=a[(i+n+a.length)%a.length].id;
    if(badges)medal=id;else chosen=id;
    draw();
  }
  $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
  $('help').onclick=()=>$('guide').showModal();
  $('zoomArt').onclick=()=>{
    $('viewer').querySelector('img').src=$('heroArt').src;
    $('viewer').querySelector('h2').textContent=(badges?'':hero.name+' ・ ')+$('artName').textContent;
    $('viewer').showModal();
  };
  document.querySelectorAll('dialog').forEach(d=>{
    d.querySelector('.dismiss').onclick=()=>d.close();
    d.addEventListener('click',e=>{if(e.target===d)d.close();});
  });
  window.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}
  });
  window.addEventListener('storage',()=>{state=C.read();draw();});
  window.addEventListener('pageshow',e=>{if(e.persisted){state=C.read();draw();}});
  $('starsRing').innerHTML=Array.from({length:96},(_,i)=>'<g transform="rotate('+i*3.75+')">'+(i%8===0?
    '<path d="M0-303 7-279 0-257-7-279Z" fill="#17182a"/><path d="M0-293 3-279 0-267-3-279Z" fill="currentColor"/><path d="M-14-264 0-246 14-264"/>':'<path d="M0-262v'+(i%4?4:11)+'"/>')+'</g>').join('');
  $('stars').innerHTML=Array.from({length:96},(_,i)=>'<i style="left:'+(i*193%997)/10+'%;top:'+(i*71%991)/10+'%;--s:'+(i%11?i%3+1:6)+'px;animation-delay:-'+(i*7%65)/10+'s"></i>').join('');
  draw();
})();
