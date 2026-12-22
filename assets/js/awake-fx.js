/* 覺醒演出。只負責呈現，不判斷傷害、進度或發獎。 */
(() => {
  'use strict';
  const palette = {thunder:'#65baff',life:'#7cfb9e',element:'#d789ff',titan:'#ff823e',storm:'#7fefff'};
  const known = k => Object.prototype.hasOwnProperty.call(palette,k);
  const tierOf = v => ['R','SR','SSR','UR'].includes(String(v).toUpperCase()) ? String(v).toUpperCase() : 'UR';
  const art = (key,kind) => 'assets/img/awake/'+key+'-'+kind+'.webp';
  const duration = {battle:1540,preview:3200,evolve:2080};
  const warmCache = new Map();
  function warm(key,tier,mode='preview') {
    if(!known(key)) return;
    // 只保留目前英雄的解碼提示，避免在低記憶體裝置常駐五套大圖。
    const ids = mode==='evolve' ? [tierOf(tier).toLowerCase()] : ['eyes','banner','fusion'];
    for (const kind of ids) {
      const path=art(key,kind);
      if (warmCache.has(path)) continue;
      const image=new Image();
      image.decoding='async';
      image.src=path;
      image.decode?.().catch(()=>warmCache.delete(path));
      warmCache.set(path,image);
      if(warmCache.size>4) warmCache.delete(warmCache.keys().next().value);
    }
  }

  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=v=>Math.max(0,Math.min(1,v));
  const ivory='#ffedbc';
  // 固定種子讓電弧與裂痕隨時間延展，不會每幀重新隨機閃動。
  function paintField(canvas,key,color,evolve) {
    const c=canvas.getContext('2d');
    if(!c) return ()=>{};
    let seed=12731, w=0,h=0,r,small;
    const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const sparks=Array.from({length:86},()=>[random()*tau,random(),random(),random()]);
    const seam=Array.from({length:14},(_,i)=>Array.from({length:17},(_,j)=>
      [(i%2 ? .29:.4)+j*(.052+random()*.009), (random()-.5)*.18]));
    function resize(){
      w=canvas.clientWidth;h=canvas.clientHeight;
      if(!w||!h)return;
      small=w<600;
      const dpr=Math.min(window.devicePixelRatio||1,1.8,Math.sqrt(2200000/(w*h)));
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      // 半徑 1 對應主角立繪半高，讓光環不受手機畫面長寬比影響。
      r=Math.min(.39*h,.47*w);
      c.setTransform(dpr*r,0,0,dpr*r,dpr*w*.5,dpr*h*.446);
      c.lineJoin='round';c.lineCap='round';
    }
    const stroke=(ink,width,opacity)=>{
      c.strokeStyle=ink;c.lineWidth=width;c.globalAlpha=clamp(opacity);c.stroke();
    };
    const fill=(ink,opacity)=>{
      c.fillStyle=ink;c.globalAlpha=clamp(opacity);c.fill();
    };
    function star(x,y,size,ink,amount) {
      c.save();c.translate(x,y);c.scale(size,size);c.beginPath();
      c.moveTo(0,-1);c.quadraticCurveTo(.075,-.09,.69,0);
      c.quadraticCurveTo(.075,.09,0,1);c.quadraticCurveTo(-.075,.09,-.69,0);
      c.quadraticCurveTo(-.075,-.09,0,-1);fill(ink,amount);c.restore();
    }
    function seal(t,power) {
      c.save(); c.rotate(-t*.26);
      const radius=.62+.27*Math.min(1,power*1.6);
      for(const delta of [0,.022,.12]) {
        c.beginPath();c.arc(0,0,radius+delta,0,tau);
        stroke(delta===.022?color:ivory,.003,power*.42);
      }
      c.beginPath();
      for(let i=0;i<120;i++){
        const a=tau*i/120, outer=radius+(i%10===0 ? .106 : i%5===0 ? .075 : .05);
        c.moveTo(cos(a)*(radius+.032),sin(a)*(radius+.032));
        c.lineTo(cos(a)*outer,sin(a)*outer);
      }
      stroke(ivory,.005,power*.62);
      c.rotate(.54*t);
      for(let i=0;i<6;i++) {
        c.rotate(tau/6);c.beginPath();c.moveTo(radius+.18,0);
        c.lineTo(radius+.12,-.034);c.lineTo(radius+.066,0);c.lineTo(radius+.12,.034);
        c.closePath();fill(color,.55*power);stroke(ivory,.004,power);
      }
      c.restore();
    }

    function lightning(t,power) {
      for(let i=0;i<10;i++) {
        c.save();c.rotate(tau*i/10+.14*sin(t*2+i));
        const visible=clamp(power*1.45-(i%3)*.17);
        c.beginPath();
        seam[i].forEach(([x,y],j)=>{
          const off=y+.035*sin(t*6+j*.82+i);
          if(j<=visible*16) c.lineTo(x,off);
          if(j===7&&visible>.52) {
            c.lineTo(x+.13,off-.18);c.lineTo(x+.1,off-.24);c.lineTo(x+.34,off-.34);
            c.moveTo(x,off);
          }
        });
        const k=(.65+.3*sin(t*5+i))*power;
        stroke('#3580ff',.048,.21*k);stroke(color,.023,.7*k);stroke('#d8f9ff',.007,k);
        c.restore();
      }
    }
    function vines(t,power) {
      // 藤蔓沿同一條路徑長出。葉片從根到梢依序展開。
      for(const s of [-1,1]){
        c.save(); c.scale(s,1);
        const point=u=>[.26+.8*sin(u*2.22)+.064*sin(u*12+t*1.7),1.08-u*1.95];
        const k=clamp(power*1.32);
        c.beginPath();
        for(let j=0;j<=54*k;j++) c.lineTo(...point(j/54));
        stroke(color,.032,power*.44);stroke('#ffe998',.006,power);
        for(let j=1;j<=13;j++){
          const u=j/14, size=clamp((k-u)*8);
          if(!size)continue;
          c.save();c.translate(...point(u));c.rotate(-.82+sin(j+t*1.8)*.28);
          c.scale(size*(j%2?1:-.78),size);
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.04,-.102,.235,-.021);
          c.quadraticCurveTo(.08,.078,0,0);fill(j%3?color:ivory,.6*power);
          c.beginPath();c.moveTo(0,0);c.lineTo(.2,-.02);stroke(ivory,.006,power);
          c.restore();
        }
        c.restore();
      }
    }
    function orbits(t,power) {
      for(let i=0;i<4;i++) {
        c.save();c.rotate(i*Math.PI/4+t*.25);
        const a=1.16+.18*sin(i+t), b=.34+.09*cos(i+t);
        c.beginPath();c.ellipse(0,0,a,b,0,0,tau);stroke(color,.015,.33*power);
        stroke(ivory,.0025,.72*power);
        for (let j=0;j<3;j++) {
          const u=t*(3.15+i*.23)+j*tau/3+i;
          c.beginPath();c.ellipse(0,0,a,b,0,u-.55,u);
          stroke('#ff94ee',.014,.74*power);
          star(a*cos(u),b*sin(u),.06+.03*sin(u),ivory,power);
        }
        c.restore();
      }
    }
    function fissures(t,power) {
      for(let i=0;i<14;i++) {
        c.save();c.rotate(tau*i/14+.09);
        const extent=clamp(1.4*power-.11*(i%4));
        c.beginPath();
        for(const [j,[x,y]] of seam[i].entries()) if(j<=extent*16)c.lineTo(x,y*.78);
        stroke('#d32709',.072,.37*power);stroke(color,.024,power);stroke('#ffe373',.007,power);
        c.restore();
      }
      for(let i=0;i<16;i++){
        const [a,v,s]=sparks[i], age=(t*.7+v)%1;
        const x=(i%2?-1:1)*(.46+age*(.9+s)), y=.94-(2.4+1.7*s)*age+age*age*3.25;
        c.save();c.translate(x,y);c.rotate(a+t*(2+s));c.scale(.045+s*.045,.075+s*.08);
        c.beginPath();c.moveTo(-.62,-1);c.lineTo(.71,-.38);c.lineTo(.48,.72);
        c.lineTo(-.25,1);c.lineTo(-.83,.1);c.closePath();
        fill('#651a08',power*.85);stroke('#ffaf45',.095,power*sin(age*Math.PI));c.restore();
      }
    }
    function vortex(t,power) {
      for(let i=0;i<8;i++){
        c.save();c.rotate(-.39+.02*sin(t));c.translate(0,(i-3.5)*.196);c.scale(1,.28);
        const a=t*(i%2?3.8:4.5)+i*.94,rad=1.27-Math.abs(i-3.5)*.125;
        c.beginPath();c.arc(0,0,rad,a-2.8,a);
        c.quadraticCurveTo(rad*cos(a-.2)*.87,rad*sin(a-.2)*.87,
                           (rad-.08)*cos(a-.54),(rad-.08)*sin(a-.54));
        c.arc(0,0,rad-.08,a-.54,a-2.8,true);
        fill(i%2?'#b2fbff':color,power*.49);
        c.beginPath();c.arc(0,0,rad+.025,a-2.45,a+.1);stroke('#d5faff',.012,power);
        c.restore();
      }
    }
    const motif=({thunder:lightning,life:vines,element:orbits,titan:fissures,storm:vortex})[key];
    return function draw(t,progress) {
      if(w!==canvas.clientWidth||h!==canvas.clientHeight)resize();
      if(!w||!h)return;
      c.clearRect(-w/r,-h/r,2*w/r,2*h/r);
      const bloom=clamp((progress-(evolve ? 0 : .38))/(evolve ? .34 : .18));
      if (bloom>0){seal(t,bloom);motif(t,bloom);}
      c.globalCompositeOperation='lighter';
      for(let j=0;j<(small?56:86);j++){
        const [angle,v,size,s]=sparks[j];
        const age=(v+t*(.37+.42*s))%1;
        const dist=.59+age*(1.05+size);
        const a=angle+t*(key==='storm' ? .57 : .09);
        const x=cos(a)*dist, y=sin(a)*dist-.18*age;
        const amp=sin(age*Math.PI)*(.36+.58*size);
        if(j%5===0)star(x,y,.014+size*.027,ivory,amp);
        else {
          c.beginPath();c.moveTo(x,y);
          const stretch=.014+s*.067;
          c.lineTo(x-cos(a)*stretch,y-sin(a)*stretch);
          stroke(j%2?color:ivory,.002+.007*size,amp);
        }
      }
      c.globalCompositeOperation='source-over';c.globalAlpha=1;
    };
  }

  let active;
  function play(options={}) {
    if(active) return active;
    const {key,title,subtitle,tier}=options;
    if(!known(key)||!document.body||document.hidden)return Promise.resolve();
    const mode=Object.prototype.hasOwnProperty.call(duration,options.mode)?options.mode:'preview';
    const evolve=mode==='evolve', level=tierOf(tier);
    const color=/^#[0-9a-f]{6}$/i.test(options.color)?options.color:palette[key];
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const ms=reduced?(mode==='battle'?400:950):duration[mode];
    const previous=document.activeElement, capture={capture:true};
    const box=document.createElement('dialog');
    let resolve, done=false, timer, raf;
    const promise=new Promise(r=>{resolve=r;});
    active=promise;

    function finish(){
      if(done)return;
      done=true;
      clearTimeout(timer);cancelAnimationFrame(raf);
      window.removeEventListener('keydown',intercept,capture);
      window.removeEventListener('keyup',intercept,capture);
      window.removeEventListener('pagehide',finish);
      document.removeEventListener('visibilitychange',visibility);
      try {
        if(box.open&&box.close)box.close();
        box.remove();
        if(previous?.isConnected&&!previous.closest('[inert]')) previous.focus?.({preventScroll:true});
      } finally {active=null;resolve();}
    }
    function intercept(e){
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      e.stopImmediatePropagation();
      if(e.key==='Escape'||e.key==='Tab'||e.key==='Enter'||e.key===' '||/^[1-4]$/.test(e.key))
        e.preventDefault();
      if(e.type==='keydown'&&!e.repeat&&['Escape','Enter',' '].includes(e.key))finish();
    }
    function visibility(){if(document.hidden)finish();}
    try {
      const name=String((evolve?subtitle:title)||title||'英雄覺醒');
      box.className='afx59';box.dataset.mode=mode;box.dataset.hero=key;
      const heading=evolve?(options.preview?'進化預覽':'覺醒升階'):'覺醒必殺技';
      box.setAttribute('aria-label',heading+'　'+name);
      box.style.setProperty('--afx-t',ms+'ms');
      box.style.setProperty('--afx-c',color);
      box.innerHTML='<div class="afx59-art" aria-hidden="true">'+
        (evolve?'':'<div class="afx59-panel afx59-look"><img alt=""></div><div class="afx59-panel afx59-strike"><img alt=""></div>')+
        '<canvas></canvas><div class="afx59-figure"><img alt=""></div><div class="afx59-shadow"></div></div>'+
        '<div class="afx59-emblem"></div>'+
        '<div class="afx59-label"><div class="afx59-rank"></div><div class="afx59-name"></div></div>'+
        '<button class="afx59-skip" type="button" autofocus>略過 <span aria-hidden="true">››</span></button>';
      const q=selector=>box.querySelector(selector);
      q('.afx59-emblem').textContent=heading;
      const line=evolve?level:String(subtitle||'');
      q('.afx59-rank').textContent=line;
      q('.afx59-name').textContent=name;
      const load=(selector,src,backup)=>{
        const image=q(selector+' img');
        image.onerror=()=>{
          if(backup) { image.src=backup;backup=null; }
          else image.parentNode.hidden=true;
        };
        image.src=src;
      };
      if(!evolve) {
        load('.afx59-look',art(key,'eyes'));
        load('.afx59-strike',art(key,'banner'));
      }
      load('.afx59-figure',art(key,evolve?level.toLowerCase():'fusion'),
        'assets/img/'+(evolve?'fx/'+key+'-ultimate':'action/'+key)+'.webp');
      q('button').onclick=finish;
      box.oncancel=e=>{e.preventDefault();finish();};
      box.onclose=finish;
      window.addEventListener('keydown',intercept,capture);
      window.addEventListener('keyup',intercept,capture);
      window.addEventListener('pagehide',finish,{once:true});
      document.addEventListener('visibilitychange',visibility);
      document.body.append(box);
      if(box.showModal)box.showModal();
      else {box.open=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');}
      q('button').focus({preventScroll:true});
      timer=setTimeout(finish,ms);
      const draw=paintField(q('canvas'),key,color,evolve);
      if(reduced) draw(1,1);
      else {
        const start=performance.now();
        let last=-100;
        function frame(now) {
          if(done)return;
          if(!box.isConnected||now-start>=ms){finish();return;}
          if(now-last>=16) {
            const p=clamp((now-start)/ms);
            draw(p*(evolve?1.75:2.7),p);
            last=now;
          }
          raf=requestAnimationFrame(frame);
        }
        raf=requestAnimationFrame(frame);
      }
    } catch {finish();}
    return promise;
  }
  window.SciAwakeFX={play,warm};
})();
