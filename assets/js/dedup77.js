/* V77。同題保留原本的 deckId、答案與星圖證據，僅在挑選時合併識別。
 * 不刪負號、小數點、單位或否定詞。換圖表、換選項仍遇到一樣的問句時，只取一道。 */
((w)=>{
  'use strict';
  const stem=s=>String(s??'').normalize('NFKC')
    .replace(/<\/?(?:br|b|em|i|sup|sub|strong)\s*\/?>/gi,'')
    .replace(/[\s\u200B-\u200D\uFEFF]/gu,'').replace(/[。?!]+$/g,'');
  // 同義改寫要連情境與答案都相同才合併，例如「氧氣」與「O₂」。
  // 只替換有明確對應的詞，不刪掉「不」、不等號、數值或區分大小寫的單位。
  const wording=s=>stem(s).replace(/[「」『』、。?!]/gu,'')
    .replace(/重量百分濃度|質量百分率|重量百分率|質量百分比濃度/g,'質量百分濃度')
    .replace(/最多可溶解|最多能溶解|最多可溶/g,'最多能溶')
    .replace(/飽和水溶液/g,'飽和溶液').replace(/攝氏度/g,'°C')
    .replace(/公克/g,'g').replace(/毫升/g,'mL').replace(/公分/g,'cm')
    .replace(/二氧化碳/g,'CO2').replace(/氧氣/g,'O2').replace(/葡萄糖/g,'C6H12O6')
    .replace(/說法|描述/g,'敘述').replace(/有關/g,'關於').replace(/主要原因/g,'主因')
    .replace(/(?:下列|以下)?哪一?[個項]|(?:下列|以下)何者/g,'何者')
    .replace(/等於多少|為多少/g,'是多少').replace(/正確無誤/g,'正確');
  // 人工核對同一列式及待求量，B31 兩題都是 25 / (100 + 25)。
  const pairs=[["[\"某包食品添加劑的說明寫著:「本品在25°C時,每100公克水最多可溶解25公克。」有人看了就說:「所以它的飽和溶液濃度是25%。」\",\"依照這段資料,25°C時這個物質的飽和水溶液,重量百分濃度應為多少\"]", "q66:024a3464ea5dbc"]];
  function create(items,uid,stars){
    const byStem=new Map(),parent=new Map();
    function key(id){
      while(parent.has(id))id=parent.get(id);
      return id;
    }
    function link(a,b){
      const x=key(a),y=key(b);
      if(x!==y)parent.set(y,x);
    }
    function register(q,id){
      const k=stem(q);
      if(!k)return;
      if(byStem.has(k))link(byStem.get(k),id);
      else byStem.set(k,id);
    }
    for(const [a,b] of pairs)link(a,b);
    const aliases=new Map();
    function match(k,id){
      if(aliases.has(k))link(aliases.get(k),id);
      else aliases.set(k,id);
    }
    for(const it of items){
      const id=uid(it.ctx,it.q);
      register(it.q,id);
      // 多筆圖表和雙觀念辨析有不同的判讀任務，不從其中兩個數字推斷等值。
      if(it.case66||it.task==='雙觀念辨析'||!it.a)continue;
      const answer=wording(it.a);
      match(JSON.stringify([wording(it.ctx),wording(it.q),answer]),id);
      if(it.t?.startsWith('ph-')){
        const formula=w.SciCalc77.signature(it.t,(it.ctx||'')+'。'+it.q);
        if(formula)match(JSON.stringify([formula,answer]),id);
      }
    }
    for(const [kp,data] of Object.entries(stars)){
      register('哪一項最能說明「'+data.title+'」？','match:'+kp);
      for(const s of [data.concept,data.trap])register(s,'judge:'+kp);
    }
    // 舊錯題本可能只保存格式化的題幹。使用相同核對方式辨認，毋須重寫資料。
    function find(q,id){return key(byStem.get(stem(q))||id)}
    return {key,find};
  }
  w.SciDedup77=Object.freeze({create});
})(window);
