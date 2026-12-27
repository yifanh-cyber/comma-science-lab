/* 正式戰鬥與知識星圖之間的單向接點。只認被鎖定的作答，不從戰績、錯題本或票券推算。 */
(function (w) {
  'use strict';

  function begin(topic, trial) {
    const link = document.getElementById('starReport');
    const hint = document.getElementById('starHint');
    if (link) link.hidden = true;
    const params = new URLSearchParams(w.location.search);
    const practice = () => !!w.SciBoss?.trial || document.getElementById('result')?.dataset.practice === 'true';
    if (trial || practice() || ['trial', 'preview', 'practice', 'review'].some(k =>
      params.has(k) && !['0','false'].includes(params.get(k)))) return null;

    const answered = new WeakSet();
    let missed, last, unsaved = false, finished = false;

    function answer(q, chosen) {
      if (finished || practice() || !q || typeof q !== 'object' || answered.has(q)) return;
      if (!Number.isInteger(chosen) || chosen < -1 || !Array.isArray(q.opts) || chosen >= q.opts.length ||
          !Number.isInteger(q.ans) || q.ans < 0 || q.ans >= q.opts.length ||
          typeof q.q !== 'string' || !q.q.trim() || !q.topic || (topic && q.topic !== topic)) return;
      answered.add(q);
      try {
        const station = w.SciStations.get(q.topic);
        if (!station || (q.lane && station.lane !== q.lane)) return;
        // 戰鬥仍屬於原站。只有逐題核對的跨站題可把星圖進度寫到另一站。
        const kp = q.kp ?? w.StarLegacy?.lookup(q);
        if (typeof kp !== 'string') return;
        let owner = station;
        if (!station.kp.includes(kp)) {
          if (w.StarLegacy?.detail?.(q)?.kp !== kp) return;
          owner = w.StarPractice?.owner.get(kp);
          if (!owner || !owner.kp.includes(kp)) return;
        }
        const ok = chosen === q.ans;
        const rec = w.StarCore.record(kp, ok, q.proofKey || 'bank:' + q.topic + ':' + q.q, 'battle');
        if (!rec) return;
        if (!rec.saved) unsaved = true;
        last = { station: owner.id, kp };
        if (!ok) missed = last;
      } catch {
        // 星圖或瀏覽器儲存異常時，不中斷答題與原有獎勵。
        unsaved = true;
      }
    }

    function finish() {
      if (finished || !link || !hint || practice()) return;
      finished = true;
      const focus = missed || last;
      const target = new URLSearchParams();
      if (focus || topic) target.set('station', focus?.station || topic);
      if (focus) target.set('kp', focus.kp);
      link.href = 'stars.html' + (target.toString() ? '?' + target : '');
      hint.textContent = unsaved ? '部分進度未儲存'
        : missed ? '再練本場失手的觀念' : last ? '查看本場練過的觀念'
        : topic ? '探索本站觀念' : '探索全部觀念';
      link.hidden = false;
    }

    return { answer, finish };
  }
  w.StarBridge = Object.freeze({begin});
})(window);
