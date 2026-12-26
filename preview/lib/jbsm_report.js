/* 상속세 절감 비교 — PDF·PPT 보고서(갈색 양식)
   보고서 틀(표지·간지·머리말·쪽번호·표·숫자 상자·막대·맺음) = 건물처분·부동산매입 탭 전략보고서(RBRP)와 같은 엔진
   이 파일 = 그 엔진 + 상속세 절감 비교 장 구성 · sangsokjeolgam.html, sangsokjeolgam_geurim.html 이 받기 버튼 누를 때 읽음 */
'==상속절감보고서==';
(function (root) {
  'use strict';
  if (root.JBRP) return;
  var RP_BRAND = '', RP_FOOT = '', RP_FO = '', RP_MAIL = '';

  function base() { return root.JBRP_BASE || 'lib/'; }
  var LOADED = {};
  function load(f) {
    if (LOADED[f]) return LOADED[f];
    LOADED[f] = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = base() + f; s.onload = function () { ok(); };
      s.onerror = function () { delete LOADED[f]; no(new Error(f + ' 못 읽음')); }; document.head.appendChild(s);
    });
    return LOADED[f];
  }
  function need(kind) {
    var L = [];
    if (!(root.jspdf && root.jspdf.jsPDF)) L.push(load('jspdf.umd.min.js'));
    if (!root.__FSPDF) L.push(load('fspdf.js'));
    if (!root.__RPFOV) L.push(load('fovimg.js'));
    if (kind === 'pptx' && !root.PptxGenJS) L.push(load('pptxgen.bundle.js'));
    return Promise.all(L);
  }
  var SYM = { '✗': '×', 'ℹ': '※', '└': '-', '▶': '→', '『': '「', '』': '」', '●': '•', '◎': '○', '□': '■', '％': '%', '✔': '✓', '❌': '×', '✅': '✓', '⬆': '↑', '⬇': '↓', ' ': ' ' };
  function tx(t) {
    t = String(t == null ? '' : t); if (root.__QTERM) t = root.__QTERM(t);   /* 2026-12-26 질문형 화면과 같은 용어 */
    t = t.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '').replace(/[️​]/g, '');
    t = t.replace(/[✗ℹ└▶『』●◎□％✔❌✅⬆⬇ ]/g, function (c) { return SYM[c] || c; });
    t = t.replace(/\s*—\s*정본 필요\(([^)]*)\)/g, ' — 가정(실제 가액 확인 대상 : $1)').replace(/정본 필요\s*=\s*/g, '가정, 확인 대상 = ').replace(/정본 필요/g, '가정(확인 대상)');
    t = t.replace(/\s*[·∙ㆍ]\s*/g, ', ').replace(/,\s*,/g, ',').replace(/[ \t]{2,}/g, ' ');
    return t.trim();
  }
  function ek(v) { if (v == null || !isFinite(v)) return '—'; var a = Math.abs(v), sg = v < 0 ? '△' : '';
    if (a >= 1e8) return sg + (Math.round(a / 1e6) / 100).toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '억원';
    if (a >= 1e4) return sg + Math.round(a / 1e4).toLocaleString('ko-KR') + '만원';
    return sg + Math.round(a).toLocaleString('ko-KR') + '원'; }
  function ekd(v) { if (v == null || !isFinite(v)) return '—'; return (v > 0 ? '+' : v < 0 ? '△' : '') + ek(Math.abs(v)); }   
  function pc(v, d) { if (v == null || !isFinite(v)) return '—'; var x = v <= 1.0000001 && v >= -1 ? v * 100 : v; return (Math.round(x * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)).toLocaleString('ko-KR') + '%'; }
  function won(v) { return Math.round(v).toLocaleString('ko-KR') + '원'; }
  function today() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return { ymd: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), dot: d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.', ym: d.getFullYear() + '. ' + (d.getMonth() + 1) + '.' }; }
  var W = 10.833, H = 7.5, TOP = 1.02, BOT = 6.95, X0 = 0.42, CW = 10.0, BAND = 0.88;
  var RDC = { ink: '49342E', ink2: '49342E' , gold: '8E753E', mid: 'B09250', hi: 'F0E8D8', line: 'D9C3A5', panel: 'F7F4EE', body: '404040', sub: '6B635A', bar2: '9C8577', w: 'FFFFFF', red: 'B0413E', lt: 'F0E8D8', foot: '8F8577', em: '9C7F3F', muted: '8F8577', redBg: 'F7EDEB' };
  var FB = '프리젠테이션 7 Bold', FR = '프리젠테이션 4 Regular';
  function K_(doc, IN, setF) { this.doc = doc; this.IN = IN; this.setF = setF; }
  K_.prototype.w = function (t, fs, b) { this.setF(!!b, fs, '000000'); return this.doc.getTextWidth(String(t == null ? '' : t)) / this.IN; };
  K_.prototype.wrap = function (t, fs, b, w) {
    var K = this, out = []; K.setF(!!b, fs, '000000');
    String(t == null ? '' : t).split('\n').forEach(function (p) {
      if (!p.trim()) return;
      K.doc.splitTextToSize(p, Math.max(0.3, w) * K.IN).forEach(function (l) {
        if (K.w(l, fs, b) <= w + 0.02) { out.push(l); return; }
        var cur = ''; for (var i = 0; i < l.length; i++) { if (K.w(cur + l[i], fs, b) > w && cur) { out.push(cur); cur = l[i]; } else cur += l[i]; } if (cur) out.push(cur);
      });
    });
    return out.length ? out : [''];
  };
  /* 줄바꿈 */ (function (P) { var o = P.wrap; P.wrap = function (t, fs, b, w) { return root.KBR ? root.KBR.wrap(this, o, t, fs, b, w) : o.call(this, t, fs, b, w); }; P.wrapM = function (t, fs, b, w) { this.kbrMore = 1; try { return this.wrap(t, fs, b, w); } finally { this.kbrMore = 0; } }; })(K_.prototype);
  K_.prototype.rect = function (x, y, w, h, fill, line, lw) { var d = this.doc, I = this.IN; if (fill) { d.setFillColor('#' + fill); d.rect(x * I, y * I, w * I, h * I, 'F'); } if (line) { d.setDrawColor('#' + line); d.setLineWidth(lw || 0.75); d.rect(x * I, y * I, w * I, h * I, 'S'); } };
  K_.prototype.dash = function (x, y, w, h, line) { var d = this.doc, I = this.IN; if (typeof d.setLineDashPattern === 'function') { d.setDrawColor('#' + line); d.setLineWidth(0.9); d.setLineDashPattern([3, 2], 0); d.rect(x * I, y * I, w * I, h * I, 'S'); d.setLineDashPattern([], 0); } else this.rect(x, y, w, h, null, line, 0.9); };
  K_.prototype.line = function (x1, y1, x2, y2, col, lw) { var d = this.doc, I = this.IN; d.setDrawColor('#' + col); d.setLineWidth(lw || 0.75); d.line(x1 * I, y1 * I, x2 * I, y2 * I); };
  K_.prototype.poly = function (P, col) { var F = root.__RPFOV; if (F) F.FOV.pdf(this.doc, [{ c: col, p: P }], this.IN); };
  
  
  K_.prototype.head = function (a, b, col) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, s = 0.12, wv = 0.062;
    this.poly([[b[0], b[1]], [b[0] - ux * s - uy * wv, b[1] - uy * s + ux * wv], [b[0] - ux * s + uy * wv, b[1] - uy * s - ux * wv]], col); };
  K_.prototype.arrow = function (pts, col, lw) { var K = this; for (var i = 1; i < pts.length; i++) K.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, lw || 1.3);
    K.head(pts[pts.length - 2], pts[pts.length - 1], col); };
  
  K_.prototype.geoChk = function (what, pts, A, B) { var K = this, tol = 2 / 72, on = function (p, q, bx) { if (!bx) return true;
      var hor = Math.abs(p[1] - q[1]) < 1e-6, cx = bx.l + (bx.r - bx.l) / 2, cy = bx.t + (bx.b - bx.t) / 2;
      if (hor) return (Math.abs(p[0] - bx.l) < 0.01 || Math.abs(p[0] - bx.r) < 0.01) && Math.abs(p[1] - cy) <= tol;
      return (Math.abs(p[1] - bx.t) < 0.01 || Math.abs(p[1] - bx.b) < 0.01) && Math.abs(p[0] - cx) <= tol; };
    K.geoN = (K.geoN || 0) + 1; var n = pts.length, okA = on(pts[0], pts[1], A), okB = on(pts[n - 1], pts[n - 2], B);
    if (!okA || !okB) (K.geoBad = K.geoBad || []).push({ pg: K.pg, what: String(what).slice(0, 60), start: okA, end: okB }); };
  K_.prototype.t = function (s, x, y, fs, b, col, al) { fs = Math.max(12, fs || 12); this.setF(!!b, fs, col || RDC.body); this.doc.text(String(s == null ? '' : s), x * this.IN, (y + fs * 0.93 / 72) * this.IN, { align: al || 'left', baseline: 'alphabetic' }); };
  K_.prototype.tl = function (L, x, y, fs, b, col, al, lh) { var K = this; lh = lh || fs * 1.26 / 72; L.forEach(function (l, i) { K.t(l, x, y + i * lh, fs, b, col, al); }); return L.length * lh; };
  K_.prototype.runs = function (runs, x, y, fs) { var K = this, cx = x; runs.forEach(function (r) { if (!r.t) return; K.t(r.t, cx, y, fs, r.b, r.col); cx += K.w(r.t, fs, r.b); }); return cx - x; };
  K_.prototype.runsW = function (runs, fs) { var K = this, w = 0; runs.forEach(function (r) { if (r.t) w += K.w(r.t, fs, r.b); }); return w; };
  K_.prototype.fit = function (s, w, fs, b) { while (fs > 12 && this.w(s, fs, b) > w) fs -= 0.5; return fs; };
  K_.prototype.img = function (b64, x, y, w, h, alias) { var d = this.doc, I = this.IN; try { d.addImage('data:image/jpeg;base64,' + b64, 'JPEG', x * I, y * I, w * I, h * I, alias); } catch (e) {} };
  K_.prototype.shade = function (x, y, w, h, col, op) { var d = this.doc, I = this.IN; if (typeof d.shadeRect === 'function') { d.shadeRect(x, y, w, h, col, op); return; }
    try { d.setGState(new d.GState({ opacity: op })); d.setFillColor('#' + col); d.rect(x * I, y * I, w * I, h * I, 'F'); d.setGState(new d.GState({ opacity: 1 })); } catch (e) {} };
  function numish(t) { t = String(t || ''); return (t.length <= 26 && /\d/.test(t) && !/[가-힣]{3,}/.test(t.replace(/억원|만원|이하|초과|미만|해당없음|합계/g, ''))) || t === '—' || t === '-'; }

  
  /* 동일 구분 칸 세로 병합, 가운데 정렬(2026-12-26 홍 「산출과정도 밑에 두칸 합병해서 가운데 정렬 전반적으로」) : 구분 열에서 아래 칸이 빈칸, 상동, 같은 글이면 위 칸과 병합 · 금액, 산식, 판정 열은 병합 안 함 */
  var MGH = /^(?:장|구분|법령|적용 항목|발급기관|제출기한|증빙서류|근거 조문|전략|명의|시점|단계 구분|납세의무자|해당 전략|출처|신고, 납부기한|신고·납부기한)$/, MGB = /^(?:장|구분|전략|법령|명의)$/;
  function mgPlan(sp, nc, txt) {
    var hd = (sp.head || []).map(function (h) { return rp(txt(h)).trim(); }), P = { cols: {}, ctr: {}, g: {}, any: false, side: false, rows: sp.rows.map(function (r) { return r.slice(); }) }, brk = function (i) { return !!((sp.sum && (sp.sum[i] || sp.sum[i - 1])) || (sp.hi && (sp.hi[i] || sp.hi[i - 1])) || sp.rows[i].length !== nc || sp.rows[i - 1].length !== nc); };
    var K0 = function (i) { return rp(txt(P.rows[i][0])).trim(); };
    for (var c = 0; c < nc; c++) { var on = (c === 0 && sp.merge) || (sp.head && (MGH.test(hd[c]) || (hd[c] === '세목' && hd[c + 1] === '납세의무자') || (hd[c] === '근거' && hd.indexOf('납세의무자') >= 0) || (c === 0 && nc === 2 && hd[0] === '항목' && hd[1] === '내용'))); if (!on) continue; if (hd.indexOf('납세의무자') >= 0 || hd[c] === '출처') P.ctr[c] = 1; var g = [0], hit = false;
      for (var i = 1; i < P.rows.length; i++) { g[i] = i; if (brk(i)) continue; var a = rp(txt(P.rows[i - 1][c])).trim(), b = rp(txt(P.rows[i][c])).trim(), fl = !b && !!a && ((c === 0 && sp.merge) || MGB.test(hd[c])); if ((fl || b === '상동') && a) { P.rows[i][c] = P.rows[i - 1][c]; b = a; } if (a && a === b && (c === 0 || (K0(i) && K0(i) === K0(i - 1)))) { g[i] = g[i - 1]; hit = true; } }
      if (hit) { P.cols[c] = 1; P.g[c] = g; P.any = true; if (c) P.side = true; } }
    P.same = function (c, i, j) { return !!P.cols[c] && i >= 0 && j < P.rows.length && P.g[c][i] === P.g[c][j]; };
    if (P.any && !P.side && P.cols[0]) { var n = -1, l = null; P.band = P.g[0].map(function (v) { if (v !== l) { n++; l = v; } return n % 2; }); } else P.band = P.rows.map(function (r, i) { return P.any ? 0 : i % 2; });
    return P; }
  function table(K, w, sp) {
    var fs = sp.fs || 12.5, px = 0.09, py = sp.py != null ? sp.py : 0.055, lh = fs * 1.26 / 72, nc = (sp.head || sp.rows[0]).length;
    var fr = (sp.cols || []).map(function (c) { return (c && c.f) || 0; }), tot = 0; for (var i = 0; i < nc; i++) { if (!fr[i]) fr[i] = 1; tot += fr[i]; }
    var cw = fr.map(function (q) { return w * q / tot; }), al = [], cb = [];
    var txt = function (c) { return c && typeof c === 'object' ? c.t : c; };
    var MG = mgPlan(sp, nc, txt); if (MG.any) { var sp0 = sp; sp = {}; for (var kz in sp0) sp[kz] = sp0[kz]; sp.rows = MG.rows; }
    for (var c = 0; c < nc; c++) { var cs = (sp.cols || [])[c] || {}; if (cs.al) { al[c] = cs.al; cb[c] = !!cs.b; continue; } if (c === 0) { al[c] = 'left'; cb[c] = true; continue; }
      var allNum = sp.rows.every(function (r) { return numish(txt(r[c])); }); al[c] = allNum ? 'right' : 'left'; cb[c] = allNum; }
    for (c in MG.cols) al[c] = 'center'; for (c in MG.ctr) al[c] = 'center';
    /* 숫자 칸 = 금액이 두 줄로 안 갈라지게 글 칸에서 폭을 덜어 옴 */
    for (var tr = 0; tr < 2; tr++) { var nd = [], lack = 0, give = 0, fl = function (v) { return Math.max(0.8, v * 0.85); }; for (var c4 = 0; c4 < nc; c4++) { nd[c4] = 0; if (al[c4] !== 'right') { give += Math.max(0, cw[c4] - fl(cw[c4])); continue; } sp.rows.forEach(function (r) { var t4 = rp(txt(r[c4])); if (t4.length <= 14 && t4.indexOf('\n') < 0) nd[c4] = Math.max(nd[c4], K.w(t4, fs, true) + 2 * px + 0.01); }); if (nd[c4] > cw[c4]) lack += nd[c4] - cw[c4]; }
      if (!(lack > 0)) break; if (lack > give && !tr) { px = 0.05; continue; }
      if (give > 0) { var k4 = Math.min(1, give / lack), g4 = Math.min(1, lack / give); for (c4 = 0; c4 < nc; c4++) { if (al[c4] !== 'right') cw[c4] -= Math.max(0, cw[c4] - fl(cw[c4])) * g4; else if (nd[c4] > cw[c4]) cw[c4] += (nd[c4] - cw[c4]) * k4; } } break; }
    var rows = (sp.head ? [sp.head] : []).concat(sp.rows).map(function (r, ri) {
      var head = !!sp.head && ri === 0, bi = sp.head ? ri - 1 : ri, mx = 1, sum = !head && sp.sum && sp.sum[bi];
      var cells = r.map(function (cl, c2) { var o = cl && typeof cl === 'object' ? cl : { t: cl }; var b = head || o.b || cb[c2] || !!sum || !!(sp.hi && sp.hi[bi]); var L = K.wrapM(rp(o.t), fs, b, cw[c2] - 2 * px);    if (head || !MG.cols[c2] || (MG.g[c2][bi] === bi && !MG.same(c2, bi, bi + 1))) mx = Math.max(mx, L.length); return { L: L, b: b, col: o.col }; });
      return { cells: cells, head: head, hi: !head && sp.hi && sp.hi[bi], sum: sum, red: !head && sp.red && sp.red[bi], h: mx * lh + 2 * py + (head ? 0.02 : 0) };
    });
    var hOff = sp.head ? 1 : 0, gHt = {}; Object.keys(MG.cols).forEach(function (c5) { var gh = gHt[c5] = {}; MG.g[c5].forEach(function (g0, i5) { gh[g0] = (gh[g0] || 0) + rows[i5 + hOff].h; }); Object.keys(gh).forEach(function (g0) { var nd5 = rows[+g0 + hOff].cells[c5].L.length * lh + 2 * py; if (nd5 > gh[g0] + 0.001) { var la = MG.g[c5].lastIndexOf(+g0); rows[la + hOff].h += nd5 - gh[g0]; } }); });
    Object.keys(MG.cols).forEach(function (c5) { var gh = gHt[c5] = {}; MG.g[c5].forEach(function (g0, i5) { gh[g0] = (gh[g0] || 0) + rows[i5 + hOff].h; }); });
    var Ht = rows.reduce(function (a, r) { return a + r.h; }, 0);
    
    return { h: Ht, tb: 1, nRows: sp.rows.length, sp: sp, draw: function (x, y) {
      var yy = y;
      rows.forEach(function (r) { if (r.head) K.rect(x, yy, w, r.h, sp.headFill || RDC.ink); else if (r.hi || r.sum) K.rect(x, yy, w, r.h, RDC.hi); yy += r.h; }); yy = y;
      rows.forEach(function (r, ri) {
        var xx = x;
        r.cells.forEach(function (cl, c3) {
          var a = r.head ? (al[c3] === 'right' ? 'right' : (al[c3] === 'center' ? 'center' : 'left')) : al[c3];
          var col = cl.col || (r.head ? RDC.w : (r.red && c3 > 0 ? RDC.em : (r.hi && c3 > 0 ? RDC.gold : (cl.b ? RDC.ink : RDC.body))));
          var tx0 = a === 'right' ? xx + cw[c3] - px : (a === 'center' ? xx + cw[c3] / 2 : xx + px);
          if (!r.head && MG.cols[c3]) { var rb = ri - hOff; if (MG.g[c3][rb] === rb) K.tl(cl.L, tx0, yy + (gHt[c3][rb] - cl.L.length * lh) / 2, fs, cl.b, col, a, lh); xx += cw[c3]; return; }
          K.tl(cl.L, tx0, yy + (r.h - cl.L.length * lh) / 2, fs, cl.b, col, a, lh); xx += cw[c3];
        });
        if (!r.head) { var x5 = x, x6 = null; for (var c6 = 0; c6 <= nc; c6++) { if (c6 < nc && !MG.same(c6, ri - hOff, ri - hOff + 1)) { if (x6 == null) x6 = x5; } else if (x6 != null) { K.line(x6, yy + r.h, x5, yy + r.h, RDC.line, 0.75); x6 = null; } x5 += cw[c6] || 0; } }
        yy += r.h;
      });
      if (sp.box != null) { var by = y, bk = sp.box + (sp.head ? 1 : 0); for (var q = 0; q < bk && q < rows.length; q++) by += rows[q].h; if (rows[bk]) K.rect(x, by, w, rows[bk].h, null, RDC.red, 2.2); }
    }, cutOk: function (k) { for (var c7 in MG.cols) if (MG.same(c7, k - 1, k)) return false; return true; }, rowsCut: function (k) { if (k < 1 || k >= sp.rows.length) return null; var a = {}, b = {}; for (var z in sp) { a[z] = sp[z]; b[z] = sp[z]; } a.rows = sp.rows.slice(0, k); b.rows = sp.rows.slice(k);
        var sh = function (o, off) { if (!o) return o; var n = {}; for (var q in o) { var j = +q - off; if (j >= 0) n[j] = o[q]; } return n; }; ['hi', 'sum', 'red'].forEach(function (f) { b[f] = sh(sp[f], k); }); if (sp.box != null) { a.box = sp.box < k ? sp.box : null; b.box = sp.box >= k ? sp.box - k : null; } return [table(K, w, a), table(K, w, b)]; } };
  }
  
  function cap(K, w, t, sub) { t = rp(t); sub = sub ? rp(sub) : ''; var wt = K.w(t, 13, true), subL = sub && wt + K.w(sub, 12, true) + 0.12 > w ? K.wrap(sub, 12, true, w) : null;
    return { h: 0.30 + (subL ? subL.length * 12 * 1.25 / 72 : 0), cap: 1, draw: function (x, y) { K.t(t, x, y, 13, true, RDC.ink); if (sub && !subL) K.t(sub, x + wt + 0.12, y + 0.01, 12, true, RDC.gold); if (subL) K.tl(subL, x, y + 0.26, 12, true, RDC.gold); } }; }
  
  function note(K, w, lines, opt) { opt = opt || {}; var red = !!opt.red, em = !!opt.em, fs = em ? 13 : 12, lh = fs * 1.3 / 72, L = [];
    lines.forEach(function (t) { var ww = K.wrapM(rp(t), fs, red || em || !!opt.b, w - 0.36); ww.forEach(function (l, i) { L.push({ t: l, first: i === 0 }); }); });
    var pad = em ? 0.12 : 0.08, h = L.length * lh + 2 * pad;
    return { h: h, nt: 1, draw: function (x, y) { K.rect(x, y, w, h, red ? RDC.redBg : (em ? RDC.hi : RDC.panel), em ? RDC.mid : null, 1.2); K.rect(x, y, em ? 0.08 : 0.05, h, red ? RDC.red : (em ? RDC.gold : RDC.mid));
      L.forEach(function (l, i) { if (lines.length > 1 && l.first) K.t('•', x + 0.13, y + pad + i * lh - 0.005, fs, true, red ? RDC.red : RDC.gold); K.t(l.t, x + (lines.length > 1 ? 0.28 : 0.18), y + pad + i * lh - 0.005, fs, red || em || !!opt.b, red ? RDC.red : (em ? RDC.ink : RDC.body)); }); } }; }
  function kpi(K, w, sp) {
    var t = rp(sp.t), v = tx(sp.v), Lt = K.wrap(t, 12.5, true, w - 0.28).slice(0, 2), vfs = K.fit(v, w - 0.28, sp.vfs || 22, true), lh = 12.5 * 1.22 / 72, sL = sp.s ? K.wrap(rp(sp.s), 12, false, w - 0.28).slice(0, 2) : [];
    var h = Math.max(sp.minH || 0, 0.10 + Lt.length * lh + 0.08 + vfs * 1.18 / 72 + sL.length * 12 * 1.2 / 72 + 0.12);
    return { h: h, draw: function (x, y) { K.rect(x, y, w, h, sp.hi ? RDC.hi : RDC.panel, RDC.line, 0.75); K.rect(x, y, w, 0.035, sp.hi ? RDC.gold : RDC.mid);
      K.tl(Lt, x + 0.14, y + 0.10, 12.5, true, RDC.sub, 'left', lh); var vy = y + 0.10 + Lt.length * lh + 0.06; K.t(v, x + 0.14, vy, vfs, true, sp.hi ? RDC.em : RDC.ink); if (sL.length) K.tl(sL, x + 0.14, vy + vfs * 1.18 / 72 + 0.02, 12, false, RDC.sub, 'left', 12 * 1.2 / 72); } };
  }
  function kpiRow(K, w, list) {
    var n = list.length, gap = 0.16, cw2 = (w - gap * (n - 1)) / n, cs = list.map(function (s) { return kpi(K, cw2, s); }), mh = Math.max.apply(null, cs.map(function (c) { return c.h; }));
    cs = list.map(function (s) { var o = {}; for (var k in s) o[k] = s[k]; o.minH = mh; return kpi(K, cw2, o); });
    return { h: mh, draw: function (x, y) { cs.forEach(function (c, i) { c.draw(x + i * (cw2 + gap), y); }); } };
  }
  function kpiTbl(K, w, list) {   /* 숫자 요약 = 카드 대신 얇은 표 */
    return table(K, w, { head: list.map(function (s) { return s.t; }), rows: [list.map(function (s) { return { t: s.v, b: true, col: s.hi ? RDC.em : RDC.ink }; }), list.map(function (s) { return s.s || ''; })], cols: list.map(function () { return { f: 1, al: 'left' }; }), py: 0.04 }); }
  function row2(parts, gap) { gap = gap == null ? 0.22 : gap; var h = Math.max.apply(null, parts.map(function (p) { return p.c.h; }));
    return { h: h, draw: function (x, y) { var xx = x; parts.forEach(function (p) { p.c.draw(xx, y); xx += p.w + gap; }); } }; }
  function vstack(list, gap) { gap = gap == null ? 0.12 : gap; var h = list.reduce(function (a, c) { return a + c.h; }, 0) + gap * Math.max(0, list.length - 1);
    return { h: h, draw: function (x, y) { var yy = y; list.forEach(function (c) { c.draw(x, yy); yy += c.h + gap; }); } }; }
  
  function vflow(K, w, steps, opt) {
    opt = opt || {}; var opw = 0.34, bw = w - opw, gap = opt.gap != null ? opt.gap : 0.10, lh = 12 * 1.24 / 72, lfs = opt.fs || 13, pd = opt.pad != null ? opt.pad : 0.07;
    var its = steps.map(function (s) {
      var vfs = s.res ? 15 : 13, v = tx(s.v || ''), vw = v ? K.w(v, vfs, true) : 0;
      var lL = K.wrap(rp(s.l), lfs, true, Math.max(0.8, bw - 0.3 - vw - 0.15)), sL = s.sub && !opt.noSub ? K.wrap(rp(s.sub), 12, false, bw - 0.3) : [];
      var h = pd + Math.max(lL.length * lfs * 1.22 / 72, vfs * 1.18 / 72) + sL.length * lh + pd;
      return { s: s, v: v, vfs: vfs, lL: lL, sL: sL, h: h };
    });
    var Hh = its.reduce(function (a, i) { return a + i.h; }, 0) + gap * Math.max(0, its.length - 1);
    return { h: Hh, fit: function (mh) { if (Hh <= mh) return this; var o2 = {}; for (var z in opt) o2[z] = opt[z]; if (!o2.tight) { o2.tight = 1; o2.gap = 0.045; o2.pad = 0.04; return vflow(K, w, steps, o2).fit(mh); } if (!o2.noSub) { o2.noSub = 1; return vflow(K, w, steps, o2); } return this; },   
      draw: function (x, y) {
      var yy = y, bx = x + opw;
      its.forEach(function (it, i) {
        var s = it.s, fill = s.dark ? RDC.ink : (s.res ? RDC.hi : RDC.panel), ln = s.res ? RDC.mid : (s.dark ? RDC.ink : RDC.line);
        K.rect(bx, yy, bw, it.h, fill, ln, s.res ? 1.4 : 0.75);
        if (!s.dark) K.rect(bx, yy, 0.05, it.h, s.res ? RDC.mid : RDC.bar2);
        var tc = s.dark ? RDC.w : RDC.ink, ty = yy + pd;
        K.tl(it.lL, bx + 0.15, ty, lfs, true, tc, 'left', lfs * 1.22 / 72);
        if (it.v) K.t(it.v, bx + bw - 0.13, ty, it.vfs, true, s.res ? RDC.em : (s.dark ? RDC.w : RDC.ink), 'right');
        if (it.sL.length) K.tl(it.sL, bx + 0.15, ty + Math.max(it.lL.length * lfs * 1.22 / 72, it.vfs * 1.18 / 72), 12, false, s.dark ? RDC.line : RDC.sub, 'left', lh);
        if (s.op) K.t(s.op, x + opw / 2 - 0.03, yy + it.h / 2 - 16 * 0.62 / 72, 16, true, RDC.gold, 'center');
        var nx = its[i + 1];
        if (nx && !nx.s.op && gap >= 0.14) { var P2 = [[bx + bw / 2, yy + it.h], [bx + bw / 2, yy + it.h + gap]]; K.arrow(P2, RDC.mid, 1.4); K.geoChk('세로 흐름 ' + (s.l || ''), P2, { l: bx, r: bx + bw, t: yy, b: yy + it.h }, { l: bx, r: bx + bw, t: yy + it.h + gap, b: yy + it.h + gap + nx.h }); }
        yy += it.h + gap;
      });
    } };
  }
  
  function boxSz(K, w, b, pd) { pd = pd == null ? 0.12 : pd; var nL = b.name ? K.wrap(rp(b.name), 12.5, true, w - 0.24) : [], L = []; (b.lines || []).forEach(function (t) { K.wrap(rp(t), 12.5, true, w - 0.24).forEach(function (l) { L.push(l); }); });
    return { nL: nL, L: L, pd: pd, h: pd + nL.length * 12.5 * 1.25 / 72 + (L.length ? 0.06 + L.length * 12.5 * 1.3 / 72 : 0) + pd }; }
  function boxDraw(K, x, y, w, h, b, z) {
    if (b.dash) K.dash(x, y, w, h, RDC.bar2); else K.rect(x, y, w, h, b.dark ? RDC.ink : (b.hi ? RDC.hi : RDC.w), b.dark ? RDC.ink : (b.hi ? RDC.gold : RDC.line), b.hi ? 1.2 : 0.9);
    var pd = z.pd == null ? 0.12 : z.pd; if (b.vc && h > z.h) y += (h - z.h) / 2; K.tl(z.nL, x + 0.12, y + pd, 12.5, false, b.dark ? RDC.line : RDC.gold, 'left', 12.5 * 1.25 / 72);
    if (z.L.length) K.tl(z.L, x + 0.12, y + pd + (z.nL.length ? z.nL.length * 12.5 * 1.25 / 72 + 0.06 : 0), 12.5, true, b.dark ? RDC.w : (b.red ? RDC.em : RDC.ink), 'left', 12.5 * 1.3 / 72);
  }
  
  function flow(K, w, sp, tight) {
    var lw = 2.55, aw = 1.95, mw = 2.75, tg = w - lw - aw - mw - 0.25, gap = tight ? 0.07 : 0.16, tp = tight ? 0.06 : 0.12;
    var zL = boxSz(K, lw, sp.L), zM = boxSz(K, mw, sp.R), tags = (sp.tags || []).map(function (t) { return { b: t, z: boxSz(K, tg, t, tp) }; });
    var hTop = Math.max(zL.h, zM.h, 1.05), zD = sp.down ? boxSz(K, mw, sp.down) : null, zS = sp.side ? boxSz(K, lw, sp.side) : null, zN = sp.note ? boxSz(K, tg, sp.note, tp) : null;
    var tagH = tags.reduce(function (a, t) { return a + t.z.h; }, 0) + gap * Math.max(0, tags.length - 1) + (zN ? gap + zN.h : 0);
    var hDown = zD ? 0.75 + zD.h : 0, Hh = Math.max(hTop + hDown, tagH, zS ? hTop + 0.75 + zS.h : 0);
    var aL = K.wrap(rp((sp.arrow || {}).t || ''), 12.5, true, aw - 0.2), aS = K.wrap(rp((sp.arrow || {}).s || ''), 12, false, aw - 0.2);
    var dL = sp.down && sp.down.t ? K.wrap(rp(sp.down.t), 12, false, 1.6) : [], sL = sp.side && sp.side.t ? K.wrap(rp(sp.side.t), 12, false, 1.6) : [];
    return { h: Hh, fit: function (mh) { return Hh <= mh || tight ? this : flow(K, w, sp, 1); },   
      draw: function (x, y) {
      var lx = x, mx = x + lw + aw, tx0 = mx + mw + 0.25, yL = y, yM = y;
      boxDraw(K, lx, yL, lw, hTop, sp.L, zL); boxDraw(K, mx, yM, mw, hTop, sp.R, zM);
      var ay = y + hTop / 2; K.arrow([[lx + lw, ay], [mx, ay]], RDC.ink, 1.4); K.geoChk('거래 구조 ' + (sp.L.name || '') + ' → ' + (sp.R.name || ''), [[lx + lw, ay], [mx, ay]], { l: lx, r: lx + lw, t: y, b: y + hTop }, { l: mx, r: mx + mw, t: y, b: y + hTop });
      K.tl(aL, lx + lw + 0.1, ay - 0.08 - aL.length * 12.5 * 1.25 / 72, 12.5, true, RDC.ink, 'left', 12.5 * 1.25 / 72);
      K.tl(aS, lx + lw + 0.1, ay + 0.06, 12, false, RDC.sub, 'left', 12 * 1.22 / 72);
      if (zD) { var dy = y + hTop + 0.75, dx = mx; K.arrow([[mx + mw / 2, y + hTop], [mx + mw / 2, dy]], RDC.ink, 1.4); K.geoChk('거래 구조 아래 단계', [[mx + mw / 2, y + hTop], [mx + mw / 2, dy]], { l: mx, r: mx + mw, t: y, b: y + hTop }, { l: mx, r: mx + mw, t: dy, b: dy + zD.h }); K.tl(dL, mx + mw / 2 + 0.12, y + hTop + 0.18, 12, false, RDC.sub, 'left', 12 * 1.22 / 72); boxDraw(K, dx, dy, mw, zD.h, sp.down, zD); }
      if (zS) { var sy = y + hTop + 0.75; K.arrow([[lx + lw / 2, y + hTop], [lx + lw / 2, sy]], RDC.ink, 1.4); K.geoChk('거래 구조 옆 단계', [[lx + lw / 2, y + hTop], [lx + lw / 2, sy]], { l: lx, r: lx + lw, t: y, b: y + hTop }, { l: lx, r: lx + lw, t: sy, b: sy + zS.h }); K.tl(sL, lx + lw / 2 + 0.12, y + hTop + 0.18, 12, false, RDC.sub, 'left', 12 * 1.22 / 72); boxDraw(K, lx, sy, lw, zS.h, sp.side, zS); }
      if (tags.length) { var ty = y, mids = [];
        tags.forEach(function (t) { boxDraw(K, tx0, ty, tg, t.z.h, { name: t.b.name, lines: t.b.lines, hi: 1, red: t.b.red }, t.z); mids.push(ty + t.z.h / 2); ty += t.z.h + gap; });
        var bx = tx0 - 0.13, cy0 = y + hTop / 2; K.line(mx + mw, cy0, bx, cy0, RDC.line, 0.9); K.line(bx, Math.min(cy0, mids[0]), bx, Math.max(cy0, mids[mids.length - 1]), RDC.line, 0.9); mids.forEach(function (m) { K.line(bx, m, tx0, m, RDC.line, 0.9); });
        if (zN) boxDraw(K, tx0, ty, tg, zN.h, { name: sp.note.name, lines: sp.note.lines, dash: 1 }, zN); }
    } };
  }
  
  K_.prototype.dline = function (x1, y1, x2, y2, col, lw) { var d = this.doc; if (typeof d.setLineDashPattern === 'function') d.setLineDashPattern([3, 2], 0); this.line(x1, y1, x2, y2, col, lw); if (typeof d.setLineDashPattern === 'function') d.setLineDashPattern([], 0); };
  
  function graph(K, w, sp, sc) {
    sc = sc || 1; var C = sp.cols, nC = C.length, sumC = C.reduce(function (a, b) { return a + b; }, 0), gx = sp.gap != null ? sp.gap : (nC > 1 ? (w - sumC) / (nC - 1) : 0);
    if (sp.gaps) { var sg = sp.gaps.reduce(function (a, b) { return a + b; }, 0), k0 = (w - sumC) / Math.max(0.01, sg); sp = Object.assign({}, sp, { gaps: sp.gaps.map(function (g) { return g * k0; }) }); }   
    var G = function (i) { return sp.gaps ? sp.gaps[i] : gx; };
    var cx = [], xx = 0; C.forEach(function (c, i) { cx.push(xx); xx += c + G(i); });
    var nR = 0; sp.nodes.forEach(function (n) { nR = Math.max(nR, n.r + (n.rs || 1)); });
    var rg = function (i) { var g = Array.isArray(sp.rgap) ? (sp.rgap[i] != null ? sp.rgap[i] : 0.5) : (sp.rgap != null ? sp.rgap : 0.5); return sc < 0.4 ? Math.min(0.02, g * sc) : g * sc; };
    var pd = sc < 0.4 ? 0.03 : sp.pd != null ? sp.pd * (sc < 1 ? 0.75 : 1) : (sc < 1 ? 0.07 : 0.11);
    var Z = {}; sp.nodes.forEach(function (n) { var nw = 0; for (var q = 0; q < (n.cs || 1); q++) nw += C[n.c + q] + (q ? G(n.c + q - 1) : 0); n._w = nw; n._z = boxSz(K, nw, n, pd); Z[n.id] = n; });
    var rh = []; for (var i = 0; i < nR; i++) rh[i] = sp.minRow || 0;
    sp.nodes.forEach(function (n) { if ((n.rs || 1) === 1) rh[n.r] = Math.max(rh[n.r], n._z.h); });
    if (sp.uniform) { var mxh = Math.max.apply(null, rh); for (i = 0; i < nR; i++) rh[i] = mxh; }   
    sp.nodes.forEach(function (n) { var rs = n.rs || 1; if (rs > 1) { var hh = 0; for (var q = 0; q < rs; q++) hh += rh[n.r + q] + (q < rs - 1 ? rg(n.r + q) : 0); if (hh < n._z.h) rh[n.r + rs - 1] += n._z.h - hh; } });
    var ry = [], yy = sp.heads ? 0.34 : 0; for (i = 0; i < nR; i++) { ry.push(yy); yy += rh[i] + (i < nR - 1 ? rg(i) : 0); }
    var Hh = yy;
    sp.nodes.forEach(function (n) { var rs = n.rs || 1; n._x = cx[n.c]; n._y = ry[n.r]; n._h = ry[n.r + rs - 1] + rh[n.r + rs - 1] - ry[n.r]; });
    return { h: Hh, fit: function (mh) { if (Hh <= mh || sc < 0.4) return this; return graph(K, w, sp, sc > 0.8 ? 0.75 : sc > 0.6 ? 0.5 : 0.3).fit(mh); },
      draw: function (x0, y0) {
        if (sp.heads) sp.heads.forEach(function (t, i) { if (t) K.t(rp(t), x0 + cx[i] + C[i] / 2, y0, 12, true, RDC.gold, 'center'); });
        
        var R = function (n) { var l = x0 + n._x, t = y0 + n._y; return { l: l, r: l + n._w, t: t, b: t + n._h, mx: l + n._w / 2, my: t + n._h / 2 }; };
        var LBL = [];
        (sp.edges || []).forEach(function (e) {
          var A = Z[e.a], B = Z[e.b]; if (!A || !B) return; var a = R(A), b = R(B), col = e.col || (e.dash ? RDC.bar2 : RDC.ink), lw = e.lw || 1.4, pts, E = 0.005;
          var k = e.k || (A.r === B.r && (A.rs || 1) === 1 && (B.rs || 1) === 1 ? 'h' : (A.c === B.c ? 'v' : 'hv'));
          var right = a.r <= b.l + E, left = b.r <= a.l + E, down = a.b <= b.t + E, up = b.b <= a.t + E;
          if (k === 'h' && !right && !left) k = down || up ? 'v' : k;
          if (k === 'v' && !down && !up) k = right || left ? 'hv' : k;
          if (k === 'h' || k === 'hv') {
            var sx = right ? a.r : a.l, ex = right ? b.l : b.r;
            if (Math.abs(a.my - b.my) < 0.01) pts = [[sx, a.my], [ex, b.my]];
            else { var xm = e.xm != null ? x0 + e.xm : (sx + ex) / 2; pts = [[sx, a.my], [xm, a.my], [xm, b.my], [ex, b.my]]; }
          } else if (k === 'v') {
            var sy = down ? a.b : a.t, ey = down ? b.t : b.b;
            if (Math.abs(a.mx - b.mx) < 0.01) pts = [[a.mx, sy], [b.mx, ey]];
            else { var ym = (sy + ey) / 2; pts = [[a.mx, sy], [a.mx, ym], [b.mx, ym], [b.mx, ey]]; }
          } else {   
            var dn = b.t >= a.b - E, sy2 = dn ? a.b : a.t, ey2 = dn ? b.t : b.b, ym2 = e.ym != null ? y0 + e.ym : (sy2 + ey2) / 2;
            pts = Math.abs(a.mx - b.mx) < 0.01 ? [[a.mx, sy2], [b.mx, ey2]] : [[a.mx, sy2], [a.mx, ym2], [b.mx, ym2], [b.mx, ey2]];
          }
          for (var q = 1; q < pts.length; q++) { if (e.dash) K.dline(pts[q - 1][0], pts[q - 1][1], pts[q][0], pts[q][1], col, lw); else K.line(pts[q - 1][0], pts[q - 1][1], pts[q][0], pts[q][1], col, lw); }
          if (!e.nh) K.head(pts[pts.length - 2], pts[pts.length - 1], col);
          if (e.both) K.head(pts[1], pts[0], col);
          K.geoChk((sp.name || '구조도') + ' ' + (A.name || A.id) + ' → ' + (B.name || B.id), pts, a, b);
          if (e.t || e.s || e.t2) LBL.push({ e: e, k: k, pts: pts });
        });
        sp.nodes.forEach(function (n) { var b = n.tax ? { name: n.name, lines: n.lines, hi: 1, red: n.red, vc: n.vc } : n; boxDraw(K, x0 + n._x, y0 + n._y, n._w, n._h, b, n._z); });
        
        LBL.forEach(function (L) { var e = L.e, pts = L.pts, n = pts.length, p0 = pts[n - 2], p1 = pts[n - 1], hor = Math.abs(p1[1] - p0[1]) < 1e-6, lh1 = 12.5 * 1.22 / 72, lh2 = 12 * 1.2 / 72;
          if (hor && n === 2) { var tw = e.tw || Math.max(0.8, Math.abs(p1[0] - p0[0]) - 0.24), lx = Math.min(p0[0], p1[0]) + 0.12, Lt = e.t ? K.wrap(rp(e.t), 12.5, true, tw) : [], Ls = e.s ? K.wrap(rp(e.s), 12, false, tw) : [], Lt2 = e.t2 ? K.wrap(rp(e.t2), 12.5, true, tw) : [];
            if ((e.below || e.off > 0) && !e.t2) { K.tl(Lt, lx, p0[1] + 0.07, 12.5, true, RDC.ink, 'left', lh1); K.tl(Ls, lx, p0[1] + 0.07 + Lt.length * lh1, 12, false, RDC.sub, 'left', lh2); }
            else { var up2 = Lt.length * lh1 + (e.sAbove || e.t2 ? Ls.length * lh2 : 0); K.tl(Lt, lx, p0[1] - 0.09 - up2, 12.5, true, RDC.ink, 'left', lh1);
              if (e.sAbove || e.t2) K.tl(Ls, lx, p0[1] - 0.09 - Ls.length * lh2, 12, false, RDC.sub, 'left', lh2); else K.tl(Ls, lx, p0[1] + 0.07, 12, false, RDC.sub, 'left', lh2);
              if (Lt2.length) K.tl(Lt2, lx, p0[1] + 0.09, 12.5, true, RDC.ink, 'left', lh1); } }
          else { var seg = hor ? [pts[1], pts[2]] : [p0, p1], vx = seg[0][0] + 0.12, vy = Math.min(seg[0][1], seg[1][1]) + 0.05, tw2 = e.tw || 2.0, La = e.t ? K.wrap(rp(e.t), 12.5, true, tw2) : [], Lb = e.s ? K.wrap(rp(e.s), 12, false, tw2) : [];
            if (e.left) vx = seg[0][0] - 0.12 - tw2;
            K.tl(La, vx, vy, 12.5, true, RDC.ink, 'left', lh1); K.tl(Lb, vx, vy + La.length * lh1, 12, false, RDC.sub, 'left', lh2); } });
      } };
  }
  
  function eqFig(K, w, items, ops) {
    var ow = 0.5, n = items.length, bw = (w - ow * (n - 1)) / n;
    var Z = items.map(function (it) { var nL = K.wrap(rp(it.name), 13, true, bw - 0.28), sL = it.sub ? K.wrap(rp(it.sub), 12, false, bw - 0.28) : []; return { nL: nL, sL: sL, h: 0.14 + nL.length * 13 * 1.24 / 72 + 0.08 + 20 * 1.2 / 72 + (sL.length ? 0.06 + sL.length * 12 * 1.24 / 72 : 0) + 0.14 }; });
    var Hh = Math.max.apply(null, Z.map(function (z) { return z.h; }));
    return { h: Hh, draw: function (x, y) {
      items.forEach(function (it, i) { var z = Z[i], bx = x + i * (bw + ow), fill = it.dark ? RDC.ink : (it.res ? RDC.hi : RDC.panel), ln = it.res ? RDC.mid : (it.dark ? RDC.ink : RDC.line);
        K.rect(bx, y, bw, Hh, fill, ln, it.res ? 1.6 : 0.75); if (!it.dark) K.rect(bx, y, bw, 0.05, it.res ? RDC.mid : RDC.bar2);
        var ty = y + 0.14; K.tl(z.nL, bx + 0.14, ty, 13, true, it.dark ? RDC.w : RDC.ink, 'left', 13 * 1.24 / 72); ty += z.nL.length * 13 * 1.24 / 72 + 0.08;
        K.t(tx(it.v), bx + 0.14, ty, 20, true, it.dark ? RDC.w : (it.res ? RDC.em : RDC.ink)); ty += 20 * 1.2 / 72 + 0.06;
        if (z.sL.length) K.tl(z.sL, bx + 0.14, ty, 12, false, it.dark ? RDC.line : RDC.sub, 'left', 12 * 1.24 / 72);
        if (i < n - 1) K.t(ops[i] || '', bx + bw + ow / 2, y + Hh / 2 - 22 * 0.62 / 72, 22, true, RDC.gold, 'center'); });
    } };
  }
  
  function ownerFig(K, w, sp) {
    var ow = 3.0, zO = boxSz(K, ow, sp.owner), n = sp.assets.length, gap = 0.2, aw = Math.min(2.6, (w - gap * (n - 1)) / Math.max(1, n));
    var zA = sp.assets.map(function (a) { return boxSz(K, aw, a); }), hA = Math.max.apply(null, zA.map(function (z) { return z.h; }).concat([0.8]));
    var hw = 2.6, zH = (sp.heirs || []).map(function (h) { return boxSz(K, hw, h); }), hH = zH.reduce(function (a, z) { return a + z.h; }, 0) + 0.12 * Math.max(0, zH.length - 1);
    var mo = sp.more || [], mn = mo.length, mw = mn ? Math.min(2.6, (w - gap * (mn - 1)) / mn) : 0, zM = mo.map(function (a) { return boxSz(K, mw, a); }), hM = mn ? Math.max.apply(null, zM.map(function (z) { return z.h; })) : 0;
    var Hh = Math.max(zO.h, hH) + 0.55 + hA + (mn ? 0.62 + hM : 0);
    return { h: Hh, draw: function (x, y) {
      if (mn) { var my = y + Math.max(zO.h, hH) + 0.55 + hA + 0.62, mtw = mn * mw + gap * (mn - 1), mx0 = x + (w - mtw) / 2;
        K.t(rp(sp.moreLab || '그 밖의 재산, 소득'), mx0, my - 0.32, 12.5, true, RDC.gold); K.line(mx0, my - 0.08, mx0 + mtw, my - 0.08, RDC.line, 0.75);
        zM.forEach(function (z, i) { boxDraw(K, mx0 + i * (mw + gap), my, mw, hM, mo[i], z); }); }
      var ox = x + (w - ow) / 2 - (zH.length ? 1.4 : 0), hTop = Math.max(zO.h, 0.9);
      boxDraw(K, ox, y, ow, hTop, { name: sp.owner.name, lines: sp.owner.lines, dark: 1 }, zO);
      var tw = n * aw + gap * (n - 1), ax = x + (w - tw) / 2, ay = y + Math.max(zO.h, hH) + 0.55, by = ay - 0.25;
      K.line(ox + ow / 2, y + hTop, ox + ow / 2, by, RDC.ink, 1.4); K.line(Math.min(ax + aw / 2, ox + ow / 2), by, Math.max(ax + tw - aw / 2, ox + ow / 2), by, RDC.ink, 1.4);
      zA.forEach(function (z, i) { var xx = ax + i * (aw + gap); K.arrow([[xx + aw / 2, by], [xx + aw / 2, ay]], RDC.ink, 1.4); K.geoChk('현황 재산 ' + (sp.assets[i].name || ''), [[ox + ow / 2, y + hTop], [ox + ow / 2, by], [xx + aw / 2, by], [xx + aw / 2, ay]], { l: ox, r: ox + ow, t: y, b: y + hTop }, { l: xx, r: xx + aw, t: ay, b: ay + hA }); boxDraw(K, xx, ay, aw, hA, sp.assets[i], z); });
      if (zH.length) { var hx = ox + ow + 1.3, hy = y, oc = y + hTop / 2, bxm = ox + ow + 0.65, hc = [];
        zH.forEach(function (z, i) { hc.push(hy + z.h / 2); boxDraw(K, hx, hy, hw, z.h, sp.heirs[i], z); hy += z.h + 0.12; });
        K.t(rp(sp.heirLab || '상속인'), ox + ow + 0.12, Math.min(oc, hc[0]) - 0.30, 12, false, RDC.sub);
        if (hc.length === 1 && Math.abs(hc[0] - oc) < 0.01) { K.arrow([[ox + ow, oc], [hx, oc]], RDC.mid, 1.4); K.geoChk('현황 상속인', [[ox + ow, oc], [hx, oc]], { l: ox, r: ox + ow, t: y, b: y + hTop }, { l: hx, r: hx + hw, t: y, b: y + zH[0].h }); }
        else { K.line(ox + ow, oc, bxm, oc, RDC.mid, 1.4); K.line(bxm, Math.min(oc, hc[0]), bxm, Math.max(oc, hc[hc.length - 1]), RDC.mid, 1.4); var hy2 = y;
          hc.forEach(function (c, i) { K.arrow([[bxm, c], [hx, c]], RDC.mid, 1.4); K.geoChk('현황 상속인 ' + (sp.heirs[i].name || ''), [[ox + ow, oc], [bxm, oc], [bxm, c], [hx, c]], { l: ox, r: ox + ow, t: y, b: y + hTop }, { l: hx, r: hx + hw, t: hy2, b: hy2 + zH[i].h }); hy2 += zH[i].h + 0.12; }); } }
    } };
  }
  
  function bars(K, w, sp) {
    var lw = sp.lw || 2.3, bh = sp.bh || 0.30, gap = sp.gap || 0.26, rows = sp.rows, mx = 1, endW = 0;
    rows.forEach(function (r) { mx = Math.max(mx, Math.max(0, r.a.v) + Math.max(0, r.b ? r.b.v : 0)); endW = Math.max(endW, r.sum ? K.w(r.sum, 12, true) : 0); });
    var bw = w - lw - endW - 0.22, rh = rows.map(function (r) { r._L = K.wrap(rp(r.label), 12.5, true, lw - 0.1).slice(0, 2); return Math.max(bh + 0.24, r._L.length * 12.5 * 1.2 / 72); });
    var Ht = rh.reduce(function (a, v) { return a + v; }, 0) + gap * (rows.length - 1) + 0.40;
    return { h: Ht, fit: function (mh) { if (Ht <= mh || sp._f) return this; var o = {}; for (var z in sp) o[z] = sp[z]; o._f = 1; o.bh = 0.2; o.gap = 0.001; var q = bars(K, w, o), g = (mh - q.h) / Math.max(1, rows.length - 1); if (g < 0.09 && mh < 4.6) return this; o.gap = Math.max(0.001, Math.min(gap, g - 0.001)); return bars(K, w, o); }, draw: function (x, y) {
      var yy = y;
      rows.forEach(function (r, i) {
        var cy = yy + rh[i] / 2 - 0.06;
        K.tl(r._L, x, cy - r._L.length * 12.5 * 1.2 / 72 / 2, 12.5, true, r.best ? RDC.em : RDC.ink, 'left', 12.5 * 1.2 / 72);
        var bx = x + lw, la = bw * Math.max(0, r.a.v) / mx, lb = r.b ? bw * Math.max(0, r.b.v) / mx : 0;
        if (la > 0.001) K.rect(bx, cy - bh / 2, la, bh, r.best ? RDC.gold : RDC.ink);
        if (lb > 0.001) K.rect(bx + la, cy - bh / 2, lb, bh, r.best ? 'E2D3B0' : RDC.line);
        if (r.sum) K.t(r.sum, bx + la + lb + 0.08, cy - 12 * 0.62 / 72, 12, true, r.best ? RDC.em : RDC.ink);
        var lab = sp.seg[0] + ' ' + r.a.t + (r.b ? ', ' + sp.seg[1] + ' ' + r.b.t : '');
        K.t(lab, bx, cy + bh / 2 + 0.03, 12, false, RDC.sub);
        yy += rh[i] + gap;
      });
      var lx = x + lw; sp.seg.forEach(function (s, j) { K.rect(lx, yy + 0.05, 0.16, 0.16, j ? RDC.line : RDC.ink); K.t(s, lx + 0.22, yy, 12, false, RDC.sub); lx += 0.22 + K.w(s, 12) + 0.3; });
      if (sp.note) K.t(rp(sp.note), lx, yy, 12, false, RDC.sub);
    } };
  }
  
  function wfall(K, w, items) {
    var lw = 2.6, vw = 1.55, bw = w - lw - vw - 0.1, rh = 0.32, gap = 0.06, lo = 0, hi = 0, run = 0;
    items.forEach(function (it) { if (it.kind === 'start' || it.kind === 'end') { hi = Math.max(hi, it.v); lo = Math.min(lo, it.v); run = it.v; } else { var a = run, b = run + it.v; hi = Math.max(hi, a, b); lo = Math.min(lo, a, b); run = b; } });
    var sc = bw / Math.max(1, hi - lo), Hh = items.length * (rh + gap);
    return { h: Hh, draw: function (x, y) {
      var yy = y, run2 = 0, bx0 = x + lw;
      items.forEach(function (it, i) {
        var a, b, col;
        if (it.kind === 'start' || it.kind === 'end') { a = 0; b = it.v; col = it.kind === 'end' ? RDC.gold : RDC.ink; run2 = it.v; }
        else { a = run2; b = run2 + it.v; col = it.v < 0 ? RDC.mid : RDC.bar2; run2 = b; }
        var xa = bx0 + (Math.min(a, b) - lo) * sc, len = Math.max(0.02, Math.abs(b - a) * sc);
        K.t(rp(it.l), x, yy + 0.06, 12.5, it.kind !== 'd', RDC.ink);
        K.rect(xa, yy + 0.05, len, rh - 0.10, col);
        K.t(it.t, x + w, yy + 0.06, 12.5, true, it.kind === 'd' ? (it.v < 0 ? RDC.em : RDC.ink) : (it.kind === 'end' ? RDC.em : RDC.ink), 'right');
        if (i < items.length - 1) K.line(bx0 + (b - lo) * sc, yy + rh - 0.05, bx0 + (b - lo) * sc, yy + rh + gap + 0.05, RDC.bar2, 0.6);
        yy += rh + gap;
      });
    } };
  }
  
  function exChap(K, Wd, rows, avail) {
    var tagW = 0.42, pl = 0.10, nmW = 2.3, txW = Wd - tagW - pl - nmW - 0.04, fsT = 12, lh = fsT * 1.26 / 72, py = 0.06, minH = 0.42;
    var mk = function (r) { var nmL = K.wrap(rp(r.name), 13, true, nmW - 0.14), tL = []; r.tx.forEach(function (t) { K.wrap(rp(t), fsT, false, txW - 0.12).forEach(function (l, li) { tL.push({ t: l, hl: li === 0 }); }); });
      return { r: r, nmL: nmL, tL: tL, h: Math.max(minH, tL.length * lh + 2 * py, nmL.length * 13 * 1.22 / 72 + 2 * py) }; };
    var R = rows.map(mk), tot = function () { return R.reduce(function (a, x) { return a + x.h; }, 0); };
    if (avail) for (var g = 0; g < 60 && tot() > avail; g++) { var j = -1; for (var i = R.length - 1; i >= 0; i--) if (R[i].r.tx.length > 1 && (j < 0 || R[i].r.tx.length > R[j].r.tx.length)) j = i; if (j < 0) break; var r2 = { name: R[j].r.name, tx: R[j].r.tx.slice(0, -1) }; R[j] = mk(r2); }
    var Hh = tot(); if (avail && Hh < avail && R.length) { var add = Math.min(avail - Hh, Hh * 0.45) / R.length; R.forEach(function (x) { x.h += add; }); Hh = tot(); }
    var pick = function (t) { var dp = 0, ms = [], re = /[\d][\d,.]*(?:억원|만원|원|억|%)/g, m; for (var q = 0; q < t.length; q++) { var ch = t[q]; if (ch === '(') dp++; else if (ch === ')') dp = Math.max(0, dp - 1); else if (!dp && /\d/.test(ch) && (q === 0 || !/[\d,.]/.test(t[q - 1]))) { re.lastIndex = q; m = re.exec(t); if (m && m.index === q) { ms.push(m); q = m.index + m[0].length - 1; } } } return ms.length ? (/→/.test(t) ? ms[ms.length - 1] : ms[0]) : null; };
    return { h: Hh, draw: function (x, y) { var yy = y;
      R.forEach(function (x2, i) { var h = x2.h;
        K.t(String(x2.r.no || (i + 1)), x + tagW / 2, yy + h / 2 - 13 * 0.62 / 72, 13, false, RDC.body, 'center');
        var cx = x + tagW + pl, nh = x2.nmL.length * 13 * 1.22 / 72; K.tl(x2.nmL, cx, yy + (h - nh) / 2, 13, true, RDC.ink, 'left', 13 * 1.22 / 72); cx += nmW;
        var ty = yy + (h - x2.tL.length * lh) / 2;
        x2.tL.forEach(function (l, li) { var m = l.hl ? pick(l.t) : null;
          if (m) K.runs([{ t: l.t.slice(0, m.index), col: RDC.body }, { t: m[0], b: true, col: RDC.em }, { t: l.t.slice(m.index + m[0].length), col: RDC.body }], cx, ty + li * lh, fsT);
          else K.t(l.t, cx + (l.hl ? 0 : 0.18), ty + li * lh, fsT, false, RDC.body); });
        K.line(x, yy + h, x + Wd, yy + h, RDC.line, 0.75); yy += h; });
    } };
  }
  
  function concl(K, text) {
    var runs = [{ t: '결론 :  ', b: true, col: RDC.gold }];
    if (typeof text === 'string') { var t = rp(text), k = t.indexOf(' / '); if (k > 0) runs.push({ t: t.slice(0, k), b: true, col: RDC.ink }, { t: t.slice(k), b: true, col: RDC.em }); else runs.push({ t: t, b: true, col: RDC.ink }); }
    else text.forEach(function (r) { runs.push({ t: rp(r.t), b: r.b !== false, col: r.col || RDC.ink }); });
    var fs = 15, aw = CW - 0.36; while (fs > 13 && K.runsW(runs, fs) > aw) fs -= 1;   
    var two = K.runsW(runs, fs) > aw;
    return { runs: runs, fs: fs, two: two, h: two ? 0.74 : 0.46 };
  }
  function drawConcl(K, c) {
    K.rect(X0, TOP, CW, c.h, RDC.hi); K.rect(X0, TOP, 0.055, c.h, RDC.mid);
    if (!c.two) { K.runs(c.runs, X0 + 0.18, TOP + (c.h - c.fs / 72) / 2 - 0.01, c.fs); return; }
    var aw = CW - 0.36, lines = [[]], cur = 0;
    c.runs.forEach(function (r) { r.t.split(/(\s+)/).forEach(function (wd) { if (!wd) return; var ww = K.w(wd, c.fs, r.b); if (cur + ww > aw && cur > 0 && lines.length < 2) { lines.push([]); cur = 0; if (/^\s+$/.test(wd)) return; } lines[lines.length - 1].push({ t: wd, b: r.b, col: r.col }); cur += ww; }); });
    if (root.KBR) lines = root.KBR.fix(K, c.runs, c.fs, aw, lines);
    lines.forEach(function (L, i) { K.runs(L, X0 + 0.18, TOP + 0.08 + i * c.fs * 1.3 / 72, c.fs); });
  }
  
  function chrome(K, title) { K.rect(0, 0, W, H, RDC.w); K.rect(0, 0, W, BAND, RDC.ink); var F = root.__RPFOV; if (F) F.FOV.pdf(K.doc, F.FOV.corner(1.5, BAND, false), K.IN);
    var t = rp(title), fs = K.fit(t, W - 1.35, 22, true); K.t(t, 0.95, 0.22 + (22 - fs) * 0.5 / 72, fs, true, RDC.w); }
  function foot(K, no, total) {
    K.rect(0, 7.00, W, H - 7.00, RDC.w);
    K.runs([{ t: '본 자료 = ', col: RDC.foot }, { t: '일반적 정보 제공 목적', b: true, col: RDC.ink }, { t: ', 실제 적용 시 개별 사안별 법률적 검토 및 ', col: RDC.foot }, { t: '전문가 자문 필수', b: true, col: RDC.ink }], X0, 7.08, 12);
    K.t([RP_BRAND ? RP_BRAND + (RP_FO ? ' ' + RP_FO.replace(' ', '') : '') : '', no + ' / ' + total].filter(function (x) { return !!x; }).join('   '), X0 + CW, 7.08, 12, false, RDC.foot, 'right');
  }
  
  function cover(K, M) {
    var F = root.__RPFOV; K.rect(0, 0, W, H, RDC.w);
    if (F) { F.FOV.pdf(K.doc, F.FOV.cover(W, H, false), K.IN); if (RP_BRAND) { try { if (typeof K.doc.fovLogo === 'function') K.doc.fovLogo(0.41, 0.79, 2.403, 0.189); else F.logo.pdf(K.doc, 0.41 * K.IN, 0.79 * K.IN, 2.403 * K.IN, 0.189 * K.IN); } catch (e) {} } }
    
    var ti = M.name, fs = K.fit(ti, W - 4.1, 42, true), cx = Math.max(W / 2, 3.75 + K.w(ti, fs, true) / 2);
    K.t((M.client ? M.client + ' ' : '') + '고객님을 위한', cx, 2.73, 14, false, '404040', 'center');
    K.t(ti, cx, 3.17, fs, true, '404040', 'center');
    K.t(M.today.dot + ' 작성' + (RP_BRAND ? '  |  ' + RP_FOOT + (RP_FO ? ', ' + RP_FO : '') : ''), cx, 5.24, 13, false, '404040', 'center');
    if (RP_MAIL) K.t('Email. ' + RP_MAIL, cx, 5.24 + 13 / 72 * 1.35, 13, false, '404040', 'center');
  }
  
  function divider(K, no, title) {
    var F = root.__RPFOV; K.rect(0, 0, W, H, RDC.w);
    if (F) { if (typeof K.doc.divImg === 'function') K.doc.divImg(F); else K.img(F.div, F.FOV.DV.px, 0, F.FOV.DV.pw, H, 'RP_DIV'); F.FOV.pdf(K.doc, F.FOV.divPoly(), K.IN); }
    K.t(no, 0.71, 1.90, 96, true, RDC.gold); K.rect(0.71, 3.90 - 0.22, 1.39, 0.04, RDC.gold);
    var t = rp(title), fs = 34, L = K.w(t, fs, true) > 4.6 ? K.wrap(t, fs, true, 4.4) : [t];    K.tl(L, 0.71, 3.90, fs, true, RDC.ink, 'left', fs * 1.2 / 72);
    if (RP_BRAND) K.t(RP_BRAND, 0.575, 7.08, 12, false, RDC.muted);
  }
  
  function closing(K) {
    var F = root.__RPFOV; K.rect(0, 0, W, H, RDC.ink);
    if (F) { K.img(F.close, 0, 0, W, 6.709, 'RP_CLOSE'); if (RP_BRAND) { try { if (typeof K.doc.fovLogo === 'function') K.doc.fovLogo(0.41, 0.345, 2.403, 0.189, 'FFFFFF'); else F.logo.pdf(K.doc, 0.41 * K.IN, 0.345 * K.IN, 2.403 * K.IN, 0.189 * K.IN, 'FFFFFF'); } catch (e) {} } }
    K.rect(0, 6.709, W, 0.791, RDC.ink);   
    K.shade(0, H / 2 - 0.62, W, 1.24, '000000', 0.65);
    K.t('감사합니다', W / 2, H / 2 - 0.26, 22, true, RDC.w, 'center');
    if (RP_BRAND) K.t([RP_FOOT, RP_FO, RP_MAIL].filter(function (x) { return !!x; }).join('  |  '), W / 2, H / 2 + 0.30, 12, false, RDC.line, 'center');
  }
  
  function tocBlock(K, chs) {
    var rh = 0.62, Hh = 0.66 + chs.length * rh;
    return { h: Hh, draw: function (x, y) { K.rect(x, y, CW, 0.66, RDC.ink); K.t('장', x + 0.1, y + 0.22, 13, true, RDC.w); K.t('내용', x + 1.17, y + 0.22, 13, true, RDC.w); K.t('쪽', x + CW - 0.1, y + 0.22, 13, true, RDC.w, 'right');
      chs.forEach(function (c, i) { var yy = y + 0.66 + i * rh; K.t(c.no, x + 0.48, yy + 0.19, 15, true, RDC.ink); K.t(rp(c.title), x + 1.17, yy + 0.19, 15, true, RDC.ink); K.t(String(c.page), x + CW - 0.1, yy + 0.19, 15, false, RDC.body, 'right'); K.line(x, yy + rh, x + CW, yy + rh, RDC.line, 0.75); }); } };
  }

  
  function lay(K, title, conclT, blocks) {
    var c = concl(K, conclT), top = TOP + c.h + 0.18, gap = 0.16, pages = [], cur = [], y = top, Q = blocks.slice();
    var rest = function () { return Q.reduce(function (a, q) { return a + q.h + gap; }, 0); };
    var brk = function () { var mv = []; while (cur.length && cur[cur.length - 1].b.cap) mv.unshift(cur.pop().b);   
      if (cur.length) pages.push(cur); cur = []; y = top; return mv; };
    while (Q.length) {
      var b = Q.shift();
      if (b.fit && y + b.h > BOT + 0.005) { var f1 = b.fit(BOT - y); if (y + f1.h <= BOT + 0.005) b = f1; else if (b.h > BOT - top - 0.45) b = b.fit(BOT - top - 0.45); }   
      if (y + b.h > BOT + 0.005) {
        if (b.rowsCut && b.nRows > 1) { var best = null, mn = b.nRows >= 6 ? 3 : 1;   
          for (var k = b.nRows - mn; k >= mn; k--) { var two = b.rowsCut(k); if (two && y + two[0].h <= BOT) { best = two; if (b.cutOk && !b.cutOk(k)) for (var kk = k - 1; kk >= Math.max(mn, k - 4); kk--) if (b.cutOk(kk)) { k = kk; best = b.rowsCut(kk); break; } break; } }
          if (best && !(b.nRows < 6 && b.h <= BOT - top)) { cur.push({ b: best[0], y: y }); brk(); Q.unshift(best[1]); continue; } }
        
        var lt = cur.length ? cur[cur.length - 1] : null;
        if (!b.rowsCut && lt && lt.b.rowsCut && lt.b.nRows >= 6 && b.h + rest() <= 1.6) { var tw = lt.b.rowsCut(lt.b.nRows - 3); if (tw) { cur.pop(); cur.push({ b: tw[0], y: lt.y }); brk(); Q.unshift(b); Q.unshift(tw[1]); continue; } }
        if (cur.some(function (q) { return !q.b.cap; })) { var mv = brk(); Q.unshift(b); for (var m = mv.length - 1; m >= 0; m--) Q.unshift(mv[m]); continue; }
      }
      cur.push({ b: b, y: y }); y += b.h + gap;
    }
    if (cur.length) pages.push(cur);
    return pages.map(function (P, i) { return { title: title + (pages.length > 1 ? ' (' + (i + 1) + '/' + pages.length + ')' : ''), concl: c, items: P, over: P.some(function (q) { return q.y + q.b.h > BOT + 0.005; }) }; });
  }
  
  function calcTbl(K, w, ct, fs, py) {
    var hi = {}, red = {}, sum = {};
    
    if (ct.per) { ct.rows.forEach(function (r, i) { if (r[5] === 'em') red[i] = 1; if (r[5] === 'sum' || r[5] === 'em') sum[i] = 1; });
      return table(K, w, { head: ['항목', '1년차 금액', '산식', ct.h3 || 'N년 합계', '사유, 근거'], rows: ct.rows.map(function (r) { return [r[0], r[1], r[2], r[3], r[4] || '']; }), fs: fs || 12, py: py, red: red, sum: sum,
        cols: [{ f: 2.35, al: 'left' }, { f: 1.15, al: 'right', b: true }, { f: 3.35, al: 'left' }, { f: 1.2, al: 'right', b: true }, { f: 1.95, al: 'left' }] }); }
    ct.rows.forEach(function (r, i) { if (r[3] === 'em') red[i] = 1; if (r[3] === 'sum' || r[3] === 'em') sum[i] = 1; });
    return table(K, w, { head: [ct.h0 || '단계', ct.h1 || '금액', ct.h2 || '사유, 근거'], rows: ct.rows.map(function (r) { return [r[0], r[1], r[2] || '']; }), fs: fs || 12.5, py: py, red: red, sum: sum, cols: [{ f: 3.0 }, { f: 1.6, al: 'right', b: true }, { f: 4.0, al: 'left' }] });
  }
  
  function render(K, M, doc, ppt) {
    var P = pagesOf(K, M), total = P.length, log = { pages: total, over: [], kinds: [] }; K.geoN = 0; K.geoBad = [];
    P.forEach(function (p, i) { K.pg = i + 1;
      if (ppt) doc.newSlide(p.div ? 'div' : ''); else if (i) doc.addPage([W * 72, H * 72], 'landscape');
      if (p.cover) { cover(K, M); log.kinds.push('표지'); return; }
      if (p.div) { divider(K, p.no, p.title); log.kinds.push('간지 ' + p.no + ' ' + p.title); return; }
      if (p.close) { closing(K); log.kinds.push('맺음'); return; }
      chrome(K, p.title); if (!p.noConcl && p.concl) drawConcl(K, p.concl);
      p.items.forEach(function (q) { q.b.draw(X0, q.y); });
      if (p.over) log.over.push(i + 1);
      foot(K, i + 1, total); log.kinds.push(p.title);
    });
    log.chs = M.chs; log.geo = { n: K.geoN, bad: K.geoBad };   
    return log;
  }
  function fontDoc(J) {
    var IN = 72, doc = new J({ orientation: 'landscape', unit: 'pt', format: [W * IN, H * IN], compress: true });
    doc.addFileToVFS('Freesentation-4Regular.ttf', root.__FSPDF.M); doc.addFont('Freesentation-4Regular.ttf', 'FS', 'normal');
    doc.addFileToVFS('Freesentation-7Bold.ttf', root.__FSPDF.B); doc.addFont('Freesentation-7Bold.ttf', 'FS', 'bold');
    return doc;
  }
  function makePdf(M) {
    var J = root.jspdf.jsPDF, doc = fontDoc(J), IN = 72;
    var setF = function (b, s, c) { doc.setFont('FS', b ? 'bold' : 'normal'); doc.setFontSize(Math.max(12, s)); doc.setTextColor('#' + (c || '000000')); };
    var K = new K_(doc, IN, setF); M.spec = M.mk(K); var log = render(K, M, doc, false);
    doc.setProperties({ title: (M.client ? M.client + ' ' : '') + '고객님을 위한 ' + M.name, author: RP_BRAND || '' });
    return Promise.resolve({ blob: doc.output('blob'), info: log });
  }
  
  function PDoc(real, pres) { this.real = real; this.pres = pres; this.sl = null; this.fill = 'FFFFFF'; this.draw = '000000'; this.lw = 0.75; this.bold = false; this.fs = 12; this.tc = '000000'; this.n = 0; this.dash = null; }
  (function (P) {
    var I = 72, hx = function (c) { return String(c || '000000').replace('#', '').toUpperCase(); };
    P.newSlide = function (kind) { var F = root.__RPFOV;
      { this.sl = this.pres.addSlide(); this.sl.background = { color: 'FFFFFF' }; } };
    P.divImg = function (F) {  this.sl.addImage({ data: 'image/jpeg;base64,' + F.div, x: F.FOV.DV.px, y: 0, w: F.FOV.DV.pw, h: 7.5 }); this.n++; };
    P.setFont = function (n, st) { try { this.real.setFont(n, st); } catch (e) {} this.bold = st === 'bold'; };
    P.setFontSize = function (v) { this.real.setFontSize(v); this.fs = v; };
    P.setTextColor = function (c) { this.tc = hx(c); };
    P.getTextWidth = function (t) { return this.real.getTextWidth(t); };
    P.splitTextToSize = function (t, w) { return this.real.splitTextToSize(t, w); };
    P.setFillColor = function (c) { this.fill = hx(c); };
    P.setDrawColor = function (c) { this.draw = hx(c); };
    P.setLineWidth = function (w) { this.lw = w; };
    P.setLineDashPattern = function (a) { this.dash = a && a.length ? 'dash' : null; };
    P.NOL = { color: 'FFFFFF', transparency: 100 };
    P.rect = function (x, y, w, h, st) { st = st || 'S'; var ln = /D|S/.test(st) ? { color: this.draw, width: this.lw } : this.NOL; if (this.dash && /S/.test(st)) ln.dashType = 'dash'; this.sl.addShape(this.pres.ShapeType.rect, { x: x / I, y: y / I, w: Math.max(0.001, w / I), h: Math.max(0.001, h / I), fill: /F/.test(st) ? { color: this.fill } : { type: 'none' }, line: ln }); this.n++; };
    P.shadeRect = function (x, y, w, h, col, op) { this.sl.addShape(this.pres.ShapeType.rect, { x: x, y: y, w: w, h: h, fill: { color: hx(col), transparency: Math.round((1 - op) * 100) }, line: this.NOL }); this.n++; };
    P.line = function (x1, y1, x2, y2) { var ln = { color: this.draw, width: this.lw }; if (this.dash) ln.dashType = 'dash'; this.sl.addShape(this.pres.ShapeType.line, { x: Math.min(x1, x2) / I, y: Math.min(y1, y2) / I, w: Math.max(0.001, Math.abs(x2 - x1) / I), h: Math.max(0.001, Math.abs(y2 - y1) / I), flipV: (x2 - x1) * (y2 - y1) < 0, line: ln }); this.n++; };
    P.fovPoly = function (list, x0, y0) { root.__RPFOV.FOV.ppt(this.sl, list, x0, y0); this.n += list.length; };
    P.fovLogo = function (x, y, w, h, col) { root.__RPFOV.logo.ppt(this.sl, x, y, w, h, col); this.n++; };
    P.addImage = function (data, fmt, x, y, w, h) { this.sl.addImage({ data: String(data).replace(/^data:/, ''), x: x / I, y: y / I, w: w / I, h: h / I }); this.n++; };
    P.text = function (t, x, y, o) { t = String(t == null ? '' : t); if (!t) return; o = o || {};
      var fs = this.fs, w = this.real.getTextWidth(t) / I + 0.06, al = o.align || 'left', top = (y - fs * 0.93) / I, h = fs * 1.25 / I;
      var bx = al === 'right' ? x / I - w + 0.03 : (al === 'center' ? x / I - w / 2 : x / I - 0.03);
      this.sl.addText(t, { x: bx, y: top - fs * 0.08 / I, w: w, h: h, margin: 0, valign: 'top', align: al, fontFace: this.bold ? FB : FR, fontSize: fs, bold: false, color: this.tc, wrap: false, fit: 'none', paraSpaceBefore: 0, paraSpaceAfter: 0 }); this.n++; };
  })(PDoc.prototype);
  function makePptx(M) {
    var real = fontDoc(root.jspdf.jsPDF), pres = new root.PptxGenJS();
    pres.defineLayout({ name: 'FO_A4W', width: W, height: H }); pres.layout = 'FO_A4W';
    pres.author = RP_BRAND || ''; pres.title = (M.client ? M.client + ' ' : '') + '고객님을 위한 ' + M.name;
    var doc = new PDoc(real, pres);
    var setF = function (b, s, c) { doc.setFont('FS', b ? 'bold' : 'normal'); doc.setFontSize(Math.max(12, s)); doc.setTextColor('#' + (c || '000000')); };
    var K = new K_(doc, 72, setF); M.spec = M.mk(K); var log = render(K, M, doc, true); log.shapes = doc.n;
    return pres.write({ outputType: 'blob' }).then(function (b) { return { blob: b, info: log }; });
  }

  

  /* ── 글자 정리(이 탭 = 문장을 처음부터 보고서체로 씀 → 바꿔 쓰기 목록 없이 기호만 정리) ── */
  /* 남은 구어체 = 화면과 같은 보충 규칙(lib/xpterm.js) */ var XFC = {}; function xf(t) { var X = root.XPT; if (typeof t !== 'string' || !X || !X.rep) return t; var k = 's' + t; return k in XFC ? XFC[k] : (XFC[k] = X.rep(t)); }
  function rp(t) { return xf(rpA(t)); }
  function rpA(t) { t = tx(String(t == null ? '' : t).replace(/⚠\s*/g, '').replace(/ℹ\s*/g, '').replace(/◀/g, ''));
    t = t.replace(/(\d{1,3}(?:,\d{3}){2,})\s*원/g, function (m0, d) { var v = +d.replace(/,/g, ''); return v >= 1e8 ? ek(v) : m0; });
    return t.replace(/\s{2,}/g, ' ').trim(); }
  function lab(l) { return tx(String(l || '').replace(/<[^>]*>/g, '')); }
  function sh(l) { l = lab(l); if (/^기준/.test(l)) return '기준(상속)'; if (!/^[①-⑳]/.test(l)) return l.slice(0, 10);   /* 번호 + 짧은 이름(표 머리·범례용) */
    return l.replace(/\([^)]*\)/g, '').replace(/가족법인/g, '법인').replace(/부담부증여/g, '부담부').replace(/일반증여/g, '일반').replace(/\s*\+\s*대금 미지급 양도/, '+양도').replace(/가업승계 증여특례/, '가업승계').replace(/\s+/g, ' ').trim(); }
  function e2(v) { return v == null || !isFinite(v) ? '—' : (v < 0 ? '△' : '') + (Math.round(Math.abs(v) / 1e6) / 100).toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function yT(r, p) { return r.N + '년' + (r.plus1 ? ' + ' + (p && p.inhDays > 1 ? p.inhDays : 1) + '일' : '') + ' 후'; }
  function pct(f, d) { var k = Math.pow(10, d == null ? 1 : d); return (Math.round(f * 100 * k) / k).toLocaleString('ko-KR') + '%'; }
  function segs(t, n) { var a = String(t || '').split(/\s*·\s*/).filter(function (x) { return !!x.trim(); }); return a.slice(0, n || 2).join(', '); }
  var SC = ['49342E', '8E753E', 'B09250', '9C8577', '6B635A', 'C9AE7C', 'B0413E', '7A6A5C'];

  /* ── 꺾은선 그래프(PDF·PPT 같은 도형) ── */
  function nice(lo, hi, n) { if (hi <= lo) hi = lo + 1; var raw = (hi - lo) / (n || 4), mg = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), st = [1, 2, 2.5, 5, 10].map(function (q) { return q * mg; }).filter(function (q) { return q >= raw; })[0] || raw;
    var a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st, t = []; for (var v = a; v <= b + st * 1e-6; v += st) t.push(Math.round(v * 1e6) / 1e6); return { lo: a, hi: b, t: t, st: st }; }
  function fmtTick(v, st) { var d = st >= 1 ? 0 : st >= 0.1 ? 1 : 2; return v.toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function lineChart(K, w, sp) {
    var ch = sp.h || 2.4, ml = 0.72, mr = 0.18, ser = sp.series, items = ser.map(function (s) { return { s: s, w: 0.42 + K.w(rp(s.name), 12, false) }; });
    var legL = [[]], lw = 0; items.forEach(function (it) { if (lw + it.w > w - ml && legL[legL.length - 1].length) { legL.push([]); lw = 0; } legL[legL.length - 1].push(it); lw += it.w + 0.18; });
    var legH = ser.length > 1 ? legL.length * 0.24 + 0.06 : 0, Hh = 0.36 + ch + 0.30 + (sp.xName ? 0.22 : 0) + legH;
    var ys = [], xs = []; ser.forEach(function (s) { s.pts.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
    var yk = nice(Math.min.apply(null, ys), Math.max.apply(null, ys), 4), x0 = sp.x0 != null ? sp.x0 : Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    if (x1 <= x0) x1 = x0 + 1;
    return { h: Hh, draw: function (x, y) {
      var px0 = x + ml, px1 = x + w - mr, py0 = y + 0.36, py1 = py0 + ch;   /* 축 이름과 맨 위 눈금 안 겹치게 */
      var X_ = function (v) { return px0 + (px1 - px0) * (v - x0) / (x1 - x0); }, Y_ = function (v) { return py1 - (py1 - py0) * (v - yk.lo) / (yk.hi - yk.lo || 1); };
      K.t(rp(sp.yName || '억원'), x, y, 12, false, RDC.sub);
      yk.t.forEach(function (v) { var yy = Y_(v); K.line(px0, yy, px1, yy, v === yk.lo ? RDC.bar2 : RDC.line, v === yk.lo ? 0.9 : 0.5); K.t(fmtTick(v, yk.st), px0 - 0.08, yy - 12 * 0.62 / 72, 12, false, RDC.sub, 'right'); });
      (sp.xt || []).forEach(function (q) { var xx = X_(q.v); K.line(xx, py1, xx, py1 + 0.05, RDC.bar2, 0.75); K.t(rp(q.t), xx, py1 + 0.07, 12, false, RDC.sub, 'center'); });
      if (sp.xName) K.t(rp(sp.xName), (px0 + px1) / 2, py1 + 0.31, 12, false, RDC.ink, 'center');
      ser.forEach(function (s) { var P = s.pts.map(function (p) { return [X_(p[0]), Y_(p[1])]; });
        for (var i = 1; i < P.length; i++) { if (s.dash) K.dline(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], s.col, s.lw || 1.4); else K.line(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], s.col, s.lw || 1.6); }
        if (s.dots !== false) P.forEach(function (p) { K.rect(p[0] - 0.03, p[1] - 0.03, 0.06, 0.06, s.col); }); });
      if (sp.mark) { var mx = X_(sp.mark.x), my = Y_(sp.mark.y); K.dline(mx, py0, mx, py1, RDC.gold, 0.9); K.rect(mx - 0.06, my - 0.06, 0.12, 0.12, RDC.gold, RDC.w, 1);
        var mt = rp(sp.mark.t), mw = K.w(mt, 12, true), right = mx + 0.12 + mw > px1, tx0 = right ? mx - 0.12 - mw : mx + 0.12, ty0 = py0 + 0.02;   /* 꼭대기(최저점 = 선이 아래) + 흰 바탕 → 선과 안 겹침 */
        K.rect(tx0 - 0.05, ty0 - 0.02, mw + 0.1, 0.25, RDC.w); K.t(mt, tx0, ty0, 12, true, RDC.em, 'left'); }
      if (legH) { var ly = py1 + 0.30 + (sp.xName ? 0.22 : 0) + 0.06; legL.forEach(function (L, li) { var lx = px0; L.forEach(function (it) { var cy = ly + li * 0.24 + 0.09;
        if (it.s.dash) K.dline(lx, cy, lx + 0.3, cy, it.s.col, 1.4); else K.line(lx, cy, lx + 0.3, cy, it.s.col, 2); K.t(rp(it.s.name), lx + 0.38, cy - 12 * 0.62 / 72, 12, false, RDC.sub); lx += it.w + 0.18; }); }); }
    } };
  }
  /* 목차(장 수가 많아도 한 쪽에 들어가게 줄 높이 줄임) */
  function toc2(K, chs) {
    var rh = Math.min(0.62, (BOT - TOP - 0.72) / Math.max(1, chs.length)), Hh = 0.66 + chs.length * rh;
    return { h: Hh, draw: function (x, y) { K.rect(x, y, CW, 0.66, RDC.ink); K.t('장', x + 0.1, y + 0.22, 13, true, RDC.w); K.t('내용', x + 1.17, y + 0.22, 13, true, RDC.w); K.t('쪽', x + CW - 0.1, y + 0.22, 13, true, RDC.w, 'right');
      chs.forEach(function (c, i) { var yy = y + 0.66 + i * rh, ty = yy + (rh - 15 / 72) / 2 - 0.02; K.t(c.no, x + 0.48, ty, 15, true, RDC.ink); K.t(rp(c.title), x + 1.17, ty, 15, true, RDC.ink); K.t(String(c.page), x + CW - 0.1, ty, 15, false, RDC.body, 'right'); K.line(x, yy + rh, x + CW, yy + rh, RDC.line, 0.75); }); } };
  }
  /* 쪽 묶음 : 표지 → 목차 → 01 핵심 요약 → 02~ 장(간지 + 쪽) → 결론·다음 단계 → 맺음 */
  function pagesOf(K, M) {
    var P = M.spec, out = [{ cover: 1 }, { toc: 1 }], chs = [], no = 1;
    var sumAt = out.length; out = out.concat(lay(K, '핵심 요약', P.concl, P.sumBlocks));
    P.chapters.forEach(function (c) { no++; var nn = (no < 10 ? '0' : '') + no; chs.push({ no: nn, title: c.title, page: out.length + 1 }); out.push({ div: 1, no: nn, title: c.title });
      c.pages.forEach(function (p) { out = out.concat(lay(K, p.title, p.concl, p.blocks)); }); });
    var endAt = out.length; if (P.end) out = out.concat(lay(K, P.end.title, P.end.concl, P.end.blocks));
    out.push({ close: 1 });
    var toc = [{ no: '01', title: '핵심 요약', page: sumAt + 1 }].concat(chs); if (P.end) toc.push({ no: '', title: P.end.title, page: endAt + 1 });
    out[1] = { title: '목차', concl: null, items: [{ b: toc2(K, toc), y: TOP + 0.02 }], noConcl: 1 };
    M.chs = toc; return out;
  }

  /* ── 결과(window.__isv) → 장 구성 ── */
  function T(K, w, sp) { return table(K, w, sp); }
  function chkOf(r) { return (r.check || []).filter(function (c) { return r.plans.some(function (p) { return c[p.key] != null && c[p.key] !== 0; }); }); }
  function inhPart(r, p) { return (r.check || []).filter(function (c) { return /^상속/.test(c.tax); }).reduce(function (a, c) { return a + (c[p.key] || 0); }, 0); }
  function inputRows(r) {
    var S = r.S || {}, pr = S.prop || {}, wk = (S.who && S.who.kid) || [], rows = [];
    var kids = (S.kids || []).length, gr = (S.grand || []).length;
    rows.push(['받는 사람', '자녀 ' + kids + '명' + (gr ? ', 손주 ' + gr + '명' : '') + (wk.length ? '(지분 ' + wk.map(function (v) { return v + '%'; }).join(', ') + ')' : ''), '배우자 ' + (S.spouse ? '있음' : '없음')]);
    if (pr.on) rows.push(['개인 명의 부동산', '시가 ' + ek(pr.value) + ', 대출·임대보증금 ' + ek(pr.debt || 0), '취득가액 ' + ek(pr.acq || 0) + ', 시가표준액 ' + ek(pr.std || 0) + (pr.acqDate ? ', 취득일 ' + pr.acqDate : '')]);
    rows.push(['그 밖 재산', ek(S.other || 0), '상장주식, 회원권 등(현금 제외) · 이전 대상 제외, 상속재산 산입']);
    rows.push(['부동산 상승률', '연 ' + (S.gProp || 0) + '%', '물가상승률 가정 · 증여 회차·상속 시점 시가에 반영']);
    rows.push(['상속 시점', yT(r, (r.plans || []).filter(function (p) { return p.key !== 'base'; })[0]), '마지막 증여 후 10년 경과 시점(사전증여 합산 제외)']);
    rows.push(['자금출처(1인)', S.fundEach > 0 ? ek(S.fundEach) : '미입력', S.fundEach > 0 ? '수증자 고유 자금(상속재산 제외) · 10년마다 동일 금액 가정 · 가족법인 = 1인 × 주주 수' : '자금출처 한도 미적용']);
    rows.push(['임대료', S.rentY > 0 ? '연 ' + ek(S.rentY) : '미입력', S.rentY > 0 ? '부동산 상승률만큼 증가 · 지분만큼 귀속 · 대출 이자율 연 ' + (Math.round((S.loanR || 0) * 1000) / 10) + '%' : '임대료 흐름 미반영']);
    rows.push(['현금(예금)', S.fatherCash > 0 ? ek(S.fatherCash) : '미입력', S.fatherCash > 0 ? '상속재산(그 밖 재산과 별도 · 금융재산공제 포함) · 현금 증여 = 이 현금에서 · 부모 양도세(부담부증여 대출분, 대금 미지급 양도) 먼저 냄, 모자라면 그 밖 재산 처분(가정)' : '부담부증여, 대금 미지급 양도 계산 제외']);
    rows.push(['현금 운용수익률', S.cashRt > 0 ? '연 ' + Math.round(S.cashRt * 1000) / 10 + '%(세전)' : '0%(미입력)', '현금 남은 몫, 임대료 잔액에 세후 복리(자녀·법인 22%, 부모 41.8%) · 그 밖 재산 제외']);
    var k1 = S.pick && S.pick.p1 || {}, k4 = S.pick && S.pick.p4 || {};
    rows.push(['넘길 부동산 지분', '일반증여 ' + (k1.propPct != null ? k1.propPct : 100) + '%, 부담부증여 ' + (k4.pctK != null ? k4.pctK : k4.pct != null ? k4.pct : 100) + '%', '자금출처로 세금 낼 수 있는 만큼 회차별 분할 이전']);
    rows.push(['비교 전략', (S.cols || []).map(function (c) { return lab(c.label); }).join(', ') || '—', '기준 = 그대로 상속']);
    return rows;
  }
  function rentFig(p) {
    var kid = 0, corp = 0, par = 0, m;
    (p.lines || []).forEach(function (l) { var t = String(l.note || '');
      if ((m = /세후 임대료\(받는 사람 합계 ([\d.,]+)억\)/.exec(t))) kid += +m[1].replace(/,/g, '') * 1e8;
      if ((m = /세후 임대료 ([\d.,]+)억 포함/.exec(t))) corp += +m[1].replace(/,/g, '') * 1e8; });
    ((p.fund && p.fund.ways) || []).forEach(function (t) { if ((m = /부모 몫 세후 임대료 (-?[\d.,]+)억/.exec(t))) par += +m[1].replace(/,/g, '') * 1e8; });
    return { kid: kid, corp: corp, par: par };
  }
  function mkSpec(K, r) {
    var P = r.plans || [], B0 = P[0], S = r.S || {}, nb = P.filter(function (p) { return p.key !== 'base'; });
    var best = P.filter(function (p) { return p.key === r.best; })[0] || B0, ok = best.key !== 'base' && best.save > 0;
    var sorted = P.slice().sort(function (a, b) { return a.total - b.total; }), yt = yT(r, best);
    var sale = P.filter(function (p) { return p.sale && p.sale.best; });
    var concl = ok ? '1순위 = ' + lab(best.label) + ' / 기준 대비 ' + ek(best.save) + ' 절감' : '그대로 상속(기준)이 총세금 최소 / 비교 전략 모두 절감 효과 없음';

    /* 01 핵심 요약 */
    var sumBlocks = [kpiTbl(K, CW, [{ t: '기준(그대로 상속) 총세금', v: ek(B0.total), s: yt + ' 상속 기준' }, { t: '1순위 총세금', v: ek(best.total), s: lab(best.label) },
      { t: '기준 대비 절감액', v: ok ? ek(best.save) : '없음', s: '명목 합계 기준', hi: 1 }, { t: '자녀·법인 세금(전 회차)', v: ek(best.fund ? best.fund.allNeed : 0), s: '자금출처·임대료·받은 현금으로' }]),
      bars(K, CW, { lw: 2.6, bh: 0.2, gap: 0.08, seg: ['상속 시 세금', '증여·양도 등 세금'], rows: sorted.map(function (p) { var a = inhPart(r, p), b = Math.max(0, p.total - a);
        return { label: lab(p.label), a: { v: a, t: e2(a) }, b: { v: b, t: e2(b) }, sum: ek(p.total), best: p.key === best.key }; }), note: '(억원)' })];

    var ch = [];
    /* 02 입력 요약 */
    ch.push({ title: '입력 요약', pages: [{ title: '입력 요약', concl: '받는 사람 ' + ((S.kids || []).length) + '명, 자금출처 1인 ' + (S.fundEach > 0 ? ek(S.fundEach) : '미입력') + ' / ' + yt + ' 상속 기준 비교',
      blocks: [T(K, CW, { head: ['항목', '입력 값', '비고'], rows: inputRows(r), cols: [{ f: 1.6 }, { f: 3.4, al: 'left', b: true }, { f: 4.6, al: 'left' }] })] }] });

    /* 03 전략별 비교·순위 */
    var cks = chkOf(r), hd = ['세목'].concat(P.map(function (p) { return sh(p.label); }));
    var tRows = cks.map(function (c) { return [c.tax].concat(P.map(function (p) { return c[p.key] != null ? e2(c[p.key]) : '—'; })); });
    var hi = {}, sm = {}; tRows.push(['총세금'].concat(P.map(function (p) { return e2(p.total); }))); sm[tRows.length - 1] = 1;
    tRows.push(['기준 대비 절감'].concat(P.map(function (p) { return p.key === 'base' ? '—' : e2(p.save); }))); hi[tRows.length - 1] = 1;
    tRows.push(['가족에게 남는 재산'].concat(P.map(function (p) { return e2(p.remain); })));
    tRows.push(['자녀·법인 세금(전 회차)'].concat(P.map(function (p) { return e2(p.fund ? p.fund.allNeed : 0); })));
    var cols = [{ f: 2.2 }].concat(P.map(function () { return { f: 1, al: 'right', b: true }; }));
    var legend = P.map(function (p) { return sh(p.label) + ' = ' + lab(p.label); }).join(', ');
    var rank = sorted.map(function (p, i) { return [String(i + 1), lab(p.label), ek(p.total), p.key === 'base' ? '—' : (p.save >= 0 ? ek(p.save) : '△' + ek(-p.save).replace('△', '')), ek(p.remain), ek(p.fund ? p.fund.allNeed : 0)]; });
    var rhi = {}; sorted.forEach(function (p, i) { if (p.key === best.key) rhi[i] = 1; });
    ch.push({ title: '전략별 비교·순위', pages: [
      { title: '세목별 세금 합계(억원)', concl: '총세금 ' + ek(sorted[0].total) + '(' + sh(sorted[0].label) + ') ~ ' + ek(sorted[sorted.length - 1].total) + '(' + sh(sorted[sorted.length - 1].label) + ')', blocks: [
        T(K, CW, { head: hd, rows: tRows, cols: cols, sum: sm, hi: hi, fs: 12 }), note(K, CW, ['보유세(재산세·종부세)·임대소득세 = 세목 합계 제외, 임대료 흐름(세후 임대료)에만 반영', '이월과세(참고) = 합계 미포함'])] },
      { title: '순위', concl: concl, blocks: [T(K, CW, { head: ['순위', '전략', '총세금', '기준 대비 절감', '가족에게 남는 재산', '자녀·법인 세금(전 회차)'], rows: rank, hi: rhi,
        cols: [{ f: 0.6, al: 'center' }, { f: 3.6, al: 'left', b: true }, { f: 1.4 }, { f: 1.5 }, { f: 1.6 }, { f: 1.4 }] }),
        note(K, CW, ['판단 기준 = ' + yt + ' 상속까지 낸 세금 명목 합계 최소', '같은 재산에서 세금만 차감 → 「가족에게 남는 재산」 순위와 동일', B0.pvTotal != null ? '현재가치(연 ' + Math.round((B0.pvRate || 0) * 1000) / 10 + '% 할인) 합계 = 참고, 순위는 명목 합계 기준' : '현재가치 할인 미적용'])] }] });

    /* 04 시점별 1순위 */
    var TR = r.trend;
    if (TR && TR.rows && TR.rows.length) {
      var C = TR.cols, th = ['상속 시점'].concat(C.map(function (c) { return sh(c.label); })).concat(['1순위']);
      var trs = TR.rows.map(function (x) { return [x.n + '년 후' + (x.n === TR.cur ? '(기준)' : '')].concat(x.totals.map(function (v, i) { return C[i].key === x.min ? { t: e2(v), b: true, col: RDC.em } : e2(v); })).concat([sh(x.minLabel)]); });
      var thi = {}; TR.rows.forEach(function (x, i) { if (x.n === TR.cur) thi[i] = 1; });
      var ser = C.map(function (c, i) { return { name: sh(c.label), col: c.key === 'base' ? RDC.sub : SC[(i % (SC.length - 1)) + 1], dash: c.key === 'base', lw: c.key === best.key ? 2.4 : 1.4, pts: TR.rows.map(function (x) { return [x.n, x.totals[i] / 1e8]; }) }; });
      ch.push({ title: '시점별 1순위', pages: [
        { title: '상속 시점별 총세금(억원)', concl: rp(TR.best || ''), blocks: [T(K, CW, { head: th, rows: trs, hi: thi, fs: 12, py: 0.03, cols: [{ f: 1.3 }].concat(C.map(function () { return { f: 1, al: 'right' }; })).concat([{ f: 1.4, al: 'left', b: true }]) }),
          lineChart(K, CW, { h: 1.75, series: ser, xt: TR.rows.map(function (x) { return { v: x.n, t: x.n + '년' }; }), yName: '총세금(억원) · 5년 단위, 각 시점 직후 상속 가정 · 굵은 글자 = 그 시점 최소' })] }] });
    }

    /* 05 자금출처·증여 회차표 — 전략 × 시점 한 줄씩(세목별 합) */
    var cat = function (t) { return /^증여세/.test(t) ? 0 : /^법인세/.test(t) ? 1 : /^양도세/.test(t) ? 3 : /^상속세/.test(t) ? 4 : 2; };
    var mv = function (l) { var t = String(l.note || ''), m; if ((m = /(\d+(?:\.\d+)?)%\(남은 몫 기준\)/.exec(t))) return '남은 몫 ' + m[1] + '%'; if ((m = /지분 (\d+(?:\.\d+)?)% 시가 ([\d.,]+)억/.exec(t))) return '지분 ' + m[1] + '%, ' + m[2] + '억'; if ((m = /부동산 ([\d.,]+)억 · 부동산 시가/.exec(t))) return m[1] + '억'; return ''; };
    var rrows = [], rsum = {}, rmg = [];
    nb.forEach(function (p) { var G = [], at = {};
      (p.lines || []).filter(function (l) { return !l.ref; }).forEach(function (l) { var k = String(l.when || ''); if (!(k in at)) { at[k] = G.length; G.push({ when: k, v: [0, 0, 0, 0, 0], mv: '' }); } var g = G[at[k]]; g.v[cat(l.tax)] += l.amt || 0; if (!g.mv) g.mv = mv(l); });
      G.forEach(function (g) { var tot = g.v.reduce(function (a, v) { return a + v; }, 0); rrows.push([sh(p.label), rp(g.when), g.mv || '—'].concat(g.v.map(function (v) { return v ? e2(v) : '—'; })).concat([e2(tot)])); });
      rrows.push([sh(p.label), '합계', ''].concat([0, 1, 2, 3, 4].map(function (i) { var v = G.reduce(function (a, g) { return a + g.v[i]; }, 0); return v ? e2(v) : '—'; })).concat([e2(p.total)])); rsum[rrows.length - 1] = 1; });
    var rcol = [], piv = [], rkOf = function (k) { return k === '상속' ? 1e9 : /^지금/.test(k) ? 0 : (parseFloat(k) || 500); };
    nb.forEach(function (p) { var G = [], at = {}, cl = {}, mvs = {};
      (p.lines || []).filter(function (l) { return !l.ref; }).forEach(function (l) { var k = String(l.when || ''); if (!(k in at)) { at[k] = G.length; G.push({ when: k, v: [0, 0, 0, 0, 0], mv: '' }); } var g = G[at[k]]; g.v[cat(l.tax)] += l.amt || 0; if (!g.mv) g.mv = mv(l); });
      G.forEach(function (g) { var tot = g.v.reduce(function (a, v) { return a + v; }, 0); if (Math.abs(tot) < 5e5 && !g.mv) return; var k = g.v[4] > 0 ? '상속' : rp(g.when);
        if (rcol.indexOf(k) < 0) rcol.push(k); cl[k] = (cl[k] || 0) + tot; if (g.mv) mvs[k] = g.mv; });
      piv.push({ p: p, cl: cl, mvs: mvs }); });
    rcol.sort(function (a, b) { return rkOf(a) - rkOf(b); });
    var pivOK = rcol.length && rcol.length <= 5;
    var rpgs = pivOK ? [T(K, CW, { head: ['전략'].concat(rcol.map(function (k) { return k === '상속' ? '상속 때(상속세 등)' : k; })).concat(['합계']), fs: 12, py: 0.035,
        rows: piv.map(function (z) { return [lab(z.p.label)].concat(rcol.map(function (k) { return z.cl[k] != null ? e2(z.cl[k]) + (z.mvs[k] ? '\n' + z.mvs[k] : '') : '—'; })).concat([e2(z.p.total)]); }),
        cols: [{ f: 3.2, al: 'left', b: true }].concat(rcol.map(function () { return { f: 1.6, al: 'right' }; })).concat([{ f: 1.1, al: 'right', b: true }]) }),
      note(K, CW, ['칸 = 그 회차 세금 합계(증여세, 법인세, 취득세 등, 양도세) 억원, 아랫줄 = 그 회차에 넘긴 몫(남은 몫 기준) · 세목별 금액 = 「세목별 세금 합계」', '회차 사이 = 10년 + 1일(앞 증여와 합산 방지), 상속 = 마지막 회차 후 10년 경과'])]
      : rrows.length ? [T(K, CW, { head: ['전략', '시점', '이전 몫', '증여세', '법인세', '취득세 등', '양도세', '상속세', '합계'], rows: rrows, sum: rsum, merge: 1, fs: 12, py: 0.03,
        cols: [{ f: 1.6, al: 'left', b: true }, { f: 1.5, al: 'left' }, { f: 1.6, al: 'left' }, { f: 0.95, al: 'right' }, { f: 0.95, al: 'right' }, { f: 0.95, al: 'right' }, { f: 0.95, al: 'right' }, { f: 0.95, al: 'right' }, { f: 1.0, al: 'right', b: true }] }),
      note(K, CW, ['금액 = 억원, 이전 몫 = 그 회차에 넘긴 부동산 지분(남은 몫 기준) 또는 시가', '회차 사이 = 10년 + 1일(앞 증여와 합산 방지), 상속 = 마지막 회차 후 10년 경과'])] : [note(K, CW, ['비교 전략 없음'])];
    ch.push({ title: '자금출처·증여 회차표', pages: [{ title: '회차별 이전 몫·세금(억원)', concl: S.fundEach > 0 ? '회차 = 10년 + 1일 간격 / 1인 자금출처 ' + ek(S.fundEach) + '로 낼 수 있는 세금만큼만 이전' : '자금출처 미입력 / 회차 분할 없이 계산',
      blocks: rpgs }] });

    /* 06 임대료·보유세·이자 흐름 */
    var lr = Math.round((S.loanR || 0) * 1000) / 10, rentOn = S.rentY > 0;
    var flowT = T(K, CW * 0.6, { head: ['순서', '금액', '설명'], sum: { 4: 1 }, rows: [['지분만큼 받는 임대료', rentOn ? '연 ' + ek(S.rentY) : '미입력', '부동산 상승률(연 ' + (S.gProp || 0) + '%)만큼 매년 증가, 각자 지분만큼'],
      ['− 대출 이자', '연 ' + lr + '%', '각자 떠안은(남은) 대출, 원금 상환 없음'], ['− 재산세, 종부세', '지분별 계산', '공시가격 = 시가표준액, 다른 부동산 없음'],
      ['× (1 − 세율)', '22% / 41.8%', '자녀·가족법인 22%, 아버지 41.8%'], ['= 세후 임대료', '', '받는 쪽 = 다음 회차 자금출처, 아버지 몫 = 상속재산']], cols: [{ f: 2.0, al: 'left', b: true }, { f: 1.75, al: 'right', b: true }, { f: 3.9, al: 'left' }], py: 0.04 });
    var rateT = T(K, CW * 0.4 - 0.22, { head: ['받는 쪽', '세율', '쓰임'], rows: [['자녀(개인)', '22%', '다음 회차 증여세, 취득세'], ['자녀 가족법인', '22%', '다음 회차 취득세, 법인세, 주주 증여세'], ['아버지', '41.8%', '상속재산 증가']], cols: [{ f: 1.5 }, { f: 1.05, al: 'right', b: true }, { f: 2.3, al: 'left' }], py: 0.04 });
    var rfRows = nb.map(function (p) { var f = rentFig(p); return [lab(p.label), f.kid ? ek(f.kid) : '—', f.corp ? ek(f.corp) : '—', f.par ? ek(f.par) : '—']; });
    ch.push({ title: '임대료·보유세·이자 흐름', pages: [
      { title: '임대료 처리 순서, 전략별 세후 임대료(' + r.N + '년 누적)', concl: '이자·재산세·종부세 = 비용 처리 후 세율 적용 / 자녀·법인 22%, 아버지 41.8% 단순 가정', blocks: [row2([{ c: flowT, w: CW * 0.6 }, { c: rateT, w: CW * 0.4 - 0.22 }]),
        T(K, CW, { head: ['전략', '자녀 세후 임대료(회차 합)', '가족법인 세후 임대료(회차 합)', '아버지 몫 세후 임대료'], rows: rfRows.length ? rfRows : [['—', '—', '—', '—']], py: 0.035, cols: [{ f: 3.6, al: 'left', b: true }, { f: 2 }, { f: 2.2 }, { f: 2 }] }),
        note(K, CW, ['임대소득세 = 누진세율 대신 단순 세율 가정(개인 자녀 22%도 실제 종합소득세율과 다를 수 있음)', rentOn ? '자녀·가족법인 = 회차 사이 쌓인 세후 임대료 → 다음 회차 재원 · 아버지 몫 = 남은 지분 임대료 − 이자 − 보유세 후 41.8% 차감, 상속재산 가산' : '임대료 미입력 → 금액 미반영'], { red: 1 })] }] });

    /* 07 대금 미지급 양도 최적점(③ ④ + 아버지 현금일 때만) */
    if (sale.length) {
      var LN = { pool: '넘길 지분(고른 몫)', l1: '§45의5 무이자 이익(연 4.6%) × 주주 지분 < 1억(주주별)', l2: '아버지 현금으로 낼 수 있는 양도세(④ 부담부 채무분 양도세 포함)', l3: '가족법인 현재 자금출처로 낼 수 있는 매매 취득세' };
      var spg = [];
      sale.forEach(function (p) { var X = p.sale, Bt = X.best, d = X.base - Bt.total, mul = X.limV && X.pool ? (X.limV.pool / X.pool || 1) : 1;
        var pts = (X.rows || []).slice(); if (!pts.some(function (z) { return Math.abs(z.f - Bt.f) < 1e-9; })) pts.push(Bt); pts.sort(function (a, b) { return a.f - b.f; });
        var lim = ['pool', 'l1', 'l2', 'l3'].map(function (k) { var v = X.limV && X.limV[k]; return [LN[k] + (X.bind === k ? ' (묶는 한도)' : ''), v != null ? ek(Math.min(v, X.pool * mul)) : '—']; });
        var lhi = {}; ['pool', 'l1', 'l2', 'l3'].forEach(function (k, i) { if (X.bind === k) lhi[i] = 1; });
        var sw = pts.filter(function (z, i) { return i % 3 === 0 || Math.abs(z.f - Bt.f) < 1e-9 || i === pts.length - 1; }), shi = {};
        var swr = sw.map(function (z, i) { var b = Math.abs(z.f - Bt.f) < 1e-9; if (b) shi[i] = 1; return [e2(z.v) + (b ? '(최적)' : ''), pct(z.f), e2(z.pay), e2(z.cgt), e2(z.acq), e2(z.total)]; });
        var cW = CW * 0.5, tW = CW - cW - 0.22, vmax = Math.max.apply(null, pts.map(function (z) { return z.v / 1e8; }));
        spg.push({ title: lab(p.label) + ' : 최적점, 한도', concl: '양도 ' + ek(Bt.v) + '(지분 ' + pct(Bt.f) + ') / 총세금 ' + ek(Bt.total) + (d >= 1e6 ? ', 양도 미실행 대비 ' + ek(d) + ' 절감' : ''), blocks: [row2([
          { c: vstack([lineChart(K, cW, { h: 2.7, x0: 0, series: [{ name: '총세금', col: RDC.red, lw: 2, pts: pts.map(function (z) { return [z.v / 1e8, z.total / 1e8]; }) }], mark: { x: Bt.v / 1e8, y: Bt.total / 1e8, t: '최적 ' + e2(Bt.v) + '억 → ' + e2(Bt.total) + '억' },
              xt: nice(0, vmax, 5).t.filter(function (v) { return v <= vmax + 1e-6; }).map(function (v) { return { v: v, t: fmtTick(v, 1) }; }), xName: '양도 금액(시가, 억원)', yName: '총세금(억원)' }),
            note(K, cW, ['아버지 양도세 ' + ek(Bt.cgt) + ' = 현금 ' + ek(X.fatherCash) + '에서 납부', '가족법인 매매 취득세 ' + ek(Bt.acq) + ', 무이자 이익 연 ' + ek(Bt.int) + '(§45의5)'])], 0.14), w: cW },
          { c: vstack([T(K, tW, { head: ['양도 한도(4개 중 최솟값)', '금액'], rows: lim, hi: lhi, py: 0.035, cols: [{ f: 4.2 }, { f: 1.3, al: 'right', b: true }] }),
            T(K, tW, { head: ['양도(억원)', '지분', '미지급 대금', '양도세', '법인 취득세', '총세금'], rows: swr, hi: shi, fs: 12, py: 0.03, cols: [{ f: 1.5, al: 'right' }, { f: 1, al: 'right' }, { f: 1.2, al: 'right' }, { f: 1, al: 'right' }, { f: 1.1, al: 'right' }, { f: 1.1, al: 'right', b: true }] })], 0.14), w: tW }])] });
      });
      spg.push({ title: '최적점 결정 방식(한계 조건)', concl: '양도 증가 시 줄어드는 세금 = 늘어나는 세금 / 그 지점 = 최적 양도 금액', blocks: [T(K, CW, { head: ['구분', '내용'], cols: [{ f: 1.6 }, { f: 8.4, al: 'left' }], rows: [
        ['줄어드는 세금', '상속세 한계세율 × (양도 몫의 상속 시점까지 상승분 + 그 몫 가족법인 세후 임대료) + 줄어든 증여 회차 세금'],
        ['늘어나는 세금', '양도세 한계세율 × 양도차익 비율 + 가족법인 매매 취득세율'],
        ['미지급 대금', '아버지 채권 → 상속재산에 액면 그대로 잔존, 절감 대상 = 양도 후 상승분과 임대료'],
        ['찾는 방법', '누진 구간·10년 단위 회차로 한 줄 산식 불가 → 0 ~ 한도 20구간 계산 후 최저 구간 주변 12회 재탐색(' + r.N + '년 기준)'],
        ['재원', '양도세 = 현금 칸(그 밖 재산과 별도)에서 납부, 판 지분 세후 임대료 = 가족법인 다음 회차 자금출처']] })] });
      ch.push({ title: '대금 미지급 양도 최적점', pages: spg });
    }

    /* 08 위험·주의 — 같은 문장은 한 줄로 묶고 해당 전략 표시 */
    var RK = [], rat = {};
    var NUM = /(\d[\d.,]*)/;   /* 숫자만 다른 문장 = 한 줄로(다른 숫자는 a/b) · 다른 쪽과 겹치는 가정 줄 빼기 */
    nb.forEach(function (p) { (p.risks || []).forEach(function (x) { var t = rp(x.t); if (/^임대료 = 연 /.test(t) || /상속 가정 → 10년 넘은 증여는/.test(t) || /^양도 금액 = 0/.test(t) || /^부담부증여 채무분 양도세/.test(t) || /^가족법인이 떠안은 대출 이자/.test(t) || /^떠안은 대출 이자, 원금/.test(t) || /^가족법인 자금출처 회차/.test(t)) return;   /* 필수 안내·계산 가정·최적점 쪽과 겹침 */
      var pa = t.split(NUM), w = /⚠/.test(x.lvl) ? '주의' : '참고', k = w + '|' + pa.filter(function (_, i) { return i % 2 === 0; }).join('#');
      if (!(k in rat)) { rat[k] = RK.length; RK.push({ w: w, pa: pa.map(function (z) { return [z]; }), law: rp(x.law || ''), ps: [] }); }
      else RK[rat[k]].pa.forEach(function (a, i) { if (i % 2 && a.indexOf(pa[i]) < 0) a.push(pa[i]); });
      var q = RK[rat[k]]; if (q.ps.indexOf(sh(p.label)) < 0) q.ps.push(sh(p.label)); }); });
    RK.forEach(function (q) { q.t = q.pa.map(function (a, i) { return i % 2 ? a.join('/') : a[0]; }).join(''); });
    RK.sort(function (a, b) { return (a.w === '주의' ? 0 : 1) - (b.w === '주의' ? 0 : 1); });
    var psTx = function (ps) { return ps.filter(function (a) { return !/\+양도$/.test(a) || ps.indexOf(a.replace(/\+양도$/, '')) < 0; }).map(function (a) { return ps.indexOf(a + '+양도') >= 0 ? a + '(+양도)' : a; }).join(', '); };
    var rkRows = RK.map(function (q) { return [q.w, q.ps.length === nb.length ? '전체' : psTx(q.ps), q.t, q.law]; }), rkRed = {}; RK.forEach(function (q, i) { if (q.w === '주의') rkRed[i] = 1; });
    ch.push({ title: '위험·주의', pages: [{ title: '전략별 위험·주의 사항', concl: '주의 = 실행 전 확인 필수 / 참고 = 계산 가정·전제', blocks: rkRows.length ? [T(K, CW, { head: ['구분', '해당 전략', '내용', '근거'], rows: rkRows, red: rkRed, fs: 12, py: 0.025,
      cols: [{ f: 0.6, al: 'center', b: true }, { f: 1.55, al: 'left' }, { f: 6.2, al: 'left' }, { f: 1.65, al: 'left' }] })] : [note(K, CW, ['표시할 위험 사항 없음'])] }] });

    /* 09 가정과 안내(필수) */
    var must = ['임대소득세 = 단순 세율 가정 : 자녀·자녀 가족법인 22%(지방세 포함), 아버지 41.8%(소득세 38% + 지방세 3.8%), 누진세율 미적용',
      '개인 자녀 임대소득도 22% 단순 가정 → 실제 종합소득세율과 차이 가능',
      '대출 이자·재산세·종부세 = 임대소득 비용으로 먼저 차감 후 세율 적용',
      S.cashRt > 0 ? '현금 운용수익 = 연 ' + Math.round(S.cashRt * 1000) / 10 + '%(세전) 세후 복리 반영 : 현금 남은 몫, 임대료 잔액만(그 밖 재산 제외)' : '현금 운용수익 미반영 : 현금, 임대료 잔액 = 이자 없이 액면',
      '미반영 항목 : 법무·세무 수수료, 납부세액의 기회비용, 향후 세법 개정, 공시가격 변동',
      '본 자료 = 참고용, 실제 신고·실행 전 세무 검토 필수'];
    var ttl = function (t) { t = rp(t); var m = /^(.{2,26}?)\s*(?:=|→)\s*(.+)$/.exec(t), a = m ? m[1].replace(/\(.*?\)/g, '').trim() : ''; if (m && a.length <= 20 && !/\d{2,}/.test(a)) return [a, m[2]]; var h = t.split(/\s(?=[연\d(])/)[0]; if (h === t) return [/제외$/.test(t) ? '빠진 비용' : '기타', t]; return [h.length <= 22 ? h : t.slice(0, 12) + '…', t]; };   /* 번호 대신 항목 이름 */
    var asm = (r.assume || []).map(ttl), dfl = (r.defaults || []).map(ttl);
    var mustK = ['임대소득세', '개인 자녀 임대소득', '비용 처리', '현금 운용수익', '미반영 항목', '자료 성격'];
    var gpg = [{ title: '필수 안내', concl: '임대소득세 단순 세율(22%·41.8%) / 이자·재산세·종부세 비용 처리 후 적용', blocks: [
      T(K, CW, { head: ['항목', '안내, 가정'], hi: { 0: 1, 1: 1 }, rows: must.map(function (t, i) { return [mustK[i], t.replace(/^[^=:]*[=:]\s*/, '')]; }).concat([['대출 이자율', '연 ' + lr + '%, 원금 상환 없음'], ['재산세·종부세', '각자 지분만큼 별도 계산, 다른 부동산 없음, 공시가격 = 시가표준액, 토지 ' + Math.round((S.landR || 0.7) * 100) + '% 별도합산'], ['부동산 상승률', '연 ' + (S.gProp || 0) + '%'], ['상속 시점', yt + '(마지막 증여 후 10년 경과, 사전증여 합산 제외)']]), cols: [{ f: 2 }, { f: 8, al: 'left' }], py: 0.04 })] }];
    if (asm.length) gpg.push({ title: '계산 가정', concl: '아래 가정 변경 시 결과 변동', blocks: [T(K, CW, { head: ['항목', '가정'], rows: asm, fs: 12, py: 0.035, cols: [{ f: 2.2 }, { f: 7.8, al: 'left' }] })] });
    if (dfl.length) gpg.push({ title: '기본값으로 둔 항목', concl: '미입력 항목 = 기본값 적용 / 실제 값 확인 후 재계산 권장', blocks: [T(K, CW, { head: ['항목', '기본값'], rows: dfl, fs: 12, py: 0.035, cols: [{ f: 2.2 }, { f: 7.8, al: 'left' }] })] });
    ch.push({ title: '가정과 안내', pages: gpg });

    /* 결론·다음 단계 */
    var steps = [['1', '전략 확정·세무 검토', ok ? lab(best.label) + ' 기준 세부 검토' : '현행 유지 여부 검토', '지금']];
    if (S.fundEach > 0) steps.push([String(steps.length + 1), '자금출처 증빙 준비', '받는 사람 1인 ' + ek(S.fundEach) + ' 보유 증빙(소득·예금 등)', '1회차 전']);
    if (ok) steps.push([String(steps.length + 1), '1회차 이전 실행', '증여(또는 부담부증여)·취득세·신고', '지금']);
    if (ok && best.key !== 'base') steps.push([String(steps.length + 1), '다음 회차 일정 관리', '앞 증여일부터 10년 + 1일 후 실행(합산 방지)', '10년 + 1일 후']);
    if (S.rentY > 0) steps.push([String(steps.length + 1), '임대료 지분별 귀속·신고', '지분만큼 임대료 수령, 종합소득·법인세 신고', '매년']);
    if (sale.length && /\+ 대금 미지급 양도/.test(lab(best.label))) steps.push([String(steps.length + 1), '양도 계약·대금 채권 관리', '시가 양도 계약, 미지급 대금 채권 기록, 아버지 현금으로 양도세 납부', '1회차와 함께']);
    steps.push([String(steps.length + 1), '정기 재점검', '세법 개정·공시가격·임대료 변동 시 재계산', '매년']);
    var end = { title: '결론·다음 단계', concl: concl, blocks: [kpiTbl(K, CW, [{ t: '1순위 전략', v: lab(best.label), s: yt + ' 상속 기준', hi: 1 }, { t: '총세금', v: ek(best.total), s: '명목 합계' }, { t: '기준 대비 절감', v: ok ? ek(best.save) : '없음', s: '기준 ' + ek(B0.total) }]),
      T(K, CW, { head: ['순서', '실행 사항', '내용', '시기'], rows: steps, cols: [{ f: 0.6, al: 'center' }, { f: 2.4, al: 'left', b: true }, { f: 5, al: 'left' }, { f: 1.6, al: 'left' }] })] };
    return { concl: concl, sumBlocks: sumBlocks, chapters: ch, end: end };
  }

  function nameOf(c) { c = typeof c === 'string' ? c.replace(/\s+/g, ' ').trim() : ''; c = c.replace(/\s*고객님$/, ''); return c ? tx(c).slice(0, 20) : ''; }
  function fname(M, ext) { return ((M.client || '고객님') + '_' + M.file + '_' + M.today.ymd).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ') + '.' + ext; }
  function build(opt) {
    opt = opt || {}; var r = opt.r || root.__isv; if (!r || !r.plans) throw new Error('계산 결과 없음 — 결과 화면에서 누르기');
    var M = { name: '상속세 절감 비교', file: '상속세절감비교', client: nameOf(opt.client), today: today(), r: r };
    M.mk = function (K) { return mkSpec(K, r); };
    return M;
  }
  function make(kind, opt) {
    return need(kind).then(function () { var M = build(opt), go = kind === 'pdf' ? makePdf : makePptx;
      return go(M).then(function (o) { o.name = fname(M, kind); return o; }); });
  }
  function save(o) { var u = URL.createObjectURL(o.blob), a = document.createElement('a'); a.href = u; a.download = o.name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000); }
  function msg(btn) { var box = btn.parentNode, m = box.parentNode.querySelector('.rbrp-m'); if (!m) { m = document.createElement('div'); m.className = 'rbrp-m'; m.setAttribute('aria-live', 'polite'); m.style.cssText = 'margin:-2px 0 10px;font-size:16px;line-height:1.5;color:#334155;word-break:break-all'; box.parentNode.insertBefore(m, box.nextSibling); } return m; }
  function click(kind, b, opt) {
    if (b.disabled) return; b.disabled = true; var m = msg(b), t0 = Date.now(), lab0 = kind === 'pdf' ? 'PDF' : 'PPT';
    m.textContent = lab0 + ' 만드는 중…';
    var tm = null, lim = new Promise(function (_, no) { tm = setTimeout(function () { no(new Error('90초 넘게 걸려 멈춤 — 화면 새로 고침 후 다시 누르기')); }, 90000); });
    return Promise.race([make(kind, opt), lim]).then(function (o) { clearTimeout(tm); save(o); var ov = o.info && o.info.over && o.info.over.length ? o.info.over : null;
      m.textContent = lab0 + ' 받음 — ' + o.name + ' (' + o.info.pages + '쪽, ' + Math.round((Date.now() - t0) / 100) / 10 + '초)' + (ov ? ' · ' + ov.join(', ') + '쪽 표가 쪽 아래로 넘침(엑셀 받기에 모든 줄)' : ''); },
      function (e) { clearTimeout(tm); m.textContent = lab0 + ' 못 만듦 : ' + (e && e.message || e); }).then(function () { b.disabled = false; });
  }
  /* ==H2양식== 같은 쪽, 같은 숫자를 리서치 리포트형(H2)으로 그림 · 갈색 = 정기홍 로그인 때 고르면 원래 양식 */
  var H2ST = '', H2S = false, H2N = '', H2C = '', H2K = [], CR0 = { T: TOP, concl: concl, drawConcl: drawConcl, chrome: chrome, foot: foot, cover: cover, divider: divider, closing: closing, make: make, need: need, lay: lay };
  var H2M = { '49342E': '1F3A68', '8E753E': '2F7FD0', '9C7F3F': '2F7FD0', 'E2D3B0': 'C9D6EA', 'C9AE7C': '8FB4E3', '7A6A5C': '55607A', 'B09250': '3E68A6', 'F0E8D8': 'E3EAF6', 'D9C3A5': 'C9D6EA', 'F7F4EE': 'F3F6FB', '404040': '2A344A', '6B635A': '55607A', '9C8577': '8E9DB6', 'B0413E': 'C2372C', '8F8577': '55607A', 'F7EDEB': 'F8E3E0', '9B2226': '2F7FD0', 'EDE6DA': 'E3EAF6', '7C8C99': '4D6280', 'F1F3F5': 'EEF3FA', 'BBA593': 'C9D6EA', '513528': '1F3A68', '5A3E33': '1F3A68' };
  function h2c(c) { if (!c || !H2S) return c; var k = String(c).replace('#', '').toUpperCase(); return H2M[k] || c; }
  var YT = null, Y = function (y) { return YT ? YT[0] + (y - YT[0]) * YT[1] : y; };   /* 한 쪽을 조금 넘는 그림 = 세로 간격만 줄여 쪽 안에 넣기 */
  (function (P) { var r = P.rect, l = P.line, t = P.t, p = P.poly, d = P.dash, s = P.shade, i = P.img;
    P.rect = function (x, y, w, h, f, n, lw) { return r.call(this, x, Y(y), w, Y(y + h) - Y(y), h2c(f), h2c(n), lw); }; P.line = function (a, b, c, e, col, lw) { return l.call(this, a, Y(b), c, Y(e), h2c(col), lw); };
    P.t = function (q, x, y, fs, b, col, al) { if (H2S && /금색/.test(q)) q = String(q).replace(/금색/g, '파란색'); return t.call(this, q, x, Y(y), fs, b, h2c(col || RDC.body), al); }; if (p) P.poly = function (a, col) { return p.call(this, YT ? a.map(function (q) { return [q[0], Y(q[1])]; }) : a, h2c(col)); };
    if (d) P.dash = function (x, y, w, h, n) { var z = YT, y0 = Y(y), h0 = Y(y + h) - Y(y); YT = null; d.call(this, x, y0, w, h0, h2c(n)); YT = z; }; if (s) P.shade = function (x, y, w, h, col, op) { var z = YT, y0 = Y(y), h0 = Y(y + h) - Y(y); YT = null; s.call(this, x, y0, w, h0, h2c(col), op); YT = z; };
    P.img = function (g, x, y, w, h, n) { return i.call(this, g, x, Y(y), w, Y(y + h) - Y(y), n); }; })(K_.prototype);
  lay = function () { return CR0.lay.apply(null, arguments).map(function (p) { if (!p.over) return p; var y0 = p.items[0].y, bt = Math.max.apply(null, p.items.map(function (q) { return q.y + q.b.h; })), k = (BOT - y0) / (bt - y0), I = p.items; if (k < 0.8) return p;
    p.over = false; p.items = [{ y: y0, b: { h: BOT - y0, draw: function (x) { YT = [y0, k]; try { I.forEach(function (q) { q.b.draw(x, q.y); }); } finally { YT = null; } } } }]; return p; }); };
  if (typeof kpiTbl === 'function') { CR0.kpiTbl = kpiTbl; kpiTbl = function (K, w, L) { if (!H2K.length) H2K = L.slice(0, 3).map(function (k) { return [tx(k.t), tx(k.v)]; }); return CR0.kpiTbl(K, w, L); }; }
  function h2keys(M) { var D = M.D, o = [], g = function (l, s, re) { var m = re.exec(String(s || '')); if (m) o.push([l, m[1]]); }, n = '([△+-]?\\d[\\d,.]*(?:억원|만원|원))'; if (!D || !D.base) return H2K;
    g('추천안 가족 순재산', D.concl, new RegExp('가족 순재산 ' + n)); if (!o.length) g('추천안 세금 합계', D.concl, new RegExp('세금 합계 ' + n)); g('현행 유지 시 세금 합계', D.base.concl, new RegExp('세금 합계 ' + n)); g('현행 유지 시 총상속세', D.base.concl, new RegExp('총상속세 ' + n)); if (o.length > 2 && o[1][1] === o[2][1]) o.pop(); if (o.length < 3) g('현행 유지 시 가족 순재산', D.base.concl, new RegExp('가족 순재산 ' + n)); return o; }
  function h2runs(K, runs, fs, aw) { var L = [[]], cur = 0; runs.forEach(function (r) { r.t.split(/(\s+)/).forEach(function (wd) { if (!wd) return; var ww = K.w(wd, fs, r.b); if (cur + ww > aw && cur > 0) { L.push([]); cur = 0; if (/^\s+$/.test(wd)) return; } var R = L[L.length - 1], z = R[R.length - 1]; if (z && z.col === r.col && z.b === r.b) z.t += wd; else R.push({ t: wd, b: r.b, col: r.col }); cur += ww; }); }); return root.KBR ? root.KBR.fix(K, runs, fs, aw, L) : L; }
  concl = function (K, text) { if (!H2S) return CR0.concl(K, text); var c = CR0.concl(K, text), runs = c.runs.slice(); if (/^결론/.test(runs[0].t)) runs.shift(); runs = runs.map(function (r) { return { t: r.t, b: true, col: r.col }; });
    var fs = 16, L; for (;;) { L = h2runs(K, runs, fs, CW); if (L.length <= 2 || fs <= 13) break; fs -= 1; } var lh = fs * 1.28 / 72; return { h2: 1, L: L, fs: fs, lh: lh, h: L.length * lh + 0.06 }; };
  drawConcl = function (K, c) { if (!c.h2) return CR0.drawConcl(K, c); c.L.forEach(function (R, i) { K.runs(R, X0, TOP + i * c.lh, c.fs); }); K.line(X0, TOP + c.h, X0 + CW, TOP + c.h, '1F3A68', 1.1); };
  chrome = function (K, title) { if (!H2S) return CR0.chrome(K, title); K.rect(0, 0, W, H, 'FFFFFF'); K.t(H2N + (H2C ? '     ' + H2C : ''), X0, 0.13, 12, false, '55607A'); K.line(X0, 0.38, X0 + CW, 0.38, 'C9D6EA', 0.6);
    var t = rp(title); K.rect(X0, 0.50, 0.11, 0.11, '2F7FD0'); K.t(t, X0 + 0.20, 0.45, K.fit(t, CW - 0.25, 13, true), true, '1F3A68'); };
  foot = function (K, no, total) { if (!H2S) return CR0.foot(K, no, total); K.t(no + ' / ' + total, X0 + CW, 0.13, 12, false, '55607A', 'right'); K.line(X0, 7.01, X0 + CW, 7.01, 'C9D6EA', 0.6);
    K.runs([{ t: '본 자료 = ', col: RDC.foot }, { t: '일반적 정보 제공 목적', b: true, col: RDC.ink }, { t: ', 실제 적용 시 개별 사안별 법률적 검토 및 ', col: RDC.foot }, { t: '전문가 자문 필수', b: true, col: RDC.ink }], X0, 7.08, 12); };
  cover = function (K, M) { if (!H2S) return CR0.cover(K, M); H2N = tx(M.name); H2C = ''; var I = root.__H2IMG, sw = 3.4, x = sw + 0.5, cw = W - x - 0.5, ks = h2keys(M).slice(0, 3); K.rect(0, 0, W, H, 'FFFFFF'); if (I) K.img(I.cover, sw, 0, W - sw, 3.55, 'H2_COVER'); K.rect(0, 0, sw, H, '1F3A68');
    if (ks.length) { K.t('핵심 숫자', 0.5, 0.75, 13, true, 'C9D6EA'); K.line(0.5, 1.12, sw - 0.45, 1.12, '8E9DB6', 0.75); }
    ks.forEach(function (k, i) { var y = 1.45 + i * 1.55, L = K.wrap(k[0], 13, false, sw - 0.95).slice(0, 2), h = L.length * 13 * 1.22 / 72; K.tl(L, 0.5, y, 13, false, 'C9D6EA', 'left', 13 * 1.22 / 72); K.t(k[1], 0.5, y + h + 0.08, K.fit(k[1], sw - 0.95, 28, true), true, 'FFFFFF'); if (i < ks.length - 1) K.line(0.5, y + 1.25, sw - 0.45, y + 1.25, '3E68A6', 0.75); });
    K.t((M.client ? M.client + ' ' : '') + '고객님을 위한', x, 3.95, 16, false, '55607A'); var fs = 34, L = K.wrap(H2N, fs, true, cw); while (L.length > 1 && fs > 26) { fs -= 2; L = K.wrap(H2N, fs, true, cw); } L = L.slice(0, 2); K.tl(L, x, 4.35, fs, true, '1F3A68', 'left', fs * 1.2 / 72); var y2 = 4.35 + L.length * fs * 1.2 / 72 + 0.2; K.rect(x, y2, 0.8, 0.05, '2F7FD0');
    K.line(x, 6.25, W - 0.5, 6.25, 'C9D6EA', 0.75); K.t(M.today.dot + ' 작성', x, 6.42, 13, false, '55607A'); };
  function h2top(K) { var I = root.__H2IMG; K.rect(0, 0, W, H, 'FFFFFF'); if (I) K.img(I.div, 0, 0, W, 2.9, 'H2_DIV'); K.rect(0, 2.9, W, 0.05, '1F3A68'); }
  divider = function (K, no, title) { if (!H2S) return CR0.divider(K, no, title); H2C = no + '  ' + rp(title); h2top(K); K.t(no, 0.85, 3.45, 80, false, '2F7FD0'); K.line(2.75, 3.62, 2.75, 4.85, 'C9D6EA', 0.75); var t = rp(title), L = K.w(t, 34, true) > 6.6 ? K.wrap(t, 34, true, 6.6) : [t]; K.tl(L, 3.05, 3.85, 34, true, '1F3A68', 'left', 34 * 1.2 / 72); K.line(0.85, 6.7, W - 0.85, 6.7, 'C9D6EA', 0.6); };
  closing = function (K) { if (!H2S) return CR0.closing(K); h2top(K); K.t('감사합니다', W / 2, 4.05, 30, true, '1F3A68', 'center'); K.rect(W / 2 - 0.4, 4.68, 0.8, 0.05, '2F7FD0'); };
  need = function (kind) { var a = CR0.need(kind); return H2S && !root.__H2IMG && kind !== 'xlsx' ? Promise.all([a, load('h2img.js')]) : a; };
  make = function (kind, opt) { var st = opt && opt.style || H2ST || 'h2', off = function () { H2S = false; TOP = CR0.T; }; H2S = st !== 'crt' && kind !== 'xlsx'; TOP = H2S ? 0.76 : CR0.T; H2K = []; H2N = ''; H2C = '';
    return CR0.make(kind, opt).then(function (o) { off(); if (st === 'crt' && kind !== 'xlsx') o.name = o.name.replace(/(\.[a-z]+)$/, '_갈색$1'); return o; }, function (e) { off(); throw e; }); };
  if (typeof wire === 'function') { CR0.wire = wire; wire = function () { CR0.wire(); var b = document.getElementById('rpPdf'); if (b && root.RPSTY) root.RPSTY.brown(b.parentNode, function (k, x) { H2ST = 'crt'; try { click(k, x); } finally { H2ST = ''; } }); }; }
  /* ==/H2양식== */
  root.JBRP = { make: make, save: save, click: click, build: build, need: need };
})(typeof window !== 'undefined' ? window : this);
'==/상속절감보고서==';
