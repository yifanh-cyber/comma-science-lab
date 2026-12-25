/* 分享頁腳。
 *
 * 車票被存成 PNG 丟進 LINE 之後，收到的人只看得到一張漂亮的圖 ——
 * 沒有站名以外的任何線索，想自己來一次也不知道要去哪裡。
 *
 * 作法是「在票的下方接一條窄帶」，不是在票面上蓋字。
 * 票面是老闆畫的成品，鳳凰、浮島、燙金邊框都排過版，
 * 蓋上去就等於把他的圖毀掉一角；接在下面則一個像素都沒有動到。
 *
 * 只在「要存檔／分享」時才接。畫面上預覽的仍是原本的票。
 */
(function (w) {
  'use strict';

  const SITE = 'https://yifanh-cyber.github.io/comma-science-lab/';
  const SHORT = 'yifanh-cyber.github.io/comma-science-lab';
  const SANS = '"PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif';
  const MONO = 'ui-monospace,"SF Mono",Consolas,monospace';

  /* 把 QR 的黑白格畫進 2D context。qr.js 只給 SVG 與矩陣，
   * canvas 這邊要能和票面合成一張 PNG，所以自己照矩陣填格子。 */
  function drawQR(g, text, x, y, size) {
    const m = w.MathLab?.qr?.matrix?.(text);
    if (!m) return false;
    const n = m.length, quiet = 3, span = n + quiet * 2;
    const unit = size / span;
    g.fillStyle = '#ffffff';
    g.fillRect(x, y, size, size);
    g.fillStyle = '#0b1424';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!m[r][c]) continue;
      // 相鄰格之間刻意不留縫：unit 不是整數時留縫會讓掃描器把格子判小。
      g.fillRect(x + (c + quiet) * unit, y + (r + quiet) * unit, Math.ceil(unit), Math.ceil(unit));
    }
    return true;
  }

  /**
   * 回傳一張新的 canvas：原圖在上，分享頁腳在下。
   * 原本那張 canvas 不會被改到，所以呼叫端可以繼續拿它做別的事。
   * QR 畫不出來（qr.js 沒載到）就只留網址文字，不要整個存檔流程倒掉。
   */
  function stamp(canvas, opt) {
    const o = opt || {};
    if (!canvas?.width || !canvas?.height) return canvas;
    const doc = w.document;
    const W = canvas.width;
    /* 頁腳高度跟著票的寬度等比例，1600 寬的票配 208 高。
     * 比例看起來偏高，但 QR 的邊長是由它決定的 ——
     * 窄帶配出來的 QR 在手機上只有一公分見方，掃不到就等於沒放。 */
    const band = Math.round(W * 0.13);
    const out = doc.createElement('canvas');
    out.width = W;
    out.height = canvas.height + band;
    const g = out.getContext('2d');
    if (!g) return canvas;

    g.drawImage(canvas, 0, 0);

    const top = canvas.height;
    g.fillStyle = '#081628';
    g.fillRect(0, top, W, band);
    g.fillStyle = '#ffdf9e';
    g.fillRect(0, top, W, Math.max(2, Math.round(W * 0.0016)));

    const pad = Math.round(band * 0.12);
    const qr = band - pad * 2;
    // QR 和「掃碼」兩個字要黏在一起，分站兩端的話沒有人會把它們看成同一件事。
    const qrX = W - pad * 2 - qr;
    const ok = drawQR(g, o.url || SITE, qrX, top + pad, qr);

    const title = o.title || '逗點 AI 自然科學競技場';
    const right = ok ? qrX : W;
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = '#fff9e8';
    g.font = '700 ' + Math.round(band * 0.2) + 'px ' + SANS;
    g.fillText(title, pad * 2, top + band * 0.36, right - pad * 4);
    g.fillStyle = '#9fc0e4';
    g.font = '500 ' + Math.round(band * 0.155) + 'px ' + MONO;
    g.fillText(o.short || SHORT, pad * 2, top + band * 0.63, right - pad * 4);
    g.fillStyle = '#ffdf9e';
    g.font = '600 ' + Math.round(band * 0.145) + 'px ' + SANS;
    g.fillText(ok ? '掃右邊的碼，挑一站開始你自己的科學路網' : '打開上面的網址就能開始',
      pad * 2, top + band * 0.86, right - pad * 4);

    const label = canvas.getAttribute?.('aria-label');
    if (label) {
      out.setAttribute('role', 'img');
      out.setAttribute('aria-label', label + '。圖片下方附有網站網址與 QR Code。');
    }
    return out;
  }

  w.SciShareFrame = Object.freeze({ stamp, SITE, SHORT });
})(window);
