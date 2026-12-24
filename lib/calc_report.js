/* 세금 계산기 결과 보고서 PDF : 화면에 나온 값 그대로, H2(기본)와 갈색 두 양식 */
(function (root) {
  'use strict';
  if (root.CALCRP) return;
  var SYM = { '✗': '×', 'ℹ': '※', '└': '-', '▶': '→', '『': '「', '』': '」', '●': '•', '◎': '○', '□': '■', '％': '%', '✔': '✓', '❌': '×', '✅': '✓', '⬆': '↑', '⬇': '↓', ' ': ' ' };
  function tx(t) {
    t = String(t == null ? '' : t);
    t = t.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '').replace(/[️​]/g, '');
    t = t.replace(/[✗ℹ└▶『』●◎□％✔❌✅⬆⬇ ]/g, function (c) { return SYM[c] || c; });
    t = t.replace(/\s*—\s*정본 필요\(([^)]*)\)/g, ' — 가정(실제 가액 확인 대상 : $1)').replace(/정본 필요\s*=\s*/g, '가정, 확인 대상 = ').replace(/정본 필요/g, '가정(확인 대상)');
    t = t.replace(/\s*[·∙ㆍ]\s*/g, ', ').replace(/,\s*,/g, ',').replace(/[ \t]{2,}/g, ' ');
    return t.trim();
  }
  var W = 10.833, H = 7.5, TOP = 1.02, BOT = 6.95, X0 = 0.42, CW = 10.0, BAND = 0.88;
  var HX = 0.42, HW = 10.0, KFW = 1.85, H2ON = false, G0 = { X0: X0, CW: CW, TOP: TOP, BOT: BOT };
  function geo(on) { H2ON = !!on; if (on) { X0 = HX + KFW + 0.25; CW = HX + HW - X0; BOT = 6.74; } else { X0 = G0.X0; CW = G0.CW; TOP = G0.TOP; BOT = G0.BOT; } }
  function bodyTop(c) { return c && c.h2 ? c.top : TOP + (c ? c.h : 0.46) + 0.18; }
  var RDC = { ink: '49342E', ink2: '49342E' , gold: '8E753E', mid: 'B09250', hi: 'F0E8D8', line: 'D9C3A5', panel: 'F7F4EE', body: '404040', sub: '6B635A', bar2: '9C8577', w: 'FFFFFF', red: 'B0413E', lt: 'F0E8D8', foot: '8F8577', em: '8E753E' , muted: '8F8577', redBg: 'F7EDEB', hot: '9B2226' };
  var FB = '프리젠테이션 7 Bold', FR = '프리젠테이션 4 Regular';
  var THEME = 'crt', MINF = 12;
  var WEBC = { '49342E': '1F3A68', '8E753E': '2F7FD0', 'B09250': '3E68A6', 'F0E8D8': 'E3EAF6', 'D9C3A5': 'C9D6EA', 'F7F4EE': 'F3F6FB', '404040': '2A344A', '6B635A': '55607A', '9C8577': '8E9DB6', 'B0413E': 'C2372C', '8F8577': '55607A', 'F7EDEB': 'F8E3E0', '9B2226': '2F7FD0', 'EDE6DA': 'E3EAF6', '7C8C99': '4D6280', 'F1F3F5': 'EEF3FA', 'BBA593': 'C9D6EA', '513528': '1F3A68', '5A3E33': '1F3A68' };
  function cm(c) { if (!c || THEME !== 'web') return c; var k = String(c).replace('#', '').toUpperCase(); return WEBC[k] || k; }
  function K_(doc, IN, setF) { this.doc = doc; this.IN = IN; this.setF = setF; }
  K_.prototype.w = function (t, fs, b) { this.setF(!!b, fs, '000000'); return this.doc.getTextWidth(String(t == null ? '' : t)) / this.IN; };
  K_.prototype.wrap = function (t, fs, b, w) {
    var K = this, out = []; K.setF(!!b, fs, '000000');
    var W = function (x) { return K.w(x, fs, b); };
    String(t == null ? '' : t).split('\n').forEach(function (p) {
      if (!p.trim()) return;
      var raw = p.split(' '), wd = [];
      raw.forEach(function (x) { if (!x) return; var y = x.replace(/[,.)]$/, ''); if (wd.length && /\d[억만]$/.test(wd[wd.length - 1]) && /^\d/.test(x) && W(wd[wd.length - 1] + ' ' + x) <= w) { wd[wd.length - 1] += ' ' + x; return; } if (wd.length && /^[가-힣]+$/.test(y) && (y.length === 1 || /^(대비|이상|이하|미만|초과|감소|증가|절감|기준|합계|누적|상승)$/.test(y)) && !/[,)]$/.test(wd[wd.length - 1]) && W(wd[wd.length - 1] + ' ' + x) <= w * 0.5) wd[wd.length - 1] += ' ' + x; else wd.push(x); });
      var cur = [];
      var flushLong = function (x) { var c = ''; for (var i = 0; i < x.length; i++) { if (W(c + x[i]) > w && c) { out.push(c); c = x[i]; } else c += x[i]; } return c; };
      for (var k = 0; k < wd.length; k++) {
        var x = wd[k], cand = cur.concat([x]).join(' ');
        if (W(cand) <= w + 0.02 || !cur.length) {
          if (!cur.length && W(x) > w + 0.02) { var rest = flushLong(x); cur = rest ? [rest] : []; } else cur.push(x);
          continue;
        }
        var cut = -1; for (var q = cur.length - 1; q > 0; q--) if (/,$/.test(cur[q - 1]) || /,$/.test(cur[q - 1].split(' ').pop())) { if (W(cur.slice(0, q).join(' ')) >= w * 0.55) cut = q; break; }
        if (cut > 0) { out.push(cur.slice(0, cut).join(' ')); cur = cur.slice(cut); k--; continue; }
        out.push(cur.join(' ')); cur = []; k--;
      }
      if (cur.length) out.push(cur.join(' '));
    });
    return out.length ? out : [''];
  };
  /* 줄바꿈 */ (function (P) { var o = P.wrap; P.wrap = function (t, fs, b, w) { return root.KBR ? root.KBR.wrap(this, o, t, fs, b, w) : o.call(this, t, fs, b, w); }; P.wrapM = function (t, fs, b, w) { this.kbrMore = 1; try { return this.wrap(t, fs, b, w); } finally { this.kbrMore = 0; } }; })(K_.prototype);
  K_.prototype.rect = function (x, y, w, h, fill, line, lw) { var d = this.doc, I = this.IN; fill = cm(fill); line = cm(line); if (fill) { d.setFillColor('#' + fill); d.rect(x * I, y * I, w * I, h * I, 'F'); } if (line) { d.setDrawColor('#' + line); d.setLineWidth(lw || 0.75); d.rect(x * I, y * I, w * I, h * I, 'S'); } };
  K_.prototype.line = function (x1, y1, x2, y2, col, lw) { var d = this.doc, I = this.IN; col = cm(col); d.setDrawColor('#' + col); d.setLineWidth(lw || 0.75); d.line(x1 * I, y1 * I, x2 * I, y2 * I); };
  K_.prototype.poly = function (P, col) { var F = root.__RPFOV; if (F) F.FOV.pdf(this.doc, [{ c: cm(col), p: P }], this.IN); };
  K_.prototype.rr = function (x, y, w, h, r, fill, line, lw, op) { var d = this.doc, I = this.IN; fill = cm(fill); line = cm(line); if (typeof d.rrect === 'function') { d.rrect(x, y, w, h, r, fill, line, lw, op); return; }
    try { var tr = op != null && op < 1; if (tr) d.setGState(new d.GState({ opacity: op })); if (fill) d.setFillColor('#' + fill); if (line) { d.setDrawColor('#' + line); d.setLineWidth(lw || 0.75); } d.roundedRect(x * I, y * I, w * I, h * I, r * I, r * I, fill && line ? 'FD' : fill ? 'F' : 'S'); if (tr) d.setGState(new d.GState({ opacity: 1 })); } catch (e) {} };
  K_.prototype.t = function (s, x, y, fs, b, col, al) { fs = Math.max(MINF, fs || 12); this.setF(!!b, fs, cm(col || RDC.body)); this.doc.text(String(s == null ? '' : s), x * this.IN, (y + fs * 0.93 / 72) * this.IN, { align: al || 'left', baseline: 'alphabetic' }); };
  K_.prototype.tl = function (L, x, y, fs, b, col, al, lh) { var K = this; lh = lh || fs * 1.26 / 72; L.forEach(function (l, i) { K.t(l, x, y + i * lh, fs, b, col, al); }); return L.length * lh; };
  K_.prototype.runs = function (runs, x, y, fs) { var K = this, cx = x; runs.forEach(function (r) { if (!r.t) return; K.t(r.t, cx, y, fs, r.b, r.col); cx += K.w(r.t, fs, r.b); }); return cx - x; };
  K_.prototype.runsW = function (runs, fs) { var K = this, w = 0; runs.forEach(function (r) { if (r.t) w += K.w(r.t, fs, r.b); }); return w; };
  K_.prototype.fit = function (s, w, fs, b) { while (fs > MINF && this.w(s, fs, b) > w) fs -= 0.5; return fs; };
  K_.prototype.img = function (b64, x, y, w, h, alias) { var d = this.doc, I = this.IN; try { d.addImage('data:image/jpeg;base64,' + b64, 'JPEG', x * I, y * I, w * I, h * I, alias); } catch (e) {} };
  K_.prototype.shade = function (x, y, w, h, col, op) { var d = this.doc, I = this.IN; col = cm(col); if (typeof d.shadeRect === 'function') { d.shadeRect(x, y, w, h, col, op); return; }
    try { d.setGState(new d.GState({ opacity: op })); d.setFillColor('#' + col); d.rect(x * I, y * I, w * I, h * I, 'F'); d.setGState(new d.GState({ opacity: 1 })); } catch (e) {} };
  function numish(t) { t = String(t || ''); return (t.length <= 26 && /\d/.test(t) && !/[가-힣]{3,}/.test(t.replace(/억원|만원|이하|초과|미만|해당없음|합계/g, ''))) || t === '—' || t === '-'; }
  function table(K, w, sp) {
    var fs = sp.fs || 12.5, px = sp.px != null ? sp.px : 0.09, py = sp.py != null ? sp.py : 0.055, lh = fs * 1.26 / 72, nc = (sp.head || sp.rows[0]).length;
    var fr = (sp.cols || []).map(function (c) { return (c && c.f) || 0; }), tot = 0; for (var i = 0; i < nc; i++) { if (!fr[i]) fr[i] = 1; tot += fr[i]; }
    var cw = fr.map(function (q) { return w * q / tot; }), al = [], cb = [];
    var txt = function (c) { return c && typeof c === 'object' ? c.t : c; };
    for (var c = 0; c < nc; c++) { var cs = (sp.cols || [])[c] || {}; if (cs.al) { al[c] = cs.al; cb[c] = !!cs.b; continue; } if (c === 0) { al[c] = 'left'; cb[c] = true; continue; }
      var allNum = sp.rows.every(function (r) { return numish(txt(r[c])); }); al[c] = allNum ? 'right' : 'left'; cb[c] = allNum; }
    if (H2ON) {
      var need = [], lack = 0, give = 0; for (var c4 = 0; c4 < nc; c4++) { need[c4] = 0; if (al[c4] !== 'right') continue; sp.rows.forEach(function (r) { var t4 = rp(txt(r[c4])); if (t4.indexOf('\n') < 0) need[c4] = Math.max(need[c4], K.w(t4, fs, true) + 2 * px + 0.03); }); if (need[c4] > cw[c4]) lack += need[c4] - cw[c4]; else need[c4] = 0; }
      var fl = function (v) { return Math.max(0.9, v * 0.85); }; for (c4 = 0; c4 < nc; c4++) if (al[c4] !== 'right') give += Math.max(0, cw[c4] - fl(cw[c4]));
      if (lack > 0 && give > 0) { var k4 = Math.min(1, give / lack); for (c4 = 0; c4 < nc; c4++) { if (need[c4]) cw[c4] += (need[c4] - cw[c4]) * k4; else if (al[c4] !== 'right') cw[c4] -= Math.max(0, cw[c4] - fl(cw[c4])) * Math.min(1, lack / give); } } }
    var rows = (sp.head ? [sp.head] : []).concat(sp.rows).map(function (r, ri) {
      var head = !!sp.head && ri === 0, bi = sp.head ? ri - 1 : ri, mx = 1, sum = !head && sp.sum && sp.sum[bi];
      var cells = r.map(function (cl, c2) { var o = cl && typeof cl === 'object' ? cl : { t: cl }; var b = head || o.b || cb[c2] || !!sum || !!(sp.hi && sp.hi[bi]); var L = K.wrapM(rp(o.t), fs, b, cw[c2] - 2 * px);    mx = Math.max(mx, L.length); return { L: L, b: b, col: o.col, fill: o.fill }; });
      return { cells: cells, head: head, bi: bi, hi: !head && sp.hi && sp.hi[bi], sum: sum, red: !head && sp.red && sp.red[bi], h: mx * lh + 2 * (head && H2ON ? py * 0.6 : py) + (head ? 0.02 : 0) };
    });
    var Ht = rows.reduce(function (a, r) { return a + r.h; }, 0);
    var gEnd = {}, gH = {}, gS = {};
    if (sp.merge) { var st = -1; rows.forEach(function (r, i) { if (r.head) return; var t0 = r.cells[0].L.join(''); var prev = i > 0 && !rows[i - 1].head ? rows[i - 1].cells[0].L.join('') : null; if (prev !== t0) st = i; gS[i] = st; gH[st] = (gH[st] || 0) + r.h; var nx = rows[i + 1]; if (!nx || nx.cells[0].L.join('') !== t0) gEnd[i] = 1; }); }
    return { h: Ht, tb: 1, nRows: sp.rows.length, sp: sp, draw: function (x, y) {
      var yy = y;
      rows.forEach(function (r, ri) {
        if (r.head) K.rect(x, yy, w, r.h, sp.headFill || RDC.ink); else if (r.hi || r.sum) K.rect(x, yy, w, r.h, RDC.hi); else if (H2ON && r.bi % 2 === 1) K.rect(x, yy, w, r.h, RDC.panel);
        var xx = x;
        r.cells.forEach(function (cl, c3) {
          var a = r.head ? (al[c3] === 'right' ? 'right' : (al[c3] === 'center' ? 'center' : 'left')) : al[c3];
          var col = cl.col || (r.head ? RDC.w : (r.red && c3 > 0 ? RDC.em : (r.hi && c3 > 0 ? RDC.gold : (cl.b ? RDC.ink : RDC.body))));
          var tx0 = a === 'right' ? xx + cw[c3] - px : (a === 'center' ? xx + cw[c3] / 2 : xx + px);
          if (cl.fill && !r.head) K.rect(xx + 0.02, yy + 0.02, cw[c3] - 0.04, r.h - 0.04, cl.fill);
          if (sp.merge && !r.head && c3 === 0) { if (gS[ri] === ri) K.tl(cl.L, tx0, yy + (gH[ri] - cl.L.length * lh) / 2, fs, cl.b, col, a, lh); xx += cw[c3]; return; }
          K.tl(cl.L, tx0, yy + (r.h - cl.L.length * lh) / 2, fs, cl.b, col, a, lh); xx += cw[c3];
        });
        if (!r.head) K.line(sp.merge && !gEnd[ri] ? x + cw[0] : x, yy + r.h, x + w, yy + r.h, RDC.line, 0.75);
        yy += r.h;
      });
      if (sp.box != null) { var by = y, bk = sp.box + (sp.head ? 1 : 0); for (var q = 0; q < bk && q < rows.length; q++) by += rows[q].h; if (rows[bk]) K.rect(x, by, w, rows[bk].h, null, RDC.red, 2.2); }
    }, rowsCut: function (k) { if (k < 1 || k >= sp.rows.length) return null; var a = {}, b = {}; for (var z in sp) { a[z] = sp[z]; b[z] = sp[z]; } a.rows = sp.rows.slice(0, k); b.rows = sp.rows.slice(k);
        var sh = function (o, off) { if (!o) return o; var n = {}; for (var q in o) { var j = +q - off; if (j >= 0) n[j] = o[q]; } return n; }; ['hi', 'sum', 'red'].forEach(function (f) { b[f] = sh(sp[f], k); }); if (sp.box != null) { a.box = sp.box < k ? sp.box : null; b.box = sp.box >= k ? sp.box - k : null; } return [table(K, w, a), table(K, w, b)]; } };
  }
  function cap(K, w, t, sub) { t = rp(t); sub = sub ? rp(sub) : ''; var wt = K.w(t, 13, true), subL = sub && wt + K.w(sub, 12, true) + 0.12 > w ? K.wrap(sub, 12, true, w) : null;
    return { h: 0.30 + (subL ? subL.length * 12 * 1.25 / 72 : 0), cap: 1, draw: function (x, y) { K.t(t, x, y, 13, true, RDC.ink); if (sub && !subL) K.t(sub, x + wt + 0.12, y + 0.01, 12, true, RDC.gold); if (subL) K.tl(subL, x, y + 0.26, 12, true, RDC.gold); } }; }
  function runLines(K, runs, fs, aw) { var lines = [[]], cur = 0;
    runs.forEach(function (r) { r.t.split(/(\s+)/).forEach(function (wd) { if (!wd) return; var ww = K.w(wd, fs, r.b); if (cur + ww > aw && cur > 0) { lines.push([]); cur = 0; if (/^\s+$/.test(wd)) return; } lines[lines.length - 1].push({ t: wd, b: r.b, col: r.col }); cur += ww; }); });
    return root.KBR ? root.KBR.fix(K, runs, fs, aw, lines) : lines; }
  var HY = 0.76;
  function concl(K, text) {
    if (H2ON) { var hr = [];
      if (typeof text === 'string') { var t2 = rp(text), k2 = t2.indexOf(' / '); if (k2 > 0) hr.push({ t: t2.slice(0, k2), b: true, col: RDC.ink }, { t: t2.slice(k2), b: true, col: RDC.hot }); else hr.push({ t: t2, b: true, col: RDC.ink }); }
      else text.forEach(function (r) { hr.push({ t: rp(r.t), b: r.b !== false, col: r.col || RDC.ink }); });
      var hf = 16, HL; for (;;) { HL = runLines(K, hr, hf, HW); if (HL.length <= 2 || hf <= 13) break; hf -= 1; }
      var hlh = hf * 1.28 / 72, hh = HL.length * hlh; return { h2: 1, runs: hr, fs: hf, L: HL, lh: hlh, h: hh, top: HY + hh + 0.30 }; }
    var runs = [{ t: '결론 :  ', b: true, col: RDC.gold }];
    if (typeof text === 'string') { var t = rp(text), k = t.indexOf(' / '); if (k > 0) runs.push({ t: t.slice(0, k), b: true, col: RDC.ink }, { t: t.slice(k), b: true, col: RDC.hot }); else runs.push({ t: t, b: true, col: RDC.ink }); }
    else text.forEach(function (r) { runs.push({ t: rp(r.t), b: r.b !== false, col: r.col || RDC.ink }); });
    var fs = 15, aw = CW - 0.36; while (fs > 13 && K.runsW(runs, fs) > aw) fs -= 1;
    var two = K.runsW(runs, fs) > aw;
    return { runs: runs, fs: fs, two: two, h: two ? 0.74 : 0.46 };
  }
  function drawConcl(K, c) {
    if (THEME === 'web') { K.rr(X0, TOP, CW, c.h, 0.08, 'F3F6FB', 'C9D6EA', 0.75); K.rr(X0 + 0.06, TOP + 0.08, 0.05, c.h - 0.16, 0.025, '2F7FD0'); }
    else { K.rect(X0, TOP, CW, c.h, RDC.hi); K.rect(X0, TOP, 0.055, c.h, RDC.mid); }
    if (!c.two) { K.runs(c.runs, X0 + 0.18, TOP + (c.h - c.fs / 72) / 2 - 0.01, c.fs); return; }
    var aw = CW - 0.36, lines = [[]], cur = 0;
    c.runs.forEach(function (r) { r.t.split(/(\s+)/).forEach(function (wd) { if (!wd) return; var ww = K.w(wd, c.fs, r.b); if (cur + ww > aw && cur > 0 && lines.length < 2) { lines.push([]); cur = 0; if (/^\s+$/.test(wd)) return; } lines[lines.length - 1].push({ t: wd, b: r.b, col: r.col }); cur += ww; }); });
    if (root.KBR) lines = root.KBR.fix(K, c.runs, c.fs, aw, lines);
    lines.forEach(function (L, i) { K.runs(L, X0 + 0.18, TOP + 0.08 + i * c.fs * 1.3 / 72, c.fs); });
  }
  function nmL(K, t, iw) { var L = K.wrap(t, 12, false, iw), m = L.length > 1 && /^(.+?)\s+((?:[\d,.]+억\s*)?(?:[\d,]+만\s*)?[\d,]*\s*원?)$/.exec(t); return m && m[2] && K.w(m[2], 12, false) <= iw ? K.wrap(m[1], 12, false, iw).slice(0, 1).concat(m[2]) : L.slice(0, 4); }
  /* 긴 판정 글 = 한 줄로 못 넣으면 작게 여러 줄 */
  function valL(K, v, w, big) { var f = K.fit(v, w, big, true); return K.w(v, f, true) <= w + 0.02 ? { fs: f, L: [v], h: f * 1.2 / 72 } : (function () { var L = K.wrap(v, 13, true, w).slice(0, 5); return { fs: 13, L: L, h: L.length * 13 * 1.3 / 72 }; })(); }
  function kfStrip(K, kf, y) {
    var x = HX, w = KFW, iw = w - 0.28; K.rect(x, y, w, BOT - y, 'F3F6FB'); K.rect(x, y, w, 0.04, '1F3A68');
    K.t('핵심 숫자', x + 0.14, y + 0.16, 13, true, '1F3A68'); var yy = y + 0.58;
    var LH = 12 * 1.22 / 72, kfH = function (n) { return kf.slice(0, 3).reduce(function (a, k) { var L = nmL(K, rp(k[0]), iw), v = valL(K, tx(k[1]), iw, 22), sn = k[3] ? Math.min(n, K.wrap(rp(k[3]), 12, false, iw).length) : 0; return a + L.length * LH + 0.05 + v.h + 0.04 + sn * LH + 0.34; }, 0); };
    var SUBN = (y + 0.58 + kfH(4) <= BOT - 0.05) ? 4 : 2;
    kf.slice(0, 3).forEach(function (k, i) {
      var L = nmL(K, rp(k[0]), iw), v = valL(K, tx(k[1]), iw, 22), sL = k[3] ? K.wrap(rp(k[3]), 12, false, iw).slice(0, SUBN) : [];
      if (i) { K.line(x + 0.14, yy - 0.16, x + w - 0.14, yy - 0.16, 'C9D6EA', 0.6); }
      K.tl(L, x + 0.14, yy, 12, false, '55607A', 'left', 12 * 1.22 / 72); yy += L.length * 12 * 1.22 / 72 + 0.05;
      K.tl(v.L, x + 0.14, yy, v.fs, true, k[2] ? '2F7FD0' : '1F3A68', 'left', v.fs * 1.3 / 72); yy += v.h + 0.04;
      if (sL.length) { K.tl(sL, x + 0.14, yy, 12, false, '55607A', 'left', 12 * 1.22 / 72); yy += sL.length * 12 * 1.22 / 72; }
      yy += 0.34; });
  }
  function chrome(K, title) { K.rect(0, 0, W, H, RDC.w); K.rect(0, 0, W, BAND, RDC.ink); var F = root.__RPFOV; if (F) F.FOV.pdf(K.doc, F.FOV.corner(1.5, BAND, false), K.IN);
    var t = rp(title), fs = K.fit(t, W - 1.35, 22, true); K.t(t, 0.95, 0.22 + (22 - fs) * 0.5 / 72, fs, true, RDC.w); }
  function foot(K, no, total) {
    K.rect(0, 7.00, W, H - 7.00, RDC.w);
    K.runs([{ t: '본 자료 = ', col: RDC.foot }, { t: '일반적 정보 제공 목적', b: true, col: RDC.ink }, { t: ', 실제 적용 시 개별 사안별 법률적 검토 및 ', col: RDC.foot }, { t: '전문가 자문 필수', b: true, col: RDC.ink }], X0, 7.08, 12);
    K.t(no + ' / ' + total, X0 + CW, 7.08, 12, false, RDC.foot, 'right');
  }
  function lay(K, title, conclT, blocks) {
    var c = concl(K, conclT), top = bodyTop(c), gap = 0.16, pages = [], cur = [], y = top, Q = blocks.slice();
    var rest = function () { return Q.reduce(function (a, q) { return a + q.h + gap; }, 0); };
    var brk = function () { var mv = []; while (cur.length && cur[cur.length - 1].b.cap) mv.unshift(cur.pop().b);
      if (cur.length) pages.push(cur); cur = []; y = top; return mv; };
    while (Q.length) {
      var b = Q.shift();
      if (b.fit && y + b.h > BOT + 0.005) { var f1 = b.fit(BOT - y); if (y + f1.h <= BOT + 0.005) b = f1; else if (b.h > BOT - top - 0.45) b = b.fit(BOT - top - 0.45); }
      if (y + b.h > BOT + 0.005) {
        if (b.rowsCut && b.nRows > 1) { var best = null, mn = b.nRows >= 6 ? 3 : 1;
          for (var k = b.nRows - mn; k >= mn; k--) { var two = b.rowsCut(k); if (two && y + two[0].h <= BOT) { best = two; break; } }
          if (best && !(b.nRows < 6 && b.h <= BOT - top)) { cur.push({ b: best[0], y: y }); brk(); Q.unshift(best[1]); continue; } }
        var lt = cur.length ? cur[cur.length - 1] : null;
        if (!b.rowsCut && lt && lt.b.rowsCut && lt.b.nRows >= 6 && b.h + rest() <= 1.6) { var tw = lt.b.rowsCut(lt.b.nRows - 3); if (tw) { cur.pop(); cur.push({ b: tw[0], y: lt.y }); brk(); Q.unshift(b); Q.unshift(tw[1]); continue; } }
        if (cur.some(function (q) { return !q.b.cap; })) { var mv = brk(); Q.unshift(b); for (var m = mv.length - 1; m >= 0; m--) Q.unshift(mv[m]); continue; }
      }
      cur.push({ b: b, y: y }); y += b.h + (b.cap ? 0.02 : gap);
    }
    if (cur.length) pages.push(cur);
    return pages.map(function (P, i) { return { title: title + (pages.length > 1 ? ' (' + (i + 1) + '/' + pages.length + ')' : ''), concl: c, items: P, over: P.some(function (q) { return q.y + q.b.h > BOT + 0.005; }) }; });
  }
  function fontDoc(J) {
    var IN = 72, doc = new J({ orientation: 'landscape', unit: 'pt', format: [W * IN, H * IN], compress: true });
    doc.addFileToVFS('Freesentation-4Regular.ttf', root.__FSPDF.M); doc.addFont('Freesentation-4Regular.ttf', 'FS', 'normal');
    doc.addFileToVFS('Freesentation-7Bold.ttf', root.__FSPDF.B); doc.addFont('Freesentation-7Bold.ttf', 'FS', 'bold');
    return doc;
  }  /* 화면 질문(번호) → 보고서 항목 이름 */
  var QF = { kind: '양도 자산', own: '명의', why: '2주택 사유', which: '양도 주택', rWh: '양도 주택', hw: '취득 원인', gBy: '증여자', gDA: '증여자 취득일', gDP: '증여자 취득가액', gTx: '납부 증여세액', inhD: '상속개시일', share: '공동상속인 수', pct: '지분율', mg: '세대 합가 사유', mgD: '혼인일, 세대 합가일', age: '합가 당시 부모 60세 이상 여부', skMk: '주식 구분', skPct: '직전 사업연도 말 지분율', skVal: '직전 사업연도 말 보유 시가총액', skWh: '양도 방법', skSm: '발행법인 규모', skDd: '당해 연도 주식 기본공제 기사용 여부', hoDec: '피상속인 취득일', newD: '신규 주택 취득일', saleD: '양도일', ipVal: '권리가액', ipCt: '청산금 구분', ipCash: '청산금', sale: '양도가액', exp: '필요경비', ipRexp: '양도 시 필요경비', ipOrg: '조합원 자격 취득 경위', ipBiz: '정비사업 종류', ipImpl: '사업시행계획인가일', ipAppr: '관리처분계획인가일', ipOH: '다른 주택, 분양권 보유 여부', ipOHD: '다른 주택 취득일', ipAdj: '종전 주택 취득 당시 조정대상지역 여부', ipRes: '종전 주택 거주기간', ipPrev: '권리변환일 현재 다른 주택 부존재 여부', t2Adj: '신규 주택 취득 당시 두 주택 모두 조정대상지역 여부', adjSale: '양도 당시 조정대상지역 여부', adjAcq: '취득 당시 조정대상지역 여부', trn: '2026.5.9. 이전 매매계약 체결 여부', geQ: '다주택 중과 한시 배제 연장 가정', geD: '한시 배제 종료일 가정', res: '거주기간', rAll: '거주주택 외 전부 등록임대 여부', rRgD: '임대사업자 등록일', rTy: '임대 유형', rApt: '임대주택 아파트 여부', rNw: '2018.9.14. 이후 조정대상지역 신규 취득 여부', rSt: '임대등록 현황', rDrD: '등록 말소일', rYr: '임대기간', rStd: '임대개시 당시 기준시가', rCap: '임대주택 수도권 외 소재 여부', rU1: '거주주택 비과세 특례 기적용 여부', ssQ: '거주요건 예외 사유', l19x: '의무임대기간 중 양도, 임대료 5% 초과 인상 여부', hxQ: '다주택 중과 배제 사유', hxLoc: '지방 기준시가 3억원 이하 주택 보유 여부', hx1e: '양도 주택 기준시가 1억원 이하 여부', mxQ: '겸용주택 여부', mxH: '주택 부분 연면적', mxO: '주택 외 부분 연면적', bunQ: '분양권 관련 사유', coN: '공유자 수', coPct: '공유 지분율', coAll: '공유자 동시 취득 여부', coAdjS: '양도 당시 조정대상지역 여부', efQ: '예정신고 방법', same: '동일 세대 여부', iMg: '합가 전 피상속인 보유 주택 여부', careB: '합가 전 피상속인 보유 주택 여부', f69d: '직접 경작 여부', f69r: '양도일 현재 거주자 여부',
    lnJ: '토지 구분', lnU: '무조건 사업용 의제 사유', lnUn: '사업인정고시일', lnUy: '부모, 배우자 재촌, 자경 기간', lnFR: '보유기간 중 재촌 여부', lnFS: '보유기간 중 자경 여부', lnFO: '사업소득, 총급여 3,700만원 이상 연도 유무', lnFOy: '해당 연도', lnFD: '사업용 의제 사유', lnFDd: '사유 발생일', lnZ: '용도지역', lnGZ: '용도지역', lnZc: '도시지역 소재 여부', lnZd: '주거, 상업, 공업지역 편입일', lnOR: '보유기간 중 임야 재촌 여부', lnOP: '공익, 보호 목적 지정 임야 여부', lnOB: '임업, 휴양 사용 또는 상속 임야 여부', lnRD: '축산업 직접 영위 여부', lnBT: '별도합산, 분리과세 기간 유무', lnBE: '사업 사용 이력', lnBI: '사업 종류', lnBP: '수입금액 비율 요건 충족 여부', lnBEp: '사업 사용 기간', lnBA: '토지 면적', lnGA: '토지 면적', lnGF: '건축물 바닥면적', lnG2: '건물 시가표준액 2% 이상 여부', lnGW: '보유기간 중 건물 존속 여부', lnHA: '주택 부속토지 면적', lnHF: '주택 정착면적', lnHZ: '소재 지역', lnHd: '사용 제한 등 부득이한 사유', lnHda: '사유 개시일', lnHdb: '사유 종료일',
    lrK: '양도소득세 감면 사유', lr9Y: '자경 기간', lr9R: '재촌 여부', lr9A: '취득 당시 기준시가', lr9B: '편입일 기준시가', lr9C: '양도 당시 기준시가', lr0Y: '종전 농지 재촌, 자경 기간', lr0R: '종전 농지 재촌 여부', lr0D: '신규 농지 취득일', lr0X: '협의매수, 수용 여부', lr0A: '종전 농지 면적', lr0B: '신규 농지 면적', lr0V: '신규 농지 취득가액', lr0S: '신규 농지 경작 개시일', lr7T: '이전 방법', lr7N: '사업인정고시일', lr7P: '보상 방법', lr7B: '채권 보상 비율', lr7F: '8년 이상 자경농지 여부', lrP: '당해, 직전 4년 감면 이력', lrPg: '감면 구분', lrPy: '당해 연도 기감면세액', lrP4: '직전 4년 감면세액 합계',
    who: '취득자, 보유자', corpK: '법인 구분', what: '보유 자산', n: '주택 수', own1: '주택 명의', el: '공동명의 1주택 특례 신청 여부', split: '주택 명의', jsh: '본인 지분율', jrel: '공동 명의자', csh: '본인 지분율', hhr: '다른 주택 소유 가족과의 관계', hap: '동거봉양 합가 10년 이내 여부', cmar: '자녀 혼인 여부', cage: '자녀 연령(과세기준일)', cinc: '자녀 독립 생계 여부', coth: '공동 명의자 세대의 다른 주택 보유 여부', cothp: '다른 주택 공시가격 합계', cbirth: '공동 명의자 생년월일', cacq: '공동 명의자 취득일', mar: '혼인 전 각자 보유 여부', ex: '주택 수 제외 주택', exk: '제외 대상 주택', adj: '조정대상지역 주택 유무', rhk: '실거주 주택', resid: '실거주 여부', nonres: '비거주자 여부', birth: '생년월일', move: '전입일', sbirth: '배우자 생년월일', sacq: '배우자 주택 취득일', comb: '종합합산 토지 공시지가', combS: '종합합산 토지 공시지가(배우자)', sep: '별도합산 토지 공시지가', sepS: '별도합산 토지 공시지가(배우자)', bldg: '상가, 사무실 건물 시가표준액', lown: '토지 명의', lsh: '토지 본인 지분율', prev: '직전 연도 보유세',
    how: '취득 원인', obj: '취득 자산', burden: '채무 승계 여부', std: '시가표준액', bFam: '증여자와의 관계', date: '취득일', cnt: '취득 후 세대 주택 수', hxq: '주택 수 제외 주택', hxn: '제외 주택 수', pre826: '2026.8.26. 이전 계약 여부', bLow: '시가표준액 1억원 이하 여부', bStd: '공시가격', cEx: '법인 중과 제외 주택 여부', lux: '고급주택 해당 여부', donor: '증여자 1세대 1주택 및 배우자, 직계존비속 증여 여부', inhNone: '상속개시일 현재 무주택 가구 여부', metro: '과밀억제권역 중과 해당 여부', smCap: '수도권 소재 여부', first: '생애최초 취득 여부',
    consum: '소비성 서비스업 여부', way: '법인전환 방법', recv: '주식 수령 법인', corpAge: '법인 설립 경과기간', major: '과점주주(50% 초과) 여부', allIn: '포괄 양도, 양수 여부', loc: '이전 부동산 소재지', hq: '법인 본점 소재지', exInd: '대도시 중과 제외 업종 여부', nOwn: '공동사업자 수', nProp: '이전 부동산 건수', dep: '감가상각누계액', hold: '보유기간', xferD: '법인 이전 예정일', nbl: '비사업용 토지 여부', other: '부동산 외 이전 자산 시가', capital: '신설 법인 자본금', incAmt: '증자 금액', stockVal: '수령 주식 시가', majAfter: '통합 후 특수관계인 지분율', majBefore: '통합 전 특수관계인 지분율', corpRE: '법인 기존 부동산, 차량 장부가액', when: '이전일', stdLand: '토지 시가표준액', stdBldg: '건물 시가표준액', invGain: '재고자산 평가차익', otherInc: '당해 연도 다른 종합소득 과세표준',
    mode: '계산 구분', gSpc: '창업자금, 가업승계 증여세 과세특례 신청', gHire: '10명 이상 신규 고용 여부', gBizY: '부모 가업 영위기간', gBizR: '사업용 자산 비율', gAmt: '증여재산가액', gPriorDed: '종전 증여재산공제', gPriorSur: '종전 세대생략 할증세액', gPriorDebt: '종전 증여 인수 채무액', gUsed: '다른 증여자 증여 시 기공제액', gMb: '혼인, 출산 증여재산공제 적용', gMbUsed: '혼인, 출산 공제 기사용액', cAmt: '법인 증여재산가액', cOther: '법인 당해 연도 다른 소득금액', cLoss: '공제 가능 이월결손금', cSmall: '소규모 성실신고확인대상 법인 여부', cSme: '중소기업 여부', cN: '주주 수(증여자 포함)', cNew: '수증 법인 구분', cLoc: '법인 본점 소재지',
    kRel: '수증자와의 관계', kN: '수증자 수', kMn: '미성년 수증자 수', kDead: '손자녀 부모 생존 여부', kEq: '수증자별 배분 방법', kPri: '10년 이내 다른 증여 유무',
    iEst: '상속재산가액', iDate: '상속개시일', iPz: '추정상속재산 유무', iPzAmt: '처분, 인출, 차입 금액', iPzUn: '용도 불분명 금액', iDebt: '채무, 공과금', iFun: '장례비용', iSp: '배우자 생존 여부', iSpAct: '배우자 실제 상속재산', iKids: '자녀 수', iPar: '피상속인 부모 생존 인원', iMore: '미성년자, 연로자, 장애인 유무', iMinN: '미성년자 수', iMinA1: '미성년자 1 연령', iMinA2: '미성년자 2 연령', iMinA3: '미성년자 3 연령', iMinY: '미성년자 잔여연수 합계', iOld: '65세 이상 인원', iDisN: '장애인 수', iDisS1: '장애인 1 성별', iDisA1: '장애인 1 연령', iDisS2: '장애인 2 성별', iDisA2: '장애인 2 연령', iDisS3: '장애인 3 성별', iDisA3: '장애인 3 연령', iDisY: '장애인 기대여명 합계', iFin: '순금융재산', iHouse: '동거주택 상속공제 대상 여부', iHouseAmt: '동거주택 가액', iBiz: '가업상속 대상 여부', iBizAmt: '가업상속재산가액', iBizY: '피상속인 가업 영위기간', iBizSz: '기업 규모', iBizReq: '가업상속공제 요건 충족 여부', iBizSp: '배우자 상속분에서 가업재산 제외 여부', iBizOther: '가업상속인 가업 외 상속재산', iBizDebt: '가업상속인 인수 채무', iPrior: '사전증여재산 유무', iPriorAmt: '사전증여재산가액 합계', iPriorTo: '사전증여 수증자', iPriorJt: '부모 합산 증여세 신고 여부', iJtOrd: '선순위 증여자', iJtOther: '다른 부모의 증여재산가액', iPriorDoc: '사전증여 증여세 산출 방법', iJtBase: '합산 신고 과세표준', iJtTax: '합산 신고 산출세액', iPriorBase: '사전증여 과세표준', iPriorTax: '사전증여 산출세액', iPriorNh: '상속인 외의 자 사전증여 유무', iNhAmt: '상속인 외의 자 증여재산가액', iNhRel: '상속인 외의 자와의 관계', iNhBase: '상속인 외의 자 증여세 과세표준', iNhTax: '상속인 외의 자 증여세 산출세액', iNhAmtD: '상속인 외의 자 증여재산가액', iLim: '유증, 상속포기 유무', iBeq: '상속인 외의 자 유증재산', iRen: '상속포기로 후순위 상속인이 받은 재산', iSkip: '세대생략 상속 유무', iSkipAmt: '세대생략 상속재산가액', iSkipMin: '세대생략 상속인 미성년 여부', iReY: '10년 이내 단기 재상속', iReTax: '전의 상속세 산출세액', iReEst: '전의 상속재산가액', iReAmt: '재상속분 재산가액', iAk: '상속 취득세 계산 여부',
    rel: '직장가입자와의 관계', married: '혼인 여부', sibAge: '30세 미만 또는 65세 이상 여부', sup: '부양요건 충족 여부', wageM: '월 보수월액', cmpShare: '본인 법인 지분율', topWage: '직원 최고 월 급여', aDis: '본인 장애인, 국가유공자 등 해당 여부', bDis: '배우자 장애인, 국가유공자 등 해당 여부', penS: '사적연금 반영 여부', house: '거주 주택 형태', rentDep: '전월세 보증금', rentMon: '월세', rentLoan: '전세자금대출 잔액', hLoan: '주택담보대출 잔액', ret: '최근 퇴직 여부', retWage: '퇴직 전 12개월 평균 보수월액', cut: '지역보험료 경감률' };
  /* 통합 세금 : 앞 글자(거래 갈래) + 같은 이름 */
  var QS = { To: '수증자', Kind: '대상 자산', Val: '시가', StdV: '시가의 기준시가 해당 여부', Debt: '인수 채무액', DK: '채무 종류', Date: '이전일', AcqD: '취득일', AcqK: '실제 취득가액 확인 여부', StdA: '취득 당시 기준시가', CvA: '취득 당시 기준시가', CvS: '이전일 기준시가', Acq: '취득가액', Exp: '필요경비', Cnt: '이전 전 세대 주택 수', DCnt: '증여자 세대 주택 수', T2: '일시적 2주택 여부', AdjA: '취득 당시 조정대상지역 여부', AdjS: '이전일 조정대상지역 여부', Res: '거주기간', Y26: '2027년 이후 신고 여부', Area: '전용면적 85㎡ 초과 여부', Cap: '수도권 소재 여부', Rel: '당사자 관계', Dead: '손자녀 부모 생존 여부', Minor: '미성년 여부', Prior: '10년 이내 동일인 증여 유무', PriorAmt: '종전 증여재산가액', PriorTax: '종전 증여세 산출세액', DH: '취득자 세대 기존 주택 수', Metro: '과밀억제권역 5년 미만 법인 여부', CorpNew: '과밀억제권역 5년 미만 법인 여부', Proof: '채무 상환능력 증명 여부', Obj: '보증금 승계 증빙 여부', More: '동시 이전 부동산 유무', ML: '동시 이전 부동산', Cash: '교환 차액 정산금', Reason: '정당한 거래 사유 유무', Dir: '거래가액 수준', Seller: '양도자 구분', Buyer: '양수자 구분', Price: '실제 거래가액', Paid: '대금 지급 및 자금출처 증명 여부', Co: '부부 공동명의 양도 여부', CoPct: '공동명의 지분율', Yr: '1년 이내 동일인 거래 유무', YrV: '1년 이내 거래 시가 합계', YrP: '1년 이내 거래 대가 합계', HiRole: '법인과의 관계', COth: '양도 법인 다른 소득금액', Type: '이전 사유', Amt: '위자료 금액', GDate: '증여일', BT2: '증여자 일시적 2주택 여부', BRes: '증여자 거주기간', BProof: '채무 상환능력 증명 여부', SDate: '양도일', Sale: '양도가액', GvDead: '증여자 사망 여부', Fmv: '양도일 시가', DExp: '수증 후 자본적지출, 양도비용', Real: '양도대금 실질 귀속(수증자) 여부' };
  var BQ = [[/^무엇을 파나요$/, '양도 자산'], [/^지금 집이 몇 채인가요$/, '세대 주택 수'], [/^2채가 된 까닭$/, '2주택 사유'], [/^어떤 땅인가요$/, '토지 구분'], [/^어떤 주식인가요$/, '주식 구분'], [/^판 값$/, '양도가액'], [/^산 값$/, '취득가액'], [/^든 비용$/, '필요경비'], [/^산 날$/, '취득일'], [/^파는 날$/, '양도일'], [/^새 집 산 날$/, '신규 주택 취득일'], [/^실제로 산 기간$/, '거주기간'],
    [/^어떻게 갖게 됐나요$/, '취득 원인'], [/^무엇인가요$/, '취득 자산'], [/^얼마에 사나요$/, '취득가액'], [/^지금 시세$/, '시가'], [/^이번 집까지 몇 채인가요$/, '취득 후 세대 주택 수'], [/^지은 데 든 돈.*$/, '신축 공사비 등'], [/^무엇을 갖고 있나요$/, '보유 자산'], [/^집이 몇 채인가요$/, '주택 수'], [/^누구 이름인가요$/, '명의'], [/^다른 1채가 여기에 해당하나요$/, '주택 수 제외 특례 사유'], [/^집주인 나이$/, '납세의무자 연령'], [/^집을 가진 기간$/, '보유기간'], [/^그 집에 사나요$/, '실거주 여부'], [/^빈 땅, 잡종지$/, '종합합산 토지 공시지가'], [/^상가·사무실이 있는 땅$/, '별도합산 토지 공시지가'],
    [/^언제 상속하나요$/, '상속개시 시점 가정'], [/^무엇이 궁금하세요\??$/, '계산 구분'], [/^집·땅·건물$/, '부동산'], [/^예금·주식·보험$/, '금융재산'], [/^빚$/, '채무'], [/^배우자$/, '배우자 생존 여부'], [/^상속인에게 준 재산 합계$/, '상속인 사전증여재산'], [/^물가상승률$/, '물가상승률 가정'],
    [/^부모가 산 기간$/, '부모 거주기간'], [/^상속인 각자 가진 다른 집$/, '상속인별 다른 주택 수'], [/^부모 세대 주택 수.*$/, '부모 세대 주택 수'], [/^취득 → 첫 사건$/, '취득 후 1차 이전까지 기간'], [/^첫 사건 → 두 번째 사건$/, '1차 이전 후 2차 이전까지 기간'], [/^매도 비용.*$/, '양도비용(양도가액 대비)'], [/^판 돈 운용수익률.*$/, '양도대금 운용수익률(세후)'], [/^앞으로 해 세법.*$/, '적용 세법(2027년 이후)'], [/^공시가격 비율.*$/, '공시가격 비율(시가 대비)'], [/^시세 상승률.*$/, '시가 상승률'], [/^그 밖 상속재산$/, '그 밖의 상속재산'], [/^무엇과 무엇을 바꾸나요$/, '교환 대상 자산'], [/^상대 집, 살 때 조정대상지역이었나요$/, '상대방 주택 취득 당시 조정대상지역 여부'], [/^내 집, 살 때 조정대상지역이었나요$/, '본인 주택 취득 당시 조정대상지역 여부'], [/^그 집의 공시가격/, '주택 공시가격'], [/^누구에게 받나요$/, '증여자와의 관계'], [/^누가 누구에게 파나요$|^누구에게 파나요$/, '거래 당사자 관계'], [/^같이 넘겨받는 빚$|^넘기는 빚$|^같이 넘기는 빚$/, '인수 채무액'], [/^공시가격$/, '공시가격'], [/^그 분의 집 수.*$|^주는 분의 집은 모두 몇 채인가요$/, '증여자 세대 주택 수'], [/^10년 안에 같은 분께 받은 증여$/, '10년 이내 동일인 증여'], [/미성년자인가요$/, '미성년 여부'], [/^넘기는 빚은 무엇인가요$/, '채무 종류'], [/^혼인이나 출산 때문에 받나요$/, '혼인, 출산 증여재산공제 적용'], [/^그 집이 조정대상지역에 있나요$|^파는 집이 조정대상지역에 있나요$/, '조정대상지역 소재 여부'], [/^(?:주는|파는) 분이 그 집에 산 기간$/, '이전 전 거주기간'], [/^(?:받는|사는) 분이 이미 가진 집$/, '취득자 세대 기존 주택 수'], [/^종류$/, '자산 종류'], [/^실제로 주고받는 값$/, '실제 거래가액'], [/^거래 값$/, '거래가액 수준'],
    [/^무엇을 법인으로 바꾸나요$/, '전환 대상'], [/^어떤 방법인가요$/, '법인전환 방법'], [/^부동산은 어디에 있나요$/, '부동산 소재지'], [/^지금 시세\(감정가액\)$/, '시가(감정가액)'],
    [/^그 집이 어디 있어요\?$|^집이 어디 있어요\?$/, '주택 소재지'], [/^어느 집을 넘기세요\?$/, '이전 대상 주택'], [/^임대 등록은 지금 어때요\?$/, '임대등록 현황'], [/^보유하는 동안 그 건물이 계속 있었어요\?$/, '보유기간 중 건물 존속 여부'], [/^얼마나 오르나요$/, '연간 상승률'], [/태어나서 처음 사는 집인가요/, '생애최초 취득 여부']];
  function qf(id, t) { var m; if (id && QF[id]) return QF[id];
    if (id && (m = /^(p|pp|o|js)(\d+)$/.exec(id))) return m[2] + '번 주택 ' + ({ p: '공시가격', pp: '직전 연도 공시가격', o: '명의', js: '본인 지분율' })[m[1]];
    if (id && (m = /^(acqD?)$/.exec(id))) return id === 'acqD' ? '취득일' : /언제|취득했/.test(t) ? '취득일' : '취득가액';
    if (id === 'price') return /공시가격/.test(t) ? '시가표준액' : /짓는/.test(t) ? '신축 공사비 등' : /사요/.test(t) ? '취득가액' : '시가'; if (id === 'debt') return '인수 채무액'; if (id === 'bProof') return '채무 상환능력 증명 여부';
    if (id && (m = /^(wa|wb|[bglnsvw])([A-Z][A-Za-z0-9]*)$/.exec(id)) && QS[m[2]]) return ({ wa: '본인 ', wb: '상대방 ' }[m[1]] || '') + QS[m[2]];
    if (id && (m = /^[ck](Rel|Rat|Pr|Pt|Pd|Ps|Us|S)(\d+)$/.exec(id))) return (id[0] === 'c' ? '주주 ' : '수증자 ') + m[2] + ' ' + { Rel: '관계', Rat: '지분율', Pr: '10년 이내 증여재산가액', Pt: '종전 산출세액', Pd: '종전 증여재산공제', Ps: '종전 할증세액', Us: '다른 증여자 기공제액', S: '배분액' }[m[1]];
    return qg(t); }
  function qg(t) { var i, o = t; for (i = 0; i < BQ.length; i++) if (BQ[i][0].test(t)) return BQ[i][1]; t = t.replace(/\?\s*\([^)]*\)\s*$/, '?');
    var R = [[/(?:은|는|이|가)? ?(?:모두 )?얼마(?:예요|였어요|나 늘어나요)\??$/, ''], [/(?:은|는)요\??$/, ''], [/(?:은|는|이|가) 언제예요\??$/, ''], [/ 언제 샀어요\??$/, ' 취득일'], [/(?:은|는) (?:모두 )?몇 (%|명|채|개|년|살)(?:\(개\))?(?:예요|이에요)\??$/, '($1)'], [/(?:은|는) 어느 집(?:이에요|인가요)\??$/, ''], [/(?:이|가|은|는) 어디(?:에 있어요|예요)\??$/, ' 소재'], [/(?:은|는) 누구(?:예요)?\??$/, ''], [/(?:이|가) (?:더 )?있(?:어요|었어요|나요)\??$/, ' 유무'], [/(?:이었어요|였어요|이에요|예요|인가요)\??$/, ' 여부'], [/(?:을|를)? ?(?:했어요|해요|하나요)\??$/, ' 여부'], [/(?:을|를) 받(?:아요|았어요)\??$/, ' 수령 여부']];
    for (i = 0; i < R.length; i++) if (R[i][0].test(t)) { t = t.replace(R[i][0], R[i][1]); break; } return fm(i < R.length ? t : o); }
  /* 화면 말 → 보고서 말(값은 안 바꿈) */
  var FM = [[/모르겠어요/g, '미확인'], [/모름\(비워 둠\)/g, '미입력'], [/해당 없어요/g, '해당 없음'], [/집, 1채/g, '집, 1채'], [/세금은 이렇게 (?:나와요|정해져요|쌓여요)/g, '세액 산출 구조'], [/세금은 이렇게 나뉘어요/g, '세목별 구성'], [/판 돈은 이렇게 나뉘어요/g, '양도대금 구성'], [/지금 드는 돈은 이렇게 쌓여요/g, '전환 시점 소요 자금 구성'], [/지금 낼 돈과 나중 세금/g, '전환 시점 부담과 이월 세액'], [/누가 얼마를 내나요/g, '납세의무자별 부담'], [/앞으로 4년/g, '향후 4년 보유세'],
    [/^세금$/g, '납부할 세액'], [/^세금 내고 남는 돈$/g, '세후 양도대금'], [/^모두 합쳐$/g, '세액 합계'], [/^한 해$/g, '연간 보유세'], [/^가족 손에$/g, '세후 상속재산'], [/^= 한 해 세금$/g, '연간 보유세 합계'], [/^내야 할 /g, '납부할 '], [/내실 세금/g, '납부할 세액'], [/산 값과 (?:든 )?비용/g, '취득가액 및 필요경비'], [/남긴 돈\(세금 뺀 뒤\)/g, '세후 양도차익'], [/남긴 재산/g, '상속재산가액'], [/빚·장례비/g, '채무 및 장례비용'], [/^정확히 /g, '세액 '], [/낼 세금이 없어요/g, '납부할 세액 없음'], [/낼 세금 없음/g, '납부할 세액 없음'],
    [/12억원 넘는 부분만 세금이 붙어요/g, '양도가액 12억원 초과분만 과세'], [/12억원까지 비과세예요/g, '양도가액 12억원 이하 비과세'], [/파는 달 말일부터 2개월 안에 신고, 납부해요/g, '양도일이 속하는 달의 말일부터 2개월 이내 예정신고, 납부'], [/판 반기 말일부터 2개월 안에 신고, 납부해요/g, '양도일이 속하는 반기의 말일부터 2개월 이내 예정신고, 납부'], [/다음 해 5월 말일부터 2개월 안에 신고, 납부해요/g, '양도일이 속하는 연도의 다음 해 5월 확정신고, 납부'], [/돌아가신 달 말일부터 6개월 안에 신고, 납부해요/g, '상속개시일이 속하는 달의 말일부터 6개월 이내 신고, 납부'], [/증여받은 달 말일부터 3개월 안에 신고, 납부해요/g, '증여일이 속하는 달의 말일부터 3개월 이내 신고, 납부'], [/취득한 날\(잔금일\)부터 60일 안에 신고, 납부해요/g, '취득일(잔금지급일)부터 60일 이내 신고, 납부'], [/7월과 9월에 나눠 내요/g, '7월, 9월 분할 납부'], [/재산세와 함께 내요/g, '재산세와 동시 납부'], [/12월에 내요/g, '12월 납부'],
    [/세무사에게 맡겨요/g, '세무대리인 신고'], [/샀어요/g, '매매 취득'], [/증여받았어요/g, '증여 취득'], [/상속받았어요/g, '상속 취득'], [/새로 지었어요/g, '신축'], [/전자신고 공제 안 넣음/g, '전자신고세액공제 미반영'], [/혼자 명의, 산 집\(상속·증여 아님\)/g, '단독명의, 매매 취득 주택(상속, 증여 제외)'], [/혼자 명의/g, '단독명의'], [/빼 줌/g, '공제'],
    [/ \(값 = %\)/g, ''], [/\s*\((?:[a-z][A-Za-z0-9]*(?:,\s*)?)+\)/g, ''], [/(\d)억(?![원\d가-힣\s])/g, '$1억원'], [/(\d)억$/g, '$1억원'], [/(\d)억 (?=[·,)→/])/g, '$1억원 '], [/^(\d{4})-(\d\d)-(\d\d)$/g, '$1.$2.$3']];
  FM = [[/세금 안 매기고 빼 주는 금액/g, '공제액'], [/세금 매기는 금액|세금을 매기는 금액/g, '과세표준'], [/실제 내는 세금/g, '납부할 세액'], [/재산이 어디로 가나요/g, '상속재산 귀속'], [/재산 ([\d.,]+억)(원?) 중 ([\d.]+%)가 세금이에요/g, '재산가액 $1원, 실효세율 $3'], [/^지금 드는 돈$|^= 지금 드는 돈$/g, '전환 시점 소요 자금'], [/전환 시점 소요 자금은 이렇게 쌓여요|지금 드는 돈은 이렇게 쌓여요/g, '전환 시점 소요 자금 구성'], [/지금 드는 돈/g, '전환 시점 소요 자금'], [/지금 낼 비용/g, '전환 시점 소요 비용'], [/시세 차이 ([\d.,억만원 ]+)[은는] 돈으로 정산한다고 봤어요/g, '시가 차이 $1 금전 정산 가정'], [/시세 차이만큼 돈으로 정산/g, '시가 차액 금전 정산'], [/올해 낼 돈/g, '당해 연도 납부분'], [/판정 이미 알아요 → /g, '기판정 : '], [/시가로 사요/g, '시가 매수'], [/싸게 사요/g, '저가 매수'], [/비싸게 사요/g, '고가 매수'], [/협의해서 팔아요/g, '협의 양도'], [/아직 몰라요|잘 몰라요|몰라요/g, '미확인'], [/수용돼요/g, '수용'], [/6월 1일 가진 사람이 냄/g, '과세기준일(6월 1일) 현재 소유자 납부'], [/나눠 냄/g, '분할 납부'], [/지금 냄/g, '전환 시점 납부'], [/나중에 낼 세금이 커짐/g, '향후 세액 증가'], [/반씩/g, '1/2씩'], [/([나내]|상대)가 냄/g, '$1 부담'], [/나중으로 미룬 양도세/g, '이월과세 양도소득세'], [/미룬 양도세/g, '이월과세 양도소득세'], [/법인이 팔 때 낼 양도세/g, '법인 양도 시 납부할 이월과세액'], [/조건을 지키면 양도세는 법인이 부동산을 팔 때 내요\. 5년 안에 사업을 그만두거나 주식을 절반 넘게 팔면 바로 내야 해요/g, '요건 충족 시 법인 양도 시점까지 이월과세, 5년 이내 사업 폐지 또는 주식 50% 이상 처분 시 즉시 납부'], [/사서 바로 팔 때 드는 값/g, '매입 즉시 매도 시 할인 비용'], [/어림값이에요/g, '추정치'], [/법인 등기 세금/g, '법인 등기 관련 세액'],
    [/빚 없이 그냥 증여하면/g, '채무 없이 일반 증여 시 비교'], [/^빚과 함께$/g, '부담부증여'], [/^그냥 증여$/g, '일반 증여'], [/^그냥 증여하면$/g, '일반 증여 시 세액'], [/빚과 함께 주는 쪽이 그냥 증여보다 ([\d.,억만원 ]+) 적어요/g, '부담부증여가 일반 증여 대비 $1 적음'], [/빚과 함께 주는 쪽이 그냥 증여보다 ([\d.,억만원 ]+) 많아요/g, '부담부증여가 일반 증여 대비 $1 많음'], [/그냥 증여할 때보다/g, '일반 증여 대비'], [/빚만큼은 판 것으로 보아 주는 분이 양도세를 내요/g, '채무 상당액은 양도로 보아 증여자에게 양도소득세 과세'], [/시세대로 할 때보다/g, '시가 거래 대비'], [/^시세대로 하면$/g, '시가 거래 시 세액'], [/시세대로 사고팔면/g, '시가 거래 시 비교'], [/^싸게 팔 때$/g, '저가 거래'], [/^비싸게 팔 때$/g, '고가 거래'], [/^시세대로 팔 때$|^시세대로$/g, '시가 거래'], [/주고받는 돈은 ([\d.,억만원 ]+) 줄어요/g, '거래대금 $1 감소'], [/^= 모두 더하면$/g, '세액 합계'], [/^세금 뺀 값$/g, '세후 수증가액'], [/받은 값과 세금/g, '수증가액 및 세액'], [/^내가 낼 세금$/g, '본인 부담 세액'], [/자세히 — 이 거래 세금 전부.*$/g, '세목별 산출 내역'], [/^세금 합계$/g, '세액 합계'],
    [/개인에게 증여해요\(증여세\)/g, '개인 간 증여'], [/법인에 증여해요/g, '법인 증여'], [/주소로 고를게요/g, '주소 선택'], [/아니요 — 돌아가셨어요/g, '사망'], [/서류로 확인돼요/g, '증빙 확인'], [/알아요\(계약서 등\)/g, '확인(계약서 등)'], [/스스로 말소했어요/g, '자진말소'], [/직접 농사지었어요/g, '자경']].concat(FM).concat([
    [/돌아가신 분/g, '피상속인'], [/돌아가신 날/g, '상속개시일'], [/돌아가신 뒤/g, '상속개시'], [/(받는|받은|주는|준|사는|산|파는|판|나눠 줄) (?:분|사람)(이|은|을|과)?(?![가-힣]{2})/g, function (m, a, j) { return (/받/.test(a) ? '수증자' : /주|준/.test(a) ? '증여자' : /사|산/.test(a) ? '양수자' : '양도자') + (j ? { '이': '가', '은': '는', '을': '를', '과': '와' }[j] : ''); }], [/(^|[^가-힣])산 날/g, '$1취득일'], [/(^|[^가-힣])(?:판|파는) 날/g, '$1양도일'], [/(^|[^가-힣])판 때/g, '$1양도 당시'], [/(^|[^가-힣])(?:산|살) 때/g, '$1취득 시'], [/(^|[^가-힣])팔 때/g, '$1양도 시'], [/(^|[^가-힣])산 값/g, '$1취득가액'], [/(^|[^가-힣])판 값/g, '$1양도가액'], [/(^|[^가-힣])산 돈/g, '$1취득자금'], [/넣지 않음|안 넣음|반영 안 함/g, '미반영'], [/모름/g, '미확인'], [/(\d+)(년|개월|일|달) 안(?:에| )/g, '$1$2 이내 '], [/시가 전부/g, '시가 전액'],
    [/빚 부분/g, '채무 부분'], [/빚(은|이|을|과)(?=[ ,.])/g, function (m, j) { return '채무' + { '은': '는', '이': '가', '을': '를', '과': '와' }[j]; }], [/(^|[^가-힣])빚/g, '$1채무'], [/(^|[^가-힣])땅만/g, '$1토지만'], [/(^|[^가-힣])땅/g, '$1토지'], [/(^|[^가-힣])집(?=[을이은에과도\s·,.)(]|$)/g, '$1주택'], [/주택을 양도 시/g, '주택 양도 시'], [/세금 없음/g, '세액 없음'], [/세금 합계/g, '세액 합계'], [/공제 뺀 뒤/g, '공제 차감 후'], [/가족에게 남는 돈/g, '가족 순자산'], [/가족 손에 남는 돈/g, '가족 순자산'], [/첫 사건/g, '1차 이전'], [/두 번째 사건/g, '2차 이전'], [/해마다/g, '매년'], [/(\d+)년 뒤/g, '$1년 후'], [/필요 상승률/g, '필요 상승률'], [/돈(으로|을|은|이)?(?= )/g, function (m, j) { return '자금' + (j || ''); }], [/ 뺌/g, ' 차감'], [/에서 뺌/g, '에서 차감'], [/ 뺀 /g, ' 차감한 '], [/몫/g, '분'], [/까닭/g, '사유'], [/큰 쪽/g, '큰 금액'], [/얼마 안 /g, ''],
    [/이 계산기가 묻지 않아요 → .*$/g, '본 계산에서 제외'], [/ → 특수 사례 「[^」]*」.*$/g, ''], [/ — 특수 사례 「[^」]*」.*$/g, ''], [/이 계산기에 없는 분기 ?:?/g, '본 계산 제외 항목 :'], [/\(「오늘로 할게요」\)/g, ''], [/책 \d+ /g, ''], [/\s*\(?「\d{4} [^」]*」\s*p\.[\d~]+\)?/g, ''], [/[a-z]+\.[a-z][A-Za-z0-9]+ 입력값/g, '입력값'],
    [/했어요/g, '함'], [/돼요/g, '됨'], [/해요(?![가-힣])/g, '함'], [/있어요/g, '있음'], [/없어요/g, '없음'], [/계셔요|계세요/g, '생존'], [/적어요/g, '적음'], [/많아요/g, '많음'], [/같아요/g, '같음'], [/살아요/g, '거주'], [/내요(?![가-힣])/g, '납부'], [/빼 줘요/g, '추가 공제'], [/이에요|예요/g, '']]);
  function fm(t) { FM.forEach(function (b) { t = t.replace(b[0], b[1]); }); return t; }
  /* ── 틀(H2 = 리서치 리포트형, 갈색 = 크레탑 양식) ── */
  var LUXNM = '', LUXCH = null, dt2 = function (d) { return d; };
  function rp(t) { return tx(t); }
  function pageH2(K, p, no, total, M) {
    K.rect(0, 0, W, H, 'FFFFFF');
    K.t(LUXNM + (p.ch ? '     ' + p.ch : ''), HX, 0.13, 12, false, '55607A'); K.t(no + ' / ' + total, HX + HW, 0.13, 12, false, '55607A', 'right');
    K.line(HX, 0.38, HX + HW, 0.38, 'C9D6EA', 0.6);
    var t = rp(p.title), fs = K.fit(t, HW - 0.25, 13, true); K.rect(HX, 0.50, 0.11, 0.11, '2F7FD0'); K.t(t, HX + 0.20, 0.45, fs, true, '1F3A68');
    var c = p.concl; c.L.forEach(function (L, i) { K.runs(L, HX, HY + i * c.lh, c.fs); });
    K.line(HX, HY + c.h + 0.10, HX + HW, HY + c.h + 0.10, '1F3A68', 1.1);
    if (p.kf && p.kf.length) kfStrip(K, p.kf, c.top);
    K.t('출처 : 입력값 기준 계산, 작성일 ' + M.today.dot, HX, BOT + 0.07, 12, false, '55607A');
    K.line(HX, 7.01, HX + HW, 7.01, 'C9D6EA', 0.6);
    K.runs([{ t: '본 자료 = ', col: RDC.foot }, { t: '일반적 정보 제공 목적', b: true, col: RDC.ink }, { t: ', 실제 적용 시 개별 사안별 법률적 검토 및 ', col: RDC.foot }, { t: '전문가 자문 필수', b: true, col: RDC.ink }], HX, 7.08, 12);
  }
  function coverH2(K, M) {
    var I = root.__H2IMG, sw = 3.4, x = sw + 0.5, cw = W - x - 0.5; K.rect(0, 0, W, H, 'FFFFFF');
    if (I) K.img(I.cover, sw, 0, W - sw, 3.55, 'H2_COVER'); K.rect(0, 0, sw, H, '1F3A68');
    K.t('핵심 숫자', 0.5, 0.75, 13, true, 'C9D6EA'); K.line(0.5, 1.12, sw - 0.45, 1.12, '8E9DB6', 0.75);
    var ks = M.keys.slice(0, 3);
    ks.forEach(function (k, i) { var y = 1.45 + i * 1.55, L = K.wrap(rp(k[0]), 13, false, sw - 0.95).slice(0, 2), h = L.length * 13 * 1.22 / 72; K.tl(L, 0.5, y, 13, false, 'C9D6EA', 'left', 13 * 1.22 / 72);
      var V = valL(K, k[1], sw - 0.95, 28); K.tl(V.L.slice(0, ks.length > 1 ? 3 : 5), 0.5, y + h + 0.08, V.fs, true, 'FFFFFF', 'left', V.fs * 1.3 / 72); if (i < ks.length - 1) K.line(0.5, y + 1.25, sw - 0.45, y + 1.25, '3E68A6', 0.75); });
    K.t('고객님을 위한', x, 3.95, 16, false, '55607A'); K.t(M.name, x, 4.35, K.fit(M.name, cw, 34, true), true, '1F3A68'); K.rect(x, 5.12, 0.8, 0.05, '2F7FD0');
    K.tl(K.wrap(M.sub, 13, false, cw).slice(0, 2), x, 5.32, 13, false, '2A344A', 'left', 13 * 1.35 / 72);
    K.line(x, 6.25, W - 0.5, 6.25, 'C9D6EA', 0.75); K.t(M.today.dot + ' 작성', x, 6.42, 13, false, '55607A');
  }
  function closingH2(K) { var I = root.__H2IMG; K.rect(0, 0, W, H, 'FFFFFF'); if (I) K.img(I.div, 0, 0, W, 2.9, 'H2_DIV'); K.rect(0, 2.9, W, 0.05, '1F3A68');
    K.t('감사합니다', W / 2, 4.05, 30, true, '1F3A68', 'center'); K.rect(W / 2 - 0.4, 4.68, 0.8, 0.05, '2F7FD0'); }
  function coverCr(K, M) {
    var F = root.__RPFOV; K.rect(0, 0, W, H, RDC.w); if (F) F.FOV.pdf(K.doc, F.FOV.cover(W, H, false), K.IN);
    var fs = K.fit(M.name, W - 4.1, 42, true), cx = Math.max(W / 2, 3.75 + K.w(M.name, fs, true) / 2);
    K.t('고객님을 위한', cx, 2.73, 14, false, '404040', 'center'); K.t(M.name, cx, 3.17, fs, true, '404040', 'center');
    K.tl(K.wrap(M.sub, 13, false, Math.min(6, 2 * (cx - 3.2))).slice(0, 2), cx, 4.22, 13, false, '404040', 'center', 13 * 1.35 / 72);
    K.t(M.today.dot + ' 작성', cx, 5.24, 13, false, '404040', 'center');
  }
  function closingCr(K) { var F = root.__RPFOV; K.rect(0, 0, W, H, RDC.ink); if (F) K.img(F.close, 0, 0, W, 6.709, 'RP_CLOSE'); K.rect(0, 6.709, W, 0.791, RDC.ink);
    K.shade(0, H / 2 - 0.62, W, 1.24, '000000', 0.65); K.t('감사합니다', W / 2, H / 2 - 0.26, 22, true, RDC.w, 'center'); }
  /* 설명 목록 : 줄 단위로 다음 쪽에 이어짐 */
  function note(K, w, lines, opt) { opt = opt || {}; var fs = 12, lh = fs * 1.36 / 72, one = lines.length === 1 && !opt.more, G = lines.map(function (t) { return K.wrapM(rp(t), fs, false, w - 0.44); }), n = G.reduce(function (a, g) { return a + g.length; }, 0), pad = 0.10, h = n * lh + (lines.length - 1) * 0.05 + 2 * pad;
    var o = { h: h, nt: 1, draw: function (x, y) { K.rect(x, y, w, h, RDC.panel); K.rect(x, y, 0.05, h, RDC.mid); var yy = y + pad;
      G.forEach(function (g) { if (!one) K.t('•', x + 0.15, yy, fs, true, RDC.gold); K.tl(g, x + (one ? 0.18 : 0.30), yy, fs, false, RDC.body, 'left', lh); yy += g.length * lh + 0.05; }); } };
    if (lines.length > 1) { o.nRows = lines.length; o.rowsCut = function (k) { if (k < 1 || k >= lines.length) return null; return [note(K, w, lines.slice(0, k), { more: 1 }), note(K, w, lines.slice(k), { more: 1 })]; }; }
    return o; }
  /* 금액 구성 막대 : rows = [[이름, 값(원), 표시 글, 덧말]] */
  function bars(K, w, rows, tg) { tg = tg == null ? 0.11 : tg; var fs = 12, nw = 2.35, vw = 1.75, bw = w - nw - vw - 0.2, mx = Math.max.apply(null, rows.map(function (r) { return Math.abs(r[1]); }).concat([1])), R = rows.map(function (r) { var L = K.wrap(rp(r[0]), 12.5, true, nw - 0.1).slice(0, 3), S = r[3] ? K.wrap(rp(r[3]), 12, false, bw + vw).slice(0, 3) : []; return { r: r, L: L, S: S, h: Math.max(L.length * 12.5 * 1.22 / 72, 0.24 + S.length * 12 * 1.22 / 72) + tg }; });
    var tot = R.reduce(function (a, q) { return a + q.h; }, 0);
    return { h: tot, fit: function (av) { var c = (tot - av) / R.length; return c > 0 && c <= tg - 0.045 ? bars(K, w, rows, tg - c - 0.0005) : this; }, draw: function (x, y) { var yy = y; R.forEach(function (q, i) { var ln = Math.abs(q.r[1]) / mx * bw, em = q.r[4]; K.tl(q.L, x, yy + 0.03, 12.5, true, RDC.ink, 'left', 12.5 * 1.22 / 72); if (ln > 0.004) K.rect(x + nw, yy + 0.05, Math.max(0.03, ln), 0.16, em ? RDC.hot : (i ? RDC.bar2 : RDC.ink)); K.t(q.r[2], x + w, yy + 0.03, 12.5, true, em ? RDC.hot : RDC.ink, 'right'); if (q.S.length) K.tl(q.S, x + nw, yy + 0.26, 12, false, RDC.sub, 'left', 12 * 1.22 / 72); yy += q.h; K.line(x, yy - 0.03, x + w, yy - 0.03, RDC.line, 0.5); }); } }; }

  /* ── 화면 결과 읽기(새 계산 없음 · 화면 글과 값 그대로) ── */
  var SKIP = '.pk-lks,button,script,style,svg,[hidden],.noprint,.pk-hide,.dmi-w .dmi-cal,.dmi-err,.bg-ft,.mo-bars,.bg-stack';
  function vis(n) { return !(n.hidden || (n.style && n.style.display === 'none') || (n.matches && n.matches('.pk-hide,.noprint,.jn-alt,#jnOth,#jnAlt,.pk-xlm,.pk-wbt,.pk-spx,.pk-wt,.yaBox,.card>.big'))); }
  function orig(n, c) { var O = root.__WORG; if (!O) return; var a = document.createTreeWalker(n, 4), b = document.createTreeWalker(c, 4), x, y; while ((x = a.nextNode()) && (y = b.nextNode())) { var o = O.get(x); if (o && o[1] === x.nodeValue) y.nodeValue = o[0]; } }
  function rtext(n, drop) { return ctext(n, drop, 1); }
  function ctext(n, drop, raw) { if (!n) return ''; var c = n.cloneNode(true); orig(n, c); var S = n.querySelectorAll('select,input,textarea'), D = c.querySelectorAll('select,input,textarea');
    [].forEach.call(D, function (d, i) { var s = S[i], v = s.tagName === 'SELECT' ? (s.options[s.selectedIndex] || {}).text || '' : /^(checkbox|radio)$/.test(s.type) ? (s.checked ? '예' : '아니요') : s.value; d.parentNode.replaceChild(c.ownerDocument.createTextNode(' ' + v + ' '), d); });
    [].forEach.call(c.querySelectorAll(SKIP + (drop ? ',' + drop : '')), function (x) { if (x.parentNode) x.parentNode.removeChild(x); });
    [].forEach.call(c.querySelectorAll('.pk-cmr>span+b'), function (x) { x.insertAdjacentText('beforebegin', ' : '); });
    [].forEach.call(c.querySelectorAll('br,small,p,div,li,td,th,dt,dd'), function (x) { x.insertAdjacentText('beforebegin', ' '); x.insertAdjacentText('afterend', ' '); });
    return raw ? c.textContent.replace(/\s+/g, ' ').trim() : cl(c.textContent); }
  function cl(t) { t = String(t || '').replace(/ /g, ' ').replace(/\[확인 필요\]\s*/g, '').replace(/\s*\[확인 필요[^\]]*\]/g, '').replace(/\s*\[⚠[^\]]*\]/g, '').replace(/[⚠★☆]/g, '')
      .replace(/\s*[(（][^()（）]*(?:원문[은 ]*[^()]{0,8}미대조|reform26|hiAt\(\)|책 \d+)[^()（）]*[)）]/g, '').replace(/\s*[·,]?\s*옛[^·.]{0,40}원문은? 미대조\s*/g, '').replace(/\s*[·,]?\s*조정대상지역이면 bunAdj/g, '')
      .replace(/\s+([,.)])/g, '$1').replace(/\(\s+/g, '(').replace(/\s+/g, ' ').trim(); return fm(t); }
  function cell(td) { return { t: ctext(td, 'small,.jn-m,.bg-ez'), s: [].map.call(td.querySelectorAll('small,.jn-m'), function (x) { return ctext(x); }).filter(Boolean).join(' · ') }; }
  function tableOf(T) { var g = [], hd = null, kd = [];
    [].forEach.call(T.querySelectorAll('tr'), function (tr) { if (!vis(tr) || tr.closest('table') !== T) return; var r = [], cs = [].filter.call(tr.children, function (c) { return /^T[DH]$/.test(c.tagName); }); if (!cs.length) return;
      cs.forEach(function (c) { r.push(cell(c)); for (var i = 1; i < (c.colSpan || 1); i++) r.push({ t: '', s: '' }); });
      var isH = (tr.parentNode.tagName === 'THEAD' || (cs.length > 1 && cs.every(function (c) { return c.tagName === 'TH'; }) && !g.length)); if (isH) { hd = r; if (hd[0].t === '납부할 세액') hd[0].t = '세목'; return; }
      kd.push(/\b(tot|big|y4tot|sum)\b/.test(tr.className) ? 'em' : /\bsub\b/.test(tr.className) ? 'sum' : ''); g.push(r); });
    g = g.map(function (r, i) { r.kind = kd[i]; return r; }).filter(function (r) { return r.some(function (c) { return c.t || c.s; }); });
    var n = g.reduce(function (a, r) { return Math.max(a, r.length); }, hd ? hd.length : 0); g.forEach(function (r) { while (r.length < n) r.push({ t: '', s: '' }); }); return g.length ? { k: 'tb', head: hd, rows: g, n: n } : null; }
  function vsCard(n) { return { t: '', rows: [].map.call(n.children, function (d) { return [ctext(d.querySelector('.lab')), ctext(d.querySelector('.amt')), ctext(d.querySelector('small'))]; }).filter(function (r) { return r[0] && r[1]; }) }; }
  function walk(E, out) { out = out || []; [].forEach.call(E.children, function (n) { if (!vis(n) || /^(SCRIPT|STYLE|BUTTON|SVG|INPUT|SELECT|CANVAS|IMG)$/i.test(n.tagName)) return;
      if (/^H[1-6]$/.test(n.tagName) || n.tagName === 'SUMMARY') { var h = ctext(n, 'small,.cfm'), s = cell(n).s; if (h) out.push({ k: 'h', t: h, s: s }); return; }
      if (n.tagName === 'TABLE') { var t = tableOf(n); if (t) out.push(t); return; } if (n.classList.contains('vs')) { var vc = vsCard(n); if (vc.rows.length) out.push({ k: 'vs', c: vc }); return; }
      if (n.tagName === 'UL' || n.tagName === 'OL') { var L = [].filter.call(n.children, vis).map(function (l) { return ctext(l); }).filter(Boolean); if (L.length) out.push({ k: 'ul', L: L }); return; }
      if (n.querySelector('table,ul,ol,h2,h3,h4')) { walk(n, out); return; }
      var x = ctext(n); if (x) out.push({ k: 'p', t: x, c: n.className || '' }); }); return out; }
  /* 묶음 나누기 : 제목마다 한 묶음 */
  function secs(L) { var S = [], c = null; L.forEach(function (b) { if (b.k === 'h') { c = { t: b.t, s: b.s, L: [] }; S.push(c); return; } if (!c) { c = { t: '', L: [] }; S.push(c); } c.L.push(b); }); return S.filter(function (s) { return s.L.length; }); }
  function uniq(L) { var o = {}; return L.filter(function (t) { var k = String(t).replace(/\s/g, ''); if (!k || o[k]) return false; o[k] = 1; return true; }); }

  function shown(n) { if (!n) return false; for (var e = n; e && e.nodeType === 1; e = e.parentNode) { if (e.hidden) return false; var s = root.getComputedStyle ? root.getComputedStyle(e) : e.style; if (s && s.display === 'none') return false; } return true; }
  function $(i) { return document.getElementById(i); }
  function scrape() { var bg = $('bgRoot'), wz = $('pkWz');
    if (bg && shown(bg) && $('bgHero') && $('bgHero').querySelector('.bg-h1')) return scrBeg(bg);
    if ($('oreOut') && $('oreOut').children.length) return scrOre($('oreOut')); if ($('oreOut') || $('isvQ')) return null;
    if ($('flow') && $('cmp') && $('inp')) return scrFlow();
    wz = $('wzQs') && $('wzQs').querySelector('.pk-wr') ? $('wzQs') : wz; if (wz && okR(wz)) return scrPro(wz); return null; }
  function okR(z) { return [].filter.call(z.querySelectorAll('.pk-wr:not(.pk-wst):not(.cv-stop)'), function (x) { var t = x.querySelector('.pk-wr1') || (x.querySelector('.pk-wr0') && x.querySelector('.pk-wr2')); return t && !/^\s*(입력 확인|계산 못 함)/.test(t.textContent); })[0]; }
  function blank() { return { keys: [], cards: [], calc: [], tabs: [], ins: [], asm: [], sched: [], checks: [], terms: [], facts: [], todo: [], miss: [] }; }
  /* 자산 흐름 : 단계 카드, 두 순서 비교 */
  function scrFlow() { var M = blank(), st = [], cur = ''; [].forEach.call(document.querySelectorAll('#flow .stage'), function (b) { var g = function (c) { return ctext(b.querySelector(c)); }; st.push([g('.nm').replace(/^\d+\.\s*/, ''), g('.am'), g('.tx') + ', ' + g('.wh')]); }); if (!st.length || !/\d/.test(st[0][1])) return null;
    M.cards.push({ t: '단계별 세액', rows: st, note: ctext($('ordLab')) });
    [].forEach.call(document.querySelectorAll('#cmp .cmpc'), function (c) { var h = ctext(c.querySelector('.h')).split(' · '), v = ctext(c.querySelector('.big')); M.keys.push([h[0].replace(/^[①②]\s*/, '') + ' 세액', v]); if (h[1]) M.fact = h[0].replace(/^[①②]\s*/, '') + ' 유리(' + h[1] + ')'; });
    [].forEach.call(document.querySelectorAll('#verdict li'), function (l) { M.facts.push(ctext(l)); }); var T = document.querySelector('#cmpTbl table'); T = T && tableOf(T); if (T) M.tabs.push({ t: '두 순서 세목별 비교', T: T });
    [].forEach.call(document.querySelectorAll('#inp>*'), function (f) { if (!vis(f)) return; if (f.classList.contains('grp-h')) { cur = f.textContent.replace(/\(.*$/, ''); return; } var i = f.querySelector('input,select'), l = f.querySelector('label'); if (!i || !l) return; var lb = l.textContent.replace(/\s+/g, ' ').trim().replace(/\((억원|년|연 %|%)\)$/, ''), un = (/\((억원|년|연 %)\)$/.exec(l.textContent.trim()) || /(%)\)$/.exec(l.textContent.trim()) || [])[1] || '', v = i.type === 'checkbox' ? (i.checked ? '해당' : '해당 없음') : i.tagName === 'SELECT' ? (i.options[i.selectedIndex] || {}).text : (i.value || '미입력') + (i.value ? un.replace('연 ', '') : ''); M.ins.push([qf('', lb), cl(v)]); });
    [].forEach.call(document.querySelectorAll('#cmpTbl .note li'), function (l) { M.asm.push(ctext(l)); }); [].forEach.call(document.querySelectorAll('details.why li'), function (l) { var t = ctext(l); if (!/이 화면에|이 사이트/.test(t)) M.asm.push(t); });
    var D = $('detail'); if (D) secs(walk(D)).forEach(function (x) { x.L.forEach(function (b) { if (b.k === 'tb') { if (b.n === 2) M.calc = M.calc.concat(calcSec(b, x.t)); else M.tabs.push({ t: x.t, T: b }); } }); }); M.asmN = 14; M.mode = 'flow'; return M; }
  /* 부동산 시세 전망 */
  function scrOre(O) { var M = blank(), H = ctext(O.querySelector('h1')).split(' : '); M.head = H[0]; M.keys.push([H[0], H[1] || '']); var fam = [].map.call(O.querySelectorAll('.fam>div'), function (d) { return [cl((d.firstChild && d.firstChild.nodeValue) || ''), ctext(d.querySelector('b'))]; }).filter(function (q) { return q[0] && /\d/.test(q[1]); });
    [].slice.call(O.querySelectorAll('.ore-g>div'), 0, 2).forEach(function (d) { var t = cl((d.firstChild && d.firstChild.nodeValue) || ''), v = ctext(d.querySelector('b')); if (t && !(/의견 없음/.test(v) && fam.length > 1)) M.keys.push([t + ' 의견', v]); }); fam.forEach(function (q) { if (M.keys.length < 3) M.keys.push([q[0] + ', 가족 순재산', q[1]]); });
    var fam = O.querySelector('.fam'); if (fam) { M.cards.push({ t: ctext(fam.previousElementSibling && fam.previousElementSibling.previousElementSibling) || '가족 순자산 비교', rows: [].map.call(fam.children, function (d) { var b = ctext(d.querySelector('b')), t = rtext(d, 'b'), k = t.indexOf('연 '); return [cl(k > 0 ? t.slice(0, k) : t), b, cl(k > 0 ? t.slice(k) : ''), d.classList.contains('best')]; }), note: ctext(fam.previousElementSibling) }); }
    secs(walk(O)).forEach(function (x) { x.L.forEach(function (b) { if (b.k === 'tb') M.tabs.push({ t: x.t, T: b }); else if (b.k === 'ul') { if (/기본값/.test(x.t)) M.asm = M.asm.concat(b.L); else M.facts = M.facts.concat(b.L); } else if (!/^\d+년/.test(b.t) && !(fam && fam.contains && ctext(fam).indexOf(b.t) >= 0)) M.checks.push(b.t); }); });
    [].forEach.call(document.querySelectorAll('.ore-in tr'), function (t) { var c = t.children; M.ins.push([ctext(c[0]), ctext(c[1])]); }); M.asmN = 14; M.mode = 'ore'; return M; }
  function ONCH(b) { return b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true' || b.classList.contains('on'); }
  function scrBeg(R) { var M = { keys: [], main: '', cards: [], calc: [], ins: [], asm: [], sched: [], checks: [], terms: [], facts: [] }, H0 = $('bgHero');
    M.head = ctext(H0.querySelector('.bg-h0')); [].forEach.call(H0.querySelectorAll('.bg-h1>span'), function (s) { M.keys.push([ctext(s, 'b'), ctext(s.querySelector('b'))]); });
    M.fact = ctext(H0.querySelector('.bg-h2'));
    [].forEach.call(R.querySelectorAll('#bgForm .bg-q,#bgAsk .bg-q'), function (q) { if (!vis(q)) return; var t = rtext(q.querySelector('.bg-qh b'));
      [].forEach.call(q.querySelectorAll('.bg-chips'), function (g) { var on = [].filter.call(g.children, ONCH).map(function (b) { return b.textContent.trim(); }), l = g.parentNode.matches('.bg-row,.bg-aq') ? g.parentNode.querySelector('.bg-fl') : null; if (on.length) M.ins.push([qf('', l ? rtext(l, 'small') : t), cl(on.join(', '))]); });
      [].forEach.call(q.querySelectorAll('.bg-f'), function (f) { if (!vis(f)) return; var l = rtext(f.querySelector('.bg-fl'), 'small'), i = f.querySelector('input:not(.dmi-pick)'), u = f.querySelector('.bg-in>b'), w = f.querySelector('.bg-won'); if (!i) return; var v = String(i.value || '').trim(); if (!v) v = '미입력'; else { v += u ? u.textContent.trim() : ''; var wt = w && w.textContent.replace(/^[=\s]+/, '').trim(); if (/억|만/.test(v) && wt) v = wt; } M.ins.push([qf('', l || t), cl(v)]); }); });
    [].forEach.call(R.querySelectorAll('#bgOut .bg-card,#bgWhL .bg-card'), function (c) { if (!vis(c)) return; var h = ctext(c.querySelector('h3'));
      if (c.classList.contains('bg-asm')) { [].forEach.call(c.querySelectorAll('li'), function (l) { M.asm.push(ctext(l)); }); return; }
      if (c.id === 'bgSim') { [].forEach.call(c.querySelectorAll('.bg-slh'), function (s) { M.ins.push([qf('', rtext(s.querySelector('label'), 'small')), ctext(s.querySelector('b'))]); }); return; }
      var rows = []; [].forEach.call(c.querySelectorAll('.bg-fr'), function (f) { var k = f.querySelector('.bg-fk'), z = k && k.querySelector('.bg-ez'); rows.push([z && ctext(z) && !/합계$/.test(ctext(z)) ? ctext(z) : ctext(k, 'i'), ctext(f.querySelector('.bg-fh b')), ctext(f.querySelector('.bg-fs')), f.classList.contains('f-tax')]); });
      if (!rows.length) [].forEach.call(c.querySelectorAll('ul.bg-lg li'), function (l) { rows.push([ctext(l, 'b,i'), ctext(l.querySelector('b')), '']); });
      var n = ctext(c.querySelector('p.bg-note')); if (rows.length) M.cards.push({ t: h, rows: rows, note: n }); });
    var D = R.querySelector('#bgBot .bg-detb'), cur = null; if (D) { [].forEach.call(D.children, function (n) { if (n.tagName === 'TABLE') { var T = tableOf(n); if (T) M.calc = M.calc.concat(calcSec(T, '')); } else if (/^H/.test(n.tagName)) cur = ctext(n); else if (n.tagName === 'UL') { var L = [].map.call(n.querySelectorAll('li'), function (l) { return ctext(l); }).filter(Boolean); if (/용어/.test(cur || '')) M.terms = M.terms.concat(L); else M.checks = M.checks.concat(L); } else { var w = ctext(n); if (w && !/전문가 탭|엑셀 받기/.test(w)) M.checks.push(w); } }); }
    M.mode = 'beg'; return M; }
  /* 두 칸 표 → 단계, 금액, 근거 */
  function calcSec(T, cap0) { var S = [], c = { t: cap0 || '', rows: [] }; T.rows.forEach(function (r) { var l = r[0].t, v = r[1] ? r[1].t : ''; if (/^[—-]\s/.test(l) && !v) { if (c.rows.length) S.push(c); c = { t: l.replace(/^[—-]\s*/, ''), rows: [] }; return; }
      c.rows.push([l, v, [r[0].s, r[1] ? r[1].s : ''].filter(Boolean).join(' · '), r.kind]); }); if (c.rows.length) S.push(c); return S; }
  function brs(n, sel) { var c = n.cloneNode(true); [].forEach.call(c.querySelectorAll('br'), function (b) { b.parentNode.replaceChild(c.ownerDocument.createTextNode('\n'), b); }); var h = sel && c.querySelector(sel); if (h) h.remove(); return c.textContent.split('\n').map(function (t) { return cl(t).replace(/^[·→]\s*/, ''); }).filter(Boolean); }
  function scrPro(Z) { var M = { keys: [], cards: [], calc: [], tabs: [], ins: [], asm: [], sched: [], checks: [], terms: [], facts: [], todo: [], miss: [] };
    var W1 = [].filter.call(Z.querySelectorAll('.pk-wr'), function (x) { return !x.classList.contains('pk-wst') && vis(x) && (x.querySelector('.pk-wr1') || x.querySelector('.pk-wr2')); });
    W1.forEach(function (w, i) { var nm = ctext(w.querySelector('.pk-wr0')), v = ctext(w.querySelector('.pk-wr1')); if (!v) { if (!i) M.head = nm; ctext(w.querySelector('.pk-wr2')).split(/ \/ | · /).forEach(function (t) { var m = /^(.*?)\s*(?:약 )?([△−-]?[\d,.]+(?: ?[억만원%])+(?: ?[\d,.]+만?원?)?)$/.exec(t); if (m && m[1] && M.keys.length < 3) M.keys.push([m[1].replace(/[:=]\s*$/, '').trim(), m[2]]); else M.facts.push(t); }); if (!M.keys.length) M.keys.push([nm, M.facts[0] || '']); [].forEach.call(w.querySelectorAll('.pk-wl li'), function (l) { M.facts.push(ctext(l)); }); return; }
      var sub = [].map.call(w.querySelectorAll('.pk-wr2,.pk-wr3'), function (x) { return [ctext(x), x.classList.contains('pk-won')]; }).filter(function (x) { return x[0]; });
      if (!i) { M.head = nm; var ex = sub.filter(function (x) { return x[1]; })[0]; M.keys.push([nm.replace(/\s*[(·].*$/, ''), ex && /^약/.test(v) ? ex[0] : v]); } else M.keys.push([nm.replace(/\s*[(·].*$/, ''), v]);
      sub.forEach(function (x) { if (!x[1]) M.facts.push(x[0]); }); var cur = '';
      [].forEach.call(w.children, function (n) { if (!vis(n)) return; if (n.classList.contains('pk-wr0')) { cur = ctext(n); return; } if (n.tagName === 'TABLE') { var T = tableOf(n); if (T) (T.n === 2 ? (M.sum = M.sum || []).push({ t: cur, T: T }) : M.tabs.push({ t: cur, T: T })); } else if (n.tagName === 'UL') [].forEach.call(n.children, function (l) { var t = ctext(l); if (t) M.facts.push(t); }); else if (n.querySelector && n.querySelector('table')) secs(walk(n)).forEach(function (s) { s.L.forEach(function (b) { if (b.k === 'tb') M.tabs.push({ t: s.t || cur, T: b }); }); }); }); });
    [].forEach.call(Z.querySelectorAll('#jnTl .jn-tr'), function (r) { var d = r.children[1]; M.sched.push([ctext(r.querySelector('.jn-td')), ctext(d, '.jn-m'), ctext(d && d.querySelector('.jn-m'))]); });
    [].forEach.call(Z.querySelectorAll('#jnMiss li'), function (l) { M.miss.push(ctext(l)); });
    [].forEach.call(Z.querySelectorAll('.pk-wtodo>div'), function (l, i) { if (i) M.todo.push(ctext(l).replace(/^\d+\.\s*/, '')); });
    [].forEach.call(Z.querySelectorAll('.pk-wa li'), function (l) { var s = l.querySelector('span') || l, b = s.querySelector('b'), e = l.querySelector('[data-pkwed]'); M.ins.push([qf(e && e.getAttribute('data-pkwed'), rtext(s, 'b').replace(/\s*\(앞에서 답함\)\s*$/, '')), ctext(b)]); });
    [].forEach.call(Z.querySelectorAll('.pk-ww:not(.pk-wtodo)>div'), function (l) { M.checks.push(ctext(l)); });
    [].forEach.call(Z.querySelectorAll('.pk-wdf'), function (d) { var c = d.cloneNode(true); [].forEach.call(c.querySelectorAll('br'), function (b) { b.parentNode.replaceChild(c.ownerDocument.createTextNode('\n'), b); }); c.textContent.split('\n').forEach(function (t) { t = cl(t); if (t && t.length > 3) M.checks.push(t); }); });
    var L = []; [].forEach.call(Z.children, function (n) { if (!vis(n) || /^(pk-wr|pk-ww|pk-wa|pk-wdf|pk-wt|jn-blk)\b/.test(n.className || '') || n.tagName === 'BUTTON') return; if (n.matches('.sbz-ck,.sbz-btns,.sbz-out') || (n.querySelector && n.querySelector('#gjG'))) return; if (n.matches('.sbz-files') && n.querySelector('b')) { L.push({ k: 'h', t: ctext(n.querySelector('b')) }); if (!n.querySelector('table')) { L.push({ k: 'ul', L: brs(n, 'b') }); return; } } if (n.matches('details,.card,.pk-card,div,section')) walk(n, L); });
    [].forEach.call(Z.querySelectorAll('.sbz-ck'), function (n) { [].forEach.call(n.childNodes, function (c) { if (c.nodeType === 3) { var t = cl(c.nodeValue); if (t) M.checks.push(t); } }); });
    secs(L).forEach(function (s) { var t = s.t, all = [].concat.apply([], s.L.map(function (b) { return b.k === 'ul' ? b.L : b.k === 'p' ? [b.t] : []; }));
      if (/확인 필요|확인할/.test(t)) { M.checks = M.checks.concat(all); return; } if (/기본값|넣지 않은|가정/.test(t) && !s.L.some(function (b) { return b.k === 'tb'; })) { M.asm = M.asm.concat(all); return; } if (/^참고|끝수/.test(t)) { M.asm = M.asm.concat(all); return; }
      if (/^결과$/.test(t)) { M.facts = M.facts.concat(all); return; }
      s.L.forEach(function (b) { if (b.k === 'vs') { b.c.t = t; M.cards.push(b.c); return; } if (b.k === 'tb') { if (b.n === 2) M.calc = M.calc.concat(calcSec(b, t)); else M.tabs.push({ t: t, T: b }); } }); if (all.length) M.asm = M.asm.concat(all); });
    var SG = {}, sgn = function (rows) { return rows.map(function (x) { return (x[0].t || x[0]) + (x[1].t || x[1]); }).join('|').replace(/\s|납부할세액|부담부증여/g, ''); };
    M.tabs = M.tabs.filter(function (t) { if (!t.T.head && t.T.n === 3 && t.T.rows.every(function (q) { return /\d|^[—-]?$/.test(q[1].t); })) { M.calc.push({ t: t.t, rows: t.T.rows.map(function (q) { return [q[0].t, q[1].t, [q[0].s, q[1].s, q[2].t].filter(Boolean).join(' · '), q.kind]; }) }); return false; } return true; });
    (M.sum || []).forEach(function (x) { SG[sgn(x.T.rows)] = 1; }); M.calc = M.calc.filter(function (c) { var k = sgn(c.rows); if (SG[k]) return false; SG[k] = 1; return true; }); M.tabs = M.tabs.filter(function (t) { var k = sgn(t.T.rows); if (SG[k]) return false; SG[k] = 1; return true; });
    var sb = Z.querySelector('table.sbz-t'); if (sb && /1주 평가액/.test(sb.textContent)) { var ks = []; [].forEach.call(sb.rows, function (r) { var a = rtext(r.cells[0], 'small'), v = ctext(r.cells[1]); if (/^(1주 평가액|주식가액|공제 대상금액)/.test(a)) ks.push([a.replace(/\s*\(.*$/, '').replace('공제 대상금액', '가업상속공제 대상금액'), v]); }); if (ks.length === 3) { M.keys = ks; M.head = '비상장주식 평가'; } }
    M.mode = 'pro'; return M; }

  /* ── 쪽 구성 ── */
  function num(v) { var m = /(△|-)?\s*([\d,.]+)\s*(억|만)?\s*(?:([\d,.]+)\s*만)?/.exec(String(v)); if (!m) return null; var n = +m[2].replace(/,/g, ''); if (m[3] === '억') n = n * 1e8 + (m[4] ? +m[4].replace(/,/g, '') * 1e4 : 0); else if (m[3] === '만') n *= 1e4; return isFinite(n) ? n : null; }
  function calcTb(K, w, rows, py) { var sum = {}, red = {}, last = -1; rows.forEach(function (r, i) { if (r[3]) { sum[i] = 1; if (r[3] === 'em') last = i; } }); if (last >= 0) red[last] = 1; var S = rows.some(function (r) { return r[2]; });
    return table(K, w, { head: S ? ['단계', '금액', '근거'] : ['항목', '금액, 내용'], rows: rows.map(function (r) { return (S ? [r[0], r[1], r[2] || ''] : [r[0], r[1]]).map(function (t, j) { return j === 1 && last === rows.indexOf(r) ? { t: t, b: true, col: RDC.hot } : t; }); }), fs: 12, py: py || 0.045, sum: sum, cols: S ? [{ f: 2.7, al: 'left', b: true }, { f: 1.75, al: 'right', b: true }, { f: 3.45, al: 'left' }] : [{ f: 4.6, al: 'left', b: true }, { f: 3.3, al: 'right', b: true }] }); }
  function genTb(K, w, T) { var n = T.n, sum = {}, W0 = [], c, HD = T.head || null; for (c = 0; c < n; c++) { W0[c] = 0; T.rows.concat(HD ? [HD] : []).forEach(function (r) { var t = (r[c] || {}).t || ''; W0[c] = Math.max(W0[c], Math.min(3.2, K.w(t, 12, true) + 0.22), Math.min(2.0, K.w((r[c] || {}).s || '', 12, false) * 0.45 + 0.2)); }); W0[c] = Math.max(0.55, W0[c]); }
    T.rows.forEach(function (r, i) { if (r.kind) sum[i] = 1; });
    var tt = function (x) { return x ? x.t + (x.s ? (x.t ? '\n' : '') + x.s : '') : ''; };
    return table(K, w, { head: HD ? HD.map(function (x) { return x.t + (x.s ? '\n' + x.s : ''); }) : null, rows: T.rows.map(function (r) { return r.slice(0, n).map(tt); }), fs: 12, py: 0.04, px: n > 6 ? 0.05 : 0.08, sum: sum, cols: W0.map(function (f, j) { var nb = T.rows.every(function (r) { var t = (r[j] || {}).t || ''; return !t || numish(t); }); return { f: f, al: j && nb ? 'right' : 'left', b: j === 0 }; }) }); }
  /* 화면 안내용 줄(제목, 검산 기록)은 빼고, 많으면 앞에서 n줄 */
  function trim(L, n) { L = uniq(L).filter(function (t) { return !/^\[[^\]]*\](?: ?\([^)]*\))?$|계산 단계$|^이 거래에 든 세금$|가정 바꾸기$|^그 밖 \d+건|실측|검산|원문 미|엔진|서식 작성요령|^자세히|\?(?:\([^)]*\))?$|표 없음/.test(t) && t.length > 3; }); return L.length > n + 1 ? L.slice(0, n).concat(['외 ' + (L.length - n) + '건 = 계산기 화면 하단 확인 사항 참조']) : L; }
  function pages(K, M) { var P = [], add = function (ch, title, concl0, blocks, o) { blocks = blocks.filter(Boolean); if (blocks.length) P.push(Object.assign({ ch: ch, title: title, concl: concl0, blocks: blocks }, o || {})); };
    var no = 0, chn = function (t) { no++; return ('0' + no).slice(-2) + '  ' + t; }, K0 = M.keys, hl = K0[0] ? K0[0][0] + ' ' + K0[0][1] : M.head, ch;
    /* 01 핵심 요약 */
    ch = chn('핵심 요약'); var B = [], two = K0[1] ? K0[1][0] + ' ' + K0[1][1] : (M.facts[0] && M.facts[0].length < 40 ? M.facts[0] : '');
    (M.cards || []).forEach(function (c) { var rows = c.rows.map(function (r) { return [r[0], num(r[1]) || 0, r[1], r[2], r[3]]; }); B.push(cap(K, CW, c.t, c.note)); B.push(bars(K, CW, rows)); });
    if (!(M.cards && M.cards.length) && !(M.sum && M.sum.length) && M.calc.length) { var sc = M.calc.filter(function (c) { return /요약/.test(c.t); })[0] || M.calc[0], st = sc.rows.filter(function (r, i) { return /^[△−-]?\s*[\d,.]+(?:억|만)?원?$/.test(r[1]) && (!i || r[3] || /요약/.test(sc.t) || /가액|경비|공제|과세표준|산출세액/.test(r[0])) && num(r[1]) > 0; }).slice(0, 9); if (st.length > 2) { B.push(cap(K, CW, /요약/.test(sc.t) ? '세목별 세액' : '세액 산출 구조')); B.push(bars(K, CW, st.map(function (r, i) { return [r[0].replace(/^[−-]\s*/, ''), num(r[1]) || 0, r[1].replace(/^[△−-]\s*/, ''), '', i === st.length - 1]; }))); } }
    (M.sum || []).forEach(function (s, i) { if (s.t && i) B.push(cap(K, CW, s.t)); calcSec(s.T, '').forEach(function (c) { if (c.t) B.push(cap(K, CW, c.t)); B.push(calcTb(K, CW, c.rows)); }); });
    var F = uniq((M.fact ? [M.fact] : []).concat(M.facts || [])).filter(function (t) { return !/^[\d,.억만원 ]+ ?양도소득세 \+ 지방소득세$/.test(t); }); if (F.length) B.unshift(note(K, CW, F.slice(0, 6)));
    if (B.length <= 1 && !M.calc.length && M.tabs && M.tabs.length && M.tabs[0].T.n <= 4) { var t1 = M.tabs.shift(); B.push(cap(K, CW, t1.t || '상세 내역')); B.push(genTb(K, CW, t1.T)); }
    add(ch, M.mode === 'ore' ? '전망 의견 및 가족 순자산' : '세액 및 주요 판정 결과', hl + (two ? ' / ' + two : ''), B, { kf: K0.map(function (k, i) { return [k[0], k[1], !i]; }) });
    /* 02 산출 과정 */
    if (M.calc.length) { ch = chn('산출 과정'); var kc = M.kcalc && M.kcalc[0], cct = kc ? kc[0] + ' ' + kc[1] + ' / ' + hl : hl, hasK = kc && H2ON;
      var bv = null; [[CW, 0.045, 0], [CW, 0.028, 0]].concat(H2ON ? [[HW, 0.045, 1], [HW, 0.028, 1]] : []).forEach(function (v) { if (hasK || !H2ON ? 0 : !v[2]) return; var B = []; M.calc.forEach(function (c) { if (c.t && (M.calc.length > 1 || !/계산 단계/.test(c.t))) B.push(cap(K, v[0], c.t)); B.push(calcTb(K, v[0], c.rows, v[1])); }); var n = lay(K, 'x', cct, B).length; if (!bv || n < bv.n) bv = { n: n, B: B, w: v[2] }; });
      add(ch, '세액 산출 단계', cct, bv.B, { kf: bv.w ? null : M.kcalc, wide: bv.w }); }
    if (M.tabs && M.tabs.length) { ch = chn('비교 및 상세'); var TB = []; M.tabs.forEach(function (t) { TB.push(cap(K, H2ON ? HW : CW, t.t || '상세 표')); TB.push(genTb(K, H2ON ? HW : CW, t.T)); }); if (M.tabs.length === 1) add(ch, M.tabs[0].t || '상세 표', hl, [TB[1]], { wide: 1 }); else add(ch, '비교 및 상세 내역', hl, TB, { wide: 1 }); }
    /* 입력 조건 */
    if (M.ins.length || M.asm.length) { ch = chn('입력 조건'); B = []; if (M.ins.length) { var I2 = M.ins, two2 = I2.length >= 8 && I2.every(function (x) { return x[1].length <= 26; }); if (two2) { var hf = Math.ceil(I2.length / 2), R2 = []; for (var q = 0; q < hf; q++) R2.push([I2[q][0], I2[q][1], I2[q + hf] ? I2[q + hf][0] : '', I2[q + hf] ? I2[q + hf][1] : '']); B.push(table(K, CW, { head: ['항목', '입력값', '항목', '입력값'], rows: R2, fs: 12, py: 0.042, cols: [{ f: 2.05, al: 'left' }, { f: 1.9, al: 'right', b: true }, { f: 2.05, al: 'left' }, { f: 1.9, al: 'right', b: true }] })); }
      else B.push(table(K, CW, { head: ['항목', '입력값'], rows: I2, fs: 12, py: 0.042, cols: [{ f: 4.4, al: 'left' }, { f: 3.5, al: 'right', b: true }] })); } var FK = {}; F.forEach(function (t) { FK[t.replace(/\s/g, '')] = 1; }); var A = trim(M.asm.filter(function (t) { return !FK[t.replace(/\s/g, '')]; }), M.asmN || 10); if (A.length) { B.push(cap(K, CW, '계산 전제')); B.push(note(K, CW, A.length > 3 && A.every(function (t) { return t.length < 26; }) ? [A.join(', ')] : A)); }
      add(ch, '입력값 및 계산 전제', [M.ins.length ? '입력값 ' + M.ins.length + '건' : '', A.length ? '계산 전제 ' + A.length + '건' : ''].filter(Boolean).join(', ') + ' 기준 / 조건 변경 시 세액 변동', B, { kf: K0.map(function (k, i) { return [k[0], k[1], !i]; }) }); }
    if (M.sched.length) { ch = chn('신고, 납부 일정'); var up = M.sched.filter(function (s) { var d = (s[0] || '').replace(/\D/g, ''); return d.length === 8 && d >= M.today.n && /기한|신고|납부/.test(s[1]); }), nx = up[0]; add(ch, '시점별 신고, 납부 및 사후관리 일정', nx ? '다음 기한 ' + nx[0] + ' / ' + nx[1] : '주요 일정 ' + M.sched.length + '건', [table(K, CW, { head: ['일자', '내용', '근거, 유의 사항'], rows: M.sched, fs: 12, py: 0.05, cols: [{ f: 1.25, al: 'left', b: true }, { f: 2.65, al: 'left' }, { f: 4, al: 'left' }] })], { kf: (up.length ? up : M.sched).slice(0, 3).map(function (s, i) { return [s[1].replace(/\s*[△\d][\d,.]*(?:억|만|원)[^가-힣]*(?:\d[\d,]*\s*원?)?.*$/, "") || s[1], s[0], !i]; }) }); }
    var C1 = uniq((M.todo || [])), C2 = uniq(M.miss || []), C3 = trim(M.checks, 14), C4 = uniq(M.terms || []); if (C1.length + C2.length + C3.length + C4.length) { ch = chn('확인 사항'); B = []; var w2 = H2ON ? HW : CW;
      [['후속 조치', C1], ['유의 사항', C2], ['확인 사항', C3], ['용어 설명', C4]].forEach(function (x) { if (x[1].length) { B.push(cap(K, w2, x[0])); B.push(note(K, w2, x[1])); } });
      add(ch, '신고 전 확인 사항', [C1.length ? '후속 조치 ' + C1.length + '건' : '', C2.length ? '유의 사항 ' + C2.length + '건' : '', C3.length ? '확인 사항 ' + C3.length + '건' : ''].filter(Boolean).join(', ') + ' / 신고 전 사실관계 및 증빙 확인 필요', B, { wide: 1 }); if (!C1.length && !C2.length && !C3.length) P[P.length - 1].concl = '계산에 쓰인 세법 용어 ' + C4.length + '개'; }
    return P; }
  function render(K, M) { var P = [], doc = K.doc; pages(K, M).forEach(function (p) { var bw = p.wide; if (bw && H2ON) { } P = P.concat(lay(K, p.title, p.concl, p.blocks).map(function (q) { q.kf = p.kf; q.wide = p.wide; q.ch = p.ch; return q; })); });
    var total = P.length + 2, log = { pages: total, over: [], kinds: [] }, H2 = THEME === 'web'; (H2 ? coverH2 : coverCr)(K, M);
    P.forEach(function (p, i) { doc.addPage([W * 72, H * 72], 'landscape'); if (H2) pageH2(K, p, i + 2, total, M); else { chrome(K, p.title); drawConcl(K, p.concl); } p.items.forEach(function (q) { q.b.draw(p.wide && H2ON ? HX : X0, q.y); }); if (!H2) foot(K, i + 2, total); if (p.over) log.over.push(i + 2); log.kinds.push(p.title); });
    doc.addPage([W * 72, H * 72], 'landscape'); (H2 ? closingH2 : closingCr)(K); return log; }

  /* ── 진입점 ── */
  function base() { return root.JBRP_BASE || 'lib/'; }
  var LD = {}; function load(f) { return LD[f] || (LD[f] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = base() + f; s.onload = function () { ok(); }; s.onerror = function () { delete LD[f]; no(new Error(f + ' 못 읽음')); }; document.head.appendChild(s); })); }
  function need(st) { var L = []; if (!(root.jspdf && root.jspdf.jsPDF)) L.push(load('jspdf.umd.min.js')); if (!root.__FSPDF || !root.__FSPDF.x) L.push(load('fspdf.js')); if (st === 'crt') { if (!root.__RPFOV) L.push(load('fovimg.js')); } else if (!root.__H2IMG) L.push(load('h2img.js')); return Promise.all(L); }
  function today() { var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }, y = d.getFullYear(), m = z(d.getMonth() + 1), a = z(d.getDate()); return { dot: y + '.' + m + '.' + a, n: '' + y + m + a }; }
  function nameOf() { var f = (location.pathname.split('/').pop() || '').replace(/\.html$/, ''), h = root.CALCRP_NAME; return (typeof h === 'function' ? h() : h) || NM[f + (location.search.match(/[?&]m=(\w+)/) ? ':' + RegExp.$1 : '')] || NM[f] || '세액 계산'; }
  var NM = { yangdo: '양도소득세 계산', chwideuk: '취득세 계산', jongbu: '보유세 계산', sangjeung: '상속세, 증여세 계산', beopin: '법인전환 세액 계산', geonbo: '건강보험료 계산', bigeoju: '비거주자 세액 계산', heureum: '자산 이전 세금 흐름', oreulkka: '부동산 시세 전망', stockbiz: '비상장주식 평가', 'tonghap:ngift': '부동산 증여 세액 계산', 'tonghap:burden': '부담부증여 세액 계산', 'tonghap:low': '가족 간 매매 세액 계산', 'tonghap:swap': '부동산 교환 세액 계산', 'tonghap:gift': '증여세 계산', 'tonghap:inh': '상속세 계산', tonghap: '통합 세액 계산' };
  function finish(M) { M.today = today(); var ex = /세액 ([\d,]+원)/.exec(M.fact || '') || /(?:^|· |, )([\d,]{5,}원)$/.exec(M.fact || ''); if (ex && M.keys[0]) M.keys[0][1] = ex[1];
    M.keys.forEach(function (k) { var p = String(k[1]).split(/\s+[—-]\s+/); if (p.length > 1 && /\d/.test(p[0])) { k[1] = p[0]; k[2] = p[1]; M.facts = [p.slice(1).join(', ')].concat(M.facts || []); } }); M.name = nameOf() + ' 보고서'; if (/상속세, 증여세/.test(M.name)) M.name = (/증여/.test(M.head) ? '증여세' : '상속세') + ' 계산 보고서'; M.keys = M.keys.filter(function (k) { return k[0] && k[1]; });
    var pick = [], rows = [].concat.apply([], M.calc.map(function (c) { return c.rows; }).concat((M.sum || []).map(function (s) { return [].concat.apply([], calcSec(s.T, '').map(function (c) { return c.rows; })); }))), sg = function (t) { return t.replace(/^[=+−\-×]\s*|^\([^)]*\)\s*/, '').replace(/\s*\([^)]*\)$/, ''); };
    [/^(?:=\s*)?과세표준$/, /양도차익$/, /산출세액/, /합계$/, /증여세/, /양도세|양도소득세/, /취득세/].forEach(function (re) { rows.some(function (r) { if (re.test(r[0]) && /^[△−-]?\s*[\d,.]+(?:억|만)?원?$/.test(r[1]) && !/^0원?$/.test(r[1]) && !pick.some(function (p) { return p[0] === sg(r[0]) || p[1].replace('원', '') === r[1].replace('원', ''); })) { pick.push([sg(r[0]), /원$/.test(r[1]) ? r[1] : r[1] + '원']); return true; } return false; }); });
    M.kcalc = pick.slice(0, 3).map(function (p, i) { return [p[0], p[1], i === 2]; }); pick.forEach(function (p) { if (M.keys.length < 3 && !M.keys.some(function (k) { return k[1].replace('원', '') === p[1].replace('원', '') || k[0] === p[0]; })) M.keys.push(p); });
    M.sub = M.sub || M.ins.filter(function (x) { return x[1] && x[1].length < 22 && x[0].length < 16 && !/미입력|미확인|아니요/.test(x[1]); }).slice(0, 4).map(function (x) { return x[0] + ' ' + x[1]; }).join(', '); return M; }
  function sig() { return [].map.call(document.querySelectorAll('.pk-wr1,.bg-h1,.big'), function (e) { return e.textContent; }).join('|'); }
  function make(style) { var st = style === 'crt' ? 'crt' : 'web'; var still = function (n) { var a = sig(); return new Promise(function (ok) { setTimeout(function () { ok(sig() === a || n > 14 ? 1 : still(n + 1)); }, 160); }); }; return Promise.all([need(st), still(0)]).then(function () { var M = scrape(); if (!M) throw new Error('결과가 나온 뒤에 받을 수 있어요'); finish(M); THEME = st; LUXNM = M.name; if (st === 'web') geo(1);
      try { var doc = fontDoc(root.jspdf.jsPDF), K = new K_(doc, 72, function (b, s, c) { doc.setFont('FS', b ? 'bold' : 'normal'); doc.setFontSize(Math.max(MINF, s)); doc.setTextColor('#' + (c || '000000')); }), log = render(K, M); doc.setProperties({ title: M.name }); return { blob: doc.output('blob'), name: M.name.replace(/[\\/:*?"<>|,]/g, '').replace(/\s+/g, '_') + '_' + M.today.n.slice(2) + (st === 'crt' ? '_갈색' : '') + '.pdf', info: log, model: M }; } finally { geo(0); THEME = 'crt'; } }); }
  root.CALCRP = { make: make, scrape: scrape };
})(window);
