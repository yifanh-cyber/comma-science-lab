(function(){
  'use strict';
  if(document.querySelector('[data-adaptive68]'))return;
  const page=location.pathname.split('/').pop().replace(/\.html$/,'')||'index';
  const anchor={index:'.hact',daily:'main',battle:'#result .honors',stars:'.mapFoot'}[page];
  const parent=anchor&&document.querySelector(anchor);
  if(!parent || (page==='battle' && (window.SciBoss?.trial||new URLSearchParams(location.search).get('trial')==='1')))return;
  const link=document.createElement('a');
  function linkTo(){
    const query=new URLSearchParams(location.search), target=new URLSearchParams({from:page});
    for(const k of ['station','line','kp']){
      const val=query.get(k)||(k==='station' && page==='battle'?query.get('topic'):null);
      if(val && /^[a-zA-Z0-9_-]{1,64}$/.test(val))target.set(k,val);
    }
    if(page==='daily'&&query.get('from')==='stars')target.set('via','stars');
    link.href='adaptive68.html?'+target;
  }
  linkTo();
  for(const type of ['click','pointerdown','contextmenu','focus'])link.addEventListener(type,linkTo);
  link.dataset.adaptive68='1';
  link.textContent='迷思診斷室 · 理化 5 站';
  link.setAttribute('aria-label','迷思診斷室，限理化線五站');
  link.style.cssText='display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;max-width:100%;min-height:42px;padding:8px 14px;border:1px solid #428d99;border-radius:10px;background:#123643;color:#a6ffea;text-decoration:none;font-size:15px;line-height:1.5;letter-spacing:.04em;white-space:nowrap;flex-shrink:0';
  if(page==='index'||page==='stars'){
    const row=document.createElement('div');
    row.style.cssText='text-align:center;margin:10px auto;position:relative;z-index:1';
    row.append(link);
    if(page==='stars'){
      const heading=document.querySelector('.stationStat');
      if(heading){heading.after(row);return}
    }
    parent.after(row);
  }else{
    const row=document.createElement('div');
    row.style.cssText='display:flex;justify-content:center;margin:8px auto 14px;width:100%';
    row.append(link);
    parent.append(row);
  }
})();