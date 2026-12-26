/* 보고서 PDF 단추 : 누구나 H2, 정기홍 로그인(이 브라우저)이면 H2와 갈색 두 가지 · 로그인 상태 = 자산 흐름 그림판과 같은 로그인 */
(function (root) {
  'use strict';
  if (root.RPSTY) return;
  var D = document, H = D.documentElement, SBU = 'https://yymluuuywnoenogwdqwa.supabase.co', SBK = 'sb_publishable_c_rDxJJ4goAHG5drDOQaJg_rbivkO_0', KEY = 'sb-yymluuuywnoenogwdqwa-auth-token',
    DADH = ['75ff5802b9d9492e3beddc012f7e17bc2ed65070f8018b9cb1c3228c857ffd12', '11ecc4d445c6bcae1b6d787b85a00cfc898890dd2b81b5dea033aea53b4dcd69'], dad = false, who = '', fns = [];
  var CSS = '.rp-dad{display:none!important}html.rp-d .rp-dad{display:inline-flex!important}html.rp-d span.rp-dad{display:inline!important}html.rp-d .rp-pub{display:none!important}.rp-dadg{display:none!important}html.rp-d .rp-dadg{display:grid!important}' +
    '.rp-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:14px 0}.rp-b{font:inherit;font-size:15px;min-height:44px;padding:8px 16px;border:1px solid #CBD5E1;border-radius:8px;background:#fff;color:#1F3A68;cursor:pointer;align-items:center;justify-content:center}.rp-row>.rp-b{flex:1 1 0!important;width:auto!important;min-width:0;margin:0!important}.rp-b[data-rp=h2]{background:#1F3A68;border-color:#1F3A68;color:#fff}.rp-b[data-rp=crt]{border-color:#8E753E;color:#49342E}.rp-b:disabled{opacity:.6;cursor:default}.rp-m{flex:1 0 100%;grid-column:1/-1;text-align:center;font-size:14px;color:#55607A}.rp-m:empty{display:none}' +
    '.rp-ov{position:fixed;inset:0;z-index:9999;background:rgba(20,30,50,.45);display:flex;align-items:center;justify-content:center;padding:16px}.rp-dl{width:100%;max-width:340px;background:#fff;color:#191F28;border-radius:14px;padding:20px;font-size:16px;box-shadow:0 12px 40px rgba(0,0,0,.25)}.rp-dl h3{margin:0 0 12px;font-size:18px}.rp-dl label{display:block;margin:0 0 10px;font-size:14px}.rp-dl input{display:block;width:100%;box-sizing:border-box;margin-top:4px;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #CBD5E1;border-radius:8px}.rp-dl .rp-row{margin:14px 0 0}.rp-dl .rp-row button{flex:1}.rp-dl p{margin:10px 0 0;font-size:14px;color:#C2372C;min-height:1.3em}' +
    '@media print{.rp-row{display:none!important}}';
  function css() { if (D.getElementById('rpstyCss')) return; var s = D.createElement('style'); s.id = 'rpstyCss'; s.textContent = CSS; (D.head || H).appendChild(s); }
  css();
  function hex(b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function stored() { var t; try { t = root.localStorage.getItem(KEY); if (!t) return ''; if (t.indexOf('base64-') === 0) t = atob(t.slice(7)); t = JSON.parse(t); t = t.currentSession || t; return t && t.user && t.user.email ? String(t.user.email).trim().toLowerCase() : ''; } catch (e) { return ''; } }
  function set(v) { dad = !!v; H.classList.toggle('rp-d', dad); fns.forEach(function (f) { try { f(dad); } catch (e) {} }); }
  function check() { var e = stored(); who = e; if (!e || !(root.crypto && root.crypto.subtle)) { set(false); return Promise.resolve(false); } return root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(e)).then(function (b) { if (who === e) set(DADH.indexOf(hex(b)) >= 0); return dad; }, function () { set(false); return false; }); }
  root.addEventListener('storage', function (e) { if (!e.key || e.key === KEY) check(); });
  D.addEventListener('visibilitychange', function () { if (!D.hidden && stored() !== who) check(); });
  /* ── PDF 만들기 ── */
  var ME = (D.currentScript && D.currentScript.src) || '', BASE = root.JBRP_BASE || (ME ? ME.replace(/[^/]*$/, '') : 'lib/'), LD = {};
  function js(u) { return LD[u] || (LD[u] = new Promise(function (ok, no) { var s = D.createElement('script'); s.src = u; s.onload = function () { ok(); }; s.onerror = function () { delete LD[u]; no(new Error('파일 수신 실패, 인터넷 연결 확인 필요')); }; D.head.appendChild(s); })); }
  function save(o) { var u = URL.createObjectURL(o.blob), a = D.createElement('a'); a.href = u; a.download = o.name; a.rel = 'noopener'; D.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000); }
  var busy = false;
  function go(b) { if (busy) return; var st = b.getAttribute('data-rp') === 'crt' && dad ? 'crt' : 'h2', row = b.parentNode, m = row.querySelector('.rp-m'); if (!m) { m = D.createElement('div'); m.className = 'rp-m'; m.setAttribute('role', 'status'); row.appendChild(m); }
    busy = true; b.disabled = true; m.textContent = 'PDF 생성 중'; root.JBRP_BASE = BASE;
    return (root.CALCRP ? Promise.resolve() : js(BASE + 'calc_report.js?v=6ebd3b7d')).then(function () { return root.CALCRP.make(st); }).then(function (o) { save(o); m.textContent = '저장 완료, ' + o.name; }, function (e) { m.textContent = e && e.message || String(e); }).then(function () { busy = false; b.disabled = false; }); }
  D.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('[data-rp]'); if (b) { e.preventDefault(); go(b); } });
  function btns(x) { return '<button type="button" class="rp-b" data-rp="h2">PDF로 저장<span class="rp-dad"> · H2</span></button><button type="button" class="rp-b rp-dad" data-rp="crt">PDF로 저장 · 갈색</button>' + (x || ''); }
  function brown(box, fn) { if (!box || (box.nextElementSibling && box.nextElementSibling.classList.contains('rp-cr'))) return; var d = D.createElement('div'); d.className = 'rb-btns rp-dadg rp-cr'; d.innerHTML = '<button type="button" class="o" data-k="pdf">PDF 받기 · 갈색</button><button type="button" class="o" data-k="pptx">PPT 받기 · 갈색</button>'; d.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b && dad) fn(b.getAttribute('data-k'), b); }); box.parentNode.insertBefore(d, box.nextSibling); }
  /* ── 로그인(가입 없음) ── */
  var sb = null;
  function client() { return (root.supabase && root.supabase.createClient ? Promise.resolve() : js('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2')).then(function () { return sb || (sb = root.supabase.createClient(SBU, SBK, { auth: { persistSession: true, detectSessionInUrl: false } })); }); }
  function login() { var o = D.createElement('div'); o.className = 'rp-ov'; o.innerHTML = '<form class="rp-dl" role="dialog" aria-modal="true" aria-label="로그인"><h3>로그인</h3><label>이메일<input type="email" autocomplete="username" required></label><label>비밀번호<input type="password" autocomplete="current-password" required></label><div class="rp-row"><button type="button" class="rp-b" data-x>닫기</button><button type="submit" class="rp-b" style="background:#1F3A68;color:#fff">로그인</button></div><p role="alert"></p></form>'; D.body.appendChild(o);
    var f = o.firstChild, I = f.querySelectorAll('input'), p = f.querySelector('p'), close = function () { o.remove(); }; f.querySelector('[data-x]').onclick = close; o.addEventListener('click', function (e) { if (e.target === o) close(); }); o.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); }); I[0].focus();
    f.onsubmit = function (e) { e.preventDefault(); p.textContent = '확인 중…'; client().then(function (c) { return c.auth.signInWithPassword({ email: I[0].value.trim(), password: I[1].value }); }).then(function (r) { if (r.error) { p.textContent = /confirm/i.test(r.error.message) ? '이메일 인증 미완료, 수신 메일의 인증 링크 확인 필요' : '이메일 또는 비밀번호 불일치'; return; } check().then(close); }, function (x) { p.textContent = x && x.message || '로그인 실패'; }); }; }
  function logout() { return client().then(function (c) { return c.auth.signOut(); }).then(null, function () {}).then(function () { try { root.localStorage.removeItem(KEY); } catch (e) {} return check(); }); }
  root.RPSTY = { isDad: function () { return dad; }, user: function () { return who; }, on: function (f) { fns.push(f); f(dad); }, check: check, btns: btns, brown: brown, go: go, save: save, login: login, logout: logout };
  check();
})(window);
/* ==줄바꿈== PDF, PPT 글 줄 나누기 : 뜻이 나뉘는 자리에서 바꿈, 숫자·단위·조문 안 끊음, 괄호는 통째로, 한두 글자만 남기지 않음(글자는 안 바꿈) */
(function (root) {
  'use strict';
  if (root.KBR) return;
  var OP = /^[→⇒=+\-−–×÷*\/|·—:~<>≤≥＋]$/;
  var DEP2 = /^(이상|이하|미만|초과|이내|이후|이전|전후|안|내|뒤|후|전|때|중|간|째|만|동안|대비|기준|합계|누적|감소|증가|증감|절감|상승|하락|인상|인하|부터|까지|정도|가량|경과|적음|많음|넘게|넘는|넘음|차감|공제|가산|추가|부담|납부|한도|단위|상당)(은|는|이|가|을|를|에|의|로|도|만|과|와|부터|까지|에서|으로|임|인|한|시|분)*[,.)」]*$/;
  var DEP1 = /^(안|내|뒤|후|전|때|중|간|시|분|것|수|등|뿐|만큼|채|바|데|적|함|됨|임|대로|때문)(은|는|이|가|을|를|에|의|로|도|만|과|와|부터|까지|에서|으로|임|인)*[,.)」]*$/;
  var PRE = /^(약|총|연|월|매|각|및|또는|혹은|그|이|본|동|제|당해|해당|최대|최소|모든|위|아래|안|못|다른|같은|즉|단|다만|더|덜|꼭|첫|두|세|네|한|전|현|신|구|주|상기)$/;
  var NOGO = /(신고|재고|보고|광고|최고|참고|창고|사고|원고|잔고|국고|경고|권고|예고|측면|표면|대면|장면|반면|지면|수면|서면|전면|후면)$/;
  function word(t, i, d) { var s = i, e = i; if (d < 0) { while (s > 0 && t[s - 1] !== ' ') s--; } else { while (e < t.length && t[e] !== ' ') e++; } return t.slice(s, e); }
  function wc(a, b) {
    var A = a.replace(/[)\]」]+$/, ''), par = A !== a;
    if (/^\(?(?:\d{4}|\d{1,2})\.$/.test(a) && /^\d{1,2}\./.test(b)) return 200;
    if (/^(?:[①-⑳㉠-㉻ⓐ-ⓩ]|\d{1,2}[.)]|[가-하]\.|[-•※▪□△])$/.test(a)) return 120;
    if (/[.?!;]$/.test(a) && !/\d\.$/.test(a)) return 0;
    if (/신고,$/.test(a) && /^납부/.test(b)) return 14;
    if (/,$/.test(a)) return /^§/.test(b) && /^[(]?§/.test(a) ? 4 : 0.5;
    if (/\d[억만조천]$/.test(a) && /^\d/.test(b)) return 200;
    if (/^[①-⑳]/.test(b) && b.length < 3 && !/[§조항호\d]$/.test(a)) return 1.5;
    if (OP.test(b)) return b === ':' ? 70 : b === '—' || b === '→' || b === '⇒' ? 2 : b === '=' ? 4 : b === '/' || b === '|' ? 6 : 3.5;
    if (OP.test(a)) return a === ':' ? 6 : a === '—' ? 8 : a === '/' || a === '|' ? 3 : a === '=' ? 9 : 26;
    if (/^[)\]」,.%]/.test(b)) return 150;
    if (/(?:^|[(「])§?[\d,.~]+$/.test(A) && /^(?:[가-힣]{1,2}|%|원|㎡)/.test(b) && b.length <= 4) return 60;
    if (/\d[^\s\d]{0,3}$/.test(A) && DEP2.test(b)) return 60;
    if (PRE.test(a)) return 45;
    if (/^(및|또는|혹은|그리고|다만|단)$/.test(b)) return 3;
    if (DEP1.test(b)) return 42;
    if (/(법|령|규칙|규정|조특법|통칙)$/.test(A) && /^(§|제\d|\d|시행령|부칙)/.test(b)) return 45;
    if (/(§[^\s]*|[조항호])$/.test(A) && /^(§|제\d|\d+[조항호]|[①-⑳])/.test(b)) return 40;
    if (/^(없|있|않|아니|아님|못)/.test(b)) return 30;
    if (/^(경우|기준|대비|이상|이하|미만|초과|이내|이후|이전|합계)/.test(b)) return 20;
    if (par) return 5;
    if (A.length > 1 && !NOGO.test(A)) {
      if (/(하면|이면|으면|되면|라면|하고|되고|이고|하며|되며|이며|으며|지만|으나|므로|하여|되어|어서|아서|는데|거나|려면|도록|로서|면서|해도|니까)$/.test(A)) return 1.5;
      if (/(면|고|며)$/.test(A)) return 3;
      if (/(의|한|된|할|될|하는|되는|있는|없는|받은|던)$/.test(A)) return 16;
      if (/[은는]$/.test(A)) return 4;
      if (/(에서|에게|부터|까지|으로|로)$/.test(A)) return 6;
      if (/[을를]$/.test(A)) return 9;
      if (/[이가에와과도]$/.test(A)) return 8;
      if (/(시|때|후|전)$/.test(A) && A.length > 2) return 5;
    }
    return /^[\d△]/.test(b) ? 17 : 12;
  }
  function groups(t) { var S = [], G = [], C = { ')': '(', ']': '[', '」': '「', '）': '（' }; for (var i = 0; i < t.length; i++) { var c = t[i]; if ('([「（'.indexOf(c) >= 0) S.push([c, i]); else if (C[c]) { for (var k = S.length - 1; k >= 0; k--) if (S[k][0] === C[c]) { G.push({ s: S[k][1], e: i, q: c === '」' }); S.length = k; break; } } } return G; }
  /* t = 한 문단, cw = 글자 폭, W = 칸 폭, N = 최대 줄 수 → [[처음, 끝)…] */
  function core(t, cw, W, N) {
    var n = t.length, X = [0], i, k, j; for (i = 0; i < n; i++) X.push(X[i] + cw[i]);
    var G = groups(t); G.forEach(function (g) { g.fit = X[g.e + 1] - X[g.s] <= W; g.mid = g.e - g.s <= 12 && /^\s?[가-힣A-Za-z\d]/.test(t.slice(g.e + 1)); g.sm = g.e - g.s <= 5 || /^[(\[][\d,.%~\s억만원년개월+−△-]*[)\]]$/.test(t.slice(g.s, g.e + 1)); });
    var inG = function (p) { var c = 0; G.forEach(function (g) { if (p > g.s && p <= g.e) c = Math.max(c, g.q ? (g.fit ? 18 : 6) : g.fit ? (g.e - g.s < 0.6 * n ? 32 : 14) : 5); }); return c; };
    var gAt = {}; G.forEach(function (g) { if (!g.q) gAt[g.s] = g; });
    var P = [{ a: 0, b: 0, c: 0 }], add = function (a, b, c) { P.push({ a: a, b: b, c: c + inG(b) }); };
    for (i = 1; i < n; i++) { var c = t[i], p = t[i - 1];
      if (c === ' ') { if (p === ' ') continue; var e = i; while (e < n && t[e] === ' ') e++; if (e >= n) break;
        if (gAt[e]) add(i, e, gAt[e].sm ? 10 : OP.test(p) ? 9 : gAt[e].mid ? 8 : 1); else { var a = word(t, i, -1), b = word(t, e, 1); add(i, e, wc(a, b)); } i = e; continue; }
      if (p === ' ') continue;
      if (gAt[i] && '([「→=+×'.indexOf(p) < 0) add(i, i, /[A-Za-z]/.test(p) ? 60 : gAt[i].sm ? 28 : /\d$/.test(p) ? 6 : gAt[i].mid ? 9 : 2);
      else if (p === ',' && !/\d/.test(c)) add(i, i, 1);
      else if (c === '→') add(i, i, 5); else if (/[→=+×÷·\/]/.test(p) && !/\d/.test(c)) add(i, i, 14); else if (p === '/' || p === '~') add(i, i, 40);
    }
    P.push({ a: n, b: n, c: 0 });
    /* 한 덩이가 칸보다 길면 글자 단위 자리를 넣음 */
    var Q = [P[0]]; for (i = 1; i < P.length; i++) { var s0 = P[i - 1].b, e0 = P[i].a; if (X[e0] - X[s0] > W) for (j = s0 + 1; j < e0; j++) { var u = t[j - 1], v = t[j]; Q.push({ a: j, b: j, c: /[\d,.]/.test(u) && /[\d,.%]/.test(v) || /[A-Za-z]/.test(u) && /[A-Za-z]/.test(v) ? 400 : /제/.test(u) && /\d/.test(v) || /\d/.test(u) && /[조항호년월일억만원]/.test(v) ? 330 : /조/.test(u) && /의\d/.test(t.slice(j, j + 2)) ? 260 : /[,.)」%]/.test(v) || /[(「§]/.test(u) ? 220 : (/^(?:주택|토지|건물|부동산|세액|세율|공제|법인|가액|재산|증여|상속|양도|취득|시행령|시행규칙|계산|비율|요건|감면|특례|신고|납부)/.test(t.slice(j, e0)) ? 70 : 100) + (j - s0 < 2 || e0 - j < 2 ? 60 : 0) }); } Q.push(P[i]); }
    P = Q; var m = P.length, INF = 1e9, lc = function (x, y, last) { var w = X[y] - X[x]; if (w > W) return w - W < 1e-9 ? 0 : INF; if (last) { var z = t.slice(x, y).replace(/\s/g, '').length, r = w / W; return z <= 3 ? 25 : r < 0.1 ? 18 : r < 0.18 ? 7 : 0; } var s = (W - w) / W, z2 = 0; G.forEach(function (g) { if (!g.fit && !g.q && g.s > x && g.s < y && y <= g.e) z2 = 11; }); return 12 * s * s + (s > 0.5 ? 24 * (s - 0.5) : 0) + z2; };
    for (;; N++) { var F = [[]], B = [[]]; for (i = 0; i < m; i++) F[0][i] = i ? INF : 0; var best = INF, bk = 0;
      for (k = 1; k <= N; k++) { F[k] = []; B[k] = []; for (j = 0; j < m; j++) { F[k][j] = INF; if (!j) continue; for (i = j - 1; i >= 0; i--) { if (X[P[j].a] - X[P[i].b] > W + 1e-9) break; if (F[k - 1][i] >= INF) continue; var cs = F[k - 1][i] + lc(P[i].b, P[j].a, j === m - 1) + P[j].c; if (cs < F[k][j]) { F[k][j] = cs; B[k][j] = i; } } }
        if (F[k][m - 1] + (k - 1) * 0.01 < best) { best = F[k][m - 1] + (k - 1) * 0.01; bk = k; } }
      if (best < INF || N > n) break; }
    if (best >= INF) return null;
    var R = []; j = m - 1; for (k = bk; k > 0; k--) { i = B[k][j]; R.unshift([P[i].b, P[j].a]); j = i; }
    R.cost = best; return R;
  }
  var WM = root.WeakMap ? new root.WeakMap() : null;
  function cwOf(K, t, fs, b) { var M = WM && WM.get(K); if (!M) { M = {}; if (WM) WM.set(K, M); } var key = fs + (b ? 'b' : 'r'), C = M[key] || (M[key] = {}), o = []; for (var i = 0; i < t.length; i++) { var c = t[i]; if (C[c] == null) C[c] = K.w(c, fs, b); o.push(C[c]); } return o; }
  function log(t, w, a, b) { if (root.__KBRLOG) root.__KBRLOG.push({ t: t, w: w, a: a, b: b }); }
  /* K.wrap 갈음 : old = 원래 함수. 줄 수는 원래보다 늘리지 않음(K.kbrMore 면 괄호를 지키려고 한 줄까지 더) */
  function wrap(K, old, t, fs, b, w) {
    t = String(t == null ? '' : t); if (t.indexOf('\n') >= 0) { var o = []; t.split('\n').forEach(function (p) { if (p.trim()) o = o.concat(wrap(K, old, p, fs, b, w)); }); return o.length ? o : ['']; }
    var L = old.call(K, t, fs, b, w); if (L.length < 2) return L;
    try { var s = t.replace(/\s+/g, ' ').trim(), cw = cwOf(K, s, fs, b), R = core(s, cw, w + 0.02, L.length); if (R && K.kbrMore && R.cost > 18) { var R2 = core(s, cw, w + 0.02, L.length + 1); if (R2 && R2.cost + 12 < R.cost) R = R2; }
      if (!R) return L; var N = R.map(function (q) { return s.slice(q[0], q[1]); }); if (N.join('').replace(/\s/g, '') !== s.replace(/\s/g, '')) return L; log(s, w, L, N); return N; } catch (e) { return L; } }
  /* 색, 굵기가 섞인 글 : runs = [{t, b, col}] → [[{t, b, col}…]…] · max = 원래 줄 수 */
  function runs(K, R, fs, w, max, allB) {
    var s = '', own = [], cw = []; R.forEach(function (r, i) { var t = String(r.t == null ? '' : r.t).replace(/\s+/g, ' '); if (!t) return; if (/ $/.test(s) && t[0] === ' ') t = t.slice(1); if (!s) t = t.replace(/^ /, ''); cw = cw.concat(cwOf(K, t, fs, allB || !!r.b)); for (var k = 0; k < t.length; k++) own.push(i); s += t; });
    if (!s) return null; var Q = core(s, cw, w, max || 1); if (!Q) return null; log(s, w, null, Q.map(function (q) { return s.slice(q[0], q[1]); }));
    return Q.map(function (q) { var L = []; for (var i = q[0]; i < q[1]; i++) { var z = L[L.length - 1]; if (z && z.i === own[i]) z.t += s[i]; else L.push({ i: own[i], t: s[i], b: allB || !!R[own[i]].b, col: R[own[i]].col }); } L.forEach(function (z) { delete z.i; }); return L; }); }
  function patch(P) { if (!P || P.__kbr) return; P.__kbr = 1; var old = P.wrap; P.wrap = function (t, fs, b, w) { return wrap(this, old, t, fs, b, w); }; }
  /* 이미 나눈 줄 lines 를 같은 줄 수 안에서 다시 나눔(안 되면 그대로) */
  function fix(K, R, fs, w, lines, allB) { if (!lines || lines.length < 2) return lines; try { var q = runs(K, R, fs, w, lines.length, allB); return q && q.length <= lines.length ? q : lines; } catch (e) { return lines; } }
  /* doc.splitTextToSize 갈음(w = doc 단위) */
  function split(doc, t, w, L) { if (!L || L.length < 2 || /\n/.test(t)) return L; try { var s = String(t).replace(/\s+/g, ' ').trim(), C = {}, cw = s.split('').map(function (c) { return C[c] == null ? (C[c] = doc.getTextWidth(c)) : C[c]; }), R = core(s, cw, w + 1e-6, L.length); return R && R.length <= L.length ? R.map(function (q) { return s.slice(q[0], q[1]); }) : L; } catch (e) { return L; } }
  root.KBR = { fix: fix, split: split, core: core, wrap: wrap, runs: runs, patch: patch };
})(typeof window !== 'undefined' ? window : this);
/* ==/줄바꿈== */
