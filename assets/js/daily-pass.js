/* 每日限定票。只讀完成當天的快照，換英雄或升級列車皆不會改寫舊票。 */
((w)=>{
  'use strict';
  const trains={
    R:['蒸汽探索號','#ffc37b','#674126'],
    SR:['雷光疾風號','#7af2ed','#126069'],
    SSR:['星際穿梭號','#c4afff','#423477'],
    UR:['銀河神域號','#ffda86','#805126']
  };
  const width=1600,height=700,seam=1238;
  const sans='"PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif';
  const serif='"Songti TC","Noto Serif TC","PMingLiU",serif';
  const mono='ui-monospace,"SF Mono",Consolas,monospace';
  const gold='#ffe0a3',ivory='#fff9e8',muted='#cbdff4';

  function validate(t){
    if(!t || !/^\d{4}-\d\d-\d\d$/.test(t.day) || !Number.isSafeInteger(t.n) || t.n<1 ||
       !Object.prototype.hasOwnProperty.call(trains,t.rank) || !Array.isArray(t.stops) || t.stops.length!==3 ||
       t.total!==6 || !Number.isInteger(t.correct) || t.correct<0 || t.correct>6)throw Error('車票紀錄不完整');
  }
  // 載圖失敗時改用向量星座。避免 file:// 下的圖像污染下載用 canvas。
  function photo(rank){
    if(typeof w.Image!=='function')return Promise.resolve(null);
    return new Promise(resolve=>{
      const img=new w.Image(),src=w.DailyArt?.[rank]||'assets/img/daily/'+rank.toLowerCase()+'.webp';
      const done=value=>{w.clearTimeout(timer);img.onload=img.onerror=null;resolve(value)};
      const timer=w.setTimeout(()=>done(null),5000);
      img.onload=()=>done(img.naturalWidth && img.naturalHeight?img:null);
      img.onerror=()=>done(null);
      if(!src.startsWith('data:'))img.crossOrigin='anonymous';
      img.src=src;
    });
  }
  async function render(t){
    validate(t);
    const img=await photo(t.rank), [train,light,haze]=trains[t.rank];
    const cv=w.document.createElement('canvas');
    cv.width=width;cv.height=height;
    const g=cv.getContext('2d');
    if(!g)throw Error('此裝置無法繪製車票');
    const day=t.day.replace(/-/g,'.'),serial=String(t.n).padStart(4,'0');
    cv.setAttribute('role','img');
    cv.setAttribute('aria-label',day+' '+train+' 每日限定票，第 '+t.n+' 天，'+t.hero+'，'+t.stops.map(a=>a.name).join('、')+'，答對 '+t.correct+' 題');
    let seed=Number(t.day.replace(/-/g,''))||1;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    const gradient=(x1,y1,x2,y2,colors)=>{
      const gr=g.createLinearGradient(x1,y1,x2,y2);
      for(const [offset,c] of colors)gr.addColorStop(offset,c);
      return gr;
    };
    const metal=t.n%7===3?gradient(0,0,1600,700,[[0,"#94ffea"],[.27,"#c1afff"],[.45,"#fff7d4"],[.63,"#ffbfe1"],[.82,"#80deff"],[1,"#d4ffc1"]]):gradient(0,0,1270,700,[[0,'#ae763a'],[.12,'#fff1bd'],[.43,'#ca9354'],[.74,'#ffeabd'],[1,'#d69f51']]);
    function rect(x,y,a,b,color){g.fillStyle=color;g.fillRect(x,y,a,b)}
    function path(points,stroke,weight=2,fill){
      g.beginPath();
      points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
      if(fill){g.fillStyle=fill;g.fill()}
      if(stroke){g.lineWidth=weight;g.strokeStyle=stroke;g.stroke()}
    }
    function circle(x,y,r,color,border,weight=1.5){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);
      if(color){g.fillStyle=color;g.fill()}
      if(border){g.lineWidth=weight;g.strokeStyle=border;g.stroke()}
    }
    function spark(x,y,r,color){
      const a=r*.2;
      path([[x,y-r],[x+a,y-a],[x+r,y],[x+a,y+a],[x,y+r],[x-a,y+a],[x-r,y],[x-a,y-a]],null,0,color);
    }
    function text(s,x,y,px,color,max,weight=600,align='left',family=sans){
      const val=String(s);
      g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
      g.font=weight+' '+px+'px '+family;
      const size=g.measureText(val).width;
      if(size>max)g.font=weight+' '+Math.max(19,Math.floor(px*max/size))+'px '+family;
      g.fillText(val,x,y,max);
    }
    function outline(d) {
      const l=d,r=width-d,b=height-d,k=32;
      g.beginPath();g.moveTo(l+k,l);g.lineTo(seam-24,l);
      g.arc(seam,l,24,Math.PI,0,true);g.lineTo(r-k,l);g.quadraticCurveTo(r,l,r,l+k);
      g.lineTo(r,324);g.arc(r,350,26,-Math.PI/2,Math.PI/2,true);
      g.lineTo(r,b-k);g.quadraticCurveTo(r,b,r-k,b);g.lineTo(seam+24,b);
      g.arc(seam,b,24,0,Math.PI,true);g.lineTo(l+k,b);g.quadraticCurveTo(l,b,l,b-k);
      g.lineTo(l,376);g.arc(l,350,26,Math.PI/2,Math.PI*1.5,true);
      g.lineTo(l,l+k);g.quadraticCurveTo(l,l,l+k,l);g.closePath();
    }
    g.save();outline(5);g.clip();
    rect(0,0,width,height,gradient(0,0,900,490,[[0,'#102944'],[.49,'#08162d'],[1,haze]]));
    // 背景朝車頭方向保留亮部。上下以夜色漸層銜接，不將插畫拉伸變形。
    if(img){
      const iw=Math.max(795,Math.min(1230,img.naturalWidth/img.naturalHeight*440));
      const ih=iw*img.naturalHeight/img.naturalWidth;
      const top=(398-ih)*.52;
      g.drawImage(img,seam-iw,top,iw,ih);
      rect(0,0,seam,404,gradient(0,0,seam,0,[[0,'#041129'],[.34,'#081931f5'],[.56,'#05152e38'],[1,'#0814290b']]));
      rect(0,0,seam,404,gradient(0,0,0,404,[[0,'#04132a55'],[.43,'#06132900'],[.72,'#07193200'],[1,'#081b34']]));
    }
    rect(0,400,seam,300,gradient(0,400,0,700,[[0,'#081b34'],[1,'#071124']]));
    rect(seam,0,width-seam,height,gradient(seam,0,1600,610,[[0,'#0a172a'],[.47,haze],[1,'#09172d']]));
    for(let i=0;i<310;i++){
      const x=random()*1600,y=random()*680;
      if(x<seam&&y>365)continue;
      g.globalAlpha=.12+random()*.48;
      if(i%15===0)spark(x,y,3+random()*4,ivory);
      else circle(x,y,.5+random()*1.5,ivory);
    }
    g.globalAlpha=1;
    // 星軌依車票日期變化，同一張票每次開啟保持相同星位。
    const sky=Array.from({length:8},(_,i)=>[514+i*92,48+random()*(img?48:210)]);
    path(sky,'#fff5c16b',1.5);
    for(const [x,y] of sky){circle(x,y,3.5,ivory);spark(x,y,9,light)}
    if(!img){
      const orbitX=870,orbitY=214;
      for(const r of [102,119,156])circle(orbitX,orbitY,r,null,'#ffebac40');
      for(let i=0;i<48;i++){
        const a=i*Math.PI/24,dx=Math.cos(a),dy=Math.sin(a);
        path([[orbitX+dx*124,orbitY+dy*124],[orbitX+dx*134,orbitY+dy*134]],gold,1.5);
      }
      spark(orbitX,orbitY,94,metal);spark(orbitX,orbitY,52,'#14304b');spark(orbitX,orbitY,22,ivory);
    }
    // 左上票名、日期與搭乘者
    spark(92,84,18,gold);circle(92,84,23,null,gold);
    text('每日特訓列車',135,85,32,gold,310,600);
    text(train,68,176,72,ivory,490,700,'left',serif);
    text(day,73,268,50,light,439,700,'left',mono);
    text('出戰英雄',74,340,25,muted,121,500);
    text(t.hero,219,340,34,ivory,274,650);
    // 三條站名區以軌道相連。站碼各沿用科學路網的顏色。
    const centers=[238,617,996];
    for(let j=0;j<3;j++){
      const stop=t.stops[j],cx=centers[j];
      const color=({G:'#89edc3',B:'#8ad5ff',O:'#ffb284'})[String(stop.code).charAt(0)]||light;
      if(j!==2){
        const end=centers[j+1]-25;
        for(let x=cx+34;x<end-5;x+=19)rect(x,397,2.5,16,'#f7d89b62');
        for(const y of [401,409])path([[cx+24,y],[end,y]],'#d1b078',2.5);
        path([[cx+184,396],[cx+194,405],[cx+184,414]],gold,3);
      }
      circle(cx,405,18,'#05162a',color,3);spark(cx,405,11,color);
      text(stop.code,cx-14,454,30,color,131,700,'right',mono);
      path([[cx,442],[cx,466]],'#ffdca76b',2);
      text(stop.correct+' / 2',cx+16,454,26,muted,145,500,'left',mono);
      text(stop.name,cx,510,37,ivory,348,650,'center');
    }
    path([[68,560],[1169,560]],'#fcdfa35c',1.5);
    const fixed=(Array.isArray(t.fixed)?t.fixed:[]).slice(0,3);
    const line=fixed.length?fixed.join('　·　'):'本日完成三站特訓';
    text(fixed.length?'已修復':'旅程紀錄',74,615,28,gold,133,650);
    text(line,227,615,31,ivory,948,550);
    // 票根與階級徽章
    const mid=1415;
    g.setLineDash([10,11]);path([[seam,51],[seam,649]],'#ffe2a99e',2);g.setLineDash([]);
    text('每日限定票',mid,80,31,gold,247,700,'center',serif);
    text('NO. '+serial,mid,132,30,ivory,254,600,'center',mono);
    for(const dir of [-1,1]){
      for(let j=0;j<3;j++){
        const tone=j===1?light:metal;
        const a=mid+dir*66,b=mid+dir*(142-j*17),y=213+23*j;
        path([[a,y],[b,y-19],[b-dir*14,y-2],[a,y+13]],null,0,tone);
      }
    }
    circle(mid,242,83,'#081729',metal,4);circle(mid,242,73,null,light,2);
    spark(mid,184,10,gold);spark(mid,300,10,gold);
    text(t.rank,mid,246,t.rank==='SSR'?46:59,light,126,700,'center',serif);
    text('正確率',mid,376,29,muted,218,600,'center');
    text(Math.round(100*t.correct/t.total)+'%',mid,455,82,ivory,252,720,'center');
    text('答對 '+t.correct+' / '+t.total+' 題',mid,530,31,ivory,247,600,'center');
    path([[1300,574],[1529,574]],'#fcdfa380',1.5);
    text('累計第 '+t.n+' 天',mid,618,28,gold,255,650,'center');
    // 雙層金邊與四隅星芒
    for(const [d,size] of [[7,7],[19,1.8]]){
      outline(d);g.lineWidth=size;g.strokeStyle=metal;g.stroke();
    }
    for(const x of [41,1559])for(const y of [42,658]){
      const dx=x<800?1:-1,dy=y<350?1:-1;
      path([[x+dx*69,y],[x+dx*20,y],[x,y+dy*20],[x,y+dy*65]],metal,1.8);
      spark(x,y,12,metal);
    }
    g.restore();
    return cv;
  }

  async function save(raw,ticket){
    validate(ticket);
    if(!raw || raw.width!==width || raw.height!==height)throw Error('請先載入完整車票');
    // 存檔版在票下方接網址與 QR。票面本身不動，畫面上那張也不受影響。
    const canvas=w.SciShareFrame?w.SciShareFrame.stamp(raw,{title:'每日特訓列車 ・ 逗點 AI 自然科學競技場'}):raw;
    const anchor=w.document.createElement('a');
    anchor.download='每日特訓列車-'+ticket.day+'-'+ticket.rank+'-'+String(ticket.n).padStart(4,'0')+'.png';
    let url;
    try{
      if(canvas.toBlob && w.URL?.createObjectURL){
        const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('無法輸出車票圖片')),'image/png'));
        url=w.URL.createObjectURL(blob);
        anchor.href=url;
      }else{
        const png=canvas.toDataURL('image/png');
        if(!png.startsWith('data:image/png'))throw Error('無法輸出車票圖片');
        anchor.href=png;
      }
      w.document.body.appendChild(anchor);
      anchor.click();
    }finally{
      anchor.remove();
      if(url)w.setTimeout(()=>w.URL.revokeObjectURL(url),60000);
    }
  }
  w.DailyPass=Object.freeze({render,save});
})(window);
