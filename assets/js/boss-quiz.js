/* 段考魔王戰。只挑題目所屬的站，實際出題仍交給 SciArena.question(id)。 */
(function (global) {
  'use strict';
  const subjects = { bio: '生物', phy: '理化', earth: '地科' };

  // 只在開場時讀取本機尚未訂正的題目，不回寫、不因本場新錯題改變簡報範圍。
  function pendingCounts() {
    const counts = new Map();
    try {
      const items = JSON.parse(global.localStorage.getItem('commaScienceArena.review.v1') || '[]');
      if (Array.isArray(items)) {
        for (const item of items.slice(0, 80)) {
          const id = item?.topic;
          if (typeof id === 'string') counts.set(id, (counts.get(id) || 0) + 1);
        }
      }
    } catch { /* 無法使用儲存空間或舊紀錄損壞時，仍可開戰。 */ }
    return counts;
  }

  function pick(pool) {
    let target = Math.random() * pool.reduce((sum, entry) => sum + entry.weight, 0);
    for (const entry of pool) {
      target -= entry.weight;
      if (target < 0) return entry;
    }
    return pool[pool.length - 1];
  }

  function create() {
    const pending = pendingCounts();
    const towers = global.SciGear?.towers?.() || {};
    const order = Object.keys(subjects);
    for (let i = order.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const pairs = order.map(lane => {
      const candidates = global.SciArena.byLane(lane).map(({id}) => {
        const damaged = towers[id] === 'damaged';
        const mistakes = Math.min(3, pending.get(id) || 0);
        return { id, weight: 1 + (damaged ? 2 : 0) + 2 * mistakes };
      });
      if (candidates.length < 2) throw new Error(subjects[lane] + '題庫不足兩站，請檢查題庫載入順序。');
      // 若有弱點，第一個名額留給它。第二個名額從其他站加權抽出。
      const focus = candidates.filter(t => t.weight > 1);
      const first = pick(focus.length ? focus : candidates);
      return [first, pick(candidates.filter(t => t.id !== first.id))];
    });
    // 重複同一科序，連跨輪的任意三題也都涵蓋三科。
    const ids = [0, 1].flatMap(i => pairs.map(pair => pair[i].id));
    let index = 0;
    return {
      ids: ids.slice(),
      reset() { index = 0; },
      next() {
        const turn = index++;
        if (turn < ids.length) return ids[turn];
        return pick(pairs[turn % order.length]).id;
      }
    };
  }

  function report(seen) {
    const lanes = Object.entries(subjects).map(([key, name]) =>
      ({ key, name, n: 0, ok: 0, wrong: 0, pct: null }));
    const weak = [];
    for (const [id, record] of Object.entries(seen || {})) {
      const topic = global.SciArena.INDEX[id];
      const row = lanes.find(s => s.key === topic?.lane);
      if (!row || !Number.isSafeInteger(record?.n) || record.n < 1) continue;
      const n = record.n;
      const wrong = Number.isSafeInteger(record.wrong) ? Math.max(0, Math.min(n, record.wrong)) : 0;
      row.n += n;
      row.ok += n - wrong;
      row.wrong += wrong;
      if (wrong) weak.push({ id, name: topic.name, lane: topic.lane, n, wrong });
    }
    for (const row of lanes) if (row.n) row.pct = Math.round(100 * row.ok / row.n);
    weak.sort((a, b) => (b.wrong - a.wrong) || (b.wrong / b.n - a.wrong / a.n));
    return { lanes, weak: weak.slice(0, 3) };
  }

  global.SciBossQuiz = { create, report };
})(window);
