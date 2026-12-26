/* V77 動態題。題組編號仍由 SciDeck 管，這裡只避免抽到固定題出過的算式。 */
((w)=>{
  'use strict';
  // 跨題組、兩步題或圖表必須先列式，無法只看題幹。僅保留相同解法、相同輸入。
  // 密度使用質量/體積，濃度使用溶質/水，壓力使用力/面積，求電阻使用電壓/電流。
  const blocked=new Set([
    'ph-density:20,10','ph-density:54,20','ph-density:16,20', // 實心材料、液體增量
    'ph-density:48,40','ph-density:32,40', // V68 墨水淨重、浮板總質量
    'ph-conc:5,95','ph-conc:10,90','ph-conc:16,184', // CHEM-017、魔獸、甲乙瓶
    'ph-pressure:60,20','ph-pressure:12,4','ph-pressure:16,8', // V68 機器人及印章
    'ph-ohm:2:1,0.2','ph-ohm:2:3,0.5','ph-ohm:2:5,1' // 非等比元件、B09-4 電流圖
  ]);

  // 只認有量綱的數值。例如 12 V 和 12 Ω 不可互換。忽略材料名稱與空白。
  const aliases={
    '公克':'g','克':'g','立方公分':'cm3','毫升':'cm3','mL':'cm3',
    '牛頓':'N','平方公分':'cm2','安培':'A','歐姆':'Ω','伏特':'V',
    '公尺':'m','秒':'s','公里':'km','小時':'h','°C':'C'
  };
  function signature(station,stem){
    const s=stem.normalize('NFKC').replace(/<[^>]*>|\s/gu,'');
    const vals={};
    for(const [,n,u] of s.matchAll(/(\d+(?:\.\d+)?)(立方公分|平方公分|公克|毫升|牛頓|安培|歐姆|伏特|公尺|公里|小時|克|秒|cm[23]|°C|mL|km|[gNAVΩmsh])(?![A-Za-z/])/gu)){
      (vals[aliases[u]||u]??=[]).push(Number(n));
    }
    const one=u=>vals[u]?.length===1?vals[u][0]:undefined;
    const key=(...args)=>args.every(Number.isFinite)?station+':'+args.join(','):null;
    switch(station){
      case 'ph-density':return /密度/.test(s)?key(one('g'),one('cm3')):null;
      case 'ph-conc':
        if(!/濃度/.test(s)||vals.g?.length!==2)return null;
        return key(...vals.g);
      case 'ph-dilute':
        if(!/濃度/.test(s)||vals.g?.length!==3)return null;
        return key(...vals.g);
      case 'ph-ohm':{
        const [v,i,r]=['V','A','Ω'].map(one);
        if(i&&r&&!v&&/電壓/.test(s))return 'ph-ohm:0:'+i+','+r;
        if(v&&r&&!i&&/電流/.test(s))return 'ph-ohm:1:'+v+','+r;
        if(v&&i&&!r&&/電阻|阻值/.test(s))return 'ph-ohm:2:'+v+','+i;
        return null;
      }
      case 'ph-circuit':
        if(!/總電阻|等效電阻/.test(s)||vals.Ω?.length!==2||s.includes('串聯')===s.includes('並聯'))return null;
        return 'ph-circuit:'+(s.includes('串聯')?0:1)+':'+vals.Ω.sort((a,b)=>a-b).join(',');
      case 'ph-speed':
        if(!/平均速率/.test(s)||vals.h?.length!==2||vals.km?.length!==2)return null;
        return station+':'+vals.h.map((h,j)=>h+','+vals.km[j]).sort().join(';');
      case 'ph-heat':
        if(!/水/.test(s)||!/熱量/.test(s)||vals.C?.length!==2)return null;
        return key(one('g'),...vals.C);
      case 'ph-power':return /功率/.test(s)?key(one('N'),one('m'),one('s')):null;
      case 'ph-pressure':return /壓力/.test(s)?key(one('N'),one('cm2')):null;
      case 'ph-buoy':
        // 完全浸入淡水時只用排水體積，不把干擾數據物體質量當成新算式。
        return /浸沒|浸入/.test(s)&&/水/.test(s)&&!/鹽水|海水/.test(s)&&/浮力/.test(s)?key(one('cm3')):null;
      default:return null;
    }
  }
  // 使用固定題的情境與題幹。圖表、概念辨析的多組讀數不視為單道直問題。
  let indexed=false;
  function indexBank(){
    if(indexed)return;
    for(const row of w.SciBank.ITEMS){
      if(!row.t.startsWith('ph-')||row.case66||row.task==='雙觀念辨析')continue;
      const k=signature(row.t,(row.ctx||'')+'。'+row.q);
      if(k)blocked.add(k);
    }
    indexed=true;
  }
  function usable(station,q){
    if(!q||typeof q.q!=='string'||q.opts?.length!==4||q.mis?.length!==4||
       new Set(q.opts).size!==4||!Number.isInteger(q.ans)||q.ans<0||q.ans>3)return false;
    const k=signature(station,q.q);
    return k!==null&&!blocked.has(k);
  }
  function build({station,index=0}){
    indexBank();
    for(let n=0;n<8;n++){
      const q=w.SciArena._G[station](index);
      if(usable(station,q))return q;
    }
    // RNG 固定、連續撞題或干擾選項不足時，仍給完整原題。傳回副本避免改動備用資料。
    const backup=backups[station+':'+index];
    if(!usable(station,backup))throw Error('請更新計算題備案 '+station+' '+index);
    return {...backup,opts:backup.opts.slice(),mis:backup.mis.slice()};
  }
  // 以下由 test-calc.cjs 的 samples() 在原引擎產生，測試會重新比對完整選項和迷思。
  const backups={
    "ph-density:0":{"q":"一塊塑膠方塊的質量是 10 公克，體積是 5 立方公分。它的密度是多少？","opts":["0.5 g/cm³","2 g/cm³","5 g/cm³","50 g/cm³"],"ans":1,"mis":["密度公式倒置（算成體積÷質量）",null,null,"把除法做成乘法"],"why":"密度 = 質量 ÷ 體積 = 10 ÷ 5 = 2 g/cm³","tag":"密度"},
    "ph-conc:0":{"q":"將 12.5 公克的硝酸鉀完全溶解在 237.5 公克的水中，所得溶液的重量百分濃度是多少？","opts":["5.263 %","12.5 %","95 %","5 %"],"ans":3,"mis":["濃度分母用溶劑，沒有用溶液",null,"算成溶劑的百分比",null],"why":"濃度 = 溶質 ÷ 溶液 × 100% = 12.5 ÷ (12.5+237.5) × 100% = 5%","tag":"濃度"},
    "ph-dilute:0":{"q":"有一瓶 200 公克的水溶液，其中含有 40 公克的溶質。再加入 800 公克的水之後，濃度變成多少？","opts":["5 %","4 %","84 %","20 %"],"ans":1,"mis":["把加水量當成稀釋倍數（加 3 倍的水不等於稀釋成 3 倍）",null,"以為加水會增加溶質","忘了加水會改變溶液總重"],"why":"加水不會改變溶質。溶質仍是 40 g，溶液變成 200+800=1000 g，濃度 = 40 ÷ 1000 × 100% = 4%","tag":"稀釋"},
    "ph-ohm:0":{"q":"電流 1 安培通過一個 25 歐姆的電阻，這個電阻兩端的電壓是多少？","opts":["26 V","0.04 V","25 V","75 V"],"ans":2,"mis":[null,"歐姆定律公式變形錯誤",null,null],"why":"V = IR = 1 × 25 = 25 V","tag":"歐姆定律"},
    "ph-ohm:1":{"q":"電壓 1.2 伏特加在一個 6 歐姆的電阻上，通過的電流是多少？","opts":["0.2 A","7.2 A","0.05 A","5 A"],"ans":0,"mis":[null,"歐姆定律公式變形錯誤",null,"歐姆定律公式變形錯誤"],"why":"I = V ÷ R = 1.2 ÷ 6 = 0.2 A","tag":"歐姆定律"},
    "ph-ohm:2":{"q":"某電阻兩端電壓為 50 伏特，通過的電流為 2 安培。這個電阻是多少？","opts":["52 Ω","100 Ω","25 Ω","0.04 Ω"],"ans":2,"mis":[null,"歐姆定律公式變形錯誤",null,"歐姆定律公式變形錯誤"],"why":"R = V ÷ I = 50 ÷ 2 = 25 Ω","tag":"歐姆定律"},
    "ph-circuit:0":{"q":"兩個電阻 2 Ω 與 2 Ω 以<b>串聯</b>方式連接，總電阻是多少？","opts":["6 Ω","1 Ω","2 Ω","4 Ω"],"ans":3,"mis":[null,"串並聯公式用反",null,null],"why":"串聯：R總 = R₁ + R₂ = 2 + 2 = 4 Ω","tag":"串並聯"},
    "ph-circuit:1":{"q":"兩個電阻 20 Ω 與 30 Ω 以<b>並聯</b>方式連接，總電阻是多少？","opts":["10 Ω","12 Ω","50 Ω","600 Ω"],"ans":1,"mis":[null,null,"並聯誤用相加（以為並聯電阻變大）","只做了分子沒有除以總和"],"why":"並聯：R總 = (R₁×R₂) ÷ (R₁+R₂) = (20×30) ÷ 50 = 12 Ω。並聯的總電阻一定比任何一個分電阻小。","tag":"串並聯"},
    "ph-speed:0":{"q":"一輛車先用 3 小時行駛 180 公里，接著用 2 小時行駛 100 公里。全程的平均速率是多少？","opts":["56 km/hr","93.333 km/hr","55 km/hr","60 km/hr"],"ans":0,"mis":[null,"分母沒有把時間相加","把兩段「速度」平均，而不是用總距離除以總時間","只算了第一段"],"why":"平均速率 = 總距離 ÷ 總時間 = (180+100) ÷ (3+2) = 56 km/hr。不能把兩段速率相加除以二 —— 那樣會得到 55，只有兩段時間相同時才會對。","tag":"速度"},
    "ph-heat:0":{"q":"將 250 公克的水從 10°C 加熱到 25°C，需要吸收多少熱量？（水的比熱為 1 cal/g·°C）","opts":["3750 卡","6250 卡","265 卡","15 卡"],"ans":0,"mis":[null,"用末溫代入，沒有用溫度差","公式記成相加","忘了乘以質量"],"why":"Q = m × c × ΔT = 250 × 1 × (25−10) = 250 × 15 = 3750 卡","tag":"熱量"},
    "ph-power:0":{"q":"用 25 牛頓的水平力，將物體沿施力方向推動 10 公尺，共花費 10 秒。這段過程的功率是多少？","opts":["2.5 W","2500 W","250 W","25 W"],"ans":3,"mis":["漏掉位移","把時間乘上去而不是除","算出了功，但沒有再除以時間",null],"why":"先算功：W = F × d = 25 × 10 = 250 焦耳。再算功率：P = W ÷ t = 250 ÷ 10 = 25 瓦特","tag":"功與功率"},
    "ph-pressure:0":{"q":"一個物體以 75 牛頓的力垂直壓在面積 25 平方公分的桌面上，所產生的壓力是多少？","opts":["3 N/cm²","75 N/cm²","1875 N/cm²","0.333 N/cm²"],"ans":0,"mis":[null,"把力直接當成壓力","把除法做成乘法","壓力公式倒置（算成面積÷力）"],"why":"壓力 = 力 ÷ 受力面積 = 75 ÷ 25 = 3 N/cm²。同樣的力，面積越大壓力越小。","tag":"壓力"},
    "ph-buoy:0":{"q":"一個體積 80 立方公分的物體完全浸沒在水中，物體的質量為 320 公克。它所受到的浮力是多少？（水的密度為 1 g/cm³）","opts":["80 公克重","240 公克重","25600 公克重","320 公克重"],"ans":0,"mis":[null,"把視重當成浮力","公式混淆","以為浮力等於物體重量（只有漂浮時才成立）"],"why":"浮力 = 排開液體的重量。完全浸沒時排開的體積等於物體體積 80 cm³，水每 1 cm³ 重 1 公克重，所以浮力 = 80 公克重。物體重 320 公克重 > 浮力，所以它會下沉。","tag":"浮力"},
  };
  w.SciCalc77=Object.freeze({build,signature});
})(window);
