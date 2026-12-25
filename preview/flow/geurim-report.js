'==그림판보고서==';
/* 자산 흐름 그림판 → 크레탑 보고서 양식2(A4 가로) PDF, PPT + 근거 엑셀 (2026-12-20 · 일꾼 그림판크레탑덱 · 아빠 「응」)
   - 틀 = 기획팀/전략양식/_결과B/보고서출력.js 그리기 부품 사본(크레탑분석자료_v2.html 양식2 수치) · 그 파일은 안 바꿈
   - 숫자 = 화면 계산 결과(window.__GM.report()) 그대로, 새 계산 없음 · 날짜 = 기한 규칙(전략양식/_새쪽3/새쪽.js 사본)
   - 구성 : 표지 → 목차 → 01 핵심 요약 → 02 현황 → 03 상속세 → 04 이전 플랜 비교 → 05 신규 취득 비교 → 06 실행 일정 → (부록 켜면 07) → 감사합니다
   - 회사 이름 = 공개판 빈 글자 · 앱 사본 = 자산흐름_앱사본.js 가 RP_BRAND 줄을 채움
   - 시험 진입점 : GMRP.make('pdf'|'pptx'|'xlsx', {apx}) → Promise {name, blob, info, nums} */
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
    var Q = [P[0]]; for (i = 1; i < P.length; i++) { var s0 = P[i - 1].b, e0 = P[i].a; if (X[e0] - X[s0] > W) for (j = s0 + 1; j < e0; j++) { var u = t[j - 1], v = t[j]; Q.push({ a: j, b: j, c: /[\d,.]/.test(u) && /[\d,.%]/.test(v) || /[A-Za-z]/.test(u) && /[A-Za-z]/.test(v) ? 300 : /[,.)」%]/.test(v) || /[(「§]/.test(u) ? 220 : 100 }); } Q.push(P[i]); }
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
(function (root) {
  'use strict';
  if (root.GMRP) return;
  var RP_BRAND = '', RP_FOOT = '';   /* ==RP_BRAND== 공개판 = 빈 글자(회사 이름 0) · 앱 사본 = 자산흐름_앱사본.js 가 채움 */
  var RP_FO = '', RP_MAIL = '';   /* ==RP_FO== */
  var BW = [
    [/사는 사람, 나가는 길/g, '취득 주체, 처분 방법'], [/사는 사람별/g, '취득 주체별'], [/나가는 길/g, '처분 방법'], [/사지 않음/g, '미취득'], [/사는 사람 /g, '취득자 '], [/무엇을 내나/g, '세목'], [/왜 이때/g, '근거'], [/세금 합계/g, '세액 합계'], [/양도 때/g, '처분 시'], [/쓸 수 있는 돈/g, '가용 자금'], [/나눠 냄/g, '분납'], [/낼 세금/g, '납부세액'],   /* 2026-12-25 요청 「무엇을 내나, 나가는길 이런건다 빼야지」 */
    /* 방법 이름 부연 빼기(2026-12-20 아빠 「증여·양도 병행 → 자녀법인」「저가양도 → 자녀」 · 비율, 조건은 표, 본문에 · 기준표 E2) */
    [/증여 [\d.]+% \+ 양도 [\d.]+% →/g, '증여, 양도 병행 →'], [/(증여[·,] ?양도 병행 → [가-힣]+)\s*\((최적 ?비율|최적비율)\)/g, '$1'], [/저가양도\s*\(시가 [\d.]+%\)/g, '저가양도'],
    [/비상장주식 평가 시뮬레이터/g, '상증법 보충적 평가'], [/동일 시뮬레이터 재계산/g, '동일 조건 재계산'], [/시뮬레이터/g, '계산'],   /* 2026-12-14 보고서검사 ⑤내부출처(「시뮬레이터」 = 내부 도구 이름) */
    
    /* 앞에 둘 것(뒤 일반 규칙보다 먼저 · 2026-12-14 건물처분 견본 눈 점검) */
    [/\(보수, 기획팀 §[\d.]+\)/g, '(보수적 적용)'], [/,?\s*기획팀 §[\d.]+/g, ''], [/팔지 않으면 안 냄/g, '미처분 시 미납부'], [/부채로 안 봄/g, '부채 불인정'], [/세금 뺀/g, '세액 차감'], [/건물을 양도 시/g, '건물 양도 시'],
    [/모자라면 빌리면 대출 금리로/g, '부족분 차입 시 대출 금리 부담'], [/모자라 빌리면 대출 금리로/g, '부족분 차입 시 대출 금리 부담'], [/부모 대신 내면 그 자금도 증여\(다시 증여(세)?\)/g, '부모 대납 시 대납액 증여(재차증여)'], [/그 자금도 증여\(다시 증여(세)?\)/g, '대납액 증여(재차증여)'],
    
    [/검토 재산 귀속 상속세/g, '검토 재산 증가분 상속세'], [/검토 재산분/g, '검토 재산 증가분'], [/다른 상속재산분 세액/g, '검토 재산 제외 시 상속세'],   /* 2026-12-14 아빠 「검토재산 귀속 상속세가 무슨 뜻이야」 */
    [/가진 자금/g, '보유 자금'], [/지금까지/g, '현재까지'], [/받은 가액/g, '취득가액'], [/취득세 냄/g, '취득세 납부'], [/가족 안 이동이라/g, '가족 내 이동으로'], [/증명할 수 있음/g, '증명 가능'], [/한 사람 단독/g, '1인 단독'],
    [/(\d+)년 안으로/g, '$1년 이내로'], [/이내으로/g, '이내로'], [/하루라도 넘기면/g, '1일이라도 초과 시'], [/자녀 쪽 주주는/g, '자녀 주주 참여 ='], [/ 길\)/g, ' 방안)'], [/자녀 받은 건물/g, '자녀 수증 건물'], [/팔지 않음/g, '미양도'],
    [/과 큰 쪽/g, ' 중 큰 금액'], [/큰 쪽/g, '큰 가액'], [/많은 쪽/g, '큰 가액'], [/같게 설립/g, '동액 설립'], [/새 법인/g, '신설 법인'], [/과세 안 됨/g, '과세 제외'], [/모름/g, '미확인'], [/(?<!기)본값/g, '본가액'],
    [/가족 손에 남는 금액/g, '가족 순재산'], [/가족 손/g, '가족 순재산'], [/자녀 손/g, '자녀 순재산'], [/개인 손 현금/g, '개인 보유 현금'], [/손에 남는/g, '귀속되는'], [/손에 쥐는 돈/g, '세후 수령액'],
    [/그대로 두면/g, '현행 유지 시'], [/계속 보유 후 상속/g, '계속 보유 후 상속'], [/세금 덜 내고/g, '세부담 감소'], [/세금은 /g, '세부담은 '], [/더 남음/g, '순재산 증가'], [/더 많음/g, '증가'], [/더 적음/g, '감소'],
    [/까닭/g, '사유'], [/가정 바꿔 보기/g, '민감도'], [/바꿔 보기/g, '민감도'], [/1등 같음/g, '1순위 동일'], [/1등 바뀜/g, '1순위 변동'], [/1등/g, '1순위'], [/판 집/g, '양도 주택'], [/살 집/g, '취득 주택'], [/파는 집/g, '양도 주택'], [/사는 집/g, '거주 주택'],
    [/누가/g, '담당'], [/언제까지/g, '기한'], [/다음 할 일/g, '후속 조치'], [/할 일/g, '실행 사항'], [/확인할 정보/g, '확인 사항'], [/우리 /g, 'FO '],
    [/지금 실행/g, '현재 실행'], [/지금 시세/g, '현재 시세'], [/지금 양도/g, '즉시 양도'], [/지금 /g, '현재 '], [/지금$/g, '현재'],
    [/못 받을 때/g, '미적용 시'], [/안 받을 때/g, '미적용 시'], [/받을 때/g, '수령 시'], [/(?<![가-힣])팔 때/g, '양도 시'], [/(?<![가-힣])살 때/g, '취득 시'], [/(?<![가-힣])낼 때/g, '납부 시'], [/할 때/g, ' 시'], [/될 때/g, ' 시'], [/([가-힣]) 때(?=[ ,)]|$)/g, '$1 시'],
    [/받는 돈/g, '수령분'], [/낼 돈/g, '납부 재원'], [/다른 돈/g, '별도 재원'], [/(?<!목)돈/g, '자금'],
    [/몫/g, '분'], [/반영 뒤 값/g, '반영 후 가액'], [/(?<!기)([가-힣])값(?=[ ,)]|$)/g, '$1가액'], [/ 값(?=[ ,)]|$)/g, ' 가액'],
    [/다시 셈/g, '재계산'], [/다시 뽑음/g, '재작성'], [/다시 정리/g, '재정리'], [/되파는/g, '재양도'], [/껍데기/g, '형식상'], [/어림/g, '추정'],
    [/해마다/g, '매년'], [/매달 /g, '매월 '], [/(\d+)년 뒤/g, '$1년 후'], [/([가-힣]) 뒤(?=[ ,)]|$)/g, '$1 후'], [/(\d+)년 끝/g, '$1년 후'], [/(\d+)년 안/g, '$1년 이내'], [/ 안으로/g, ' 이내로'],
    [/모름/g, '미확인'], [/모르면/g, '미확인 시'], [/넣음/g, '반영'], [/안 넣음/g, '미반영'], [/넣은 비용/g, '반영 비용'], [/엔진에 없음/g, '계산 제외'], [/계산 안 함/g, '계산 제외'], [/뺌/g, '차감'],
    [/특례 밖/g, '특례 외'], [/별표 밖/g, '별표 외'], [/밖으로 /g, '외부로 '], [/비중만큼/g, '비중 상당'], [/그만큼 줄어/g, '동일 금액 감소'], [/택하면/g, '선택 시'], [/고르는 기준/g, '선정 기준'],
    [/이득/g, '유리'], [/손해/g, '불리'], [/쌈/g, '저렴'], [/갈림/g, '구분'], [/갈리는/g, '구분되는'], [/걸리나/g, '해당 여부'], [/빠지는/g, '제외되는'],
    [/부모가 /g, '부모 '], [/자녀가 /g, '자녀 '], [/법인이 /g, '법인 '],
    /* 2026-12-14 건물처분 견본 엄격 검사에서 걸린 구어 */
    [/있으면 ([가-힣]+) 세율이 올라감/g, '존재 시 $1 적용 세율 상승'], [/세율이 올라감/g, '적용 세율 상승'], [/늘어나는 보험료/g, '보험료 증가분'], [/(\S+) 넘으면/g, '$1 초과 시'],
    [/증명 있으면/g, '증명 시'], [/없으면 전부/g, '미증명 시 전부'], [/않으면 안 냄/g, '미처분 시 미납부'], [/([가-힣]+) 탭과 같음/g, '$1 탭과 동일'], [/과 같음/g, '과 동일'], [/와 같음/g, '와 동일'],
    [/모자라면 빌리면 대출 금리로/g, '부족분 차입 시 대출 금리 부담'], [/부모 대신 내면 그 자금도 증여\(다시 증여\)/g, '부모 대납 시 대납액 증여(재차증여)'], [/대신 내면/g, '대납 시'],
    [/세금 ([\d.,]+억원?) 덜 내고/g, '세액 $1 절감,'], [/덜 내고/g, '절감,'], [/가족에게 ([\d.,]+억원?) 순재산 증가/g, '가족 순재산 $1 증가'], [/① 계속 보유보다/g, '① 보유 후 상속 대비'], [/보다 /g, ' 대비 '],
    [/남은 채무/g, '잔존 채무'], [/남은 대출/g, '잔존 대출'], [/있으면 /g, '존재 시 '], [/없으면 /g, '부존재 시 '], [/않으면 /g, '미이행 시 '], [/이면 /g, '인 경우 '], [/(하|되)면 /g, '$1는 경우 '],
    [/세운다고 봄/g, '설립 가정'], [/안 됨/g, '불가'], [/안 냄/g, '미납부'], [/올라감/g, '상승'], [/내려감/g, '하락'], [/줄어듦/g, '감소'], [/늘어남/g, '증가'], [/할인 없음/g, '할인 미적용'],
    /* 2026-12-14 아빠 「엔진」 = 내부 도구 말 → 보고서 용어(기준표 ⑤내부출처) · 원문 글을 고치고 남은 것 = 여기서 */
    [/동일 엔진 재계산/g, '동일 조건 재계산'], [/엔진 연도별 결과 첫\s?해/g, '연도별 계산 결과 첫해'], [/엔진 연도별 합계/g, '연도별 계산 합계'], [/비상장평가 엔진/g, '상증법 보충적 평가'],
    [/\s*\(?\s*03_시뮬레이터_HTML\/엔진\/?\s*\)?/g, ''], [/[A-Za-z0-9가-힣]+_엔진(\.js)?/g, '계산'], [/엔진/g, '계산']
  ];
  var SYM = { '✗': '×', 'ℹ': '※', '└': '-', '▶': '→', '『': '「', '』': '」', '●': '•', '◎': '○', '□': '■', '％': '%', '✔': '✓', '❌': '×', '✅': '✓', '⬆': '↑', '⬇': '↓', ' ': ' ' };
  function tx(t) {
    t = String(t == null ? '' : t);
    t = t.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '').replace(/[️​]/g, '');
    t = t.replace(/[✗ℹ└▶『』●◎□％✔❌✅⬆⬇ ]/g, function (c) { return SYM[c] || c; });
    t = t.replace(/\s*—\s*정본 필요\(([^)]*)\)/g, ' — 가정(실제 가액 확인 대상 : $1)').replace(/정본 필요\s*=\s*/g, '가정, 확인 대상 = ').replace(/정본 필요/g, '가정(확인 대상)');
    t = t.replace(/\s*[·∙ㆍ]\s*/g, ', ').replace(/,\s*,/g, ',').replace(/[ \t]{2,}/g, ' ');
    return t.trim();
  }
  function rp(t) { t = tx(t); BW.forEach(function (b) { t = t.replace(b[0], b[1]); });
    t = t.replace(/(\d{1,3}(?:,\d{3}){2,})\s*원/g, function (m0, d) { var v = +d.replace(/,/g, ''); return v >= 1e8 ? ek(v) : m0; });   /* 1억 이상 원 단위 글 → 억원(기준표 N1) */
    t = t.replace(/(\d[\d,]*\.\d{2,})억/g, function (m0, d) { return (Math.round(+d.replace(/,/g, '') * 10) / 10).toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '억'; });   /* 화면 글 속 억 = 소수 1자리(2026-12-20 기준표 N1) */
    return t.replace(/(억원|만원|\d원)를/g, '$1을').replace(/\s{2,}/g, ' ').trim(); }   /* 보고서 글 = tx + 바꿈 표 */
  /* 금액 꼴 = 크레탑 「12.34억원」 꼴 · 자리 맞춤은 화면과 같게 반올림(화면 18.39억 = 보고서 18.39억원) */
  /* 2026-12-14 아빠 ⚠1 「1번」 — 음수 금액 = △(세무 서식 · 증가분 상속세 음수 그대로 표기) */
  function ek(v) { if (v == null || !isFinite(v)) return '—'; var a = Math.abs(v), sg = v < 0 ? '△' : '';
    if (a >= 1e8) return sg + (Math.round(a / 1e7) / 10).toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '억원';   /* 2026-12-20 아빠 「덱 전체 억 금액 소수 1자리」(기준표 N1) */
    if (a >= 1e4) return sg + Math.round(a / 1e4).toLocaleString('ko-KR') + '만원';
    return sg + Math.round(a).toLocaleString('ko-KR') + '원'; }
  function ekd(v) { if (v == null || !isFinite(v)) return '—'; return (v > 0 ? '+' : v < 0 ? '△' : '') + ek(Math.abs(v)); }   /* 증감(감소 = △) */
  function pc(v, d) { if (v == null || !isFinite(v)) return '—'; var x = v <= 1.0000001 && v >= -1 ? v * 100 : v; return (Math.round(x * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)).toLocaleString('ko-KR') + '%'; }
  function won(v) { return Math.round(v).toLocaleString('ko-KR') + '원'; }
  /* ══ 그리기 부품 — 크레탑분석자료_v2.html 양식2(골드) 수치 그대로 : RdK, rdTable, rdNote, rdKpi, rdConcl, rdVFlow, rdExChap, rdChrome, rdFoot, rdCover, rdDivider, rdClosing ══ */
  var W = 10.833, H = 7.5, TOP = 1.02, BOT = 6.95, X0 = 0.42, CW = 10.0, BAND = 0.88;
  /* H2 내용 쪽 틀(2026-12-23 아빠 「디자인 시안은 2번 좋네 내용 슬라이드도 2번에 맞게 한번 좀더 세부적으로 수정해보자」 · 일꾼 그림판H2내용세부)
     - 웹 디자인 + H2 일 때만 : 쪽 머리(보고서·장 이름 | 쪽 번호, 얇은 괘선) → 분류 이름 → 맨 위 결론 한 줄(헤드라인) → 남색 괘선 → 왼쪽 핵심 숫자 띠(KFW) + 오른쪽 본문 → 아래 출처·가정 한 줄
     - 본문 폭 = geo(1) 이 X0, CW, BOT 를 바꿈(부품이 그 폭으로 다시 잼 · 숫자, 글 그대로) · 끝나면 geo(0) 으로 크레탑 값 되돌림 */
  var HX = 0.42, HW = 10.0, KFW = 1.85, H2ON = false, G0 = { X0: X0, CW: CW, TOP: TOP, BOT: BOT };
  function geo(on) { H2ON = !!on; if (on) { X0 = HX + KFW + 0.25; CW = HX + HW - X0; BOT = 6.74; } else { X0 = G0.X0; CW = G0.CW; TOP = G0.TOP; BOT = G0.BOT; } }
  function bodyTop(c) { return c && c.h2 ? c.top : TOP + (c ? c.h : 0.46) + 0.18; }
  var RDC = { ink: '49342E', ink2: '49342E' /* 2026-12-14 보고서검사 ⑪색가짓수 — 종전 5A3E33(ink 와 비슷한 갈색) 합침 */, gold: '8E753E', mid: 'B09250', hi: 'F0E8D8', line: 'D9C3A5', panel: 'F7F4EE', body: '404040', sub: '6B635A', bar2: '9C8577', w: 'FFFFFF', red: 'B0413E', lt: 'F0E8D8', foot: '8F8577', em: '8E753E' /* 4차 : 종전 9C7F3F(gold 와 비슷한 금색) 합침 — 붉은 9B2226 더해 색 가짓수 16 안으로 */, muted: '8F8577', redBg: 'F7EDEB', hot: '9B2226' };
  /* 2026-12-21 아빠 「Pdf원래대로돌리고 강조할 곳만 한정적으로 붉은색을 쓰라고」(기준표 E5 · 4차) : 색은 2차 전 판(금색 장식, 짙은 글자)으로 되돌림 · 붉은색 hot(9B2226) 하나만 = ① 결론 줄 「 / 」 뒤 결론 글자 ② 최종 납부할 세액(폭포 마지막 막대, 그 금액 글자, 범례 「납부세액」) ③ 시점별 비교표 열마다 최선 칸 — 그 밖(차감 막대·글자, △, 띠, 무늬, 화살표, 간지)은 원래 색 */
  var FB = '프리젠테이션 7 Bold', FR = '프리젠테이션 4 Regular';
  /* 웹 디자인 양식(2026-12-23 아빠 「지금 웹디자인에 맞게 pdf출력할수 있도록」) : 같은 쪽·같은 숫자 · 그리는 색만 바꿈표(WEBC)로 화면 유리 색(차가운 서리 바탕, 남색 한 계열, 강조 하늘청 2F7FD0, 위험 빨강 C2372C)으로 · 머리, 표지, 간지, 맺음 = 유리 판 · THEME = 'crt'(크레탑 양식2 그대로) | 'web' */
  var THEME = 'crt', MINF = 12;   /* MINF = 글자 하한(기본 12 · 납부 타임테이블 칸 안 숫자만 좁을 때 10 — 2026-12-23 아빠 「글씨를 줄이든」) */
  var WEBC = { '49342E': '1F3A68', '8E753E': '2F7FD0', 'B09250': '3E68A6', 'F0E8D8': 'E3EAF6', 'D9C3A5': 'C9D6EA', 'F7F4EE': 'F3F6FB', '404040': '2A344A', '6B635A': '55607A', '9C8577': '8E9DB6', 'B0413E': 'C2372C', '8F8577': '55607A', 'F7EDEB': 'F8E3E0', '9B2226': '2F7FD0', 'EDE6DA': 'E3EAF6', '7C8C99': '4D6280', 'F1F3F5': 'EEF3FA', 'BBA593': 'C9D6EA', '513528': '1F3A68', '5A3E33': '1F3A68' };
  function cm(c) { if (!c || THEME !== 'web') return c; var k = String(c).replace('#', '').toUpperCase(); return WEBC[k] || k; }
  function K_(doc, IN, setF) { this.doc = doc; this.IN = IN; this.setF = setF; }
  K_.prototype.w = function (t, fs, b) { this.setF(!!b, fs, '000000'); return this.doc.getTextWidth(String(t == null ? '' : t)) / this.IN; };
  /* 줄 나눔(2026-12-24 아빠 「30년 후 같은 것도 다음줄에 한칸띄고 후 라니까 별로 … 쉼표로 문장 줄로 넘기는것도 괜찮은거 같아」 · 기준표 L 규칙)
     ① 띄어쓰기 단위로 채우되 2글자 이하 낱말(후, 전, 내, 대비 등)은 앞말에 붙여 홀로 넘어가지 않게
     ② 줄이 넘칠 때 그 줄 안 쉼표가 줄 폭 55% 넘는 자리에 있으면 쉼표 뒤에서 끊음 · ③ 한 낱말이 폭보다 길면 글자 단위 */
  /* 줄 나눔 붙임(2026-12-25 요청 「어색한 줄바뀜」) : 짧은 괄호 묶음 「상속(자녀 주식 그대로)」, 「자녀 1」의 번호는 한 덩어리로 · 덩어리 폭 = 줄 폭 60% 안일 때만 */
  function noLaw(t) { return String(t).replace(/(?:[가-힣]+(?:법|령)(?: 시행령| 시행규칙)?\s*)?§\s?\d+(?:의\d+)?(?:\d+호)?(?:[①-⑳](?:\d+(?:의\d+)?호?)?(?:[가-힣]목)?)*/g, '').replace(/\(\s*(?:,\s*)+/g, '(').replace(/(?:,\s*)+\)/g, ')').replace(/,\s*(?:,\s*)+/g, ', ').replace(/\(\s+/g, '(').replace(/\(\s*\)/g, '').replace(/\s+\)/g, ')').replace(/ {2,}/g, ' ').trim(); }   /* 2026-12-25 고객 보고서 조문 번호 뺌(요청규칙 B89) */
  function glueP(wd, W, w) { var o = [];
    for (var i = 0; i < wd.length; i++) { var x = wd[i], L = o.length ? o[o.length - 1] : null;
      if (L != null && /^\d{1,2}[,)]?$/.test(x) && /[가-힣]$/.test(L) && W(L + ' ' + x) <= w * 0.6) { o[o.length - 1] = L + ' ' + x; continue; }
      var bal = (x.match(/\(/g) || []).length - (x.match(/\)/g) || []).length;
      if (bal > 0) { var j = i, c = x; while (bal > 0 && j + 1 < wd.length && j - i < 5) { j++; c += ' ' + wd[j]; bal += (wd[j].match(/\(/g) || []).length - (wd[j].match(/\)/g) || []).length; }
        if (bal <= 0 && j > i && W(c) <= w) { o.push(c); i = j; continue; } }
      o.push(x); }
    return o; }
  K_.prototype.wrap = function (t, fs, b, w) {
    var K = this, out = []; K.setF(!!b, fs, '000000');
    var W = function (x) { return K.w(x, fs, b); };
    String(t == null ? '' : t).split('\n').forEach(function (p) {
      if (!p.trim()) return;
      var raw = p.split(' '), wd = [];
      raw.forEach(function (x) { if (!x) return; var y = x.replace(/[,.)]$/, ''); if (wd.length && /^[가-힣]+$/.test(y) && (y.length === 1 || /^(대비|이상|이하|미만|초과|감소|증가|절감|기준|합계|누적|상승)$/.test(y)) && !/[,)]$/.test(wd[wd.length - 1]) && W(wd[wd.length - 1] + ' ' + x) <= w * 0.5) wd[wd.length - 1] += ' ' + x; else wd.push(x); });
      wd = glueP(wd, W, w);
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
  K_.prototype.dash = function (x, y, w, h, line) { var d = this.doc, I = this.IN; line = cm(line); if (typeof d.setLineDashPattern === 'function') { d.setDrawColor('#' + line); d.setLineWidth(0.9); d.setLineDashPattern([3, 2], 0); d.rect(x * I, y * I, w * I, h * I, 'S'); d.setLineDashPattern([], 0); } else this.rect(x, y, w, h, null, line, 0.9); };
  K_.prototype.line = function (x1, y1, x2, y2, col, lw) { var d = this.doc, I = this.IN; col = cm(col); d.setDrawColor('#' + col); d.setLineWidth(lw || 0.75); d.line(x1 * I, y1 * I, x2 * I, y2 * I); };
  K_.prototype.poly = function (P, col) { var F = root.__RPFOV; if (F) F.FOV.pdf(this.doc, [{ c: cm(col), p: P }], this.IN); };
  /* 둥근 상자(웹 디자인 유리 판) : op = 채움 불투명도 · PPT = PDoc.rrect */
  K_.prototype.rr = function (x, y, w, h, r, fill, line, lw, op) { var d = this.doc, I = this.IN; fill = cm(fill); line = cm(line); if (typeof d.rrect === 'function') { d.rrect(x, y, w, h, r, fill, line, lw, op); return; }
    try { var tr = op != null && op < 1; if (tr) d.setGState(new d.GState({ opacity: op })); if (fill) d.setFillColor('#' + fill); if (line) { d.setDrawColor('#' + line); d.setLineWidth(lw || 0.75); } d.roundedRect(x * I, y * I, w * I, h * I, r * I, r * I, fill && line ? 'FD' : fill ? 'F' : 'S'); if (tr) d.setGState(new d.GState({ opacity: 1 })); } catch (e) {} };
  /* 꺾은 화살표 : 점 목록 → 선 + 끝 삼각형 */
  /* 화살표 머리 = 0.12in(2026-12-14 아빠 「화살표도 잘 안보여」 · 종전 0.085) · 머리만 그리기 = head */
  K_.prototype.head = function (a, b, col) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, s = 0.12, wv = 0.062;
    this.poly([[b[0], b[1]], [b[0] - ux * s - uy * wv, b[1] - uy * s + ux * wv], [b[0] - ux * s + uy * wv, b[1] - uy * s - ux * wv]], col); };
  K_.prototype.arrow = function (pts, col, lw) { var K = this; for (var i = 1; i < pts.length; i++) K.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, lw || 1.3);
    K.head(pts[pts.length - 2], pts[pts.length - 1], col); };
  /* 좌표 검사(2026-12-14 아빠 「화살표가 어긋나 있네」) : 화살표 시작, 끝 = 상자 변 위 + 변 가운데에서 2pt 이내 · 어긋남 = K.geoBad(출력시험이 0 확인) */
  K_.prototype.geoChk = function (what, pts, A, B) { var K = this, tol = 2 / 72, on = function (p, q, bx) { if (!bx) return true;
      var hor = Math.abs(p[1] - q[1]) < 1e-6, cx = bx.l + (bx.r - bx.l) / 2, cy = bx.t + (bx.b - bx.t) / 2;
      if (hor) return (Math.abs(p[0] - bx.l) < 0.01 || Math.abs(p[0] - bx.r) < 0.01) && Math.abs(p[1] - cy) <= tol;
      return (Math.abs(p[1] - bx.t) < 0.01 || Math.abs(p[1] - bx.b) < 0.01) && Math.abs(p[0] - cx) <= tol; };
    K.geoN = (K.geoN || 0) + 1; var n = pts.length, okA = on(pts[0], pts[1], A), okB = on(pts[n - 1], pts[n - 2], B);
    if (!okA || !okB) (K.geoBad = K.geoBad || []).push({ pg: K.pg, what: String(what).slice(0, 60), start: okA, end: okB }); };
  K_.prototype.t = function (s, x, y, fs, b, col, al) { fs = Math.max(MINF, fs || 12); this.setF(!!b, fs, cm(col || RDC.body)); this.doc.text(String(s == null ? '' : s), x * this.IN, (y + fs * 0.93 / 72) * this.IN, { align: al || 'left', baseline: 'alphabetic' }); };
  K_.prototype.tl = function (L, x, y, fs, b, col, al, lh) { var K = this; lh = lh || fs * 1.26 / 72; L.forEach(function (l, i) { K.t(l, x, y + i * lh, fs, b, col, al); }); return L.length * lh; };
  K_.prototype.runs = function (runs, x, y, fs) { var K = this, cx = x; runs.forEach(function (r) { if (!r.t) return; K.t(r.t, cx, y, fs, r.b, r.col); cx += K.w(r.t, fs, r.b); }); return cx - x; };
  K_.prototype.runsW = function (runs, fs) { var K = this, w = 0; runs.forEach(function (r) { if (r.t) w += K.w(r.t, fs, r.b); }); return w; };
  K_.prototype.fit = function (s, w, fs, b) { while (fs > MINF && this.w(s, fs, b) > w) fs -= 0.5; return fs; };
  K_.prototype.img = function (b64, x, y, w, h, alias) { var d = this.doc, I = this.IN; try { d.addImage('data:image/jpeg;base64,' + b64, 'JPEG', x * I, y * I, w * I, h * I, alias); } catch (e) {} };
  K_.prototype.shade = function (x, y, w, h, col, op) { var d = this.doc, I = this.IN; col = cm(col); if (typeof d.shadeRect === 'function') { d.shadeRect(x, y, w, h, col, op); return; }
    try { d.setGState(new d.GState({ opacity: op })); d.setFillColor('#' + col); d.rect(x * I, y * I, w * I, h * I, 'F'); d.setGState(new d.GState({ opacity: 1 })); } catch (e) {} };
  function numish(t) { t = String(t || ''); return (t.length <= 26 && /\d/.test(t) && !/[가-힣]{3,}/.test(t.replace(/억원|만원|이하|초과|미만|해당없음|합계/g, ''))) || t === '—' || t === '-'; }

  /* 표 : sp = {head, rows, cols:[{f, al, b}], fs, hi:{i:1}, box, sum:{i:1}, red:{i:1}} · 칸 = 글자 또는 {t, b, col} */
  function table(K, w, sp) {
    var fs = sp.fs || 12.5, px = sp.px != null ? sp.px : 0.09, py = sp.py != null ? sp.py : 0.055, lh = fs * 1.26 / 72, nc = (sp.head || sp.rows[0]).length;
    var fr = (sp.cols || []).map(function (c) { return (c && c.f) || 0; }), tot = 0; for (var i = 0; i < nc; i++) { if (!fr[i]) fr[i] = 1; tot += fr[i]; }
    var cw = fr.map(function (q) { return w * q / tot; }), al = [], cb = [];
    var txt = function (c) { return c && typeof c === 'object' ? c.t : c; };
    for (var c = 0; c < nc; c++) { var cs = (sp.cols || [])[c] || {}; if (cs.al) { al[c] = cs.al; cb[c] = !!cs.b; continue; } if (c === 0) { al[c] = 'left'; cb[c] = true; continue; }
      var allNum = sp.rows.every(function (r) { return numish(txt(r[c])); }); al[c] = allNum ? 'right' : 'left'; cb[c] = allNum; }
    if (H2ON) {   /* H2 좁은 본문 : 숫자 열(오른쪽 정렬)은 줄바꿈 없이 글 폭만큼 · 모자란 폭 = 글 열에서 덜어 냄 */
      var need = [], lack = 0, give = 0; for (var c4 = 0; c4 < nc; c4++) { need[c4] = 0; if (al[c4] !== 'right') continue; sp.rows.forEach(function (r) { var t4 = rp(txt(r[c4])); if (t4.indexOf('\n') < 0) need[c4] = Math.max(need[c4], K.w(t4, fs, true) + 2 * px + 0.03); }); if (need[c4] > cw[c4]) lack += need[c4] - cw[c4]; else need[c4] = 0; }
      var fl = function (v) { return Math.max(0.9, v * 0.85); }; for (c4 = 0; c4 < nc; c4++) if (al[c4] !== 'right') give += Math.max(0, cw[c4] - fl(cw[c4]));   /* 글 열은 15%까지만 덜어 냄 */
      if (lack > 0 && give > 0) { var k4 = Math.min(1, give / lack); for (c4 = 0; c4 < nc; c4++) { if (need[c4]) cw[c4] += (need[c4] - cw[c4]) * k4; else if (al[c4] !== 'right') cw[c4] -= Math.max(0, cw[c4] - fl(cw[c4])) * Math.min(1, lack / give); } } }
    var rows = (sp.head ? [sp.head] : []).concat(sp.rows).map(function (r, ri) {
      var head = !!sp.head && ri === 0, bi = sp.head ? ri - 1 : ri, mx = 1, sum = !head && sp.sum && sp.sum[bi];
      var cells = r.map(function (cl, c2) { var o = cl && typeof cl === 'object' ? cl : { t: cl }; var b = head || o.b || cb[c2] || !!sum || !!(sp.hi && sp.hi[bi]); var L = K.wrapM(rp(o.t), fs, b, cw[c2] - 2 * px);   /* 표 칸도 바꿈 표 */ mx = Math.max(mx, L.length); return { L: L, b: b, col: o.col, fill: o.fill }; });
      return { cells: cells, head: head, bi: bi, hi: !head && sp.hi && sp.hi[bi], sum: sum, red: !head && sp.red && sp.red[bi], h: mx * lh + 2 * (head && H2ON ? py * 0.6 : py) + (head ? 0.02 : 0) };
    });
    var Ht = rows.reduce(function (a, r) { return a + r.h; }, 0);
    /* merge = 첫 칸(구분) 같은 글이 이어지면 한 칸으로 병합(2026-12-14 아빠 「검토재산은 단어가 너무 많으니 병합」) */
    var gEnd = {}, gH = {}, gS = {};
    if (sp.merge) { var st = -1; rows.forEach(function (r, i) { if (r.head) return; var t0 = r.cells[0].L.join(''); var prev = i > 0 && !rows[i - 1].head ? rows[i - 1].cells[0].L.join('') : null; if (prev !== t0) st = i; gS[i] = st; gH[st] = (gH[st] || 0) + r.h; var nx = rows[i + 1]; if (!nx || nx.cells[0].L.join('') !== t0) gEnd[i] = 1; }); }
    return { h: Ht, tb: 1, nRows: sp.rows.length, sp: sp, draw: function (x, y) {
      var yy = y;
      rows.forEach(function (r, ri) {
        if (r.head) K.rect(x, yy, w, r.h, sp.headFill || RDC.ink); else if (r.hi || r.sum) K.rect(x, yy, w, r.h, RDC.hi); else if (H2ON && r.bi % 2 === 1) K.rect(x, yy, w, r.h, RDC.panel);   /* H2 = 옅은 줄무늬 */
        var xx = x;
        r.cells.forEach(function (cl, c3) {
          var a = r.head ? (al[c3] === 'right' ? 'right' : (al[c3] === 'center' ? 'center' : 'left')) : al[c3];
          var col = cl.col || (r.head ? RDC.w : (r.red && c3 > 0 ? RDC.em : (r.hi && c3 > 0 ? RDC.gold : (cl.b ? RDC.ink : RDC.body))));
          var tx0 = a === 'right' ? xx + cw[c3] - px : (a === 'center' ? xx + cw[c3] / 2 : xx + px);
          if (cl.fill && !r.head) K.rect(xx + 0.02, yy + 0.02, cw[c3] - 0.04, r.h - 0.04, cl.fill);   /* 칸 하나 칠하기(2026-12-21 아빠 「시점별 가장 유리한 전략 색칠」 · 기준표 E5) */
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
  /* 소제목 한 줄(크레탑 rdCap : 진한 굵은 13pt + 금색 덧말) */
  function cap(K, w, t, sub) { t = rp(t); sub = sub ? rp(sub) : ''; var wt = K.w(t, 13, true), subL = sub && wt + K.w(sub, 12, true) + 0.12 > w ? K.wrap(sub, 12, true, w) : null;
    return { h: 0.30 + (subL ? subL.length * 12 * 1.25 / 72 : 0), cap: 1, draw: function (x, y) { K.t(t, x, y, 13, true, RDC.ink); if (sub && !subL) K.t(sub, x + wt + 0.12, y + 0.01, 12, true, RDC.gold); if (subL) K.tl(subL, x, y + 0.26, 12, true, RDC.gold); } }; }
  /* 설명 상자(크레탑 rdNote : 연한 바탕 + 왼쪽 금색 막대) · red = 붉은 막대 + 붉은 굵은 글(리스크) */
  function note(K, w, lines, opt) { opt = opt || {}; var all = lines; if (H2ON && lines.length > 4) lines = lines.slice(0, 3).concat(['외 ' + (lines.length - 3) + '건 = 근거 엑셀 「보고서 설명」 시트']);
    var red = !!opt.red, em = !!opt.em, fs = em ? 13 : 12, lh = fs * 1.3 / 72, L = [];
    if (lines.length > 1 && !red && !em && !opt.b) { var TB = kvT(K, w, lines.map(function (s) { var t = noLaw(rp(s)).replace(/^[•·\-\s]+/, ''), m = /^(.{2,16}?)\s*(?: : | = |: )\s*(.+)$/.exec(t); return m ? [m[1], m[2]] : ['참고', t]; })); TB.nt = 1; TB.all = all; return TB; }   /* 2026-12-25 요청 「가정및유의사항 … 표로 간략하게 … 줄글은 읽혀」 — 여러 줄 설명 = 구분 | 내용 표 */
    lines.forEach(function (t) { var ww = K.wrap(noLaw(rp(t)), fs, red || em || !!opt.b, w - 0.36); ww.forEach(function (l, i) { L.push({ t: l, first: i === 0 }); }); });
    var pad = em ? 0.12 : 0.08, h = L.length * lh + 2 * pad;
    return { h: h, nt: 1, all: all, draw: function (x, y) { K.rect(x, y, w, h, red ? RDC.redBg : (em ? RDC.hi : RDC.panel), em ? RDC.mid : null, 1.2); K.rect(x, y, em ? 0.08 : 0.05, h, red ? RDC.red : (em ? RDC.gold : RDC.mid));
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
  function row2(parts, gap) { gap = gap == null ? 0.22 : gap; var h = Math.max.apply(null, parts.map(function (p) { return p.c.h; }));
    return { h: h, draw: function (x, y) { var xx = x; parts.forEach(function (p) { p.c.draw(xx, y); xx += p.w + gap; }); } }; }
  function vstack(list, gap) { gap = gap == null ? 0.12 : gap; var h = list.reduce(function (a, c) { return a + c.h; }, 0) + gap * Math.max(0, list.length - 1);
    return { h: h, draw: function (x, y) { var yy = y; list.forEach(function (c) { c.draw(x, yy); yy += c.h + gap; }); } }; }
  /* 세로 흐름(크레탑 rdVFlow 그대로) : steps=[{op, l, v, sub, res, dark}] */
  function vflow(K, w, steps, opt) {
    opt = opt || {}; var opw = 0.34, bw = w - opw, gap = opt.gap != null ? opt.gap : 0.10, lh = 12 * 1.24 / 72, lfs = opt.fs || 13, pd = opt.pad != null ? opt.pad : 0.07;
    var its = steps.map(function (s) {
      var vfs = s.res ? 15 : 13, v = tx(s.v || ''), vw = v ? K.w(v, vfs, true) : 0;
      var lL = K.wrap(rp(s.l), lfs, true, Math.max(0.8, bw - 0.3 - vw - 0.15)), sL = s.sub && !opt.noSub ? K.wrap(rp(s.sub), 12, false, bw - 0.3) : [];
      var h = pd + Math.max(lL.length * lfs * 1.22 / 72, vfs * 1.18 / 72) + sL.length * lh + pd;
      return { s: s, v: v, vfs: vfs, lL: lL, sL: sL, h: h };
    });
    var Hh = its.reduce(function (a, i) { return a + i.h; }, 0) + gap * Math.max(0, its.length - 1);
    return { h: Hh, fit: function (mh) { if (Hh <= mh) return this; var o2 = {}; for (var z in opt) o2[z] = opt[z]; if (!o2.tight) { o2.tight = 1; o2.gap = 0.045; o2.pad = 0.04; return vflow(K, w, steps, o2).fit(mh); } if (!o2.noSub) { o2.noSub = 1; return vflow(K, w, steps, o2); } return this; },   /* 쪽에 안 들어가면 간격 줄임 → 풀이 줄 뺌 */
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
  /* 상자 하나(구조도용) : {name, lines:[], dark, hi, dash} */
  function boxSz(K, w, b, pd) { pd = pd == null ? 0.12 : pd; var nL = b.name ? K.wrap(rp(b.name), 12.5, true, w - 0.24) : [], L = []; (b.lines || []).forEach(function (t) { K.wrap(rp(t), 12.5, true, w - 0.24).forEach(function (l) { L.push(l); }); });
    return { nL: nL, L: L, pd: pd, h: pd + nL.length * 12.5 * 1.25 / 72 + (L.length ? 0.06 + L.length * 12.5 * 1.3 / 72 : 0) + pd }; }
  function boxDraw(K, x, y, w, h, b, z) {
    if (b.dash) K.dash(x, y, w, h, RDC.bar2); else K.rect(x, y, w, h, b.dark ? RDC.ink : (b.hi ? RDC.hi : RDC.w), b.dark ? RDC.ink : (b.hi ? RDC.gold : RDC.line), b.hi ? 1.2 : 0.9);
    var pd = z.pd == null ? 0.12 : z.pd; if (b.vc && h > z.h) y += (h - z.h) / 2; K.tl(z.nL, x + 0.12, y + pd, 12.5, false, b.dark ? RDC.line : RDC.gold, 'left', 12.5 * 1.25 / 72);
    if (z.L.length) K.tl(z.L, x + 0.12, y + pd + (z.nL.length ? z.nL.length * 12.5 * 1.25 / 72 + 0.06 : 0), 12.5, true, b.dark ? RDC.w : (b.red ? RDC.em : RDC.ink), 'left', 12.5 * 1.3 / 72);
  }
  /* 거래 구조도(크레탑 증여특례 거래 구조도 틀) : sp = {L:{box}, R:{box}, arrow:{t, s}, down:{box, t} (오른쪽 상자 아래), tags:[{name, lines, red}] (오른쪽 세목 상자 묶음), side:{box} (왼쪽 아래), note:{box, dash} }
     왼쪽 = 넘기는 쪽(진한 상자) → 화살표(무엇, 언제) → 가운데 = 받는 쪽 → 오른쪽 = 세목별 세액 상자 · 가운데 아래 = 뒤 단계(상속, 양도 등) */
  function flow(K, w, sp, tight) {
    var lw = 2.55, aw = 1.95, mw = 2.75, tg = w - lw - aw - mw - 0.25, gap = tight ? 0.07 : 0.16, tp = tight ? 0.06 : 0.12;
    var zL = boxSz(K, lw, sp.L), zM = boxSz(K, mw, sp.R), tags = (sp.tags || []).map(function (t) { return { b: t, z: boxSz(K, tg, t, tp) }; });
    var hTop = Math.max(zL.h, zM.h, 1.05), zD = sp.down ? boxSz(K, mw, sp.down) : null, zS = sp.side ? boxSz(K, lw, sp.side) : null, zN = sp.note ? boxSz(K, tg, sp.note, tp) : null;
    var tagH = tags.reduce(function (a, t) { return a + t.z.h; }, 0) + gap * Math.max(0, tags.length - 1) + (zN ? gap + zN.h : 0);
    var hDown = zD ? 0.75 + zD.h : 0, Hh = Math.max(hTop + hDown, tagH, zS ? hTop + 0.75 + zS.h : 0);
    var aL = K.wrap(rp((sp.arrow || {}).t || ''), 12.5, true, aw - 0.2), aS = K.wrap(rp((sp.arrow || {}).s || ''), 12, false, aw - 0.2);
    var dL = sp.down && sp.down.t ? K.wrap(rp(sp.down.t), 12, false, 1.6) : [], sL = sp.side && sp.side.t ? K.wrap(rp(sp.side.t), 12, false, 1.6) : [];
    return { h: Hh, fit: function (mh) { return Hh <= mh || tight ? this : flow(K, w, sp, 1); },   /* 세목 상자 많으면 간격 줄임 */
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
  /* 점선 */
  K_.prototype.dline = function (x1, y1, x2, y2, col, lw) { var d = this.doc; if (typeof d.setLineDashPattern === 'function') d.setLineDashPattern([3, 2], 0); this.line(x1, y1, x2, y2, col, lw); if (typeof d.setLineDashPattern === 'function') d.setLineDashPattern([], 0); };
  /* ══ 그래프 구조도(2026-12-14 아빠 「거래 구조도는 방안마다 다르게」「큰 그림부터」) — 거래 실질(당사자, 오가는 것, 시점, 과세 갈래)이 모양에서 드러나게
     sp = { cols:[칸 폭(in)], gap: 칸 사이(없으면 남는 폭 균등), rgap: 줄 사이(기본 0.5 · 배열이면 줄마다), heads:[칸 머리 글],
            nodes:[{id, c, r, cs, rs, name, lines, dark, hi, tax(세목 상자), red(리스크), dash, al}],
            edges:[{a, b, t, s, k:'h'|'v'|'hv'|'vh', off, dash, nh(화살 머리 없음), col, lw, tw(글 폭)}] }
     k 생략 = 같은 줄 'h', 같은 칸 'v', 오른쪽 아래·위 'hv'(가로 → 세로 → 가로 꺾음 = 나뭇가지) ══ */
  function bars(K, w, sp) {
    var lw = sp.lw || 2.3, bh = sp.bh || 0.30, gap = sp.gap || 0.26, rows = sp.rows, mx = 1, endW = 0;
    rows.forEach(function (r) { mx = Math.max(mx, Math.max(0, r.a.v) + Math.max(0, r.b ? r.b.v : 0)); endW = Math.max(endW, r.sum ? K.w(r.sum, 12, true) : 0); });
    var bw = w - lw - endW - 0.22, rh = rows.map(function (r) { r._L = K.wrap(rp(r.label), 12.5, true, lw - 0.1).slice(0, 2); return Math.max(bh + 0.24, r._L.length * 12.5 * 1.2 / 72); });
    var Ht = rh.reduce(function (a, v) { return a + v; }, 0) + gap * (rows.length - 1) + 0.40;
    return { h: Ht, draw: function (x, y) {
      var yy = y;
      rows.forEach(function (r, i) {
        var cy = yy + rh[i] / 2 - 0.06;
        K.tl(r._L, x, cy - r._L.length * 12.5 * 1.2 / 72 / 2, 12.5, true, r.best ? RDC.em : RDC.ink, 'left', 12.5 * 1.2 / 72);
        var bx = x + lw, la = bw * Math.max(0, r.a.v) / mx, lb = r.b ? bw * Math.max(0, r.b.v) / mx : 0;
        if (la > 0.001) K.rect(bx, cy - bh / 2, la, bh, r.best ? RDC.gold : RDC.ink);
        if (lb > 0.001) K.rect(bx + la, cy - bh / 2, lb, bh, r.best ? 'BBA593' : RDC.line);
        if (r.sum) K.t(r.sum, bx + la + lb + 0.08, cy - 12 * 0.62 / 72, 12, true, r.best ? RDC.em : RDC.ink);
        var lab = sp.seg[0] + ' ' + r.a.t + (r.b ? ', ' + sp.seg[1] + ' ' + r.b.t : '');
        K.t(lab, bx, cy + bh / 2 + 0.03, 12, false, RDC.sub);
        yy += rh[i] + gap;
      });
      if (H2ON) K.line(x + lw, y, x + lw, yy - gap, '8E9DB6', 0.6);
      var lx = x + lw; sp.seg.forEach(function (s, j) { K.rect(lx, yy + 0.05, 0.16, 0.16, j ? RDC.line : RDC.ink); K.t(s, lx + 0.22, yy, 12, false, RDC.sub); lx += 0.22 + K.w(s, 12) + 0.3; });
      if (sp.note) K.t(rp(sp.note), lx, yy, 12, false, RDC.sub);
    } };
  }
  /* 가로 폭포(기준안 → 추천안 세목별 증감) : items=[{l, v, t, kind:'start'|'d'|'end'}] */
  function wfall(K, w, items) {
    var lw = 2.6, vw = 1.55, bw = w - lw - vw - 0.1, rh = 0.32, gap = 0.06, lo = 0, hi = 0, run = 0;
    items.forEach(function (it) { if (it.kind === 'start' || it.kind === 'end') { hi = Math.max(hi, it.v); lo = Math.min(lo, it.v); run = it.v; } else { var a = run, b = run + it.v; hi = Math.max(hi, a, b); lo = Math.min(lo, a, b); run = b; } });
    var sc = bw / Math.max(1, hi - lo), Hh = items.length * (rh + gap);
    return { h: Hh, draw: function (x, y) {
      var yy = y, run2 = 0, bx0 = x + lw;
      items.forEach(function (it, i) {
        var a, b, col;
        if (it.kind === 'start' || it.kind === 'end') { a = 0; b = it.v; col = it.kind === 'end' ? RDC.hot : RDC.ink; run2 = it.v; }
        else { a = run2; b = run2 + it.v; col = it.v < 0 ? RDC.mid : RDC.bar2; run2 = b; }
        var xa = bx0 + (Math.min(a, b) - lo) * sc, len = Math.max(0.02, Math.abs(b - a) * sc);
        K.t(rp(it.l), x, yy + 0.06, 12.5, it.kind !== 'd', RDC.ink);
        K.rect(xa, yy + 0.05, len, rh - 0.10, col);
        K.t(it.t, x + w, yy + 0.06, 12.5, true, it.kind === 'd' ? (it.v < 0 ? RDC.em : RDC.ink) : (it.kind === 'end' ? RDC.hot : RDC.ink), 'right');
        if (i < items.length - 1) K.line(bx0 + (b - lo) * sc, yy + rh - 0.05, bx0 + (b - lo) * sc, yy + rh + gap + 0.05, RDC.bar2, 0.6);
        yy += rh + gap;
      });
    } };
  }
  /* 장별 요약(크레탑 rdExChap 그대로) : rows=[{name, tx:[글]}] · 첫 줄 핵심 숫자 붉은 굵은 글 */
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
          else K.t(l.t, cx, ty + li * lh, fsT, false, RDC.body); });   /* 2026-12-24 이어지는 줄 들여쓰기 뺌(아빠 「한칸띄고 후」) */
        K.line(x, yy + h, x + Wd, yy + h, RDC.line, 0.75); yy += h; });
    } };
  }
  /* 결론 띠(크레탑 rdConcl) : runs = 글 또는 [{t, b, col}] · 「 / 」 뒤 = 붉은 글 */
  /* 글 조각 → 폭 aw 안 줄들(띄어쓰기 단위) */
  function runLines(K, runs, fs, aw) { var lines = [[]], cur = 0;
    runs.forEach(function (r) { r.t.split(/(\s+)/).forEach(function (wd) { if (!wd) return; var ww = K.w(wd, fs, r.b); if (cur + ww > aw && cur > 0) { lines.push([]); cur = 0; if (/^\s+$/.test(wd)) return; } lines[lines.length - 1].push({ t: wd, b: r.b, col: r.col }); cur += ww; }); });
    return root.KBR ? root.KBR.fix(K, runs, fs, aw, lines) : lines; }
  var HY = 0.76;   /* H2 헤드라인 윗선 */
  function concl(K, text) {
    if (H2ON) { var hr = [];   /* H2 헤드라인 = 「결론 :」 머리 없이 굵은 남색 16pt, 「 / 」 뒤 = 강조색 · 두 줄까지(넘치면 15 → 13) */
      if (typeof text === 'string') { var t2 = rp(text), k2 = t2.indexOf(' / '); if (k2 > 0) hr.push({ t: t2.slice(0, k2), b: true, col: RDC.ink }, { t: t2.slice(k2), b: true, col: RDC.hot }); else hr.push({ t: t2, b: true, col: RDC.ink }); }
      else text.forEach(function (r) { hr.push({ t: rp(r.t), b: r.b !== false, col: r.col || RDC.ink }); });
      var hf = 16, HL; for (;;) { HL = runLines(K, hr, hf, HW); if (HL.length <= 2 || hf <= 13) break; hf -= 1; }
      var hlh = hf * 1.28 / 72, hh = HL.length * hlh; return { h2: 1, runs: hr, fs: hf, L: HL, lh: hlh, h: hh, top: HY + hh + 0.30 }; }
    var runs = [{ t: '결론 :  ', b: true, col: RDC.gold }];
    if (typeof text === 'string') { var t = rp(text), k = t.indexOf(' / '); if (k > 0) runs.push({ t: t.slice(0, k), b: true, col: RDC.ink }, { t: t.slice(k), b: true, col: RDC.hot }); else runs.push({ t: t, b: true, col: RDC.ink }); }
    else text.forEach(function (r) { runs.push({ t: rp(r.t), b: r.b !== false, col: r.col || RDC.ink }); });
    var fs = 15, aw = CW - 0.36; while (fs > 13 && K.runsW(runs, fs) > aw) fs -= 1;   /* 15 → 14 → 13 (가짓수 줄임) */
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
  /* ══ 웹 디자인 배경 그림(2026-12-23 아빠 「너무 심심한데 … 배경에 건물이라던지 … 새벽유리 그라데이션도 없고」 · 일꾼 그림판PDF꾸미기)
     - 모두 이 파일이 캔버스에 직접 그림(남의 사진·그림 없음) · ③ 사진 = 우리 크레탑 양식 맺음 사진(fovimg.js close) 흐림
     - 300ppi JPEG · PDF = 쪽 바탕 그림(같은 그림 한 번만 넣음) · PPT = 슬라이드 배경(글 칸은 그대로 편집)
     - ART : 1 유리 빌딩 선화 + 새벽 그라데이션 | 2 도시 스카이라인 실루엣 + 띠 | 3 양식 건물 사진 흐림 + 유리판(기본 · 세린 추천) · GMRP.make(kind, {style:'web', art:1|2|3}) · big = 표지, 간지, 맺음 / page = 내용 쪽 ══ */
  var ART_DEF = 3, ART = 3, ARTI = null, APX = 300;
  function hx2(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function rgba(c, a) { var v = hx2(c); return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + a + ')'; }
  function mixc(a, b, t) { var x = hx2(a), y = hx2(b); return '#' + [0, 1, 2].map(function (i) { var v = Math.round(x[i] + (y[i] - x[i]) * t); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function seeded(s) { s = s >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function cnv(w, h) { var c = document.createElement('canvas'); c.width = Math.round(w * APX); c.height = Math.round(h * APX); var g = c.getContext('2d'); g.scale(APX, APX); return { c: c, g: g }; }
  function glow(g, x, y, r, col, a) { var rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, rgba(col, a)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  /* 새벽 유리 바탕 : 위 하늘청 → 아래 새벽 살구빛 + 화면 G1 빛 번짐 다섯(흰, 하늘 셋, 옅은 하늘) · s = 세기 0~1 */
  function dawn(g, w, h, s) {
    var lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, mixc('#E8EEF6', '#C3D4EC', s)); lg.addColorStop(0.55, mixc('#EDF1F8', '#E3E7F4', s)); lg.addColorStop(1, mixc('#EFEFF4', '#F2E1DA', s));
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    glow(g, w * 0.04, h * 0.03, 2.9, '#FFFFFF', 0.95); glow(g, w, h * 0.12, 2.6, '#CDDEF5', 0.85 * (0.5 + s / 2)); glow(g, w * 0.85, h * 0.55, 3.5, '#B0C8EC', 0.75 * s + 0.2);
    glow(g, w * 0.05, h * 0.70, 3.2, '#C4D4F0', 0.8 * (0.4 + s / 2)); glow(g, w * 0.6, h, 3.0, '#E8F0FC', 0.9);
    glow(g, w * 0.78, h * 0.98, 3.4, '#F6D9CC', 0.55 * s); glow(g, w * 0.30, h * 0.92, 2.6, '#E2DCF4', 0.45 * s);   /* 새벽 살구, 옅은 라일락 */
  }
  /* ① 유리 빌딩 선화 : 바닥 base, x0~x1 사이 탑 n개 · a = 진하기 */
  function towers(g, x0, x1, base, hmax, a, seed) {
    var R = seeded(seed), xs = [], x = x0;
    while (x < x1 - 0.2) { var w = (0.42 + R() * 0.55) * hmax / 4.2; xs.push([x, Math.min(w, x1 - x)]); x += w * (0.78 + R() * 0.3); }
    xs.forEach(function (q, i) {
      var tx = q[0], tw = q[1], th = hmax * (0.45 + R() * 0.55) * (i % 3 === 1 ? 1 : 0.86), top = base - th, cut = R(), sl = tw * (0.12 + R() * 0.25);
      var P = cut < 0.4 ? [[tx, base], [tx, top + sl], [tx + tw, top], [tx + tw, base]] : cut < 0.7 ? [[tx, base], [tx, top], [tx + tw, top + sl], [tx + tw, base]] : [[tx, base], [tx, top + sl * 0.6], [tx + tw * 0.25, top + sl * 0.6], [tx + tw * 0.25, top], [tx + tw * 0.75, top], [tx + tw * 0.75, top + sl * 0.6], [tx + tw, top + sl * 0.6], [tx + tw, base]];
      var path = function () { g.beginPath(); P.forEach(function (p, k) { if (k) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); };
      g.save(); path(); var lg = g.createLinearGradient(tx, 0, tx + tw, 0); lg.addColorStop(0, rgba('#FFFFFF', 0.55 * a)); lg.addColorStop(0.5, rgba('#BCD0EC', 0.45 * a)); lg.addColorStop(1, rgba('#7FA3D6', 0.40 * a)); g.fillStyle = lg; g.fill(); g.clip();
      g.strokeStyle = rgba('#1F3A68', 0.16 * a); g.lineWidth = 0.006; for (var fy = base - 0.07; fy > top; fy -= 0.075) { g.beginPath(); g.moveTo(tx, fy); g.lineTo(tx + tw, fy); g.stroke(); }
      g.strokeStyle = rgba('#1F3A68', 0.10 * a); for (var mx = tx + 0.11; mx < tx + tw; mx += 0.11) { g.beginPath(); g.moveTo(mx, top); g.lineTo(mx, base); g.stroke(); }
      g.fillStyle = rgba('#FFFFFF', 0.42 * a); g.beginPath(); g.moveTo(tx + tw * 0.15, base); g.lineTo(tx + tw * 0.55, base); g.lineTo(tx + tw * 1.05, top - 0.2); g.lineTo(tx + tw * 0.65, top - 0.2); g.closePath(); g.fill();
      g.restore(); path(); g.strokeStyle = rgba('#1F3A68', 0.55 * a); g.lineWidth = 0.014; g.stroke();
    });
    g.strokeStyle = rgba('#1F3A68', 0.35 * a); g.lineWidth = 0.012; g.beginPath(); g.moveTo(x0 - 0.2, base); g.lineTo(x1, base); g.stroke();
  }
  /* ② 스카이라인 실루엣 층 : 뒤(옅음) → 앞(남색) · win = 앞층 불 켜진 창 */
  function skyline(g, x0, x1, base, hmax, col, a, seed, win) {
    var R = seeded(seed), x = x0; g.fillStyle = rgba(col, a); g.beginPath(); g.moveTo(x0, base);
    var W2 = [];
    while (x < x1) { var w = (0.18 + R() * 0.42) * hmax / 2.2, h = hmax * (0.25 + R() * 0.75), t = R(), xe = Math.min(x1, x + w);
      g.lineTo(x, base - h);
      if (t < 0.18) { g.lineTo(x + (xe - x) * 0.45, base - h); g.lineTo(x + (xe - x) * 0.47, base - h - hmax * 0.12); g.lineTo(x + (xe - x) * 0.53, base - h - hmax * 0.12); g.lineTo(x + (xe - x) * 0.55, base - h); }
      else if (t < 0.36) { g.lineTo(x + (xe - x) * 0.3, base - h); g.lineTo(x + (xe - x) * 0.3, base - h - hmax * 0.08); g.lineTo(x + (xe - x) * 0.7, base - h - hmax * 0.08); g.lineTo(x + (xe - x) * 0.7, base - h); }
      else if (t < 0.5) { g.lineTo(xe, base - h - hmax * 0.1); }
      g.lineTo(xe, base - h); g.lineTo(xe, base - (t < 0.5 ? h * 0.6 : h * 0.4)); W2.push([x, xe, base - h]); x = xe; }
    g.lineTo(x1, base); g.closePath(); g.fill();
    if (win) { g.fillStyle = rgba('#FFFFFF', 0.22); W2.forEach(function (q) { for (var yy = q[2] + 0.06; yy < base - 0.05; yy += 0.065) for (var xx = q[0] + 0.04; xx < q[1] - 0.05; xx += 0.06) if (R() < 0.33) g.fillRect(xx, yy, 0.028, 0.022); }); }
  }
  /* ③ 사진 위 새벽빛(흰 번짐 왼쪽 위, 살구빛 오른쪽 아래) */
  function dawnTop(g, x, w) { g.save(); g.beginPath(); g.rect(x, 0, w, H); g.clip(); glow(g, x + w * 0.05, H * 0.04, 3.2, '#FFFFFF', 0.6); glow(g, x + w * 0.85, H * 0.95, 3.6, '#F6D9CC', 0.45); glow(g, x + w * 0.3, H * 0.9, 2.8, '#E2DCF4', 0.35); g.restore(); }
  function photoOf(cb) { var F = root.__RPFOV; if (!F || !F.close) return cb(null); var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { cb(null); }; im.src = 'data:image/jpeg;base64,' + F.close; }
  /* ③ 사진 흐림 + 남색 물들임 + 밝게 : 줄여 그렸다 다시 키워 흐림(모든 브라우저) */
  function photo(g, im, x, y, w, h, light, blur) {
    var sw = Math.max(40, Math.round(im.width / blur)), sh = Math.round(sw * im.height / im.width), t = document.createElement('canvas'); t.width = sw; t.height = sh;
    var tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(im, 0, 0, sw, sh);
    var r = Math.max(w / im.width, h / im.height), dw = im.width * r, dh = im.height * r;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(t, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    g.globalCompositeOperation = 'color'; g.fillStyle = '#3E68A6'; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'source-over';
    var lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, rgba('#F3F6FB', light)); lg.addColorStop(1, rgba('#E8EEF6', light * 0.8)); g.fillStyle = lg; g.fillRect(x, y, w, h); g.restore();
  }
  function jpg(o) { return o.c.toDataURL('image/jpeg', 0.9).replace(/^data:image\/jpeg;base64,/, ''); }
  /* 그림 셋 만들기(보고서 만들 때 한 번) → ARTI = {big, div, page} base64 */
  function artPrep(v, lx) {
    ART = +v || ART_DEF; LUX = ART === 3 ? (lx == null || lx === '' || isNaN(+lx) ? LUX_DEF : Math.max(0, Math.min(3, +lx))) : 0; if (typeof document === 'undefined') { ARTI = null; return Promise.resolve(); }
    return new Promise(function (ok) { (ART === 3 && !LUX ? photoOf : LUX ? luxPhoto : function (cb) { cb(null); })(function (im) {
      try {
        var B = cnv(W, H), D = cnv(W, H), Pg = cnv(W, H), g;
        if (ART === 1) {
          g = B.g; dawn(g, W, H, 1); towers(g, 5.9, W + 0.3, H - 0.05, 5.6, 1, 7); towers(g, -0.3, 2.2, H - 0.05, 2.6, 0.55, 11);
          g = D.g; dawn(g, W, H, 0.9); towers(g, 7.0, W + 0.3, H - 0.05, 6.4, 1, 23);
          g = Pg.g; dawn(g, W, H, 0.35); towers(g, 7.6, W + 0.1, 0.9, 0.78, 0.5, 31);
        } else if (ART === 2) {
          g = B.g; dawn(g, W, H, 1); skyline(g, -0.1, W + 0.1, H - 1.05, 3.0, '#BCD0EC', 0.85, 3); skyline(g, -0.1, W + 0.1, H - 1.05, 2.1, '#7FA3D6', 0.75, 5); skyline(g, -0.1, W + 0.1, H - 1.0, 1.25, '#1F3A68', 1, 9, 1);
          g.fillStyle = '#1F3A68'; g.fillRect(0, H - 1.05, W, 1.05); g.fillStyle = '#2F7FD0'; g.fillRect(0, H - 1.05, W, 0.04);
          g = D.g; dawn(g, W, H, 0.9); skyline(g, 6.85, W + 0.1, H - 0.62, 3.6, '#BCD0EC', 0.85, 13); skyline(g, 6.85, W + 0.1, H - 0.62, 2.5, '#7FA3D6', 0.75, 17); skyline(g, 6.85, W + 0.1, H - 0.6, 1.5, '#1F3A68', 1, 19, 1);
          g.fillStyle = '#1F3A68'; g.fillRect(0, H - 0.62, W, 0.62); g.fillStyle = '#2F7FD0'; g.fillRect(0, H - 0.62, W, 0.035);
          g = Pg.g; dawn(g, W, H, 0.35); skyline(g, 7.55, W + 0.1, 0.9, 0.62, '#BCD0EC', 0.55, 29); skyline(g, 7.85, W + 0.1, 0.9, 0.42, '#7FA3D6', 0.35, 37); g.fillStyle = '#1F3A68'; g.fillRect(0, 0, W, 0.055);
        } else {
          var lim = LUX ? im : null; if (LUX) im = null;   /* 고급 판 실사 사진은 luxImg 에서만(흐림 판에 안 씀) */
          g = B.g; dawn(g, W, H, 0.8); if (im) { photo(g, im, 0, 0, W, H, 0.45, 9); dawnTop(g, 0, W); }
          g = D.g; dawn(g, W, H, 0.8); if (im) { var td = cnv(W - 6.1, H); photo(td.g, im, 0, 0, W - 6.1, H, 0.35, 7); dawnTop(td.g, 0, W - 6.1); var md = td.g.createLinearGradient(0, 0, 0.7, 0); md.addColorStop(0, 'rgba(0,0,0,1)'); md.addColorStop(1, 'rgba(0,0,0,0)'); td.g.globalCompositeOperation = 'destination-out'; td.g.fillStyle = md; td.g.fillRect(0, 0, 0.7, H); g.drawImage(td.c, 6.1, 0, W - 6.1, H); }   /* 유리 판(~6.75in)이 사진 앞머리에 살짝 걸침 */
          g = Pg.g; dawn(g, W, H, 0.35); if (im) { var t = cnv(W - 7.0, 0.9); photo(t.g, im, 0, 0, W - 7.0, 0.9, 0.62, 6); var m = t.g.createLinearGradient(0, 0, W - 7.0, 0); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.28, 'rgba(0,0,0,0)'); t.g.globalCompositeOperation = 'destination-out'; t.g.fillStyle = m; t.g.fillRect(0, 0, W - 7.0, 0.9); Pg.g.drawImage(t.c, 7.0, 0, W - 7.0, 0.9); }
        }
        var Pl = cnv(W, H); dawn(Pl.g, W, H, 0.35); if (ART === 2) { Pl.g.fillStyle = '#1F3A68'; Pl.g.fillRect(0, 0, W, 0.055); }
        ARTI = { big: jpg(B), div: jpg(D), page: jpg(Pg), plain: jpg(Pl), v: ART }; if (LUX) luxImg(lim);
      } catch (e) { ARTI = null; }
      ok(); }); });
  }
  /* 쪽 바탕 그림 : PDF = 쪽 전체 그림(같은 그림 alias 한 번) · PPT = 슬라이드 배경 */
  function artBg(K, k) { if (!ARTI || !ARTI[k]) return false; var d = K.doc; if (typeof d.bgImg === 'function') { var cv = ARTI.cv && ARTI.cv[k]; if (cv && !ARTI.png[k]) ARTI.png[k] = cv.toDataURL('image/png').replace(/^data:image\/png;base64,/, ''); d.bgImg(cv ? ARTI.png[k] : ARTI[k], cv ? 'png' : 'jpeg'); return true; } K.img(ARTI[k], 0, 0, W, H, 'GM_ART' + ARTI.v + k); return true; }
  /* ══ 웹 디자인 판(THEME 'web') : 서리 바탕 + 흰 유리 판 + 남색 글 + 하늘청 강조 띠 ══ */
  function bgW(K, k) { if (!artBg(K, k || 'page')) K.rect(0, 0, W, H, 'E8EEF6'); }   /* 서리 바탕 한 색(번짐 동그라미는 내용 상자와 겹쳐 뺌 · ⑨도형 가림) */
  function chromeW(K, title) { if (LUX) return chromeL(K, title); var t0 = rp(title); bgW(K, X0 + 0.2 + K.w(t0, K.fit(t0, W - 1.4, 22, true), true) > 7.35 ? 'plain' : 'page'); K.rr(X0 - 0.16, 0.9, CW + 0.32, 6.12, 0.14, 'FFFFFF', 'C9D6EA', 0.75, 0.72);
    var t = rp(title), fs = K.fit(t, W - 1.4, 22, true); K.rr(X0, 0.30, 0.075, 0.40, 0.035, '2F7FD0'); K.t(t, X0 + 0.20, 0.30 + (22 - fs) * 0.5 / 72, fs, true, '1F3A68'); }
  /* 표지 유리 판 자리 = 그림마다(① 빌딩이 오른쪽 → 판 왼쪽 · ② 스카이라인 아래 → 판 위 · ③ 가운데) */
  function coverBox() { return !ARTI ? [1.25, 1.55, W - 2.5, 4.35] : ARTI.v === 1 ? [0.7, 1.55, 5.55, 4.35] : ARTI.v === 2 ? [1.6, 0.85, W - 3.2, 4.0] : [1.25, 1.55, W - 2.5, 4.35]; }
  function coverW(K, M) { LUXCH = null; LUXNM = ''; if (LUX) return coverL(K, M); bgW(K, 'big'); var B = coverBox(), y0 = B[1]; K.rr(B[0], B[1], B[2], B[3], 0.22, 'FFFFFF', 'C9D6EA', 0.9, ARTI ? 0.8 : 0.72);
    var ti = M.name, fs = K.fit(ti, B[2] - 0.9, 40, true), cx = B[0] + B[2] / 2;
    K.t((M.client ? M.client + ' ' : '') + '고객님을 위한', cx, y0 + 0.75, 16, false, '55607A', 'center');
    K.t(ti, cx, y0 + 1.23, fs, true, '1F3A68', 'center'); K.rr(cx - 0.45, y0 + 2.07, 0.9, 0.06, 0.03, '2F7FD0');
    K.t((M.csub || '기준일 ' + dot(M.d0) + ', 증여자 ' + M.giver), cx, y0 + 2.43, 14, false, '2A344A', 'center');
    K.t(M.today.dot + ' 작성' + (RP_BRAND ? '  |  ' + RP_FOOT + (RP_FO ? ', ' + RP_FO : '') : ''), cx, y0 + 3.30, 13, false, '55607A', 'center');
    if (RP_MAIL) K.t('Email. ' + RP_MAIL, cx, y0 + 3.30 + 13 / 72 * 1.35, 13, false, '55607A', 'center'); }
  function dividerW(K, no, title) { if (LUX) return dividerL(K, no, title); bgW(K, 'div'); K.rr(0.55, 1.45, 6.2, 4.4, 0.22, 'FFFFFF', 'C9D6EA', 0.9, ARTI ? 0.8 : 0.72);
    K.t(no, 0.95, 1.80, 96, true, '2F7FD0'); K.rr(0.95, 3.62, 1.2, 0.06, 0.03, '1F3A68');
    var t = rp(title), fs = 34, L = K.w(t, fs, true) > 5.2 ? K.wrap(t, fs, true, 5.2) : [t]; K.tl(L, 0.95, 3.90, fs, true, '1F3A68', 'left', fs * 1.2 / 72);
    if (RP_BRAND) K.t(RP_BRAND, 0.575, 7.08, 12, false, ARTI && ARTI.v === 2 ? 'FFFFFF' : '7D8AA3'); }
  function closingW(K) { if (LUX) return closingL(K); bgW(K, 'big'); K.rr(2.4, ARTI && ARTI.v === 2 ? 1.6 : 2.55, W - 4.8, 2.4, 0.22, 'FFFFFF', 'C9D6EA', 0.9, ARTI ? 0.8 : 0.75); var dy = ARTI && ARTI.v === 2 ? -0.95 : 0;
    K.t('감사합니다', W / 2, H / 2 - 0.40 + dy, 28, true, '1F3A68', 'center'); K.rr(W / 2 - 0.4, H / 2 + 0.12 + dy, 0.8, 0.05, 0.025, '2F7FD0');
    if (RP_BRAND) K.t([RP_FOOT, RP_FO, RP_MAIL].filter(function (x) { return !!x; }).join('  |  '), W / 2, H / 2 + 0.36 + dy, 12, false, '55607A', 'center'); }
  /* ══ 고급 판(LUX · 2026-12-23 아빠 「3번과 느낌은 비슷하면서 더욱 고급스럽게 3개정도」 · 일꾼 그림판PDF고급3)
     - 바탕 = 가상 유리 빌딩 그림(선명 · 아래 city · 2026-12-23 흐림 → 선명) + 유리판 · 금융 보고서 결로 셋
     - LUX : 0 = ③ 그대로 | 1 = H1 프라이빗뱅크(깊은 남색 + 샴페인 골드 괘선) | 2 = H2 리서치 리포트(흰 격자 + 왼쪽 핵심 숫자 띠 + 시네마 사진 띠) | 3 = H3 연차보고서(전면 사진 + 아래 유리판 + 큰 얇은 장 번호)
     - GMRP.make(kind, {style:'web', lux:0|1|2|3}) · 기본 = LUX_DEF 한 줄 · 쪽 머리 = 보고서 이름(왼쪽) + 장 이름, 쪽 번호(오른쪽) + 괘선 · 표지, 간지 아래 기관명 = RP_BRAND + '센터'(공개판 = 빈 글자) ══ */
  var LUX_DEF = 2, LUX = 0, LUXCH = null, LUXNM = '';
  var LG = 'C9B27C', LN = '14264A';   /* 샴페인 골드(괘선, 어두운 바탕 글자만), 깊은 남색 */
  function luxCtr() { return RP_BRAND ? RP_BRAND + '센터' : ''; }
  /* ══ 선명 건물 그림(2026-12-23 아빠 「그림이 왜이렇게 흐려 다른 건물이어도 좋고 가상이어도 좋으니 좀 깔끔하게」 · 일꾼 그림판PDF선명건물)
     - 흐림 0 : 양식 사진(1650px, 1/9로 줄였다 키운 흐림) 대신 가상 유리 커튼월 빌딩, 도시 스카이라인, 새벽 하늘을 이 파일이 300ppi 로 직접 그림(남의 사진 0)
     - 글자 가림 = 반투명 남색, 흰 그라데이션 판만 · city() = 쪽 한 장(W×H) → 띠 자리엔 잘라서 씀(줄이기만, 키우지 않음 → 흐려지지 않음)
     - tone : n = 새벽 전 남색 하늘 + 불 켜진 창(H1) | d = 맑은 새벽 하늘 + 하늘 비친 유리(H2, H3) ══ */
  var CITY = {
    n: { sky: ['#081430', '#132B57', '#2C4F88', '#7D86AE', '#E4B48E'], far: ['#1E3A69', '#152C55'], gT: '#3D5F96', gB: '#0E1F41', side: ['#0C1A37', '#081228'], line: 0.13, mul: 0.42, lit: 0.045, edge: 0.50, sun: ['#F2C59A', 0.55] },
    d: { sky: ['#2A4B80', '#4A71AB', '#86A6D4', '#CCD9EC', '#F4DECB'], far: ['#A9BEDD', '#8AA5CE'], gT: '#B4CAE9', gB: '#3D6198', side: ['#2C4C80', '#1D3966'], line: 0.24, mul: 0.30, lit: 0, edge: 0.80, sun: ['#FFF3E4', 0.75] }
  };
  /* 가까운 빌딩 [x, 앞면 폭, 옆면 폭, 꼭대기 y, 지붕] · 중간 빌딩은 같은 꼴에 옅게(하늘빛 섞음) */
  var CITY_NEAR = [[0.30, 1.05, 0.24, 3.70, 'step'], [1.62, 0.92, 0.22, 2.95, 'slant'], [3.30, 0.98, 0.22, 3.30, 'flat'], [4.55, 1.22, 0.30, 2.10, 'slant'], [6.02, 1.55, 0.38, 1.05, 'spire'], [8.05, 1.10, 0.27, 1.62, 'step'], [9.38, 1.40, 0.32, 2.55, 'flat']];
  var CITY_MID = [[1.10, 0.62, 0.15, 3.95, 'flat'], [2.78, 0.66, 0.16, 3.55, 'step'], [5.30, 0.62, 0.15, 3.10, 'flat'], [7.55, 0.66, 0.16, 2.70, 'slant'], [8.95, 0.52, 0.13, 3.35, 'flat'], [10.30, 0.70, 0.16, 3.05, 'step']];
  function towerPath(g, x, w, top, base, crown) {
    g.beginPath();
    if (crown === 'slant') { g.moveTo(x, base); g.lineTo(x, top + w * 0.42); g.lineTo(x + w, top); g.lineTo(x + w, base); }
    else if (crown === 'step') { var a = top + 0.38, i = w * 0.16; g.moveTo(x, base); g.lineTo(x, a); g.lineTo(x + i, a); g.lineTo(x + i, top); g.lineTo(x + w - i, top); g.lineTo(x + w - i, a); g.lineTo(x + w, a); g.lineTo(x + w, base); }
    else { g.moveTo(x, base); g.lineTo(x, top); g.lineTo(x + w, top); g.lineTo(x + w, base); }
    g.closePath();
  }
  function tower(g, P, q, base, haze, R) {
    var x = q[0], w = q[1], d = q[2], top = q[3], crown = q[4], fh = 0.062, lg, i;
    /* 옆면(오른쪽 그늘) : 위 끝이 살짝 내려가 깊이감 */
    var st = crown === 'step' ? top + 0.38 : crown === 'slant' ? top : top;
    g.beginPath(); g.moveTo(x + w, base); g.lineTo(x + w, st); g.lineTo(x + w + d, st + d * 0.32); g.lineTo(x + w + d, base); g.closePath();
    lg = g.createLinearGradient(0, st, 0, base); lg.addColorStop(0, P.side[0]); lg.addColorStop(1, P.side[1]); g.fillStyle = lg; g.fill();
    g.save(); g.clip(); g.strokeStyle = rgba('#FFFFFF', P.line * 0.45); g.lineWidth = 0.0032;
    for (var fy = base - fh; fy > st; fy -= fh) { g.beginPath(); g.moveTo(x + w, fy); g.lineTo(x + w + d, fy + d * 0.06); g.stroke(); }
    g.restore();
    /* 앞면 유리 : 위 = 하늘 비침(밝게) → 아래 짙게 + 왼쪽 빛 */
    towerPath(g, x, w, top, base, crown);
    lg = g.createLinearGradient(0, top, 0, base); lg.addColorStop(0, P.gT); lg.addColorStop(0.55, mixc(P.gT, P.gB, 0.55)); lg.addColorStop(1, P.gB); g.fillStyle = lg; g.fill();
    g.save(); g.clip();
    lg = g.createLinearGradient(x, 0, x + w, 0); lg.addColorStop(0, rgba('#FFFFFF', 0.16)); lg.addColorStop(0.45, rgba('#FFFFFF', 0)); lg.addColorStop(1, rgba('#06102A', 0.18)); g.fillStyle = lg; g.fillRect(x, top - 1, w, base - top + 1);
    /* 하늘 반사 사선 띠 둘 */
    [[0.05, 0.42, 0.30], [0.55, 0.70, 0.16]].forEach(function (s) { var x0 = x + w * s[0], x1 = x + w * s[1], k = (base - top) * 0.55;
      var sg = g.createLinearGradient(x0, 0, x1 + k, 0); sg.addColorStop(0, rgba('#FFFFFF', 0)); sg.addColorStop(0.5, rgba('#FFFFFF', s[2])); sg.addColorStop(1, rgba('#FFFFFF', 0)); g.fillStyle = sg;
      g.beginPath(); g.moveTo(x0, base); g.lineTo(x1, base); g.lineTo(x1 + k, top - 0.5); g.lineTo(x0 + k, top - 0.5); g.closePath(); g.fill(); });
    /* 커튼월 격자 : 층 줄(흰, 가늘게) + 멀리언(짙게) + 불 켜진 창 */
    var nm = Math.max(4, Math.round(w / 0.085)), mw = w / nm;
    if (P.lit) for (var cy = base - fh; cy > top; cy -= fh) for (i = 0; i < nm; i++) if (R() < P.lit * (1 - haze)) { g.fillStyle = R() < 0.75 ? rgba('#FFD08A', 0.62 + R() * 0.3) : rgba('#D6E6FF', 0.55); g.fillRect(x + i * mw + 0.004, cy + 0.006, mw - 0.008, fh - 0.012); }
    g.strokeStyle = rgba('#FFFFFF', P.line); g.lineWidth = 0.0034;
    for (fy = base - fh; fy > top - 0.01; fy -= fh) { g.beginPath(); g.moveTo(x, fy); g.lineTo(x + w, fy); g.stroke(); }
    g.strokeStyle = rgba('#06102A', P.mul); g.lineWidth = 0.0040;
    for (i = 1; i < nm; i++) { g.beginPath(); g.moveTo(x + i * mw, top - 0.01); g.lineTo(x + i * mw, base); g.stroke(); }
    if (haze) { g.fillStyle = rgba(P.far[0], haze); g.fillRect(x, top - 1, w, base - top + 1); }
    g.restore();
    /* 모서리 빛(왼쪽) + 윤곽 */
    g.strokeStyle = rgba('#FFFFFF', P.edge * (1 - haze)); g.lineWidth = 0.007; g.beginPath(); g.moveTo(x, base); g.lineTo(x, crown === 'step' ? top + 0.38 : crown === 'slant' ? top + w * 0.42 : top); g.stroke();
    towerPath(g, x, w, top, base, crown); g.strokeStyle = rgba('#06102A', 0.45 * (1 - haze * 0.6)); g.lineWidth = 0.0045; g.stroke();
    if (crown === 'flat') { g.fillStyle = rgba('#FFFFFF', 0.30 * (1 - haze)); g.fillRect(x, top, w, 0.035); }
    if (crown === 'spire') { var cx = x + w / 2; g.fillStyle = mixc(P.gT, '#FFFFFF', 0.15); g.beginPath(); g.moveTo(cx - w * 0.16, top); g.lineTo(cx, top - 0.42); g.lineTo(cx + w * 0.16, top); g.closePath(); g.fill();
      g.strokeStyle = rgba('#06102A', 0.45); g.lineWidth = 0.0045; g.stroke(); g.strokeStyle = mixc(P.gT, '#FFFFFF', 0.3); g.lineWidth = 0.012; g.beginPath(); g.moveTo(cx, top - 0.42); g.lineTo(cx, top - 0.78); g.stroke();
      if (P.lit) { g.fillStyle = '#FF6B5E'; g.beginPath(); g.arc(cx, top - 0.79, 0.018, 0, 6.2832); g.fill(); } }
  }
  /* 먼 스카이라인 : 또렷한 실루엣 + 아주 옅은 층 줄 */
  function farline(g, col, base, h0, h1, seed, P) {
    var R = seeded(seed), x = -0.1;
    while (x < W + 0.1) { var w = 0.28 + R() * 0.5, h = h0 + R() * (h1 - h0), t = base - h;
      g.fillStyle = col; g.fillRect(x, t, w - 0.03, base - t);
      if (R() < 0.3) g.fillRect(x + w * 0.3, t - 0.18, w * 0.35, 0.2);
      g.fillStyle = rgba('#FFFFFF', P.lit ? 0.05 : 0.10); for (var fy = t + 0.07; fy < base; fy += 0.07) g.fillRect(x, fy, w - 0.03, 0.004);
      if (P.lit) { g.fillStyle = rgba('#FFD08A', 0.35); for (fy = t + 0.08; fy < base; fy += 0.07) if (R() < 0.12) g.fillRect(x + R() * (w - 0.1), fy, 0.05, 0.03); }
      x += w; }
  }
  function city(g, tone) {
    var P = CITY[tone], R = seeded(tone === 'n' ? 41 : 43), base = H + 0.05, lg = g.createLinearGradient(0, 0, 0, H);
    [0, 0.34, 0.62, 0.84, 1].forEach(function (s, i) { lg.addColorStop(s, P.sky[i]); }); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    glow(g, W * 0.80, H * 0.80, 3.6, P.sun[0], P.sun[1]); glow(g, W * 0.15, H * 0.05, 3.0, '#FFFFFF', tone === 'n' ? 0.06 : 0.22);
    if (tone === 'n') { g.fillStyle = rgba('#FFFFFF', 0.7); for (var i = 0; i < 60; i++) { var sx = R() * W, sy = R() * H * 0.35; g.fillRect(sx, sy, 0.008, 0.008); } }
    farline(g, P.far[0], base, 1.6, 3.2, 5, P); farline(g, P.far[1], base, 0.9, 2.0, 9, P);
    CITY_MID.forEach(function (q) { tower(g, P, q, base, 0.42, R); });
    CITY_NEAR.forEach(function (q) { tower(g, P, q, base, 0, R); });
    lg = g.createLinearGradient(0, H - 1.3, 0, H); lg.addColorStop(0, rgba(P.side[1], 0)); lg.addColorStop(1, rgba(P.side[1], tone === 'n' ? 0.65 : 0.35)); g.fillStyle = lg; g.fillRect(0, H - 1.3, W, 1.3);
  }
  function jpgQ(o) { return o.c.toDataURL('image/jpeg', 0.95).replace(/^data:image\/jpeg;base64,/, ''); }
  /* 고급 판 그림 : lb = 표지·맺음, ld = 간지, lp = 내용 쪽(H3) · 쪽 그림 S 를 잘라 넣기(cover 맞춤 · 비율 ≤ 1) */
  /* 실사 사진(2026-12-23 아빠 「실사 그림으로 하던지 AI그려서하면안돼 이모티콘 애들 장난같잖아」) : H1 = 해 질 녘 도시 스카이라인, H2 = 유리 커튼월 고층 빌딩, H3 = 유리 외벽 빌딩(좌우 뒤집음)
     - 출처 = Pexels(무료 상업 이용, 출처 표기 의무 없음 · pexels.com/license) 40081298 · 37320179 · 323705 → 쪽 크기 3250×2250(300ppi)로 줄여 자름(키우지 않음, 흐림 0)
     - 파일 = 이 js 와 같은 폴더 lux_h1~3.jpg · 못 읽으면 종전 직접 그림 city() 로 */
  var LUX_BASE = (function () { try { var c = document.currentScript; return c && c.src ? c.src.replace(/[^\/]*(\?.*)?$/, '') : ''; } catch (e) { return ''; } })();
  function luxPhoto(cb) { var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { cb(null); }; im.src = LUX_BASE + 'lux_h' + LUX + '.jpg?v=1'; }
  function luxImg(ph) {
    var S = cnv(W, H), B = cnv(W, H), D = cnv(W, H), g, lg, Pg = null;
    if (ph) { var pr = Math.max(W / ph.width, H / ph.height); S.g.imageSmoothingQuality = 'high'; S.g.drawImage(ph, (W - ph.width * pr) / 2, 0, ph.width * pr, ph.height * pr); } else city(S.g, LUX === 1 ? 'n' : 'd');
    var put = function (g, x, y, w, h, fy) { var r = Math.max(w / W, h / H), dw = W * r, dh = H * r; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(S.c, x + (w - dw) / 2, y + (h - dh) * fy, dw, dh); g.restore(); };
    if (LUX === 1) {
      g = B.g; put(g, 0, 0, W, H, 0); lg = g.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, rgba('#0B1733', 0.90)); lg.addColorStop(0.40, rgba('#0F1D38', 0.82)); lg.addColorStop(0.62, rgba('#14264A', 0.38)); lg.addColorStop(1, rgba('#14264A', 0.10)); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      lg = g.createLinearGradient(0, 5.4, 0, H); lg.addColorStop(0, rgba('#0B1733', 0)); lg.addColorStop(0.45, rgba('#0B1733', 0.72)); lg.addColorStop(1, rgba('#0B1733', 0.85)); g.fillStyle = lg; g.fillRect(0, 5.4, W, H - 5.4);
      glow(g, W * 0.92, H * 0.96, 3.4, '#C9B27C', 0.10);
      g = D.g; put(g, 0, 0, W, H, 0); g.fillStyle = rgba('#14264A', 0.18); g.fillRect(0, 0, W, H);
      lg = g.createLinearGradient(4.3, 0, 4.75, 0); lg.addColorStop(0, rgba('#14264A', 0.97)); lg.addColorStop(1, rgba('#14264A', 0)); g.fillStyle = rgba('#14264A', 0.97); g.fillRect(0, 0, 4.3, H); g.fillStyle = lg; g.fillRect(4.3, 0, 0.45, H);
    } else if (LUX === 2) {
      g = B.g; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); put(g, 3.4, 0, W - 3.4, 3.55, 0.12);
      g = D.g; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); put(g, 0, 0, W, 2.9, 0.08);
    } else {
      g = B.g; put(g, 0, 0, W, H, 0); lg = g.createLinearGradient(0, 3.4, 0, H); lg.addColorStop(0, rgba('#14264A', 0)); lg.addColorStop(1, rgba('#14264A', 0.38)); g.fillStyle = lg; g.fillRect(0, 3.4, W, H - 3.4);
      g = D.g; put(g, 0, 0, W, H, 0); lg = g.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, rgba('#0B1733', 0.84)); lg.addColorStop(0.55, rgba('#14264A', 0.68)); lg.addColorStop(1, rgba('#14264A', 0.40)); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      Pg = cnv(W, H); dawn(Pg.g, W, H, 0.3); var t = cnv(W, 0.9); put(t.g, 0, 0, W, 0.9, 0.22); t.g.fillStyle = rgba('#F3F6FB', 0.70); t.g.fillRect(0, 0, W, 0.9);
      var m = t.g.createLinearGradient(0, 0.35, 0, 0.9); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); t.g.globalCompositeOperation = 'destination-out'; t.g.fillStyle = m; t.g.fillRect(0, 0, W, 0.9); Pg.g.drawImage(t.c, 0, 0, W, 0.9);
    }
    ARTI.lb = jpgQ(B); ARTI.ld = jpgQ(D); if (Pg) ARTI.lp = jpgQ(Pg); ARTI.lux = LUX; ARTI.cv = { lb: B.c, ld: D.c, lp: Pg && Pg.c }; ARTI.png = {};   /* PPT 배경 = 같은 그림 PNG(처음 쓸 때 한 번 만듦) */
  }
  /* 쪽 머리 : 바탕 → 맨 위 줄(보고서 이름 · 장 이름, 쪽 번호는 foot 이 같은 줄 오른쪽에) → 제목 → 괘선 → 내용 판 */
  function chromeL(K, title) {
    if (LUX === 1) { K.rect(0, 0, W, H, 'F5F7FB'); K.rect(0, 0, W, 0.06, LN); }
    else if (LUX === 2) K.rect(0, 0, W, H, 'FFFFFF');
    else if (!artBg(K, 'lp')) K.rect(0, 0, W, H, 'E8EEF6');
    if (LUXNM) K.t(LUXNM, X0, 0.13, 12, false, LUX === 3 ? '2A344A' : '55607A');   /* H3 = 옅은 사진 띠 위라 진하게(실대비 4.25 → 4.5↑) */
    var t = rp(title), fs = K.fit(t, W - 1.4, 22, true), ty = 0.36 + (22 - fs) * 0.5 / 72;
    if (LUX === 2) { K.rect(X0, 0.43, 0.13, 0.13, '1F3A68'); K.t(t, X0 + 0.24, ty, fs, true, '1F3A68'); }
    else if (LUX === 3) { K.rr(X0, 0.38, 0.075, 0.34, 0.035, '2F7FD0'); K.t(t, X0 + 0.20, ty, fs, true, '1F3A68'); }
    else K.t(t, X0, ty, fs, true, '1F3A68');
    K.line(X0, 0.81, X0 + CW, 0.81, LUX === 1 ? LG : LUX === 2 ? '1F3A68' : '8E9DB6', LUX === 2 ? 1.1 : 0.9);
    if (LUX === 2) K.line(X0, 7.0, X0 + CW, 7.0, 'C9D6EA', 0.6);
    else K.rr(X0 - 0.16, 0.9, CW + 0.32, 6.08, 0.14, 'FFFFFF', LUX === 1 ? 'DDE3EC' : 'C9D6EA', 0.75, LUX === 1 ? 1 : 0.74);
  }
  function footL(K, no, total) {
    K.t((LUXCH ? LUXCH.no + '  ' + rp(LUXCH.title) + '     ' : '') + no + ' / ' + total, X0 + CW, 0.13, 12, false, LUX === 3 ? '2A344A' : '55607A', 'right');
    K.runs([{ t: '본 자료 = ', col: RDC.foot }, { t: '일반적 정보 제공 목적', b: true, col: RDC.ink }, { t: ', 실제 적용 시 개별 사안별 법률적 검토 및 ', col: RDC.foot }, { t: '전문가 자문 필수', b: true, col: RDC.ink }], X0, 7.08, 12);
    if (RP_BRAND) K.t(luxCtr() + (RP_FO ? '  ' + RP_FO.replace(' ', '') : ''), X0 + CW, 7.08, 12, false, RDC.foot, 'right');
  }
  /* ══ H2 내용 쪽(리서치 리포트형 · geo(1) 일 때 render 가 부름) : 흰 바탕, 사진 없음, 강조색 하나(2F7FD0) ══ */
  function pageH2(K, p, no, total, M) {
    K.rect(0, 0, W, H, 'FFFFFF');
    var rh = (LUXNM || '') + (LUXCH ? '     ' + LUXCH.no + '  ' + rp(LUXCH.title) : '');   /* 쪽 머리 왼쪽 = 보고서 이름 + 장 */
    if (rh) K.t(rh, HX, 0.13, 12, false, '55607A'); K.t(no + ' / ' + total, HX + HW, 0.13, 12, false, '55607A', 'right');
    K.line(HX, 0.38, HX + HW, 0.38, 'C9D6EA', 0.6);
    var t = rp(p.title), fs = K.fit(t, HW - 0.25, 13, true); K.rect(HX, 0.50, 0.11, 0.11, '2F7FD0'); K.t(t, HX + 0.20, 0.45, fs, true, '1F3A68');
    var c = !p.noConcl && p.concl && p.concl.h2 ? p.concl : null;
    if (c) c.L.forEach(function (L, i) { K.runs(L, HX, HY + i * c.lh, c.fs); });
    K.line(HX, c ? HY + c.h + 0.10 : 0.80, HX + HW, c ? HY + c.h + 0.10 : 0.80, '1F3A68', 1.1);
    if (c && p.kf && p.kf.length) kfStrip(K, p.kf, c.top);
    footH2(K, M);
  }
  /* 왼쪽 핵심 숫자 띠 : kf = [[이름, 값, 강조, 덧말]] 2~3개 · 값 = 이미 쪽에 있는 화면 계산 값(새 계산 없음) */
  function kfStrip(K, kf, y) {
    var x = HX, w = KFW, iw = w - 0.28; K.rect(x, y, w, BOT - y, 'F3F6FB'); K.rect(x, y, w, 0.04, '1F3A68');
    K.t('핵심 숫자', x + 0.14, y + 0.16, 13, true, '1F3A68'); var yy = y + 0.58;
    /* 덧말 줄 수(2026-12-24 일꾼 공개올리기) : 쉼표 줄 나눔으로 덧말이 3줄이 되면 2줄 자르기가 「본인 개인 매입 대비」를 지웠음 → 띠 높이 안에 들면 4줄까지, 안 들면 전처럼 2줄 */
    var LH = 12 * 1.22 / 72, kfH = function (n) { return kf.slice(0, 3).reduce(function (a, k) { var L = K.wrap(rp(k[0]), 12, false, iw).slice(0, 2), v = tx(k[1]), vf = K.fit(v, iw, 22, true), sn = k[3] ? Math.min(n, K.wrap(rp(k[3]), 12, false, iw).length) : 0; return a + L.length * LH + 0.05 + vf * 1.2 / 72 + 0.04 + sn * LH + 0.34; }, 0); };
    var SUBN = (y + 0.58 + kfH(4) <= BOT - 0.05) ? 4 : 2;
    kf.slice(0, 3).forEach(function (k, i) {
      var L = K.wrap(rp(k[0]), 12, false, iw).slice(0, 2), v = tx(k[1]), vf = K.fit(v, iw, 22, true), sL = k[3] ? K.wrap(rp(k[3]), 12, false, iw).slice(0, SUBN) : [];
      if (i) { K.line(x + 0.14, yy - 0.16, x + w - 0.14, yy - 0.16, 'C9D6EA', 0.6); }
      K.tl(L, x + 0.14, yy, 12, false, '55607A', 'left', 12 * 1.22 / 72); yy += L.length * 12 * 1.22 / 72 + 0.05;
      K.t(v, x + 0.14, yy, vf, true, k[2] ? '2F7FD0' : '1F3A68'); yy += vf * 1.2 / 72 + 0.04;
      if (sL.length) { K.tl(sL, x + 0.14, yy, 12, false, '55607A', 'left', 12 * 1.22 / 72); yy += sL.length * 12 * 1.22 / 72; }
      yy += 0.34; });
  }
  /* 쪽 아래 : 출처·가정 한 줄(12pt) → 얇은 괘선 → 면책 문구, 기관명 */
  function footH2(K, M) {
    if (M) { var si = !M.strat || M.strat.inh !== false;
      K.t('출처 : 입력 자료 기준 계산, 기준일 ' + dt2(M.d0) + '     가정 : 시가 연 ' + Math.round(M.gr * 1000) / 10 + '% 상승' + (si ? ', 상속개시 = 첫 이전일 + ' + M.gy + '년 + 1일' : ''), HX, BOT + 0.07, 12, false, '55607A'); }
    K.line(HX, 7.01, HX + HW, 7.01, 'C9D6EA', 0.6);
    K.runs([{ t: '본 자료 = ', col: RDC.foot }, { t: '일반적 정보 제공 목적', b: true, col: RDC.ink }, { t: ', 실제 적용 시 개별 사안별 법률적 검토 및 ', col: RDC.foot }, { t: '전문가 자문 필수', b: true, col: RDC.ink }], HX, 7.08, 12);
    if (RP_BRAND) K.t(luxCtr() + (RP_FO ? '  ' + RP_FO.replace(' ', '') : ''), HX + HW, 7.08, 12, false, RDC.foot, 'right');
  }
  /* 표지 핵심 숫자 셋(H2 왼쪽 띠) = 화면 계산 값 그대로(M.kpi, 최선안) */
  function luxKeys(M) {
    if (M.reb) return M.reb.keys;
    if (M.strat && M.strat.inh === false) { var NB = M.nb, NO = NB ? NB.ways.filter(function (w) { return !w.na; }).sort(function (x, y) { return x.total - y.total; }) : [], bb = NO[0]; return [['순자산', ek(M.kpi.net)], ['신규 취득 매입가', NB ? ek(NB.val) : '—'], bb && !bb.base ? ['최소 세부담 감소', ek(-bb.diff)] : ['현재 상속세', ek(M.kpi.t0)]]; }
    var KP = M.kpi, P = M.plan, b = P ? bestW(P) : null, out = [['현재 상속세', ek(KP.t0)], [M.gy + '년 후 상속세', ek(KP.t1)]];
    out.push(b && !b.base ? ['최선안 세부담 감소', ek(-b.diff)] : ['순자산', ek(KP.net)]); return out;
  }
  function coverL(K, M) {
    LUXCH = null; LUXNM = M.name; var ti = M.name, cl = (M.client ? M.client + ' ' : '') + '고객님을 위한', sub = (M.csub || '기준일 ' + dot(M.d0) + ', 증여자 ' + M.giver),
      by = M.today.dot + ' 작성' + (RP_BRAND ? '  |  ' + RP_FOOT + (RP_FO ? ', ' + RP_FO : '') : ''), ctr = luxCtr();
    if (LUX === 1) { artBg(K, 'lb'); var x = 0.85, fs = K.fit(ti, W - 1.7, 42, true);
      K.t('PRIVATE WEALTH REPORT', x, 1.55, 13, true, LG); K.line(x, 2.05, x + 3.2, 2.05, LG, 0.9);
      K.t(cl, x, 2.35, 16, false, 'DDE4F0'); K.t(ti, x, 2.78, fs, true, 'FFFFFF'); K.t(sub, x, 3.70, 14, false, 'DDE4F0');
      K.line(x, 6.05, W - x, 6.05, LG, 0.75); if (ctr) K.t(ctr, x, 6.25, 14, true, 'FFFFFF');
      K.t(by, W - x, 6.27, 13, false, 'DDE4F0', 'right'); if (RP_MAIL) K.t('Email. ' + RP_MAIL, W - x, 6.27 + 13 / 72 * 1.4, 13, false, 'DDE4F0', 'right'); return; }
    if (LUX === 2) { artBg(K, 'lb'); var sw = 3.4, ks = luxKeys(M); K.rect(0, 0, sw, H, '1F3A68');
      K.t('핵심 숫자', 0.5, 0.75, 13, true, 'C9D6EA'); K.line(0.5, 1.12, sw - 0.45, 1.12, '8E9DB6', 0.75);
      ks.forEach(function (k, i) { var y = 1.45 + i * 1.55; K.t(k[0], 0.5, y, 13, false, 'C9D6EA'); K.t(k[1], 0.5, y + 0.30, K.fit(k[1], sw - 0.95, 30, true), true, 'FFFFFF'); if (i < 2) K.line(0.5, y + 1.15, sw - 0.45, y + 1.15, '3E68A6', 0.75); });
      if (ctr) K.t(ctr, 0.5, 6.85, 13, true, 'FFFFFF');
      var x2 = sw + 0.5, fs2 = K.fit(ti, W - x2 - 0.5, 36, true);
      K.t(cl, x2, 3.95, 16, false, '55607A'); K.t(ti, x2, 4.35, fs2, true, '1F3A68'); K.rect(x2, 5.12, 0.8, 0.05, '2F7FD0'); K.t(sub, x2, 5.35, 14, false, '2A344A');
      K.line(x2, 6.25, W - 0.5, 6.25, 'C9D6EA', 0.75); K.t(by, x2, 6.42, 13, false, '55607A'); if (RP_MAIL) K.t('Email. ' + RP_MAIL, x2, 6.42 + 13 / 72 * 1.4, 13, false, '55607A'); return; }
    artBg(K, 'lb'); K.rr(0, 4.45, W, H - 4.45, 0, 'FFFFFF', null, 0, 0.86); K.line(0, 4.45, W, 4.45, 'FFFFFF', 1.2);
    var x3 = 0.85, fs3 = K.fit(ti, W - 1.7, 40, true);
    K.t(cl, x3, 4.75, 16, false, '55607A'); K.t(ti, x3, 5.12, fs3, true, '1F3A68'); K.rect(x3, 5.88, 0.8, 0.05, '2F7FD0'); K.t(sub, x3, 6.08, 14, false, '2A344A');
    K.t(by, x3, 6.62, 13, false, '55607A'); if (RP_MAIL) K.t('Email. ' + RP_MAIL, x3, 6.62 + 13 / 72 * 1.35, 13, false, '55607A');
    if (ctr) K.t(ctr, W - x3, 6.62, 14, true, '1F3A68', 'right');
  }
  function dividerL(K, no, title) {
    LUXCH = { no: no, title: title }; var t = rp(title), ctr = luxCtr();
    if (LUX === 1) { artBg(K, 'ld'); K.line(4.3, 0.9, 4.3, H - 0.9, LG, 0.75);
      K.t(no, 0.85, 1.35, 110, false, LG); K.line(0.85, 3.45, 2.35, 3.45, LG, 1.2);
      var L = K.w(t, 34, true) > 3.2 ? K.wrap(t, 34, true, 3.2) : [t]; K.tl(L, 0.85, 3.70, 34, true, 'FFFFFF', 'left', 34 * 1.2 / 72);
      if (ctr) K.t(ctr, 0.85, 6.85, 13, false, 'DDE4F0'); return; }
    if (LUX === 2) { artBg(K, 'ld'); K.rect(0, 2.9, W, 0.05, '1F3A68');
      K.t(no, 0.85, 3.45, 80, false, '2F7FD0'); K.line(2.75, 3.62, 2.75, 4.85, 'C9D6EA', 0.75);
      var L2 = K.w(t, 34, true) > 6.6 ? K.wrap(t, 34, true, 6.6) : [t]; K.tl(L2, 3.05, 3.85, 34, true, '1F3A68', 'left', 34 * 1.2 / 72);
      K.line(0.85, 6.7, W - 0.85, 6.7, 'C9D6EA', 0.6); if (ctr) K.t(ctr, 0.85, 6.88, 13, false, '55607A'); return; }
    artBg(K, 'ld'); K.t(no, 0.80, 0.95, 150, false, 'FFFFFF'); K.line(0.85, 3.95, 2.85, 3.95, 'FFFFFF', 1.0);
    var L3 = K.w(t, 34, true) > 6 ? K.wrap(t, 34, true, 6) : [t]; K.tl(L3, 0.85, 4.20, 34, true, 'FFFFFF', 'left', 34 * 1.2 / 72);
    if (ctr) K.t(ctr, 0.85, 6.85, 13, false, 'FFFFFF');
  }
  function closingL(K) {
    var bl = [RP_FOOT, RP_FO, RP_MAIL].filter(function (x) { return !!x; }).join('  |  '), ctr = luxCtr();
    if (LUX === 1) { artBg(K, 'lb'); K.t('감사합니다', W / 2, H / 2 - 0.55, 30, true, 'FFFFFF', 'center'); K.line(W / 2 - 0.6, H / 2 + 0.05, W / 2 + 0.6, H / 2 + 0.05, LG, 0.9);
      if (ctr) K.t(ctr, W / 2, H / 2 + 0.25, 14, true, 'FFFFFF', 'center'); if (bl) K.t(bl, W / 2, H / 2 + 0.58, 12, false, 'DDE4F0', 'center'); return; }
    if (LUX === 2) { artBg(K, 'ld'); K.rect(0, 2.9, W, 0.05, '1F3A68'); K.t('감사합니다', W / 2, 4.05, 30, true, '1F3A68', 'center'); K.rect(W / 2 - 0.4, 4.68, 0.8, 0.05, '2F7FD0');
      if (ctr) K.t(ctr, W / 2, 4.92, 14, true, '1F3A68', 'center'); if (bl) K.t(bl, W / 2, 5.25, 12, false, '55607A', 'center'); return; }
    artBg(K, 'lb'); K.rr(0, 4.45, W, H - 4.45, 0, 'FFFFFF', null, 0, 0.86); K.line(0, 4.45, W, 4.45, 'FFFFFF', 1.2);
    K.t('감사합니다', W / 2, 5.0, 30, true, '1F3A68', 'center'); K.rect(W / 2 - 0.4, 5.6, 0.8, 0.05, '2F7FD0');
    if (ctr) K.t(ctr, W / 2, 5.85, 14, true, '1F3A68', 'center'); if (bl) K.t(bl, W / 2, 6.18, 12, false, '55607A', 'center');
  }
  /* 쪽 머리(크레탑 rdChrome) : 진한 띠 0.88in + 왼쪽 위 머리 장식 벡터 1.5in + 흰 제목 x 0.95in 22pt */
  function chrome(K, title) { if (THEME === 'web') return chromeW(K, title); K.rect(0, 0, W, H, RDC.w); K.rect(0, 0, W, BAND, RDC.ink); var F = root.__RPFOV; if (F) F.FOV.pdf(K.doc, F.FOV.corner(1.5, BAND, false), K.IN);
    var t = rp(title), fs = K.fit(t, W - 1.35, 22, true); K.t(t, 0.95, 0.22 + (22 - fs) * 0.5 / 72, fs, true, RDC.w); }
  function foot(K, no, total) {
    if (THEME === 'web' && LUX) return footL(K, no, total); if (THEME === 'web') { if (!ARTI) K.rect(0, 7.02, W, H - 7.02, 'E8EEF6'); } else K.rect(0, 7.00, W, H - 7.00, RDC.w);
    K.runs([{ t: '본 자료 = ', col: RDC.foot }, { t: '일반적 정보 제공 목적', b: true, col: RDC.ink }, { t: ', 실제 적용 시 개별 사안별 법률적 검토 및 ', col: RDC.foot }, { t: '전문가 자문 필수', b: true, col: RDC.ink }], X0, 7.08, 12);
    K.t([RP_BRAND ? RP_BRAND + (RP_FO ? ' ' + RP_FO.replace(' ', '') : '') : '', no + ' / ' + total].filter(function (x) { return !!x; }).join('   '), X0 + CW, 7.08, 12, false, RDC.foot, 'right');
  }
  /* 표지(크레탑 rdCover 골드) : 흰 바탕 + 줄무늬 벡터 + 로고 + 가운데 글 */
  function divider(K, no, title) { if (THEME === 'web') return dividerW(K, no, title);
    var F = root.__RPFOV; K.rect(0, 0, W, H, RDC.w);
    if (F) { if (typeof K.doc.divImg === 'function') K.doc.divImg(F); else K.img(F.div, F.FOV.DV.px, 0, F.FOV.DV.pw, H, 'RP_DIV'); F.FOV.pdf(K.doc, F.FOV.divPoly(), K.IN); }
    K.t(no, 0.71, 1.90, 96, true, RDC.gold); K.rect(0.71, 3.90 - 0.22, 1.39, 0.04, RDC.gold);
    var t = rp(title), fs = 34, L = K.w(t, fs, true) > 4.6 ? K.wrap(t, fs, true, 4.4) : [t];   /* 크기 34 고정 · 길면 두 줄(글자 크기 가짓수 늘리지 않음) */ K.tl(L, 0.71, 3.90, fs, true, RDC.ink, 'left', fs * 1.2 / 72);
    if (RP_BRAND) K.t(RP_BRAND, 0.575, 7.08, 12, false, RDC.muted);
  }
  /* 맺음(크레탑 rdClosing 골드) */
  function closing(K) { if (THEME === 'web') return closingW(K);
    var F = root.__RPFOV; K.rect(0, 0, W, H, RDC.ink);
    if (F) { K.img(F.close, 0, 0, W, 6.709, 'RP_CLOSE'); if (RP_BRAND) { try { if (typeof K.doc.fovLogo === 'function') K.doc.fovLogo(0.41, 0.345, 2.403, 0.189, 'FFFFFF'); else F.logo.pdf(K.doc, 0.41 * K.IN, 0.345 * K.IN, 2.403 * K.IN, 0.189 * K.IN, 'FFFFFF'); } catch (e) {} } }
    K.rect(0, 6.709, W, 0.791, RDC.ink);   /* 종전 513528 = ink 와 비슷한 갈색(⑪) */
    K.shade(0, H / 2 - 0.62, W, 1.24, '000000', 0.65);
    K.t('감사합니다', W / 2, H / 2 - 0.26, 22, true, RDC.w, 'center');
    if (RP_BRAND) K.t([RP_FOOT, RP_FO, RP_MAIL].filter(function (x) { return !!x; }).join('  |  '), W / 2, H / 2 + 0.30, 12, false, RDC.line, 'center');
  }
  /* 목차(크레탑 목차 쪽) : 장, 내용, 쪽 */
  function tocBlock(K, chs, CW) {
    CW = CW || G0.CW; var rh = 0.62, Hh = 0.66 + chs.length * rh;
    return { h: Hh, draw: function (x, y) { K.rect(x, y, CW, 0.66, RDC.ink); K.t('장', x + 0.1, y + 0.22, 13, true, RDC.w); K.t('내용', x + 1.17, y + 0.22, 13, true, RDC.w); K.t('쪽', x + CW - 0.1, y + 0.22, 13, true, RDC.w, 'right');
      chs.forEach(function (c, i) { var yy = y + 0.66 + i * rh; K.t(c.no, x + 0.48, yy + 0.19, 15, true, RDC.ink); K.t(rp(c.title), x + 1.17, yy + 0.19, 15, true, RDC.ink); K.t(String(c.page), x + CW - 0.1, yy + 0.19, 15, false, RDC.body, 'right'); K.line(x, yy + rh, x + CW, yy + rh, RDC.line, 0.75); }); } };
  }

  /* ══ 쪽 나누기 : 쪽마다 [결론 띠 → 부품] · 넘치면 같은 제목 (1/2) · 표는 줄 단위로 잘라 다음 쪽(머리줄 되풀이 · 크레탑 cutTb) ══ */
  function lay(K, title, conclT, blocks) {
    var c = concl(K, conclT), top = bodyTop(c), gap = 0.16, pages = [], cur = [], y = top, Q = blocks.slice();
    var rest = function () { return Q.reduce(function (a, q) { return a + q.h + gap; }, 0); };
    var brk = function () { var mv = []; while (cur.length && cur[cur.length - 1].b.cap) mv.unshift(cur.pop().b);   /* 제목 줄은 다음 부품과 같이 */
      if (cur.length) pages.push(cur); cur = []; y = top; return mv; };
    while (Q.length) {
      var b = Q.shift();
      if (b.fit && y + b.h > BOT + 0.005) { var f1 = b.fit(BOT - y); if (y + f1.h <= BOT + 0.005) b = f1; else if (b.h > BOT - top - 0.45) b = b.fit(BOT - top - 0.45); }   /* 그림 = 쪽 안에 줄여 맞춤 */
      if (y + b.h > BOT + 0.005) {
        if (b.rowsCut && b.nRows > 1) { var best = null, mn = b.nRows >= 6 ? 3 : 1;   /* 잘린 표 = 앞뒤 3줄 이상 */
          for (var k = b.nRows - mn; k >= mn; k--) { var two = b.rowsCut(k); if (two && y + two[0].h <= BOT) { best = two; break; } }
          if (best && !(b.nRows < 6 && b.h <= BOT - top)) { cur.push({ b: best[0], y: y }); brk(); Q.unshift(best[1]); continue; } }
        /* 뒤에 남은 게 짧은 설명뿐 = 앞 표 끝 3줄을 같이 넘겨 설명이 홀로 남지 않게 */
        var lt = cur.length ? cur[cur.length - 1] : null;
        if (!b.rowsCut && lt && lt.b.rowsCut && lt.b.nRows >= 6 && b.h + rest() <= 1.6) { var tw = lt.b.rowsCut(lt.b.nRows - 3); if (tw) { cur.pop(); cur.push({ b: tw[0], y: lt.y }); brk(); Q.unshift(b); Q.unshift(tw[1]); continue; } }
        if (cur.some(function (q) { return !q.b.cap; })) { var mv = brk(); Q.unshift(b); for (var m = mv.length - 1; m >= 0; m--) Q.unshift(mv[m]); continue; }
      }
      cur.push({ b: b, y: y }); y += b.h + gap;
    }
    if (cur.length) pages.push(cur);
    /* H2 : 설명 상자만 다음 쪽으로 넘치면 쪽을 늘리지 않고 한 줄 안내(전문 = 근거 엑셀 「보고서 설명」 시트 · 아빠 「넘치면 자세히는 엑셀로」) */
    if (H2ON && pages.length > 1 && pages[pages.length - 1].every(function (q) { return q.b.nt; })) { var lp = pages[pages.length - 1], pv = pages[pages.length - 2], lq = pv[pv.length - 1], y2 = lq.y + lq.b.h + gap,
        nn = lp.reduce(function (a, q) { return a + (q.b.all || []).length; }, 0), ptr = note(K, CW, ['외 설명 ' + nn + '건 = 근거 엑셀 「보고서 설명」 시트']);
      if (y2 + ptr.h <= BOT + 0.005) { pages.pop(); pv.push({ b: ptr, y: y2 }); } }
    return pages.map(function (P, i) { return { title: title + (pages.length > 1 ? ' (' + (i + 1) + '/' + pages.length + ')' : ''), concl: c, items: P, over: P.some(function (q) { return q.y + q.b.h > BOT + 0.005; }) }; });
  }
  /* 계산 과정 표 : rows=[[단계, 금액, 사유], …] · em = 결과 줄(붉은 글) */
  function calcTbl(K, w, ct, fs, py) {
    var hi = {}, red = {}, sum = {};
    /* 기간 합계 표(2026-12-14 아빠 「임대료 수입 기타수입등 1년치를 기준으로 해서 ×연수를 하는게 맞지.않아??? 그래야 검증이 되지」) : rows=[[항목, 1년차, 산식, N년 합계, 사유, kind]] */
    if (ct.per) { ct.rows.forEach(function (r, i) { if (r[5] === 'em') red[i] = 1; if (r[5] === 'sum' || r[5] === 'em') sum[i] = 1; });
      return table(K, w, { head: ['항목', '1년차 금액', '산식', ct.h3 || 'N년 합계', '사유, 근거'], rows: ct.rows.map(function (r) { return [r[0], r[1], r[2], r[3], r[4] || '']; }), fs: fs || 12, py: py, red: red, sum: sum,
        cols: [{ f: 2.35, al: 'left' }, { f: 1.15, al: 'right', b: true }, { f: 3.35, al: 'left' }, { f: 1.2, al: 'right', b: true }, { f: 1.95, al: 'left' }] }); }
    ct.rows.forEach(function (r, i) { if (r[3] === 'em') red[i] = 1; if (r[3] === 'sum' || r[3] === 'em') sum[i] = 1; });
    return table(K, w, { head: [ct.h0 || '단계', ct.h1 || '금액', ct.h2 || '사유, 근거'], rows: ct.rows.map(function (r) { return [r[0], r[1], r[2] || '']; }), fs: fs || 12.5, py: py, red: red, sum: sum, cols: [{ f: 3.0 }, { f: 1.6, al: 'right', b: true }, { f: 4.0, al: 'left' }] });
  }
  /* 장 묶음 → 쪽 목록 */
  function render(K, M, doc, ppt) {
    var P = pagesOf(K, M), total = P.length, log = { pages: total, over: [], kinds: [] }; K.geoN = 0; K.geoBad = [];
    P.forEach(function (p, i) { K.pg = i + 1;
      if (ppt) doc.newSlide(p.div ? 'div' : ''); else if (i) doc.addPage([W * 72, H * 72], 'landscape');
      if (p.cover) { cover(K, M); log.kinds.push('표지'); return; }
      if (p.div) { divider(K, p.no, p.title); log.kinds.push('간지 ' + p.no + ' ' + p.title); return; }
      if (p.close) { closing(K); log.kinds.push('맺음'); return; }
      if (H2ON) pageH2(K, p, i + 1, total, M);
      else { chrome(K, p.title); if (!p.noConcl && p.concl) drawConcl(K, p.concl); }
      p.items.forEach(function (q) { q.b.draw(q.x != null ? q.x : p.wide ? HX : X0, q.y); });
      if (H2ON) { if (p.over) log.over.push(i + 1); log.kinds.push(p.title); return; }
      if (p.over) log.over.push(i + 1);
      foot(K, i + 1, total); log.kinds.push(p.title);
    });
    log.chs = M.chs; log.geo = { n: K.geoN, bad: K.geoBad };   /* 화살표 좌표 검사(시작, 끝 = 상자 변 가운데 2pt 이내) */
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
    var setF = function (b, s, c) { doc.setFont('FS', b ? 'bold' : 'normal'); doc.setFontSize(Math.max(MINF, s)); doc.setTextColor('#' + (c || '000000')); };
    var K = new K_(doc, IN, setF); M.spec = M.mk(K); var log = render(K, M, doc, false);
    doc.setProperties({ title: (M.client ? M.client + ' ' : '') + '고객님을 위한 ' + M.name, author: RP_BRAND || '' });
    return Promise.resolve({ blob: doc.output('blob'), info: log });
  }
  /* PPT = 같은 쪽 나눔(글자 폭은 같은 글꼴 jsPDF 로 잼) · 그리기만 PptxGenJS 도형 · 간지 사진 = 슬라이드 마스터 한 번(크레탑 FOV.pptMaster 와 같은 방식) */
  function PDoc(real, pres) { this.real = real; this.pres = pres; this.sl = null; this.fill = 'FFFFFF'; this.draw = '000000'; this.lw = 0.75; this.bold = false; this.fs = 12; this.tc = '000000'; this.n = 0; this.dash = null; }
  (function (P) {
    var I = 72, hx = function (c) { return String(c || '000000').replace('#', '').toUpperCase(); };
    P.newSlide = function (kind) { var F = root.__RPFOV;
      { this.sl = this.pres.addSlide(); this.sl.background = { color: 'FFFFFF' }; } };
    P.bgImg = function (b64, typ) { this.sl.background = { data: 'image/' + (typ || 'jpeg') + ';base64,' + b64 }; };   /* 웹 디자인 배경 그림 = 슬라이드 배경(글 칸 편집 그대로) */
    P.divImg = function (F) { /* 간지 사진 = 슬라이드에 직접(흰 바탕 네모 위 · 마스터에 두면 흰 네모가 덮음 — 2026-12-14 아빠 「챕터마다 옆에 건물 사진 없다」) */ this.sl.addImage({ data: 'image/jpeg;base64,' + F.div, x: F.FOV.DV.px, y: 0, w: F.FOV.DV.pw, h: 7.5 }); this.n++; };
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
    P.rrect = function (x, y, w, h, r, fill, line, lw, op) { this.sl.addShape(this.pres.ShapeType.roundRect, { x: x, y: y, w: Math.max(0.001, w), h: Math.max(0.001, h), rectRadius: Math.max(0, Math.min(r, w / 2, h / 2)), fill: fill ? { color: hx(fill), transparency: op != null && op < 1 ? Math.round((1 - op) * 100) : 0 } : { type: 'none' }, line: line ? { color: hx(line), width: lw || 0.75 } : this.NOL }); this.n++; };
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
    var setF = function (b, s, c) { doc.setFont('FS', b ? 'bold' : 'normal'); doc.setFontSize(Math.max(MINF, s)); doc.setTextColor('#' + (c || '000000')); };
    var K = new K_(doc, 72, setF); M.spec = M.mk(K); var log = render(K, M, doc, true); log.shapes = doc.n;
    var dd = !!(ARTI && ARTI.cv);
    return pres.write({ outputType: 'blob' }).then(function (b) { return dd ? pptDedupe(b) : b; }).then(function (b) { return { blob: b, info: log }; });
  }
  /* 같은 배경 PNG 가 슬라이드마다 따로 들어가 PPT 가 40MB 가 되던 것 → 같은 그림은 파일 하나를 같이 가리키게(2026-12-23 · 고급 판만) */
  function pptDedupe(b) {
    var Z = root.JSZip; if (!Z) return Promise.resolve(b);
    return Z.loadAsync(b).then(function (z) {
      var media = Object.keys(z.files).filter(function (n) { return /^ppt\/media\/./.test(n) && !z.files[n].dir; });
      return Promise.all(media.map(function (n) { return z.file(n).async('base64').then(function (t) { return [n, t]; }); })).then(function (L) {
        var first = {}, map = {}; L.forEach(function (p) { if (first[p[1]]) map[p[0].slice(10)] = first[p[1]].slice(10); else first[p[1]] = p[0]; });
        var dup = Object.keys(map); if (!dup.length) return b;
        var rels = Object.keys(z.files).filter(function (n) { return /^ppt\/slides\/_rels\/.*\.rels$/.test(n); });
        return Promise.all(rels.map(function (n) { return z.file(n).async('string').then(function (x) { var y = x.replace(/\.\.\/media\/([^"]+)/g, function (m, f) { return map[f] ? '../media/' + map[f] : m; }); if (y !== x) z.file(n, y); }); })).then(function () {
          dup.forEach(function (f) { z.remove('ppt/media/' + f); });
          return z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
        });
      });
    }).catch(function (e) { return b; });
  }

  /* ══ 장 만들기 : 어댑터가 낸 자료(D) → 장마다 쪽(제목, 결론, 부품) · 그리기 부품만 K 에 따라 다시 잼(PDF, PPT 같은 쪽 나눔) ══ */
  /* ══════════ 여기부터 그림판 보고서 본문(2026-12-20 일꾼 그림판크레탑덱) ══════════ */
  var NUMS = [];
  function N(where, v, scr) { if (v == null || !isFinite(v)) return '—'; var t = ek(v); NUMS.push({ where: where, v: Math.round(v), t: t, scr: scr || null }); return t; }
  function Nd(where, v, scr) { if (v == null || !isFinite(v)) return '—'; var t = Math.abs(v) < 0.5 ? '동일' : (v > 0 ? '+' : '△') + ek(Math.abs(v)); NUMS.push({ where: where, v: Math.round(v), t: t, scr: scr || null }); return t; }
  function pc1(v) { return (Math.round(v * 1000) / 10).toLocaleString('ko-KR') + '%'; }
  function dot(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? (+m[1]) + '. ' + (+m[2]) + '. ' + (+m[3]) + '.' : String(s || ''); }
  function today() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return { ymd: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), dot: d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.' }; }
  function inhDay(M, n) { return addYs(M.d0, n, 1); }

  /* ── 날짜(국세기본법 §5① · 지방세기본법 §24① — 토, 일, 공휴일이면 다음 날 · 공휴일 표 = 전략양식/_새쪽3/새쪽.js HOLI 사본) ── */
  var HOLI = ('2026-01-01 2026-02-16 2026-02-17 2026-02-18 2026-03-01 2026-03-02 2026-05-01 2026-05-05 2026-05-24 2026-05-25 2026-06-03 2026-06-06 2026-08-15 2026-08-17 2026-09-24 2026-09-25 2026-09-26 2026-10-03 2026-10-05 2026-10-09 2026-12-25 ' +
    '2027-01-01 2027-02-06 2027-02-07 2027-02-08 2027-02-09 2027-03-01 2027-05-01 2027-05-05 2027-05-13 2027-06-06 2027-08-15 2027-08-16 2027-09-14 2027-09-15 2027-09-16 2027-10-03 2027-10-04 2027-10-09 2027-10-11 2027-12-25 2027-12-27 ' +
    '2028-01-01 2028-01-26 2028-01-27 2028-01-28 2028-03-01 2028-05-01 2028-05-02 2028-05-05 2028-06-06 2028-08-15 2028-10-02 2028-10-03 2028-10-04 2028-10-05 2028-10-09 2028-12-25 ' +
    '2029-01-01 2029-02-12 2029-02-13 2029-02-14 2029-03-01 2029-05-01 2029-05-05 2029-05-07 2029-05-20 2029-05-21 2029-06-06 2029-08-15 2029-09-21 2029-09-22 2029-09-23 2029-09-24 2029-10-03 2029-10-09 2029-12-25').split(' ');
  /* 덱 일정, 기한 날짜 = 두 자리 연도 「27. 3. 2.」(2026-12-21 아빠 「기한은 2026이 아니라 26으로 2027은 27로 표현해서 폭을 줄이자」 · 기준표 N7) · 엑셀, 표지 기준일은 네 자리 그대로 */
  function dt2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[1].slice(2) + '. ' + (+m[2]) + '. ' + (+m[3]) + '.' : String(s || ''); }
  function yy2(t) { return String(t || '').replace(/(^|[^\d])(\d{2})(\d{2})\. (\d{1,2})\. (\d{1,2})\./g, '$1$3. $4. $5.'); }
  function PD(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; }
  function SD(d) { return d.toISOString().slice(0, 10); }
  function addD(d, n) { return new Date(d.getTime() + n * 864e5); }
  function addM(d, n) { var y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate(), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(day, last))); }
  function addYs(s, n, dd) { return SD(addD(addM(PD(s), 12 * n), dd || 0)); }
  function eomPlus(d, n) { return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)); }
  function halfEnd(d) { return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() < 6 ? 6 : 12, 0)); }
  function biz(d) { var x = d, mv = false; for (var i = 0; i < 10; i++) { var w = x.getUTCDay(); if (w === 0 || w === 6 || HOLI.indexOf(SD(x)) >= 0) { x = addD(x, 1); mv = true; } else break; } return { d: x, mv: mv }; }
  function due(d) { var b = biz(d); return { s: SD(b.d), t: dot(SD(b.d)) + (b.mv ? '(휴일 이월)' : '') }; }
  /* 일정 규칙 조문(부록 「근거 법령」에만 · 문구 = 새쪽.js LAW 와 같은 원문 확인분) */
  var LAWN = { g68: '상증법 §68①', g68b: '상증법 §68① 단서', a20g: '지방세법 §20①', a20b: '지방세법 §20①', s105a: '소득세법 §105①1', s105b: '소득세법 §105①2', s105c: '소득세법 §105①3', s110: '소득세법 §110①', x10: '증권거래세법 §10①2', c60: '법인세법 §60①', i67: '상증법 §67①', g47: '상증법 §47②', t276: '조특령 §27의6①2', t306: '조특법 §30의6③', b18: '상증법 §18의2⑤', t114: '지방세법 §114', k5: '국세기본법 §5①', k24: '지방세기본법 §24①', i13: '상증법 §13①', e49: '상증령 §49①', p167: '소득령 §167⑤', i70: '상증법 §70①' };

  /* ── 가계도(2026-12-20 아빠 「부모 연결선에서 각 자녀로, 자녀 ↔ 배우자 연결, 그 자녀 아래로 손자녀 · 자녀법인은 구분선 긋고 따로」 · 기준표 D13)
     묶음(unit) = 혈족 1명 + 배우자 · 묶음 아래 = 그 사람 자녀 묶음들 · 폭 = max(자기 상자 수, 자녀 폭 합) 칸 · 법인 = 오른쪽 세로 구분선 밖 ── */
  function famFig(K, w, M, tz) { tz = tz || 0;   /* tz 0~1 = 한 쪽을 넘칠 때만 세대 사이, 상자 안 여백을 줄임(글자 크기 그대로) */
    var P = M.people, by = {}; P.forEach(function (p) { by[p.id] = p; });
    var fam = P.filter(function (p) { return !p.corp; }), corps = P.filter(function (p) { return p.corp; });
    var spOf = {}; fam.forEach(function (p) { if (p.spOf && by[p.spOf]) spOf[p.spOf] = p; });
    var parOf = function (p) { var m = /^(k\d+|b\d+)g\d+$/.exec(p.id); if (m) return m[1]; if (/^k\d+$/.test(p.id)) return 'me'; if (/^(me|b\d+)$/.test(p.id)) return by.fa ? 'fa' : by.mo ? 'mo' : null; return null; };
    var kids = {}; fam.forEach(function (p) { if (p.spOf && by[p.spOf]) return; var q = parOf(p); if (q && by[q]) (kids[q] = kids[q] || []).push(p); else if (q === 'fa' && by.mo) (kids.mo = kids.mo || []).push(p); });
    var unit = function (p, lv) { var u = { p: p, sp: spOf[p.id] || null, lv: lv }; u.own = u.sp ? 2 : 1; u.ch = (kids[p.id] || []).map(function (c) { return unit(c, lv + 1); });
      u.slots = Math.max(u.own, u.ch.reduce(function (a, c) { return a + c.slots; }, 0)); return u; };
    var rootP = by.fa || by.mo || by.me, root = unit(rootP, 0), maxLv = 0, all = [];
    /* 2026-12-25 미감 시험(자녀 6명 + 배우자 = 한 줄 12칸 → 글자 한 자씩 쪼개짐) — 상자 폭 0.95in 미만이면 수증자 아닌 자녀 배우자, 그다음 수증자 아닌 손자녀를 그림에서 뺌(가족 수 = 핵심 숫자 그대로, 뺀 사람 = 그림 아래 한 줄) */
    var omit = { sp: 0, gk: 0 }, omitId = {}, bwOf = function () { var S0 = root.slots; return ((w - 1.05) - 0.18 * (S0 - 1)) / S0; };
    if (bwOf() < 0.95) { Object.keys(spOf).forEach(function (k) { if (/^k\d+$/.test(k) && spOf[k].recv == null && !spOf[k].giver) { omitId[spOf[k].id] = 1; delete spOf[k]; omit.sp++; } }); root = unit(rootP, 0); }
    if (bwOf() < 0.95) { Object.keys(kids).forEach(function (k) { if (/^k\d+$/.test(k)) { var keep = kids[k].filter(function (c) { if (c.recv == null) omitId[c.id] = 1; return c.recv != null; }); omit.gk += kids[k].length - keep.length; kids[k] = keep; } }); root = unit(rootP, 0); }
    if (omit.sp || omit.gk) M.famOmit = '그림 생략 : ' + [omit.sp ? '자녀 배우자 ' + omit.sp + '명' : '', omit.gk ? '손자녀 ' + omit.gk + '명' : ''].filter(Boolean).join(', ') + '(수증자 아님)';
    (function walk(u) { all.push(u); maxLv = Math.max(maxLv, u.lv); u.ch.forEach(walk); })(root);
    /* 쓰이지 않은 가족(부모 못 찾음) = 맨 아래 줄 홀로 */
    var used = {}; all.forEach(function (u) { used[u.p.id] = 1; if (u.sp) used[u.sp.id] = 1; });
    var orph = fam.filter(function (p) { return !used[p.id] && !omitId[p.id]; }).map(function (p) { return { p: p, sp: null, lv: maxLv + 1, own: 1, ch: [], slots: 1 }; });
    if (orph.length) maxLv++;
    /* 2026-12-25 요청 「가족구조도에 아래쩍게 구분짓고 법인도 넣어주면」 — 세대마다 옅은 띠 + 왼쪽 세대 이름표 · 법인 = 가족 나무 아래 따로 둔 칸(같은 날 「자녀법인은 구분감 줘서 별도로 표현하고 연결하지마」 → 지분 관계선·사람 상자 「법인 지분 n%」 없앰) */
    var LBW = 1.05, BP = 0.07 - 0.04 * tz, meU = null; (function f(u) { if (u.p.id === 'me' || (u.sp && u.sp.id === 'me')) meU = u; u.ch.forEach(f); })(root);
    var meLv = meU ? meU.lv : (by.fa || by.mo ? 1 : 0), kidSp = Object.keys(spOf).some(function (k) { return /^k\d+$/.test(k); });
    var genN = function (lv) { if (orph.length && lv === maxLv) return '그 밖 가족'; var d = lv - meLv; return d < 0 ? '부모' : d === 0 ? (meU && meU.sp ? '본인, 배우자' : '본인') : d === 1 ? (kidSp ? '자녀, 자녀 배우자' : '자녀') : d === 2 ? '손자녀' : '증손자녀'; };
    var gap = 0.18, fw = w - LBW;   /* 가족 나무 = 전체 폭(법인은 아래 따로) */
    var S = root.slots + orph.length, bw = Math.min(1.85, (fw - gap * (S - 1)) / S), vg = (corps.length ? 0.20 : 0.34) * (1 - 0.6 * tz);   /* 법인 칸 있으면 세대 사이 좁혀 한 쪽 안에 */
    var lab = function (p) { var L = []; if (p.giver && p.glab) L.push(p.glab); else if (p.giver) { if (bw < 1.4) L.push('증여자', '(피상속인)'); else L.push('증여자(피상속인)'); } else if (p.corp) { if (p.est) L.push(p.est + '년 설립'); } else L.push(tx(p.rel) + (p.s ? ', ' + tx(p.s) : '')); if (p.recv != null) L.push('수증 ' + (Math.round(p.recv * 10) / 10) + '%'); return L; };
    var bx = function (p) { var b = { name: p.n, lines: lab(p), dark: p.giver, hi: p.recv != null && !p.giver }; return { b: b, z: boxSz(K, bw, b, 0.06 - 0.03 * tz) }; };
    var rowH = []; for (var i = 0; i <= maxLv; i++) rowH[i] = 0;
    all.concat(orph).forEach(function (u) { u.bp = bx(u.p); if (u.sp) u.bs = bx(u.sp); rowH[u.lv] = Math.max(rowH[u.lv], u.bp.z.h, u.bs ? u.bs.z.h : 0); });
    var treeH = rowH.reduce(function (a, v) { return a + v; }, 0) + vg * maxLv + 2 * BP;
    /* 법인 칸 = 나무 아래 0.26 띄움 · 흰 바탕 + 금색 테두리 + 왼쪽 「법인」 이름표 · 법인마다 한 열(상자 → 바로 아래 개조식 12pt) · 선 없음 */
    var cn = corps.length, CG = cn ? 0.12 - 0.05 * tz : 0, CP = 0.08 - 0.03 * tz, cgap = 0.3, colW = cn ? (fw - 0.24 - cgap * (cn - 1)) / cn : 0, cbw = Math.min(2.2, colW), NFS = 12, NLH = NFS * 1.3 / 72;
    var cZ = corps.map(function (p) { var b = { name: p.n, lines: lab(p), hi: p.recv != null }, z = boxSz(K, cbw, b, 0.06 - 0.03 * tz), N = corpNotes(p, M).map(function (t) { return K.wrap(noLaw(rp(t)), NFS, false, colW - 0.22); }); return { b: b, z: z, N: N, h: z.h + 0.07 + N.reduce(function (a, l) { return a + l.length; }, 0) * NLH }; });
    var CH = cn ? 2 * CP + Math.max.apply(null, cZ.map(function (c) { return c.h; })) : 0, Ht = treeH + CG + CH;
    return { h: Ht, fit: tz ? null : function (H0) { var b = null, t; for (t = 0.1; t <= 1.001; t += 0.1) { b = famFig(K, w, M, t); if (b.h + 0.42 <= H0) return b; } for (t = 0.1; t <= 1.001; t += 0.1) { b = famFig(K, w, M, t); if (b.h <= H0) return b; } return b; }, draw: function (x0f, y) {
      var BX = {}, rowY = [y + BP]; for (var j = 1; j <= maxLv; j++) rowY[j] = rowY[j - 1] + rowH[j - 1] + vg;
      for (var j2 = 0; j2 <= maxLv; j2++) { K.rect(x0f, rowY[j2] - BP, LBW + fw, rowH[j2] + 2 * BP, RDC.panel); K.rect(x0f, rowY[j2] - BP, 0.05, rowH[j2] + 2 * BP, RDC.mid); var gl = K.wrap(genN(j2), 12, true, LBW - 0.18).slice(0, 2); K.tl(gl, x0f + 0.14, rowY[j2] + rowH[j2] / 2 - gl.length * 12 * 1.25 / 72 / 2, 12, true, RDC.sub, 'left', 12 * 1.25 / 72); }
      var x = x0f + LBW;
      rowY = [y + BP]; for (var i = 1; i <= maxLv; i++) rowY[i] = rowY[i - 1] + rowH[i - 1] + vg;
      var usedW = S * bw + (S - 1) * gap, x0 = x + (fw - usedW) / 2, L = RDC.bar2;
      var place = function (u, sx) { var span = u.slots * bw + (u.slots - 1) * gap, ow = u.own * bw + (u.own - 1) * gap, ux = sx + (span - ow) / 2, yy = rowY[u.lv], h = rowH[u.lv];
        boxDraw(K, ux, yy, bw, h, u.bp.b, u.bp.z); u.cx = ux + bw / 2; u.top = yy; u.bot = yy + h; BX[u.p.n] = { x: ux, y: yy, w: bw, h: h };
        if (u.sp) { var sx2 = ux + bw + gap; boxDraw(K, sx2, yy, bw, h, u.bs.b, u.bs.z); BX[u.sp.n] = { x: sx2, y: yy, w: bw, h: h }; K.line(ux + bw, yy + h / 2, sx2, yy + h / 2, L, 1.1); u.dropX = ux + bw + gap / 2; u.dropY = yy + h / 2; }
        else { u.dropX = u.cx; u.dropY = yy + h; }
        var cx = sx + (span - u.ch.reduce(function (a, c) { return a + c.slots * bw + (c.slots - 1) * gap; }, 0) - gap * Math.max(0, u.ch.length - 1)) / 2;
        u.ch.forEach(function (c) { place(c, cx); cx += c.slots * bw + (c.slots - 1) * gap + gap; });
        if (u.ch.length) { var busY = u.bot + vg / 2, xs = u.ch.map(function (c) { return c.cx; }).concat([u.dropX]), lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs);
          K.line(u.dropX, u.dropY, u.dropX, busY, L, 1.1); K.line(lo, busY, hi, busY, L, 1.1); u.ch.forEach(function (c) { K.line(c.cx, busY, c.cx, c.top, L, 1.1); }); } };
      place(root, x0);
      var ox = x0 + root.slots * (bw + gap); orph.forEach(function (u) { boxDraw(K, ox, rowY[u.lv], bw, rowH[u.lv], u.bp.b, u.bp.z); BX[u.p.n] = { x: ox, y: rowY[u.lv], w: bw, h: rowH[u.lv] }; ox += bw + gap; });
      if (cn) { var zy = y + treeH + CG, zw = LBW + fw, cl = K.wrap('법인', 12, true, LBW - 0.18);
        K.rect(x0f, zy, zw, CH, RDC.w, RDC.gold, 1.2); K.rect(x0f, zy, 0.05, CH, RDC.gold); K.tl(cl, x0f + 0.14, zy + CH / 2 - cl.length * 12 * 1.25 / 72 / 2, 12, true, RDC.gold, 'left', 12 * 1.25 / 72);
        cZ.forEach(function (c, ci) { var cx = x + 0.12 + ci * (colW + cgap), cy = zy + CP, ny = cy + c.z.h + 0.07; boxDraw(K, cx, cy, cbw, c.z.h, c.b, c.z);
          c.N.forEach(function (Ls) { Ls.forEach(function (l, j) { if (!j) K.t('•', cx + 0.02, ny - 0.005, NFS, true, RDC.gold); K.t(l, cx + 0.2, ny - 0.005, NFS, false, RDC.body); ny += NLH; }); }); }); }
    } };
  }
  /* 2026-12-25 요청 「법인 만들고 그아래에 지분및 법인에 대한 설명 간단히 … 취득세 중과, 소규모성실신고법인 이런거」 — 법인 상자 아래 개조식(입력 조건 맞을 때만 · 판단할 입력 없으면 「해당 시」, 기본값이면 「가정 :」)
     근거(법제처 2026-12-25 시행 중) : 지방세법 §13②1(대도시 설립 뒤 5년 안 취득 = 영 §27③), §13의2①1(법인 주택 유상취득 = 4% + 중과기준세율 × 400% = 12%), 법인세법 §55①2(§60의2①1 법인 200억 이하 20%), §60의2①1(영 §97의4② = 영 §42② 지배주주 50% 초과, 임대업 주업, 상시근로자 5명 미만), 상증법 §45의5(지배주주등 30% 이상 = 특정법인) */
  function corpNotes(p, M) { var L = [], own = (p.own || []).filter(function (o) { return +o[1] > 0; }), sum = own.reduce(function (a, o) { return a + (+o[1] || 0); }, 0);
    L.push('지분 : ' + (own.length ? own.map(function (o) { return tx(o[0]) + ' ' + Math.round(o[1] * 10) / 10 + '%'; }).join(', ') : '주주 미입력'));
    if (sum >= 30 && own.some(function (o) { return o[0] !== M.giver; })) L.push('특정법인(가족 지분 30% 이상) : 법인에 무상, 저가 이전 → 주주 증여의제(상증법 §45의5)');
    var hs = (M.assets || []).some(function (a) { return a.t === 'house'; }), hv = p.heavy;
    /* 2026-12-25 본점위치칸 : heavy = true(본점 과밀억제권역 안 + 설립 5년 이내 → 중과 대상 단정) / 'old'(안 + 5년 경과) / false(밖 → 중과 문구 없음, 주택 12%만) / null(모름 → 「해당 시」)
       근거 : 지방세법 §13② 1호(대도시 설립 이후 취득 포함), 시행령 §27③(설립 이후 5년 이내 모든 부동산 취득), §13② 본문(표준세율 × 3 − 중과기준세율 × 2), §13의2① 1호(법인 주택 유상취득, 지역 조건 없음) */
    if (hv === true) L.push('취득세 중과 대상' + (p.heavyAsm ? ' 가정' : '') + '(지방세법 §13②1호, 시행령 §27③) : 과밀억제권역 본점, 설립 5년 이내 → 권역 안 부동산 표준세율×3−중과기준세율×2' + (hs ? ', 주택 유상취득 12%' : ''));
    else if (hv === 'old') L.push('취득세 : 과밀억제권역 본점, 설립 5년 경과 → 설립 중과 없음(지방세법 시행령 §27③)' + (hs ? ', 주택 유상취득 12%(§13의2①1호)' : ''));
    else if (hv == null) L.push('해당 시 취득세 중과 : 과밀억제권역 본점, 설립 5년 이내 법인의 권역 안 부동산(지방세법 §13②1호)' + (hs ? ', 주택 유상취득 12%(§13의2①1호)' : ''));
    else if (hs) L.push('취득세 : 법인 주택 유상취득 12%(지방세법 §13의2①1호, 지역 무관)');
    if (sum > 50 && p.small !== false) L.push((p.small === true ? '' : '해당 시 ') + '소규모 성실신고확인 법인' + (p.small === true && p.smallAsm ? ' 가정' : '') + '(임대 주업, 직원 5명 미만) → 법인세 20%부터(법인세법 §55①2)');
    return L; }
  /* 세로 막대 없이 가로 막대 한 가지 값(상속세 시점별 등) */
  function bars1(K, w, rows, seg) { return bars(K, w, { rows: rows.map(function (r) { return { label: r.label, a: { v: r.v, t: r.t }, sum: r.t, best: r.best }; }), seg: [seg] }); }

  /* 막대(밑 풀이 줄 없음 · 표와 한 쪽에 · 2026-12-20 기준표 S3 「2장으로 나누지 말고 줄여 1장」) */
  function barsS(K, w, sp) {
    var lw = sp.lw || 2.3, bh = sp.bh || 0.24, gap = sp.gap != null ? sp.gap : 0.10, rows = sp.rows, mx = 1, endW = 0, leg = sp.seg.length > 1 || !!sp.note;
    rows.forEach(function (r) { mx = Math.max(mx, Math.max(0, r.a.v) + Math.max(0, r.b ? r.b.v : 0)); endW = Math.max(endW, r.sum ? K.w(r.sum, 12, true) : 0); });
    var bw = w - lw - endW - 0.22, rh = rows.map(function (r) { r._L = K.wrap(rp(r.label), 12.5, true, lw - 0.1).slice(0, 2); return Math.max(bh + 0.08, r._L.length * 12.5 * 1.2 / 72); });
    var Ht = rh.reduce(function (a, v) { return a + v; }, 0) + gap * (rows.length - 1) + (leg ? 0.36 : 0);
    return { h: Ht, draw: function (x, y) { var yy = y;
      rows.forEach(function (r, i) { var cy = yy + rh[i] / 2;
        K.tl(r._L, x, cy - r._L.length * 12.5 * 1.2 / 72 / 2, 12.5, true, r.best ? RDC.em : RDC.ink, 'left', 12.5 * 1.2 / 72);
        var bx = x + lw, la = bw * Math.max(0, r.a.v) / mx, lb = r.b ? bw * Math.max(0, r.b.v) / mx : 0;
        if (la > 0.001) K.rect(bx, cy - bh / 2, la, bh, r.c || (r.best ? RDC.gold : RDC.ink));
        if (lb > 0.001) K.rect(bx + la, cy - bh / 2, lb, bh, r.best ? 'BBA593' : RDC.line);
        if (r.sum) K.t(r.sum, bx + la + lb + 0.08, cy - 12 * 0.62 / 72, 12, true, r.best ? RDC.em : RDC.ink);
        yy += rh[i] + gap; });
      if (H2ON) K.line(x + lw, y, x + lw, yy - gap, '8E9DB6', 0.6);   /* H2 가는 축 */
      if (!leg) return; yy += 0.06; var lx = x + lw; if (sp.seg.length > 1) sp.seg.forEach(function (s, j) { K.rect(lx, yy + 0.05, 0.16, 0.16, j ? RDC.line : RDC.ink); K.t(s, lx + 0.22, yy, 12, false, RDC.sub); lx += 0.22 + K.w(s, 12) + 0.3; });
      if (sp.note) K.t(rp(sp.note), lx, yy, 12, false, RDC.sub); } };
  }
  /* 같은 계열 톤(2026-12-20 아빠 「막대 색이 너무 같음 → 톤 차이」 · 기준표 E9 · 색표 안 색만 = ⑪색가짓수) : n 개, 옅음 → 진함 */
  function tones(n) { var T = ['D9C3A5', 'BBA593', '9C8577', '6B635A', RDC.ink]; if (n >= T.length) return T.slice(); var o = []; for (var i = 0; i < n; i++) o.push(T[n === 1 ? T.length - 1 : Math.round(i * (T.length - 1) / (n - 1))]); return o; }
  function darkT(c) { return c === RDC.ink || c === '6B635A' || c === '9C8577'; }
  /* 100% 쌓은 막대 하나(2026-12-20 아빠 「막대 3개 → 하나의 100% 쌓은 막대(총자산 + 항목별 비율 %)」) : items = [{l, v}] 큰 것부터 · 진함 → 옅음 */
  function stack100(K, w, items, totT) {
    var tot = items.reduce(function (a, it) { return a + Math.max(0, it.v); }, 0) || 1, col = tones(items.length).reverse(), bh = 0.46;
    var leg = items.map(function (it, i) { return { c: col[i], t: rp(it.l) + ' ' + ek(it.v) + '(' + pc(it.v / tot) + ')' }; });
    return { h: 0.30 + bh + 0.14 + 0.26, draw: function (x, y) {
      K.t(totT, x, y, 13, true, RDC.ink); var by2 = y + 0.30, xx = x;
      items.forEach(function (it, i) { var ww = w * Math.max(0, it.v) / tot; if (ww < 0.001) return; K.rect(xx, by2, ww, bh, col[i]);
        var pt = pc(it.v / tot); if (K.w(pt, 12.5, true) + (H2ON ? 0.06 : 0.12) < ww) K.t(pt, xx + ww / 2, by2 + (bh - 12.5 / 72) / 2 - 0.01, 12.5, true, darkT(col[i]) ? RDC.w : RDC.ink, 'center'); xx += ww; });
      var ly = by2 + bh + 0.14, lx = x; leg.forEach(function (g) { K.rect(lx, ly + 0.05, 0.18, 0.16, g.c); K.t(g.t, lx + 0.26, ly, 12, false, RDC.body); lx += 0.26 + K.w(g.t, 12) + 0.36; }); } };
  }
  /* 산출 구조 가로 폭포(2026-12-20 아빠 「사유, 근거 열 빼고 오른쪽에 가로 폭포 그래프(상속재산 → 공제들 → 과세표준 → 세액)」 · 기준표 E1)
     items = [{l, v, kind:'start'|'d'|'sub'|'end'}] · start, sub, end = 0부터 막대, d = 앞 값에서 증감 · 글 = 왼쪽 이름, 오른쪽 금액 */
  function wf2(K, w, items) {
    var lw = w < 4.5 ? 1.45 : 1.75, vw = 1.05, bw = w - lw - vw - 0.12, rh = 0.29, gap = 0.05, hi = 1, run = 0;
    items.forEach(function (it) { if (it.kind === 'd') run += it.v; else run = it.v; hi = Math.max(hi, run, it.v); });
    var sc = bw / hi, Hh = items.length * (rh + gap) - gap + 0.32;
    return { h: Hh, draw: function (x, y) { var yy = y, r2 = 0, bx0 = x + lw;
      items.forEach(function (it, i) { var a, b, col;
        if (it.kind === 'd') { a = r2; b = r2 + it.v; col = RDC.line; r2 = b; } else { a = 0; b = it.v; r2 = it.v; col = it.kind === 'start' ? RDC.ink : it.kind === 'end' ? RDC.hot : '9C8577'; }
        var xa = bx0 + Math.min(a, b) * sc, len = Math.max(0.02, Math.abs(b - a) * sc), L = K.wrap(it.l, 12, it.kind !== 'd', lw - 0.08);
        K.t(L.length > 1 ? L[0].replace(/\s*$/, '') + '…' : L[0], x, yy + (rh - 12 / 72) / 2 - 0.01, 12, it.kind !== 'd', RDC.ink);
        K.rect(xa, yy + 0.04, len, rh - 0.08, col);
        K.t(ek(Math.abs(it.v)), x + w, yy + (rh - 12 / 72) / 2 - 0.01, 12, true, it.kind === 'end' ? RDC.hot : RDC.ink, 'right');
        if (i < items.length - 1) K.line(bx0 + b * sc, yy + rh - 0.04, bx0 + b * sc, yy + rh + gap + 0.04, RDC.bar2, 0.6);
        yy += rh + gap; });
      var lx = x; [[RDC.ink, '상속재산'], [RDC.line, '차감'], ['9C8577', '중간 합계'], [RDC.hot, '납부세액']].forEach(function (g) { K.rect(lx, yy + 0.08, 0.18, 0.14, g[0]); K.t(g[1], lx + 0.24, yy + 0.03, 12, false, RDC.sub); lx += 0.24 + K.w(g[1], 12) + 0.22; }); } };
  }
  /* 분할 이전 계획 구조도(2026-12-20 아빠 「17쪽은 구조도나 타임테이블로 한눈에」) : 위 = 회차 날짜 축(이전 지분, 세액) · 아래 = 수증자별 줄(회차마다 이전 지분, 소요 자금, 보유 자금) */
  /* 자금출처 결론 : 사람마다 「낼 돈 vs 가진 돈 → 되나/모자라나」(2026-12-21 아빠 「16페이지 … 한눈이 안들어와」) · 소요 > 보유인데 이전 = 증여세 연부연납(상증법 §71)으로 신고 때 보유자금 안에서 냄 */
  function fundConcl(F) {
    var nR = F.rows.filter(function (r) { return r.f > 0; }).length, one = nR <= 1 && F.rows[0].f >= 0.9995 && !(F.rem > 0.0005);
    var insP = []; F.rows.forEach(function (r) { r.per.forEach(function (q) { if (q.f > 0 && q.yrs > 0) insP.push(q.n + (one ? '' : ' ' + (r.t + 1) + '차') + ' ' + q.yrs + '년'); }); });
    if (one) return '1차 일시 이전 가능' + (insP.length ? ' — 보유자금 부족분 = 증여세 연부연납(' + insP.join(', ') + ')' : ' — 수증자 전원 보유자금으로 납부');
    var per = F.people.map(function (p, pi) { var k = F.rows.filter(function (r) { return (r.per[pi] || {}).f > 0; }).length; return p.n + ' ' + k + '회'; });
    return '일시 이전 시 자금출처 부족 → ' + nR + '회 분할 이전' + (per.length > 1 ? '(' + per.join(', ') + ')' : '') + (F.rem > 0.0005 ? ', 미이전 ' + pc1(F.rem) + ' 남음' : '');
  }
  /* 자금출처 그림 : 위 = 회차 축(이전일, 이전 지분, 세액) · 아래 = 사람 줄 × 회차 칸 · 칸마다 가로 막대 두 개(납부 소요액 | 보유자금, 같은 눈금 · 보유 넘는 몫 = 붉은 막대) + 판정 한 줄(가능 / 부족 → 연부연납) */
  /* 2026-12-23 : 사람 많으면 ① 1회 이전 = 사람 칸 2열 ② 그래도 쪽 넘치면 사람 단위로 잘라 다음 쪽(회차 축 되풀이 · rowsCut) — 종전 = 쪽 밖으로 잘림 */
  function fundFig(K, w, F, taxT, pIdx) {
    pIdx = pIdx || F.people.map(function (p, i) { return i; });
    var n = F.rows.length, cols = n === 1 && pIdx.length >= 3 ? 2 : 1, gx = 0.24, colW = (w - gx * (cols - 1)) / cols, lw = cols > 1 ? 1.35 : 1.45, cw2 = (colW - lw) / Math.max(1, n), fs = 12, lh = fs * 1.25 / 72, bh = 0.16, mx = 1;
    F.rows.forEach(function (r) { r.per.forEach(function (q) { if (q.f > 0) mx = Math.max(mx, q.need || 0, q.have || 0); }); });
    var lanes = pIdx.map(function (pi) { var p = F.people[pi];
      var cells = F.rows.map(function (r) {
        var q = r.per[pi] || {}, on = q.f > 0, sh = Math.max(0, (q.need || 0) - (q.have || 0)), L1, L3 = [], bad = false, ww = cw2 - 0.36;
        if (!on) { L1 = q.done >= 0.9995 ? '이전 끝' : '이번 이전 0'; if (q.done < 0.9995) { bad = true; L3 = K.wrap(rp('→ 보유자금 부족'), fs, true, ww); } }
        else {
          L1 = '이전 ' + pc1(q.f) + (q.f < 0.9995 && q.done < 0.9995 ? '(누적 ' + pc1(q.done) + ')' : '');
          if (sh < 0.5) L3 = K.wrap(rp('→ 보유자금으로 납부 가능'), fs, true, ww);
          else if (q.yrs > 0) { bad = true; L3 = K.wrap(rp('→ 부족 ' + ek(sh) + ' = 연부연납 ' + q.yrs + '년(신고 때 ' + ek(q.up) + ')'), fs, true, ww); }
          else { bad = true; L3 = K.wrap(rp('→ 부족 ' + ek(sh)), fs, true, ww); }
        }
        return { on: on, q: q, sh: sh, bad: bad, L1: L1, L3: L3 };
      });
      var mh = Math.max.apply(null, cells.map(function (c) { return 0.10 + lh + 0.04 + (c.on ? 2 * (bh + 0.10) + 0.04 : 0) + c.L3.length * lh + 0.08; }));
      return { n: p.n + '(' + pc1(p.s) + ')', cells: cells, h: Math.max(0.62, mh) };
    });
    var axH = n === 1 ? 0.40 : 0.30 + 0.20 + 2 * lh + 0.12, LR = [];   /* 줄 = 사람 cols 명씩 */
    lanes.forEach(function (l, i) { var r = Math.floor(i / cols); LR[r] = Math.max(LR[r] || 0, l.h); });
    var Hh = axH + LR.reduce(function (a, h) { return a + h + 0.14; }, 0) - 0.14;   /* 끝 줄 아래 빈 간격 뺌(범례가 같은 쪽에 남게) */
    return { h: Hh, nRows: LR.length, rowsCut: function (k) { if (k < 1 || k >= LR.length) return null; return [fundFig(K, w, F, taxT, pIdx.slice(0, k * cols)), fundFig(K, w, F, taxT, pIdx.slice(k * cols))]; }, draw: function (x, y) {
      var ay = y + 0.30 + 0.07, cx = function (i) { return x + lw + cw2 * i + cw2 / 2; };
      if (n > 1) K.line(cx(0), ay, cx(n - 1), ay, RDC.line, 1.6);
      if (n === 1) { var r1 = F.rows[0]; K.t('회차, 이전일', x, y, 12.5, true, RDC.sub); K.t('1차 ' + dt2(r1.date) + ', 이전 지분 ' + (r1.f > 0 ? pc1(r1.f) : '0') + ', 증여세 + 취득세 ' + taxT[0], x + lw, y, 12.5, true, RDC.ink); }
      else F.rows.forEach(function (r, i) { K.t((r.t + 1) + '차 ' + dt2(r.date), cx(i), y, 12.5, true, RDC.ink, 'center'); K.rect(cx(i) - 0.07, ay - 0.07, 0.14, 0.14, i === 0 ? RDC.ink : RDC.bar2);
        K.t('이전 지분 ' + (r.f > 0 ? pc1(r.f) : '0'), cx(i), ay + 0.14, fs, true, RDC.body, 'center'); K.t('증여세 + 취득세 ' + taxT[i], cx(i), ay + 0.14 + lh, fs, false, RDC.body, 'center'); });
      if (n > 1) K.t('회차, 이전일', x, y, 12.5, true, RDC.sub);
      var yy = y + axH, x00 = x;
      lanes.forEach(function (ln, li) {
        var col = li % cols, rh0 = LR[Math.floor(li / cols)]; x = x00 + col * (colW + gx); ln.h = rh0;
        var my = yy + ln.h / 2; K.t(rp(ln.n), x, my - 12.5 / 72 / 2 - 0.01, 12.5, true, RDC.ink);
        ln.cells.forEach(function (c, i) {
          var bx2 = cx(i) - (cw2 - 0.12) / 2, bw2 = cw2 - 0.12, mid = function (t) { return t + (bh - fs / 72) / 2 - 0.01; };
          K.rect(bx2, yy, bw2, ln.h, c.on ? (c.bad ? RDC.hi : RDC.panel) : RDC.w, c.bad ? RDC.mid : RDC.line, c.bad ? 1.2 : 0.75);
          var ty = yy + 0.10; K.t(c.L1, bx2 + 0.12, ty, fs, true, c.on ? RDC.ink : RDC.sub); ty += lh + 0.04;
          if (c.on) {
            var q = c.q, nar = cw2 < 3.5, lab = nar ? 0.5 : 0.95, tw = Math.max(K.w(ek(q.need), fs, true), K.w(ek(q.have), fs, true)) + 0.14, bmax = Math.max(0.3, bw2 - 0.24 - lab - tw), sc = function (v) { return Math.max(0.02, bmax * Math.max(0, v) / mx); }, b0 = bx2 + 0.12 + lab, hv = Math.min(q.need, q.have);
            K.t(nar ? '소요' : '납부 소요', bx2 + 0.12, mid(ty), fs, false, RDC.body); K.rect(b0, ty, sc(hv), bh, RDC.ink); if (c.sh >= 0.5) K.rect(b0 + sc(hv), ty, sc(c.sh), bh, RDC.mid);
            K.t(ek(q.need), b0 + sc(hv) + (c.sh >= 0.5 ? sc(c.sh) : 0) + 0.08, mid(ty), fs, true, RDC.ink); ty += bh + 0.10;
            K.t(nar ? '보유' : '보유자금', bx2 + 0.12, mid(ty), fs, false, RDC.body); K.rect(b0, ty, sc(q.have), bh, RDC.bar2); K.t(ek(q.have), b0 + sc(q.have) + 0.08, mid(ty), fs, true, RDC.ink); ty += bh + 0.10 + 0.04;
          }
          if (c.L3.length) K.tl(c.L3, bx2 + 0.12, ty, fs, true, RDC.ink, 'left', lh);
        });
        if (col === cols - 1 || li === lanes.length - 1) yy += ln.h + 0.14;
      });
      x = x00;
    } };
  }
  /* 일정 타임테이블(표 줄 = 날짜 축 위 점 또는 기간 막대 하나 · 기준표 E1, S10 · 2026-12-20 아빠 「날짜 축 타임테이블로 정교하게」)
     rows = scheduleOf 줄 · 왼쪽 = 구분, 기한, 내용, 세액 · 오른쪽 = 시간 비례 축(연 눈금) · 기간(시가 산정기간) = 시작 ~ 끝 막대 · 「매년」 = 해마다 작은 눈금 */
  function gantt(K, w, rows, amtT, rng) {
    /* 열 폭 = 구분, 기한 글 폭에 맞춤 → 남는 폭 = 내용 열(2026-12-21 아빠 「폭을 줄이자」 · 날짜 한 줄) · 왼쪽 표 합계 7.0 그대로 */
    var fs = 12, lh = fs * 1.22 / 72, py = 0.05, CE = rows.map(function (r) { return [rp(r.ph), yy2(r.t), rp(r.what), amtT(r)]; }), mw = function (i, h, b) { return CE.reduce(function (m, c) { return Math.max(m, K.w(c[i], fs, b)); }, K.w(h, 12.5, true)) + 0.16; };
    var c0 = Math.min(1.45, mw(0, '구분')), c1 = Math.min(2.2, mw(1, '기한, 날짜')), c3 = Math.max(1.0, Math.min(1.3, mw(3, '세액', true)));
    var C = [c0, c1, (H2ON ? Math.min(7.0, w - 1.9) : 7.0) - c0 - c1 - c3, c3], gw = w - C.reduce(function (a, v) { return a + v; }, 0) - 0.15, gx = w - gw;
    var lo = rng ? rng[0] : null, hi = rng ? rng[1] : null;
    rows.forEach(function (r) { [r.s, r.from].forEach(function (q) { if (!q) return; if (!lo || q < lo) lo = q; if (!hi || q > hi) hi = q; }); });
    var t0 = PD(lo).getTime(), t1 = PD(hi).getTime(), sp = Math.max(864e5 * 30, t1 - t0), pd = 0.14, X = function (iso) { return gx + pd + (gw - 2 * pd) * (PD(iso).getTime() - t0) / sp; };
    var R = rows.map(function (r, ri) { var cells = CE[ri], L = cells.map(function (c, i) { return K.wrap(c, fs, i === 3, C[i] - 0.14); }); return { r: r, L: L, h: Math.max.apply(null, L.map(function (x) { return x.length; })) * lh + 2 * py }; });
    /* 구분 같은 값이 이어지면 한 칸(세로 병합 · 2026-12-21 아빠 「중복되는거 통합」 · 기준표 E12) : gS = 묶음 첫 줄, gH = 묶음 높이, 묶음 안 줄 구분 = 옅은 선 */
    R.forEach(function (z, i) { var pv = R[i - 1]; z.first = !pv || pv.r.ph !== z.r.ph; z.last = !R[i + 1] || R[i + 1].r.ph !== z.r.ph; z.g = z.first ? z : pv.g; z.g.gh = (z.first ? 0 : z.g.gh) + z.h; });
    R.forEach(function (z) { if (z.first) { var n0 = z.L[0].length * lh + 2 * py; if (n0 > z.gh) { z.h += n0 - z.gh; z.gh = n0; } } });
    var hh = 0.40, Ht = hh + R.reduce(function (a, x) { return a + x.h; }, 0) + 0.32;
    var o = { h: Ht, tb: 1, nRows: rows.length, draw: function (x, y) {
      K.rect(x, y, w, hh, RDC.ink); var hx = x; ['구분', '기한, 날짜', '내용', '세액'].forEach(function (t, i) { K.t(t, i === 3 ? hx + C[i] - 0.07 : hx + 0.07, y + (hh - 13 / 72) / 2, 12.5, true, RDC.w, i === 3 ? 'right' : 'left'); hx += C[i]; });
      var y0 = PD(lo).getUTCFullYear(), y1 = PD(hi).getUTCFullYear(), stp = y1 - y0 > 20 ? 10 : y1 - y0 > 10 ? 5 : y1 - y0 > 5 ? 2 : 1, yrs = [], lastR = -1;
      for (var yr = y0; yr <= y1 + 1; yr++) { var iso = yr + '-01-01', xx = x + X(iso); if (xx < x + gx + pd - 0.001 || xx > x + w - pd + 0.001 || (yr % stp !== 0 && stp > 1)) continue; yrs.push(xx); var ylab = String(yr).slice(2) + '년', hw = K.w(ylab, 12, true) / 2;   /* 축 연도 = 두 자리 「27년」(「27.」 = 「28. 30. 32.」처럼 날짜로 읽혀서 「년」) */
        if (xx - hw > lastR + 0.08 && xx + hw <= x + w - 0.04) { K.t(ylab, xx, y + (hh - 13 / 72) / 2, 12, true, RDC.w, 'center'); lastR = xx + hw; } }
      var yy = y + hh;
      yrs.forEach(function (xx) { K.line(xx, yy, xx, yy + Ht - hh - 0.32, 'F0E8D8', 0.75); });
      R.forEach(function (z) { var r = z.r, cx = x, my = yy + py + lh / 2;   /* 점 = 첫 줄 높이 */
        z.L.forEach(function (L, i) { if (i === 0) { if (z.first) K.tl(L, cx + 0.07, yy + (z.gh - L.length * lh) / 2, fs, false, RDC.body, 'left', lh); cx += C[i]; return; } K.tl(L, i === 3 ? cx + C[i] - 0.07 : cx + 0.07, yy + py, fs, i === 3, i === 3 ? RDC.ink : RDC.body, i === 3 ? 'right' : 'left', lh); cx += C[i]; });
        K.line(x + gx + pd, my, x + w - pd, my, 'F0E8D8', 0.75);
        if (r.from && r.s) { var a = x + X(r.from), b = x + X(r.s), m0 = x + X(r.mid || r.from); K.rect(a, my - 0.07, Math.max(0.04, b - a), 0.14, RDC.line); K.rect(m0 - 0.06, my - 0.09, 0.12, 0.18, RDC.ink); }
        else if (r.s) { var px = x + X(r.s), c = r.key === 'x' ? RDC.ink : r.ph === '신고, 납부기한' ? '9C8577' : RDC.mid; K.rect(px - 0.07, my - 0.07, 0.14, 0.14, c); }
        else if (/^매년/.test(r.t)) { if (y1 - y0 > 12) K.rect(x + gx + pd, my - 0.03, gw - 2 * pd, 0.06, RDC.mid); else for (var q = y0; q <= y1; q++) { var iso2 = q + '-06-01'; if (iso2 < lo || iso2 > hi) continue; var qx = x + X(iso2); K.line(qx, my - 0.08, qx, my + 0.08, RDC.mid, 1.2); } }   /* 30년 축 = 해마다 눈금 대신 띠 하나 */
        if (z.last) K.line(x, yy + z.h, x + w, yy + z.h, RDC.line, 0.75); else K.line(x + C[0], yy + z.h, x + w, yy + z.h, 'F0E8D8', 0.6); yy += z.h; });
      var lx = x + 0.07, ly = yy + 0.08, has = function (f) { return rows.some(f); }; [[RDC.ink, '실행일', 'b', has(function (r) { return r.key === 'x' || !!r.from; })], ['9C8577', '신고, 납부기한', 'b', has(function (r) { return r.ph === '신고, 납부기한'; })], [RDC.line, '시가 산정기간(기간)', 'r', has(function (r) { return !!r.from; })], [RDC.mid, '경과일, 종료일, 기준일', 'b', has(function (r) { return r.key !== 'x' && !r.from && r.ph !== '신고, 납부기한'; })]].filter(function (g) { return g[3]; }).forEach(function (g) { if (g[2] === 'r') K.rect(lx, ly + 0.06, 0.32, 0.12, g[0]); else K.rect(lx, ly + 0.05, 0.14, 0.14, g[0]); var dx = g[2] === 'r' ? 0.40 : 0.22; K.t(g[1], lx + dx, ly, 12, false, RDC.sub); lx += dx + K.w(g[1], 12) + 0.36; });
    } };
    o.rowsCut = function (k) { if (k < 1 || k >= rows.length) return null; var rg = [lo, hi]; return [gantt(K, w, rows.slice(0, k), amtT, rg), gantt(K, w, rows.slice(k), amtT, rg)]; };
    return o;
  }
  /* 범례 한 줄(기준표 E3) : items = [[색, 글, 'box'|'line']] */
  /* 받는 사람별 납부 타임테이블(2026-12-22 홍님 「가로로 쭉 타임테이블 그려서 얼마씩 내는지 각자 그래프」) : 가로 = 연도 · 사람마다 한 줄 · 진한 막대 = 그해 낼 돈 · 옅은 막대 = 그해 쓸 수 있는 자금 · 붉은 막대 = 모자람 */
  /* 받는 사람별 납부 타임테이블 : 상속세 맨 위 · 낼 돈 없는 해 3년 넘으면 ≈ 한 칸(2026-12-22 홍님) */
  function schedFig(K, w, F, easy, maxH) {
    /* 2026-12-23 다시 짬(아빠 「수증자별 연도별 납부 일정 pdf에서 다 깨져있더라 … 가능하면 1장에」) : 줄 높이 = 쪽에 남은 높이(maxH) ÷ 줄 수 · 칸 글 = 막대 위 두 줄(금액, 회차)이 줄 안에 들어가게 막대 최대 높이를 깎음
       칸 글 넓이가 칸보다 넓으면 ① 「원」 뺌 ② 10pt(칸 안 숫자만 · 하한 예외) ③ 이웃 칸과 한 단 엇갈림 순서 · 왼쪽 이름 칸 = 글 폭에 맞춤 · 상속개시 글 = 그림 위 띠 안(종전 그림 밖으로 나감) */
    var P = F.people, Y0 = Infinity, Y1 = -Infinity, mp = 1, r1 = F.rows.filter(function (z) { return z.f > 0; }).length <= 1, ev = {};
    P.forEach(function (p) { (p.sch || []).forEach(function (r) { var q = r.up + r.ins; if (q > 0.5) { Y0 = Math.min(Y0, r.y); Y1 = Math.max(Y1, r.y); mp = Math.max(mp, q); ev[r.y] = 1; } }); });
    var IH = F.inh; if (IH) IH.L.forEach(function (z) { Y0 = Math.min(Y0, z.y); Y1 = Math.max(Y1, z.y); ev[z.y] = 1; });
    if (!isFinite(Y0)) return null;
    var yD = IH ? +IH.date.slice(0, 4) : null; if (yD && yD >= Y0 && yD <= Y1) ev[yD] = 1;
    var C = [], yy0 = Y0; while (yy0 <= Y1) { if (ev[yy0]) { C.push({ y: yy0 }); yy0++; continue; } var z0 = yy0; while (z0 <= Y1 && !ev[z0]) z0++; if (z0 - yy0 > 3) C.push({ gap: true, a: yy0, b: z0 - 1 }); else for (var k0 = yy0; k0 < z0; k0++) C.push({ y: k0 }); yy0 = z0; }
    var ix = {}; C.forEach(function (c, i) { if (!c.gap) ix[c.y] = i; });
    var n = C.length, GX = IH ? (IH.gx || 0) : 0;
    /* 줄 = 상속세(있으면) + 사람 · 왼쪽 글 */
    var showSub = function (p) { return !easy && !(F.corp && !(p.now > 0.5)); };
    var RW = [];
    if (IH) RW.push({ ih: 1, n: '상속세', sub: [(IH.heirs && IH.heirs.length ? '상속인별 안분 ' : '상속인 납부 ') + ek(IH.tax)].concat(GX > 0.5 ? ['+ 미납 증여세 ' + ek(GX)] : []), sub1: '', n1: '상속세 ' + ek(IH.tax + GX) });
    var HL = IH ? (IH.heirs || []).map(function (h) { return rp(h.n) + ' ' + ek(h.v); }).concat((IH.gxBy || []).map(function (g) { return rp(g.n) + ' 미납 증여세 ' + ek(g.v); })) : [];   /* 2026-12-25 요청 「상속세 밑에 각 주체들이 얼마내는지」 = 상증법 §3의2① 상속인별 안분액 */
    P.forEach(function (p) { RW.push({ p: p, n: rp(p.n), sub: showSub(p) ? ['보유 ' + ek(p.now || 0), '연 축적 ' + ek(p.yr)] : [], sub1: showSub(p) ? '보유 ' + ek(p.now || 0) + ', 연 ' + ek(p.yr) : '' }); });
    var NR = RW.length;
    /* 칸 글(금액, 회차) */
    var cells = function (short) { var am = function (v) { var s0 = ek(v); return short ? s0.replace('원', '') : s0; }, L = [];
      RW.forEach(function (R, ri) { var by = {};
        if (R.ih) { IH.L.forEach(function (z) { if (ix[z.y] == null) return; var g = z.k ? 0 : GX; by[z.y] = z.k ? { a: am(z.v), s: z.k + '/' + z.of, sb: false, sc: RDC.sub } : { a: am(z.v + g), s: (z.v > 0.5 ? '신고' : '') + (g > 0.5 ? (z.v > 0.5 ? ' + ' : '') + '남은 증여세' : ''), sb: true, sc: RDC.ink }; }); }
        else (R.p.sch || []).forEach(function (r) { if (ix[r.y] == null) return; var pay = r.up + r.ins, bad = r.bal < -0.5; if (pay <= 0.5) return;
          if (r.up > 0.5) by[r.y] = { a: am(r.up), s: r.lab ? r.lab : (r.rnd ? r.rnd + '차 ' : '') + '신고', sb: true, sc: bad ? RDC.red : RDC.ink, bad: bad };
          else by[r.y] = { a: am(r.ins), s: (r.il || []).map(function (z) { return (r1 ? '' : z.r + '차 ') + z.k + '/' + z.of; }).join(','), sb: false, sc: bad ? RDC.red : RDC.sub, bad: bad }; });
        L[ri] = by; });
      return L; };
    var cwOf = function (lw) { return (w - lw) / n; };
    var nmW = 0; RW.forEach(function (R) { nmW = Math.max(nmW, K.w(R.n, 12.5, true)); R.sub.forEach(function (t) { nmW = Math.max(nmW, K.w(t, 12)); }); });
    var lw = Math.max(1.25, Math.min(2.0, nmW + 0.14)), cw = cwOf(lw);
    var wm = function (t, f, b) { var m0 = MINF; MINF = Math.min(MINF, f); var r = K.w(t, f, b); MINF = m0; return r; };
    /* 칸 글이 쓸 수 있는 폭 = 제 칸 + 같은 줄 옆 칸이 비었으면 그 칸 45%씩 */
    var colAt = function (k) { return C[k] && !C[k].gap ? C[k].y : null; }, room = function (by, yy) { var k = ix[yy], emp = function (j) { if (j < 0 || j >= n) return true; var c = colAt(j); return c == null || !by[c]; };   /* 옆 칸이 비었으면 그 칸 45% · 그 너머 칸도 비었으면(맞은편에서 들어올 글 없음) 90% */
      return { l: k > 0 && emp(k - 1) ? cw * (emp(k - 2) ? 0.9 : 0.45) : 0, r: k < n - 1 && emp(k + 1) ? cw * (emp(k + 2) ? 0.9 : 0.45) : 0 }; };
    var cwid = function (c, fs, one) { return one ? wm(c.a + ' ', fs, false) + wm(c.s, fs, c.sb) : Math.max(wm(c.a, fs, false), wm(c.s, fs, c.sb)); };
    var fits = function (L, fs, one, stg) { return L.every(function (by) { for (var y in by) { var c = by[y], rm = stg ? { l: 0, r: 0 } : room(by, +y); if (cwid(c, fs, one) > cw - 0.06 + rm.l + rm.r) return false; } return true; }); };
    /* 칸 글 방식 후보(앞이 좋음) : 두 줄 → 한 줄(「4,994만 1/5」) · 원 붙임 → 뺌 · 12pt → 10pt · 엇갈림 = 맨 끝 */
    var TL = IH ? 0.27 : 0, AX = 0.34, avail0 = maxH || 3.9, CF = cells(false), CS = cells(true), nm0 = Math.max.apply(null, RW.map(function (R) { return 12.5 * 1.25 / 72 + R.sub.length * 12 * 1.22 / 72 + 0.06; })), nm1 = Math.max.apply(null, RW.map(function (R) { return 12.5 * 1.25 / 72 + (R.sub1 ? 12 * 1.22 / 72 : 0) + 0.06; }));   /* 한 줄 이름 칸 = 상속세 줄은 「상속세 44.3억원」 하나 */
    var cand = [[CF, 12, 0, 0], [CS, 12, 0, 0], [CF, 12, 1, 0], [CS, 12, 1, 0], [CS, 12, 0, 1], [CS, 12, 1, 1], [CS, 10, 0, 0], [CS, 10, 1, 0], [CS, 10, 0, 1], [CS, 10, 1, 1]];   /* 2026-12-25 12pt 한 줄, 엇갈림을 10pt 보다 먼저(본사 §4 모든 글자 12pt 이상) */
    var lzOf = function (q) { return (q[2] ? 1 : 2) * (q[1] * 1.2 / 72) * (q[3] ? 2 : 1) + 0.05; }, okW = cand.filter(function (q) { return fits(q[0], q[1], q[2], q[3]); });
    var pickQ = okW.filter(function (q) { return TL + AX + NR * Math.max(lzOf(q) + 0.14, nm1) <= avail0; })[0] || okW[0] || cand[cand.length - 1];
    var CL = pickQ[0], fs = pickQ[1], one = !!pickQ[2], stg = !!pickQ[3];
    var lnH = fs * 1.2 / 72, LZ = lzOf(pickQ);
    var nameH = function (R, one) { return 12.5 * 1.25 / 72 + (one ? (R.sub1 ? 1 : 0) : R.sub.length) * 12 * 1.22 / 72 + 0.06; };
    var avail = avail0, rowH = Math.min(1.25, (avail - TL - AX) / NR), minBar = 0.10;
    var needFull = Math.max.apply(null, RW.map(function (R) { return nameH(R, false); })), oneLine = false;
    if (rowH < Math.max(LZ + minBar + 0.04, needFull)) { var need1 = Math.max.apply(null, RW.map(function (R) { return nameH(R, true); })); if (need1 < needFull) { oneLine = true; lw = Math.max(lw, Math.min(2.4, Math.max.apply(null, RW.map(function (R) { return K.w(R.sub1, 12); })) + 0.14)); cw = cwOf(lw); } }
    var minRow = Math.max(LZ + minBar + 0.04, Math.max.apply(null, RW.map(function (R) { return nameH(R, oneLine); })));
    var tight = rowH < minRow; rowH = Math.max(rowH, minRow);
    /* 상속세 줄 상속인별 글 : 상속세 막대 칸 왼쪽 빈 칸들에 오른쪽 맞춤(줄마다 1~n명) · 폭이 모자라면 이름 칸 아래 줄로 · 줄 높이 = 글 줄 수에 맞춤, 나머지 줄은 남은 높이 나눔 */
    var ihH = rowH, HLL = [], HLside = false, HLx = 0;
    if (IH && HL.length) { var c0 = IH.L.filter(function (z) { return !z.k; })[0] || IH.L[0], xr = lw + (ix[c0.y] != null ? ix[c0.y] : n - 1) * cw; if (yD && ix[yD] != null) xr = Math.min(xr, lw + ix[yD] * cw + cw * ((+IH.date.slice(5, 7) - 1) / 12)); xr -= 0.10; var aw = xr - lw - 0.08, lh12 = 12 * 1.25 / 72;
      for (var kk = HL.length; kk >= 1; kk--) { var LL0 = []; for (var q0 = 0; q0 < HL.length; q0 += kk) LL0.push(HL.slice(q0, q0 + kk).join(', ')); if (LL0.every(function (t) { return K.w(t, 12) <= aw; })) { HLL = LL0; break; } }
      if (HLL.length && aw >= 1.0) { HLside = true; HLx = xr; ihH = Math.max(rowH, HLL.length * lh12 + 0.18); }
      else { RW[0].sub = RW[0].sub.concat(HL); ihH = Math.max(rowH, nameH(RW[0], false) + 0.04); }
      if (ihH > rowH + 0.001 && NR > 1) { var r2 = (avail - TL - AX - ihH) / (NR - 1); rowH = Math.max(minRow, Math.min(rowH, r2)); if (r2 < minRow) tight = true; } }
    var BH = IH ? ihH + (NR - 1) * rowH : NR * rowH;
    var bh = rowH - LZ - 0.04, dom = mp * 1.6, Ht = TL + BH + AX, st = cw >= 0.42 ? 1 : 2;
    var o = { h: Ht, tight: tight, fs: fs, stg: stg, fit: function (mh) { return schedFig(K, w, F, easy, mh); }, draw: function (x, y) {
      var X = function (yy) { return x + lw + ix[yy] * cw; }, xDf = IH && ix[yD] != null ? X(yD) + cw * ((+IH.date.slice(5, 7) - 1) / 12) : null;
      var lab = function (yy, c, barTop, by) { var up = stg && ix[yy] % 2 ? (one ? 1 : 2) * lnH : 0, cx = X(yy) + cw / 2, hw = cwid(c, fs, one) / 2, rm = stg ? { l: 0, r: 0 } : room(by, yy), lo = X(yy) + 0.03 - rm.l, hi = X(yy) + cw - 0.03 + rm.r;
        if (cx + hw > hi) cx = hi - hw; if (cx - hw < lo) cx = lo + hw;   /* 넓은 글 = 빈 옆 칸 쪽으로 비켜 섬 */
        if (xDf != null && yy === yD && cx - hw < xDf + 0.04) cx = xDf + 0.04 + hw;
        if (cx + hw > x + w) cx = x + w - hw;
        var m0 = MINF; MINF = fs;
        if (one) { var wa = wm(c.a + ' ', fs, false); K.t(c.a + ' ', cx - hw, barTop - 0.03 - lnH - up, fs, false, c.bad ? RDC.red : RDC.body, 'left'); if (c.s) K.t(c.s, cx - hw + wa, barTop - 0.03 - lnH - up, fs, c.sb, c.sc, 'left'); }
        else { K.t(c.a, cx, barTop - 0.03 - 2 * lnH - up, fs, false, c.bad ? RDC.red : RDC.body, 'center'); if (c.s) K.t(c.s, cx, barTop - 0.03 - lnH - up, fs, c.sb, c.sc, 'center'); }
        MINF = m0; };
      RW.forEach(function (R, i) { var rH = R.ih ? ihH : rowH, top = y + TL + (IH && i > 0 ? ihH + (i - 1) * rowH : i * rowH), yb = top + rH - 0.02, by = CL[i];
        if (R.ih) K.rect(x, top, w, rH, RDC.panel);   /* 상속세 띠 = 양식 판 색(2026-12-23 ⑪색 가짓수 18 → 16) */
        var nh = nameH(R, oneLine && !(R.ih && !HLside && HL.length)) - 0.06, ty = top + (rH - nh) / 2; K.t(oneLine && R.n1 ? R.n1 : R.n, x + (R.ih ? 0.06 : 0), ty, 12.5, true, R.ih ? RDC.red : RDC.ink); ty += 12.5 * 1.25 / 72;
        (oneLine && !(R.ih && !HLside && HL.length) ? (R.sub1 ? [R.sub1] : []) : R.sub).forEach(function (t) { K.t(t, x + (R.ih ? 0.06 : 0), ty, 12, false, RDC.sub); ty += 12 * 1.22 / 72; });
        K.line(x + lw, yb, x + w, yb, RDC.line, 0.9);
        if (R.ih) { var mI = Math.max.apply(null, IH.L.map(function (z) { return z.v + (z.k ? 0 : GX); })) || 1;
          IH.L.forEach(function (z) { if (ix[z.y] == null) return; var g = z.k ? 0 : GX, bx = X(z.y), ph = z.v > 0.5 ? Math.max(0.012, z.v / mI * bh) : 0, gh = g > 0.5 ? Math.max(0.012, g / mI * bh) : 0, ww = Math.max(0.04, cw * 0.56);
            if (ph) K.rect(bx + (cw - ww) / 2, yb - ph, ww, ph, RDC.bar2); if (gh) K.rect(bx + (cw - ww) / 2, yb - ph - gh, ww, gh, RDC.ink); if (by[z.y]) lab(z.y, by[z.y], yb - ph - gh, by); });
          if (HLside) { var lh1 = 12 * 1.25 / 72, ty1 = top + (rH - HLL.length * lh1) / 2; HLL.forEach(function (t) { K.t(t, x + HLx, ty1, 12, false, RDC.body, 'right'); ty1 += lh1; }); }
          return; }
        var sb = {}; (R.p.sch || []).forEach(function (r) { sb[r.y] = r; });
        C.forEach(function (c) { if (c.gap) return; var r = sb[c.y]; if (!r) return; var bx = X(c.y), pay = r.up + r.ins, av = Math.max(0, r.bal + pay), ah = Math.min(av, dom) / dom * bh, ph = Math.min(pay, dom) / dom * bh, bad = r.bal < -0.5;
          if (ah > 0.005) K.rect(bx + 0.015, yb - ah, Math.max(0.01, cw - 0.03), ah, 'EDE6DA');
          if (pay > 0.5) { var ww = Math.max(0.04, cw * 0.56); K.rect(bx + (cw - ww) / 2, yb - Math.max(0.012, ph), ww, Math.max(0.012, ph), bad ? RDC.red : r.up > 0.5 ? RDC.mid : RDC.ink); if (by[c.y]) lab(c.y, by[c.y], yb - Math.max(ph, ah), by); } });
      });
      var ya = y + TL + BH + 0.06;
      C.forEach(function (c, k) { var cx = x + lw + (k + 0.5) * cw; if (c.gap) { K.t('≈', cx, y + TL + BH / 2 - 0.12, 16, true, RDC.sub, 'center'); var gl = "'" + String(c.a).slice(2) + '~' + "'" + String(c.b).slice(2), gf = K.w(gl, 12) <= cw - 0.04 ? 12 : 10, m1 = MINF; MINF = gf; K.t(gl, cx, ya, gf, false, RDC.sub, 'center'); MINF = m1; return; }
        if (k % st === 0 || k === n - 1 || c.y === yD) K.t(st === 1 && cw >= 0.6 ? c.y + '년' : String(c.y), cx, ya, 12, c.y === yD, c.y === yD ? RDC.red : RDC.sub, 'center'); });
      if (xDf != null) { K.line(xDf, y + TL - 0.02, xDf, y + TL + BH - 0.02, RDC.red, 1); var t0 = '상속개시 ' + IH.date.replace(/-/g, '.') + '(' + (F.gy || '') + '년 후)', rt = xDf + 0.05 + K.w(t0, 12, true) > x + w; K.t(t0, rt ? xDf - 0.05 : xDf + 0.05, y, 12, true, RDC.red, rt ? 'right' : 'left'); }
    } };
    return o;
  }
  function hotW() { return THEME === 'web' ? '파란 칸' : '붉은 칸'; }   /* 2026-12-25 요청 「붉은칸이라고 적혀있네 푸른계열인데」 — 웹 디자인 강조색 = 파랑(WEBC 9B2226 → 2F7FD0) */
  function legend(K, w, items) { return { h: 0.26, draw: function (x, y) { var lx = x; items.forEach(function (it) { if (it[2] === 'line') K.rect(lx, y + 0.05, 0.22, 0.16, RDC.w, it[0], 1.2); else K.rect(lx, y + 0.05, 0.22, 0.16, it[0]); K.t(rp(it[1]), lx + 0.30, y, 12, false, RDC.sub); lx += 0.30 + K.w(rp(it[1]), 12) + 0.36; }); } }; }
  /* 가로 타임라인(기준표 E1 「실행 일정 표 위 가로 타임라인」) : ev = [{t: 날짜 글, l: 내용}] · 같은 간격(날짜가 몰려도 안 겹침) */
  function timeline(K, w, ev) {
    var n = Math.max(1, ev.length), sw = w / n, fs = 12, lh = fs * 1.22 / 72;
    var Z = ev.map(function (e) { return { d: e.t, L: K.wrap(rp(e.l), fs, false, sw - 0.14).slice(0, 4) }; });
    var mL = Math.max.apply(null, Z.map(function (z) { return z.L.length; })), H2 = 0.26 + 0.24 + 0.08 + mL * lh;
    return { h: H2, draw: function (x, y) { var ly = y + 0.26 + 0.10; if (n > 1) K.line(x + sw / 2, ly, x + w - sw / 2, ly, RDC.line, 1.6);
      Z.forEach(function (z, i) { var cx = x + sw * i + sw / 2; K.t(z.d, cx, y, 12.5, true, i === 0 ? RDC.em : RDC.ink, 'center'); K.rect(cx - 0.07, ly - 0.07, 0.14, 0.14, i === 0 ? RDC.gold : RDC.ink); K.tl(z.L, cx, ly + 0.16, fs, false, RDC.body, 'center', lh); }); } };
  }
  /* 폭포(줄 많으면 줄 높이 줄임 · 크레탑 wfall 과 같은 모양) */
  function wfallS(K, w, items) { var tight = items.length > 10, lw = 3.4, vw = 1.55, bw = w - lw - vw - 0.1, rh = tight ? 0.25 : 0.32, gap = tight ? 0.02 : 0.06, lo = 0, hi = 0, run = 0;
    items.forEach(function (it) { if (it.kind === 'start' || it.kind === 'end') { hi = Math.max(hi, it.v); lo = Math.min(lo, it.v); run = it.v; } else { var a = run, b = run + it.v; hi = Math.max(hi, a, b); lo = Math.min(lo, a, b); run = b; } });
    var sc = bw / Math.max(1, hi - lo), Hh = items.length * (rh + gap);
    return { h: Hh, draw: function (x, y) { var yy = y, run2 = 0, bx0 = x + lw;
      items.forEach(function (it, i) { var a, b, col;
        if (it.kind === 'start' || it.kind === 'end') { a = 0; b = it.v; col = it.kind === 'end' ? RDC.hot : RDC.ink; run2 = it.v; } else { a = run2; b = run2 + it.v; col = it.v < 0 ? RDC.mid : RDC.bar2; run2 = b; }
        var xa = bx0 + (Math.min(a, b) - lo) * sc, len = Math.max(0.02, Math.abs(b - a) * sc), L = K.wrap(rp(it.l), 12.5, it.kind !== 'd', lw - 0.1);
        K.t(L.length > 1 ? L[0].replace(/\s*$/, '') + '…' : L[0], x, yy + (rh - 12.5 / 72) / 2 - 0.01, 12.5, it.kind !== 'd', RDC.ink);
        K.rect(xa, yy + 0.04, len, rh - 0.08, col);
        K.t(it.t, x + w, yy + (rh - 12.5 / 72) / 2 - 0.01, 12.5, true, it.kind === 'd' ? (it.v < 0 ? RDC.em : RDC.ink) : (it.kind === 'end' ? RDC.hot : RDC.ink), 'right');
        if (i < items.length - 1) K.line(bx0 + (b - lo) * sc, yy + rh - 0.04, bx0 + (b - lo) * sc, yy + rh + gap + 0.04, RDC.bar2, 0.6);
        yy += rh + gap; }); } };
  }
  /* 방법별 실행 리스크(기준표 S11 · 세법 용어, 조문 번호 없음 B89) */
  function riskOf(k, side, w) { var L = [], am = w ? '(증여세 ' + ek(w.gift) + ', 취득세 ' + ek(w.acq) + ')' : '';
    if (/^(gift|gsp|gspi|burden|mix)$/.test(k)) L.push('수증자 증여세, 취득세' + am + ' 납부 재원 = 자금출처 입증 대상 → 증여자 대납 시 대납액 증여 추가 과세');
    if (k === 'burden') L.push('인수 채무 = 과세관청 부채 사후관리 대상, 증여자 상환 시 상환액 증여 추가 과세');
    if (/^(low|sell|mix)$/.test(k)) L.push('양도 대가' + (w ? ' ' + ek(rcvCash(w)) : '') + ' 실지급 및 수증자 자금출처 입증 필요 → 미지급 시 증여 추정');
    if (k === 'low') L.push('시가 대비 저가 = 양도자 부당행위계산 부인, 양수자 저가양수 증여 해당 여부 = 저가 기준선 확인');
    if (k === 'gsp' || k === 'gspi') L.push('증여세 과세특례 = 수증자 가업 종사, 대표이사 취임, 5년 가업 유지 위반 시 증여세 추징');
    if (side === 'corp') L.push('자녀법인 = 특정법인 증여의제 증여세(상증법 §45의5), 법인 자금 사적 사용 시 가지급금 인정이자 또는 상여 처분');
    L.push('신고 기한 경과 = 무신고가산세 20%, 납부지연가산세 1일 0.022%');
    return L; }
  function shortOf(s) { var m = { x: '이전 실행', t276: '대표이사 취임기한', t306: '증여특례 사후관리기간 종료', t114: '재산세 과세기준일', b18: '가업상속공제 사후관리기간 종료', e49: '증여재산 시가 평가기간', p167: '부당행위계산 시가 산정기간' };
    if (s.ph === '신고, 납부기한') return s.kind + ' ' + (/예정신고/.test(s.what) ? '예정신고기한' : '신고기한'); if (s.key === 'x') return '이전 실행'; if (s.ph === '상속개시(가정)') return '상속개시 가정일'; if (s.ph === '분할 이전') return s.what.replace(/\(.*?\)/, '').replace(/,.*$/, '');
    if (s.law === 'i13') return /5년/.test(s.what) ? '상속세 합산기간(5년) 경과일' : '상속세 합산기간(10년) 경과일'; if (s.law === 'g47') return '증여세 합산기간(10년) 경과일'; return m[s.law] || s.what; }
  function evOf(list) { var g = [], at = {}; list.forEach(function (s) { if (!s.s) return; var t = s.t.replace(/\(.*\)$/, ''); if (at[t] == null) { at[t] = g.length; g.push({ t: t, s: s.s, L: [], x: s.key === 'x' }); } var x = shortOf(s) + (typeof s.amt === 'number' && s.amt >= 0.5 ? ' ' + ek(s.amt) : ''), G = g[at[t]]; if (G.L.indexOf(x) < 0) G.L.push(x); }); return g.map(function (z) { return { t: z.t, s: z.s, L: z.L, x: z.x }; }); }

  /* ── 장 만들기 ── */
  function wayCols(M, ways) {
    var C = [['취득세', 'acq'], ['증여세', 'giftT'], ['양도소득세', 'cgt'], ['증권거래세', 'stx'], ['법인세', 'ctax'], [M.gy + '년 후 상속세', 'inh'], ['소득세, 보유세, 건보료 ' + M.gy + '년', 'hold']];
    return C.filter(function (c) { return ways.some(function (w) { return Math.abs(w[c[1]] || 0) >= 0.5; }); });
  }
  function ranked(P) { return P.ways.filter(function (w) { return !w.base && !w.ref; }).slice().sort(function (a, b) { return a.total - b.total; }); }
  function bestW(P) { return P.ways.filter(function (w) { return w.key === P.bestKey; })[0] || P.ways[0]; }
  function rcvTax(w) { return w.acq + w.gift + w.ctax + w.cgift; }
  function rcvCash(w) { return Math.max(0, w.rc.cost - rcvTax(w) - (w.rc.unpaid || 0)); }
  /* 수증자 자금 소요 = 일시 이전 기준 · 분할 반영 길은 일시 이전 세목(o1)으로 바꿔 읽음(자금 소요 rc 와 같은 기준 · 2026-12-20 합침) */
  function acqRank(P) { return P.ways.filter(function (w) { return !w.base && !w.ref; }).map(function (w) { return w.o1 ? Object.assign({}, w, w.o1) : w; }).sort(function (a, b) { return a.rc.cost - b.rc.cost || a.total - b.total; }); }   /* 당장 낼 돈(채무 뺌) 적은 순 · 같으면 총세금 적은 순 */
  function scheduleOf(M) {
    var P = M.plan, d = PD(M.d0), out = [], one = P && P.mode === 'one', push = function (ph, dd, what, kind, law, key, amt) { out.push({ ph: ph, s: dd.s, t: dd.t, what: what, kind: kind, law: law, key: key, amt: amt == null ? null : amt, many: !one && ph === '신고, 납부기한' && amt == null }); }, A = function (it, f) { return one && it.w ? (it.w[f] || 0) : null; };
    var exec = { s: M.d0, t: dot(M.d0) + (M.d0given ? '' : '(가정)') }, h = inhDay(M, M.gy);
    var items = [];
    if (P && P.mode === 'one') { var b = bestW(P); if (!b.base) { var ast = M.assets.filter(function (a) { return a.name === P.assets[0]; })[0] || {}; items.push({ name: P.assets[0], k: String(b.key).split('|')[0].replace(/^mix@\d+/, 'mix'), side: b.side, t: ast.t, w: b }); } }
    if (P && P.mode === 'many') (P.items || []).forEach(function (it) { var row = (P.rows || []).filter(function (r) { return r.name === it.name; })[0], ow = row ? (row.ways || []).filter(function (y) { return y.key === row.key; })[0] : null; items.push({ name: it.name, k: String(it.k).replace(/^mix@?\d*/, 'mix'), side: it.side, t: it.t, w: ow || bestW(P) }); });
    var re = function (t) { return /^(house|right|off|bldg|land)$/.test(t); }, st = function (t) { return t === 'co' || t === 'list'; };
    var corpY = false, giftK = false, giftC = false;
    items.forEach(function (it) {
      var nm = items.length > 1 ? it.name + ' ' : '', k = it.k, corp = it.side === 'corp';
      push('실행', exec, nm + (k === 'gift' || k === 'gsp' || k === 'gspi' ? '증여 계약' : k === 'burden' ? '부담부증여 계약(채무 인수)' : k === 'mix' ? '증여 + 양도 계약' : k === 'kinh' ? '현행 보유(상속 시 가업상속공제)' : '양도 계약(대가 ' + (k === 'sell' ? '시가' : '시가 ' + M.low + '%') + ')') + (corp ? ' → 자녀법인' : ' → 자녀') + (re(it.t) ? ', 소유권 이전등기' : st(it.t) ? ', 주주명부 변경' : ''), '', '', 'x');
      if (k === 'kinh') return;
      var g3 = due(eomPlus(d, 3)), g2 = due(eomPlus(d, 2)), m3 = SD(addM(d, 3));
      if (k === 'gift' || k === 'gsp' || k === 'gspi' || k === 'burden' || k === 'mix') { var f6 = SD(addM(d, -6)); push('시가 산정기간', { s: m3, t: dot(f6) + ' ~ ' + dot(m3) }, nm + '증여재산 시가 평가기간(증여일 전 6개월 ~ 후 3개월, 매매사례가액, 감정가액)', '증여세', 'e49', 'v'); out[out.length - 1].from = f6; out[out.length - 1].mid = M.d0; }
      if (k === 'low' || k === 'sell' || k === 'mix') { var f3 = SD(addM(d, -3)); push('시가 산정기간', { s: m3, t: dot(f3) + ' ~ ' + dot(m3) }, nm + '부당행위계산 시가 산정기간(양도일 전후 3개월, 매매사례가액, 감정가액)', '양도소득세', 'p167', 'v'); out[out.length - 1].from = f3; out[out.length - 1].mid = M.d0; }
      if (!corp && (k === 'gift' || k === 'gsp' || k === 'gspi' || k === 'burden' || k === 'mix' || ((k === 'low') && it.w && it.w.gift > 0))) { push('신고, 납부기한', g3, nm + '증여세 신고, 납부(수증자)', '증여세', 'g68', 'g', A(it, 'gift')); giftK = true; }
      if (k === 'burden') push('신고, 납부기한', g3, nm + '양도소득세 예정신고(채무 인수분)', '양도소득세', 's105c', 's', A(it, 'cgt'));
      if (k === 'sell' || k === 'low' || k === 'mix') {
        if (st(it.t)) { var hh = due(eomPlus(halfEnd(d), 2)); push('신고, 납부기한', hh, nm + '양도소득세 예정신고(주식, 반기 말일부터 2개월)', '양도소득세', 's105b', 's', A(it, 'cgt')); push('신고, 납부기한', hh, nm + '증권거래세 신고, 납부', '증권거래세', 'x10', 's', A(it, 'stx')); }
        else push('신고, 납부기한', g2, nm + '양도소득세 예정신고', '양도소득세', 's105a', 's', A(it, 'cgt'));
      }
      if (re(it.t)) { var buy = k === 'sell' || k === 'low', who = corp ? '자녀법인' : '자녀';
        if (k === 'mix') { var mb = one && it.w && it.w.mbuy > 0 && it.w.mbuy <= (it.w.acq || 0) + 0.5 ? it.w.mbuy : null;   /* 양도분 = 엔진 X.mbuy(유상 취득분 취득세), 증여분 = 취득세 − 양도분(2026-12-21 아빠 덱 고침 6차 · 종전 「윗줄 합계」) */
          push('신고, 납부기한', due(addD(d, 60)), nm + '취득세 신고, 납부(' + who + ', 양도분 = 유상 취득 60일)', '취득세', 'a20b', 'a', mb != null ? mb : A(it, 'acq')); push('신고, 납부기한', g3, nm + '취득세 신고, 납부(' + who + ', 증여분 = 무상 취득' + (mb != null || !one ? '' : ', 세액 = 위 양도분과 합산') + ')', '취득세', 'a20g', 'a', mb != null ? (it.w.acq || 0) - mb : one ? 'up' : null); }
        else push('신고, 납부기한', buy ? due(addD(d, 60)) : g3, nm + '취득세 신고, 납부(' + who + ', ' + (buy ? '유상 취득 60일' : k === 'burden' ? '부담부증여 3개월' : '무상 취득 3개월') + ')', '취득세', buy ? 'a20b' : 'a20g', 'a', A(it, 'acq')); }
      if (corp) { corpY = true; giftC = true; }
      if (k === 'gsp' || k === 'gspi') { push('사후관리기간', { s: addYs(M.d0, 3), t: dot(addYs(M.d0, 3)) }, nm + '수증자 대표이사 취임 기한(증여특례)', '증여세', 't276', 'p'); push('사후관리기간', { s: addYs(M.d0, 5), t: dot(addYs(M.d0, 5)) }, nm + '증여특례 사후관리 종료', '증여세', 't306', 'p'); }
    });
    if (corpY) { var fy = d.getUTCFullYear(), ce = new Date(Date.UTC(fy, 11, 31)); push('신고, 납부기한', due(eomPlus(ce, 3)), '자녀법인 법인세 신고, 납부(12월 결산 가정)', '법인세', 'c60', 'c', one ? items[0].w.ctax || 0 : (bestW(P).ctax || 0));
      if (items.some(function (it) { return it.side === 'corp' && it.w && it.w.cgift > 0; })) push('신고, 납부기한', due(eomPlus(eomPlus(ce, 3), 3)), '특정법인 증여의제 증여세 신고납부(법인세 신고기한 기준)', '증여세', 'g68b', 'g', one ? items[0].w.cgift || 0 : (bestW(P).cgift || 0)); }
    if (items.some(function (it) { return /^(house|right|off|bldg|land)$/.test(it.t); })) push('과세기준일', { s: '', t: '매년 6. 1.' }, '보유세 과세기준일(재산세, 종합부동산세 귀속자 판정)', '재산세, 종부세', 't114', 'p');
    if (giftK) push('합산기간 경과', { s: addYs(M.d0, 10, 1), t: dot(addYs(M.d0, 10, 1)) }, '상속세 합산기간(10년) 경과일, 상속인 사전증여재산 상속세 과세가액 합산 제외', '상속세', 'i13', 'r');
    if (giftC) push('합산기간 경과', { s: addYs(M.d0, 5, 1), t: dot(addYs(M.d0, 5, 1)) }, '상속세 합산기간(5년) 경과일, 상속인 외(자녀법인 등) 사전증여재산 합산 제외', '상속세', 'i13', 'r');
    if (giftK) push('합산기간 경과', { s: addYs(M.d0, 10, 1), t: dot(addYs(M.d0, 10, 1)) }, '증여세 합산기간(10년) 경과일, 동일인 증여재산 합산 종료 및 증여재산공제 재적용', '증여세', 'g47', 'r');
    if (P && P.fund) P.fund.rows.forEach(function (r) { if (r.t > 0 && r.f > 0) push('분할 이전', { s: r.date, t: dot(r.date) }, (r.t + 1) + '차 분할 증여일(직전 증여일 + 10년 + 1일, 증여세 합산기간 경과 후), 이전 지분 ' + pc1(r.f) + (r.date > h ? ', 상속개시 가정일 후 = 미이전 지분 상속재산 포함' : ''), '증여세', 'g47', 'r', r.tax); });
    push('상속개시(가정)', { s: h, t: dot(h) + '(가정)' }, '상속개시 가정일(첫 이전일 + ' + M.gy + '년 + 1일)', '상속세', 'i67', 'r');
    var hd = due(eomPlus(PD(h), 6)); push('신고, 납부기한', { s: hd.s, t: hd.t + '(가정)' }, '상속세 신고, 납부기한(상속개시일이 속하는 달의 말일부터 6개월)', '상속세', 'i67', 'g', one && items[0] && items[0].w ? (P && P.fund && P.fund.inh ? P.fund.inh.tax : items[0].w.inh || 0) : null); if (one && P && P.fund && P.fund.inh && P.fund.inh.acq > 0.5) push('신고, 납부기한', { s: hd.s, t: hd.t + '(가정)' }, '상속인 부동산 취득세 신고, 납부(상속개시일이 속하는 달의 말일부터 6개월)', '취득세', 'a20i', 'a', P.fund.inh.acq);   /* 2026-12-25 상속세와 상속 취득세 나눠 표시(엔진 w.inh = 둘의 합) */
    if (items.some(function (it) { return it.k === 'kinh' || it.k === 'gspi'; })) push('사후관리기간', { s: addYs(h, 5), t: dot(addYs(h, 5)) + '(가정)' }, '가업상속공제 사후관리 종료(상속개시일부터 5년)', '상속세', 'b18', 'p');
    /* 날짜 순(2026-12-20 아빠 「실행일자에 따라 그날 생기는 세금 … 날짜 축 타임테이블」) · 같은 날 = 실행 → 시가 산정기간 → 신고, 납부기한 → 그 밖 */
    var ord = { '실행': 0, '시가 산정기간': 1, '신고, 납부기한': 2, '분할 이전': 3, '사후관리기간': 4, '합산기간 경과': 5, '상속개시(가정)': 6, '과세기준일': 7 };
    out.sort(function (a, b) { return String(a.from || a.s || '9').localeCompare(String(b.from || b.s || '9')) || (ord[a.ph] - ord[b.ph]); });
    return out;
  }

  /* 2026-12-25 요청 「27년에 왜 세금을 안내?」 — 증여세(상증법 §68)·무상 및 부담부증여 취득세(지방세법 §20①) 신고기한 = 증여일이 속하는 달 말일부터 3개월 → 신고 막대를 그 해에(그림만 · 금액 그대로) */
  function dlOf(ds, mo0) { var m = /^(\d{4})-(\d{2})/.exec(String(ds || '')); if (!m) return null; var y = +m[1], mo = +m[2] + (mo0 || 3); while (mo > 12) { y++; mo -= 12; } return y + '-' + (mo < 10 ? '0' : '') + mo + '-' + new Date(y, mo, 0).getDate(); }
  function cTd(F, M, r) { var RD = (F.rows || []).filter(function (q) { return q.date; })[0], b0 = addYs(RD ? RD.date : M.d0, r.o || 0, 0), k = String(r.lab || ''), gf = /증여/.test(F.lab || '');   /* 법인 길 칸별 신고, 납부기한(2026-12-25) */
    if (/취득세/.test(k)) return gf ? dlOf(b0, 3) : addYs(b0, 0, 60);
    if (/법인세/.test(k)) return dlOf((r.y - 1) + '-12-01', 3);
    if (/증여의제|주주 증여세/.test(k)) return dlOf((r.y - 1) + '-12-01', 6);
    if (/양도소득세/.test(k)) return dlOf(RD ? RD.date : M.d0, 2); return null; }   /* 양도 = 이전일 기준 예정신고(막대 해 = 엔진 귀속 해) */
  function dlShiftC(F, M) { if (!F || !F.corp || !M || !M.d0) return F;   /* 법인 길 취득세 = 지방세법 §20① 기한 해로(무상, 부담부증여 = 달 말일 + 3개월 · 그 밖 = 60일) · 금액 그대로, 같은 해 칸이 있으면 합침 */
    var P = F.people.map(function (p) { var L = (p.sch || []).map(function (r) { return Object.assign({}, r); }), by = {}; L.forEach(function (r) { by[r.y] = r; });
      L.slice().forEach(function (r) { if (!(r.up > 0.5) || !/^(\d+차 )?취득세$/.test(String(r.lab || ''))) return; var d = cTd(F, M, r); if (!d) return; var y2 = +d.slice(0, 4); if (y2 === r.y) return; var q = by[y2];
        if (!q) { q = { o: (r.o || 0) + (y2 - r.y), y: y2, inF: 0, up: 0, ins: 0, n: 0, il: [], rnd: 0, bal: r.bal }; L.push(q); by[y2] = q; }
        q.lab = q.up > 0.5 && q.lab ? r.lab + ', ' + q.lab : r.lab; q.up += r.up; r.bal += r.up; r.up = 0; delete r.lab; });
      L.sort(function (a, b) { return a.y - b.y; }); return Object.assign({}, p, { sch: L }); });
    return Object.assign({}, F, { people: P, orig: F }); }
  function dlShift(F) { if (!F || F.corp || !F.rows || !/증여/.test(F.lab || '') || /저가양도|시가양도|병행/.test(F.lab || '')) return F;
    var RD = {}; F.rows.forEach(function (r) { if (r.date) RD[r.t + 1] = r.date; }); if (!RD[1]) return F;
    var P = F.people.map(function (p) { var L = (p.sch || []).map(function (r) { return Object.assign({}, r); }), by = {}; L.forEach(function (r) { by[r.y] = r; });
      L.slice().forEach(function (r) { if (!(r.up > 0.5)) return; var d = dlOf(RD[r.rnd || 1]); if (!d) return; var y2 = +d.slice(0, 4); if (y2 === r.y) return;
        var q = by[y2]; if (!q) { q = { o: r.o + (y2 - r.y), y: y2, inF: 0, up: 0, ins: 0, n: 0, il: [], rnd: 0, bal: r.bal }; L.push(q); by[y2] = q; }
        q.up += r.up; q.rnd = r.rnd; q.dl = d; r.bal += r.up; r.up = 0; r.rnd = 0; });
      L.sort(function (a, b) { return a.y - b.y; }); return Object.assign({}, p, { sch: L }); });
    return Object.assign({}, F, { people: P, dl: dlOf(RD[1]) }); }
    /* 납세의무자별 납부(세목) — 결론 줄, 자금출처 표, 세목별 기한 표 공통 */
  function taxN(lab, insOnly) { var s = String(lab || '').replace(/^\d+차 /, ''), o = []; if (!s) return insOnly ? ['연부연납'] : [];
    s.split(/\s*[,·]\s*/).forEach(function (k) { k = k.replace(/^\d+차 /, '').trim(); if (!k) return; var t = /의제/.test(k) ? '증여의제 증여세' : /^신고$/.test(k) ? '증여세' : /대가/.test(k) ? '양도 대가' : k.replace(/ 신고$/, ''); if (o.indexOf(t) < 0) o.push(t); }); return o; }
  function payBy(F) { var ac = (F.rows || []).some(function (r) { return r.acq > 0.5; });
    return F.people.map(function (p) { var L = (p.sch || []).filter(function (r) { return r.up > 0.5 || r.ins > 0.5; }), v = L.reduce(function (a, r) { return a + r.up + r.ins; }, 0), nm = [], ins = L.filter(function (r) { return r.ins > 0.5; }).length;
      if (F.corp) L.forEach(function (r) { taxN(r.lab, !(r.up > 0.5)).forEach(function (k) { if (k !== '연부연납' && nm.indexOf(k) < 0) nm.push(k); }); }); else { nm.push('증여세'); if (ac) nm.push('취득세'); }
      return { id: p.id, n: p.n, p: p, v: v, nm: nm, ins: ins, t: nm.join(', ') + (ins ? ', 연부연납 ' + ins + '회 포함' : '') }; }).filter(function (q) { return q.v > 0.5; }); }
  function kvT(K, w, rows) { return table(K, w, { head: ['구분', '내용'], rows: rows.map(function (r) { return [{ t: r[0], b: true }, r[1]]; }), fs: 12, py: 0.03, cols: [{ f: 1.7 }, { f: 6.3, al: 'left' }] }); }   /* 가정, 유의사항 = 줄글 대신 구분 | 내용 표(2026-12-25 요청 「줄글은 읽혀」) */
  /* 납세의무자별 자금출처(2026-12-25) : 보유 자금, 연 축적, 기납부세액, 부족액 · 자녀법인 = 법인 현금(입력 없음 = 0원) + 차입금 · 증여자 = 본인 재산 */
  function fundTbl(K, F, F0, M) { var Q = payBy(F); if (!Q.length) return null; var w0 = H2ON ? HW : CW, src = {}; (F0 || F).people.forEach(function (p) { src[p.id] = p; });
    var lack = [], rows = Q.map(function (q) { var p = q.p, p0 = src[p.id] || p, mb = (p0.sch || []).reduce(function (m, r) { return Math.min(m, r.bal == null ? 0 : r.bal); }, 0), sh = Math.max(0, -mb);
      if (p.corp) { var ln = p.loan || 0, s2 = Math.max(0, q.v - ln); if (s2 > 0.5) lack.push(p.n + ' ' + ek(s2)); return [{ t: p.n, b: true }, q.nm.join(', '), '현금 0원, 차입 ' + ek(ln), '—', ek(q.v), s2 > 0.5 ? { t: ek(s2), col: RDC.hot } : '없음']; }
      if (p.giver) return [{ t: p.n, b: true }, q.nm.join(', '), '증여자 보유 재산', '—', ek(q.v), '없음'];
      if (sh > 0.5) lack.push(p.n + ' ' + ek(sh));
      return [{ t: p.n, b: true }, q.nm.join(', ') + (q.ins ? '(연부연납 ' + q.ins + '회)' : ''), ek(p.now || 0), ek(p.yr || 0) + (p.est ? '(추정)' : ''), ek(q.v), sh > 0.5 ? { t: ek(sh), col: RDC.hot } : '없음']; });
    var corp = Q.some(function (q) { return q.p.corp; }), KV = [['당해 가용 자금', '보유 자금 + 연 축적 − 기납부세액 → 납부 시점 부족 = 부족액']].concat(corp ? [['자녀법인 재원', '법인 현금 미입력 = 0원 가정, 취득세, 법인세 = 법인 차입금']] : []).concat([['증여자 대납', '수증자 납부세액 증여자 대납 시 대납액 = 추가 증여(재차증여 합산)']]).concat(F.inh ? [['상속세', '상속재산에서 상속인별 안분 납부, 각자 받은 재산 한도 연대납부 의무']] : []);
    return { title: '납세의무자별 자금출처 검토 — ' + tx(F.lab), concl: (lack.length ? '자금출처 부족 ' + lack.join(', ') : '납세의무자 전원 납부 재원 충족') + ' / 기납부세액 합계 ' + ek(Q.reduce(function (a, q) { return a + q.v; }, 0)), wide: H2ON ? 1 : 0,
      blocks: [table(K, w0, { head: ['납세의무자', '세목', '보유 자금', '연 축적', '기납부세액', '부족액'], rows: rows, fs: 12, py: 0.05, cols: [{ f: 1.3 }, { f: 2.6, al: 'left' }, { f: 1.9, al: 'right' }, { f: 1.2, al: 'right' }, { f: 1.3, al: 'right', b: true }, { f: 1.1, al: 'right' }] }), kvT(K, w0, KV)] }; }
  /* 납부 타임테이블 세목별 기한(2026-12-25 요청 「개조식문장 세법용어쓰고 무엇을 내나 … 이런건다 빼야지」) : 세목, 납세의무자, 세액, 신고, 납부기한, 근거(기한 산정 기준 · 조문 번호 없음 = 기준표 S1) */
  function readGuide(K, F, M) {
    var R0 = [], add = function (tn, who, v, dl, why, ord) { var g = R0.filter(function (z) { return z.tn === tn && Math.abs(z.v - v) < 0.5 && z.dl === dl && z.why === why; })[0]; if (g) g.who.push(who); else R0.push({ tn: tn, who: [who], v: v, dl: dl, why: why, o: ord }); };
    var WHY = [[/취득세/, /증여/.test(F.lab || '') ? '무상, 부담부증여 취득일이 속하는 달 말일 + 3개월' : '취득일 + 60일'], [/법인세/, '사업연도 종료일이 속하는 달 말일 + 3개월'], [/증여의제/, '법인세 신고기한이 속하는 달 말일 + 3개월'], [/양도소득세/, '양도일이 속하는 달 말일 + 2개월(예정신고)'], [/양도 대가/, '양도일 대금 지급']];
    var last = 0, ys = 0;
    if (F.corp) (F.orig || F).people.forEach(function (p) { (p.sch || []).forEach(function (r) { if (!(r.up > 0.5) && !(r.ins > 0.5)) return; last = Math.max(last, r.y); var d = cTd(F, M, r), ks = taxN(r.lab, !(r.up > 0.5));
        if (r.ins > 0.5 && !(r.up > 0.5)) { ys++; add('증여세 연부연납 ' + (r.il && r.il[0] ? r.il[0].k + '/' + r.il[0].of : ''), p.n, r.ins, r.y + '년', '연부연납 허가 → 매년 분납, 가산금 포함', r.y); return; }
        var tn = ks.join(', '), w = WHY.filter(function (z) { return z[0].test(tn); })[0]; add(tn, p.n, r.up + r.ins, d ? dt2(d) + '까지' : r.y + '년', w ? w[1] : '이전일 신고, 납부', d || String(r.y)); }); });
    else F.people.forEach(function (p) { (p.sch || []).forEach(function (r) { if (r.up > 0.5) { last = Math.max(last, r.y); add('증여세' + ((F.rows || []).some(function (z) { return z.acq > 0.5; }) ? ', 취득세' : '') + (r.rnd > 1 ? '(' + r.rnd + '차)' : ''), p.n, r.up, r.dl || F.dl ? dt2(r.dl || F.dl) + '까지' : r.y + '년', '증여일이 속하는 달 말일 + 3개월', (r.dl || F.dl || String(r.y))); }
        (r.il || []).forEach(function (z) { last = Math.max(last, r.y); ys++; add('증여세 연부연납 ' + z.k + '/' + z.of, p.n, z.v, r.y + '년', '연부연납 허가 → 매년 분납, 가산금 포함', r.y + '-' + z.k); }); }); });
    var ih = F.inh, yI = ih ? dlOf(ih.date, 6) : null;
    if (ih) { (ih.heirs && ih.heirs.length ? ih.heirs : [{ n: '상속인', v: ih.tax }]).forEach(function (h) { add('상속세', h.n, h.v, yI ? dt2(yI) + '까지' : '', '상속개시일이 속하는 달 말일 + 6개월, 상속받은 재산 비율 안분', 'z' + (yI || '')); });
      (ih.gxBy || []).forEach(function (g) { add('미납 증여세', g.n, g.v, yI ? dt2(yI) + '까지' : '', '상속개시 시 연부연납 잔액 일괄 납부', 'z' + (yI || '') + 'g'); });  if (ih.acq > 0.5) add('취득세(상속)', '상속인', ih.acq, yI ? dt2(yI) + '까지' : '', '상속개시일이 속하는 달 말일 + 6개월, 상속 부동산', 'z' + (yI || '') + 'a'); }
    R0.sort(function (a, b) { return String(a.o).localeCompare(String(b.o)); });
    var rows = R0.map(function (z) { return [{ t: z.tn, b: true }, z.who.join(', '), (z.who.length > 1 ? '각 ' : '') + ek(z.v), z.dl, z.why]; });
    var yD = ih ? +String(ih.date).slice(0, 4) : 0, KV = [['당해 가용 자금', '보유 자금 + 연 축적 − 기납부세액, 막대가 연한 칸 초과 = 자금 부족']];
    if (ys) KV.push(['연부연납', '증여세 2천만원 초과, 납세담보 제공, 일반 5년(과세특례 15년), 가산금 부담']);
    if (yD && last && yD - last > 1) KV.push(['납부세액 없는 기간', (last + 1) + '~' + (yD - 1) + '년 = ' + (ys ? '연부연납 종료 후' : '최종 납부 후') + ' 상속개시(' + yD + '년 가정) 전 신규 납부세액 없음']);
    if (ih && ih.heirs && ih.heirs.length) KV.push(['상속세 안분', '납부세액 × 상속인별 상속재산 비율(법정상속분 분할 가정), 각자 받은 재산 한도 연대납부']);
    var w0 = H2ON ? HW : CW;
    return { title: '납부 타임테이블 세목별 기한 — ' + tx(F.lab), concl: '세목별 신고, 납부기한 = 법정 신고기한 기준' + (ih ? ' / 상속세 ' + (yI ? dt2(yI) + '까지 ' : '') + (ih.heirs && ih.heirs.length ? '상속인별 안분 납부' : '상속인 납부') : ''), wide: H2ON ? 1 : 0,
      blocks: [table(K, w0, { head: ['세목', '납세의무자', '세액', '신고, 납부기한', '근거'], rows: rows, fs: 12, py: 0.05, cols: [{ f: 1.9 }, { f: 1.9, al: 'left' }, { f: 1.4, al: 'right' }, { f: 1.4, al: 'left' }, { f: 3.4, al: 'left' }] }), kvT(K, w0, KV)] }; }
  /* 02 현황 가족 구성 쪽, 재산 쪽(2026-12-25 요청 「가족구조도 재산 떼서 취득탭이랑 붙이면」) — 상속세 절감 플랜과 부동산 취득 탭 PDF 가 같은 코드 */
  function famPage(K, M) { var recv = M.people.filter(function (p) { return p.recv != null; });
    return { title: M.famTitle || '가족 구성 및 수증자', concl: M.famConcl || ('증여자(피상속인) ' + M.giver + (recv.length ? ', 수증자 ' + recv.map(function (p) { return p.n + ' ' + Math.round(p.recv * 10) / 10 + '%'; }).join(', ') : ', 수증자 미지정')),
      blocks: [famFig(K, CW, M), legend(K, CW, (M.famLeg || [[RDC.ink, '증여자(피상속인)'], [RDC.gold, '수증자(수증 비율)', 'line']]).concat([[RDC.panel, '세대별 띠']]).concat(M.famOmit ? [[RDC.w, M.famOmit]] : []))] }; }   /* 법인 주주 구성 덧말 = 법인 칸 상자 아래로 옮김(2026-12-25) */
  function assetPage(K, M, KP) {
    var A = M.assets, tot = { v: 0, pub: 0, loan: 0, dep: 0 }; A.forEach(function (a) { tot.v += a.val; tot.pub += a.pub || 0; tot.loan += a.loan; tot.dep += a.dep; });
    var arows = [[{ t: '합계', b: true }, '', '', '', '', { t: N('02 총 시가', tot.v), b: true }, { t: ek(tot.pub), b: true }, { t: ek(tot.loan + tot.dep), b: true }]].concat(A.map(function (a) {
      return [a.name + (a.pick ? '(이전 대상)' : ''), a.kind, a.own.map(function (o) { return o[1] == null || o[1] === '' ? o[0] : o[0] + ' ' + o[1] + '%'; }).join(', '), a.re || a.stock ? (a.ad || '미확인') : '—', a.re || a.stock ? (a.ap != null ? ek(a.ap) : '미확인') : '—', N('02 자산 시가 ' + a.name, a.val), a.pub != null ? ek(a.pub) : '—', a.loan + a.dep ? ek(a.loan + a.dep) : '—']; }));
    var grp = {}; A.forEach(function (a) { var g = a.re ? '부동산' : a.stock ? '주식' : a.t === 'cash' ? '현금, 예금' : '기타'; grp[g] = (grp[g] || 0) + a.val; });
    return { title: '현재 자산', concl: M.assetConcl || '총 시가 ' + ek(tot.v) + ', 담보대출 및 임대보증금 ' + ek(tot.loan + tot.dep) + ' → ' + M.giver + ' 순자산 ' + N('02 증여자 순자산', KP.net, { kpi: 3 }),
      blocks: [stack100(K, CW, Object.keys(grp).sort(function (p, q) { return grp[q] - grp[p]; }).map(function (g) { return { l: g, v: grp[g] }; }), '총 시가 ' + ek(tot.v)), table(K, CW, { head: ['재산', '구분', '명의(지분)', '취득일', '취득가액', '시가', '공시가격', '대출, 보증금'], rows: arows, sum: { 0: 1 }, fs: 12, cols: [{ f: 2.3 }, { f: 1.1, al: 'left' }, { f: 2.5, al: 'left' }, { f: 1.0, al: 'right' }, { f: 1.1, al: 'right' }, { f: 1.1, al: 'right', b: true }, { f: 1.1, al: 'right' }, { f: 1.2, al: 'right' }] })]
        .concat(A.some(function (a) { return a.est || a.conv; }) ? [note(K, CW, [].concat(A.filter(function (a) { return a.est; }).length ? ['시가 추정(감정 전) = ' + A.filter(function (a) { return a.est; }).map(function (a) { return a.name; }).join(', ')] : []).concat(A.filter(function (a) { return a.conv && a.ap != null; }).length ? ['취득가액 환산 = ' + A.filter(function (a) { return a.conv && a.ap != null; }).map(function (a) { return a.name; }).join(', ')] : []))] : []) }; }
  /* 부동산 취득 탭(전략 2번째 · 부동산 취득 명의 비교) 그림형 PDF(2026-12-25 요청 「신규취득은 그 탭에가서 출력하는걸로 하고 … 가족구조도 재산 떼서 취득탭이랑 붙이면」)
     M.reb = 그 탭 엔진(REB.calc) 값을 화면이 옮겨 담은 것 · 여기서 새 계산 없음 · 가족·재산 쪽 = famPage·assetPage 그대로 */
  function rebChapters(K, M) {
    var R = M.reb, C = [], q = function (l, v, hi, s) { return [l, v, !!hi, s || '']; };
    var rows0 = R.rows, best0 = rows0.filter(function (x) { return x.best; })[0] || rows0[0], base0 = rows0.filter(function (x) { return x.base; })[0];
    M.famTitle = '가족 구성'; M.famLeg = [[RDC.ink, '피상속인(매입 자금)']]; M.famConcl = '피상속인 본인, 자녀 ' + R.kidN + '명' + (R.sp ? ', 배우자' : '') + (R.corpL.length ? ' / 비교 법인 = ' + R.corpL.join(', ') : '');
    M.assetConcl = '매입 예정 건물 ' + ek(R.price) + ', 다른 상속재산 ' + ek(R.estate) + (R.spOwn > 0.5 ? ', 배우자 재산 ' + ek(R.spOwn) : '') + ' / 명의 ' + R.buyL.length + '가지 × 처분 방법 비교';
    R.concl = '1순위 = ' + best0.label + ', ' + R.N + '년 후 가족 순재산 ' + ek(best0.fam) + (base0 && !best0.base ? ' / 미취득 대비 ' + ekd(best0.d) : '');
    var p1 = famPage(K, M); p1.kf = [q('가족', M.people.filter(function (p) { return !p.corp; }).length + '명'), q('자녀', R.kidN + '명')].concat(R.corpN ? [q('비교 법인', R.corpN + '개', 1)] : []);
    var p2 = assetPage(K, M, M.kpi); p2.kf = [q('매입가', ek(R.price), 1), q('다른 상속재산', ek(R.estate)), q('보유 기간', R.N + '년')];
    C.push({ no: '01', title: '현황', pages: [p1, p2] });
    var rows = R.rows, best = rows.filter(function (x) { return x.best; })[0] || rows[0], base = rows.filter(function (x) { return x.base; })[0];
    var srt = rows.slice().sort(function (a, b) { return b.fam - a.fam; }), mx = 0; srt.forEach(function (x) { mx = Math.max(mx, x.fam); });
    var bl = barsS(K, CW, { rows: srt.map(function (x, i) { return { label: x.label, a: { v: x.fam, t: ek(x.fam) }, sum: ek(x.fam), best: !!x.best, c: x.best ? RDC.gold : x.base ? RDC.bar2 : RDC.ink }; }), seg: [R.N + '년 후 가족 순재산'], lw: 3.3 });
    var tb = table(K, CW, { head: ['취득 주체, 처분 방법', R.N + '년 후 가족 순재산', '세액 합계', '총상속세', '미취득 대비'], rows: srt.map(function (x) { return [{ t: x.label + (x.best ? '(1순위)' : ''), b: !!x.best }, N('취득 가족 손 ' + x.label, x.fam), ek(x.tax), ek(x.inh), x.base ? '기준' : ekd(x.d)]; }), fs: 12, py: 0.04, red: (function () { var o = {}; srt.forEach(function (x, i) { if (x.best) o[i] = 1; }); return o; })(), cols: [{ f: 3.0 }, { f: 1.4, al: 'right', b: true }, { f: 1.2, al: 'right' }, { f: 1.2, al: 'right' }, { f: 1.3, al: 'right' }] });
    var pA2 = { title: '취득 주체별 가족 순재산, 세액 합계', concl: R.concl, blocks: [tb] }; pA2.kf = [q('1순위 가족 순재산', ek(best.fam), 1, best.label), q('1순위 세액 합계', ek(best.tax)), q('1순위 총상속세', ek(best.inh))];
    var pA = { title: '취득 주체별 ' + R.N + '년 후 가족 순재산 순위', concl: R.concl, blocks: [bl, kvT(K, CW, [['가족 순재산', '상속' + (R.sp ? '(배우자 2차 상속 포함)' : '') + ' 후 가족 귀속 재산(다른 상속재산 포함)'], ['세액 합계', R.N + '년 보유 기간 납부세액 + 총상속세'], ['미취득', '매입 자금 현금 보유 후 상속']])] };
    pA.kf = [q('1순위 가족 순재산', ek(best.fam), 1, best.label)].concat(base && !best.base ? [q('미취득 대비', ekd(best.d), 0, base.label + ' 대비')] : []).concat([q('1순위 세액 합계', ek(best.tax))]);
    var trow = R.taxRows, pB = { title: '취득 주체별 세목 비교', concl: '세액 합계 = 취득세 + 보유세 + 소득세, 법인세 + 증여세 + 처분 시 세액 + 총상속세 / 1순위 ' + best.label + ' ' + ek(best.tax),
      blocks: [table(K, CW, { head: ['취득 주체, 처분 방법', '취득세', '보유세', '소득세, 법인세', '증여세', '처분 시', '총상속세', '합계'], rows: trow.map(function (x) { return [{ t: x.label, b: !!x.best }, ek(x.acq), ek(x.hold), ek(x.inc), ek(x.gift), ek(x.exit), ek(x.inh), { t: ek(x.tot), b: true }]; }), fs: 12, py: 0.035, cols: [{ f: 2.35 }].concat([0.95, 0.95, 1.5, 0.95, 0.95, 1.05, 1.1].map(function (v) { return { f: v, al: 'right' }; })) }), note(K, CW, ['세액 합계 = ' + R.N + '년 보유 기간 납부세액 + 총상속세(다른 재산 합산 상속), 처분 시 = 양도소득세, 법인 청산 배당소득세'])] };
    pB.kf = [q('매입가', ek(R.price)), q('보유', R.N + '년'), q('1순위 세금 합계', ek(best.tax), 1)];
    C.push({ no: '02', title: '신규 취득 비교', pages: [pA, pA2, pB] });
    /* 03 가정 및 유의사항 : 그 탭 「계산 밖, 가정」「기본값으로 둔 것」 글 그대로 · 쪽 높이에 맞춰 나눔 */
    var L = R.asm.slice(), pg = [], w0 = CW, kvOf = function (s) { var t = noLaw(rp(s)).replace(/^[•·\-\s]+/, ''), m = /^(.{2,16}?)\s*(?: : | = |: )\s*(.+)$/.exec(t); return m ? [m[1], m[2]] : ['가정', t]; }, mk = function (Ls, i) { return { title: '가정 및 유의사항' + (i ? '(' + (i + 1) + ')' : ''), concl: i ? '앞 쪽에 이어서' : '아래 가정 기준 참고값 / 실제 신고 전 세무 검토 필요', blocks: [kvT(K, w0, Ls.map(kvOf))] }; };   /* 2026-12-25 요청 「가정및유의사항 … 표로 간략하게」 */
    var top0 = bodyTop(concl(K, '아래 가정으로 계산한 참고값 / 실제 신고 전 세무 검토 필요')), avail = BOT - top0 - 0.15, cur = [], h = 0;
    L.forEach(function (s) { var hh = K.wrap(kvOf(s)[1], 12, false, w0 * 6.3 / 8 - 0.12).length * 12 * 1.2 / 72 + 0.12; if (cur.length && h + hh > avail) { pg.push(cur); cur = []; h = 0; } cur.push(s); h += hh; }); if (cur.length) pg.push(cur);
    C.push({ no: '03', title: '가정 및 유의사항', pages: pg.map(function (Ls, i) { var p = mk(Ls, i); p.kf = [q('보유 기간', R.N + '년'), q('시세 상승', '연 ' + R.gM + '%'), q('가정 줄', R.asm.length + '개')]; return p; }) });
    return { chapters: C };
  }
  /* 글 목록 칸(가정 쪽) : 점 + 12pt 줄바꿈 */
  function listB(K, w, lines) { var W2 = w - 0.34, LL = lines.map(function (s) { return K.wrap(rp(s), 12, false, W2); }), lh = 12 * 1.3 / 72, h = LL.reduce(function (a, l) { return a + l.length * lh + 0.05; }, 0) + 0.16;
    return { h: h, draw: function (x, y) { K.rect(x, y, w, h, RDC.panel); K.rect(x, y, 0.05, h, RDC.mid); var yy = y + 0.08; LL.forEach(function (l) { K.t('•', x + 0.14, yy, 12, true, RDC.sub); K.tl(l, x + 0.28, yy, 12, false, RDC.body, 'left', lh); yy += l.length * lh + 0.05; }); } }; }
  function chapters(K, M) {
    var C = [], P = M.plan, gy = M.gy, KP = M.kpi, inhN = M.inh.at.filter(function (a) { return a.n === gy; })[0] || M.inh.at[1];
    var R = P ? ranked(P) : [], best = P ? bestW(P) : null, keep = P ? P.ways.filter(function (w) { return w.base; })[0] : null, AR = P ? acqRank(P) : [];
    var saveTxt = function () { return ek(KP.sv); };
    /* 켠 전략만(2026-12-23 아빠 「두개 다누르면 둘다 켜지고 하나만 누르면 하나만」) : 상속세 절감 끄면 03 상속세·04 이전 플랜·06 실행 일정 빼고, 신규 취득 끄면 05 빼고 → 장 번호·목차·핵심 요약 따라 바뀜 · 숫자는 화면 값 그대로 */
    var ST = M.strat || { inh: true, nb: true }, SI = ST.inh !== false, SN = ST.nb !== false && !!M.nb;
    /* 01 핵심 요약 */
    var sumConcl = !SI ? '' : '현재 상속세 ' + N('01 현재 상속세', KP.t0, { kpi: 0 }) + ' → ' + gy + '년 후 ' + N('01 ' + gy + '년 후 상속세', KP.t1, { kpi: 1 }) + (best && !best.base ? ' / 최소 세부담 = ' + best.name + ', 세부담 ' + ek(-best.diff) + ' 감소' : '');
    var NBX = false, NB = M.nb,   /* 2026-12-25 요청 「신규취득은 그 탭에가서 출력」 — 예시(상가 20억) 지어 넣기 없앰 · 넣은 값이 없으면 05장 없음 */ NBok = NB ? NB.ways.filter(function (w) { return !w.na; }) : [], NBb = NBok.length ? NBok.slice().sort(function (a, b) { return a.total - b.total; })[0] : null, NB0 = NBok.filter(function (w) { return w.base; })[0] || NBok[0];
    /* 01 = 번호 순서 목록만(2026-12-20 아빠 「위 네모 상자 3개 없앰 → 1번부터 번호 순서 목록」 · 기준표 S2) */
    var ex = [
      { name: '현황', tx: ['순자산 ' + ek(KP.net) + '(재산 ' + ek(KP.est) + ', 채무 ' + ek(KP.debt) + ')', '연간 세액 ' + ek(KP.taxes) + ', 연간 순저축 ' + saveTxt()] },
      { name: '상속세', tx: ['현재 ' + ek(KP.t0) + ' → ' + M.inh.at.map(function (a) { return a.n + '년 후 ' + ek(a.tax); }).join(', '), '가정 : 시가 연 ' + Math.round(M.gr * 1000) / 10 + '% 상승, 순저축 연 ' + ek(KP.sv) + ' 누적'] },
      { name: '이전 플랜 비교', tx: P ? (best.base ? ['현행 유지 유리, 이전 시 세부담 증가'] : [best.name + ' 세액 합계 ' + ek(best.total) + ', 현상유지 ' + ek(P.b0) + ' 대비 ' + ek(-best.diff) + ' 감소'].concat(best.split ? ['자금출처 부족 → 상속개시 전 ' + best.split.n + '회 이전 반영(일시 이전 가정 ' + ek(best.once) + ')'] : P.fund && P.fund.rows.length > 1 ? ['자금출처 부족 → ' + P.fund.rows.filter(function (r) { return r.f > 0; }).length + '회 분할 이전'] : [])) : [M.planWhy] },
      { name: '신규 취득 비교', tx: NBb ? [(NBX ? '신규 취득 재산 미입력 → 예시(가정) : ' : '') + NB.name + ' ' + ek(NB.val) + ' 매입 ' + NBok.length + '개 방법 비교 → ' + (NBb.base ? NB0.lab + ' 최소' : NBb.lab + ' 최소, ' + NB0.lab + ' 대비 ' + ek(-NBb.diff) + ' 감소')] : [M.nbWhy || '신규 취득 재산 미입력'] },
      { name: '실행 일정', tx: ['첫 이전일 ' + dt2(M.d0) + ', 상속개시 가정 ' + dt2(inhDay(M, gy))] }];
    ex = ex.filter(function (e) { return (SI || !/^(상속세|이전 플랜 비교|실행 일정)$/.test(e.name)) && (SN || e.name !== '신규 취득 비교'); });
    if (!SI) sumConcl = '순자산 ' + N('01 순자산', KP.net, { kpi: 3 }) + (NBb ? ' / ' + (NBX ? '예시 : ' : '') + (NBb.base ? NB0.lab + ' 최소 세부담' : NBb.lab + ' 최소 세부담, ' + NB0.lab + ' 대비 ' + ek(-NBb.diff) + ' 감소') : '');
    C.push({ no: '01', title: '핵심 요약', pages: [{ title: '핵심 요약', concl: sumConcl, blocks: [exChap(K, CW, ex, H2ON ? BOT - bodyTop(concl(K, sumConcl)) : BOT - TOP - 0.46 - 0.18)] }] });

    /* 02 현황 */
    var pg2 = [], recv = M.people.filter(function (p) { return p.recv != null; });
    pg2.push(famPage(K, M)); pg2.push(assetPage(K, M, KP));   /* 2026-12-25 가족·재산 쪽 = famPage·assetPage(부동산 취득 탭 PDF 와 같은 코드) */
    var recv = M.people.filter(function (p) { return p.recv != null; }), A = M.assets, tot = { v: 0, pub: 0, loan: 0, dep: 0 }; A.forEach(function (a) { tot.v += a.val; tot.pub += a.pub || 0; tot.loan += a.loan; tot.dep += a.dep; });
    var pt = { net: 0, prop: 0, jbs: 0, inc: 0, it: 0, hi: 0, af: 0 }; M.ppl.forEach(function (p) { pt.net += p.net; pt.prop += p.prop; pt.jbs += p.jbs; pt.inc += p.inc || 0; pt.it += p.it; pt.hi += p.hi || 0; pt.af += p.after || 0; });
    var prow = [[{ t: '합계', b: true }, ek(pt.net), ek(pt.prop), ek(pt.jbs), ek(pt.inc), ek(pt.it), ek(pt.hi), ek(pt.af)]].concat(M.ppl.map(function (p) { return [p.n + (p.giver ? '(증여자)' : ''), ek(p.net), ek(p.prop), ek(p.jbs), p.inc ? ek(p.inc) : '—', p.it ? ek(p.it) : '—', p.hi == null ? '—' : ek(p.hi), p.after == null ? '—' : ek(p.after)]; }));
    pg2.push({ title: '사람별 소득 및 세액, 연간 자금 흐름', concl: M.giver + ' 세후 소득 ' + ek(KP.after) + ' − 생활비 ' + ek(KP.spend) + ' = 연간 순저축 ' + N('02 연간 순저축', KP.sv) + ' → ' + gy + '년 누적 ' + ek(KP.sv * gy) + ' 상속재산 가산',
      /* 2026-12-20 아빠 : 「(임대 포함)」 다음 줄, 연 소득 열 굵기·색 통일, 아래 계산 상자(결론 줄과 겹침) 뺌 · 산식은 설명 한 줄 */
      blocks: [table(K, CW, { head: ['사람', '순자산', '재산세 등', '종부세 등', '연 소득\n(임대 포함)', '종합소득세', '건강보험료', '세후 소득'], rows: prow, sum: { 0: 1 }, fs: 12, cols: [{ f: 1.5 }].concat([1, 2, 3, 4, 5, 6, 7].map(function () { return { f: 1.2, al: 'right', b: true }; })) }),
        ].concat(M.fsrc && M.fsrc.length && !M.easy ? [] : [note(K, CW, ['세후 소득 = 연 소득 − 종합소득세 − 보유세 − 건강보험료 − 대출이자, 생활비, 지출 = ' + tx(M.spendTxt) + (M.spendEst ? '(가정)' : '')])])
        /* 받는 사람 자금출처(2026-12-22 홍님) : 증여세·취득세 납부 재원 = 현재 자금출처 + 매년 추가 · 설명 두 줄은 한 상자로(쪽 넘침 막기) */
        .concat(M.fsrc && M.fsrc.length && M.easy ? [note(K, CW, ['자금출처 = 수증자 공통 적용(' + M.fsrc.map(function (f) { return f.n; }).join(', ') + ') : 보유 ' + ek(M.fsrc[0].now) + ', 연 축적 ' + ek(M.fsrc[0].yr) + '(수증 부동산 임대소득 50% 포함) · 증여세, 취득세 납부 재원'])] : [])
        .concat(M.fsrc && M.fsrc.length && !M.easy ? [table(K, CW, { head: ['수증자', '수증 비율', '보유 자금출처', '연 축적 자금출처'], rows: M.fsrc.map(function (f) { return [{ t: f.n, b: true }, pc1(f.s), N('02 자금출처 ' + f.n + ' 현재', f.now), N('02 자금출처 ' + f.n + ' 매년', f.yr) + (f.est ? '(추정)' : '')]; }), fs: 12, cols: [{ f: 1.5 }, { f: 1, al: 'right' }, { f: 1.4, al: 'right', b: true }, { f: 1.6, al: 'right', b: true }] }),
          note(K, CW, ['세후 소득 = 연 소득 − 종합소득세 − 보유세 − 건강보험료 − 대출이자, 생활비, 지출 = ' + tx(M.spendTxt) + (M.spendEst ? '(가정)' : ''), '자금출처 = 수증자의 증여세·취득세 납부재원(증여자 대납 = 추가 증여) · 연 축적 = 입력값' + (M.fsrc.some(function (f) { return f.est; }) ? ', 입력 없으면 세후 소득의 50%(추정)' : '') + ' · 받은 부동산 임대료 절반 포함'])] : []) });
    C.push({ no: '02', title: '현황', pages: pg2 });

    if (SI) { /* 03 상속세 */
    var at = [Object.assign({ lab: '현재(즉시 상속개시)' }, M.inh.now)].concat(M.inh.at.map(function (a) { return Object.assign({ lab: a.n + '년 후' }, a); }));
    var ir = at.map(function (a, i) { return [a.lab, a.n ? dt2(inhDay(M, a.n)) : '—', N('03 상속재산 ' + a.lab, a.gross), ek(a.debts), ek(a.ded), ek(a.base), N('03 상속세 ' + a.lab, a.tax, i === 0 ? { kpi: 0 } : a.n === gy ? { kpi: 1 } : null)]; });
    var lines = (inhN.lines || []).filter(function (l) { return l.k && !/^\s*⚠/.test(l.k); }).map(function (l) { var k = tx(l.k).replace(/^[=+−\-×]\s*/, function (m) { return m; }); return [k, l.rate ? pc(l.v) : N('03 계산 과정 ' + k, l.v), '', /납부할 세액/.test(l.k) ? 'em' : /산출세액|과세표준/.test(l.k) ? 'sum' : '']; });
    C.push({ no: '03', title: '상속세', pages: [
      { title: '상속개시 시점별 예상 상속세', concl: '현재 상속개시 시 ' + ek(KP.t0) + ' → ' + gy + '년 후 ' + ek(KP.t1) + ' / 시가 상승, 순저축 누적 → 상속세 증가', blocks: [barsS(K, CW, { rows: (function () { var tc = tones(at.length); return at.map(function (a, i) { return { label: a.lab, a: { v: a.tax, t: ek(a.tax) }, sum: ek(a.tax), c: tc[i] }; }); })(), seg: ['상속세'] }), table(K, CW, { head: ['상속개시', '가정일', '상속재산가액', '채무', '상속공제', '과세표준', '납부세액'], rows: ir, fs: 12, py: 0.045 }),   /* 2026-12-20 아빠 「시점이 갈수록 진하게, 10년 후 강조 없앰」(기준표 E5, E9) */ note(K, CW, ['가정 : 상속개시일 = 첫 이전일 ' + dt2(M.d0) + ' + N년 + 1일, 부동산, 주식 시가 연 ' + Math.round(M.gr * 1000) / 10 + '% 상승, 연간 순저축 ' + ek(KP.sv) + ' 누적, 배우자 법정상속분 상속'])] },
      { title: gy + '년 후 상속세 산출 구조', concl: '상속재산 ' + ek(inhN.gross) + ' → 과세표준 ' + ek(inhN.base) + ' → 납부세액 ' + ek(inhN.tax), blocks: [(function () {
        var tw = H2ON ? 3.75 : 4.55, sum = {}, red = {}; lines.forEach(function (r, i) { if (r[3] === 'em') red[i] = 1; if (r[3] === 'sum' || r[3] === 'em') sum[i] = 1; });
        var tb = table(K, tw, { head: ['단계', '금액'], rows: lines.map(function (r) { return [r[0], r[3] === 'em' ? { t: r[1], col: RDC.hot } : r[1]]; }), fs: 12, py: 0.035, red: red,   /* 「= 납부할 세액」 금액 = 붉은색(최종 세액 · 2026-12-21 4차) */ sum: sum, cols: [{ f: 2.9 }, { f: 1.5, al: 'right', b: true }] });
        var it = [], past = false; (inhN.lines || []).filter(function (l) { return l.k && !/^\s*⚠/.test(l.k) && !l.rate; }).forEach(function (l, i) { var k = tx(l.k), op = k.charAt(0), nm = k.replace(/^[=+−\-×]\s*/, '').replace(/\(.*\)$/, '').trim();
          if (past && !/산출세액|납부할 세액/.test(k)) return;
          if (i === 0 && !/^[=+−\-×]/.test(k)) it.push({ l: nm, v: l.v, kind: 'start' });
          else if (op === '−' || op === '-') { if (!/과세표준/.test(k) && !past) it.push({ l: nm, v: -Math.abs(l.v), kind: 'd' }); }
          else if (op === '+') it.push({ l: nm, v: Math.abs(l.v), kind: 'd' });
          else if (op === '=') { if (/납부할 세액/.test(k)) it.push({ l: nm, v: l.v, kind: 'end' }); else it.push({ l: nm, v: l.v, kind: 'sub' }); if (/과세표준/.test(k)) past = true; } });
        return row2([{ c: tb, w: tw }, { c: wf2(K, CW - tw - 0.3, it), w: CW - tw - 0.3 }], 0.3); })()] }] });

    }
    if (SI) { /* 04 이전 플랜 비교 */
    var pg4 = [], RSK = null, RSKf = null;
    if (!P) pg4.push({ title: '이전 플랜 비교', concl: '이전 플랜 미산출 — ' + M.planWhy, blocks: [note(K, CW, ['현재 자산에서 이전 대상 재산 선택, 수증자 지정 후 재출력'])] });
    else {
      var allW = P.ways, cols = wayCols(M, allW);
      if (P.mode === 'many') pg4.push({ title: '재산별 이전 방법(묶음 플랜)', concl: '체크 재산 ' + P.rows.length + '건 일괄 이전 시 세액 합계 최소 조합 = 추천', blocks: [table(K, CW, { head: ['재산', M.giver + ' 지분 시가', '이전 방법', '단독 이전 시 현상유지 대비'], rows: P.rows.map(function (r) { return [r.name, ek(r.val), r.way + (r.rec ? '(추천)' : ''), r.key === 'keep' ? '—' : Nd('04 단독 ' + r.name, r.solo)]; }), cols: [{ f: 2.6 }, { f: 1.4, al: 'right' }, { f: 3.4, al: 'left' }, { f: 1.8, al: 'right' }] }), note(K, CW, ['단독 이전 시 = 해당 재산만 이전한 가액(참고), 증여세와 상속세 누진세율로 단순 합계와 일괄 이전 결과 상이'])] });
      var rk = P.mode === 'one' ? [keep].concat(R) : allW;
      pg4.push({ title: '방법별 세액 합계 순위', concl: best.base ? '모든 이전 방법 현상유지 대비 세부담 증가 → 현행 유지' : '1순위 ' + best.name + ', 세액 합계 ' + ek(best.total) + ' / 현상유지 대비 ' + ek(-best.diff) + ' 감소',
        blocks: [barsS(K, CW, { gap: 0.06, lw: 3.0, rows: rk.slice(0, 10).concat(allW.filter(function (w) { return w.ref; }).slice(0, 2)).map(function (w) { return { label: (w.ref && !/참고/.test(w.name) ? '(참고) ' : '') + w.name, a: { v: w.now, t: ek(w.now) }, b: { v: w.total - w.now, t: ek(w.total - w.now) }, sum: N('04 세액 합계(그래프) ' + w.name, w.total, { way: w.name, col: 'tt' }) + (w.base ? '(기준)' : '(' + Nd('04 현상유지 대비 ' + w.name, w.diff, { way: w.name, col: 'df' }) + (w.kt > 0.5 ? ', 자녀 ' + ek(w.kt) : '') + ')'), best: w.key === best.key && !w.base }; }), seg: ['이전 시 세액', gy + '년 후 상속세 및 보유 세액'], note: rk.length > 10 ? '상위 10개, 전체 = 세목 비교 표' : '' }),
          note(K, CW, ['괄호 = 현상유지 대비 증감(△ = 감소), 자녀 = 자녀 부담 세액(자녀 직접 = 증여세 + 취득세 + 연부연납 가산금, 자녀법인 = 특정법인 증여의제 증여세 + 연부연납 가산금), 세목별 금액 = 다음 쪽'].concat((P.na || []).slice(0, 2).map(function (x) { return x[0] + ' = 적용 불가(' + x[1] + ')'; })))] });
      var ordW = rk.concat(allW.filter(function (w) { return rk.indexOf(w) < 0; }));
      var trows = ordW.map(function (w) { var i = R.indexOf(w); return [(w.base ? '' : w.ref ? '(참고) ' : (i + 1) + '. ') + w.name].concat(cols.map(function (c) { return N('04 세목 ' + w.name + ' ' + c[0], w[c[1]] || 0, { way: w.name, col: c[0] }); })).concat([N('04 세액 합계 ' + w.name, w.total, { way: w.name, col: 'tt' })]); });
      var naR = (P.na || []).map(function (x) { return x[0] + ' = 적용 불가(' + x[1] + ')'; });
      pg4.push({ title: '방법별 세목 비교', concl: '세목별 세액 = 이전 시 세액 + ' + gy + '년 후 상속세 + ' + gy + '년 보유 및 소득 세액 합계 · 증여세 = 수증자 증여세·특정법인 증여의제 증여세 + 연부연납 가산금', blocks: [table(K, CW, { head: ['방법(순위)'].concat(cols.map(function (c) { return c[0]; })).concat(['세액 합계']), rows: trows, hi: (function () { var o = {}; ordW.forEach(function (w, i) { if (w.key === best.key && !w.base) o[i] = 1; }); return o; })(), fs: 12, py: 0.04, px: 0.05, cols: [{ f: 2.4, al: 'left' }].concat(cols.map(function () { return { f: 1.1, al: 'right' }; })).concat([{ f: 1.2, al: 'right', b: true }]) })]
        .concat(!best.base ? [RSK = (RSKf = function (w) { return note(K, w, (function () { var rs = P.mode === 'one' ? riskOf(String(best.key).split('|')[0].replace(/^mix@\d+/, 'mix'), best.side, best) : [].concat.apply([], (P.items || []).map(function (it) { return riskOf(String(it.k).replace(/^mix@?\d*/, 'mix'), it.side); })).filter(function (x, i, a) { return a.indexOf(x) === i; }); return ['1순위 ' + best.name + ' 실행 리스크'].concat(rs.concat((best.chk || []).map(tx)).slice(0, 3)); })(), { red: 1 }); })(CW)] : []) });
      /* (옛 「추천 방법 세목별 증감」 폭포 쪽 = 2026-12-20 아빠 「15쪽 빼기」 · 세목 비교 표와 겹침 · 실행 리스크 글은 세목 비교 쪽 아래로) */
      if (P.per) { var pk = P.per.filter(function (r) { return !r.base; }), kb = P.per.filter(function (r) { return r.base; })[0];
        /* 시점(열)마다 세액 가장 적은 방법 = 진한 붉은 바탕 + 흰 굵은 글(2026-12-21 아빠 「상속개시시점별 가장 유리한 전략을 강조해서 … 색칠」 · 기준표 E5 「열마다 최선 칸」 = 특정 시점 하나만 강조와 다름) · 현상유지보다 나은 방법이 없는 열 = 현상유지 칸 */
        var PN = [5, 10, 20, 30], bI = PN.map(function (n) { var mn = 0, b = -1; pk.forEach(function (r, i) { if (!r.ref && r.d[n] != null && r.d[n] < mn - 0.5) { mn = r.d[n]; b = i; } }); return b; });
        var bL = bI.map(function (i) { return i < 0 ? '현행 유지' : tx(pk[i].lab); }), grp = []; bL.forEach(function (l, i) { var g = grp[grp.length - 1]; if (g && g.l === l) g.b = PN[i]; else grp.push({ l: l, a: PN[i], b: PN[i] }); });
        var EMC = function (t) { return { t: t, b: true, fill: RDC.hot, col: RDC.w }; };
        pg4.push({ title: '상속개시 시점별 현상유지 대비 세액', concl: grp.length === 1 ? '상속개시 시점 무관 최소 세부담 / ' + grp[0].l : '시점별 최소 세부담 / ' + grp.map(function (g) { return (g.a === g.b ? g.a + '년' : g.b === 30 ? g.a + '년 이후' : g.a + '~' + g.b + '년') + ' = ' + g.l; }).join(', '),   /* 「 / 」 뒤 = 결론 핵심(붉은 글자 · 2026-12-21 4차) — 시점 묶음 사이는 쉼표 */
          blocks: [table(K, CW, { head: ['방법(현상유지 대비)', '5년 후', '10년 후', '20년 후', '30년 후'], rows: [[{ t: '현상유지 세액 합계', b: true }].concat(PN.map(function (n, c) { var t = N('04 시점 현상유지 ' + n, kb.t[n]); return bI[c] < 0 ? EMC(t) : { t: t, b: true }; }))].concat(pk.map(function (r, ri) { return [tx(r.lab) + (r.ref && !/참고/.test(r.lab) ? '(참고)' : '')].concat(PN.map(function (n, c) { var t = r.d[n] == null ? '—' : Nd('04 시점 ' + r.lab + ' ' + n, r.d[n]); return bI[c] === ri ? EMC(t) : t; })); })), sum: { 0: 1 }, fs: 12, py: 0.04 }),
            legend(K, CW, [[RDC.hot, hotW() + ' = 그 상속개시 시점에 세액 가장 적은 방법']])] }); }
      if (P.fund) { var F = P.fund;
        if (!F.corp) pg4.push({ title: '자금출처 검토 및 분할 이전 계획 — ' + tx(F.lab), concl: fundConcl(F), wide: H2ON ? 1 : 0,   /* H2 = 회차 축 그림이라 전체 폭 */
          blocks: [fundFig(K, H2ON ? HW : CW, F, F.rows.map(function (r) { return N('04 자금출처 ' + (r.t + 1) + '차 세액', r.tax); })), legend(K, CW, [[RDC.ink, '납부 소요액'], [RDC.mid, '보유자금 초과분'], [RDC.bar2, '보유자금']])] });
        /* 받는 사람별 연도별 납부 일정(2026-12-22 홍님 「각 수증자마다 개별로 언제 어떻게 납부할껀지가 매년 보이는게」) · 앞 쪽 그림 아래 글(잘리던 2/2 쪽)도 여기로 */
        var F0 = F; F = F0.corp ? dlShiftC(F0, M) : dlShift(F0);
        var SY = {}; F.people.forEach(function (p) { (p.sch || []).forEach(function (r) { if (r.up > 0.5 || r.ins > 0.5) SY[r.y] = 1; }); }); var SYL = Object.keys(SY).map(Number).sort(function (a, b) { return a - b; });
        var sCell = function (p, y) { var r = (p.sch || []).filter(function (x) { return x.y === y; })[0]; if (!r || (r.up < 0.5 && r.ins < 0.5)) return { t: '—', col: RDC.sub }; var k = []; if (r.up > 0.5) k.push((r.rnd ? r.rnd + '차 ' : '') + '신고납부 ' + ek(r.up)); var r1 = F.rows.filter(function (z) { return z.f > 0; }).length <= 1; (r.il || []).forEach(function (z) { k.push((r1 ? '' : z.r + '차분 ') + '연부연납 ' + z.k + '/' + z.of + '회 ' + ek(z.v)); }); k.push('잔여 자금 ' + ek(r.bal)); return { t: k.join('\n'), col: r.bal < -0.5 ? RDC.hot : null }; };
        var SCC = (function () { var ih = F.inh, yI = ih ? dlOf(ih.date, 6) : null, G = [];   /* 2026-12-25 요청 「자녀법인 1번 납부, 합계」 말투 금지 → 납세의무자별 세액(세목) */
          payBy(F).forEach(function (q) { var g = G.filter(function (z) { return Math.abs(z.v - q.v) < 0.5 && z.t === q.t; })[0]; if (g) g.n.push(q.n); else G.push({ n: [q.n], v: q.v, t: q.t }); });
          return G.map(function (g) { return g.n.join(', ') + (g.n.length > 1 ? ' 각 ' : ' ') + ek(g.v) + (g.t ? '(' + g.t + ')' : ''); }).join(', ') + (ih ? ' / 상속세 ' + ek(ih.tax + (ih.gx || 0)) + '(' + (yI ? yI.slice(0, 4) + '년, ' : '') + (ih.heirs && ih.heirs.length ? '상속인별 안분' : '상속인 납부') + (ih.gx > 0.5 ? ', 미납 증여세 ' + ek(ih.gx) + ' 포함' : '') + ')' : ''); })(), SF = null;   /* 타임테이블 = 초보·전문가 모두(2026-12-22 홍님 「전문가도 초보처럼 간단 정리」) */   /* 타임테이블 = 초보만(전문가는 홍님이 다시 정함) */
        var SHL = F.shortL && F.shortL.length ? ' / 자금출처 부족 ' + F.shortL.join(', ') : '';   /* 2026-12-22 홍님 「자금출처 모자른 부분 표현」 · 화면 기준 단추 아래 줄과 같은 값 */
        /* 1장 맞춤(2026-12-23) : 그림 높이 = 쪽 높이 − 결론 띠 − 범례 − 설명 · 줄 높이를 거기 맞춤 */
        var SLG = legend(K, CW, [[RDC.mid, '신고납부 세액'], [RDC.ink, '연부연납 세액'], ['EDE6DA', '연한 칸 = 당해 가용 자금'], [RDC.red, '자금 부족']].concat(F.inh ? [[RDC.bar2, '상속세']] : [])), DLT = F.dl ? '증여일이 속하는 달 말일 + 3개월 → 1차 신고 ' + dt2(F.dl) + '까지' : '', FP0 = F.people.filter(function (p) { return p.now > 0.5 || p.yr > 0.5; })[0] || F.people[0] || {},
          SNT = M.easy ? kvT(K, H2ON ? HW : CW, [['신고기한', DLT], ['수증자 공통 자금출처', '보유 ' + ek(FP0.now || 0) + ', 연 축적 ' + ek(FP0.yr || 0) + (F.rent ? ' + 수증 부동산 임대 순수익 50%' : '')], ['당해 가용 자금', '보유 자금출처 + 연 축적 − 기납부세액'], ['연부연납', '증여세 2천만원 초과, 납세담보 제공, 일반 5년(과세특례 15년), 가산금 부담']].filter(function (r) { return r[1]; })) : (DLT ? note(K, H2ON ? HW : CW, ['신고기한 = ' + DLT]) : null), SCo = concl(K, SCC + SHL);
        SF = schedFig(K, H2ON ? HW : CW, F, M.easy, BOT - bodyTop(SCo) - SLG.h - 0.16 - (SNT ? SNT.h + 0.16 : 0) - 0.02);
        var FT = fundTbl(K, F, F0, M); if (FT) { pg4.push(FT); if (RSK) { pg4.forEach(function (p) { if (p.blocks.indexOf(RSK) >= 0) p.blocks = p.blocks.filter(function (b) { return b !== RSK; }); }); FT.blocks.push(RSKf(FT.wide && H2ON ? HW : CW)); } }   /* 2026-12-25 요청 「자금출처 부분 더 보완해준다더니 빼버렸네」 — 법인 길에도 */
        if (SF) pg4.push({ title: '수증자별 납부 타임테이블 — ' + tx(F.lab), concl: SCC + SHL, wide: H2ON ? 1 : 0, blocks: [SF, SLG].concat(SNT ? [SNT] : []) });
        if (SF) { var RG = readGuide(K, F, M); if (RG) pg4.push(RG); }
        if (!SF) pg4.push({ title: '수증자별 연도별 납부 일정 — ' + tx(F.lab), concl: SCC + SHL,
          blocks: (SYL.length ? [table(K, CW, { head: ['연도'].concat(F.people.map(function (p) { return p.n + '\n보유 ' + ek(p.now || 0) + ', 연 축적 ' + ek(p.yr) + (p.est ? '(추정)' : ''); })), rows: SYL.map(function (y) { return [{ t: y + '년', b: true }].concat(F.people.map(function (p) { return sCell(p, y); })); }), fs: 12, py: 0.025, cols: [{ f: 0.8 }].concat(F.people.map(function () { return { f: 2 }; })) })] : [])
            .concat([note(K, CW, ['납부 = 이전 시 신고납부(취득세 등 + 증여세 중 보유자금 한도) + 연부연납 회분(연부연납 가산금 포함) · 잔여 자금 = 보유 자금출처 + 연 축적 − 당해까지 납부액'].concat(['납부 소요액 = 증여세 + 취득세 + 저가양수 대가(인수 채무 = 현금 지출 아님, 이자 = 임대 순수익 충당, 원금 = 상속 시 상속재산 상환)', '보유자금 = 1차 현재 보유분, 2차부터 직전 이전일 + 10년 + 1일까지 축적(연 ' + F.people.map(function (p) { return p.n + ' ' + ek(p.yr) + (p.est ? ' 추정' : ''); }).join(', ') + ')'].concat(F.rows.some(function (r) { return r.per.some(function (q) { return q.f > 0 && q.yrs > 0; }); }) ? ['연부연납 = 증여세 2천만원 초과, 납세담보 제공, 일반 5년(과세특례 15년), 가산금 부담(상증법 §71)'] : []).concat([(best.split ? '세액 비교표 = 분할 이전 반영(회차별 세액 = 다음 쪽)' : '세액 비교표 = 일시 이전 기준')]).concat(F.rem > 0.0005 ? ['미이전 지분 잔존 → 연 축적액 또는 수증 지분율 조정 필요'] : [])), {})]) }); }
      var SPW = best && !best.base && best.split ? best : null;
      if (SPW) { var SD = SPW.split.det, sdt = { gift: 0, acq: 0, cgt: 0 }; SD.forEach(function (r) { sdt.gift += r.gift; sdt.acq += r.acq; sdt.cgt += r.cgt; });
        pg4.push({ title: '자금출처 분할 이전 반영 세액 — ' + SPW.name, concl: '상속개시 전 ' + SPW.split.n + '회 이전' + (SPW.split.rem > 0.0005 ? '(미이전 ' + pc1(SPW.split.rem) + ' 상속재산)' : '') + ' 반영 세액 합계 ' + N('04 분할 반영 세액 합계', SPW.total) + ' / 일시 이전 가정 ' + ek(SPW.once) + ' 대비 ' + (Math.abs(SPW.total - SPW.once) < 0.5 ? '동일' : (SPW.total > SPW.once ? '+' : '△') + ek(Math.abs(SPW.total - SPW.once))),
          blocks: [table(K, CW, { head: ['회차, 이전일', '이전 지분', '증여세', '취득세', '양도소득세', '회차 세액'], rows: [[{ t: '합계', b: true }, '', { t: ek(sdt.gift), b: true }, { t: ek(sdt.acq), b: true }, { t: ek(sdt.cgt), b: true }, { t: N('04 분할 회차 합계', sdt.gift + sdt.acq + sdt.cgt), b: true }]].concat(SD.map(function (r) { return [(r.t + 1) + '차 ' + dt2(r.date), pc1(r.f), N('04 분할 ' + (r.t + 1) + '차 증여세', r.gift), N('04 분할 ' + (r.t + 1) + '차 취득세', r.acq), r.cgt ? N('04 분할 ' + (r.t + 1) + '차 양도소득세', r.cgt) : '—', ek(r.gift + r.acq + r.cgt)]; })), sum: { 0: 1 }, fs: 12, py: 0.04 }),
            note(K, CW, ['회차별 세액 = 그 회차 이전일 시가(연 ' + Math.round(M.gr * 1000) / 10 + '% 상승) 기준', '사전증여 합산 = 상속개시일(' + dt2(SPW.split.death) + ') 전 10년(상속인 외 5년) 이내 회차만', '보유세, 소득세, 건보료 = 이전 지분 × 잔여 연수 비율(근사)'].concat(SPW.split.rem > 0.0005 ? ['상속개시 전 미이전 지분 ' + pc1(SPW.split.rem) + ' = 상속재산에 남음'] : []).concat(SPW.split.skip ? ['상속개시 뒤 회차 ' + SPW.split.skip + '회 = 이전 불가'] : []))] }); }
      /* 수증자 자금 소요(이전 플랜 받는 쪽 부담) — 05 신규 취득에서 옮김(2026-12-20 합침 · 05 = 새로 살 재산 비교) */
      /* 자녀 자금출처 순위 쪽 뺌(2026-12-22 홍님 「자금출처순위로 하지말고 총세금순위에서 괄호해서 자녀들이 내는 세금」) → 앞 순위 쪽 괄호 */
    }
    C.push({ no: '04', title: '이전 플랜 비교', pages: pg4 });
    }

    if (SN) { /* 05 신규 취득 비교 — 새로 살 재산 : 누가 어떤 돈으로 사나(화면 「신규 취득 비교」 nbWays 값 그대로 · 2026-12-20 합침) */
    var pg5 = [];
    /* 새로 살 재산 미입력 = 예시 계산(M.nbEx · 시뮬레이터 nbWays 그대로)으로 쪽 제목, 결론에 「예시 :」(2026-12-21 아빠 「19페이지는 예시로라도 뭐좀 보여줘봐」 · 기준표 E10) */
    var PN5 = [5, 10, 20, 30], EXT = NBX ? '예시 : ' : '', N5 = function (wh, v, scr) { return N(NBX ? wh.replace(/^05/, '05 예시') : wh, v, NBX ? null : scr); }, Nd5 = function (wh, v, scr) { return Nd(NBX ? wh.replace(/^05/, '05 예시') : wh, v, NBX ? null : scr); };
    if (!NBb) pg5.push({ title: '신규 취득 비교', concl: '비교 미산출 — ' + (M.nbWhy || '신규 취득 재산 미입력'), blocks: [note(K, CW, ['현재 자산 「＋ 신규 취득 재산」에 매입가 입력 후 재출력'])] });
    else {
      var nrk = NBok.slice().sort(function (a, b) { return a.total - b.total; }), NC = [['취득세', 'now'], ['증여세', 'gift'], ['보유세 ' + gy + '년', 'prop'], ['소득세, 건보료 ' + gy + '년', 'inc'], ['법인세', 'ctax'], [gy + '년 후 상속세', 'inh']];
      pg5.push({ title: EXT + '신규 취득 방법별 세액 합계 순위 — ' + NB.name, concl: EXT + (NBb.base ? NB0.lab + ' 최소 세부담, 다른 취득 방법 실익 없음' : '1순위 ' + NBb.lab + ', 세액 합계 ' + ek(NBb.total) + ' / ' + NB0.lab + ' 대비 ' + ek(-NBb.diff) + ' 감소'),
        blocks: [barsS(K, CW, { gap: 0.06, lw: 3.4, rows: nrk.map(function (w) { return { label: w.lab, a: { v: w.now + w.gift, t: ek(w.now + w.gift) }, b: { v: w.total - w.now - w.gift, t: ek(w.total - w.now - w.gift) }, sum: N5('05 세액 합계(그래프) ' + w.lab, w.total, { nb: w.lab, col: 'tt' }) + (w.base ? '(기준)' : '(' + Nd5('05 기준 대비 ' + w.lab, w.diff, { nb: w.lab, col: 'df' }) + ')'), best: w === NBb && !w.base }; }), seg: ['취득 시 세액(취득세, 증여세)', gy + '년 보유 세액 및 상속세'] }),
          note(K, CW, (NBX ? ['가정 : 신규 취득 재산 미입력 → 예시 = ' + NB.ex + ', 실제 매입 계획 입력 시 해당 값으로 재계산'] : []).concat(['매입가 ' + ek(NB.val) + '(' + NB.kind + (NB.loan + NB.dep ? ', 담보대출 및 보증금 ' + ek(NB.loan + NB.dep) : '') + (NB.rent ? ', 월세 ' + ek(NB.rent) : '') + ')', '괄호 = ' + NB0.lab + ' 대비 증감(△ = 감소), 상속개시 = 매입일 + ' + gy + '년 + 1일'].concat(NB.ways.filter(function (w) { return w.na; }).slice(0, 2).map(function (w) { return w.lab + ' = 적용 불가(' + w.na + ')'; }))))] });
      pg5.push({ title: EXT + '신규 취득 방법별 세목 비교', concl: EXT + '세액 합계 = 취득세 + 증여세 + ' + gy + '년 보유 및 소득 세액 + 법인세 + ' + gy + '년 후 상속세',
        blocks: [table(K, CW, { head: ['매입 주체, 자금 조달'].concat(NC.map(function (c) { return c[0]; })).concat(['세액 합계', NB0.lab + ' 대비']), rows: nrk.map(function (w) { return [w.lab + (w.hv ? '(중과)' : '')].concat(NC.map(function (c) { return N5('05 세목 ' + w.lab + ' ' + c[0], w[c[1]] || 0, { nb: w.lab, col: c[1] }); })).concat([N5('05 세액 합계 ' + w.lab, w.total, { nb: w.lab, col: 'total' }), w.base ? '기준' : Nd5('05 대비 ' + w.lab, w.diff)]); }), hi: (function () { var o = {}; nrk.forEach(function (w, i) { if (w === NBb && !w.base) o[i] = 1; }); return o; })(), fs: 12, py: 0.04, px: 0.05, cols: [{ f: 2.6, al: 'left' }].concat(NC.map(function () { return { f: 1.1, al: 'right' }; })).concat([{ f: 1.2, al: 'right', b: true }, { f: 1.1, al: 'right' }]) }),
          note(K, CW, ['증여세 = 수증자 증여세, 특정법인 증여의제 증여세 합계, 보유세 = 재산세, 종부세, 법인세 = 증여분 + 임대 ' + gy + '년'].concat(nrk.filter(function (w) { return w.short.length; }).map(function (w) { return w.lab + ' 자금 부족 = ' + w.short.map(function (x) { return x[0] + ' ' + ek(x[1]); }).join(', '); })).concat(nrk.some(function (w) { return w.hv; }) ? ['(중과) = 대도시 설립 5년 이내 법인 취득세 중과'] : []).slice(0, 5), {}),
          note(K, CW, nrk.slice(0, 5).map(function (w) { return w.lab + ' : ' + tx(w.fl).replace(/ · /g, ', '); }).concat(['가정 : 감가상각, 배당, 청산 세금 제외, 법인 대여 = 주주 연 무이자 이익 1억 미만 한도, 초과분 은행대출']), {})] });
      /* 상속개시 시점별(5·10·20·30년 후) 매입 방법별 세액 — 04장 「상속개시 시점별 현상유지 대비 세액」과 같은 틀 · 값 = 시뮬레이터 nbWays 를 시점마다 다시 돌린 periods() (2026-12-21 아빠 「취득 시에도 5년 10년 20년 30년 기준 줘야하는거 아니야?」 · 기준표 E5) */
      if (NB.per) { var qk = NB.per.filter(function (r) { return !r.base && PN5.some(function (n) { return r.d[n] != null; }); }), qb = NB.per.filter(function (r) { return r.base; })[0];
        if (qb && qk.length) {
          var PN5c = PN5.map(function (n) { var mn = 0, b = -1; qk.forEach(function (r, i) { if (r.d[n] != null && r.d[n] < mn - 0.5) { mn = r.d[n]; b = i; } }); return b; });
          var qL = PN5c.map(function (i) { return i < 0 ? NB0.lab : qk[i].lab; }), qg = []; qL.forEach(function (l, i) { var g = qg[qg.length - 1]; if (g && g.l === l) g.b = PN5[i]; else qg.push({ l: l, a: PN5[i], b: PN5[i] }); });
          var EM5 = function (t) { return { t: t, b: true, fill: RDC.hot, col: RDC.w }; }, qna = NB.per.filter(function (r) { return !r.base && !PN5.some(function (n) { return r.d[n] != null; }); });
          pg5.push({ title: EXT + '상속개시 시점별 ' + NB0.lab + ' 대비 세액', concl: EXT + (qg.length === 1 ? '상속개시 시점 무관 최소 세부담 / ' + qg[0].l : '시점별 최소 세부담 / ' + (function () { var yt = function (g) { return g.a === g.b ? g.a + '년' : g.b === 30 ? g.a + '년 이후' : g.a + '~' + g.b + '년'; }, ls = qg.map(function (g) { return g.l; }), rep = ls.some(function (l, i) { return ls.indexOf(l) !== i; });
              if (!rep) return qg.map(function (g) { return yt(g) + ' = ' + g.l; }).join(', ');
              return ls.filter(function (l, i) { return ls.indexOf(l) === i; }).map(function (l) { return l + '(' + qg.filter(function (g) { return g.l === l; }).map(yt).join(', ') + ')'; }).join(', '); })()),   /* 같은 방법이 떨어진 시점에 다시 나오면 방법마다 시점을 묶음(2026-12-21 5차 · 「같은 방법 반복 묶음」) */
            blocks: [table(K, CW, { head: ['매입 방법(' + NB0.lab + ' 대비)', '5년 후', '10년 후', '20년 후', '30년 후'], rows: [[{ t: NB0.lab + ' 세액 합계', b: true }].concat(PN5.map(function (n, c) { var t = N5('05 시점 기준 ' + n, qb.t[n], { nbp: 'base', n: n }); return PN5c[c] < 0 ? EM5(t) : { t: t, b: true }; }))].concat(qk.map(function (r, ri) { return [r.lab].concat(PN5.map(function (n, c) { var t = r.d[n] == null ? '—' : Nd5('05 시점 ' + r.lab + ' ' + n, r.d[n], { nbp: r.lab, n: n }); return PN5c[c] === ri ? EM5(t) : t; })); })), sum: { 0: 1 }, fs: 12, py: 0.04, cols: [{ f: 2.6, al: 'left' }, { f: 1.1, al: 'right' }, { f: 1.1, al: 'right' }, { f: 1.1, al: 'right' }, { f: 1.1, al: 'right' }] }),
              legend(K, CW, [[RDC.hot, hotW() + ' = 그 상속개시 시점에 세액 가장 적은 매입 방법']]),
              note(K, CW, (NBX ? ['가정 : 신규 취득 재산 미입력 → 예시 = ' + NB.ex] : []).concat(['칸 = ' + NB0.lab + ' 세액 합계 대비 증감(△ = 감소), 상속개시 = 매입일 + 시점 + 1일', '세액 합계 = 취득세 + 증여세 + 시점까지 보유세, 소득세, 법인세 + 그 시점 상속세', '사전증여 합산 = 상속인 10년, 손자녀, 법인 5년 이내 증여만(상증법 §13①), 법인 취득세 중과 = 매입 시 1회(지방세법 §13②)']).concat(qna.slice(0, 2).map(function (r) { var w0 = NB.ways.filter(function (w) { return w.key === r.key && w.na; })[0]; return r.lab + ' = 적용 불가' + (w0 ? '(' + tx(w0.na) + ')' : ''); })), {})] }); } }
    }
    /* (옛 05 수증자 자금 소요 장은 04 끝으로 옮김) */
    C.push({ no: '05', title: '신규 취득 비교', pages: pg5 });
    }

    /* 06 실행 일정 */
    var SC = SI ? scheduleOf(M) : []; M.sched = SC;
    if (SI) {
    var amtT = function (s, i) { return s.amt === 'up' ? '위와 합산' : s.amt == null ? (s.many ? '04장 묶음 합계' : '—') : N('06 일정 세액 ' + s.what, s.amt); };
    var sRow = function (s) { return [s.ph, s.t, s.what, s.kind || '—', amtT(s)]; }, sCols = [{ f: 1.15, al: 'left' }, { f: 1.75, al: 'left' }, { f: 4.6, al: 'left' }, { f: 1.25, al: 'left' }, { f: 1.25, al: 'right', b: true }];
    var near = function (s) { return s.ph === '실행' || s.ph === '시가 산정기간' || (s.ph === '신고, 납부기한' && s.kind !== '상속세' && s.law !== 'a20i'); };
    var S1 = SC.filter(near), S2 = SC.filter(function (s) { return !near(s); }), pg6 = [];
    var n1 = ['기한이 토요일, 일요일, 공휴일 = 다음 날, 첫 이전일 = 가정(실제 실행일로 재작성)'].concat(P && P.mode === 'one' ? ['세액 = 일시 이전 기준(04장 세목 표와 동일)' + (P.fund && P.fund.rows.length > 1 ? ', 분할 이전 시 회차별 세액 = 04장 자금출처 표' : '')] : P ? ['재산별 세액 = 누진 합산이라 04장 묶음 플랜 세목 표로 표시'] : []);
    var tcol = [{ f: 1.5, al: 'left' }, { f: 1.75, al: 'left' }, { f: 4.4, al: 'left' }, { f: 1.1, al: 'left' }, { f: 1.25, al: 'right', b: true }];
    if (S1.length) pg6.push({ title: '실행 및 신고, 납부기한', concl: '첫 이전일 ' + dt2(M.d0) + ' 기준' + (best && !best.base ? ' ' + best.name : '') + ' 실행 → 신고, 납부기한 ' + evOf(S1.filter(function (s) { return s.ph === '신고, 납부기한'; })).length + '개 일자',
      blocks: [gantt(K, CW, S1, amtT), note(K, CW, n1)] });
    pg6.push({ title: '사후관리기간 및 합산기간 경과일', concl: '합산기간 경과일, 사후관리기간 종료일, 상속개시 가정일 및 상속세 신고기한',
      blocks: [gantt(K, CW, S2.filter(function (s2) { return s2.s || /^매년/.test(s2.t); }), amtT, [M.d0, null]), note(K, CW, ['상속개시일 = 가정(첫 이전일 + ' + gy + '년 + 1일), 실제 상속개시 시 상속개시일이 속하는 달의 말일부터 6개월 이내 상속세 신고, 납부'])] });
    C.push({ no: '06', title: '실행 일정', pages: pg6 });
    }

    /* 부록(켤 때만) — 계산 가정 + 근거 법령 */
    if (M.apx) {
      var asm = [['첫 이전일, 상속개시일', dt2(M.d0) + ', 상속개시 = 첫 이전일부터 ' + gy + '년 + 1일 후'], ['사전증여 합산', '상속인 10년, 그 외(손자녀, 자녀의 배우자, 법인) 5년, 증여 당시 가액 가산, 납부 증여세 공제'], ['시가 상승률', '부동산, 주식 연 ' + Math.round(M.gr * 1000) / 10 + '%, 현금 변동 없음'], ['연간 순저축', '세후 소득 − 생활비, 지출(' + tx(M.spendTxt) + ')'], ['소득, 임대료', '현재 수준 유지, 세액 단순 합산(현재가치 할인 미적용)'], ['상속공제', '일괄공제 5억원, 배우자상속공제(법정상속분), 금융재산상속공제, 동거주택 상속공제 미반영'], ['취득세', '중과, 감면 = 기본 조건, 자녀법인 = 설립 5년 경과, 과밀억제권역 외'], ['저가양도 대가', '시가의 ' + M.low + '%'], ['세법 기준', '현행 세법(2027.7.1. 시행 개정 포함)'], ['수증자 자금출처', '보유 + 연 축적(기본값 자녀, 자녀 배우자 2억, 연 5,000만, 손자녀 1억) + 수증 부동산 임대 순수익(인수 채무 이자 차감) 50%, 수증 다음 연도부터'], ['분할 이전 회차', '1차 = 보유 자금 한도, 2차부터 직전 이전일 + 10년 + 1일(상증법 §47②), 회차 사이 자금 축적'], ['연부연납', '신고 시 보유자금 한도 납부, 잔액 연부연납(상증법 §71, 일반 증여 5년, 가업승계 증여세 과세특례 15년, 상속 10년), 연부연납 가산금 연 3.1%'], ['인수 채무', '현금 지출 아님, 이자 = 임대 순수익에서 차감, 원금 = 상속개시 시 상속재산에서 정리'], ['저가양도 판정', '양도소득 부당행위계산부인 = 시가와 대가 차이 MIN(3억, 시가 5%) 이상(소득세법 §101), 저가양수 증여 = 차이 − MIN(3억, 시가 30%)(상증법 §35①), 법인 저가매입 = 법인세법 §52, 차이 3억 이상 = 특정법인 증여의제(상증법 §45의5)'], ['여러 재산 묶음', '수증자별 증여세 합산, 재산별 단독 이전 상위 3개 방법 조합 비교, 동일 연도 양도 2건 이상 = 양도소득금액 합산(기본공제 1회)'], ['법인세', '부동산임대업 주업 소규모 법인 19%(지방소득세 포함 20.9%)'], ['간단 입력 기본값', '공시가격 = 시가 × 69%, 임대료 = 시가 × 2.5%(서울), 3%(그 외), 취득가액 = 시가 50%(10년 전 취득), 사업용자산 비율 80%, 손자녀 세대생략 할증 30%']].concat(((P && P.biz) || []).map(function (t) { return ['가업 관련', tx(t)]; }));
      var laws = [], seen = {}; (inhN.lines || []).forEach(function (l) { if (l.law && !seen[l.law] && !/⚠/.test(l.k)) { seen[l.law] = 1; laws.push([tx(l.k).replace(/^[=+−\-×]\s*/, ''), (/^§/.test(l.law) ? '상증법 ' : '') + tx(l.law)]); } });
      SC.forEach(function (s) { if (s.law && LAWN[s.law] && !seen[s.law]) { seen[s.law] = 1; laws.push([s.what.replace(/^.* : /, ''), LAWN[s.law]]); } });
      laws.push(['기한 휴일 이월', LAWN.k5 + ', ' + LAWN.k24]);
      C.push({ no: '07', title: '부록', pages: [{ title: '계산 가정', concl: '세액 = 아래 가정 기준, 가정 변경 시 재작성', blocks: [table(K, CW, { head: ['항목', '가정'], rows: asm, fs: 12, py: 0.045, cols: [{ f: 2.2 }, { f: 7.8, al: 'left' }] })] }, { title: '근거 법령', concl: '상속세 산출 단계 및 실행 일정 기한 근거 조문', blocks: [table(K, CW, { head: ['항목', '근거'], rows: laws, fs: 12, py: 0.035, cols: [{ f: 5 }, { f: 3, al: 'left' }] })] }] });
    }
    /* H2 왼쪽 핵심 숫자(쪽마다 2~3개 · 값 = 그 쪽에 이미 나온 화면 계산 값, 새 계산 없음 · NUMS 에 안 넣음) */
    var KFm = function (t0) { var t = String(t0).replace(/^예시 : /, ''), q = function (l, v, hi, s) { return [l, v, !!hi, s || '']; }, ok = function (L) { return L.filter(function (x) { return x && x[1] && x[1] !== '—'; }); };
      var PNi = function (L, n) { var i = [5, 10, 20, 30].indexOf(n); return i; };
      var perKF = function (base, list, lab0) { var o = []; [gy, 30].filter(function (n, i, a) { return [5, 10, 20, 30].indexOf(n) >= 0 && a.indexOf(n) === i; }).forEach(function (n) { var mn = 0, b = null; list.forEach(function (r) { if (!r.ref && r.d[n] != null && r.d[n] < mn - 0.5) { mn = r.d[n]; b = r; } });
        o.push(b ? q(n + '년 후 최소 세부담', ekd(b.d[n]), n === gy, tx(b.lab) + ', ' + lab0 + ' 대비') : q(n + '년 후 ' + lab0, ek(base.t[n]))); });
        o.unshift(q(gy + '년 후 ' + lab0 + ' 세액 합계', ek(base.t[gy] != null ? base.t[gy] : base.t[10]))); return o; };
      if (t === '핵심 요약') return luxKeys(M).map(function (k, i) { return q(k[0], k[1], i === 2); });
      if (t === '가족 구성 및 수증자') { var nc = M.people.filter(function (p) { return p.corp; }).length; return [q('가족', M.people.filter(function (p) { return !p.corp; }).length + '명'), q('수증자', recv.length + '명', 1)].concat(nc ? [q('자녀법인', nc + '개')] : []); }
      if (t === '현재 자산') return [q('총 시가', ek(tot.v)), q('담보대출 및 임대보증금', ek(tot.loan + tot.dep)), q(M.giver + ' 순자산', ek(KP.net), 1)];
      if (t === '사람별 소득 및 세액, 연간 자금 흐름') return [q(M.giver + ' 세후 소득', ek(KP.after)), q('생활비', ek(KP.spend)), q('연간 순저축', ek(KP.sv), 1)];
      if (t === '상속개시 시점별 예상 상속세') { var la = M.inh.at[M.inh.at.length - 1]; return [q('현재 상속개시 시', ek(KP.t0)), q(gy + '년 후', ek(KP.t1), 1)].concat(la && la.n !== gy ? [q(la.n + '년 후', ek(la.tax))] : []); }
      if (/년 후 상속세 산출 구조$/.test(t)) return [q('상속재산', ek(inhN.gross)), q('과세표준', ek(inhN.base)), q('납부세액', ek(inhN.tax), 1)];
      if (t === '재산별 이전 방법(묶음 플랜)' && P) return [q('체크 재산', P.rows.length + '건'), q('세액 합계 최소 조합', ek(best.total), 1)];
      if (t === '방법별 세액 합계 순위' && P) return best.base ? [q('현상유지 세액 합계', ek(P.b0), 1, '현행 유지')] : [q('1순위 세액 합계', ek(best.total), 0, best.name), q('현상유지 세액 합계', ek(P.b0)), q('현상유지 대비 감소', ek(-best.diff), 1)];
      if (t === '방법별 세목 비교' && P) { var ic = wayCols(M, P.ways).filter(function (c) { return c[1] === 'inh'; })[0]; return [q('1순위 세액 합계', ek(best.total), 1, best.base ? '현행 유지' : best.name), q('현상유지 세액 합계', ek(P.b0))].concat(ic && !best.base ? [q(ic[0] + '(1순위)', ek(best.inh))] : []); }
      if (t === '상속개시 시점별 현상유지 대비 세액' && P && P.per) return perKF(kb, pk, '현상유지');
      if (/^수증자별 (납부 타임테이블|연도별 납부 일정) — /.test(t) && F) return [q('수증자', F.people.length + '명')].concat(F.inh ? [q('상속세(상속인별 안분)', ek(F.inh.tax))] : []).concat([q('자금출처 부족', F.shortL && F.shortL.length ? F.shortL.length + '명' : '없음', 1)]);
      if (/^자금출처 검토 및 분할 이전 계획 — /.test(t) && F) return [q('이전 회차', F.rows.filter(function (r) { return r.f > 0; }).length + '회', 1), q('1차 세액', ek(F.rows[0].tax))].concat(F.rem > 0.0005 ? [q('미이전 지분', pc1(F.rem))] : []);
      if (/^자금출처 분할 이전 반영 세액 — /.test(t) && SPW) return [q('이전 횟수', SPW.split.n + '회'), q('증여세 합계', ek(sdt.gift)), q('취득세 합계', ek(sdt.acq))];
      if (/^신규 취득 방법별 세액 합계 순위 — /.test(t) && NBb) return [q('매입가', ek(NB.val), 0, NB.name), q('1순위 세액 합계', ek(NBb.total), 0, NBb.lab)].concat(NBb.base ? [] : [q(NB0.lab + ' 대비 감소', ek(-NBb.diff), 1)]);
      if (t === '신규 취득 방법별 세목 비교' && NBb) return [q('1순위 세액 합계', ek(NBb.total), 1, NBb.lab), q(NB0.lab + ' 세액 합계', ek(NB0.total)), q('비교 방법', nrk.length + '개')];
      if (/^상속개시 시점별 .* 대비 세액$/.test(t) && NB && NB.per && qb) return perKF(qb, qk, NB0.lab);
      if (t === '실행 및 신고, 납부기한') return [q('첫 이전일', dt2(M.d0), 1), q('신고, 납부기한', S1.filter(function (s) { return s.ph === '신고, 납부기한'; }).length + '건'), q('상속개시 가정일', dt2(inhDay(M, gy)))];
      if (t === '사후관리기간 및 합산기간 경과일') { var seen = {}, o2 = [q('상속개시 가정일', dt2(inhDay(M, gy)), 1)]; S2.forEach(function (s) { if (s.s && /^(합산기간 경과|사후관리기간)$/.test(s.ph) && !seen[s.ph] && o2.length < 3) { seen[s.ph] = 1; o2.push(q(s.ph, yy2(s.t).replace(/\(.*\)$/, ''))); } }); return o2; }
      if (t === '계산 가정') return [q('기준일', dt2(M.d0)), q('시가 상승', '연 ' + Math.round(M.gr * 1000) / 10 + '%'), q('상속개시 가정', gy + '년 후')];
      return null; };
    var KFx = function (c) { var m, o = [], re = /([가-힣A-Za-z][가-힣A-Za-z0-9 ,()]{0,18}?)\s*([△+]?\d[\d,.]*(?:억원|만원|원|%))/g, t = rp(c || ''); while ((m = re.exec(t)) && o.length < 3) o.push([m[1].replace(/^[\s,→/]+|[\s,→/]+$/g, ''), m[2], o.length === 0, '']); return o; };   /* 정해 둔 것 없는 쪽 = 결론 줄 숫자 */
    C.forEach(function (c) { c.pages.forEach(function (pg) { var k = null; try { k = KFm(pg.title); } catch (e) { k = null; } pg.kf = (k || KFx(typeof pg.concl === 'string' ? pg.concl : '')).filter(function (x) { return x && x[1] && x[1] !== '—'; }); }); });
    C.forEach(function (c, i) { c.no = (i < 9 ? '0' : '') + (i + 1); });   /* 뺀 장 뒤로 번호 당김 */
    return { chapters: C };
  }

  function pagesOf(K, M) {
    var P = M.spec, out = [{ cover: 1 }, { toc: 1 }], chs = [];
    P.chapters.forEach(function (c) { chs.push({ no: c.no, title: c.title, at: out.length }); out.push({ div: 1, no: c.no, title: c.title }); c.pages.forEach(function (p) { out = out.concat(lay(K, p.title, p.concl, p.blocks).map(function (q) { q.kf = p.wide ? null : p.kf; q.wide = p.wide; return q; })); }); });
    out.push({ close: 1 });
    var toc = chs.map(function (c) { return { no: c.no, title: c.title, page: c.at + 1 }; });
    out[1] = { title: '목차', concl: null, items: [H2ON ? { b: tocBlock(K, toc, HW), y: 1.04, x: HX } : { b: tocBlock(K, toc), y: TOP + 0.02 }], noConcl: 1 };
    M.chs = toc; return out;
  }
  /* 표지(크레탑 rdCover 골드) — 고객명, 기준일 */
  function cover(K, M) { if (THEME === 'web') return coverW(K, M);
    var F = root.__RPFOV; K.rect(0, 0, W, H, RDC.w);
    if (F) { F.FOV.pdf(K.doc, F.FOV.cover(W, H, false), K.IN); if (RP_BRAND) { try { if (typeof K.doc.fovLogo === 'function') K.doc.fovLogo(0.41, 0.79, 2.403, 0.189); else F.logo.pdf(K.doc, 0.41 * K.IN, 0.79 * K.IN, 2.403 * K.IN, 0.189 * K.IN); } catch (e) {} } }
    var ti = M.name, fs = K.fit(ti, W - 4.1, 42, true), cx = Math.max(W / 2, 3.75 + K.w(ti, fs, true) / 2);
    K.t((M.client ? M.client + ' ' : '') + '고객님을 위한', cx, 2.73, 14, false, '404040', 'center');
    K.t(ti, cx, 3.17, fs, true, '404040', 'center');
    K.t((M.csub || '기준일 ' + dot(M.d0) + ', 증여자 ' + M.giver), cx, 4.30, 14, false, '404040', 'center');
    K.t(M.today.dot + ' 작성' + (RP_BRAND ? '  |  ' + RP_FOOT + (RP_FO ? ', ' + RP_FO : '') : ''), cx, 5.24, 13, false, '404040', 'center');
    if (RP_MAIL) K.t('Email. ' + RP_MAIL, cx, 5.24 + 13 / 72 * 1.35, 13, false, '404040', 'center');
  }

  /* ── 근거 엑셀 ── */
  function makeXlsx(M) {
    var Xl = root.ExcelJS, wb = new Xl.Workbook(), FN = 'Freesentation', Cc = { ink: 'FF191F28', fd: 'FF241B14', fb: 'FF513528', fg: 'FFB09250', fc: 'FFF7F1E6', fl: 'FFD9C9A3', grey: 'FF7A848F' };
    var NF = '#,##0"원";[Red]-#,##0"원"', fill = function (c) { return { type: 'pattern', pattern: 'solid', fgColor: { argb: c } }; }, thin = { style: 'thin', color: { argb: Cc.fl } };
    var font = function (o) { var b = { name: FN, size: 12, color: { argb: Cc.ink } }; for (var k in o || {}) b[k] = o[k]; return b; };
    wb.creator = RP_BRAND || ''; wb.created = new Date();
    var sheet = function (nm) { return wb.addWorksheet(nm, { views: [{ showGridLines: false }], pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 } }); };
    var title = function (ws, t, n) { ws.mergeCells(1, 1, 1, n); var a = ws.getCell(1, 1); a.value = t; a.font = font({ size: 16, bold: true, color: { argb: Cc.fg } }); a.fill = fill(Cc.fd); a.alignment = { vertical: 'middle', indent: 1 }; ws.getRow(1).height = 30;
      ws.mergeCells(2, 1, 2, n); var b = ws.getCell(2, 1); b.value = (RP_BRAND ? RP_BRAND + '    ' : '') + '작성 ' + M.today.ymd + '    기준일 ' + M.d0 + '    ' + (M.client ? M.client + ' ' : '') + '고객님'; b.font = font({ color: { argb: Cc.fb } }); b.fill = fill(Cc.fc); };
    var head = function (ws, r, vals) { vals.forEach(function (v, i) { var c = ws.getCell(r, i + 1); c.value = v; c.font = font({ bold: true, color: { argb: Cc.fg } }); c.fill = fill(Cc.fd); c.alignment = { vertical: 'middle', horizontal: i ? 'center' : 'left', wrapText: true }; c.border = { top: thin, bottom: thin, left: thin, right: thin }; }); ws.getRow(r).height = 30; };
    var cell = function (ws, r, c, v, o) { o = o || {}; var x = ws.getCell(r, c); x.value = v; x.font = font({ bold: !!o.b, color: { argb: o.col || Cc.ink } }); x.alignment = { vertical: 'middle', horizontal: o.al || (typeof v === 'number' || (v && v.formula) ? 'right' : 'left'), wrapText: true }; if (typeof v === 'number' || (v && v.formula)) x.numFmt = o.nf || NF; x.border = { top: thin, bottom: thin, left: thin, right: thin }; if (o.fl) x.fill = fill(o.fl); if (o.note) x.note = o.note; return x; };
    var col = function (n) { var s = ''; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
    var P = M.plan, KP = M.kpi, XI = !M.strat || M.strat.inh !== false;
    /* 1 요약 */
    var ws = sheet('요약'); title(ws, (M.client ? M.client + ' ' : '') + '고객님 ' + M.name + ' — 근거 자료', 4); head(ws, 4, ['항목', '금액(원)', '보고서 표기', '비고']);
    var r = 5; [['현재 기준 예상 상속세', KP.t0, '즉시 상속개시 가정'], [M.gy + '년 후 예상 상속세', KP.t1, '시가 연 ' + Math.round(M.gr * 1000) / 10 + '% 상승, 연간 순저축 누적'], ['연간 세액(현행 유지)', KP.taxes, '종합소득세 + 재산세 + 종부세 + 건강보험료'], ['순자산', KP.net, '재산 − 채무'], ['연간 순저축', KP.sv, '세후 소득 − 생활비']].forEach(function (x) { cell(ws, r, 1, x[0], { b: true }); cell(ws, r, 2, Math.round(x[1])); cell(ws, r, 3, ek(x[1]), { al: 'right' }); cell(ws, r, 4, x[2], { col: Cc.grey }); r++; });
    ws.getColumn(1).width = 34; ws.getColumn(2).width = 22; ws.getColumn(3).width = 16; ws.getColumn(4).width = 50;
    /* 2 현재 자산 */
    var wa = sheet('현재 자산'); title(wa, '현재 자산 — 시가, 공시가격(원 단위)', 8); head(wa, 4, ['재산', '구분', '명의(지분)', '취득일', '취득가액(원)', '시가(원)', '공시가격(원)', '대출, 보증금(원)']);
    var ra = 6, a0r = ra; M.assets.forEach(function (a) { cell(wa, ra, 1, a.name, { b: true }); cell(wa, ra, 2, a.kind); cell(wa, ra, 3, a.own.map(function (o) { return o[0] + ' ' + o[1] + '%'; }).join(', ')); cell(wa, ra, 4, a.ad || '—'); cell(wa, ra, 5, a.ap != null ? a.ap : '—'); cell(wa, ra, 6, a.val); cell(wa, ra, 7, a.pub != null ? a.pub : '—'); cell(wa, ra, 8, a.loan + a.dep); ra++; });
    cell(wa, 5, 1, '합계', { b: true, fl: Cc.fc }); [2, 3, 4, 5].forEach(function (c) { cell(wa, 5, c, '', { fl: Cc.fc }); }); [6, 7, 8].forEach(function (c) { cell(wa, 5, c, { formula: 'SUM(' + col(c - 1) + a0r + ':' + col(c - 1) + (ra - 1) + ')', result: c === 6 ? M.assets.reduce(function (t, a) { return t + a.val; }, 0) : c === 7 ? M.assets.reduce(function (t, a) { return t + (a.pub || 0); }, 0) : M.assets.reduce(function (t, a) { return t + a.loan + a.dep; }, 0) }, { b: true, fl: Cc.fc }); });
    [28, 14, 26, 12, 18, 18, 18, 18].forEach(function (w, i) { wa.getColumn(i + 1).width = w; });
    /* 3 상속세 */
    if (XI) {
    var wi = sheet('상속세'); title(wi, '상속개시 시점별 상속세(원 단위)', 7); head(wi, 4, ['상속개시', '가정일', '상속재산가액', '채무', '상속공제', '과세표준', '납부세액']);
    var ri = 5; [Object.assign({ lab: '현재' }, M.inh.now)].concat(M.inh.at.map(function (a) { return Object.assign({ lab: a.n + '년 후' }, a); })).forEach(function (a) { cell(wi, ri, 1, a.lab, { b: true }); cell(wi, ri, 2, a.n ? inhDay(M, a.n) : '—'); cell(wi, ri, 3, a.gross); cell(wi, ri, 4, a.debts); cell(wi, ri, 5, a.ded); cell(wi, ri, 6, a.base); cell(wi, ri, 7, a.tax, { b: true }); ri++; });
    ri += 1; var inN = M.inh.at.filter(function (a) { return a.n === M.gy; })[0]; if (inN) { wi.mergeCells(ri, 1, ri, 7); cell(wi, ri, 1, M.gy + '년 후 상속세 산출 과정', { b: true, col: Cc.fb }); ri++; head(wi, ri, ['단계', '금액(원)', '근거']); ri++; inN.lines.forEach(function (l) { cell(wi, ri, 1, tx(l.k)); cell(wi, ri, 2, l.rate ? l.v : Math.round(l.v), l.rate ? { nf: '0.0%' } : {}); cell(wi, ri, 3, l.law || '', { col: Cc.grey }); ri++; }); }
    [30, 14, 20, 18, 18, 18, 18].forEach(function (w, i) { wi.getColumn(i + 1).width = w; });
    }
    /* 4 이전 플랜 세목 */
    if (P) { var wp = sheet('이전 플랜'), cols = wayCols(M, P.ways), hv = ['방법'].concat(cols.map(function (c) { return c[0] + '(원)'; })).concat(['세액 합계(원)', '현상유지 대비(원)', '자녀가 내는 세금(원)']); title(wp, '이전 방법별 세목(원 단위) — 합계 = 세목 합(수식)', hv.length); head(wp, 4, hv); var rp2 = 5;
      P.ways.forEach(function (w) { cell(wp, rp2, 1, w.name, { b: true }); cols.forEach(function (c, j) { cell(wp, rp2, j + 2, Math.round(w[c[1]] || 0)); }); var other = Math.round(w.total) - cols.reduce(function (t, c) { return t + Math.round(w[c[1]] || 0); }, 0); cell(wp, rp2, cols.length + 2, { formula: 'SUM(B' + rp2 + ':' + col(cols.length) + rp2 + ')' + (other ? (other > 0 ? '+' : '') + other : ''), result: Math.round(w.total) }, { b: true, note: other ? '세목 표에 없는 반올림·기타 ' + other + '원 포함(화면 세액 합계와 같게)' : undefined }); cell(wp, rp2, cols.length + 3, w.base ? 0 : Math.round(w.diff)); cell(wp, rp2, cols.length + 4, w.base ? 0 : Math.round(w.kt || 0)); rp2++; });
      (P.na || []).forEach(function (x) { cell(wp, rp2, 1, x[0]); wp.mergeCells(rp2, 2, rp2, hv.length); cell(wp, rp2, 2, '적용 불가 — ' + x[1], { col: Cc.grey }); rp2++; });
      wp.getColumn(1).width = 40; for (var j = 2; j <= hv.length; j++) wp.getColumn(j).width = 18;
      var spw = bestW(P); if (spw && !spw.base && spw.split) { var wsd = sheet('분할 이전 세액'); title(wsd, '자금출처 분할 이전 반영 회차별 세액(원 단위) — ' + spw.name, 6); head(wsd, 4, ['회차', '이전일', '이전 지분', '증여세', '취득세', '양도소득세', '회차 세액']); var rsd = 5; spw.split.det.forEach(function (r) { cell(wsd, rsd, 1, (r.t + 1) + '차', { b: true }); cell(wsd, rsd, 2, r.date); cell(wsd, rsd, 3, r.f, { nf: '0.0%' }); cell(wsd, rsd, 4, Math.round(r.gift)); cell(wsd, rsd, 5, Math.round(r.acq)); cell(wsd, rsd, 6, Math.round(r.cgt)); cell(wsd, rsd, 7, { formula: 'SUM(D' + rsd + ':F' + rsd + ')', result: Math.round(r.gift) + Math.round(r.acq) + Math.round(r.cgt) }, { b: true }); rsd++; }); [10, 14, 12, 18, 18, 18, 18].forEach(function (w, i) { wsd.getColumn(i + 1).width = w; }); }
      if (P.fund) { var wf = sheet('자금출처'); title(wf, '자금출처 검토, 분할 이전 계획 — ' + tx(P.fund.lab), 6); head(wf, 4, ['회차', '이전일', '사람', '이전 비율', '납부 소요액(원)', '보유자금(원)']); var rf = 5; P.fund.rows.forEach(function (x) { x.per.forEach(function (q) { cell(wf, rf, 1, (x.t + 1) + '차'); cell(wf, rf, 2, x.date); cell(wf, rf, 3, q.n); cell(wf, rf, 4, q.f, { nf: '0.0%' }); cell(wf, rf, 5, Math.round(q.need)); cell(wf, rf, 6, Math.round(q.have)); rf++; }); }); [10, 14, 16, 12, 20, 20].forEach(function (w, i) { wf.getColumn(i + 1).width = w; }); }
    }
    /* 4-2 신규 취득(새로 살 재산) */
    var NBM = M.nb, NBx = NBM ? NBM.ways.filter(function (w) { return !w.na; }).sort(function (x, y) { return x.total - y.total; }) : [];
    if (NBx.length) { var wn2 = sheet('신규 취득'), nh = ['취득 주체, 취득자금', '취득세(원)', '증여세(원)', '재산세, 종부세 ' + M.gy + '년(원)', '소득세, 건보료 ' + M.gy + '년(원)', '법인세(원)', M.gy + '년 후 상속세(원)', '세액 합계(원)', '기준 대비(원)']; title(wn2, (M.nb ? '' : '예시(신규 취득 재산 미입력) : ') + '신규 취득 방법별 세목(원 단위) — ' + NBM.name + ' 매입가 ' + Math.round(NBM.val).toLocaleString('ko-KR') + '원', nh.length); head(wn2, 4, nh); var rn2 = 5, fk = ['now', 'gift', 'prop', 'inc', 'ctax', 'inh'];
      NBx.forEach(function (w) { cell(wn2, rn2, 1, w.lab, { b: true }); fk.forEach(function (k, j) { cell(wn2, rn2, j + 2, Math.round(w[k] || 0)); }); var oth = Math.round(w.total) - fk.reduce(function (t, k) { return t + Math.round(w[k] || 0); }, 0); cell(wn2, rn2, 8, { formula: 'SUM(B' + rn2 + ':G' + rn2 + ')' + (oth ? (oth > 0 ? '+' : '') + oth : ''), result: Math.round(w.total) }, { b: true }); cell(wn2, rn2, 9, w.base ? 0 : Math.round(w.diff)); rn2++; });
      NBM.ways.filter(function (w) { return w.na; }).forEach(function (w) { cell(wn2, rn2, 1, w.lab); wn2.mergeCells(rn2, 2, rn2, nh.length); cell(wn2, rn2, 2, '적용 불가 — ' + w.na, { col: Cc.grey }); rn2++; });
      wn2.getColumn(1).width = 40; for (var j2 = 2; j2 <= nh.length; j2++) wn2.getColumn(j2).width = 18; }
    /* 5 실행 일정 */
    if (XI) { var we = sheet('실행 일정'); title(we, '신고, 납부 기한 및 사후관리 일정', 5); head(we, 4, ['구분', '기한, 날짜', '내용', '세목', '근거']); var re2 = 5; (M.sched || []).forEach(function (s) { cell(we, re2, 1, s.ph, { b: true }); cell(we, re2, 2, s.t); cell(we, re2, 3, s.what); cell(we, re2, 4, s.kind || ''); cell(we, re2, 5, LAWN[s.law] || '', { col: Cc.grey }); re2++; }); [14, 26, 60, 16, 22].forEach(function (w, i) { we.getColumn(i + 1).width = w; }); }
    /* 보고서 설명 전문(2026-12-23 H2 = 쪽 설명 4줄 넘으면 3줄 + 「외 n건」, 넘치는 설명 → 한 줄 안내 · 전문은 여기) */
    var NTS = []; if (M.spec) M.spec.chapters.forEach(function (c) { c.pages.forEach(function (pg) { (pg.blocks || []).forEach(function (b) { if (b && b.nt && b.all) NTS.push([c.no + ' ' + c.title, pg.title, b.all]); }); }); });
    if (NTS.length) { var wx = sheet('보고서 설명'); title(wx, '보고서 설명(자세히) — 쪽별 설명 전문', 3); head(wx, 4, ['장', '쪽', '설명']); var rx = 5; NTS.forEach(function (n) { n[2].forEach(function (t) { cell(wx, rx, 1, n[0]); cell(wx, rx, 2, rp(n[1])); cell(wx, rx, 3, rp(t)); rx++; }); }); [16, 40, 110].forEach(function (w, i) { wx.getColumn(i + 1).width = w; }); }
    /* 6 숫자 대조 */
    var wn = sheet('숫자 대조'); title(wn, '보고서 숫자 = 화면 계산 결과(새 계산 없음)', 3); head(wn, 4, ['보고서 자리', '금액(원)', '보고서 표기']); var rn = 5; M.nums.forEach(function (x) { cell(wn, rn, 1, x.where); cell(wn, rn, 2, x.v); cell(wn, rn, 3, x.t, { al: 'right' }); rn++; }); wn.getColumn(1).width = 50; wn.getColumn(2).width = 22; wn.getColumn(3).width = 18;
    /* 7 입력값 */
    var wv = sheet('입력값'); title(wv, '계산 입력값(가족, 소득)', 4); head(wv, 4, ['사람', '관계', '나이', '수증 비율']); var rv = 5; M.people.forEach(function (p) { cell(wv, rv, 1, p.n, { b: true }); cell(wv, rv, 2, p.corp ? '자녀법인' : p.rel); cell(wv, rv, 3, p.s || ''); cell(wv, rv, 4, p.recv != null ? p.recv / 100 : '', p.recv != null ? { nf: '0.0%' } : {}); rv++; }); [20, 20, 12, 14].forEach(function (w, i) { wv.getColumn(i + 1).width = w; });
    return wb.xlsx.writeBuffer().then(function (buf) { return { blob: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), info: { sheets: wb.worksheets.map(function (s) { return s.name; }) } }; });
  }

  /* ── 진입점 ── */
  var LIB = '/taxcalc/lib/';
  var LOADED = {};
  function load(f) { if (LOADED[f]) return LOADED[f]; LOADED[f] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = LIB + f; s.onload = function () { ok(); }; s.onerror = function () { delete LOADED[f]; no(new Error(f + ' 못 읽음')); }; document.head.appendChild(s); }); return LOADED[f]; }
  function need(kind) { var L = []; if (kind === 'xlsx') { if (!root.ExcelJS) L.push(load('exceljs.min.js')); } else { if (!(root.jspdf && root.jspdf.jsPDF)) L.push(load('jspdf.umd.min.js')); if (!root.__FSPDF) L.push(load('fspdf.js')); if (!root.__RPFOV) L.push(load('fovimg.js')); if (kind === 'pptx' && !root.PptxGenJS) L.push(load('pptxgen.bundle.js')); } return Promise.all(L); }
  function build(opt) {
    if (opt && opt.model) { var X = opt.model, XR = X.reb, xb = XR.rows.filter(function (x) { return x.best; })[0] || XR.rows[0]; XR.keys = [['매입가', ek(XR.price)], ['1순위 ' + XR.N + '년 후 가족 순재산', ek(xb.fam)], xb.base ? ['보유 기간', XR.N + '년'] : ['미취득 대비', ekd(xb.d)]]; X.name = '신규 부동산 취득 검토(그림형)'; X.file = '신규취득검토'; X.strat = { inh: false, nb: true }; X.csub = '매입가 ' + ek(XR.price) + ', 보유 ' + XR.N + '년, 명의 ' + XR.buyL.join(', '); X.apx = false; X.today = today(); X.client = tx(X.client || '').slice(0, 20); X.d0given = true; X.mk = function (K) { NUMS = []; var sp = rebChapters(K, X); X.nums = NUMS; return sp; }; return X; }   /* 2026-12-25 부동산 취득 탭 그림형 PDF */
    var G = root.__GM; if (!G || !G.report) throw new Error('화면 준비 전');
    var D = G.report(); D.apx = !!(opt && opt.apx); if (opt && opt.strat) D.strat = Object.assign({}, D.strat || { inh: true, nb: true }, opt.strat); if (D.strat && D.strat.nb === false) D.nb = null; D.nbEx = null;   /* 2026-12-25 상속세 절감 탭 = strat {nb:false} → 05장·요약 4번 줄 없음 */ D.name = D.strat && D.strat.inh === false ? '신규 부동산 취득 검토(그림형)' : '상속세 절감 플랜(그림형)';   /* 2026-12-23 요청 1번(약속 714) — 종전 「상속·증여 자산 이전 플랜 검토」 */ D.file = D.strat && D.strat.inh === false ? '신규취득검토' : '자산이전플랜'; D.today = today(); D.client = tx(D.client || '').slice(0, 20); D.d0given = true;
    D.mk = function (K) { NUMS = []; var sp = chapters(K, D); D.nums = NUMS; return sp; };
    return D;
  }
  function fname(M, ext) { return ((M.client || '고객님') + '_' + M.file + '_' + M.today.ymd).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ') + '.' + ext; }
  function make(kind, opt) {
    var sty = opt && opt.style === 'web' ? 'web' : 'crt';   /* 양식 : 'crt' 크레탑 양식2(기본 · 종전 그대로) | 'web' 웹 디자인 */
    return need(kind).then(function () { THEME = sty; MINF = 12; ARTI = null; return sty === 'web' && kind !== 'xlsx' ? artPrep(opt && opt.art, opt && opt.lux) : null; }).then(function () { if (sty === 'web' && kind !== 'xlsx' && LUX === 2) geo(1); return make0(kind, opt); }).then(function (o) { geo(0); THEME = 'crt'; o.art = ARTI ? ARTI.v : 0; o.lux = ARTI ? LUX : 0; ARTI = null; LUX = 0; LUXCH = null; LUXNM = ''; o.style = sty; if (sty === 'web') o.name = o.name.replace(/(\.[a-z]+)$/, '_웹$1'); return o; }, function (e) { geo(0); THEME = 'crt'; ARTI = null; LUX = 0; LUXCH = null; LUXNM = ''; throw e; });
  }
  function make0(kind, opt) {
    return Promise.resolve().then(function () {
      var M = build(opt);
      if (!M.reb && M.strat && M.strat.inh === false && !M.nb) throw new Error('먼저 신규 취득 재산을 넣고 계산하세요');   /* 2026-12-25 계산 전 = 안내만(예시 값으로 안 만듦) */
      if (kind === 'xlsx') { var J = root.jspdf && root.jspdf.jsPDF; NUMS = []; M.nums = []; if (J && root.__FSPDF) { try { var doc = fontDoc(J), K = new K_(doc, 72, function (b, s, c) { doc.setFont('FS', b ? 'bold' : 'normal'); doc.setFontSize(Math.max(MINF, s)); }); M.spec = chapters(K, M); M.nums = NUMS; } catch (e) {} } else { M.sched = scheduleOf(M); } return makeXlsx(M).then(function (o) { o.name = fname(M, 'xlsx'); o.nums = M.nums; return o; }); }
      return (kind === 'pdf' ? makePdf(M) : makePptx(M)).then(function (o) { o.name = fname(M, kind === 'pdf' ? 'pdf' : 'pptx'); o.nums = M.nums; o.model = { kpi: M.kpi, plan: M.plan ? { bestKey: M.plan.bestKey, ways: M.plan.ways.map(function (w) { return { name: w.name, total: w.total }; }) } : null }; return o; });
    });
  }
  function save(o) { var u = URL.createObjectURL(o.blob), a = document.createElement('a'); a.href = u; a.download = o.name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000); }
  root.GMRP = { make: make, save: save, build: build, schedule: function () { return scheduleOf(build()); } };

})(typeof window !== 'undefined' ? window : this);
