/* =========================================================
   逗點 AI 自然科學競技場 — 戰鬥音效
   COMMA SCIENCE ARENA / sfx

   全部用 WebAudio 合成，沒有音檔 —— 打擊音要跟著連擊數升調，
   用預錄的檔案就得準備一整排不同音高的 wav，而且第一次播放
   還會卡在下載上，那一下延遲剛好會毀掉打擊感。

   這裡只做「音效」，不是背景音樂。配樂是另一回事，
   要有鼓跟律動，不能只是 pad 墊著。
   ========================================================= */
(function (global) {
  'use strict';

  let ctx = null;
  let on = true;

  /* 瀏覽器要有使用者互動過才允許出聲，所以不在載入時就建 AudioContext，
   * 第一次真的要發聲的時候才建。 */
  function ac() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /* 單一振盪器的一聲。
   * dur 都壓在 0.2 秒以內 —— 打擊音拖長會黏在一起，
   * 連打的時候聽起來會變成一團嗡嗡聲。 */
  function tone(freq, dur, type, vol, slideTo) {
    const c = ac();
    if (!c || !on) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, c.currentTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur + 0.02);
  }

  /* 白噪衝擊，給暴擊與擊殺用。
   * 純振盪器的聲音太「電子」，缺少被打到的那種破音。 */
  function noise(dur, vol, cut) {
    const c = ac();
    if (!c || !on) return;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cut || 1800;
    const g = c.createGain();
    g.gain.value = vol || 0.2;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  }

  const SFX = {
    /* 打中。音高跟著連擊爬，爬到第 12 段封頂 ——
     * 再往上會刺耳，而且聽覺上已經分辨不出差別了。 */
    hit(combo, crit) {
      const step = Math.min(12, Math.max(1, combo)) - 1;
      const base = 520 * Math.pow(1.0595, step * 2);   /* 一段連擊 = 兩個半音 */
      if (crit) {
        noise(0.18, 0.26, 4200);
        tone(base * 1.5, 0.16, 'sawtooth', 0.22, base * 0.8);
        setTimeout(() => tone(base * 2, 0.12, 'square', 0.16), 60);
      } else {
        tone(base, 0.085, 'square', 0.16, base * 1.25);
      }
    },

    /* 答錯。下滑音，刻意比打擊音低、比較鈍。 */
    miss() {
      tone(220, 0.2, 'sawtooth', 0.16, 110);
      noise(0.1, 0.1, 700);
    },

    /* 擊殺。三連爆＋低頻衝擊。 */
    kill() {
      noise(0.5, 0.3, 2600);
      [0, 90, 190].forEach((d, i) => {
        setTimeout(() => tone(330 * (i + 1), 0.26, 'sawtooth', 0.2, 180 * (i + 1)), d);
      });
    },

    /* 落敗。長下滑，沒有噪音層 —— 不要把失敗做得比勝利還熱鬧。 */
    lose() {
      tone(300, 0.7, 'triangle', 0.18, 70);
    },

    toggle(v) { on = v === undefined ? !on : !!v; return on; },
    get enabled() { return on; },
  };

  global.SciSfx = SFX;
})(window);
