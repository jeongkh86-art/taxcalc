window.__SNAPD = '2026-12-26';
/* ==== 사본 : yangdo.html (기존 계산기를 못 읽을 때만 씀) ==== */
var CGT = (function () {
  var R = {
    basic: [[0, 0.06, 0], [14000000, 0.15, 1260000], [50000000, 0.24, 5760000], [88000000, 0.35, 15440000],
            [150000000, 0.38, 19940000], [300000000, 0.40, 25940000], [500000000, 0.42, 35940000], [1000000000, 0.45, 65940000]],
    shortLand: [50, 40],
    shortHouse: [70, 60],
    lt1: { minY: 3, perY: 2, maxPct: 30 },
    basicDed: 2500000
  };
  function basicTax(base, T) {
    T = T || R.basic;
    if (!(base > 0)) return { rate: 0, deduct: 0, tax: 0 };
    for (var i = 0; i < T.length; i++) {
      var lim = T[i + 1] ? T[i + 1][0] : Infinity;
      if (base <= lim) return { rate: T[i][1] * 100, deduct: T[i][2], tax: Math.max(0, base * T[i][1] - T[i][2]) };
    }
  }
  function shortPct(holdY, kind) {
    if (kind === 'bunyang') return holdY < 1 ? R.shortHouse[0] : R.shortHouse[1];
    var S = (kind === 'house' || kind === 'ipju') ? R.shortHouse : R.shortLand;
    return holdY < 1 ? S[0] : (holdY < 2 ? S[1] : 0);
  }
  function tax(base, hold, T, kind) {
    if (!(base > 0)) return { rate: 0, deduct: 0, tax: 0 };
    var r = basicTax(base, T);
    var sr = (typeof hold === 'number' && isFinite(hold)) ? shortPct(hold, kind) / 100 : 0;
    if (sr > 0 && base * sr > r.tax) return { rate: sr * 100, deduct: 0, tax: Math.floor(base * sr + 1e-6), shortTerm: true };
    return { rate: r.rate, deduct: r.deduct, tax: Math.floor(r.tax + 1e-6) };   
  }
  function lt1Pct(holdY) {
    return holdY >= R.lt1.minY ? Math.min(R.lt1.maxPct, Math.floor(holdY) * R.lt1.perY) : 0;
  }
  function calc(q) {
    var bd = (typeof q.basicDed === 'number') ? q.basicDed : R.basicDed;
    var gain = Math.max(0, (q.transfer || 0) - (q.acq || 0) - (+q.exp || 0));
    var ltdRate = lt1Pct(q.hold), ltdAmt = gain * ltdRate / 100;
    var base = (q.transfer || 0) > 0 ? Math.max(0, gain - ltdAmt - bd) : 0;
    var t = tax(base, q.hold, q.T, q.kind);
    return { gain: gain, ltdRate: ltdRate, ltdAmt: ltdAmt, base: base, rate: t.rate, deduct: t.deduct, tax: t.tax, shortTerm: !!t.shortTerm };
  }
  function steps(T) {
    T = T || R.basic;
    return T.map(function (r, i) { return [T[i + 1] ? T[i + 1][0] : Infinity, r[1], r[2]]; });
  }
  function htxTable(T) {
    T = T || R.basic;
    return T.map(function (r, i) { return [T[i + 1] ? T[i + 1][0] : Infinity, Math.round(r[1] * 10000) / 100, r[2]]; });
  }
  function vatSplit(q) {
    var price = +q.price || 0, bldg = +q.bldg || 0, rate = q.vatRate != null ? +q.vatRate : 0.1;
    if (q.vatSeparate) { var v = Math.round(bldg * rate); return { vat: v, bldgSupply: bldg, receive: price + v, transfer: price, sellerBurden: 0 }; }
    var sup = Math.round(bldg / (1 + rate)), vat = bldg - sup;
    return { vat: vat, bldgSupply: sup, receive: price, transfer: price - vat, sellerBurden: vat };
  }
  function burdenSplit(q) {
    var g = +q.gift || 0, d = Math.min(+q.debt || 0, g), r = g > 0 ? d / g : 0, val = q.value != null ? +q.value : g;
    return { ratio: r, transfer: Math.floor(val * r), acq: Math.floor((+q.acq || 0) * r), giftBase: g - d };
  }
  function bizInheritAcq(q) {
    var r = Math.max(0, Math.min(1, +q.rate || 0)), da = +q.decAcq || 0, iv = +q.inhValue || 0, tr = +q.transfer || 0;
    var acq = da * r + iv * (1 - r);
    return { rate: r, acq: acq, gain: tr - acq, decGain: (iv - da) * r, heirGain: tr - iv };
  }
  return { R: R, basicTax: basicTax, shortPct: shortPct, tax: tax, lt1Pct: lt1Pct, calc: calc, steps: steps, htxTable: htxTable,
    vatSplit: vatSplit, burdenSplit: burdenSplit, bizInheritAcq: bizInheritAcq };
})();
if (typeof module !== 'undefined' && module.exports) module.exports.CGT = CGT;
var LAWST = (function () {
  var T = {
    '소득세법': { bill: '2223414', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22151호' },
    '상속세및증여세법': { bill: '2223416', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22150호' },
    '종합부동산세법': { bill: '2223417', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22153호' },
    '농어촌특별세법': { bill: '2223418', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22147호' },
    '조세특례제한법': { bill: '2223419', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22152호' }
  };
  var A = { '소득': '소득세법', '상증': '상속세및증여세법', '종부': '종합부동산세법', '농특': '농어촌특별세법', '조특': '조세특례제한법' }, APPLY = true;   
  function get(k) { return T[A[k] || k] || null; }
  function on(k) { var ks = [].concat(k); return ks.length > 0 && ks.every(function (x) { var t = get(x); return !!t && (t.status === '공포' || (APPLY && !!t.passed)); }); }
  function dot(d) { return d ? d.slice(0, 4) + '.' + (+d.slice(5, 7)) + '.' + (+d.slice(8, 10)) + '.' : ''; }
  function tag(k) {
    var ks = [].concat(k), t = get(ks[0]) || T['소득세법'];
    if (on(ks)) return t.status === '공포' ? '개정법(' + (t.lawNo ? t.lawNo + ' · ' : '') + (t.promulgated ? dot(t.promulgated) + ' 공포' : '공포') + ')' : '개정법(' + dot(t.passed) + ' 국회 통과 · 공포 전)';
    return '개정법(' + dot(t.passed) + ' 국회 의결)';
  }
  function basis(k) {
    return on(k) ? '세법 기준 = ' + tag(k) + ' — 시행일(양도일·상속개시일·과세연도) 기준 자동'
                 : '세법 기준 = 현행법(기본) — ' + tag(k) + ' 값은 나란히 표시 · 공포되면 개정법이 기본';
  }
  return { T: T, get: get, on: on, tag: tag, basis: basis, apply: APPLY, asOf: '2026-12-22' };
})();
if (typeof module !== 'undefined') module.exports = LAWST;
var CGT = (typeof CGT !== 'undefined' && CGT) ? CGT : require('./양도세_엔진.js').CGT;
var LAWST = (typeof LAWST !== 'undefined' && LAWST) ? LAWST : (function () { try { return typeof require === 'function' ? require('./공포상태_엔진.js') : null; } catch (e) { return null; } })();
var HTX = (function () {
  var R = {
    basic: CGT.htxTable(),
    basic21: [[12000000, 6, 0], [46000000, 15, 1080000], [88000000, 24, 5220000], [150000000, 35, 14900000],
              [300000000, 38, 19400000], [500000000, 40, 25400000], [1000000000, 42, 35400000], [Infinity, 45, 65400000]],
    basic18: [[12000000, 6, 0], [46000000, 15, 1080000], [88000000, 24, 5220000], [150000000, 35, 14900000],
              [300000000, 38, 19400000], [500000000, 40, 25400000], [Infinity, 42, 35400000]],
    basic17: [[12000000, 6, 0], [46000000, 15, 1080000], [88000000, 24, 5220000], [150000000, 35, 14900000], [500000000, 38, 19400000], [Infinity, 40, 29400000]],
    basic14: [[12000000, 6, 0], [46000000, 15, 1080000], [88000000, 24, 5220000], [150000000, 35, 14900000], [Infinity, 38, 19400000]],
    basic12: [[12000000, 6, 0], [46000000, 15, 1080000], [88000000, 24, 5220000], [300000000, 35, 14900000], [Infinity, 38, 23900000]],
    basic10: [[12000000, 6, 0], [46000000, 15, 1080000], [88000000, 24, 5220000], [Infinity, 35, 14900000]],
    basic09: [[12000000, 6, 0], [46000000, 16, 1200000], [88000000, 25, 5340000], [Infinity, 35, 14140000]],
    basic08: [[12000000, 8, 0], [46000000, 17, 1080000], [88000000, 26, 5220000], [Infinity, 35, 13140000]],
    basic05: [[10000000, 8, 0], [40000000, 17, 900000], [80000000, 26, 4500000], [Infinity, 35, 11700000]],   
    sp09From: '2009-03-16', sp09To: '2012-12-31', 
    old21: '2021-06-01',      
    heavy18: '2018-04-01',    
    hiPrice: 1200000000,      
    basicDed: CGT.R.basicDed, 
    efile: 20000,             
    graceEnd: '2026-05-09',   
    graceFrom: '2022-05-10',   
    heavyFrom21: '2021-06-01' 
  };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function addY(s, n) { 
    var y = +s.slice(0, 4) + n, m = +s.slice(5, 7), d = +s.slice(8, 10);
    var last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return y + '-' + pad(m) + '-' + pad(Math.min(d, last));
  }
  function dayBefore(s) { var t = new Date(s + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10); }
  function periodEnd(a, y, k) { 
    var Y = +a.slice(0, 4) + y, M = +a.slice(5, 7) + (k || 0), d = +a.slice(8, 10);
    Y += Math.floor((M - 1) / 12); M = (M - 1) % 12 + 1;
    var last = new Date(Date.UTC(Y, M, 0)).getUTCDate();
    if (d > last) return Y + '-' + pad(M) + '-' + pad(last);
    return dayBefore(Y + '-' + pad(M) + '-' + pad(d));
  }
  function fullYears(a, b) { 
    if (!a || !b || b < a) return 0;
    var n = 0; while (n < 300 && periodEnd(a, n + 1, 0) <= b) n++; return n;
  }
  function span(a, b) { 
    if (!(a && b && b >= a)) return { y: 0, m: 0 };
    var y = 0; while (y < 300 && periodEnd(a, y + 1, 0) <= b) y++;
    var m = 0; while (m < 11 && periodEnd(a, y, m + 1) <= b) m++;
    return { y: y, m: m };
  }
  function addMonth(s, k) {
    var y = +s.slice(0, 4), m = +s.slice(5, 7) + k, d = +s.slice(8, 10);
    y += Math.floor((m - 1) / 12); m = ((m - 1) % 12) + 1;
    var last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return y + '-' + pad(m) + '-' + pad(Math.min(d, last));
  }
  function mulDiv(a, b, c) { 
    if (a <= 0 || b <= 0) return 0;
    return Number(BigInt(Math.round(a)) * BigInt(Math.round(b)) / BigInt(Math.round(c)));
  }
  function tableFor(saleDate) {
    if (!saleDate || saleDate >= '2023-01-01') return { t: R.basic, y: '2023년 이후' };
    if (saleDate >= '2021-01-01') return { t: R.basic21, y: '2021~2022년' };
    if (saleDate >= '2018-01-01') return { t: R.basic18, y: '2018~2020년', old: true };
    if (saleDate >= '2017-01-01') return { t: R.basic17, y: '2017년', old: true };
    if (saleDate >= '2014-01-01') return { t: R.basic14, y: '2014~2016년', old: true };
    if (saleDate >= '2012-01-01') return { t: R.basic12, y: '2012~2013년', old: true };
    if (saleDate >= '2010-01-01') return { t: R.basic10, y: '2010~2011년', old: true };
    if (saleDate >= '2009-01-01') return { t: R.basic09, y: '2009년', old: true };
    if (saleDate >= '2008-01-01') return { t: R.basic08, y: '2008년', old: true };
    return { t: R.basic05, y: saleDate >= '2005-01-01' ? '2005~2007년' : '2005~2007년(2004년 이전 미반영)', old: true };
  }
  function bracket(base, T) { T = T || R.basic; for (var i = 0; i < T.length; i++) if (base <= T[i][0]) return T[i]; }
  function taxOf(base, c, T) {
    if (base <= 0) return { nat: 0, loc: 0, pct: c.flat || bracket(0, T)[1] + (c.add || 0), ded: 0 };
    if (c.flat) return { nat: Math.floor(base * c.flat / 100), loc: Math.floor(base * c.flat / 1000), pct: c.flat, ded: 0 };
    var b = bracket(base, T), p = b[1] + (c.add || 0);
    return { nat: Math.floor((base * p - b[2] * 100) / 100), loc: Math.floor((base * p - b[2] * 100) / 1000), pct: p, ded: b[2] };
  }
  function ltRate(holdY, resY, table2) {
    if (holdY < 3) return { t: 0, hold: 0, res: 0, pct: 0 };
    if (table2) {
      var h = holdY >= 10 ? 40 : holdY * 4;
      var r = resY >= 10 ? 40 : resY >= 3 ? resY * 4 : resY >= 2 ? 8 : 0;
      return { t: 2, hold: h, res: r, pct: h + r };
    }
    var p = CGT.lt1Pct(holdY);   
    return { t: 1, hold: p, res: 0, pct: p };
  }
  var LT1OLD = [0, 0, 0, 10, 12, 15, 18, 21, 24, 27, 30];
  function ltRateAt(holdY, resY, table2, saleDate) {
    if (!saleDate || saleDate >= '2021-01-01') return ltRate(holdY, resY, table2);
    if (holdY < 3) return { t: 0, hold: 0, res: 0, pct: 0 };
    if (table2) { var h8 = Math.min(80, Math.floor(holdY) * 8); return { t: 2, hold: h8, res: 0, pct: h8, old: true }; }
    var p1 = saleDate >= '2019-01-01' ? CGT.lt1Pct(holdY) : LT1OLD[Math.min(10, Math.floor(holdY))];
    return { t: 1, hold: p1, res: 0, pct: p1, old: true };
  }
  function ltReform(q) {
    var y28 = q.saleDate < '2029-01-01', holdY = q.holdY, resYr = +q.resYr || 0, resJ = q.resJ == null ? resYr : +q.resJ || 0;
    var RC = q.credit || {}, mv0 = Math.min(4, Math.max(0, +RC.move || 0)), cMv = resJ + 1e-9 >= 1 ? mv0 : 0, cSp0 = Math.max(0, +RC.spec || 0), spSelf = !!q.spSelf || RC.specSelf === true,
        cSp = spSelf ? cSp0 : 0, cRt = Math.max(0, +RC.rent || 0), cDc = Math.max(0, +RC.daycare || 0), cRdH = Math.max(0, +RC.redev || 0) / 2;
    var resCf = Math.floor(resYr + cMv + cSp + 1e-9), crW = [], ok2 = !!q.one && (resJ + cMv + cSp + 1e-9 >= 2 || !!q.ss), t2r = !!q.one && !ok2 && y28, one2 = ok2 || (t2r && q.r2 === 'T2');
    if (holdY < 3) return { t: 0, hold: 0, res: 0, pct: 0, reform: true, w: '보유 3년 미만' };
    var t1 = function (y) { y = Math.floor(y + 1e-9); return y >= 2 ? Math.min(30, y * 2) : 0; };
    var rentP = t1(cRt) + t1(cDc), dcP = t1(cDc);
    var rdY = Math.floor(cRdH + 1e-9), rdP = one2 ? (rdY >= 2 ? Math.min(80, rdY * 8) : rdY >= 1 ? 8 : 0) : (rdY >= 2 ? Math.min(30, rdY * 2) : rdY >= 1 ? 2 : 0);
    if (cMv) crW.push('부득이한 사유 주거이전 ' + cMv + '년' + ((+RC.move || 0) > 4 ? '(4년 한도)' : '')); else if (mv0) crW.push('부득이한 사유 주거이전 ' + mv0 + '년 → 0년(이전일 현재 1년 이상 거주 요건 미충족 · §95⑥1호)');
    if (cSp) crW.push('인구감소지역 등 주택 동시 보유 ' + cSp + '년'); else if (cSp0) crW.push('인구감소지역 등 주택 동시 보유 ' + cSp0 + '년 → 0년(해당 주택 양도 시 한정 · §95⑥2호 단서)');
    if (cRt) crW.push('등록임대 ' + Math.floor(cRt + 1e-9) + '년 → ' + t1(cRt) + '%'); if (cDc) crW.push('어린이집 ' + Math.floor(cDc + 1e-9) + '년 → ' + dcP + '%' + (cDc < 5 ? '(고유번호 부여 후 5년 이상 사용 요건 [확인 필요])' : ''));
    if (cRdH) crW.push('공사기간 50% ' + (Math.round(cRdH * 100) / 100) + '년 → ' + rdP + '%');
    var crTxt = crW.length ? ' · 거주기간 포함(소득세법 §95⑥~⑧) ' + crW.join(', ') + (cMv || cSp ? ' → 거주 ' + resCf + '년' : '') : '', addP = rentP + rdP, lt;
    if (one2) { var rr = resCf >= 2 ? Math.min(y28 ? 60 : 80, resCf * (y28 ? 6 : 8)) : 0, hh = y28 ? Math.min(20, holdY * 2) : 0, tot = rr + hh;
      if (addP) { var tot2 = Math.min(80, tot + addP); rr += tot2 - tot; tot = tot2; }
      lt = { t: 2, hold: hh, res: rr, pct: tot, reform: true, w: '장기거주 소득공제 표2 1세대 1주택(' + (y28 ? '2028년 양도 : 거주 6%, 보유 2%' : '2029년 이후 양도 : 거주 8%') + ' · 소득세법 §95② 단서)' + (ok2 ? '' : ' · 거주 2년 미만 보유기간별 공제율 적용 선택(시행령 미공포)') + crTxt }; }
    else { var rr2 = resYr + cMv + cSp + 1e-9 >= 2 ? Math.min(30, resCf * 2) : 0, hh2 = y28 ? Math.min(15, holdY) : 0, pp = Math.max(rr2, hh2);
      var pp2 = addP ? Math.min(30, pp + addP) : pp;
      lt = { t: 1, hold: pp === rr2 ? 0 : hh2, res: (pp === rr2 ? rr2 : 0) + (pp2 - pp), pct: pp2, reform: true, w: '장기거주 소득공제 표1(' + (y28 ? '2028년 양도 : 거주 2%, 보유 1% 중 높은 율' : '2029년 이후 양도 : 거주 2%') + ' · 소득세법 §95②)' + (t2r ? ' · 1세대 1주택 거주 2년 미만의 표2 적용 여부 = 시행령 미공포 [확인 필요]' : '') + crTxt }; }
    if (t2r) lt.r2alt = true;
    if (crW.length) lt.credit = { move: cMv, spec: cSp, redev: cRdH, redevPct: rdP, rentPct: t1(cRt), daycarePct: dcP, resYears: resCf };
    return lt;
  }
  function ltCap(lt, I, sale, W) {
    var cap0 = I.saleDate < '2029-01-01' ? 2000000000 : 1000000000, capSh = W > sale ? sale / W : 1, capLt = Math.floor(cap0 * capSh);
    if (lt.amt > capLt) { lt.capCut = lt.amt - capLt; lt.amt = capLt; lt.why += ' · 주택별 한도 ' + (cap0 / 100000000) + '억원' + (capSh < 1 ? ' × 지분·분할 ' + (Math.round(capSh * 10000) / 100) + '%' : ''); }
    var ltOth = Math.max(0, Math.round(+I.ltPrior || 0)) + (I.others || []).reduce(function (s, o) { return s + Math.max(0, Math.round(+(o && o.lt) || 0)); }, 0);
    if (ltOth > 0) { var capY = Math.max(0, cap0 - ltOth); lt.yearCap = { cap: cap0, other: ltOth, left: capY };
      if (lt.amt > capY) { lt.yearCut = lt.amt - capY; lt.amt = capY; lt.why += ' · 납세자별 연간 한도 ' + (cap0 / 100000000) + '억원 − 같은 과세기간 다른 양도 공제 ' + Math.round(ltOth).toLocaleString('ko-KR') + '원 = ' + Math.round(capY).toLocaleString('ko-KR') + '원'; } }
  }
  function cvHold(I, acqDate) {
    var c = I.cvDate; if (I.kind !== 'land' || !c || !acqDate || !I.saleDate || c <= acqDate || c > I.saleDate) return null;
    if (!rf(I) || I.saleDate < '2028-01-01' || c < '2027-01-01') return { ok: false };
    var after = span(c, I.saleDate), aY = after.y + after.m / 12, pre = span(acqDate, c), pY = pre.y + pre.m / 12, res = Math.min(pY, Math.max(0, +I.cvRes || 0));
    var ym = function (v) { var m = Math.round(v * 12), y = Math.floor(m / 12); m = m % 12; return y ? y + '년' + (m ? ' ' + m + '개월' : '') : m + '개월'; }, h = I.cvHv ? aY : aY + res, H = Math.floor(h + 1e-9);
    return { ok: true, hold: H, after: aY, res: I.cvHv ? 0 : res, why: '주택에서 비주택으로 용도변경(' + c + ') : 보유기간 = ' + (I.cvHv ? '비주택 보유기간 ' + ym(aY) + ' → ' + H + '년(용도변경 전 주택 = §104⑦ 주택 · 소득세법 §95⑪1호)' : '주택 거주기간 ' + ym(res) + ' + 비주택 보유기간 ' + ym(aY) + ' → ' + H + '년(소득세법 §95⑪2호)') };
  }
  function hiAt(saleDate) { return !saleDate || saleDate >= '2021-12-08' ? R.hiPrice : saleDate >= '2008-10-07' ? 900000000 : 600000000; }
  function heavyCount(I) {
    var c = I.count, selfLocal = I.region === 'local' && +I.stdPrice > 0 && +I.stdPrice <= 300000000;
    c -= Math.max(0, Math.min(c - 1, Math.round(+I.localN || 0)));
    if (+I._cntSub > 0) c -= Math.max(0, Math.min(c - 1, Math.round(+I._cntSub)));   
    if (selfLocal) c = Math.max(1, c - 1);   
    if (+I._n12 > 0) c -= Math.max(0, Math.min(c - 1, Math.round(+I._n12)));   
    if (I._self12) c = Math.max(1, c - 1);
    return { n: c, selfLocal: selfLocal, self12: !!I._self12 };
  }
  var TGs = '2026.12.22. 공포';
  var LAWK = ['소득세법', '조세특례제한법'];
  function lawOn() { try { return !!(LAWST && LAWST.on && LAWST.on(LAWK)); } catch (e) { return false; } }
  function lawTag() { try { return LAWST && LAWST.tag ? LAWST.tag(LAWK) : '개정법(2026.12.22. 공포)'; } catch (e) { return '개정법(2026.12.22. 공포)'; } }
  function rfSet(I) { var v = I && I.reform26; return !(v === undefined || v === null || v === ''); }
  function rf(I) { if (!I) return false; var v = I.reform26; if (v === false || v === 0 || v === '0' || v === 'false' || v === 'cur') return false; if (rfSet(I)) return true; return lawOn(); }
  function y26auto(d) { return d >= '2026-11-01'; }
  function y26on(I) { return I.y26file === true || (I.y26file !== false && y26auto(I.saleDate)); }
  function reformHeavyAdd(I, holdY, n3) {
    if (!rf(I) || holdY < 2 || I.rx8 === 'N') return null;
    if (I.saleDate >= '2026-05-10' && I.saleDate <= '2026-12-31') return y26on(I) ? (n3 ? 10 : 5) : null;
    if (I.saleDate >= '2027-01-01' && I.saleDate <= '2027-12-31') return n3 ? 10 : 5;
    if (I.saleDate >= '2028-01-01' && I.saleDate <= '2028-12-31') return n3 ? 15 : 10;
    return null;
  }
  function geOf(I) { var g = I && I.graceEnd; return (typeof g === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(g)) ? g : R.graceEnd; }
  function geTxt(d) { return +d.slice(0, 4) + '.' + +d.slice(5, 7) + '.' + +d.slice(8, 10) + '.'; }
  function heavyInfo(I, holdY, ntOK, acqDate) {
    if (I.kind !== 'house') return { on: false, why: '주택만 중과 대상' };
    if (!I.adjSale) return { on: false, why: '양도 주택이 조정대상지역 아님' };
    if (I.count < 2) return { on: false, why: '1주택' };
    var HC = heavyCount(I);
    if (HC.selfLocal) return { on: false, auto: true, why: '수도권·광역시·특별자치시 밖 기준시가 3억원 이하 주택 — 중과 제외(소득세법 시행령 §167의3①1호 · §167의10①1호)' };
    if (HC.self12) return { on: false, auto: true, why: '§167의3①12호 주택(소형 신축, 준공 후 미분양, 인구감소지역 등) — 주택 수 제외, 중과 제외(시행령 §167의3①12호 · §167의10①12호)' };
    if (I._hxExcl) return { on: false, auto: true, excl: true, why: I._hxExcl };   
    if (HC.n < 2) return { on: false, auto: true, why: '주택 수 제외(' + [(+I.localN > 0 ? '지방 기준시가 3억원 이하 ' + Math.round(+I.localN) + '채' : ''), (+I._cntSub > 0 ? '분양권·입주권·공동상속 소수지분·혼인 합가 등 ' + Math.round(+I._cntSub) + '개' : ''), (+I._n12 > 0 ? '§167의3①12호 ' + Math.round(+I._n12) + '채' : '')].filter(Boolean).join(', ') + ')를 빼면 1주택 — 중과 아님(시행령 §167의3① 괄호 · ②2호 · §167의10① 괄호)' };   
    if (HC.n === 2 && +I.stdPrice > 0 && +I.stdPrice <= 100000000 && !I.redev)   
      return { on: false, auto: true, why: '1세대 2주택 · 양도 당시 기준시가 1억원 이하(정비구역 밖) — 중과 제외(시행령 §167의10①9호)' };
    I = Object.assign({}, I, { count: HC.n });   
    if (I.count === 2 && I.temp2 && ntOK) return { on: false, why: '일시적 2주택 등 1세대1주택 비과세 특례 주택(시행령 §167의10①15호)' };
    if (I.saleDate < '2023-02-28' && I.count === 2 && I.temp2 && !ntOK && !(I.sp && I.sp.type)) return { on: false, t2x: true, why: '일시적 2주택 등 종전주택 — 비과세 요건(보유·거주)을 못 채워도 중과 제외(시행령 §167의10①8호 · 시행규칙 위임 — 원문 대조 필요)' };
    if (I._as1h && ntOK) return { on: false, auto: true, excl: true, why: '§155·조특법 특례로 1세대 1주택으로 보아 §154① 요건(보유·거주)을 모두 충족한 주택 — 중과 제외(시행령 §167의3①13호 · §167의10①15호 · §167의4③7호 · §167의11①13호) · 12억원 이하 비과세, 넘는 부분만 과세(표2)' };
    if (I._spec10 && I.count >= 3 && I.saleDate >= '2017-08-03' && I.saleDate < R.heavy18) { var s9 = !!acqDate && acqDate >= R.sp09From && acqDate <= R.sp09To; return { on: true, add: 10, old: true, spec: true, sp09: s9, why: '지정지역(투기지역) 3주택 이상 → 기본세율 + 10%p(2017.8.3.~2018.3.31. 양도 · 옛 소득세법 §104④ · 책 800 · 옛 원문 미대조)' + (s9 ? ' — 단, 2009.3.16.~2012.12.31. 취득 주택 : 기본세율(법률 제9270호 부칙 §14①) · 장특 배제' : '') }; }   
    if (I.saleDate < R.heavy18) return { on: false, why: '2018.4.1. 전 양도분 — 조정대상지역 중과 없음' };
    var sp09 = !!acqDate && acqDate >= R.sp09From && acqDate <= R.sp09To;
    var sp09why = ' — 단, 2009.3.16.~2012.12.31. 취득 주택 : 세율은 기본세율(법률 제9270호 부칙 §14①, 재산세제과-1422 2023.12.26.), 장기보유특별공제는 배제(소득세법 §95② 괄호, 재산세제과-477 2024.04.17., 조심 2024서4698 2024.12.16.)';
    if (I.saleDate < R.heavyFrom21) { 
      var a0 = I.count >= 3 ? 20 : 10;
      return { on: true, add: a0, sp09: sp09, old: true, why: (I.count >= 3 ? '조정대상지역 3주택 이상' : '조정대상지역 2주택') + ' → 기본세율 + ' + a0 + '%p(2018.4.1.~2021.5.31. 양도분)' + (sp09 ? sp09why : '') };
    }
    var add = I.count >= 3 ? 30 : 20, GE = geOf(I), geX = GE !== R.graceEnd;
    var hyG = I._hxHoldFrom ? Math.max(holdY, fullYears(I._hxHoldFrom, I.saleDate)) : holdY, hyAdd = hyG >= 2 && holdY < 2;
    var gOK = hyG >= 2 && I.saleDate >= R.graceFrom && (I.saleDate <= GE || I.transit);   
    var rA = reformHeavyAdd(I, holdY, I.count >= 3), rAs = hyAdd && rA === null ? reformHeavyAdd(I, hyG, I.count >= 3) : null;
    if (rA === null && rf(I) && holdY >= 2 && I.rx8 !== 'N' && !y26on(I) && I.saleDate >= '2026-05-10' && I.saleDate < '2027-01-01' && I.saleDate > GE && !I.transit) var y26ask = true;   
    if (rA !== null && !sp09 && !gOK)
      return { on: true, add: rA, reform: true, alt: { add: add }, y26: I.saleDate < '2027-01-01', why: (I.count >= 3 ? '조정대상지역 3주택 이상' : '조정대상지역 2주택') + ' → 기본세율 + ' + rA + '%p(소득세법 §104⑧ 한시 완화 · ' + I.saleDate.slice(0, 4) + '년 양도 · 정부 발표 기준 보유 2년 이상, 대상 주택 시행령 미공포' + (I.saleDate < '2027-01-01' ? ' · 2026.5.10.~12.31. 양도분 2027.1.1. 이후 예정·확정신고(부칙 §14②)' : '') + ')' };
    if (sp09 && !gOK)
      return { on: true, add: add, sp09: true, why: (I.count >= 3 ? '조정대상지역 3주택 이상' : '조정대상지역 2주택') + sp09why };
    var sameW = hyAdd ? ' — 동일세대 상속 : 피상속인과 동일세대로 보유한 기간 통산 ' + hyG + '년(사전-2025-법규재산-1298 2026.10.27.)' : '';
    if (gOK)
      return { on: false, grace: true, add: add, sameHold: hyAdd || undefined, why: (I.saleDate <= GE ? '보유 2년 이상 + ' + geTxt(GE) + '까지 양도 → 중과 한시 배제' + (geX ? '(가정 — 종료일 연장 · 현행 시행령 2026.5.9.)' : '') : '보유 2년 이상 + 경과규정(토지거래허가 신청·계약 후 기한 내 양도) → 중과 한시 배제') + sameW };
    var n8 = rf(I) && I.rx8 === 'N' && hyG >= 2 && I.saleDate >= '2026-05-10' && I.saleDate < '2029-01-01' && !(I.saleDate < '2027-01-01' && !y26on(I));
    return { on: true, add: add, rx8N: n8 || undefined, y26ask: y26ask || undefined, sameAsk: rAs !== null ? rAs : undefined, why: (I.count >= 3 ? '조정대상지역 3주택 이상' : '조정대상지역 2주택') + ' → 기본세율 + ' + add + '%p' + (rAs !== null ? ' · ⚠ 동일세대 보유 통산(' + hyG + '년)을 개정법 한시 완화(§104⑧)에도 넣으면 + ' + rAs + '%p — 시행령 미공포 [확인 필요]' : '') + (n8 ? '(소득세법 §104⑦ 본칙 · §104⑧ 대상 주택 비해당 선택)' : '') + (hyG < 2 ? '(보유 2년 미만이라 한시 배제 대상 아님)' : I.saleDate < R.graceFrom ? '(2022.5.10. 전 양도 — 한시 배제 적용 전 · 시행령 부칙 제32654호 §4)' : '') + (y26ask ? ' · 2027.1.1. 이후 예정·확정신고 시 + ' + (I.count >= 3 ? 10 : 5) + '%p(소득세법 개정 부칙 §14②)' : '') };
  }
  function oneCore(I, sc) {
    var r = { label: sc.label, acq: sc.acq, acqDate: sc.acqDate, exp: sc.exp, sale: I.sale };
    var holdY = fullYears(sc.acqDate, I.saleDate), sp = span(sc.acqDate, I.saleDate);
    var holdYR = sc.rateFrom ? fullYears(sc.rateFrom, I.saleDate) : holdY;   
    var ntHY = I._ntHoldFrom ? fullYears(I._ntHoldFrom, I.saleDate) : holdY, ntNeed = I._ntNeedY || 2;   
    var resYr = (I.resY || 0) + (I.resM || 0) / 12, resYf = Math.floor(resYr + 1e-9);
    var spN = I._ntHoldFrom && I._ntHoldFrom < sc.acqDate ? span(I._ntHoldFrom, I.saleDate) : sp, holdFr = spN.y + spN.m / 12;
    if (I.kind === 'house' && sc.acqDate && I.saleDate && resYr > holdFr + 1e-9) { r.resCut = { input: resYr, hold: holdFr }; resYr = holdFr; resYf = Math.floor(resYr + 1e-9); }
    r.holdY = holdY; r.hold = sp; r.resYr = resYr;
    var isHouse = I.kind === 'house', isLand = I.kind === 'land' || I.kind === 'nonbiz';
    var TB = tableFor(I.saleDate); r.table = TB.y;
    r.gain = I.sale - sc.acq - sc.exp;
    var oneH = isHouse && !I.unreg && (I._as1h ? true : (I.count === 1 || (I.count === 2 && I.temp2)));      
    var ss = isHouse && !!I.sangsaeng;
    var resNeed = !!I.adjAcq && !ss && !I._resWaive && !(sc.acqDate && sc.acqDate < '2017-08-03'), resOK = resYr >= 2, resOKnt = resYr + (+I._resAdd || 0) >= 2;   
    var nrOK = !I.nonres || !!I.emig2y;
    var emigFree = !!I.nonres && !!I.emig2y;
    var ntOK = oneH && (I._ntFree || emigFree || (ntHY >= ntNeed && (!resNeed || resOKnt))) && !I._noNT && nrOK;   
    r.nt = { applicable: isHouse, one: oneH, holdOK: ntHY >= ntNeed, resNeed: resNeed, resOK: resOKnt, ok: ntOK, unreg: !!I.unreg, ss: ss };
    if (holdYR !== holdY) r.holdYR = holdYR;
    if (I._ntHoldFrom || I._ntNeedY || I._ntFree) { r.nt.holdY = ntHY; r.nt.need = ntNeed; if (I._ntFree) r.nt.free = true; }
    if (I.nonres) { r.nt.nonres = true; r.nt.emig2y = !!I.emig2y; if (emigFree) r.nt.emigFree = true; }   
    r.heavy = heavyInfo(I, holdY, ntOK, sc.acqDate);
    if (I._as1h && !ntOK && isHouse) { r.heavy = Object.assign({}, r.heavy, { why: (r.heavy.why || '') + ' · 13호(2주택 15호) 특례주택이지만 §154① 보유·거주 요건 미충족 → 13호 중과 제외 안 됨' }); r.nt.as1h = true; }
    else if (I._as1h && isHouse) r.nt.as1h = true;
    if (r.gain <= 0) {
      var W0 = Math.max(Math.round(+I.whole || 0), I.sale), HP0 = hiAt(I.saleDate);
      r.lossInc = r.gain < 0 ? (ntOK ? (W0 <= HP0 ? 0 : -mulDiv(-r.gain, W0 - HP0, W0)) : r.gain) : 0; r.whole = W0;
      if (r.lossInc < 0 && !I._lossK) { var LK = oneCore(Object.assign({}, I, { _lossK: true, _incCut: 0 }), Object.assign({}, sc, { acq: 0, exp: 0 })); r.lossK = (LK.rate && LK.rate.k) || 'b'; }r.loss = true; r.taxGain = 0; r.lt = { t: 0, pct: 0, amt: 0 }; r.income = 0; r.ded = 0; r.base = 0; r.cands = []; r.nat = 0; r.efile = 0; r.natPay = 0; r.loc = 0; r.total = 0; return r; }
    var W = (+I.whole > I.sale) ? Math.round(+I.whole) : I.sale; r.whole = W;
    var HP = hiAt(I.saleDate);   
    if (ntOK && W <= HP) { r.exempt = true; r.taxGain = 0; r.lt = { t: 0, pct: 0, amt: 0 }; r.income = 0; r.ded = 0; r.base = 0; r.cands = []; r.nat = 0; r.efile = 0; r.natPay = 0; r.loc = 0; r.total = 0; return r; }
    r.hi = ntOK; 
    r.taxGain = r.hi ? mulDiv(r.gain, W - HP, W) : r.gain;
    var lt, ltWhy = '', CVH = null;
    if (I.unreg) { lt = { t: 0, pct: 0 }; ltWhy = '미등기 양도 — 배제'; }
    else if (I.kind === 'bunyang') { lt = { t: 0, pct: 0 }; ltWhy = '분양권 — 공제 대상 아님'; }
    else if (I.kind === 'ipju') { lt = { t: 0, pct: 0 }; ltWhy = '조합원입주권 — 관리처분계획 인가 전 양도차익분만 공제 대상(미반영)'; }
    else if (rf(I) && I.kind === 'nonbiz' && I.saleDate >= '2028-01-01') { lt = { t: 0, pct: 0, reformNb: true }; ltWhy = '개정법 비사업용 토지 — 장기보유 소득공제 배제(소득세법 §95④3호 · 2028.1.1. 이후 양도 · 2026.12.22. 공포, 시행령 미정)'; }   
    else if (r.heavy.on) { lt = { t: 0, pct: 0 }; ltWhy = r.heavy.sp09 ? '조정대상지역 다주택(2009.3.16.~2012.12.31. 취득, 세율만 기본) — 배제(§95② 괄호, 재산세제과-477)' : '다주택 중과 주택 — 배제'; }
    else if (holdY < 3) { lt = { t: 0, pct: 0 }; ltWhy = '보유 3년 미만'; }
    else if ((CVH = cvHold(I, sc.acqDate)) && CVH.ok) { r.cv = CVH; lt = ltRate(CVH.hold, 0, false); ltWhy = (lt.pct ? '장기보유 소득공제(소득세법 §95③) · ' : '보유 3년 미만 · ') + CVH.why; }
    else if (rf(I) && isHouse && I.saleDate >= '2028-01-01') {
      lt = ltReform({ holdY: holdY, resYr: resYr, one: oneH && !I._noNT && !I.nonres, oneH: oneH, ss: ss, saleDate: I.saleDate, credit: I.resCredit, spSelf: !!I._self12, r2: I.r28 });
      ltWhy = lt.w;
    }
    else {
      var t2 = oneH && (resOK || ss || I.saleDate < '2020-01-01') && !I._noNT && !I.nonres;   
      lt = ltRateAt(holdY, resYf, t2, I.saleDate);
      if (t2 && lt.t === 2 && I._convHouse && I._convHouse > sc.acqDate && I._convHouse < I.saleDate && I.saleDate >= '2025-01-01') {   
        var cy0 = fullYears(sc.acqDate, I._convHouse), cy1 = fullYears(I._convHouse, I.saleDate), hp0 = CGT.lt1Pct(cy0), hp1 = ltRate(cy1, 0, true).hold, rcv = Math.min(resYf, cy1), hpS = Math.min(40, hp0 + hp1), rpS = rcv >= 2 ? ltRate(Math.max(3, cy1), rcv, true).res : 0;
        lt = { t: 2, hold: hpS, res: rpS, pct: hpS + rpS, conv: { y0: cy0, y1: cy1, p0: hp0, p1: hp1 } };
    }
      ltWhy = lt.conv ? '주택 외 건물을 주택으로 바꾼 1세대1주택(소득세법 §95⑤⑥ · 2025.1.1. 이후 양도) — 주택 아닌 기간 ' + lt.conv.y0 + '년 표1 ' + lt.conv.p0 + '% + 주택 기간 ' + lt.conv.y1 + '년 표2 보유 ' + lt.conv.p1 + '% = ' + lt.hold + '%(한도 40%) + 거주 ' + lt.res + '%' : lt.t === 2 ? (resOK ? '표2 1세대1주택(거주 2년 이상)' : '표2 1세대1주택(상생임대주택 — 거주요건 면제, 시행령 §155의3①, 서면-2022-부동산-3063 2023.05.15.)') : (I.nonres && oneH ? '표1 보유기간별(비거주자 — 표2 배제, 소득세법 §121② 단서)' : I.kind !== 'house' && rf(I) && I.saleDate >= '2028-01-01' ? '장기보유 소득공제 보유기간별(소득세법 §95③)' : '표1 보유기간별');
    }
    if (I.kind === 'nonbiz' && I._nbHist && I._nbHist.lt && !I.unreg) {   
      if (I._nbHist.lt === 'none') { lt = { t: 0, pct: 0 }; ltWhy = '비사업용 토지 2015.12.31. 이전 양도 — 장기보유특별공제 없음(책 707~709 · 옛 §95② 원문 미대조)'; }
      else if (I._nbHist.lt === '2016') { var h16 = fullYears(sc.acqDate > '2016-01-01' ? sc.acqDate : '2016-01-01', I.saleDate); lt = ltRateAt(h16, 0, false, I.saleDate); ltWhy = '비사업용 토지 2016년 양도 — 보유기간 2016.1.1.부터 기산 ' + h16 + '년(옛 §95④ 단서 · 책 707 · 옛 원문 미대조)'; }
    }
    lt.why = ltWhy; delete lt.w;
    if (I._ltHook && !I.unreg && I.kind !== 'bunyang' && I.kind !== 'ipju') { var LH = I._ltHook({ lt: lt, gain: r.gain, holdY: holdY, resY: resYf, oneH: oneH, saleDate: I.saleDate }); if (LH) { lt = LH; ltWhy = LH.why; } }   
    lt.full = lt.full != null ? lt.full : lt.pct ? Math.floor(r.gain * lt.pct / 100) : 0;
    lt.amt = r.hi ? mulDiv(lt.full, W - HP, W) : lt.full;
    if (lt.reform) ltCap(lt, I, I.sale, W);
    r.lt = lt;
    r.income = r.taxGain - lt.amt;
    if (+I._incCut > 0) { r.lossCut = Math.min(Math.max(0, r.income), Math.round(+I._incCut)); r.income -= r.lossCut; }   
    var bd = R.basicDed;
    if (rf(I) && isHouse && oneH && I.saleDate >= '2027-01-01' && resYr >= 10 && W <= 3000000000 && !I.related && !I.nonres && (r.bdDeem = I.count > 1 || !!I._as1h, !(r.bdDeem && I.bd1h === 'N'))) { bd = 25000000; if (I.coOwnNonSpouse && W > I.sale) bd = Math.max(R.basicDed, Math.floor(25000000 * I.sale / W)); r.bdReform = true; r.bdAmt = bd; }
    r.ded = I.unreg || I._noDed ? 0 : Math.min(bd, Math.max(0, r.income));
    r.base = Math.max(0, r.income - r.ded);
    var c = [], pre21 = I.saleDate < R.old21;
    if (I.kind === 'bunyang' && I.saleDate < R.old21) {   
      if (I.bunAdj && I.saleDate >= '2018-01-01') c.push({ n: '조정대상지역 분양권(2018.1.1.~2021.5.31. 양도 · 옛 §104①4호) 50%', flat: 50, k: 'f50' });
      else if (holdYR < 1) c.push({ n: '분양권(부동산 취득 권리) 보유 1년 미만(2021.5.31. 이전 양도)', flat: 50, k: 'f50' });
      else if (holdYR < 2) c.push({ n: '분양권(부동산 취득 권리) 보유 1년 이상 2년 미만(2021.5.31. 이전 양도)', flat: 40, k: 'f40' });
    }
    else if (I.kind === 'bunyang') c.push(holdYR < 1 ? { n: '분양권 1년 미만', flat: 70, k: 'f70' } : { n: '분양권 1년 이상', flat: 60, k: 'f60' });
    else if (isLand) {
      if (holdYR < 1) c.push({ n: '주택 외 토지·건물 보유 1년 미만', flat: CGT.shortPct(holdYR, 'land'), k: 'f' + CGT.shortPct(holdYR, 'land') });
      else if (holdYR < 2) c.push({ n: '주택 외 토지·건물 보유 1년 이상 2년 미만', flat: CGT.shortPct(holdYR, 'land'), k: 'f' + CGT.shortPct(holdYR, 'land') });
      if (holdYR < 2 && I.kind !== 'nonbiz') c.push({ n: '기본세율(§104①1호 — 단기세율과 큰 세액 · §104① 후단)', add: 0, k: 'b' });
      if (I.kind === 'nonbiz' && I._nbHist && I._nbHist.rate === 'b') c.push({ n: '비사업용 토지 — ' + I._nbHist.why, add: 0, k: 'b' });   
      else if (I.kind === 'nonbiz' && I._nbHist && I._nbHist.rate === 'f60') c.push({ n: '비사업용 토지 — ' + I._nbHist.why, flat: 60, k: 'f60' });
      else if (I.kind === 'nonbiz' && rf(I) && I.saleDate >= '2028-01-01') c.push({ n: '비사업용 토지(기본세율 + 20%p · 소득세법 §104①8호 개정 · 2028.1.1. 이후 양도 · 2026.12.22. 공포)', add: 20, k: 'nbR' });   
      else if (I.kind === 'nonbiz') c.push({ n: '비사업용 토지(기본세율 + 10%p · §104①8호)', add: 10, k: 'nb' });
      if (I.kind === 'nonbiz' && I._desig) c.push({ n: '지정지역 비사업용 토지(기본세율 + 20%p · §104④3호)', add: 20, k: 'nb20' });   
    }
    else if (pre21) { 
      if (holdYR < 1) c.push({ n: (isHouse ? '주택' : '조합원입주권') + ' 보유 1년 미만(2021.5.31. 이전 양도)', flat: 40, k: 'f40' });
    }
    else if (holdYR < 1) c.push({ n: (isHouse ? '주택' : '조합원입주권') + ' 보유 1년 미만', flat: CGT.shortPct(holdYR, 'house'), k: 'f' + CGT.shortPct(holdYR, 'house') });
    else if (holdYR < 2) c.push({ n: (isHouse ? '주택' : '조합원입주권') + ' 보유 1년 이상 2년 미만', flat: CGT.shortPct(holdYR, 'house'), k: 'f' + CGT.shortPct(holdYR, 'house') });
    if (r.heavy.on && !r.heavy.sp09) c.push({ n: '다주택 중과(기본세율 + ' + r.heavy.add + '%p)', add: r.heavy.add, k: 'h' + r.heavy.add });
    if (r.heavy.on && r.heavy.sp09) c.push({ n: '기본세율(2009.3.16.~2012.12.31. 취득 주택 — 중과 대신 · 부칙 §14①)', add: 0, k: 'b' });
    if (I.unreg) c.push({ n: '미등기 양도', flat: 70, k: 'f70' });
    if (!c.length) c.push({ n: '기본세율', add: 0, k: 'b' });
    if (I._rateHook && !I.unreg) c = I._rateHook(c) || c;   
    var best = null;
    c.forEach(function (x) { var t = taxOf(r.base, x, TB.t); x.nat = t.nat; x.loc = t.loc; x.pct = t.pct; x.dedAmt = t.ded; if (!best || x.nat > best.nat) best = x; });
    if (TB.y !== '2023년 이후') c.forEach(function (x) { if (!x.flat) x.n += ' · ' + TB.y + ' 세율표'; });
    best.pick = true; r.cands = c; r.rate = best;
    r.nat = best.nat;
    r.efile = I.efile ? Math.min(R.efile, r.nat) : 0;
    r.natPay = r.nat - r.efile;
    r.loc = best.loc;
    r.total = r.natPay + r.loc;
    return r;
  }
  function one(I, sc) {
    var r = oneCore(I, sc);
    var F = I.fake;
    if (!F || !F.on || !r.nt || !r.nt.ok || r.loss) return r;
    var alt = oneCore(Object.assign({}, I, { _noNT: true }), sc);
    var diff = Math.max(0, Math.round(+F.diff || 0));
    var add = Math.max(0, Math.min(alt.nat, diff, alt.nat - r.nat));
    r.fake = { altNat: alt.nat, diff: diff, add: add };
    if (add > 0) {
      r.nat += add;
      r.efile = I.efile ? Math.min(R.efile, r.nat) : 0;
      r.natPay = r.nat - r.efile;
      r.loc += Math.floor(add / 10);
      r.total = r.natPay + r.loc;
      if (r.exempt) { r.exempt = false; r.fakeOnly = true; }
    }
    return r;
  }
  function splitPay(pay) {
    if (pay <= 10000000) return null;
    var later = pay <= 20000000 ? pay - 10000000 : Math.floor(pay / 2);
    return { now: pay - later, later: later };
  }
  var KIND = { b: { add: 0, n: '기본세율' }, nb: { add: 10, n: '비사업용 토지(+10%p)' }, nb20: { add: 20, n: '지정지역 비사업용 토지(+20%p)' }, nbR: { add: 20, n: '비사업용 토지(+20%p · 개정법)' }, h15: { add: 15, n: '중과 +15%p(개정법)' }, h5: { add: 5, n: '중과 +5%p(개정법)' }, h10: { add: 10, n: '중과 +10%p' }, h20: { add: 20, n: '중과 +20%p' }, h30: { add: 30, n: '중과 +30%p' },
    f40: { flat: 40, n: '단일 40%' }, f50: { flat: 50, n: '단일 50%' }, f60: { flat: 60, n: '단일 60%' }, f70: { flat: 70, n: '단일 70%' } };
  function altK(v) { if (!v || v.loss || !v.rate || !/^f/.test(v.rate.k || '')) return undefined; var c = (v.cands || []).filter(function (z) { return /^(nb|h\d)/.test(z.k || ''); }).sort(function (a, b) { return (b.nat || 0) - (a.nat || 0); })[0]; return c ? c.k : undefined; }
  function multi(items, saleDate) {
    var TB = tableFor(saleDate);
    var L = items.map(function (x, i) { var v = Math.round(+x.income || 0); return Object.assign({ i: i }, x, { income0: v, income: v }); });
    L.filter(function (x) { return x.income < 0; }).forEach(function (lo) {
      var amt = -lo.income;
      var cut = function (grp) { var s = grp.reduce(function (a, x) { return a + x.income; }, 0); if (s <= 0 || amt <= 0) return; var take = Math.min(amt, s), done = 0;
        grp.forEach(function (x, j) { var c = j === grp.length - 1 ? take - done : Math.floor(take * x.income / s); c = Math.min(c, x.income); x.income -= c; x.lossCut = (x.lossCut || 0) + c; done += c; }); amt -= done; };
      cut(L.filter(function (x) { return x !== lo && x.income > 0 && (x.k || 'b') === (lo.k || 'b'); }));
      cut(L.filter(function (x) { return x !== lo && x.income > 0 && (x.k || 'b') !== (lo.k || 'b'); }));
      lo.lossUsed = -lo.income - amt; lo.lossLeft = amt; lo.income = 0;
    });
    var left = R.basicDed;
    L.slice().sort(function (a, b) { return (a.saleDate || '') < (b.saleDate || '') ? -1 : (a.saleDate || '') > (b.saleDate || '') ? 1 : a.i - b.i; })
      .forEach(function (x) { x.ded = x.unreg ? 0 : Math.min(left, x.income); left -= x.ded; });
    L.forEach(function (x) { if (x.bdExtra > 0 && !x.unreg) { var e = Math.min(x.bdExtra, Math.max(0, x.income - x.ded)); x.ded += e; x.dedExtra = e; } });
    L.forEach(function (x) { x.base = x.income - x.ded; });
    var sumBase = L.reduce(function (s, x) { return s + x.base; }, 0);
    var m1 = taxOf(sumBase, { add: 0 }, TB.t).nat;
    var G = {};
    L.forEach(function (x) { (G[x.k] = G[x.k] || []).push(x); });
    var m2 = 0, groups = [];
    Object.keys(G).forEach(function (k) {
      var b = G[k].reduce(function (s, x) { return s + x.base; }, 0), kk = KIND[k] || KIND.b;
      var t = taxOf(b, kk, TB.t).nat; m2 += t;
      groups.push({ k: k, n: kk.n, names: G[k].map(function (x) { return x.name; }), base: b, nat: t });
    });
    if (L.some(function (x) { return x.alt && x.alt !== x.k && x.base > 0; })) {
      var G3 = {}, m3 = 0, g3 = [];
      L.forEach(function (x) { var k = x.alt && x.base > 0 ? x.alt : x.k; (G3[k] = G3[k] || []).push(x); });
      Object.keys(G3).forEach(function (k) { var b = G3[k].reduce(function (s, x) { return s + x.base; }, 0), kk = KIND[k] || KIND.b, t = taxOf(b, kk, TB.t).nat; m3 += t; g3.push({ k: k, n: kk.n, names: G3[k].map(function (x) { return x.name; }), base: b, nat: t }); });
      if (m3 > m2) { m2 = m3; groups = g3; L.forEach(function (x) { if (x.alt && x.alt !== x.k && x.base > 0) { x.kSolo = x.k; x.k = x.alt; } }); }
    }
    var nat = Math.max(m1, m2);
    return { items: L, sumBase: sumBase, m1: m1, m2: m2, groups: groups, nat: nat, pick: m1 >= m2 ? 1 : 2, table: TB.y, sumInc: L.reduce(function (s, x) { return s + x.income; }, 0), sumDed: L.reduce(function (s, x) { return s + (x.ded || 0); }, 0) };
  }
  function calc0(I) {
    if (I && I.kind === 'ipju' && I.rd) return redevCalc(I);   
    I = Object.assign({}, I);
    ['sale', 'acq', 'exp'].forEach(function (k) { I[k] = Math.round(+I[k] || 0); });
    I.count = Math.max(1, Math.round(+I.count || 1));
    if (I.kind !== 'land') I.cvDate = null;
    var err = [];
    if (!I.acqDate || !I.saleDate) err.push('취득일, 양도일 입력 필요');
    else if (I.saleDate < I.acqDate) err.push('양도일이 취득일보다 앞섬');
    if (I.sale <= 0) err.push('양도가액 입력 필요');
    if (I.gift && I.gift.on && (!I.gift.acqDate || I.gift.acqDate > I.acqDate)) err.push('증여자 취득일 = 증여일 이전이어야 함');
    if (err.length) return { err: err };
    var SPJ = null;
    if (I.kind === 'house' && I.sp && I.sp.type) { SPJ = RD.special(I.sp, I.saleDate); I.temp2 = SPJ.ok; if (SPJ.ok && SPJ.free) I._ntFree = true; }
    var gPart = function (f, fe) { var g = I.gift; if (!g || !g.on) return { on: false }; var h = Object.assign({}, g), z = fe == null ? f : fe; ['acq', 'tax', 'depr', 'deemed', 'expOut'].forEach(function (k) { if (+g[k]) h[k] = Math.round(+g[k] * (k === 'acq' && g.conv ? f : z)); }); return h; };
    var gAB = function (J, B, g, lab) {
      var yrs = J.acqDate >= '2023-01-01' ? 10 : 5, within = addY(J.saleDate, -yrs) <= J.acqDate, gT = Math.round(+g.tax || 0), dp = Math.round(+g.depr || 0) + Math.round(+J._deprA || 0), ga = Math.round(+g.acq || 0), ex = Math.max(0, J.exp - Math.round(+g.expOut || 0));
      if (g.conv) { var dm = Math.round(+g.deemed || 0); ex = ga + dm >= ex ? dm : ex - ga; }   
      var gA = Math.max(0, ga - dp); gT = Math.min(gT, Math.max(0, J.sale - gA - ex));   
      var A = one(J, { label: lab, acq: gA, acqDate: g.acqDate, exp: ex + gT });
      var why, apply = false;
      if (!within) why = '증여일부터 ' + yrs + '년 지나 양도 — 대상 아님';
      else if (g.dead && (g.rel === 'spouse' || J.saleDate >= '2026-01-01')) why = '양도 당시 증여자 사망 — 배제(' + (g.rel === 'spouse' ? '배우자' : '직계존비속 · 2026.1.1. 이후 양도분(소득세법 부칙 제21221호 §7 · 원문 확인)') + ')';
      else if (A.nt.ok) why = '적용하면 1세대1주택 비과세(고가주택 포함) 대상이 됨 — 미적용(소득세법 §97의2②2호)';
      else if (A.natPay < B.natPay) why = '적용 세액이 미적용 세액보다 적음 — 미적용(소득세법 §97의2②3호)';
      else { apply = true; why = '양도일부터 소급 ' + yrs + '년 내 증여 — 적용'; }
      return { years: yrs, within: within, apply: apply, why: why, A: A, B: B };
    };
    var gOn = function (P, J, g, lab) { if (!g.on || !P.res) return; P.gift = gAB(J, P.res, g, '이월과세(증여자 취득 기준) — ' + lab); if (P.gift.apply) { P.res = P.gift.A; P.acq = P.res.acq; P.exp = P.res.exp; } };
    var OL = null, XO = I._outLand;
    if (I.kind === 'house' && XO && XO.xs > 0 && XO.xs < 1) {
      var ss = function (v) { return Math.round((+v || 0) * XO.xs); }, sa = function (v) { return Math.round((+v || 0) * XO.xa); };
      OL = Object.assign({}, XO, { sale: ss(I.sale), acq: sa(I.acq), exp: sa(I.exp) });
      var JO = Object.assign({}, I, { whole: 0, kind: XO.nonbiz ? 'nonbiz' : 'land', sale: OL.sale, acq: OL.acq, exp: OL.exp, adjSale: false, adjAcq: false, temp2: false, sangsaeng: false, fake: null, gift: { on: false }, landX: null, _mix: null, _outLand: null, sp: null, others: [] });
      if (XO.nonbiz && !JO._nbHist && typeof YS !== 'undefined' && YS.nbHist) { var NHo = YS.nbHist(JO); if (NHo) JO._nbHist = NHo; }
      I.sale -= OL.sale; I.acq -= OL.acq; I.exp -= OL.exp;
      if (+I.whole > 0) I.whole = Math.round(I.whole * (1 - XO.xs));   
      var gO = gPart(XO.xs, XO.xa); if (gO.on) { I.gift = gPart(1 - XO.xs, 1 - XO.xa); if (+I._deprA) { JO._deprA = Math.round(I._deprA * XO.xa); I._deprA -= JO._deprA; } }
      OL.J = JO; 
      OL.res = one(JO, { label: '주택 부수토지 밖 땅', acq: JO.acq, acqDate: I.acqDate, exp: JO.exp, rateFrom: I._rateFrom }); gOn(OL, JO, gO, '주택 부수토지 밖 땅');
    }
    var LX = null, X = I.landX;
    if (I.kind === 'house' && X && X.on) {
      var la = +X.landArea || 0, ba = +X.bldArea || 0, mu = +X.mult || 0, lp = Math.min(100, Math.max(0, +X.landPct || 0));
      var lim = ba * mu, over = la > lim && la > 0 ? (la - lim) / la : 0, x = over * lp / 100;
      LX = { landArea: la, bldArea: ba, mult: mu, landPct: lp, limit: lim, overArea: Math.max(0, la - lim), ratio: x };
      if (x > 0) {
        var sc = function (v) { return Math.round((+v || 0) * x); };
        LX.sale = sc(I.sale); LX.acq = sc(I.acq); LX.exp = sc(I.exp);
        var J = Object.assign({}, I, { whole: 0, kind: X.nonbiz ? 'nonbiz' : 'land', sale: LX.sale, acq: LX.acq, exp: LX.exp, adjSale: false, adjAcq: false, temp2: false, sangsaeng: false, fake: null, gift: { on: false }, landX: null });
        if (J.kind === 'nonbiz' && typeof YS !== 'undefined' && YS.nbHist) { var NHx = YS.nbHist(J); if (NHx) J._nbHist = NHx; }
        I.sale -= LX.sale; I.acq -= LX.acq; I.exp -= LX.exp;
        if (+I.whole > 0) I.whole = Math.round(I.whole * (1 - x));   
        var gL = gPart(x); if (gL.on) { I.gift = gPart(1 - x); if (+I._deprA) { J._deprA = Math.round(I._deprA * x); I._deprA -= J._deprA; } }
        LX.J = J; 
        LX.res = one(J, { label: '부수토지 배율 초과분', acq: J.acq, acqDate: I.acqDate, exp: J.exp, rateFrom: I._rateFrom }); gOn(LX, J, gL, '부수토지 배율 초과분');
      }
    }
    var NX = null, XA = I._nbArea;
    if (I.kind === 'land' && XA && XA.ratio > 0 && XA.ratio < 1) {
      var sn = function (v) { return Math.round((+v || 0) * XA.ratio); };
      NX = Object.assign({}, XA, { sale: sn(I.sale), acq: sn(I.acq), exp: sn(I.exp) });
      var JN = Object.assign({}, I, { whole: 0, kind: 'nonbiz', sale: NX.sale, acq: NX.acq, exp: NX.exp, fake: null, gift: { on: false }, landX: null, _nbArea: null, others: [] });
      I.sale -= NX.sale; I.acq -= NX.acq; I.exp -= NX.exp;
      var gN = gPart(XA.ratio); if (gN.on) { I.gift = gPart(1 - XA.ratio); if (+I._deprA) { JN._deprA = Math.round(I._deprA * XA.ratio); I._deprA -= JN._deprA; } }
      NX.J = JN; NX.res = one(JN, { label: '비사업용 면적 부분', acq: JN.acq, acqDate: I.acqDate, exp: JN.exp, rateFrom: I._rateFrom }); gOn(NX, JN, gN, '비사업용 면적 부분');
    }
    var MX = null, XM = I._mix;
    if (I.kind === 'house' && XM && XM.ratio > 0) {
      var sm = function (v) { return Math.round((+v || 0) * XM.ratio); };
      MX = Object.assign({}, XM, { sale: sm(I.sale), acq: sm(I.acq), exp: sm(I.exp) });
      var JM = Object.assign({}, I, { whole: 0, kind: 'land', sale: MX.sale, acq: MX.acq, exp: MX.exp, adjSale: false, adjAcq: false, temp2: false, sangsaeng: false, fake: null, gift: { on: false }, landX: null, _mix: null });
      I.sale -= MX.sale; I.acq -= MX.acq; I.exp -= MX.exp;
      if (+I.whole > 0) I.whole = Math.round(I.whole * (1 - XM.ratio));   
      var gM = gPart(XM.ratio); if (gM.on) { I.gift = gPart(1 - XM.ratio); if (+I._deprA) { JM._deprA = Math.round(I._deprA * XM.ratio); I._deprA -= JM._deprA; } }
      MX.J = JM; MX.res = one(JM, { label: '겸용주택 주택 외 부분', acq: JM.acq, acqDate: I.acqDate, exp: JM.exp, rateFrom: I._rateFrom }); gOn(MX, JM, gM, '겸용주택 주택 외 부분');
    }
    var B = one(I, { label: '증여받은 가액 기준', acq: I.acq, acqDate: I.acqDate, exp: I.exp, rateFrom: I._rateFrom });
    var out = { I: I, res: B, gift: null };
    if (I.gift && I.gift.on) {
      var AB = gAB(I, B, I.gift, '이월과세(증여자 취득 기준)'), A = AB.A, yrs = AB.years, within = AB.within, why = AB.why, apply = AB.apply;
      if (within && addY(I.saleDate, -yrs) === I.acqDate) why += ' · 증여일이 소급 ' + yrs + '년 기간의 마지막 날 — 하루 차이로 대상 여부가 바뀔 수 있음(기간 계산 [확인 필요])';
      out.gift = { years: yrs, within: within, apply: apply, why: why, A: A, B: B };
      if (apply) out.res = A;
    }
    out.landX = LX;
    if (OL) out.outLand = OL;
    if (MX) out.mixed = MX;
    if (NX) out.nbArea = NX;
    var others = (I.others || []).filter(function (o) { return o && +o.income !== 0 && isFinite(+o.income); });   
    if ((OL && OL.res) || (LX && LX.res) || (MX && MX.res) || (NX && NX.res) || others.length) {
      var r0 = out.res, lsI = function (v) { return v.loss ? (v.lossInc || 0) : (v.income || 0); }, lsK = function (v) { return v.loss ? (v.lossK || 'b') : ((v.rate && v.rate.k) || 'b'); };   
      var its = [{ name: '이 자산', saleDate: I.saleDate, income: lsI(r0), gain0: r0.gain, k: lsK(r0), alt: altK(r0), unreg: !!I.unreg, nat: r0.nat || 0, bdExtra: r0.bdReform ? Math.max(0, (r0.bdAmt || 0) - R.basicDed) : 0 }];
      [[OL, '주택 부수토지 밖 땅', 'outLand'], [LX, '부수토지 배율 초과분', 'landX'], [MX, '겸용주택 주택 외 부분', 'mixed'], [NX, '비사업용 면적 부분', 'nbArea']].forEach(function (x) { if (x[0] && x[0].res) its.push({ name: x[1], split: x[2], saleDate: I.saleDate, income: lsI(x[0].res), gain0: x[0].res.gain, k: lsK(x[0].res), alt: altK(x[0].res), unreg: !!I.unreg, nat: x[0].res.nat || 0 }); });
      others.forEach(function (o, i) { its.push({ name: o.name || ('다른 양도 ' + (i + 1)), saleDate: o.saleDate || I.saleDate, income: Math.round(+o.income || 0), k: o.k || 'b', unreg: !!o.unreg }); });
      var M = multi(its, I.saleDate);
      M.efile = I.efile ? Math.min(R.efile, M.nat) : 0;
      M.natPay = M.nat - M.efile; M.loc = Math.floor(M.nat / 10); M.total = M.natPay + M.loc;
      M.split = splitPay(M.natPay);
      out.multi = M;
    }
    out.split = splitPay(out.res.natPay || 0);
    if (SPJ) out.sp = SPJ;
    out.flags = flags(I, out);
    return out;
  }
  function flags(I, out) {
    var f = [], r = out.res;
    if (r && r.resCut) f.push('거주기간 ' + (Math.round(r.resCut.input * 10) / 10) + '년 입력, 보유기간(' + (Math.round(r.resCut.hold * 10) / 10) + '년) 내 거주만 인정 → 거주 ' + (Math.round(r.resCut.hold * 10) / 10) + '년으로 계산(소득세법 §95② 표2 「보유기간 중 거주기간」, 시행령 §159의4)');   
    if (I.nonres) f.push(I.emig2y ? '비거주자 양도 · 해외이주 2년 예외 — 비과세만 적용, 12억 초과분은 장기보유특별공제 표1만(소득세법 §121② 단서, 시행령 §180의2① 단서, §154①2호 나·다) · 이민 뒤 새로 산 주택, 상속·증여받은 주택은 예외 안 됨' : '비거주자 양도 — 1세대1주택 비과세, 장기보유특별공제 표2 없음(소득세법 §121② 단서, 시행령 §180의2①) · 법인 등이 사면 양도가액 10%와 양도차익 20% 중 적은 금액 원천징수(§156①5호)');
    if (I.saleDate < '2023-01-01') f.push('2023.1.1. 전 양도분 — ' + (r.table || '') + ' 기본세율표 적용(2021~2022년 표 = 「2026 세금절약 가이드 Ⅱ」 p.63, 2020년 이전은 최고 42%) · 옛 소득세법 §55① 원문은 미대조');
    if (I.saleDate < '2021-12-08' && I.kind === 'house') f.push('2021.12.8. 전 양도분 고가주택 기준 = 9억원(2008.10.7.~ · 그 전 6억원) (시행령 §156 옛 판 · 소득세법 부칙 제18578호 §7④ · 원문 확인)');
    if (I.saleDate < R.old21 && (I.kind === 'house' || I.kind === 'ipju')) f.push('2021.5.31. 이전 양도 주택·조합원입주권 : 1년 미만 40%, 1~2년 기본세율(「2026 세금절약 가이드 Ⅱ」 p.61 표) · 옛 소득세법 §104①2호, 3호 원문은 미대조');
    if (I.saleDate < R.old21 && I.kind === 'bunyang') f.push('2021.5.31. 이전 양도 분양권 : 조정대상지역(2018.1.1. 이후 양도) 50%, 그 밖 1년 미만 50%·1~2년 40%·2년 이상 기본세율(옛 §104①1~4호 · 책 53 · 옛 원문 미대조 [확인 필요])');
    if (I.saleDate < R.heavy18 && I.kind === 'house') f.push('2018.4.1. 전 양도분 — 다주택 중과(2018.4.1.~) 시작 전이라 그때 세율표·단기세율이 지금과 달라 이 계산기는 참고용(그때 법 원문 확인 [확인 필요])');   
    if (r.heavy && r.heavy.old) f.push('2018.4.1.~2021.5.31. 양도 다주택 중과 가산율(+10%p, +20%p)은 옛 §104⑦ 원문, 그때 중과 제외 주택 범위는 미대조');
    if (r.heavy && r.heavy.sp09) f.push('2009.3.16.~2012.12.31. 취득 주택 특례 : 재산세제과-1422(2023.12.26.)는 회신일 이후 결정·경정분부터 적용 · 취득일(잔금청산일) 증빙 확인');
    if (r.nt && r.nt.ss) f.push('상생임대주택 요건(직전 임대 1년 6개월 이상, 2021.12.20.~2026.12.31. 체결 상생임대차 임대료 5% 이내 인상, 2년 이상 임대, 임대 종료일부터 1년과 2029.12.31. 중 빠른 날까지 양도, 특례적용신고서 제출) 서류로 확인(시행령 §155의3①, ⑤)');
    if (I.kind === 'land' && I.cvDate) { var CV1 = cvHold(I, r.acqDate); if (CV1 && !CV1.ok) f.push('주택에서 비주택으로 용도변경 : 보유기간 특례(소득세법 §95⑪)는 2027.1.1. 이후 용도변경 + 2028.1.1. 이후 양도분 한정(부칙 §12) → 취득일부터 보유기간 산정'); else if (!CV1) f.push('용도변경일이 취득일부터 양도일까지의 기간 밖 → 보유기간 특례 미적용'); }
    if (I.kind === 'nonbiz') f.push('비사업용 토지 해당 여부(소득세법 §104의3, 시행령 §168의6~§168의14 기간 기준) 확인 · 지정지역이면 10%p 더 가산(§104④3호, 이 계산 미반영)');
    if (I.kind === 'land') f.push('주택 외 토지·건물 : 비사업용 토지면 「비사업용 토지」 탭으로 다시 계산');
    if (out.landX && out.landX.ratio > 0) f.push('부수토지 배율 초과분 = 초과 면적 비율 × 토지가액 비율로 양도가액, 취득가액, 필요경비를 나눔(실제 안분 기준 — 감정가액, 기준시가 비율 등 — 확인 필요) · 초과분은 비사업용 토지일 수 있음(§104의3) · 고가주택 12억원 판정 금액은 확인 필요 · 2022.1.1. 전 양도분은 수도권 주거·상업·공업지역 배율이 5배였음');
    if (r.fake) f.push('허위계약서 : 비과세 적용 전 산출세액 ' + r.fake.altNat.toLocaleString('ko-KR') + '원, 차액 ' + r.fake.diff.toLocaleString('ko-KR') + '원 중 적은 금액만큼 비과세 배제(소득세법 §91②1호)');
    if (out.multi) f.push('같은 해 여러 건 : 기본공제는 먼저 양도한 자산부터(§103②) · 감면소득이 있으면 감면 외 소득에서 먼저 공제(이 계산 미반영) · 각 자산의 세율 구분은 입력값 그대로');
    var sp = (out.multi ? out.multi.split : out.split);
    if (sp) f.push('분할납부 가능 : 납부기한 지난 뒤 2개월 안에 ' + sp.later.toLocaleString('ko-KR') + '원까지(소득세법 §112, 시행령 §175)');
    if (geOf(I) !== R.graceEnd && I.kind === 'house') f.push('가정 : 중과 한시 배제 종료일 = ' + geTxt(geOf(I)) + '(입력 · 현행 시행령 §167의10①12의2호 가목 = 2026.5.9.) — 연장이 정해지기 전에는 현행 날짜로 신고');   
    if (I.transit) f.push('경과규정 : 2026.5.9.까지 토지거래허가 신청 → 허가 → 매매계약·계약금 수령 → 2026.9.9.(2025.10.16. 조정대상지역 지정 지역 2026.11.9.)까지 양도, 허가 비대상은 2026.5.9.까지 계약금 수령 + 계약일부터 4개월(같은 지역 6개월) 내 양도 · 서류로 확인(시행령 §167의10①12의2호 나·다목)');
    if (out.sp) { f.push((out.sp.ok ? '✓ ' : '✗ ') + out.sp.law + ' 특례 ' + (out.sp.ok ? '충족 — 1세대1주택으로 봄' : '미충족') + (out.sp.free ? ' · 보유·거주기간 제한 없음' : '') + ' · 특례적용신고서(§156의2⑫, §156의3⑨) 제출' + (I.count !== 2 ? ' · ⚠ 주택 수 칸 ' + I.count + ' — 특례는 주택 수 2(주택 + 입주권·분양권)일 때만 1주택으로 봄' : '')); if (out.sp.post) f.push(out.sp.post.why); }
    else if (I.temp2) f.push('일시적 2주택 등 특례 요건(종전주택 취득 1년 이상 지난 뒤 신규 취득, 신규 취득일부터 3년 내 종전주택 양도 등) 충족 여부 확인(시행령 §155①)');
    if (r.heavy && r.heavy.on) f.push('주택 수에서 빼는 주택, 중과 제외 주택(장기임대주택, 지방 기준시가 3억원 이하 등)이 있으면 중과가 아닐 수 있음' + (I.region ? '' : ' · 소재지·기준시가 칸을 넣으면 지방 3억원 이하, 기준시가 1억원 이하는 자동 판정'));
    if (r.heavy && r.heavy.auto) f.push('중과 제외 자동 판정 : ' + r.heavy.why + ' · 소재지(읍·면, 광역시 군 여부), 양도 당시 기준시가, 정비구역 여부를 서류로 확인');
    if (rf(I) && I.saleDate >= '2027-01-01') f.push('개정법 적용(소득세법·조특법 개정 = 2026.12.22. 공포, 시행령 미공포 · 양도일 기준) : 중과 한시 완화(2027·2028 양도, 보유 2년 이상 · 2026.5.10.~12.31. 양도는 2027년 신고 때), 기본공제 2,500만원(2027~, 10년 거주 30억원 이하 1주택), 장기거주 소득공제(2028~), 비사업용 토지 +20%p·장특 배제(2028~), 거주기간 인정(2028~ · 주거이전 최장 4년, 어린이집, 공사기간 50%) · 감면 §71의3 고령자 등 이주, §97의11 매입임대 아파트, §30의8 제3자 사업승계 = 감면 칸 · 납세자별 연간 공제 한도(10억원, 2028년 20억원) = 같은 해 다른 양도분 장기거주 소득공제 입력 시 반영(다른 양도분 우선 차감 · 시행령 미공포 [확인 필요]) · 보유기간 요건, 공사 범위 등 시행령 미공포 사항 = 공포 후 재검토 대상');
    else if (!rf(I) && rfSet(I) && I.saleDate >= '2026-05-10') f.push('⚠ 현행법(종전) 비교 계산 : 2026.12.22. 공포 개정법 미반영 금액');
    if (I.kind === 'bunyang' && rf(I) && I.saleDate >= '2027-01-01') f.push('공공주택 현물보상 분양권(도심공공주택복합사업 등에 기존주택을 넘기고 받은 권리)이면 조합원입주권으로 보아 §89①4호 1세대1주택 비과세 적용(조특 대안 §97의12 신설 · ' + TGs + ' · 대상 사업·기준일 = 시행령 미정) → 재개발·재건축 입주권 계산(원조합원)으로 다시 계산 [확인 필요]');
    if (I.kind === 'ipju') f.push('원조합원 입주권 : 관리처분계획 인가 전 양도차익분 장기보유특별공제, 청산금 안분은 반영하지 않음(시행령 §166)');
    if (r.hi) f.push('공동소유 : 고가주택 12억원 기준 = 주택 전체 양도가액으로 판정, 안분 후 지분별 배분');
    [['mixed', '겸용주택 주택 외 부분'], ['outLand', '주택 부수토지 밖 땅'], ['landX', '부수토지 배율 초과분'], ['nbArea', '비사업용 면적 부분']].forEach(function (k) { var P = out[k[0]], g = P && P.gift; if (g) f.push('이월과세 — ' + k[1] + ' : ' + g.why + ' · 산출세액 적용 ' + g.A.nat.toLocaleString('ko-KR') + '원 / 미적용 ' + g.B.nat.toLocaleString('ko-KR') + '원 · 배제 사유(§97의2②)는 부분마다 따로 봄 [확인 필요]'); });
    if (out.gift && !out.gift.apply && out.gift.within && !(I.gift && I.gift.dead)) f.push('이월과세 미적용 시 증여 후 우회양도 부당행위계산(소득세법 §101②) 해당 여부 별도 확인');
    if (r.ded > 0) f.push('양도소득 기본공제 250만원은 같은 해 다른 부동산 등 양도와 합쳐 연 1회(소득세법 §103①)');
    if (I.kind === 'house' && I.adjAcq && r.nt.one && !r.nt.resOK && !r.nt.ss) f.push('취득 당시 조정대상지역 거주요건 면제 사유(공고 전 계약, 상생임대주택 등) 해당 여부 확인(시행령 §154①5호, §155의3)');
    var s = r.hold;
    if (s && (s.m === 11 || (s.m === 0))) f.push('보유기간이 연 단위 경계 근처(' + s.y + '년 ' + s.m + '개월) — 잔금청산일, 등기접수일 중 빠른 날 다시 확인');
    f.push('끝수 : 원 미만 버림 · 지방소득세는 지방자치단체 조례로 표준세율 50% 범위 가감 가능(지방세법 §103의3④)');
    return f;
  }
  var fl = function (x) { return Math.floor(x + 1e-7); };
  var BK = {};
  BK.land1990 = function (q) {
    var den = (q.g908 + q.gPrev) / 2; if (den > q.g908) den = q.g908;
    var ratio = q.gAcq / den; if (q.same && ratio > 1) ratio = 1;
    var per = (q.same && q.gAcq / den >= 1) ? q.pub : fl(q.pub * q.gAcq / den);
    return { den: den, ratio: ratio, perM2: per, std: q.area ? fl(per * q.area) : null };
  };
  BK.bldg = function (q) {
    var per = Math.floor(q.price * (q.struct / 100) * (q.use / 100) * (q.loc / 100) * q.resid * (q.adj || 1) / 1000 + 1e-7) * 1000;
    return { perRaw: q.price * (q.struct / 100) * (q.use / 100) * (q.loc / 100) * q.resid * (q.adj || 1), perM2: per, std: fl(per * (q.area || 0) * (q.rate || 1)) };
  };
  BK.ratio = function (base, num, den) {
    var a = [].concat(num).reduce(function (s, x) { return s + x; }, 0), b = [].concat(den).reduce(function (s, x) { return s + x; }, 0);
    return fl(base * a / b);
  };
  BK.areaStd = function (items) { return items.reduce(function (s, x) { return s + fl(x[0] * x[1]); }, 0); };
  BK.interp = function (q) { return fl(q.acq + (q.hi - q.lo) * q.months / q.period); };
  BK.ppi = function (std, ppiAcq, ppiBase) { return fl(std * ppiAcq / ppiBase); };
  BK.stdAt = function (list, date) { var v = null; list.slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (x) { if (x[0] <= date) v = x[1]; }); return v; };
  BK.convAcq = function (sale, stdAcq, stdSale) { return fl(sale * stdAcq / stdSale); };
  BK.convExpense = function (q) {
    var ded = fl(q.stdAcq * (q.rate == null ? 0.03 : q.rate)), a = q.convAcq + ded, b = (q.capex || 0) + (q.sellExp || 0);
    return { deemed: ded, convWay: a, actualWay: b, expense: Math.max(a, b), pick: a >= b ? 'conv' : 'actual' };
  };
  BK.hwanji = function (right, given) { return { dec: Math.max(0, right - given), inc: Math.max(0, given - right) }; };
  BK.hwanjiStd = function (q) { var a = q.pre84 ? q.rightArea : q.acqArea; return { acqArea: a, acq: fl(a * q.unitAcq), sale: fl(q.saleArea * q.unitSale) }; };
  BK.fifo = function (lots, qty) {
    var out = [], left = qty;
    lots.slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (x) { if (left > 0) { var u = Math.min(left, x[1]); out.push([x[0], u]); left -= u; } });
    return out;
  };
  BK.unfair = function (q) {
    var rel = q.related !== false, d = q.price - q.fmv, o = {};
    o.diff = d;
    if (q.corp) { o.bonus = Math.max(0, q.fmv - q.price); o.buyerAcq = q.price + o.bonus; o.corpSale = q.price + o.bonus; return o; }
    if (d > 0) {
      var th = rel ? Math.min(q.fmv * 0.3, 300000000) : 300000000, hit = rel ? d >= th : d >= q.fmv * 0.3;
      o.giftDed = th; o.gift = hit ? Math.max(0, d - th) : 0; o.sellerTransfer = q.price - o.gift;
    }
    var th2 = Math.min(fl(q.fmv * 0.05), 300000000);
    o.unfairBuy = rel && d > 0 && d >= th2; o.buyerAcq = o.unfairBuy ? q.fmv : q.price;
    o.unfairSell = rel && d < 0 && -d >= th2; o.sellerTransferUnfair = o.unfairSell ? q.fmv : q.price;
    return o;
  };
  BK.detour = function (q) {
    var dt = q.donorTax, base = null;
    if (dt == null) {
      var tot = q.incomes.reduce(function (s, x) { return s + x; }, 0); base = Math.max(0, tot - R.basicDed);
      var all = taxOf(base, { add: 0 }, tableFor(q.saleDate).t).nat; dt = fl(all * q.target / tot); q._all = all;
    }
    var sum = q.giftTax + q.doneeTax;
    return { base: base, donorTax: dt, sum: sum, unfair: dt > sum ? 1 : 0, allTax: q._all };
  };
  BK.bondLoss = function (q) { var a = q.face - q.bankPrice, b = q.face - (q.dealerPrice == null ? q.bankPrice : q.dealerPrice); return { bank: a, dealer: b, allowed: Math.min(a, b) }; };
  BK.giftTaxShare = function (q) { var v = fl(q.tax * q.part / q.total); return { share: v, allowed: q.gain != null ? Math.min(v, q.gain) : v }; };
  BK.burdenCarry = function (q) {
    var r = q.debt / q.gift, sb = fl(q.sale * r), sg = q.sale - sb;
    var aB = fl(q.gift * r), aG = fl(q.donorAcq * (1 - r));
    return { ratio: r, burdenGain: sb - aB, giftGain: sg - aG, total: sb - aB + sg - aG, wrongCarry: q.sale - q.donorAcq };
  };
  BK.redev = function (q) {
    var o = { sale: q.sale }, saleDate = q.saleDate, R3 = q.res || null;
    var pre = q.value - q.acq - (q.exp || 0);                       
    var W = +q.hiBase > 0 ? Math.round(+q.hiBase) : q.sale; o.hiBase = W;
    var HP = hiAt(saleDate), hiR = q.exempt && W > HP ? function (g) { return mulDiv(g, W - HP, W); } : function (g) { return g; };
    o.hiPct = q.exempt && W > HP ? (W - HP) / W : 1;
    if (q.exempt && W <= HP) {   
      var F0 = BK.redev(Object.assign({}, q, { exempt: false })); F0.exemptAll = true; F0.nat = 0; F0.ltAmt = 0; F0.hiPct = 1; return F0;
    }
    var rp = R3 ? (+R3.pre || 0) : 0, rm = R3 ? (+R3.mid || 0) : 0, rn = R3 ? (+R3.nw || 0) : 0;
    var RF = !!q.rf28 && saleDate >= '2028-01-01', CR = q.credit || null;
    function LR(hold, resJ, resR, t2) {
      if (RF) { var Lr = ltReform({ holdY: hold, resYr: resR, resJ: resJ, one: !!t2, saleDate: saleDate, credit: CR, r2: q.r28 }); Lr.t2want = !!t2; Lr.t2ok = Lr.t === 2; return Lr; }
      var ok = !!t2 && (!R3 || saleDate < '2020-01-01' || resJ >= 2);
      var L = ltRateAt(hold, ok ? Math.floor(resR + 1e-9) : 0, ok, saleDate);
      L.t2want = !!t2; L.t2ok = ok; return L;
    }
    var t2 = !!q.table2, pt = q.prevType || 'house';
    o.lts = [];   
    function part(n, g, from, to, resJ, resR, tt, oth) {
      var h = fullYears(from, to), L = oth && RF ? ltRateAt(h, 0, false, saleDate) : LR(h, resJ, resR, tt), a = g > 0 ? fl(g * L.pct / 100) : 0;   
      if (g < 0) o.lossPart = (o.lossPart || []).concat([n]);
      o.lts.push({ n: n, gain: g, from: from, to: to, hold: h, pct: L.pct, t: L.t, hp: L.hold, rp: L.res, amt: a, t2want: L.t2want, t2ok: L.t2ok, reform: !!L.reform, why: L.w || '', r2alt: L.r2alt, credit: L.credit }); return a;
    }
    function preRight(n, g) {
      if (!RF || pt === 'house') return part(n, g, q.acqDate, q.apprDate, rp + rm, rp, t2);
      if (pt !== 'mixed') return part(n + ' 주택 외 자산분', g, q.acqDate, q.apprDate, 0, 0, false, true);
      var hp0 = Math.max(0, Math.min(100, +q.housePct || 0)) / 100, gh = fl(g * hp0);
      return part(n + ' 중 주택분', gh, q.acqDate, q.apprDate, rp + rm, rp, t2) + part(n + ' 중 주택 외 자산분', g - gh, q.acqDate, q.apprDate, 0, 0, false, true);
    }
    if (q.mode === 'recv') {
      o.cashGain = fl(pre * q.cash / q.value);                         
      o.oldGain = fl(pre * (q.value - q.cash) / q.value);
      o.rightGain = q.sale - (q.value - q.cash) - (q.rexp || 0);
      o.expense = (q.rexp || 0) + fl((q.exp || 0) * (q.value - q.cash) / q.value);
      o.gain = o.oldGain + o.rightGain;
      o.taxGain = hiR(o.gain);
      if (q.sell === 'house') {   
        o.ltAmt = part('전체 양도차익(종전 취득일~양도일 통산)', o.taxGain, q.acqDate, saleDate, rp + rm + rn, rp + rm + rn, t2);
        o.ltPct = o.lts[0].pct;
      } else {
        o.ltAmt = preRight('관리처분계획인가 전 양도차익(× (권리가액 − 청산금) ÷ 권리가액)', hiR(o.oldGain)); o.ltPct = o.lts[0].pct;
      }
    } else if (q.sell === 'right') {
      o.oldGain = pre; o.rightGain = q.sale - (q.value + q.cash) - (q.rexp || 0);
      o.expense = (q.rexp || 0) + (q.exp || 0);
      o.gain = o.oldGain + o.rightGain; o.taxGain = hiR(o.gain);
      o.ltAmt = preRight('관리처분계획인가 전 양도차익', hiR(o.oldGain)); o.ltPct = o.lts[0].pct;
    } else {
      var post = q.sale - q.value - q.cash - (q.rexp || 0);
      o.preGain = pre; o.postGain = post;
      o.postOld = fl(post * q.value / (q.value + q.cash)); o.postCash = post - o.postOld;
      o.oldGain = pre + o.postOld; o.cashGain = o.postCash;
      o.expense = (q.exp || 0) + (q.rexp || 0) + q.cash;
      o.gain = o.oldGain + o.cashGain;
      var cFrom = q.cashDate || q.apprDate;
      o.oldHi = hiR(pre) + hiR(o.postOld); o.cashHi = hiR(o.postCash); o.preHi = hiR(pre); o.postOldHi = hiR(o.postOld);
      var LI = q.landInc, landG = 0;
      if (LI && +LI.std > 0 && o.postCash > 0) { landG = fl(o.postCash * LI.std / (+LI.std + (+LI.bld || 0))); o.landPart = landG; }
      var cashB = o.postCash - landG;
      var rn2 = rn, t2c = t2 && (!R3 || saleDate < '2020-01-01' || rn >= 2);   
      if (t2 && pt !== 'house') {
        var hp = pt === 'mixed' ? Math.max(0, Math.min(100, +q.housePct || 0)) / 100 : 0;
        var preH = fl(o.preHi * hp), preS = o.preHi - preH, poH = fl(o.postOldHi * hp), poS = o.postOldHi - poH;
        var aS = 0;
        if (pt === 'land') {   
          var h1 = fullYears(q.acqDate, saleDate), L1 = ltRateAt(h1, 0, false, saleDate), L2 = LR(fullYears(q.apprDate, saleDate), rn, rn, t2);
          var useT1 = L1.pct >= L2.pct;
          aS = useT1 ? part('인가 전 차익(나대지 · 표1 취득일~양도일)', preS, q.acqDate, saleDate, 0, 0, false, true) : part('인가 전 차익(나대지 · 표2 인가일~양도일)', preS, q.apprDate, saleDate, rn, rn, t2);
        } else aS = part('인가 전 차익 중 상가분(표1 · 취득일~인가일)', preS, q.acqDate, q.apprDate, 0, 0, false, true);
        aS += part('인가 후 차익 중 기존 상가·토지 상응분(표2 · 인가일~양도일)', poS, q.apprDate, saleDate, rn, rn, t2);
        if (preH + poH > 0) aS += part('기존건물분 중 주택분(표2 · 취득일~양도일)', preH + poH, q.acqDate, saleDate, rp + rm + rn, rp + rm + rn, t2);
        o.ltOld = aS; o.ltPctOld = null;
      } else {
        o.ltOld = part('기존건물분 양도차익(인가 전 + 인가 후 × 권리가액 비율)', o.oldHi, q.acqDate, saleDate, rp + rm + rn, rp + rm + rn, t2); o.ltPctOld = o.lts[o.lts.length - 1].pct;
      }
      o.ltCash = part('청산금납부분 양도차익' + (landG ? '(대지 증가분 뺀 것)' : ''), hiR(cashB), cFrom, saleDate, rn2, rn2, t2c); o.ltPctCash = o.lts[o.lts.length - 1].pct;
      if (landG) {
        var lf = LI.rule === 'B' && LI.doneDate ? LI.doneDate : cFrom;
        o.ltLand = part('청산금납부분 중 대지 증가분(' + (LI.rule === 'B' ? 'B 사용승인일' : 'A 인가일') + '부터)', hiR(landG), lf, saleDate, rn2, rn2, t2c);
        o.ltCash += o.ltLand;
      }
      o.ltAmt = o.ltOld + o.ltCash; o.taxGain = o.oldHi + o.cashHi;
    }
    o.acqShown = q.sale - o.gain - o.expense;                         
    o.income = o.taxGain - o.ltAmt; o.ded = Math.min(R.basicDed, Math.max(0, o.income)); o.base = Math.max(0, o.income - o.ded);
    var T = tableFor(saleDate); o.table = T.y; o.nat = taxOf(o.base, { add: 0 }, T.t).nat;
    o.credit = q.credit ? BK.presetCredit(o.nat, saleDate).credit : 0; o.natPay = o.nat - o.credit; o.loc = fl(o.natPay / 10); o.total = o.natPay + o.loc;
    o.total10 = Math.floor(o.natPay / 10) * 10 + Math.floor(o.loc / 10) * 10;   
    return o;
  };
  BK.redevCash = function (q) {
    var o = { sale: q.cash }, saleDate = q.saleDate, R3 = q.res || null;
    o.ratio = q.cash / q.value;
    o.acqPart = fl(q.acq * q.cash / q.value); o.expPart = fl((q.exp || 0) * q.cash / q.value);
    o.expense = o.expPart + (q.rexp || 0);
    o.gain = q.cash - o.acqPart - o.expense;
    var W = +q.hiBase > 0 ? Math.round(+q.hiBase) : q.value; o.hiBase = W;
    var HP = hiAt(saleDate);
    if (q.exempt && W <= HP) { o.exemptAll = true; o.nat = 0; return o; }
    o.hiPct = q.exempt && W > HP ? (W - HP) / W : 1;
    o.taxGain = q.exempt && W > HP ? mulDiv(o.gain, W - HP, W) : o.gain;
    var rr = R3 ? (+R3.pre || 0) + (+R3.mid || 0) : 0, h = fullYears(q.acqDate, saleDate);
    var ok = !!q.table2 && (!R3 || saleDate < '2020-01-01' || rr >= 2), L = ltRateAt(h, ok ? Math.floor(rr + 1e-9) : 0, ok, saleDate);
    if (q.rf28 && saleDate >= '2028-01-01' && (q.prevType || 'house') === 'house') { L = ltReform({ holdY: h, resYr: rr, one: !!q.table2, saleDate: saleDate, credit: q.credit, r2: q.r28 }); ok = L.t === 2; }
    o.ltAmt = fl(Math.max(0, o.taxGain) * L.pct / 100); o.ltPct = L.pct;
    o.lts = [{ n: '청산금 양도차익(종전 취득일~청산금 양도일)', gain: o.taxGain, from: q.acqDate, to: saleDate, hold: h, pct: L.pct, t: L.t, hp: L.hold, rp: L.res, amt: o.ltAmt, t2want: !!q.table2, t2ok: ok, reform: !!L.reform, why: L.w || '', r2alt: L.r2alt, credit: L.credit }];
    o.income = o.taxGain - o.ltAmt; o.ded = Math.min(R.basicDed, Math.max(0, o.income)); o.base = Math.max(0, o.income - o.ded);
    var T = tableFor(saleDate); o.table = T.y; o.nat = taxOf(o.base, { add: 0 }, T.t).nat; o.natPay = o.nat; o.loc = fl(o.nat / 10); o.total = o.natPay + o.loc;
    o.total10 = Math.floor(o.natPay / 10) * 10 + Math.floor(o.loc / 10) * 10;
    return o;
  };
  BK.presetCredit = function (nat, saleDate) {
    if (saleDate < '2010-01-01') return { rate: 10, credit: fl(nat / 10) };
    if (saleDate < '2011-01-01') { var cap = fl(taxOf(46000000, { add: 0 }, R.basic10).nat * 5 / 100); return { rate: 5, cap: cap, credit: Math.min(fl(nat * 5 / 100), cap) }; }
    return { rate: 0, credit: 0 };
  };
  BK.presetCreditBase = function (base, saleDate) { return BK.presetCredit(taxOf(base, { add: 0 }, tableFor(saleDate).t).nat, saleDate); };
  BK.lossOffset = function (groups) {
    var G = {}; groups.forEach(function (g) { (G[g.k] = G[g.k] || { k: g.k, rate: g.rate, income: 0 }).income += g.income; });
    var L = Object.keys(G).map(function (k) { return G[k]; });
    var loss = L.filter(function (x) { return x.income < 0; }).reduce(function (s, x) { return s + x.income; }, 0);
    var pos = L.filter(function (x) { return x.income > 0; }), sp = pos.reduce(function (s, x) { return s + x.income; }, 0);
    var out = {};
    L.forEach(function (x) {
      var a = x.income > 0 ? fl(-loss * x.income / sp) : 0, net = x.income > 0 ? x.income - a : 0;
      out[x.k] = { first: x.income, alloc: -a, net: net, tax: x.rate != null ? fl(net * x.rate / 100) : null };
    });
    return out;
  };
  function lastDay(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function wkShift(s) { 
    if (typeof YS === 'object' && YS.dueShift) return YS.dueShift(s, '');
    var d = new Date(s + 'T00:00:00Z'), w = d.getUTCDay(); if (w === 6) d.setUTCDate(d.getUTCDate() + 2); else if (w === 0) d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  }
  function monthEndPlus(y, m, k) { var mm = m + k, yy = y + Math.floor((mm - 1) / 12); mm = ((mm - 1) % 12) + 1; return yy + '-' + pad(mm) + '-' + pad(lastDay(yy, mm)); }
  BK.presetDue = function (saleDate, kind) {
    var y = +saleDate.slice(0, 4), m = +saleDate.slice(5, 7), endM = m;
    if (kind === 'stock') endM = saleDate >= '2018-01-01' ? (m <= 6 ? 6 : 12) : Math.ceil(m / 3) * 3;
    return wkShift(monthEndPlus(y, endM, 2));
  };
  BK.addDue = function (date) { return monthEndPlus(+date.slice(0, 4), +date.slice(5, 7), 2); };
  BK.lateFile = function (q) {
    var rate = q.rate == null ? 0.2 : q.rate, sd = q.items[q.items.length - 1].saleDate, T = tableFor(sd).t, left = R.basicDed;
    var its = q.items.map(function (x) { var d = Math.min(left, x.income); left -= d; var b = x.income - d; return { income: x.income, base: b, nat: taxOf(b, { add: 0 }, T).nat }; });
    var sumInc = its.reduce(function (s, x) { return s + x.income; }, 0), sumBase = Math.max(0, sumInc - R.basicDed), all = taxOf(sumBase, { add: 0 }, T).nat;
    var sumNat = its.reduce(function (s, x) { return s + x.nat; }, 0);
    its.forEach(function (x) { x.pen = q.preFiled ? 0 : fl(x.nat * rate); x.pay = x.nat + x.pen; });
    var finPen = fl((all - sumNat) * rate), preDone = its.reduce(function (s, x) { return s + x.pay; }, 0);
    return { items: its, sumBase: sumBase, all: all, finPen: finPen, penTotal: its.reduce(function (s, x) { return s + x.pen; }, 0) + finPen, prePaid: preDone, finPay: all + finPen + its.reduce(function (s, x) { return s + x.pen; }, 0) - preDone };
  };
  BK.fakeReduce = function (cut, diff) { var x = Math.min(cut, diff); return { cutOff: x, final: cut - x }; };
  BK.newHouse5y = function (q) { var e = q.exempt5y != null ? q.exempt5y : fl(q.income * (q.std5 - q.stdAcq) / (q.stdSale - q.stdAcq)); return { exempt: e, taxable: q.income - e }; };
  BK.mixedLand = function (q) {
    var all = q.house > q.other, foot = q.house + q.other;
    var land = all ? q.land : fl(q.land * q.house / foot), cap = (all ? foot : q.house) * q.mult;
    return { allHouse: all ? 1 : 0, houseLand: land, exemptArea: Math.min(land, cap) };
  };
  BK.houseLandUnclear = function (q) { var a = Math.min(q.land, q.floor * (q.mult || 10)); return { houseLand: a, rest: q.land - a }; };
  BK.mixedUseLand = function (q) {
    var r1 = function (x) { return q.round ? Math.round(x * 10) / 10 : x; };
    var hl = r1(q.land * q.houseArea / q.total), sl = r1(q.land - hl), foot = r1(q.floor * q.houseArea / q.total), cap = r1(foot * q.mult);
    return { houseLand: hl, shopLand: sl, houseFoot: foot, houseCap: cap, houseNonbiz: r1(hl - cap), shopCap: q.shopFloor * (q.shopMult || q.mult), shopOver: r1(sl - q.shopFloor * (q.shopMult || q.mult)) };
  };
  BK.bareLand = function (area, cap) { cap = cap || 660; return { biz: Math.min(area, cap), nonbiz: Math.max(0, area - cap) }; };
  BK.ranch = function (q) {
    var o = { over: 0, items: {} };
    Object.keys(q.per).forEach(function (k) { var s = q.heads * q.per[k], d = q.actual[k] - s; o.items[k] = { std: s, diff: d }; if (d > 0) o.over += d; });
    return o;
  };
  BK.revenueRatio = function (q) {
    var cur = q.rev / q.land, two = q.prevRev != null ? (q.rev + q.prevRev) / (q.land + q.prevLand) : null;
    var r = two == null ? cur : Math.max(cur, two);
    return { cur: cur * 100, two: two == null ? null : two * 100, ratio: r * 100, biz: r * 100 >= q.std ? 1 : 0 };
  };
  BK.revAnnual = function (rev, days, yearDays) { return fl(rev * (yearDays || 365) / days); };
  function dDiff(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000); }
  BK.nonbiz = function (q) {
    var total = dDiff(q.acq, q.sale), hy = fullYears(q.acq, q.sale);
    var inWin = function (from) { return q.nonbiz.reduce(function (s, p) { var a = p[0] > from ? p[0] : from, b = p[1] < q.sale ? p[1] : q.sale; return s + Math.max(0, dDiff(a, b)); }, 0); };
    var all = inWin(q.acq), y5 = addY(q.sale, -5), y3 = addY(q.sale, -3), n5 = inWin(y5 > q.acq ? y5 : q.acq), n3 = inWin(y3 > q.acq ? y3 : q.acq);
    var d2 = dDiff(addY(q.sale, -2), q.sale), d1 = dDiff(addY(q.sale, -1), q.sale);
    var c40 = all > total * (q.ratio != null ? q.ratio : 0.4), ok;   
    if (hy >= 5) ok = n5 > d2 && n3 > d1 && c40;
    else if (hy >= 3) ok = all > dDiff(addY(q.acq, 3), q.sale) && n3 > d1 && c40;
    else ok = (hy >= 2 ? all > dDiff(addY(q.acq, 2), q.sale) : true) && c40;
    return { totalDays: total, nonbizDays: all, bizDays: total - all, nonbizPct: all / total * 100, bizPct: (total - all) / total * 100, last5: n5, last3: n3, holdY: hy, nonbiz: ok ? 1 : 0 };
  };
  function addD(s, n) { var t = new Date(s + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  var RD = {};
  RD.BIZ = { redev: '재개발사업(도정법)', rebuild: '재건축사업(도정법)', small_rebuild: '소규모재건축사업(소규모주택정비법)', garo: '가로주택정비사업(소규모주택정비법)',
    jayul: '자율주택정비사업(소규모주택정비법)', small_redev: '소규모재개발사업(소규모주택정비법)', env: '주거환경개선사업', private: '임의재건축(정비법 밖)' };
  RD.small = function (b) { return b === 'small_rebuild' || b === 'garo' || b === 'jayul' || b === 'small_redev'; };
  RD.isRight = function (b) { return b !== 'env' && b !== 'private'; };
  RD.convDate = function (d) {
    var b = d.biz || 'rebuild', o = { cfm: [] };
    if (RD.small(b)) { o.date = d.implDate || d.apprDate; o.basis = '사업시행계획인가일(소규모주택정비법 §29 · 소득세법 §89①4호)'; }
    else if (b === 'rebuild' && d.planDate && d.planDate <= '2003-06-29') { o.date = d.planDate; o.basis = '사업계획승인일(2003.6.29. 이전 · 옛 주택건설촉진법 · 서면4팀-562)'; o.cfm.push('2003.6.29. 이전 사업계획승인 재건축 권리변환일 = 책·예규 기준(부칙 원문 미대조)'); }
    else if (b === 'rebuild' && d.implDate && d.implDate >= '2003-06-30' && d.implDate <= '2005-05-30') { o.date = d.implDate; o.basis = '사업시행인가일(2003.6.30.~2005.5.30. 재건축)';
      o.cfm.push('⚠ 2003.6.30.~2005.5.30. 사업시행인가 재건축 : 인가 전 취득 기존주택이 입주권인지(예규·고법) 주택인지(조심2025전3077) 다툼 — 책은 대법 계류 중'); }
    else { o.date = d.apprDate; o.basis = '관리처분계획인가일(최초 인가일 · 경미한 변경은 최초, 무효·취소 뒤 재인가는 새 인가일 — 사전법령해석재산2020-612)'; }
    o.judge = d.demoDate && o.date && d.demoDate < o.date ? d.demoDate : o.date;
    return o;
  };
  RD.countIncl = function (q) {
    if (q.type === 'bun') {
      var a = q.acqDate || '', b = q.acqAlt || '', A = a >= '2021-01-01', B = b ? b >= '2021-01-01' : A;
      return { incl: A, alt: B !== A ? B : null, why: (A ? '산입' : '산입 안 함') + ' — 2021.1.1. 이후 취득 분양권만 주택 수 포함(소득세법 §88 10호 · 부칙) · 취득일 = 분양계약일(대법 2024두54560, 2026.03.12)' + (B !== A ? ' · ⚠ 청약당첨일(예규) 기준이면 ' + (B ? '산입' : '산입 안 함') : ''), cfm: true };
    }
    var bz = q.biz || 'rebuild', d = q.rightAcq || '';
    if (!RD.isRight(bz)) return { incl: false, why: RD.BIZ[bz] + ' — 조합원입주권 아님(소득세법 §88 9호) · 주택 수 판정은 실제 건물 상태로', cfm: true };
    if (bz === 'redev' || bz === 'rebuild') return { incl: d >= '2006-01-01', why: (d >= '2006-01-01' ? '산입' : '산입 안 함') + ' — 2006.1.1. 이후 관리처분계획인가로 취득한 입주권부터 주택 수 포함(소득세법 부칙 제7837호 §12① · 원문 확인)', cfm: true };
    if (bz === 'small_rebuild') return { incl: d >= '2018-02-09', why: (d >= '2018-02-09' ? '산입' : '산입 안 함') + ' — 소규모재건축 2018.2.9. 이후 인가분부터(책 · 부칙 원문 미대조)', cfm: true };
    return { incl: d >= '2022-01-01', why: (d >= '2022-01-01' ? '산입' : '산입 안 함') + ' — 자율·가로·소규모재개발 2022.1.1. 이후 취득분부터(소득세법 부칙 제18578호 §7① 「시행 이후 취득하는 조합원입주권」 · 그 조 시행일 2022.1.1.은 책 · 확인 필요)', cfm: true };
  };
  function stepOK(L, t, ok, why) { L.push({ t: t, ok: ok, why: why || '' }); return ok; }
  RD.rightExempt = function (p) {
    var L = [], ok = true;
    ok = stepOK(L, '양도일 현재 거주자', !p.nonres, p.nonres ? '비거주자 — 비과세 없음(§121②)' : '') && ok;
    ok = stepOK(L, '조합원입주권 해당 사업', RD.isRight(p.biz), RD.BIZ[p.biz] || '') && ok;
    ok = stepOK(L, '원조합원(권리변환일 현재 기존주택 소유)', p.origin === 'orig', p.origin === 'orig' ? '' : '승계 입주권 — §89①4호 괄호 요건 없음') && ok;
    ok = stepOK(L, '종전부동산 = 주택', p.prevType === 'house', p.prevType === 'house' ? '' : '상가·나대지·겸용(주택 외 > 주택)은 주택 부분만 또는 대상 아님 [확인 필요]') && ok;
    ok = stepOK(L, '권리변환일 현재 1세대1주택', !!p.prevOne, '') && ok;
    var hEnd = (+p.resMid > 0 && p.demoDate && p.demoDate > p.judgeDate) ? p.demoDate : p.judgeDate, hy = fullYears(p.acqDate, hEnd);
    ok = stepOK(L, '기존주택 보유 2년 이상', hy >= 2, '취득일 ~ ' + hEnd + (hEnd !== p.judgeDate ? '(인가 후 멸실 전 거주 포함)' : '') + ' ' + hy + '년') && ok;
    var rr = (+p.resPre || 0) + (+p.resMid || 0);
    if (p.prevAdj) ok = stepOK(L, '거주 2년 이상(취득 당시 조정대상지역)', rr >= 2, '종전주택 거주 ' + rr.toFixed(1) + '년(인가 후 멸실 전 포함)') && ok;
    if (p.pair11 === 'first') ok = stepOK(L, '1+1 입주권·2주택→1입주권', false, '먼저 양도하는 것 = 과세(같은 날 양도 = 먼저 양도로 보는 1개 과세 · 책 170~173쪽, 사전법령해석재산2017-528)') && ok;
    ok = stepOK(L, '다른 조합원입주권 없음', !(+p.otherRights > 0), '') && ok;
    var bunBlock = +p.bun > 0 && !(p.bunAcq && p.bunAcq < '2022-01-01');
    if (+p.bun > 0) ok = stepOK(L, '분양권 없음', !bunBlock, bunBlock ? '2022.1.1. 이후 취득 분양권 보유 — 비과세 불가' : '2021.12.31. 이전 취득 분양권 — 분양권 요건 미적용(소득세법 부칙 제18578호 §7③ 「2022.1.1. 이후 취득 분양권」 · 원문 확인)') && ok;
    var oh = +p.otherHouses || 0, mok, mwhy;
    if (oh === 0) { mok = true; mwhy = '가목 — 다른 주택 없음'; }
    else if (oh === 1) { var lim = p.otherHouseAcq ? addY(p.otherHouseAcq, 3) : ''; mok = !!p.naReason || (!!lim && p.saleDate <= lim);
      mwhy = '나목 — 1주택 취득일부터 3년 이내 양도' + (lim ? '(기한 ' + lim + ')' : '(그 주택 취득일 입력 필요)') + (p.naReason ? ' · 3년 넘었으나 소령 §155 사유' : ''); }
    else { mok = false; mwhy = '다른 주택 2채 이상'; }
    ok = stepOK(L, '양도일 현재 보유 물건(§89①4호 가·나목)', mok, mwhy) && ok;
    return { ok: ok, steps: L, holdY: hy, res: rr };
  };
  RD.houseExempt = function (p) {
    var L = [], ok = true;
    ok = stepOK(L, '양도일 현재 거주자', !p.nonres || !!p.emig2y, p.nonres ? (p.emig2y ? '해외이주 2년 예외 — 비과세만(표2 없음)' : '비거주자 — 비과세 없음') : '') && ok;
    ok = stepOK(L, '1세대1주택', !!p.one, p.oneWhy || '') && ok;
    ok = stepOK(L, '미등기 아님', !p.unreg, '') && ok;
    if (p.free) { stepOK(L, '보유·거주기간', true, '대체주택 특례 — 보유·거주기간 제한 없음(소령 §156의2⑤ 후단)'); return { ok: ok, steps: L, holdY: null, res: null }; }
    if (p.nonres && p.emig2y) { stepOK(L, '보유·거주기간', true, '해외이주·국외 취학·근무 출국 2년 안 양도 — 보유·거주기간 제한 없음(소령 §154① 단서 2호 나·다목)'); return { ok: ok, steps: L, holdY: null, res: null }; }   
    var hy = fullYears(p.holdFrom, p.holdTo);
    ok = stepOK(L, '보유 2년 이상', hy >= 2, p.holdFrom + ' ~ ' + p.holdTo + ' ' + hy + '년' + (p.holdNote ? ' · ' + p.holdNote : '')) && ok;
    if (p.resNeed) ok = stepOK(L, '거주 2년 이상(취득 당시 조정대상지역)', p.res >= 2, '거주 ' + p.res.toFixed(1) + '년' + (p.resNote ? ' · ' + p.resNote : '')) && ok;
    return { ok: ok, steps: L, holdY: hy, res: p.res };
  };
  RD.special = function (sp, saleDate) {
    var L = [], ok = true, T = sp.type, isB = T === 'b2' || T === 'b3';
    var nm = isB ? '분양권' : '조합원입주권', free = false, post = null;
    function one(rAcq) {
      var L2 = [], k = true;
      if (T !== 'r5') {
        var y1 = sp.oldAcq ? addY(sp.oldAcq, 1) : '';
        k = stepOK(L2, '종전주택 취득일부터 1년 이상 지난 뒤 ' + nm + ' 취득', !!sp.waive1y || (!!y1 && !!rAcq && rAcq >= y1), sp.waive1y ? '소령 §154①1호·2호가목·3호 사유 — 1년 요건 없음' : (y1 ? nm + ' 취득일 ' + (rAcq || '?') + ' · 기준 ' + y1 + ' 이후' : '종전주택 취득일 입력 필요')) && k;
      }
      if (T === 'r3' || T === 'b2') {
        var y3 = rAcq ? addY(rAcq, 3) : '';
        k = stepOK(L2, nm + ' 취득일부터 3년 이내 종전주택 양도', !!sp.late3y || (!!y3 && saleDate <= y3), sp.late3y ? '3년 넘었으나 재정경제부령 부득이 사유' : (y3 ? '기한 ' + y3 + ' · 양도일 ' + saleDate : nm + ' 취득일 입력 필요')) && k;
      }
      if (T === 'r4' || T === 'b3') {
        var y3b = rAcq ? addY(rAcq, 3) : '';
        if (y3b && saleDate <= y3b) stepOK(L2, '참고', true, '3년 이내 양도 — ' + (T === 'r4' ? '§156의2③' : '§156의3②') + '(일시적) 요건도 확인');
      }
      return { ok: k, steps: L2 };
    }
    if (T === 'r5') {
      ok = stepOK(L, '원조합원 · 1주택 세대가 그 주택 재개발·재건축 시행기간 거주 목적', !!sp.origOne, '대체주택 취득일 현재 1주택(기획재정부 2023.10.23. 해석 · 책) · 원조합원만') && ok;
      ok = stepOK(L, '사업시행인가일 이후 대체주택 취득', !!sp.implDate && !!sp.altAcq && sp.altAcq >= sp.implDate, '인가일 ' + (sp.implDate || '?') + ' · 대체주택 취득일 ' + (sp.altAcq || '?')) && ok;
      ok = stepOK(L, '대체주택 1년 이상 거주', (+sp.altRes || 0) >= 1, '거주 ' + (+sp.altRes || 0).toFixed(1) + '년') && ok;
      free = true;
    } else {
      var A = one(sp.rAcq); L = L.concat(A.steps); ok = A.ok;
      if (isB && sp.rAcqAlt && sp.rAcqAlt !== sp.rAcq) { var B = one(sp.rAcqAlt); post = { altOk: B.ok, why: '⚠ 분양권 취득일 : 기본 = 분양계약일 ' + sp.rAcq + '(대법 2024두54560 · 주택 수 판정 판결) → ' + (ok ? '충족' : '미충족') + ' / 청약당첨일 ' + sp.rAcqAlt + '(예규) → ' + (B.ok ? '충족' : '미충족') + (B.ok !== ok ? ' — 결론이 갈림 [확인 필요]' : '') }; }
    }
    if (T === 'r4' || T === 'b3' || T === 'r5') {
      var dn = sp.doneDate || '';
      var c2 = !dn || saleDate <= addY(dn, 3);
      ok = stepOK(L, '신축주택 완성 전 또는 완성 후 3년 이내 ' + (T === 'r5' ? '대체주택' : '종전주택') + ' 양도', c2, dn ? '완성일 ' + dn + ' · 기한 ' + addY(dn, 3) : '완성 전 양도') && ok;
      var mv = sp.moveDate || '', c3 = !!sp.stay1y && (!mv || !dn || mv <= addY(dn, 3));
      ok = stepOK(L, '완성 후 3년 이내 세대전원 이사 + 1년 이상 계속 거주' + (T === 'r5' ? '(취학·근무 국외 출국 예외)' : ''), c3, (mv ? '이사일 ' + mv : '이사 예정') + ' · 못 지키면 사유 발생 달 말일부터 2개월 이내 신고·납부(소령 ' + (isB ? '§156의3⑩' : '§156의2⑬') + ')') && ok;
    }
    var law = { r3: '소령 §156의2③', r4: '소령 §156의2④', r5: '소령 §156의2⑤', b2: '소령 §156의3②', b3: '소령 §156의3③' }[T] || '';
    return { type: T, law: law, ok: ok, free: free, steps: L, post: post };
  };
  function rdCands(kindR, holdY, saleDate, heavy, unreg, base) {
    var TB = tableFor(saleDate), c = [], nm = kindR === 'house' ? '주택' : '조합원입주권';
    if (saleDate < R.old21) { if (holdY < 1) c.push({ n: nm + ' 보유 1년 미만(2021.5.31. 이전 양도)', flat: 40, k: 'f40' }); }
    else if (holdY < 1) c.push({ n: nm + ' 보유 1년 미만', flat: CGT.shortPct(holdY, 'house'), k: 'f' + CGT.shortPct(holdY, 'house') });
    else if (holdY < 2) c.push({ n: nm + ' 보유 1년 이상 2년 미만', flat: CGT.shortPct(holdY, 'house'), k: 'f' + CGT.shortPct(holdY, 'house') });
    if (heavy && heavy.on && !heavy.sp09) c.push({ n: '다주택 중과(기본세율 + ' + heavy.add + '%p)', add: heavy.add, k: 'h' + heavy.add });
    if (heavy && heavy.on && heavy.sp09) c.push({ n: '기본세율(2009.3.16.~2012.12.31. 취득 주택 — 부칙 §14①)', add: 0, k: 'b' });
    if (unreg) c.push({ n: '미등기 양도', flat: 70, k: 'f70' });
    if (!c.length) c.push({ n: '기본세율', add: 0, k: 'b' });
    var best = null;
    c.forEach(function (x) { var t = taxOf(base, x, TB.t); x.nat = t.nat; x.loc = t.loc; x.pct = t.pct; x.dedAmt = t.ded; if (!best || x.nat > best.nat) best = x; });
    if (TB.y !== '2023년 이후') c.forEach(function (x) { if (!x.flat) x.n += ' · ' + TB.y + ' 세율표'; });
    best.pick = true; return { cands: c, best: best, table: TB.y };
  }
  function redevCalc(I0) {
    var I = Object.assign({}, I0), d = Object.assign({}, I.rd || {}), F = [], err = [], cf = [];
    ['sale', 'acq', 'exp'].forEach(function (k) { I[k] = Math.round(+I[k] || 0); });
    I.count = Math.max(1, Math.round(+I.count || 1));
    var Mn = function (v) { return Math.round(+v || 0); };   
    var obj = d.obj || 'right', biz = d.biz || 'rebuild', pt = d.prevType || 'house';
    var value = Mn(d.value), cash = Mn(d.cash), rexp = Mn(d.rexp), ct = d.cashType || 'none';
    if (ct === 'none') cash = 0;
    var CV = RD.convDate(d), conv = CV.date;
    if (!conv) err.push('권리변환일 입력 필요 — 관리처분계획인가일(소규모 = 사업시행계획인가일)');
    if (!I.acqDate) err.push('종전부동산 취득일 입력 필요');
    var origin = d.origin === 'orig' || d.origin === 'succ' ? d.origin : (I.acqDate && conv && I.acqDate < conv ? 'orig' : 'succ');
    if (obj === 'cash') { if (d.xferDate) I.saleDate = addD(d.xferDate, 1); if (ct !== 'recv') err.push('지급받은 청산금 양도 = 청산금 「지급받음」 + 금액 입력 필요'); }
    if (!I.saleDate) err.push('양도일 입력 필요');
    if (obj === 'cashout') {
      var cd = d.clearDate || I.saleDate, before = !conv || cd < conv;
      F.push('현금청산 : 청산 확정 ' + cd + (before ? ' — 관리처분계획인가 전 → 종전부동산(주택) 양도로 계산' : ' — 관리처분계획인가 후 → 조합원입주권 양도로 계산') + ' · 양도시기 = 대금청산일(소송이면 종결 방식별 · 사전법규재산2022-660·-659) · 조정대상지역 2년 미만 보유여도 현금청산 소송은 소령 §155 사유(§89①4호 나목) [확인 필요]');
      if (before) {
        var J0 = Object.assign({}, I, { kind: 'house', rd: null, _noPassed: true, resY: Math.floor((+d.resPre || 0) + (+d.resMid || 0)), resM: Math.min(11, Math.round((((+d.resPre || 0) + (+d.resMid || 0)) % 1) * 12)) });
        var o0 = calc(J0); if (o0.err) return o0;
        o0.flags = F.concat(o0.flags); o0.rd = { obj: 'cashout', asHouse: true, conv: CV, origin: origin };
        if (d.s77 && d.s77.on) s77apply(o0.res, d, I, o0.flags);
        return o0;
      }
      obj = 'right';
    }
    if (obj !== 'cash' && I.sale <= 0) err.push('양도가액 입력 필요');
    if (origin === 'orig' && value <= 0) err.push('권리가액(종전자산 평가액 × 비례율) 입력 필요');
    if (origin === 'orig' && ct === 'recv' && value > 0 && cash >= value) err.push('받은 청산금이 권리가액 이상 — 받은 청산금 = 권리가액 − 조합원 분양가라 권리가액보다 작아야 함');   
    if (obj !== 'cash' && conv && I.saleDate && conv > I.saleDate) err.push('권리변환일(' + conv + ')이 양도일보다 늦음 — 양도일에는 아직 조합원입주권이 아님(종전 주택·토지 양도로 따로 계산)');
    if (origin === 'orig' && conv && I.acqDate && I.acqDate > conv) err.push('원조합원인데 종전부동산 취득일(' + I.acqDate + ')이 권리변환일(' + conv + ')보다 늦음 — 권리변환일 뒤에 샀으면 승계조합원');
    if (origin === 'orig' && obj === 'house' && !d.doneDate) F.push('신축 준공(사용승인)일을 넣으면 신축 거주·완성일 판정이 정확해짐');
    if (err.length) return { err: err };
    var sale = I.sale;
    if (ct === 'refund') { sale += Mn(d.refund); cash = 0; F.push('입주권 + 분담금 환급예정액 일괄양도 : 양도가액 = 매매대금 + 환급예정액 ' + Mn(d.refund).toLocaleString('ko-KR') + '원, 양도시기 = 잔금청산일, 고가 판정 = 둘의 합(조심2023서3442 2023.05.08, 심사양도2024-27 2024.08.14 · 책 213~215쪽 · 원문 미대조)'); }
    var acq = I.acq, exp = I.exp, cvInfo = null;
    if (d.conv && d.conv.on && origin === 'orig') {
      var sa = Mn(d.conv.stdAcq), sb = Mn(d.conv.stdAppr);
      if (sa > 0 && sb > 0 && value > 0) { acq = BK.convAcq(value, sa, sb); exp = fl(sa * 0.03); cvInfo = { acq: acq, deemed: exp, stdAcq: sa, stdAppr: sb };
        F.push('취득가액 환산 = 권리가액 × 취득일 기준시가 ÷ 권리변환일 기준시가(소령 §166③) · 인가 전 차익 필요경비 = 개산공제 3%(소령 §163⑥ · 미등기 0.3%), 인가 후는 실제 경비(사전법령해석재산2015-436) · 환산가액 가산세(§114의2 · 건물 신축·증축 5년 내)는 미반영'); }
      else F.push('취득가액 모름 : 취득일·권리변환일 기준시가를 모두 넣어야 환산함 — 지금은 입력 취득가액으로 계산');
    }
    var bdn = d.burden && d.burden.on && Mn(d.burden.giftVal) > 0 && Mn(d.burden.debt) > 0 ? { gv: Mn(d.burden.giftVal), debt: Math.min(Mn(d.burden.debt), Mn(d.burden.giftVal)) } : null;
    var hiBase = Mn(d.hiBase);
    if (bdn) {
      var br = bdn.debt / bdn.gv, sc = function (x) { return fl(x * br); };
      sale = bdn.debt; acq = sc(acq); exp = sc(exp); value = sc(value); cash = sc(cash); rexp = sc(rexp); if (!hiBase) hiBase = bdn.gv; bdn.ratio = br;
      F.push('부담부증여 : 양도가액 = 인수 채무 ' + bdn.debt.toLocaleString('ko-KR') + '원 · 취득가액·권리가액·청산금·경비 = × 채무 ÷ 증여가액(' + (br * 100).toFixed(2) + '%) · 고가 판정 = 증여가액 전체 · 증여 부분은 증여세(채무 = 인수 이주비·중도금 대출·미납 분담금 · 심사양도2008-176, 책 64쪽 · 원문 미대조)');
    }
    var rs = { pre: +d.resPre || 0, mid: +d.resMid || 0, nw: +d.resNew || 0 };
    var res = { kind: 'ipju', label: '재개발·재건축', sale: sale, acqDate: I.acqDate, rd: true }, J = null, oneH = I.count === 1 || (I.count === 2 && !!I.temp2);
    var spJ = null;
    if (I.sp && I.sp.type && (obj === 'house' || obj === 'cash')) { spJ = RD.special(I.sp, I.saleDate); oneH = I.count === 1 || (I.count === 2 && spJ.ok); }
    if (obj === 'right') {
      J = RD.rightExempt({ nonres: I.nonres, biz: biz, origin: origin, prevType: pt, prevOne: d.prevOne !== false, judgeDate: CV.judge, demoDate: d.demoDate, acqDate: I.acqDate,
        resPre: rs.pre, resMid: rs.mid, prevAdj: !!d.prevAdj, pair11: d.pair11, otherRights: d.otherRights, bun: d.bun, bunAcq: d.bunAcq, otherHouses: d.otherHouses, otherHouseAcq: d.otherHouseAcq, naReason: d.naReason, saleDate: I.saleDate });
    } else if (obj === 'house') {
      var hf = origin === 'orig' && pt === 'house' ? I.acqDate : (d.doneDate || I.acqDate);
      var rsum = origin === 'orig' ? (pt === 'house' ? rs.pre + rs.mid + rs.nw : rs.nw) : rs.nw;
      J = RD.houseExempt({ nonres: I.nonres, emig2y: I.emig2y, one: oneH, oneWhy: I.count === 1 ? '주택 수 1' : (I.count === 2 && (spJ ? spJ.ok : I.temp2) ? '특례로 1주택 간주' : '주택 수 ' + I.count), unreg: I.unreg, free: !!(spJ && spJ.ok && spJ.free),
        holdFrom: hf, holdTo: I.saleDate, holdNote: origin === 'orig' ? (pt === 'house' ? '종전주택 + 공사기간 + 신축 통산(집행기준 89-154-26)' : '종전 상가·나대지 — 주택 보유는 사용승인일부터로 봄 [확인 필요]') : '승계조합원 — 신축 사용승인일 등부터',
        resNeed: !!I.adjAcq && !I.sangsaeng, res: rsum, resNote: origin === 'orig' && pt === 'house' ? '종전(인가 후 멸실 전 포함) + 신축 · 공사기간 제외' : '신축 거주만' });
    } else {
      var hEnd = (rs.mid > 0 && d.demoDate && d.demoDate > CV.judge) ? d.demoDate : CV.judge;
      J = RD.houseExempt({ nonres: I.nonres, emig2y: I.emig2y, one: oneH, oneWhy: '청산금 양도일 현재 주택 수 ' + I.count + '(신축 포함)', unreg: false, holdFrom: I.acqDate, holdTo: hEnd,
        holdNote: '종전 취득일 ~ 권리변환일(+ 인가 후 멸실 전 거주) · 기획재정부 재산세제과-62(2014.01.21)', resNeed: !!I.adjAcq, res: rs.pre + rs.mid, resNote: '종전주택(인가 후 멸실 전 포함)' });
      if (pt !== 'house') { J.ok = false; J.steps.push({ t: '종전부동산 = 주택', ok: false, why: '상가·나대지 청산금 — 1세대1주택 비과세 대상 아님' }); }
      if (origin !== 'orig') { J.ok = false; J.steps.push({ t: '원조합원', ok: false, why: '승계조합원 청산금 — 비과세 판정 불가(책 208~213쪽, 참고용)' }); }
    }
    var exempt = !!(J && J.ok);
    if (I._rdNoEx) exempt = false;   
    var t2 = exempt && !I.nonres;   
    res.nt = { ok: exempt, steps: J ? J.steps : [] };
    var o, kindR = obj === 'right' ? 'ipju' : 'house', rf28 = rf(I) && I.saleDate >= '2028-01-01', cr28 = !rf28 || !I.resCredit ? null : obj === 'house' ? I.resCredit : Object.assign({}, I.resCredit, { redev: 0 });
    if (origin === 'succ' && obj !== 'cash') {
      var g = sale - acq - exp - rexp, W2 = hiBase || sale, HP2 = hiAt(I.saleDate);
      o = { sale: sale, gain: g, expense: exp + rexp, acqShown: acq };
      if (exempt && W2 <= HP2) o.exemptAll = true;
      else {
        o.hiBase = W2; o.hiPct = exempt && W2 > HP2 ? (W2 - HP2) / W2 : 1;
        o.taxGain = exempt && W2 > HP2 ? mulDiv(g, W2 - HP2, W2) : g;
        if (obj === 'right') { o.ltAmt = 0; o.lts = [{ n: '승계 조합원입주권 — 장기보유특별공제 없음(소득세법 §95② 괄호 「조합원으로부터 취득한 것은 제외」)', gain: o.taxGain, hold: 0, pct: 0, amt: 0 }]; }
        else { var hf2 = d.doneDate || I.acqDate, h2 = fullYears(hf2, I.saleDate), ok2 = t2 && (I.saleDate < '2020-01-01' || rs.nw >= 2), L2 = rf28 ? ltReform({ holdY: h2, resYr: rs.nw, one: t2, saleDate: I.saleDate, credit: cr28, r2: I.r28 }) : ltRateAt(h2, ok2 ? Math.floor(rs.nw + 1e-9) : 0, ok2, I.saleDate); if (rf28) ok2 = L2.t === 2;
          o.ltAmt = fl(Math.max(0, o.taxGain) * L2.pct / 100); o.lts = [{ n: '승계조합원 신축주택(사용승인일 등 ~ 양도일)', gain: o.taxGain, from: hf2, to: I.saleDate, hold: h2, pct: L2.pct, t: L2.t, hp: L2.hold, rp: L2.res, amt: o.ltAmt, t2want: t2, t2ok: ok2, reform: !!L2.reform, why: L2.w || '', r2alt: L2.r2alt, credit: L2.credit }]; }
      }
      F.push('승계조합원 : 취득가액 = 승계 대가(프리미엄 포함) + 낸 분담금 + 취득세 등 · ' + (obj === 'house' ? '신축 취득일 = 사용승인서 교부일·임시사용승인일·사실상 사용일 중 빠른 날(소령 §162①4호 · ⚠ 잔금청산일 대안 — 책 c2)' : '세율 보유기간 = 승계 취득일(잔금청산일)부터'));
    } else if (obj === 'cash') {
      if (origin === 'succ') {
        var sg = cash - Mn(d.succRefund) - rexp;
        o = { sale: cash, gain: sg, expense: rexp, acqShown: Mn(d.succRefund), taxGain: sg, ltAmt: 0, lts: [] };
        var hS = fullYears(I.acqDate, I.saleDate);
        if (hS >= 3 && sg > 0) { var LS = rf28 && pt === 'house' ? ltReform({ holdY: hS, resYr: 0, one: false, saleDate: I.saleDate }) : ltRateAt(hS, 0, false, I.saleDate); o.ltAmt = fl(sg * LS.pct / 100); o.lts.push({ n: '승계조합원 청산금(승계 취득일~청산금 양도일 · 예규 없음, 책 견해)', gain: sg, from: I.acqDate, to: I.saleDate, hold: hS, pct: LS.pct, t: 1, amt: o.ltAmt, reform: !!LS.reform, why: LS.w || '' }); }
        F.push('⚠ 승계조합원 청산금 = 받은 청산금 − 승계 때 낸 환급예정액(사실상 증가분 과세) — 확립된 예규·판례 부족, 책 스스로 참고용(사전법규재산2023-450 2024.06.27 · 책 204~213쪽) [확인 필요]');
      } else o = BK.redevCash({ value: value, cash: cash, acq: acq, exp: exp, rexp: rexp, acqDate: I.acqDate, saleDate: I.saleDate, exempt: exempt, table2: t2, res: rs, hiBase: hiBase, prevType: pt, rf28: rf28, credit: cr28, r28: I.r28 });
    } else {
      o = BK.redev({ mode: ct === 'recv' ? 'recv' : 'pay', sell: obj === 'right' ? 'right' : 'house', sale: sale, acq: acq, exp: exp, rexp: rexp, value: value, cash: ct === 'recv' || ct === 'pay' ? cash : 0,
        acqDate: I.acqDate, apprDate: conv, saleDate: I.saleDate, exempt: exempt, table2: t2, res: rs, hiBase: hiBase, prevType: pt, housePct: d.housePct, rf28: rf28, credit: cr28, r28: I.r28,
        landInc: d.landInc && +d.landInc.std > 0 ? Object.assign({}, d.landInc, { doneDate: d.doneDate }) : null });
    }
    var rateFrom = I.acqDate;
    if (obj === 'house' && (origin === 'succ' || pt !== 'house')) rateFrom = d.doneDate || I.acqDate;
    var holdY = fullYears(rateFrom, I.saleDate);
    res.holdY = holdY; res.hold = span(rateFrom, I.saleDate); res.acqDate = rateFrom; res.rateFrom = rateFrom;
    var heavy = { on: false, why: obj === 'right' ? '조합원입주권 양도 — 중과 없음(소득세법 §104⑦ = 주택 양도만)' : '' };
    if (obj !== 'right') {
      heavy = heavyInfo(Object.assign({}, I, { kind: 'house', temp2: oneH && I.count === 2 }), holdY, exempt, rateFrom);
      if (obj === 'cash' && d.preNotice && heavy.on) heavy = { on: false, why: '조정대상지역 공고 전 청산금 지급 약정·계약금 수령 — 중과 배제(사전법규재산2022-258 등 · 책 199~200쪽 · 원문 미대조)' };
    }
    res.heavy = heavy;
    res.gain = o.gain; res.parts = o; res.exempt = !!o.exemptAll;
    res.whole = o.hiBase || sale; res.hi = exempt && !o.exemptAll;
    if (o.exemptAll) { Object.assign(res, { taxGain: 0, lt: { t: 0, pct: 0, amt: 0, why: '' }, income: 0, ded: 0, base: 0, cands: [], nat: 0, efile: 0, natPay: 0, loc: 0, total: 0, total10: 0 }); }
    else if (o.gain <= 0 && (o.taxGain || 0) <= 0) { Object.assign(res, { loss: true, lossInc: Math.min(0, Math.round(o.gain || 0)), taxGain: 0, lt: { t: 0, pct: 0, amt: 0, why: '' }, income: 0, ded: 0, base: 0, cands: [], nat: 0, efile: 0, natPay: 0, loc: 0, total: 0, total10: 0 }); }
    else {
      var ltAmt = o.ltAmt || 0, ltWhy = '';
      if (I.unreg) { ltAmt = 0; ltWhy = '미등기 — 배제'; }
      else if (heavy.on) { ltAmt = 0; ltWhy = '다주택 중과 — 배제(§95②)'; }
      res.taxGain = o.taxGain; res.lt = { amt: ltAmt, parts: o.lts || [], why: ltWhy, pct: o.lts && o.lts.length === 1 ? o.lts[0].pct : null };
      var rfP = I.unreg || heavy.on ? [] : (o.lts || []).filter(function (x) { return x.reform; });
      if (rfP.length) {   
        var hA = rfP.reduce(function (s, x) { return s + (x.amt || 0); }, 0), LC = { amt: Math.min(hA, ltAmt), why: '' }, hA0 = LC.amt; ltCap(LC, I, sale, o.hiBase || sale);
        res.lt.reform = true; res.lt.r2alt = rfP.some(function (x) { return x.r2alt; }) || undefined; res.lt.why = rfP[0].why + LC.why; if (LC.capCut) res.lt.capCut = LC.capCut; if (LC.yearCap) res.lt.yearCap = LC.yearCap; if (LC.yearCut) res.lt.yearCut = LC.yearCut;
        ltAmt -= hA0 - LC.amt; res.lt.amt = ltAmt; if (rfP[0].credit) res.lt.credit = rfP[0].credit;
      }
      res.income = o.taxGain - ltAmt;
      res.ded = I.unreg ? 0 : Math.min(R.basicDed, Math.max(0, res.income));
      res.base = Math.max(0, res.income - res.ded);
      var RC = rdCands(kindR, holdY, I.saleDate, heavy, I.unreg, res.base);
      res.cands = RC.cands; res.rate = RC.best; res.table = RC.table; res.nat = RC.best.nat;
      res.red = 0; if (d.s77 && d.s77.on) s77apply(res, d, I, F);
      res.efile = I.efile ? Math.min(R.efile, res.nat - res.red) : 0;
      res.natPay = res.nat - res.red - res.efile;
      res.loc = Math.max(0, RC.best.loc - (res.locRed || 0));   
      res.total = res.natPay + res.loc;
      res.total10 = Math.floor(res.natPay / 10) * 10 + Math.floor(res.loc / 10) * 10;   
    }
    var out = { I: I, res: res, rd: { obj: obj, biz: biz, conv: CV, origin: origin, exempt: J, sp: spJ, cv: cvInfo, burden: bdn } };
    var others = (I.others || []).filter(function (x) { return x && +x.income !== 0 && isFinite(+x.income); });   
    if (others.length && !res.exempt) {
      var its = [{ name: '이 자산', saleDate: I.saleDate, income: res.loss ? (res.lossInc || 0) : (res.income || 0), k: (res.rate && res.rate.k) || 'b', alt: altK(res), unreg: !!I.unreg }];
      others.forEach(function (x, i) { its.push({ name: x.name || ('다른 양도 ' + (i + 1)), saleDate: x.saleDate || I.saleDate, income: Math.round(+x.income || 0), k: x.k || 'b', unreg: !!x.unreg }); });
      var MM = multi(its, I.saleDate); MM.efile = I.efile ? Math.min(R.efile, MM.nat) : 0; MM.natPay = MM.nat - MM.efile; MM.loc = Math.floor(MM.nat / 10); MM.total = MM.natPay + MM.loc; MM.split = splitPay(MM.natPay);
      out.multi = MM;
    }
    out.split = splitPay(res.natPay || 0);
    CV.cfm.forEach(function (x) { F.push(x); });
    F.push('권리변환일 = ' + conv + ' — ' + CV.basis + (CV.judge !== conv ? ' · 인가일 전 철거 → 비과세 판정일 = 철거일 ' + CV.judge + '(§89①4호 괄호)' : ''));
    F.push((origin === 'orig' ? '원조합원' : '승계조합원') + (d.origin === 'auto' || !d.origin ? ' 자동 판정(종전 취득일 ' + (origin === 'orig' ? '<' : '≥') + ' 권리변환일)' : ' 직접 고름'));
    if (!RD.isRight(biz)) F.push('⚠ ' + RD.BIZ[biz] + ' — 소득세법 §88 9호 조합원입주권이 아님 → 이 계산(§166) 대상이 아닐 수 있음 · 주택·토지 양도로 다시 확인');
    if (obj === 'right') F.push('세율 : 조합원입주권 단기세율 = 주택과 같음(§104①2·3호) · 보유기간 = 종전 취득일부터 통산(사전법령해석재산2021-1152 · 서면4팀-3967) · 다주택 중과 없음');
    if (obj === 'house') F.push('세율·한시배제 보유기간 = ' + (rateFrom === I.acqDate ? '종전 취득일부터(소령 §167의10 해당 호 괄호 「신축주택 … 기존건물 취득일부터 기산」)' : '사용승인일 등부터') + ' · 청산금 납부로 늘어난 부수토지는 신축 준공일부터(부동산거래관리-102) — 이 계산은 한 기간으로 봄');
    if (obj === 'house' && I.unreg) F.push('미등기 : 준공 후 이전고시 전이라 등기 못 한 신축 양도는 미등기 아님(집행기준 91-168-4, 사전법령해석재산2017-550 · 시행령 §168①2호 「법률의 규정으로 양도 당시 취득 등기가 불가능한 자산」 · 원문 확인) — 이 경우 미등기 체크를 끄세요');
    if (o.lossPart && o.lossPart.length) F.push('부분 양도차손 — ' + o.lossPart.join(', ') + ' : 손실 부분 장기보유특별공제 = 0, 다른 부분 차익과 합산(통산)해 양도차익 계산 [확인 필요]');   
    if (obj === 'house' && ct === 'pay' && rs.mid > 0 && t2) F.push('신축 청산금 납부 — 기존건물분 거주에 인가 후 멸실 전 거주를 넣음(종전주택 거주로 봄) [확인 필요]');
    if (obj === 'house' && ct === 'pay' && t2 && rs.nw < 2 && I.saleDate >= '2020-01-01') F.push('청산금납부분 : 신축 거주 2년 미만 → 표1(대법 2025두34147 2026.01.08 · 사전법규재산2022-1126)');
    if (rf28 && res.lt && res.lt.reform) F.push('2028.1.1. 이후 양도 : 장기거주 소득공제(소득세법 §95② · 주택으로 취득한 조합원입주권 포함, 승계 취득 제외) · 공제 대상, 보유·거주기간 계산방법(§95⑨) = 시행령 미공포 → 종전 시행령 §166 구조 유지 [확인 필요]');
    if (rf(I) && I.saleDate >= '2027-01-01' && obj === 'house' && exempt && res.whole <= 3000000000 && rs.pre + rs.mid + rs.nw >= 10 && !I.related) F.push('재개발·재건축 신축주택의 장기거주주택 기본공제 2,500만원(소득세법 §103① 단서) 적용 여부 = 시행령 미공포, 250만원으로 계산 [확인 필요]');
    if (obj === 'right' && t2) F.push('표2 판정 = 인가 후 멸실 전 거주 포함, 공제율 = 인가일까지 거주만(사전-2023-법규재산-0141 2023.11.30)');
    if (o.hiBase && o.hiBase !== sale) F.push('고가 판정 금액 = ' + o.hiBase.toLocaleString('ko-KR') + '원(' + (obj === 'cash' ? '권리가액 — 청산금 액수 아님 · 책 239쪽' : '입력값') + ')');
    if (d.landInc && +d.landInc.std > 0) F.push('⚠ 대지 증가분 장특 기산 : A 인가일(서면4팀-2702 2007.09.14 · §166⑤2호 가목 문언) / B 사용승인일(조심2014서4762 2014.12.03) — 지금 ' + (d.landInc.rule === 'B' ? 'B' : 'A(기본)') + ' · 세율 기산 = 사용승인일(부동산거래관리-102) · 분모(증가 토지 + 신축 건물 전체 기준시가 = 책 저자 제2안)');
    if (pt !== 'house') F.push('종전부동산 ' + ({ shop: '상가', land: '나대지', mixed: '겸용주택(주택 외 > 주택)' }[pt]) + ' — 부분별 장특(책 173~181쪽 예규) · 세율 기산(준공일 가능성) [확인 필요]');
    if (d.pair11 && d.pair11 !== 'none') F.push('1+1 입주권·2주택→1입주권 : 주택별 양도차익 안분 방법 = 조합원공급계약서 기재대로(서면법규재산2021-1176), 취득가액 = 종전 취득가액 × 해당 권리가액 ÷ 총 권리가액(기획재정부재산-627) — 금액은 그 1개 몫으로 넣으세요 [확인 필요]');
    if (d.route && d.route !== 'buy') F.push({ inh_same: '동일세대 상속', inh_sep: '별도세대 상속', gift_same: '동일세대 증여', gift_sep: '별도세대 증여' }[d.route] + ' : 취득일 = ' + (d.route.indexOf('inh') === 0 ? '상속개시일' : '증여받은 날(권리의무승계일 원칙)') + ', 취득가액 = ' + (d.route.indexOf('inh') === 0 ? '상속세 평가액' : '증여세 평가액(권리가액 + 납입액 + 프리미엄)') + (d.route.indexOf('same') > 0 ? ' · 동일세대면 비과세 보유·거주 통산' : '') + ' · 증여 후 5·10년 내 양도면 이월과세(§97의2) 따로 · 서면4팀-1348, 대법 2008두7472(책 377~399쪽 · 원문 미대조)');
    if (spJ) { F.push((spJ.ok ? '✓ ' : '✗ ') + spJ.law + ' 특례 ' + (spJ.ok ? '충족' : '미충족') + ' — 서류(특례적용신고서 §156의2⑫ · §156의3⑨)로 확인'); if (spJ.post) F.push(spJ.post.why); }
    if (obj === 'right' && J && J.ok) F.push('입주권 비과세 나목 3년·1년 경계일 = 초일 불산입으로 셈 [확인 필요]');
    if (I.nonres) F.push('비거주자 — 1세대1주택 비과세·표2 없음(§121② 단서, 시행령 §180의2①)');
    var ci = RD.countIncl({ type: 'right', biz: biz, rightAcq: origin === 'orig' ? conv : I.acqDate });
    if (obj === 'right') F.push('이 입주권의 다른 주택 양도 때 주택 수 산입 : ' + ci.why);
    F.push('지방소득세 = 양도소득세 산출세액(과세표준 × 세율)의 10%(지방세법 §103의3) · 납부할 세액 = 국세·지방세 각각 10원 미만 버림(국고금 관리법 §47① · 지방세기본법 §59(국고금 관리법 §47 준용) · 지방회계법 §55 · 원문 확인) · 조례 가감(§103의3④) 미반영');
    if (out.split) F.push('분할납부 가능 : 납부기한 지난 뒤 2개월 안에 ' + out.split.later.toLocaleString('ko-KR') + '원까지(소득세법 §112, 시행령 §175)');
    out.flags = F;
    return out;
  }
  function s77apply(r, d, I, F) {
    var s = d.s77 || {}, rate = [15, 20, 35, 45].indexOf(+s.rate) >= 0 ? +s.rate : 15;
    var nd = s.notifDate && s.notifDate < I.saleDate ? s.notifDate : I.saleDate, lim = addY(nd, -2);
    var l77 = rf(I) ? '2028-12-31' : '2026-12-31';   
    var ok = !!s.infra && I.saleDate <= l77 && !!I.acqDate && I.acqDate <= lim && (d.obj !== 'right');
    var why = [];
    if (!s.infra) why.push('정비기반시설 수반 정비구역 · 사업시행자에게 양도 체크 필요');
    if (I.saleDate > l77) why.push(l77.slice(0, 4) + '.12.31. 이후 양도');
    if (!(I.acqDate <= lim)) why.push('취득일이 ' + nd + '부터 소급 2년(' + lim + ') 뒤');
    if (d.obj === 'right') why.push('입주권 양도엔 감면 없음(부동산거래관리-1164)');
    r.red = ok ? fl(r.nat * rate / 100) : 0; r.s77 = { ok: ok, rate: rate, red: r.red, nong: ok ? fl(r.red * 20 / 100) : 0, why: why.join(' · ') };
    var lm7 = (s.locMode || YS.locDefault(I.saleDate));
    r.locRed = ok && r.red > 0 && lm7 === 'law' ? Math.floor(r.red / 10) : 0; if (r.locRed && r.loc != null) r.loc = Math.max(0, r.loc - r.locRed);
    if (r.natPay != null) { r.natPay = r.nat - r.red - (r.efile || 0); r.total = r.natPay + r.loc; }
    F.push('조특법 §77①2호 감면 ' + (ok ? rate + '% 적용 ' + r.red.toLocaleString('ko-KR') + '원' : '미적용 — ' + why.join(' · ')) + ' · 농어촌특별세 = 감면세액 × 20% ' + (ok ? r.s77.nong.toLocaleString('ko-KR') + '원(납부세액에 안 넣음 · 농특세법 §5①1호)' : '') + (ok && r.locRed ? ' · 지방소득세 감면 ' + r.locRed.toLocaleString('ko-KR') + '원(감면액 10% · 지방세특례제한법 §167의2① · 원문 확인)' : '') + ' · 연간 감면 한도(조특법 §133) 미반영 [확인 필요]');
  }
  var YS = {};
  var won0 = function (v) { return Math.round(v || 0).toLocaleString('ko-KR') + '원'; };
  YS.HELP = {
    rx8: "소득세법 §104⑧ 대통령령으로 정하는 주택 해당 여부 — 'N' = 비해당(§104⑦ 본칙 +20%p/+30%p), 그 밖 = 해당(정부 발표 기준 보유 2년 이상 · 완화 가산율)",
    y26file: '2026.5.10.~12.31. 양도분 신고 시기 — true = 2027.1.1. 이후 예정·확정신고, false = 2026년 중 신고, 없음 = 11.1. 이후 양도분은 2027년 신고로 봄(부칙 §14②)',
    cv: '주택 → 비주택 용도변경(소득세법 §95⑪) — cvDate 용도변경일, cvRes 주택 보유기간 중 거주기간(년), cvHv 용도변경 전 §104⑦ 주택 해당',
    r28: "2028년 양도 1세대 1주택 거주 2년 미만 — 'T2' = 표2 보유기간별 공제율(시행령 미공포) · 결과 lt.r2alt = 두 값 병기 대상",
    bd1h: "간주 1주택(일시적 2주택 등)의 장기거주주택 기본공제 2,500만원 — 'N' = 250만원(시행령 미공포) · 결과 bdDeem = 두 값 병기 대상",
    graceEnd: '다주택 중과 한시 배제 종료일 가정(YYYY-MM-DD · 빈칸 = 현행 2026-05-09, 소득세법 시행령 §167의10①12의2호 가목 · §167의3①12의2호 가목) — 배제가 연장되면 그 날짜를 넣어 비교 · 보유 2년 이상 + 그 날까지 양도 → 중과 안 함 · 경과규정(transit) 날짜는 안 바뀜 · 2026-12-03 큼10',
    reform26: '세법 기준(2026-12-12 바꿈) — 비우면 = 공포 상태 표(공포상태_엔진.js LAWST)대로 : 공포 전 = 현행법 기본 + 개정법(2026.12.22. 공포 소득세법·조특법, 시행령 미정 · 양도일 기준 : 중과 한시 완화 2027·2028(보유 2년↑), 기본공제 2,500만원 2027~, 장기거주 소득공제·비사업용 토지 +20%p·장특 배제 2028~, 감면 §71의3 · §97의11 · §30의8) 값을 res 옆 passed 칸에 나란히 · 공포 = 개정법 기본 · true = 개정법 강제 · false = 현행법 강제 · y26file 참 = 2026.5.10.~10.31. 양도분을 2027.1.1. 이후 예정·확정 신고함(+5/+10%p · 11~12월 양도는 저절로)',
    resCredit: '거주기간 인정(소득세법 §95⑥~⑧ · 2028.1.1. 이후 양도 주택 · 공제율 산정에만) — move 부득이한 사유 주거이전 년(이전일 현재 1년↑ 거주 · 최장 4년) · spec 인구감소지역 등 주택과 함께 보유한 년(그 주택을 양도할 때만 · specSelf 참 = 이 주택이 그 주택) · rent 등록임대 임대기간 년 · daycare 어린이집 사용기간 년(rent·daycare = 표1 거주 공제율 2년 4% ~ 15년 30% 합산) · redev 재건축·재개발·리모델링 등 공사기간 년(50% 기간 × 2029년 표 공제율 합산) · 합산 한도 1세대 1주택 80%, 그 밖 30%',
    sp: '① 1세대1주택 특례 판정 — type : t2 일시적 2주택(§155①) · inh 상속주택(§155②) · coinh 공동상속 소수지분(§155③) · care 동거봉양(§155④) · marry 혼인(§155⑤) · heritage 국가유산(§155⑥) · rural 농어촌주택(§155⑦) · unavoid 수도권 밖 부득이(§155⑧) · rent 장기임대 거주주택(§155⑳) / (재개발 r3·r4·r5·b2·b3 = 종전 RD.special)',
    'sp.t2': 'oldAcq 종전주택 취득일(기본 = acqDate) · newAcq 신규주택 취득일 · oldAdj 신규 취득일 현재 종전주택 조정대상지역 · newAdj 신규주택 조정대상지역 · preNotice 공고일 이전 신규 취득·계약금 지급 · waive1y §154①1·2가·3호 사유(1년 요건 없음) · late3y §155⑱ 사유(매각의뢰·경매·공매·현금청산·매도청구 소송) · relocate §155⑯ 공공기관·법인 지방 이전(3년 → 5년) · rule current(기본 · 현행 문언) | prev3(2026.9.30. 판 3년)',
    'sp.inh': 'inhD 상속개시일 · genAcq 일반주택 취득일(기본 = acqDate · 상속개시 당시 보유분만) · gift2y 상속개시 전 2년 안 피상속인에게 증여받은 일반주택 · sameHH 상속개시 당시 동일세대 · careBefore 동거봉양 합가 전부터 보유 · list[{hold, res, live, std}] 피상속인 주택 여럿이면 선순위 판정(pick = 상속받은 주택 번호) · genRight ipju|bunyang 일반주택 = 상속개시 당시 보유한 입주권·분양권으로 완공한 신축(§155② 괄호) · genRightD 그 권리 취득일 · 일반주택 취득일 2013.2.14. 이전 = 종전 규정 자동(부칙 제24356호 §20 · 조심 2026소2377)',
    'sp.coinh': 'myPct 본인 지분 % · maxPct 최대 지분 % · tieLive 최대지분 같을 때 거주 여부 · tieOldest 최연장자 여부 · coRight 공동상속주택이 조합원입주권(1+1 포함)으로 바뀜 → 특례 불가(서면-2026-부동산-1860)',
    'sp.care': 'mergeD 합가일 · age60 직계존속 60세 이상(한 사람 이상) 또는 요양급여 · bothOne 각 1주택 보유 · careInh 양도 주택이 합가 뒤 직계존속에게서 상속받은 주택(지분) → 특례 불가(사전-2026-법규재산-1132)',
    'sp.marry': 'marryD 혼인일 · bothOne 각 1주택(또는 1주택 직계존속 봉양 무주택자)',
    'sp.rural': 'ruralKind inh 상속(피상속인 5년 거주) | farmOut 이농(5년 거주) | farmIn 귀농 · ruralAcq 농어촌주택 취득일(귀농 = 5년 안 양도) · area 수도권 밖 읍(도시지역 밖)·면 · res5 5년 거주',
    'sp.unavoid': 'resolveD 부득이한 사유 해소일 · outCap 수도권 밖 주택',
    'sp.rent': 'res2 거주주택 보유 중 거주 2년 이상(상생임대주택이면 면제) · reg 양도일 현재 사업자등록 + 민간임대 등록 · rent5 임대료 증가 5% 이하 · nRent 장기임대주택 수(비우면 주택 수 − 1 · 3주택↑ 통과 = 1세대1주택 길) · lmok 범위 ok|gada 가·다목 기한 지난 주택(reg0710 2020.7.10. 이전 신청)|ma1 마목1) 유주택 조정 신규(2021.2.17. 이후 양도 포함)|ma23 마목2)·3)(제외) · used1 전에 거주주택 특례 받음(pre0212 2019.2.12. 당시 거주·계약) (판정만 · 서류 확인)',
    hold: '④ 보유·거주기간 기산 — kind buy | inh 상속 | self 자가건설 · decAcqD 피상속인 취득일(세율 보유기간 · §104②1호) · sameHH 동일세대 상속(비과세 보유·거주 통산 · §154⑧3호) · sameFrom 동일세대 보유 시작일(기본 decAcqD) · sameRes 동일세대 거주(년) · nrConv {on, convD} 비거주자 → 거주자(§154⑧2호 · ① 3년) · rebuild {on, origAcqD, origRes} 멸실 재건축 통산(§154⑧1호) · convHouseD 주택 외 건물 주거용 전환일(§154⑤) · resWaive none | rent5 건설임대 5년(①1호) | expr 수용(①2호가) | abroad 1년 이상 국외 취학·근무(①2호다) | unavoid 1년 이상 거주 부득이(①3호) | preAdj 조정 공고 전 무주택 계약(①5호 · 거주만) · exprNoticeD 사업인정고시일(expr)',
    hx2: '② 중과 제외·주택 수 제외 — excl 중과 제외 사유 코드(YS.HEAVY_EXCL) · inhD(7호) · mortD(8호) · suitD(2주택 7호 판결 확정일) · self12 이 주택이 §167의3①12호 · n12 다른 주택 중 12호 수 · permit {type na 토지거래허가 대상 | da 비대상, applyD 허가 신청일, permitOK 허가 받음, contractD 계약·계약금일, region6m 표 지역(6개월)} → 한시배제 12의2호 나·다목 날짜 판정',
    cost: '③ 취득가액·필요경비 — mode real 실지거래가액(기본) | trade 매매사례가액 | appr 감정가액 | conv 환산취득가액 | std 기준시가 · acqExp 취득 부대비용(취득세 등) · capex 자본적지출 · sellCost 양도비 · saleStd 양도 당시 기준시가 · acqStd 취득 당시 기준시가 · depr 사업소득 필요경비 산입 감가상각비(§97③) · deemedRate 개산공제율(기본 = 토지·건물 3% · 미등기 0.3% · 지상권·전세권 7% · 그 밖 1%) · expr {on, comp 보상액, compStd 보상액 산정 기초 기준시가}(§164⑨) · newBuild {on, kind new|ext, buildD 신축·증축일, area 증축 바닥면적, bldVal 가산세 대상 건물 환산·감정가액(기본 = 취득가액 전체)} · penExempt keep(기본 · 비과세여도 가산) | drop',
    mix: '⑤ 겸용주택 — on · houseArea 주택 연면적 · otherArea 주택 외 연면적 · houseValPct 주택 부분 가액 비율 %(기본 = 연면적 비율) · (부수토지 배율 자동 = landX.zone capRes 3배 | capGreen 5배 | outCap 5배 | nonUrban 10배)',
    relief: '⑥⑦ 조특법 감면 — s69 {on, farmY 자경 연수, reside 재촌, transfer3 경영이양 직불 공사·농업법인 양도(3년), inclD 주거지역 등 편입일, cityInclOver3 시 주거·상업·공업 편입 3년 지남(감면 제외), stdAcq, stdIncl, stdSale 기준시가} · s77 {on, type 1 공익사업 | 3 수용, notifD 사업인정고시일, bondPct 채권 비율 %, bondRate 20|35|45, farm 자경농지(농특세 비과세)} · etc [{law, rate %, income 감면소득금액, group A|B|none, nongFree}] · priorYear {A, B} 같은 해 이미 받은 감면 · prior4y {A, B} 직전 4개 과세기간 감면 · locMode none(기본 · 지방소득세 감면 미반영) | same',
    sec: '⑧ 주식·기타자산·파생 — kind stock | other | deriv | trust · type major 대주주 | minor 소액(장외) | foreign 국외주식 · sme 중소기업 · market kospi|kosdaq|konex|unlisted · pct 직전 사업연도 말 지분율 % · value 시가총액(원) → 대주주 자동(§157) · otherType goodwill|member|special|reCorp|ichuk · nbHeavy 비사업용 토지 50% 이상 법인(§104①9호) · dedUsed 같은 해 같은 군에서 이미 쓴 기본공제 · lossSame 같은 해 같은 군 양도차손 · derivRate 10(기본 · 탄력세율 §167의9) | 20',
    pen: '⑨ 가산세 — file ok | none 무신고 | under 과소신고 · fraud gen | fraud 부정 | offshore 역외 · filedTax 과소신고 때 신고한 납부세액 · dueD 법정신고·납부기한(기본 = 예정신고기한 BK.presetDue) · payD 실제 납부일 · noticeD 납부고지일 · designD 지정납부기한 · lateD 기한 후 신고일 · amendD 수정신고일 · preTax 이미 낸 세액(예정신고 등) · locOn 지방소득세 가산세도(지방세기본법 §53~§55 · 2026-11-16) · loc 지방소득세(기본 = 계산값) · locFiledTax 신고한 지방소득세 · locDueD 지방 기한(기본 = 국세 기한 + 2개월) · locPayD 지방 납부일 · locNoticeD 지방 고지일',
    bunAdj: '분양권 — 2018.1.1.~2021.5.31. 양도 조정대상지역 분양권 50%(옛 §104①4호 · 참/거짓 · 2026-11-16)',
    nb: '⑩ 비사업용 토지 판정 — jimok farm 농지 | forest 임야 | ranch 목장 | bare 나대지·잡종지 | houseLand 주택부수토지 | villa 별장 · biz [[시작, 끝]] 사업용으로 본 기간(농지 = 재촌·자경, 임야 = 재촌, 목장 = 축산, 나대지 = 재산세 별도합산·분리과세 등) · unavoid [[시작, 끝]] 부득이 사유 기간(§168의14①) · saleDeem 판정 양도일(경매 최초 기일 등 §168의14②) · uncond 무조건 사업용 코드(YS.NB_UNCOND) · decInhD 상속·증여일(코드 1의2·4나) · notifD 사업인정고시일(3가·3나) · designated 지정지역(§104④3호 +10%p) · designPre 지정 공고 전 계약'
  };
  YS.HEAVY_EXCL = {
    '2': ['장기임대주택(§167의3①2호)', '서류 판정 — 2026.10.1. 개정 문언(가·나목) [확인 필요]'],
    '3': ['감면대상 장기임대주택(§167의3①3호 · 조특법 §97·§97의2·§98, 5년 이상 임대 국민주택)', '서류 판정'],
    '4': ['장기사원용 주택(§167의3①4호 · 무상제공 10년 이상)', '서류 판정'],
    '5': ['조특법 감면주택(§167의3①5호 · §77, §98의2·§98의3, §98의5~§98의8, §99, §99의2, §99의3 · §77의2 대토보상은 아님 = 서면-2022-법규재산-4208 2023.06.14.)', '서류 판정'],
    '6': ['국가유산주택(§167의3①6호)', '서류 판정'],
    '7': ['상속받은 주택 5년 이내(§167의3①7호)', 'inhD'],
    '8': ['저당권 실행·대물변제 취득 3년 이내(§167의3①8호)', 'mortD'],
    '8의2': ['장기어린이집(§167의3①8호의2)', '서류 판정'],
    '10': ['1~8의2호 주택 외 1주택만 보유 — 그 1주택(§167의3①10호 · 2주택 §167의10①10호)', '서류 판정'],
    '11': ['조정대상지역 공고일 이전 매매계약·계약금 수령(§167의3①11호 · §167의10①11호)', '서류 판정'],
    '2h3': ['2주택 — 취학·근무·질병 등 부득이 다른 시·군 이전 주택(§167의10①3호)', '서류 판정 · 2주택만'],
    '2h4': ['2주택 — §155⑧ 수도권 밖 부득이 주택(§167의10①4호)', '서류 판정 · 2주택만'],
    '2h7': ['2주택 — 소유권 소송 중·판결 확정 3년 이내(§167의10①7호 · 이혼 재산분할청구로 받은 주택, 재건축 동·호수 추첨 소송은 아님 = 양도 집행기준 104-167의10-2·3)', 'suitD · 2주택만']
  };
  YS.NB_UNCOND = {
    '1의2': '직계존속·배우자가 8년 이상 재촌·자경한 농지·임야·목장을 상속·증여(양도 당시 도시지역 — 녹지·개발제한구역 밖 — 제외 · §168의14③1의2호)',
    '3가': '협의매수·수용 — 사업인정고시일 2006.12.31. 이전(§168의14③3호가)',
    '3나': '협의매수·수용 — 취득일(상속 = 피상속인 취득일)이 사업인정고시일부터 5년 이전(§168의14③3호나)',
    '4가': '종중 농지(2005.12.31. 이전 취득 · §168의14③4호가)',
    '4나': '상속 농지(도시지역 편입) 상속개시일부터 5년 이내 양도(§168의14③4호나)',
    '5': '그 밖 재정경제부령 부득이 사유(§168의14③5호 · 소득칙 §83의5)'
  };
  var MD = function (s, k) { return addMonth(s, k); };
  var minD = function (a, b) { return !a ? b : !b ? a : a < b ? a : b; };
  BK.exprStd = function (q) { var low = Math.min(+q.comp, +q.compStd); return low < +q.std ? +q.std - (+q.std - low) : +q.std; };
  YS.locDefault = function (saleDate) { return saleDate && saleDate >= '2015-01-01' && saleDate <= '2026-12-31' ? 'law' : 'none'; };
  YS.t2Years = function (q, saleDate, rule) {
    var adj = !!q.oldAdj && !!q.newAdj && !q.preNotice, na = q.newAcq || '';
    var both = function (from) { return adj && (!from || (!!na && na >= from)); };
    if (saleDate >= '2026-10-01') {
      if (rule === 'prev3') return { y: 3, why: '2026.9.30. 판 §155① 3년(비교값)' };
      if (both('2026-08-04')) return { y: 2, why: '현행 §155①1호 — 조정대상지역 종전주택 보유 중 2026.8.4. 이후 조정대상지역 신규 취득 → 2년(부칙 제36737호 §2① · 원문 확인)', cur: true };
      return { y: 3, why: adj ? '조정→조정이지만 신규 취득 ' + (na || '?') + ' = 2026.8.3. 이전(또는 그 전 계약금) → 종전 §155① 3년(부칙 제36737호 §2② · 원문 확인)' : '현행 §155①2호 → 3년', cur: true };
    }
    if (saleDate >= '2023-01-12') return { y: 3, why: '2023.1.12. 이후 양도 — 지역 구분 없이 3년(2023.2.28. 개정 · 부칙 제33267호 §8 · 원문 확인)' };
    if (saleDate >= '2022-05-10') return both('2018-09-14') ? { y: 2, why: '2022.5.10.~2023.1.11. 양도 — 조정→조정 2년(전입 요건 없음 · 2022.5.31. 판 §155①2호 · 부칙 제32654호 §3 · 원문 확인)', old: true } : { y: 3, why: '2022.5.10.~2023.1.11. 양도 3년' + (adj ? '(신규 2018.9.13. 이전 취득 = 종전 규정 · 부칙 제29242호 §2② · 원문 확인)' : '') + '(원문 확인)', old: true };
    if (saleDate >= '2018-10-23') {
      if (saleDate >= '2020-02-11' && both('2019-12-17')) return { y: 1, why: '2020.2.11.~2022.5.9. 양도 + 2019.12.17. 이후 조정→조정 신규 취득 — 1년 + 1년 안 세대전원 전입(부칙 제30395호 §15 · 원문 확인)', old: true, move1y: true };
      if (both('2018-09-14')) return { y: 2, why: '2018.10.23. 이후 양도 + 2018.9.14. 이후 조정→조정 신규 취득 — 2년(부칙 제29242호 §2 · 원문 확인)', old: true };
      return { y: 3, why: '3년(2018.10.23. 판 §155① · 원문 확인)', old: true };
    }
    if (saleDate >= '2012-06-29') return { y: 3, why: '2012.6.29. 이후 양도 3년(부칙 제23887호 §2 · 원문 확인)', old: true };
    if (saleDate >= '2008-11-28') return { y: 2, why: '2008.11.28.~2012.6.28. 양도 2년(부칙 제21138호 §2 · 원문 확인)', old: true };
    if (saleDate >= '2002-03-30') return { y: 1, why: '2002.3.30.~2008.11.27. 양도 1년(2002.3.30. 판 · 부칙 제17555호 · 원문 확인 · 그때 경과조치는 계산 안 함)', old: true };
    return { y: 2, why: '2002.3.29. 이전 양도 2년(부칙 제17555호 ③ 「종전 2년」 · 원문 확인)', old: true };
  };
  YS.pickSenior = function (list) {   
    var L = (list || []).map(function (x, i) { return Object.assign({ i: i }, x); });
    L.sort(function (a, b) { return (+b.hold || 0) - (+a.hold || 0) || (+b.res || 0) - (+a.res || 0) || (b.live ? 1 : 0) - (a.live ? 1 : 0) || (+b.std || 0) - (+a.std || 0); });
    return L.length ? L[0].i : -1;
  };
  YS.sp155 = function (sp, I) {
    var L = [], ok = true, T = sp.type, sd = I.saleDate, dual = null, law = '';
    var st = function (t, k, w) { L.push({ t: t, ok: !!k, why: w || '' }); ok = ok && !!k; return !!k; };
    if (T === 't2') {
      law = '소령 §155①';
      var oa = sp.oldAcq || I.acqDate, y1 = oa ? addY(oa, 1) : '';
      var no1y = sd < '2012-06-29';   
      st('종전주택 취득일부터 1년 이상 지난 뒤 신규주택 취득', no1y || !!sp.waive1y || !!sp.relocate || (!!sp.newAcq && !!y1 && sp.newAcq >= y1), no1y ? '2012.6.28. 이전 양도 — 1년 요건 없음(그때 §155① 문언)' : sp.waive1y ? '§154①1호·2호가목·3호 사유 — 1년 요건 없음' : sp.relocate ? '§155⑯ — 1년 요건 없음' : '신규 취득일 ' + (sp.newAcq || '?') + ' · 기준 ' + (y1 || '?') + ' 이후');
      if (I.hold && I.hold.kind === 'inh' && I.hold.sameHH) {   
        var dA = I.hold.decAcqD || '', alt = dA && sp.newAcq ? (sp.newAcq >= addY(dA, 1)) : null, cur = !!sp.newAcq && !!y1 && sp.newAcq >= y1;
        L.push({ t: '⚠ 1년 요건 기산일 — 동일세대 상속주택', ok: null, why: '상속개시일(취득일 칸)부터 1년으로 판정(조문 문언 · 소령 §162①5호) · §154⑧3호 통산 = §154① 보유·거주기간에만 적힘 · 피상속인 취득일과 합치는지 예규·심판·판례 근거 못 찾음 [확인 필요]' + (alt !== null && alt !== cur ? ' · 피상속인 취득일 ' + dA + ' 기준이면 ' + (alt ? '충족' : '미충족') + ' — 결론 갈림' : '') });
      }
      var YY = YS.t2Years(sp, sd, sp.rule), yrs = YY.y; if (sp.relocate && yrs === 3) yrs = 5;
      var lim = sp.newAcq ? addY(sp.newAcq, yrs) : '';
      st('신규 취득일부터 ' + yrs + '년 이내 종전주택 양도', !!sp.late3y || (!!lim && sd <= lim), sp.late3y ? '§155⑱ 사유(매각의뢰·경매·공매·현금청산·매도청구 소송) — 기한 지나도 인정' : (lim ? '기한 ' + lim + ' · ' + YY.why + (sp.relocate && yrs === 5 ? ' · §155⑯ 5년' : '') : '신규주택 취득일 입력 필요'));
      if (YY.move1y) L.push({ t: '신규주택 1년 안 세대전원 전입', ok: null, why: '2020.2.11.~2022.5.9. 양도분 요건(§155①2호가목) — 서류 확인' });
      if (YY.cur && yrs === 2 && !sp.late3y) {   
        var lim3 = addY(sp.newAcq, 3), ok3 = sd <= lim3;
        if (ok3 !== (sd <= lim)) L.push({ t: '참고 : 옛 3년이면 ' + (ok3 ? '충족' : '미충족'), ok: null, why: '신규 2026.8.4. 이후 취득이라 현행 2년 적용(부칙 제36737호 §2①) — 2026.8.3. 이전 계약금 지급 증빙이 있으면 preNotice 체크 → 3년' });
      }
    } else if (T === 'inh') {
      law = '소령 §155②';
      var inhD = sp.inhD || '', ga = sp.genAcq || I.acqDate;
      var old13 = !!ga && ga < '2013-02-15', gR = sp.genRight || '', gRD = sp.genRightD || '';
      var gRok = (gR === 'ipju' || gR === 'bunyang') && !!inhD && !!gRD && gRD <= inhD && sd >= (gR === 'ipju' ? '2014-02-21' : '2021-01-01');
      if (old13 && !!inhD && ga > inhD) st('일반주택 — 2013.2.14. 이전 취득 = 종전 규정(상속개시 뒤 취득도 특례)', true, '일반주택 취득일 ' + ga + ' · 상속개시일 ' + inhD + ' · 「상속개시 당시 보유」 제한은 2013.2.15. 이후 취득분부터(소득세법 시행령 부칙 제24356호 §20 · 조심 2026소2377 2026.11.17.)');
      else if (gRok && !(!!ga && !!inhD && ga <= inhD)) st('일반주택 = 상속개시 당시 보유한 ' + (gR === 'ipju' ? '조합원입주권' : '분양권') + '으로 사업시행 완료 뒤 취득한 신축주택(§155② 괄호)', true, '권리 취득일 ' + gRD + ' · 상속개시일 ' + inhD + ' · 신축 취득일 ' + (ga || '?') + (gR === 'bunyang' && gRD < '2021-01-01' ? ' · ⚠ 부칙 제31442호 §10① 「2021.1.1. 이후 취득한 분양권부터」와 ② 「2021.1.1. 이후 양도분부터」가 겹침 — 2020.12.31. 이전 취득 분양권은 [확인 필요]' : ''));
      else st('일반주택 = 상속개시 당시 보유 주택', !!inhD && !!ga && ga <= inhD, '일반주택 취득일 ' + (ga || '?') + ' · 상속개시일 ' + (inhD || '?') + ' (상속개시 뒤 취득 일반주택 = 대상 아님 · 2013.2.15. 이후 취득분 · 상속개시 당시 가진 입주권·분양권으로 완공한 신축이면 genRight 칸)' + (gR && !gRok ? ' · genRight ' + gR + ' : 권리 취득일 ' + (gRD || '?') + ' 상속개시일 뒤이거나 양도일이 ' + (gR === 'ipju' ? '2014.2.21.' : '2021.1.1.') + ' 전 — 해당 안 됨' : ''));
      if (gR === 'bunyang' && gRok && gRD < '2021-01-01') dual = '⚠ 상속개시 당시 분양권(2020.12.31. 이전 취득)으로 완공한 일반주택 : 소득세법 시행령 부칙 제31442호 §10② 2021.1.1. 이후 양도분 → 특례(기본) / §10① 2021.1.1. 이후 취득 분양권부터 → 특례 아님 [확인 필요]';
      st('상속개시 전 2년 안 피상속인에게 증여받은 주택 아님', !sp.gift2y, '');
      if (sp.sameHH) st('동일세대 상속 — 동거봉양 합가 전부터 보유한 주택만 상속주택', !!sp.careBefore, '§155② 단서');
      if (sp.list && sp.list.length > 1) { var pk = YS.pickSenior(sp.list); st('선순위 상속주택(소유기간 → 거주기간 → 상속개시 당시 거주 → 기준시가)', pk === (+sp.pick || 0), '선순위 = ' + (pk + 1) + '번째 주택 · 상속받은 것 = ' + ((+sp.pick || 0) + 1) + '번째'); }
    } else if (T === 'coinh') {
      law = '소령 §155③';
      var my = +sp.myPct || 0, mx = +sp.maxPct || 0, isMax = my >= mx && my > 0;
      var owner = isMax && (my > mx || sp.tieLive || sp.tieOldest);
      st('본인 = 공동상속주택 소유자로 보는 사람 아님(소수지분자)', !owner, '본인 지분 ' + my + '% · 최대 지분 ' + mx + '%' + (isMax && my === mx ? ' · 최대지분 같음 → 거주자 → 최연장자 순' : ''));
      if (sp.sameHHinh) dual = '⚠ 동일세대원에게서 상속받은 공동상속주택 소수지분 : 국세청 서면-2021-법규재산-0843(2023.09.08. · §155② 단서 동거봉양 합가 때만 특례) · 사전법령해석재산2021-199(2021.05.31.) 특례 불가 / 조심2018중424(2018.04.19.) 가능 — 기본 = 국세청(불가)';
      if (sp.sameHHinh) st('동일세대원 상속 아님(국세청 해석 기본)', false, '⚠ 위 두 결론');
      if (sp.coRight) st('공동상속주택이 조합원입주권(1+1 포함)으로 바뀌지 않음', false, '관리처분계획인가로 입주권이 된 공동상속주택 = 「공동상속주택」 아님 → §155③ 불가(서면-2026-부동산-1860 2026.10.20.)');
    } else if (T === 'care') {
      law = '소령 §155④';
      var md = sp.mergeD || '', cy = sd >= '2018-02-13' ? 10 : sd >= '2009-02-04' ? 5 : 2;   
      st('1주택 세대 + 1주택 60세 이상 직계존속(배우자 직계존속, 요양급여 60세 미만 포함) 합가', !!sp.age60 && sp.bothOne !== false, '');
      st('파는 집 = 합가일 전부터 가진 집', !md || !I.acqDate || I.acqDate <= md, '취득일 ' + (I.acqDate || '?') + ' · 합가 전부터 가진 입주권, 분양권으로 지은 집이면 확인');
      st('합가일부터 ' + cy + '년 이내 먼저 양도하는 주택', !!md && sd <= addY(md, cy), md ? '기한 ' + addY(md, cy) : '합가일 입력 필요');
      if (sp.careInh) st('양도 주택이 합가 뒤 직계존속에게서 상속받은 주택(지분) 아님', false, '합가 뒤 상속받은 주택(지분) = §155④ 불가(사전-2026-법규재산-1132 2026.10.22.) · 상속주택 특례(§155②③)로 따로 판정');
    } else if (T === 'marry') {
      law = '소령 §155⑤';
      var mr = sp.marryD || '', my2 = sd >= '2024-11-12' ? 10 : sd >= '2009-02-04' ? 5 : 2;   
      st('1주택자끼리 혼인(또는 1주택 직계존속 봉양 무주택자와 혼인)', sp.bothOne !== false, '');
      st('파는 집 = 혼인일 전부터 가진 집', !mr || !I.acqDate || I.acqDate <= mr, '취득일 ' + (I.acqDate || '?') + ' · 혼인 전부터 가진 입주권, 분양권으로 지은 집이면 확인');
      st('혼인일부터 ' + my2 + '년 이내 먼저 양도하는 주택', !!mr && sd <= addY(mr, my2), mr ? '기한 ' + addY(mr, my2) : '혼인일 입력 필요');
    } else if (T === 'heritage') {
      law = '소령 §155⑥'; st('지정·등록 국가유산 주택 + 일반주택 각 1개 — 일반주택 양도', true, '서류 확인');
    } else if (T === 'rural') {
      law = '소령 §155⑦';
      st('수도권 밖 읍(도시지역 밖)·면 소재 주택', !!sp.area, '');
      var rk = sp.ruralKind || 'inh';
      if (rk === 'inh') st('상속주택 — 피상속인 취득 후 5년 이상 거주', !!sp.res5, '');
      else if (rk === 'farmOut') st('이농주택 — 이농인 취득 후 5년 이상 거주', !!sp.res5, '');
      else { var r5 = sp.ruralAcq ? addY(sp.ruralAcq, 5) : ''; st('귀농주택 취득일부터 5년 이내 일반주택 양도', !!r5 && sd <= r5, r5 ? '기한 ' + r5 + ' · 귀농 후 3년 영농 사후관리(§155⑫)' : '귀농주택 취득일 입력 필요'); }
    } else if (T === 'unavoid') {
      law = '소령 §155⑧';
      st('부득이한 사유로 취득한 수도권 밖 주택', !!sp.outCap, '');
      st('사유 해소일부터 3년 이내 일반주택 양도', !!sp.resolveD && sd <= addY(sp.resolveD, 3), sp.resolveD ? '기한 ' + addY(sp.resolveD, 3) : '해소일 입력 필요(해소 전이면 해소 예정일)');
    } else if (T === 'rent') {
      law = '소령 §155⑳';
      var cR = Math.max(1, Math.round(+I.count || 1)), nR = +sp.nRent > 0 ? Math.round(+sp.nRent) : Math.max(1, cR - 1);
      st('그 밖의 1주택 = 거주주택 하나(주택 ' + cR + '채 − 장기임대주택 ' + nR + '채)', cR - nR === 1, +sp.nRent > 0 ? '' : '장기임대주택 수 칸 비움 = 나머지 주택 모두 장기임대로 봄');
      st('거주주택 보유기간 중 거주 2년 이상', !!sp.res2 || !!I.sangsaeng, !sp.res2 && I.sangsaeng ? '상생임대주택 — 거주기간 제한 없음(시행령 §155의3① 「제155조제20항제1호 … 거주기간의 제한을 받지 않는다」)' : '');
      st('양도일 현재 장기임대주택 사업자등록 + 민간임대주택 등록 임대 중', !!sp.reg, '임대기간(5·8·10·6년) 채우기 전 양도도 특례(§155㉑) · 뒤에 못 채우면 그 달 말일부터 2개월 안 차액 신고(㉒)');
      st('임대료 등 증가율 5% 이하(2019.2.12. 이후 체결·갱신 계약부터 · 증액 뒤 1년 안 재증액 금지)', !!sp.rent5, '');
      var lm = sp.lmok || 'ok';
      if (lm === 'gada') st('가목·다목 등록기한(2018.3.31.) 지난 주택 — 2020.7.10. 이전 임대사업자등록 신청이면 기한 제한 안 봄(§155⑳ 괄호)', !!sp.reg0710, sp.reg0710 ? '' : '2020.7.11. 이후 신청 = 장기임대주택 아님');
      if (lm === 'ma1') st('마목1) 1주택 이상 보유 중 새로 취득한 조정대상지역 장기일반 — 2021.2.17. 이후 양도분부터 장기임대주택에 포함(§155⑳ 괄호 · 부칙 제31442호 §2②)', sd >= '2021-02-17', '양도일 ' + sd);
      if (lm === 'ma23') st('마목2)·3) 2020.7.11. 이후 등록 신청 아파트 장기일반 매입 · 단기 → 장기일반 변경 신고 — 장기임대주택 아님(§155⑳ 괄호 「같은 목 2) 및 3)에 해당하지 않는 경우로 한정」)', false, '');
      if (sp.used1) { var lim1 = sd < '2025-02-28' && (I.acqDate || '') >= '2019-02-12' && !sp.pre0212;
        st('생애 한 차례 제한 — 이미 거주주택 특례를 받음', !lim1, lim1 ? '2019.2.12. 이후 취득 · 2025.2.27. 이전 양도 = 최초 거주주택만(옛 §155⑳ 「생애 한 차례만 거주주택을 최초로 양도하는 경우에 한정」 · 부칙 제29523호 §7)' : sd >= '2025-02-28' ? '2025.2.28. 이후 양도 — 횟수 제한 없음(부칙 제35349호 §14)' : '2019.2.12. 전 취득·계약 또는 그날 거주 — 종전 규정(부칙 제29523호 §7②)'); }
      if (sp.used1 && ok) L.push({ t: '직전거주주택보유주택', ok: null, why: '이 거주주택이 전에 임대등록·어린이집이었고 그 사이 다른 거주주택을 팔았으면 직전거주주택 양도일 뒤 기간분만 비과세(§155⑳ 후단 · §161) → ⑦ 특례 나머지 「직전거주주택보유주택」으로 계산' });
    } else return null;
    if (I.count !== 2 && T !== 'coinh' && T !== 'rent') L.push({ t: '주택 수', ok: null, why: '⚠ 주택 수 칸 ' + I.count + ' — 특례는 2주택(일반주택 + 특례주택)일 때 1주택으로 봄 · 3주택 이상 겹침은 판정 안 함' });
    return { type: T, law: law, ok: ok, steps: L, dual: dual };
  };
  YS.heavyExcl = function (h, I) {
    var c = h.excl, E = YS.HEAVY_EXCL[c]; if (!E) return null;
    var sd = I.saleDate, ok = true, why = E[0];
    if (/^2h/.test(c) && I.count !== 2) return { ok: false, why: E[0] + ' — 2주택일 때만(지금 ' + I.count + '주택)' };
    if (c === '7') { ok = !!h.inhD && sd <= addY(h.inhD, 5); why += ok ? ' · 상속일 ' + h.inhD + ' + 5년 안' : ' — 상속받은 날부터 5년 지남 또는 상속일 없음';
      if (ok && h.inhSameHH && !h.inhMerge) { ok = false; why += ' — 단, 상속개시 당시 피상속인과 같은 세대 → §155② 상속주택 아님(§155② 단서 · 서면인터넷방문상담5팀-498 2008.03.13.)'; }
      else if (ok && h.inhSameHH) why += ' · 같은 세대 상속이지만 동거봉양 합가(60세 이상 직계존속) 전부터 보유한 주택(§155② 단서)'; }
    if (c === '8') { ok = !!h.mortD && sd <= addY(h.mortD, 3); why += ok ? ' · 취득일 ' + h.mortD + ' + 3년 안' : ' — 취득일부터 3년 지남 또는 날짜 없음'; }
    if (c === '2h7') { ok = !h.suitD || sd <= addY(h.suitD, 3); why += h.suitD ? ' · 판결 확정 ' + h.suitD + ' + 3년' + (ok ? ' 안' : ' 지남') : ' · 소송 진행 중'; }
    var steps = null, dual = null, judged = false, has = function (v) { return v !== undefined && v !== null && v !== ''; };
    if (c === '2' && h.lease && Object.keys(h.lease).length) { var LJ = YS.leaseJudge(h.lease, I, '2'); ok = LJ.ok; steps = LJ.steps; judged = true; }
    if (c === '3' && (has(h.y5) || h.lease)) { var LJ3 = YS.leaseJudge(Object.assign({}, h.lease || {}, { y5: h.y5 }), I, '3'); ok = LJ3.ok; steps = LJ3.steps; judged = true; }
    if (c === '4' && has(h.freeY)) { ok = +h.freeY >= 10; why += ' · 무상 제공 ' + h.freeY + '년(10년 이상)'; judged = true; }
    if (c === '8의2' && has(h.dcY)) { var e6 = h.dcEnd ? MD(h.dcEnd, 6) : ''; ok = +h.dcY >= 5 && (!h.dcEnd || sd <= e6); why += ' · 어린이집 ' + h.dcY + '년(5년 이상)' + (h.dcEnd ? ' · 사용 끝 ' + h.dcEnd + ' + 6개월 = ' + e6 + (sd <= e6 ? ' 안' : ' 지남') : ' · 사용 중'); judged = true; }
    if (c === '11' && h.noticeD) { ok = !!h.conD && h.conD <= h.noticeD && sd >= '2018-08-28'; why += ' · 공고일 ' + h.noticeD + ' · 계약·계약금 ' + (h.conD || '?') + (sd < '2018-08-28' ? ' · 2018.8.27. 이전 양도는 이 호 없음' : ''); judged = true; }
    if (c === '2h3' && h.need) { var N = h.need; ok = N.same !== false && +N.std > 0 && +N.std <= 3e8 && +N.resY >= 1 && (!N.endD || sd <= addY(N.endD, 3)); why += ' · 같은 시·군 ' + (N.same !== false ? '○' : '×') + ' · 취득 당시 기준시가 ' + won0(+N.std || 0) + '(3억원 이하) · 거주 ' + (N.resY || 0) + '년(1년 이상) · 해소일 ' + (N.endD ? N.endD + ' + 3년' : '해소 전'); judged = true; }
    if (c === '2h5') { var my = sd >= '2018-04-01' ? 10 : 5; ok = sd < '2023-02-28' && !!h.mergeD && sd <= addY(h.mergeD, my); why += sd >= '2023-02-28' ? ' — 2023.2.28. 이후 양도 : 이 호 삭제 → §155④ 특례(15호)로' : ' · 합가일 ' + (h.mergeD || '?') + ' + ' + my + '년'; judged = true; }
    if (c === '2h6') { ok = sd < '2023-02-28' && !!h.marryD && sd <= addY(h.marryD, 5); why += sd >= '2023-02-28' ? ' — 2023.2.28. 이후 양도 : 이 호 삭제 → §155⑤ 특례(15호)로' : ' · 혼인일 ' + (h.marryD || '?') + ' + 5년'; judged = true; }
    if (c === '2h8') { ok = sd < '2023-02-28' && !!h.newAcq && (!!h.late3y || sd <= addY(h.newAcq, 3)); why += sd >= '2023-02-28' ? ' — 2023.2.28. 이후 양도 : 이 호 삭제 → §155① 특례(15호)로' : ' · 신규 취득 ' + (h.newAcq || '?') + ' + 3년' + (h.late3y ? '(매각의뢰·경매·공매 — 기한 예외)' : '');
      var oa = h.oldAcq || I.acqDate; if (ok && h.newAcq && oa && h.newAcq < addY(oa, 1)) dual = '⚠ 옛 §167의10①8호 : 종전주택 취득 1년 안에 신규 취득 — 사전-2021-법령해석재산-0869(2021.12.31.) 중과 / 사전-2019-법령해석재산-0603(2019.12.3.) 적용 · 기본 = 문언(1년 요건 없음 → 중과 제외) [확인 필요]';
      judged = true; }
    if (judged && I._hxArt) why += ' · ' + I._hxArt;
    var RX = { ok: ok, why: why + (!judged && E[1] && /서류/.test(E[1]) ? ' — ' + E[1] : '') }; if (steps) RX.steps = steps; if (dual) RX.dual = dual; return RX;
  };
  YS.transit = function (p, saleDate) {   
    var L = [], ok = true, m = p.region6m ? 6 : 4, st = function (t, k, w) { L.push({ t: t, ok: !!k, why: w || '' }); ok = ok && !!k; };
    if (p.type === 'na') {
      st('2026.5.9.까지 토지거래허가 신청', !!p.applyD && p.applyD <= '2026-05-09', '신청일 ' + (p.applyD || '?'));
      st('토지거래허가 받음', !!p.permitOK, '');
      st('매매계약 체결·계약금 수령(증빙)', !!p.contractD, '계약일 ' + (p.contractD || '?'));
      if (p.contractD) { var lim = p.contractD >= '2026-05-10' ? (p.region6m ? '2026-11-09' : '2026-09-09') : MD(p.contractD, m);
        st('기한 내 양도', saleDate <= lim, '기한 ' + lim + (p.contractD >= '2026-05-10' ? '(2026.5.10. 이후 계약 — 나목4) 단서)' : '(계약일부터 ' + m + '개월)')); }
    } else {
      st('2026.5.9.까지 매매계약 체결·계약금 수령(증빙)', !!p.contractD && p.contractD <= '2026-05-09', '계약일 ' + (p.contractD || '?'));
      if (p.contractD) { var lim2 = MD(p.contractD, m); st('계약일부터 ' + m + '개월 이내 양도', saleDate <= lim2, '기한 ' + lim2); }
    }
    return { ok: ok, steps: L, law: '소령 §167의10①12의2호 ' + (p.type === 'na' ? '나목' : '다목') };
  };
  YS.cost = function (I) {
    var q = I.cost, mode = q.mode || 'real', F = [], D = [], o = { mode: mode }, shr = q._sh > 0 && q._sh < 1 ? q._sh : 1;   
    var Mn = function (v) { return Math.round(+v || 0); }, Ms = function (v) { v = Mn(v); return shr < 1 ? Math.floor(v * shr + 1e-6) : v; };
    var saleStd = Mn(q.saleStd), acqStd = Mn(q.acqStd);
    if (q.expr && q.expr.on && saleStd > 0) { var es = BK.exprStd({ std: saleStd, comp: Mn(q.expr.comp) || saleStd, compStd: Mn(q.expr.compStd) || saleStd }); if (es !== saleStd) F.push('수용 양도 당시 기준시가 = MIN(기준시가 ' + won0(saleStd) + ', 보상액, 보상액 산정 기초 기준시가) = ' + won0(es) + '(시행령 §164⑨1호)'); saleStd = es; o.saleStd = es; }
    var kd = I.kind, dr = q.deemedRate != null ? +q.deemedRate : (kd === 'right2' ? 7 : (kd === 'house' || kd === 'land' || kd === 'nonbiz' || kd === 'bunyang' || kd === 'ipju') ? (I.unreg ? 0.3 : 3) : 1);
    if (q.deemedRate == null) D.push('개산공제율 ' + dr + '%(시행령 §163⑥ · ' + (dr === 3 ? '토지·건물' : dr === 0.3 ? '미등기' : dr === 7 ? '지상권·전세권·등기임차권' : '그 밖 자산') + ')');
    var deemed = Ms(Math.floor(acqStd * dr / 100)), capex = Ms(q.capex), sellC = Ms(q.sellCost), aex = Ms(q.acqExp), depr = Ms(q.depr);
    var acq = I.acq, exp, cz = (I.acq3 && b3M(I.acq3.inhV) > 0) || (I.gift && I.gift.on) || (I.hold && I.hold.kind === 'inh') || q.byGift;
    if (cz && (mode === 'conv' || mode === 'trade' || mode === 'appr') && String(I.acqDate || '') >= '1985-01-01' && !I._deemed) {
      if (!(acq > 0) && acqStd > 0) { acq = Ms(acqStd); F.push('상속·증여 평가액 미입력 : 취득 당시 기준시가 ' + won0(acq) + ' 적용(상증법 §61 보충적 평가) [확인 필요]'); }
      F.push('상속·증여 취득 자산 : 평가액 ' + won0(acq) + '을 취득 당시 실지거래가액으로 적용(소득세법 시행령 §163⑨) → ' + ({ conv: '환산취득가액', trade: '매매사례가액', appr: '감정가액' }[mode]) + ' 방식 배제, 필요경비 = 실제 자본적지출, 양도비');
      o.modeAsked = mode; mode = o.mode = 'real'; I.acq = acq;
    }
    if (mode === 'std') {
      if (!(saleStd > 0 && acqStd > 0)) { F.push('기준시가 방식 : 양도·취득 당시 기준시가 둘 다 필요 — 입력 취득가액으로 계산'); return null; }
      o.sale = Ms(saleStd); acq = Ms(acqStd); exp = deemed; o.deemed = deemed;
      F.push('기준시가 방식 : 양도가액 = 양도 당시 기준시가, 취득가액 = 취득 당시 기준시가(소득세법 §100①) · 필요경비 = 개산공제 ' + dr + '%(§97②2호, 시행령 §163⑥)');
      if (depr) F.push('감가상각비 ' + won0(depr) + ' : 기준시가 방식이라 취득가액에서 빼지 않음(책 649~651 · §97③ 문언은 「제2항에 따라 필요경비를 계산할 때」 [확인 필요])');
    } else if (mode === 'conv') {
      if (!(saleStd > 0 && acqStd > 0)) { F.push('환산취득가액 : 양도·취득 당시 기준시가 둘 다 필요 — 입력 취득가액으로 계산'); return null; }
      acq = mulDiv(I.sale, acqStd, saleStd); o.conv = acq; o.deemed = deemed;
      acq = Math.max(0, acq - depr);
      var a1 = acq + deemed, b1 = capex + sellC;
      o.expPick = a1 >= b1 ? 'conv' : 'actual'; if (a1 >= b1) exp = deemed; else { acq = 0; exp = b1; }
      F.push('환산취득가액 = 양도가액 × 취득 당시 기준시가 ÷ 양도 당시 기준시가 = ' + won0(o.conv) + '(시행령 §176의2②2호) · 필요경비 = MAX(가목 환산' + (depr ? ' − 감가상각비 ' + won0(depr) : '') + ' + 개산공제 ' + won0(a1) + ', 나목 자본적지출 + 양도비 ' + won0(b1) + ')(소득세법 §97②2호 단서)' + (a1 >= b1 ? '' : ' → 나목 적용, 취득가액 0원'));
    } else if (mode === 'trade' || mode === 'appr') {
      exp = deemed; o.deemed = deemed;
      F.push((mode === 'trade' ? '매매사례가액' : '감정가액') + ' 취득가액 : 필요경비 = 개산공제 ' + dr + '% ' + won0(deemed) + '(§97②2호 본문, 시행령 §163⑥)' + (acqStd ? '' : ' · 취득 당시 기준시가 없음 → 개산공제 0 [확인 필요]'));
    } else { acq = I.acq + aex; exp = (capex || sellC || aex) ? capex + sellC : Math.round(+I.exp || 0); }
    if (depr && mode !== 'std' && mode !== 'conv') { acq = Math.max(0, acq - depr); F.push('사업소득 필요경비에 넣은 감가상각비 ' + won0(depr) + ' → 취득가액에서 뺌(소득세법 §97③)'); }
    o.acq = acq; o.exp = exp; o.capex = capex; o.sellCost = sellC; o.acqExp = aex; o.depr = depr;
    var nbq = q.newBuild;
    if (nbq && nbq.on && (mode === 'conv' || mode === 'appr')) {
      var bd = nbq.buildD || '', in5 = !!bd && I.saleDate <= addY(bd, 5), extOK = nbq.kind !== 'ext' || +nbq.area > 85;
      var base = Ms(nbq.bldVal) || (mode === 'conv' ? o.conv : I.acq);
      if (!Mn(nbq.bldVal)) D.push('환산가액 가산세 대상 = 취득가액 전체 ' + won0(base) + '(토지분 포함, 건물분 가액 미입력)');
      o.pen114 = in5 && extOK ? Math.floor(base * 5 / 100) : 0;
      F.push('환산·감정가액 가산세(소득세법 §114의2) : ' + (o.pen114 ? won0(base) + ' × 5% = ' + won0(o.pen114) + ' 결정세액에 더함(산출세액 없어도 · ②) · 지방소득세에도 0.5% ' + won0(Math.floor(o.pen114 / 10)) + ' 더함(지방세법 §103의9②)' : (in5 ? '' : '신축·증축일부터 5년 지남 또는 날짜 없음 — ') + (extOK ? '' : '증축 85㎡ 이하 — ') + '대상 아님'));
      o.penMode = q.penExempt === 'drop' ? 'drop' : 'keep';
    }
    return { o: o, F: F, D: D };
  };
  YS.hold = function (I) {
    var h = I.hold, F = [], sd = I.saleDate;
    if (h.kind === 'inh' && h.decAcqD) { I._rateFrom = h.decAcqD; F.push('상속 자산 세율 보유기간 = 피상속인 취득일 ' + h.decAcqD + '부터(소득세법 §104②1호) · 장기보유특별공제, 비과세 보유기간 = 상속개시일(취득일 칸)부터(§95④)'); }
    if (h.kind === 'inh' && h.sameHH) { var sf = h.sameFrom || h.decAcqD; if (sf) { I._ntHoldFrom = sf; I._hxHoldFrom = sf;    I._resAdd = (+I._resAdd || 0) + (+h.sameRes || 0); F.push('동일세대 상속 : 상속개시 전 동일세대로 보유·거주한 기간 통산(시행령 §154⑧3호) — 비과세 판정 보유 ' + sf + '부터, 거주 +' + (+h.sameRes || 0) + '년 · 장기보유특별공제 표2 기간엔 넣지 않음'); } }
    if (h.rebuild && h.rebuild.on && h.rebuild.origAcqD) { I._ntHoldFrom = h.rebuild.origAcqD; I._resAdd = (+I._resAdd || 0) + (+h.rebuild.origRes || 0); F.push('멸실 재건축 주택 : 멸실 주택 보유·거주 통산(시행령 §154⑧1호) — 비과세 판정 보유 ' + h.rebuild.origAcqD + '부터'); }
    if (h.nrConv && h.nrConv.on && h.nrConv.convD) {
      var nh = fullYears(I.acqDate, h.nrConv.convD);
      if (nh >= 3 && h.nrConv.lived !== false) { I._ntNeedY = 3; F.push('비거주자 3년 이상 보유·거주 상태로 거주자 전환 : 보유·거주 통산, 비과세 보유 3년 필요(시행령 §154①, ⑧2호)'); }
      else { I._ntHoldFrom = h.nrConv.convD; F.push('비거주자 → 거주자 전환(비거주 보유 ' + nh + '년 — 3년 미만 또는 거주 안 함) : 비과세 보유기간 = 거주자 전환일 ' + h.nrConv.convD + '부터로 봄(책 187~205 · 원문 = §154⑧2호 반대해석 [확인 필요])'); }
    }
    if (h.convHouseD) { I._ntHoldFrom = h.convHouseD; I._convHouse = h.convHouseD; F.push('주택 외 건물 주거용 전환 : 비과세 보유기간 = 사실상 주거용 사용일 ' + h.convHouseD + '부터(시행령 §154⑤) · 장기보유특별공제 = ' + (sd >= '2025-01-01' ? '주택 아닌 기간 표1 + 주택 기간 표2(보유 몫 한도 40%) + 주택 기간 거주(소득세법 §95⑤⑥ · 2025.1.1. 이후 양도분)' : '2024.12.31. 이전 양도 — §95⑤ 시행 전 계산') + (sd >= '2028-01-01' ? ' · 2028.1.1. 이후 양도는 거주 중심 개정 공제율로 계산 [확인 필요]' : '')); }
    var w = h.resWaive || 'none';
    if (w === 'rent5') { I._ntFree = true; F.push('건설임대·공공매입임대 임차일부터 세대전원 5년 이상 거주 후 분양전환 양도 — 보유·거주 제한 없음(시행령 §154①1호)'); }
    if (w === 'expr') { var en = h.exprNoticeD || ''; if (!en || I.acqDate < en) { I._ntFree = true; F.push('협의매수·수용(사업인정고시일 전 취득) — 보유·거주 제한 없음(시행령 §154①2호가 · 잔존주택 5년 안 양도 포함)'); } else F.push('수용 면제 안 됨 — 사업인정고시일(' + en + ') 뒤 취득'); }
    if (w === 'abroad') { I._ntFree = true; F.push('1년 이상 국외 취학·근무로 세대전원 출국 + 출국일 1주택 + 출국일부터 2년 안 양도 — 보유·거주 제한 없음(시행령 §154①2호다)'); }
    if (w === 'unavoid') { var ry = (+I.resY || 0) + (+I.resM || 0) / 12; if (ry >= 1) { I._ntFree = true; F.push('1년 이상 거주 주택을 취학·근무·질병 등 부득이한 사유로 양도 — 보유·거주 제한 없음(시행령 §154①3호 · 소득칙 §71③)'); } else F.push('부득이 사유 면제 안 됨 — 거주 1년 미만(시행령 §154①3호)'); }
    if (w === 'lease1912') { if (!h.l1912Bad) { I._resWaive = true; F.push('조정대상지역 1주택을 임대하려고 2019.12.16. 이전 사업자등록 + 임대사업자 등록 신청 — 거주요건 면제(옛 시행령 §154①4호 · 부칙 제30395호 §38②) · 장특 표2 는 거주 2년 필요(§159의4)'); } else F.push('옛 §154①4호 면제 안 됨 — 임대의무기간 중 양도(민특법 §43 위반) 또는 임대료 연 5% 초과(옛 §154①4호 단서)'); }   
    if (w === 'preAdj') { I._resWaive = true; F.push('조정대상지역 공고일 이전 매매계약·계약금 지급 + 그날 무주택 세대 — 거주요건 면제(시행령 §154①5호)'); }
    return F;
  };
  YS.LXZ = { capRes: [3, '수도권 도시지역 주거·상업·공업지역 3배'], capGreen: [5, '수도권 도시지역 녹지지역 5배'], outCap: [5, '수도권 밖 도시지역 5배'], nonUrban: [10, '도시지역 밖 10배'] };
  YS.mix = function (I) {
    var m = I.mix, F = [], ha = +m.houseArea || 0, oa = +m.otherArea || 0;
    if (!(ha > 0) || !(oa >= 0)) return { F: ['겸용주택 : 주택·주택 외 연면적 입력 필요'] };
    var pct = m.houseValPct != null && m.houseValPct !== '' ? Math.min(100, Math.max(0, +m.houseValPct)) : ha / (ha + oa) * 100;
    var whole = Math.max(+I.whole || 0, I.sale), HP = hiAt(I.saleDate), hi = whole > HP, post22 = I.saleDate >= '2022-01-01', ratio, why;
    if (ha > oa && !(hi && post22)) { ratio = 0; why = '주택 연면적 > 주택 외 → 전부 주택(시행령 §154③ 본문)' + (hi ? ' · 2021.12.31. 이전 양도' : ' · 12억원 이하'); }
    else if (ha > oa) { ratio = 1 - pct / 100; why = '2022.1.1. 이후 양도 고가 겸용주택(전체 ' + won0(whole) + ' > 12억원) → 주택 부분만 주택(시행령 §160① 괄호, §156②) · 주택 외 부분 ' + (ratio * 100).toFixed(2) + '% 따로 과세'; }
    else { ratio = 1 - pct / 100; why = '주택 연면적 ≤ 주택 외 → 주택 부분만 주택(시행령 §154③ 단서) · 부수토지 = 전체 토지 × 주택 연면적 비율(§154④)'; }
    F.push('겸용주택 : ' + why + ' · 가액 비율 = ' + (m.houseValPct != null && m.houseValPct !== '' ? '입력 ' + pct + '%' : '연면적 비율 ' + pct.toFixed(2) + '%(기본)') + ' · 실제 안분 = 기준시가·감정가액 비율 [확인 필요]');
    if (ha > oa && hi && post22) F.push('고가 겸용주택 주택 부분 12억원 판정·안분 금액 : 판정 = 전체 가액(§156②), 안분 = 주택 부분 양도가액으로 계산 [확인 필요]');
    return { ratio: ratio, F: F, pct: pct, houseArea: ha, otherArea: oa, wholeForHi: ha > oa && hi && post22 };
  };
  YS.s69Part = function (q, income) {   
    if (!q.inclD) return { part: income, why: '편입 없음 — 양도소득금액 전부' };
    var a = +q.stdAcq || 0, b = +q.stdIncl || 0, c = +q.stdSale || 0;
    if (!(c > a)) return { part: income, why: '기준시가 3칸 없음 — 전부로 계산 [확인 필요]', cfm: true };
    return { part: Math.min(income, mulDiv(income, Math.max(0, b - a), c - a)), why: '양도소득금액 × (편입일 기준시가 − 취득 기준시가) ÷ (양도 기준시가 − 취득 기준시가)(조특령 §66⑦)' };
  };
  YS.stdPart = function (inc, a, b, c) {   
    a = +a || 0; b = +b || 0; c = +c || 0;
    if (!a && !b && !c) return { part: inc, cfm: true, why: '기준시가 칸 없음 — 소득 전부로 계산 [확인 필요]' };
    var num = b - a, den = c - a, why = '× (' + won0(b) + ' − ' + won0(a) + ') ÷ (' + won0(c) + ' − ' + won0(a) + ')';
    if (den <= 0) return num > 0 ? { part: inc, why: why + ' · 양도 기준시가 ≤ 취득, 기준일 > 취득 → 전부(부동산거래관리과-525 2010.4.7.)' } : { part: 0, why: why + ' · 0(법규재산2014-2035 2014.11.20.)' };
    if (num <= 0) return { part: 0, why: why + ' · 분자 0 이하 → 0(사전-2018-법령해석재산-0721)' };
    return { part: Math.min(inc, mulDiv(inc, num, den)), why: why + (num > den ? ' · 안분값 > 소득 → 과세대상소득금액 한도(조특법 각 조 후단)' : '') };
  };
  var inclPart = function (q, inc, CK, nm) {   
    if (!q.inclD) return { part: inc, why: '편입 없음 — 소득 전부' };
    var P = YS.s69Part(q, inc); if (P.cfm) CK.push(nm + ' 감면소득 : ' + P.why);
    return { part: P.part, why: P.why + ' · 편입일·환지예정지 지정일 중 먼저 온 날(대법 2016두57038)' };
  };
  var inR = function (d, a, b) { return !!d && d >= a && d <= b; };
  var decAcq = function (I) { return (I.hold && I.hold.kind === 'inh' && I.hold.decAcqD) ? I.hold.decAcqD : I.acqDate; };
  var Fm = function (k, label, t, d) { return [k, label, t || 'c', d == null ? '' : d]; };
  var INCL = [Fm('inclD', '주거지역 등 편입·환지예정지 지정일', 'd'), Fm('stdAcq', '취득 기준시가', 'm'), Fm('stdIncl', '편입일 기준시가', 'm'), Fm('stdSale', '양도 기준시가(수용 = 보상 산정 기초)', 'm'), Fm('cityInclOver3', '시 주거·상업·공업지역 편입(환지예정지 지정) 3년 지남 — 감면 제외', 'c', 0)];
  var STD5 = [Fm('stdAcq', '취득 당시 기준시가', 'm'), Fm('std5', '취득일부터 5년 되는 날 기준시가', 'm'), Fm('stdSale', '양도 당시 기준시가', 'm')];
  YS.RLAW = {
    '69의2': { law: '조특법 §69의2 축사용지', g: ['A'], free: 1, kind: 'tax', f: [Fm('useY', '직접 축산 연수', 'n', 8), Fm('reside', '축사용지 소재지 거주(같은·연접 시군구, 30km)', 'c', 1), Fm('close', '폐업을 위한 양도(축산기간 및 폐업확인서)', 'c', 1), Fm('area', '축사용지 면적(㎡ · 비우면 전부)', 'n'), Fm('totArea', '양도 토지 전체 면적(㎡)', 'n')].concat(INCL) },
    '69의3': { law: '조특법 §69의3 어업용 토지등', g: ['A'], free: 1, kind: 'tax', f: [Fm('useY', '직접 어업 사용 연수', 'n', 8), Fm('reside', '소재지 거주', 'c', 1)].concat(INCL) },
    '69의4': { law: '조특법 §69의4 자경산지', g: ['A'], free: 1, kind: 'tax', f: [Fm('apprD', '산림경영계획 인가일', 'd'), Fm('mgmtY', '직접 경영 연수(비우면 인가일~양도일)', 'n'), Fm('reside', '산지 소재지 거주', 'c', 1)].concat(INCL) },
    '70': { law: '조특법 §70 농지대토', g: ['A', 'A70'], free: 1, kind: 'tax', f: [Fm('oldY', '종전 농지 재촌 경작 연수', 'n', 4), Fm('reside', '농지 소재지 거주', 'c', 1), Fm('newAcqD', '신규 농지 취득일', 'd'), Fm('expr', '종전 농지 협의매수·수용(2년)', 'c', 0), Fm('oldA', '종전 농지 면적(㎡)', 'n'), Fm('newA', '신규 농지 면적(㎡)', 'n'), Fm('oldV', '종전 농지 양도가액', 'm'), Fm('newV', '신규 농지 취득가액', 'm'), Fm('newStartD', '신규 농지 경작 개시일', 'd'), Fm('unavoid', '질병·휴경 등 부득이(경작 개시 2년)', 'c', 0), Fm('sumY', '종전 + 신규 합산 경작 연수(사후관리)', 'n')].concat(INCL) },
    '66': { law: '조특법 §66 영농조합법인 현물출자', g: ['A'], free: 1, kind: 'tax', f: [Fm('inkD', '현물출자일', 'd'), Fm('farmY', '직접 경작 연수', 'n', 4), Fm('reside', '농지 소재지 거주', 'c', 1), Fm('debt', '법인이 인수한 채무', 'm')].concat(INCL) },
    '68': { law: '조특법 §68 농업회사법인 현물출자', g: ['A'], free: 1, kind: 'tax', f: [Fm('inkD', '현물출자일', 'd'), Fm('farmY', '직접 경작 연수', 'n', 4), Fm('reside', '농지 소재지 거주', 'c', 1), Fm('debt', '법인이 인수한 채무', 'm')].concat(INCL) },
    '67': { law: '조특법 §67④ 영어조합·어업회사법인 현물출자', g: ['A'], free: 1, kind: 'tax', f: [Fm('inkD', '현물출자일', 'd'), Fm('useY', '육상해수양식·수산종자생산 직접 사용 연수', 'n', 4), Fm('reside', '소재지 거주', 'c', 1), Fm('debt', '법인이 인수한 채무', 'm')].concat(INCL) },
    '70의2': { law: '조특법 §70의2 경영회생 농지 환매', g: [], free: 0, kind: 'refund', f: [Fm('paid', '한국농어촌공사 양도 때 낸 양도소득세', 'm'), Fm('farmer', '농업인 · 직접 경작·축산 농지등', 'c', 1), Fm('lease', '공사에서 임차해 직접 경작·축산', 'c', 1), Fm('buyback', '임차기간 안 환매', 'c', 1), Fm('kD', '한국농어촌공사에 양도한 날(2029.12.31.까지 · 비우면 판정 안 함)', 'd')] },
    '85의10': { law: '조특법 §85의10 국가에 양도하는 산지', g: ['Ax'], free: 0, kind: 'tax', f: [Fm('outCity', '도시지역 밖 산지', 'c', 1), Fm('toState', '국유림법 §18 국가에 양도', 'c', 1)] },
    '77의2': { law: '조특법 §77의2 대토보상', g: ['B', 'B2'], free: 0, kind: 'tax', f: [Fm('mode', '방식', 's:red=세액감면 40%|defer=과세이연', 'red'), Fm('notifD', '사업인정고시일', 'd'), Fm('daeto', '대토보상액', 'm'), Fm('totComp', '총보상액', 'm')] },
    '77의3': { law: '조특법 §77의3 개발제한구역', g: ['B'], free: 0, kind: 'tax', f: [Fm('type', '구분', 's:in=구역 안 매수청구·협의매수(①)|out=해제된 토지 협의매수·수용(②)', 'in'), Fm('zoneD', '개발제한구역 지정일', 'd'), Fm('buyD', '매수청구일·협의매수일(①)', 'd'), Fm('releaseD', '해제일(②)', 'd'), Fm('notifD', '사업인정고시일(②)', 'd'), Fm('ez', '해제 전 경제자유구역 등 지정(5년)', 'c', 0), Fm('reside', '취득일~매수청구일(고시일) 소재지 거주', 'c', 1)] },
    '85의7': { law: '조특법 §85의7 공익사업 공장 이전', g: [], free: 0, kind: 'defer', f: [Fm('runY', '사업인정고시일부터 소급 가동 연수', 'n', 2), Fm('land5', '2년 미만 가동 — 1년 가동 + 5년 보유 토지', 'c', 0), Fm('area', '이전 지역 요건(시행령 지역)', 'c', 1), Fm('move', '양도일부터 3년(부득이 6년) 안 지방공장 취득·사업 개시', 'c', 1), Fm('newV', '지방공장 취득가액', 'm'), Fm('oldV', '기존공장 양도가액(비우면 양도가액)', 'm')] },
    '85의8': { law: '조특법 §85의8 중소기업 공장 이전', g: [], free: 0, kind: 'defer', f: [Fm('runY', '공장시설 갖추고 사업한 연수', 'n', 2), Fm('sme', '중소기업', 'c', 1), Fm('area', '수도권과밀억제권역 밖 이전 또는 같은 산업단지 안 이전', 'c', 1), Fm('move', '이전 방법(신규 2년 안 기존 양도 · 기존 양도 3년 안 신규)', 'c', 1), Fm('newV', '신규공장 취득가액', 'm'), Fm('oldV', '기존공장 양도가액(비우면 양도가액)', 'm')] },
    '85의9': { law: '조특법 §85의9 물류시설 이전', g: [], free: 0, kind: 'defer', f: [Fm('useY', '사업인정고시일부터 소급 사용 연수', 'n', 5), Fm('area', '이전 지역 요건', 'c', 1), Fm('move', '이전 방법(2년 · 3년, 부득이 6년)', 'c', 1), Fm('newV', '지방물류시설 취득가액', 'm'), Fm('oldV', '기존물류시설 양도가액(비우면 양도가액)', 'm')] },
    '83': { law: '조특법 §83 박물관 등 이전(2022.12.31. 일몰)', g: [], free: 0, kind: 'defer', f: [Fm('runY', '운영 연수', 'n', 3), Fm('move', '이전 요건(2년 · 1년, 건설 3년)', 'c', 1), Fm('newV', '신규시설 취득가액', 'm'), Fm('oldV', '종전시설 양도가액(비우면 양도가액)', 'm')] },
    '97': { law: '조특법 §97 장기임대주택', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('capApt', '수도권 소재 아파트(양도기한 2029.12.31. · 그 밖 2031.12.31.)', 'c', 0), Fm('kindR', '임대주택', 's:gen=일반(본문 · 50%/10년 100%)|build=건설임대(단서 100%)|buy=매입임대 1995.1.1. 이후 취득·임대, 미입주(단서 100%)', 'gen'), Fm('startD', '임대개시일', 'd'), Fm('rentY', '임대기간(년)', 'n', 5), Fm('n5', '5호 이상 임대', 'c', 1), Fm('small', '국민주택(부수토지 연면적 2배 이내)', 'c', 1), Fm('built', '1986.1.1.~2000.12.31. 신축 또는 1985.12.31. 이전 신축 공동주택 1986.1.1. 미입주', 'c', 1)] },
    '97의2': { law: '조특법 §97의2 신축임대주택', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('capApt', '수도권 소재 아파트(양도기한 2029.12.31. · 그 밖 2031.12.31.)', 'c', 0), Fm('rentY', '임대기간(년)', 'n', 5), Fm('n2', '신축임대주택 1호 포함 2호 이상 임대', 'c', 1), Fm('small', '국민주택', 'c', 1), Fm('period', '1999.8.20.~2001.12.31. 신축(건설임대) · 계약금 지급(매입임대) 요건', 'c', 1), Fm('reg', '임대사업자 등록', 'c', 1)] },
    '97의3': { law: '조특법 §97의3 장기일반민간임대주택 장특 특례', g: [], free: 0, kind: 'lt', house: 1, f: [Fm('build', '민간건설임대(2027.12.31.까지 등록) — 끄면 매입임대(2020.12.31.까지)', 'c', 0), Fm('regD', '장기일반·공공지원 등록일', 'd'), Fm('rentY', '등록 후 계속 임대기간(년)', 'n', 10), Fm('rent5', '임대료·보증금 5% 증액 제한 준수', 'c', 1), Fm('small', '국민주택규모 이하', 'c', 1), Fm('std', '임대개시일 기준시가(2018.9.14. 이후 취득분)', 'm'), Fm('cap', '수도권(6억원 · 밖 3억원)', 'c', 1), Fm('aptX', '2020.7.11. 이후 아파트 장기일반 등록 신청·단기 → 장기 변경 신고', 'c', 0), Fm('stdAcq', '취득일 기준시가', 'm'), Fm('stdStart', '임대개시일 기준시가', 'm'), Fm('stdEnd', '임대기간 마지막 날 기준시가', 'm'), Fm('stdSale', '양도일 기준시가', 'm')] },
    '97의4': { law: '조특법 §97의4 장기임대주택 장특 추가공제', g: [], free: 0, kind: 'lt', house: 1, f: [Fm('regD', '임대 등록일(2018.3.31. 이전)', 'd'), Fm('rentY', '임대기간(년)', 'n', 6), Fm('std', '임대개시일 기준시가', 'm'), Fm('cap', '수도권(6억원 · 밖 3억원)', 'c', 1)] },
    '97의5': { law: '조특법 §97의5 장기일반민간임대주택 100% 감면', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('contractD', '취득일(계약금 납부일 · 비우면 취득일)', 'd'), Fm('reg3m', '취득일부터 3개월 안 장기일반·공공지원 등록', 'c', 1), Fm('rentY', '등록 후 계속 임대기간(년)', 'n', 10), Fm('rent5', '임대료 5% 증액 제한 준수', 'c', 1), Fm('stdAcq', '취득 당시 기준시가', 'm'), Fm('stdEnd', '임대기간 마지막 날 기준시가', 'm'), Fm('stdSale', '양도 당시 기준시가', 'm')] },
    '98': { law: '조특법 §98 미분양 국민주택(20% 세율)', g: [], free: 0, kind: 'rate', house: 1, f: [Fm('capApt', '수도권 소재 아파트(양도기한 2029.12.31. · 그 밖 2031.12.31.)', 'c', 0), Fm('unsold', '서울 밖 미분양 국민주택 · 시장 등 확인 · 최초 분양', 'c', 1)] },
    '98의2': { law: '조특법 §98의2 지방 미분양주택', g: [], free: 0, kind: 'rate', house: 1, f: [Fm('unsold', '수도권 밖 미분양·신규분양주택(사업주체 최초 계약)', 'c', 1)] },
    '98의3': { law: '조특법 §98의3 서울 밖 미분양주택', g: [], free: 7, kind: 'tax', house: 1, f: [Fm('dense', '수도권과밀억제권역(60%)', 'c', 0), Fm('unsold', '미분양주택 유형(사업주체 최초 계약 · 자기건설 등) · 확인 날인', 'c', 1), Fm('areaOK', '과밀억제권역이면 대지 660㎡ · 연면적 149㎡ 이내', 'c', 1)].concat(STD5) },
    '98의4': { law: '조특법 §98의4 비거주자 주택 취득', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('nrBoth', '취득일·양도일 모두 국내사업장 없는 비거주자', 'c', 1), Fm('notUnsold', '§98의3 미분양주택 아님', 'c', 1)] },
    '71의3': { law: '조특법 §71의3 고령자 등 수도권 1주택 → 수도권 밖 이주 한시 감면(2026.12.22. 공포)', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('age60', '양도일 기준 만 60세 이상(본인 · 배우자 나이 등 시행령)', 'c', 1), Fm('capArea', '수도권 소재 주택', 'c', 1), Fm('res2', '양도일 현재 2년 이상 계속 거주 중', 'c', 1), Fm('third', '특수관계인(직계비속 등 친족, 지배법인 등) 외 제3자에게 양도', 'c', 1), Fm('move6', '양도일 전후 6개월 안 본인·배우자 수도권 밖 이주(주민등록 + 실제 거주)', 'c', 1), Fm('buyLocal', '60세 미만이면 — 양도일 전후 6개월 안 수도권 밖 주택(이주주택) 취득 + 그 집으로 이주', 'c', 0), Fm('share', '지분·분할양도 비율(%) — 감면 한도 안분', 'n', 100)] },
    '97의11': { law: '조특법 §97의11 조정대상지역 매입임대 아파트 과세특례(2026.12.22. 공포)', g: [], free: 0, kind: 'lt', house: 1, f: [Fm('auto', '임대의무기간 종료 후 자동 등록말소된 조정대상지역 매입임대 아파트(4년 단기, 8년 장기일반)', 'c', 1), Fm('baseD', '기산일(의무임대종료일, 조정대상지역 지정 공고일, 재건축·재개발 이전고시일 중 가장 늦은 날)', 'd'), Fm('stdAcq', '취득일 기준시가', 'm'), Fm('stdStart', '임대개시일 기준시가', 'm'), Fm('stdEnd', '임대기간 마지막 날 기준시가', 'm'), Fm('stdSale', '양도일 기준시가', 'm')] },
    '97의11공': { law: '조특법 §97의11⑥ 매입임대 아파트 공공 양도 감면(2026.12.22. 공포 · 신설)', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('auto', '임대의무기간 종료 후 자동 등록말소된 조정대상지역 매입임대 아파트(4년 단기, 8년 장기일반)', 'c', 1), Fm('pub', '공공지원민간임대(민간매입) 또는 공공매입임대주택으로 공급하려는 자(시행령)에게 양도', 'c', 1), Fm('used', '이 사람이 앞서 §97의11⑥ 으로 감면받은 세액 합계(원)', 'm'), Fm('share', '지분 비율(%) — 감면 한도 안분', 'n', 100)] },
    '30의8': { law: '조특법 §30의8 제3자 사업승계 주식·사업용자산 양도 감면(2026.12.22. 공포)', g: [], free: 0, kind: 'tax', stock: 1, f: [Fm('mgmtY', '매도자 경영연수(년 · 피승계기업 계속 경영)', 'n', 20), Fm('age60', '매도자 = 60세 이상 최대주주 또는 최대출자자', 'c', 1), Fm('bizOK', '피승계기업 = 가업상속공제 대상 업종 주된 사업 + 중소기업 또는 중견기업(3년 평균 매출액 5천억원 미만)', 'c', 1), Fm('buyer', '매수자 = 같은 대분류 업종 10년 이상 경영한 개인·기업 또는 5년 이상 근무한 임직원', 'c', 1), Fm('ratio', '사업승계 위해 일정 비율 이상 양도(유형·비율 = 대통령령)', 'c', 1)] },
    '98의5': { law: '조특법 §98의5 수도권 밖 미분양주택', g: [], free: 7, kind: 'tax', house: 1, f: [Fm('offer', '입주자 모집공고 분양가격', 'm'), Fm('price', '계약 매매가격', 'm'), Fm('unsold', '2010.2.11. 현재 수도권 밖 미분양 · 최초 계약', 'c', 1)].concat(STD5) },
    '98의6': { law: '조특법 §98의6 준공후미분양주택(2011)', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('type', '유형', 's:1=사업주체가 2년 이상 임대한 주택 취득(①1호)|2=취득 후 5년 이상 임대(①2호)', '1'), Fm('std', '취득 당시 기준시가(6억원 이하)', 'm'), Fm('area', '연면적·전용면적(㎡ · 149㎡ 이하)', 'n'), Fm('rentOK', '임대 요건(2011.12.31. 이전 임대계약 · 등록)', 'c', 1)].concat(STD5) },
    '98의7': { law: '조특법 §98의7 미분양주택(2012)', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('contractD', '최초 매매계약일(비우면 취득일)', 'd'), Fm('unsold', '2012.9.24. 현재 미분양 · 사업주체 최초 계약', 'c', 1)].concat(STD5) },
    '98의8': { law: '조특법 §98의8 준공후미분양주택(2015)', g: [], free: 0, kind: 'inc', house: 1, f: [Fm('contractD', '최초 매매계약일(비우면 취득일)', 'd'), Fm('area', '연면적·전용면적(㎡ · 135㎡ 이하)', 'n'), Fm('rent5', '5년 이상 임대 · 등록 · 2015.12.31. 이전 임대계약', 'c', 1)].concat(STD5) },
    '99': { law: '조특법 §99 신축주택(1998~1999)', g: [], free: 0, kind: 'inc', house: 1, f: [Fm('period', '1998.5.22.~1999.6.30.(국민주택 1999.12.31.) 최초 계약·사용승인', 'c', 1), Fm('hi', '고가주택(감면 제외)', 'c', 0), Fm('redev', '재개발·재건축 신축(종전주택 기준시가로 안분)', 'c', 0), Fm('stdOldAcq', '종전주택 취득 당시 기준시가', 'm')].concat(STD5) },
    '99의2': { law: '조특법 §99의2 신축주택 등(2013)', g: [], free: 0, kind: 'tax', house: 1, f: [Fm('contractD', '최초 매매계약일(비우면 취득일)', 'd'), Fm('area', '연면적·전용면적(㎡ · 85㎡ 이하면 가액 무관)', 'n'), Fm('seller', '사업주체 등 · 1세대1주택자 주택 최초 계약', 'c', 1), Fm('stamp', '시장·군수·구청장 확인 날인', 'c', 1)].concat(STD5) },
    '99의3': { law: '조특법 §99의3 신축주택(2000~2003)', g: [], free: 0, kind: 'inc', house: 1, f: [Fm('contractD', '최초 계약·계약금 납부일(자기건설 = 사용승인일 · 비우면 취득일)', 'd'), Fm('area', '지역 요건(고가주택·서울·과천·5대 신도시 2003.1.1. 이후 등 제외)', 'c', 1), Fm('hi', '고가주택(감면 제외)', 'c', 0), Fm('redev', '재개발·재건축 신축(종전주택 기준시가로 안분)', 'c', 0), Fm('stdOldAcq', '종전주택 취득 당시 기준시가', 'm')].concat(STD5) },
    '99의4': { law: '조특법 §99의4 농어촌주택·고향주택', g: [], free: 0, kind: 'count', house: 1, f: [Fm('kindH', '구분', 's:rural=농어촌주택|home=고향주택', 'rural'), Fm('ruralAcqD', '농어촌주택등 취득일', 'd'), Fm('std', '취득 당시 기준시가(주택 + 토지)', 'm'), Fm('hanok', '한옥(4억원)', 'c', 0), Fm('area', '지역 요건(읍·면 · 인구 20만 이하 시 동 · 수도권·도시지역·조정·허가구역·관광단지 밖 / 고향 = 별표 시)', 'c', 1), Fm('notNear', '일반주택과 같거나 연접한 읍·면·동(시) 아님', 'c', 1), Fm('preOwned', '양도 주택 = 농어촌주택등 취득 전부터 보유', 'c', 1)] },
    '71의2': { law: '조특법 §71의2 인구감소지역주택', g: [], free: 0, kind: 'count', house: 1, f: [Fm('popAcqD', '인구감소지역주택 취득일', 'd'), Fm('zone', '지역', 's:pop=수도권 밖 인구감소지역|popCap=수도권 인구감소지역(접경·광역시 군)|concern=수도권 밖 인구감소관심지역|other=수도권 밖 그 밖 지역(§71의2①3호 · 2027.1.1. 이후 취득)', 'pop'), Fm('std', '취득 당시 기준시가(주택 + 토지)', 'm'), Fm('sameSgg', '종전 주택과 같은 시군구(제외)', 'c', 0), Fm('bunyang', '분양권으로 취득(제외)', 'c', 0), Fm('preOwned', '양도 주택 = 인구감소지역주택 취득 전부터 보유', 'c', 1)] },
    '98의9': { law: '조특법 §98의9 수도권 밖 준공후미분양주택', g: [], free: 0, kind: 'count', house: 1, f: [Fm('newAcqD', '준공후미분양주택 취득일', 'd'), Fm('area', '전용면적(㎡ · 85㎡ 이하)', 'n'), Fm('price', '취득가액(7억원 · 2026.2.26. 이전 취득 6억원)', 'm'), Fm('outCap', '수도권 밖', 'c', 1), Fm('seller', '사업주체·시공자에게서 최초 계약 · 사용승인까지 미분양', 'c', 1), Fm('preOwned', '양도 주택 = 미분양주택 취득 전부터 보유', 'c', 1)] },
    'exH': { law: '감면주택 주택 수 제외(조특법 각 조 「소유주택으로 보지 아니한다」)', g: [], free: 0, kind: 'count', house: 1, f: [Fm('of', '다른 주택의 감면 조문', 's:97=§97|97의2=§97의2|98=§98(조특령 §98②)|98의2=§98의2|98의3=§98의3|98의5=§98의5|98의6=§98의6|98의7=§98의7|98의8=§98의8|99의2=§99의2|99=§99(2007.12.31.까지 양도)|99의3=§99의3(2007.12.31.까지 양도)', '98의3'), Fm('n', '그 감면주택 수', 'n', 1)] },
    '14': { law: '조특법 §14 창업기업 등 출자 주식 비과세', g: [], free: 7, kind: 'exempt', stock: 1, f: [Fm('type', '출자 유형(①각 호)', 's:2=벤처투자조합 등 출자|4=벤처기업 직접 출자(3년)|8=크라우드펀딩(3년)|etc=그 밖 호', '4'), Fm('acqOK', '그 호 취득 기간(2028.12.31.까지 등)', 'c', 1), Fm('method', '설립 시 납입 · 7년 안 유상증자 등 §13② 방법', 'c', 1), Fm('hold3', '출자일부터 3년 지남(4호 · 8호)', 'c', 1), Fm('noRel', '특수관계 없음', 'c', 1), Fm('still', '양도일 현재 벤처기업 주식(4호 · 서면자본거래 2024-2703)', 'c', 1)] },
    '16의4': { law: '조특법 §16의4 벤처 주식매수선택권 양도세 과세특례', g: [], free: 0, kind: 'pre', stock: 1, f: [Fm('apply', '적격 선택권 · 특례 신청(2027.12.31. 이전 부여)', 'c', 1), Fm('exPrice', '행사 당시 실제 매수가액', 'm'), Fm('grantFMV', '부여 당시 시가', 'm'), Fm('c162', '§16의2 비과세 금액(C)', 'm'), Fm('d162', '시가 이하 발행이익 중 §16의2 비과세(D)', 'm')] },
    '16의5': { law: '조특법 §16의5 산업재산권 현물출자(2020.12.31. 일몰)', g: [], free: 0, kind: 'pre', stock: 1, f: [Fm('inD', '현물출자일', 'd'), Fm('ipAcq', '산업재산권 취득가액', 'm')] },
    '121의28': { law: '조특법 §121의28③ 주주 자산양도 대금 법인 증여', g: [], free: 0, kind: 'tax', f: [Fm('plan', '사업재편계획 승인 · 채무상환 전액 사용', 'c', 1), Fm('giftD', '법인에 증여한 날', 'd'), Fm('giftV', '법인에 증여한 양도대금', 'm')] },
    '121의30': { law: '조특법 §121의30 기업 간 주식등 교환', g: [], free: 0, kind: 'defer', stock: 1, f: [Fm('stage', '단계', 's:swap=교환(주식 전부 양도 · 과세이연)|sell=받은 교환양수법인 주식 처분', 'swap'), Fm('plan', '사업재편계획 · 특수관계 아닌 법인', 'c', 1), Fm('deferInc', '과세이연소득(처분 때)', 'm'), Fm('soldN', '처분한 교환양수법인 주식 수', 'n'), Fm('totN', '양수한 교환양수법인 주식 수', 'n')] },
    '121의34': { law: '조특법 §121의34 기회발전특구 이전', g: [], free: 0, kind: 'defer', f: [Fm('bizY', '수도권 계속 사업 연수', 'n', 3), Fm('sme', '중소기업(2년)', 'c', 0), Fm('move', '이전 방법(신규 2년 안 종전 양도 · 종전 양도 3년 안 신규)', 'c', 1), Fm('newV', '신규사업용부동산 취득가액', 'm'), Fm('oldV', '종전사업용부동산 양도가액(비우면 양도가액)', 'm')] },
    '31': { law: '조특법 §31 중소기업 간 통합 이월과세', g: [], free: 0, kind: 'defer', f: [Fm('sme', '중소기업 · 소비성서비스업 아님', 'c', 1), Fm('allAssets', '사업장별 주된 자산 모두 승계 · 사업 동일성', 'c', 1), Fm('stockV', '통합으로 취득한 주식가액', 'm'), Fm('netV', '소멸 사업장 순자산가액', 'm'), Fm('apply', '이월과세 적용신청', 'c', 1)] },
    '32': { law: '조특법 §32 법인전환 이월과세', g: [], free: 0, kind: 'defer', f: [Fm('method', '방법', 's:inkind=현물출자|transfer=사업 양도·양수(설립일부터 3개월 안 포괄 양도)', 'inkind'), Fm('capital', '신설 법인 자본금', 'm'), Fm('netV', '전환 사업장 순자산가액', 'm'), Fm('notConsum', '소비성서비스업 아님 · 사업장 전부 전환', 'c', 1), Fm('apply', '이월과세 적용신청서 제출(필수 · 대법 2016두48386)', 'c', 1), Fm('ownCap', '사업양수도 — 종전 사업자 본인 출자액(사업양도일 기준 · 비우면 판정 안 함)', 'm')] },
    '97의9': { law: '조특법 §97의9 프로젝트 부동산투자회사 현물출자', g: [], free: 0, kind: 'defer', f: [Fm('inD', '현물출자일', 'd'), Fm('within5', '설립 신고 수리일부터 5년 안', 'c', 1)] },
    '97의10': { law: '조특법 §97의10 공공매입임대주택 건설용 토지', g: [], free: 0, kind: 'tax', f: [Fm('agree', '공공주택사업자와 약정한 주택건설사업자에게 토지 양도', 'c', 1)] },
    'k89': { law: '소득세법 §89①2호 농지 교환·분합 비과세', g: [], free: 1, kind: 'exempt', f: [Fm('exType', '유형(시행령 §153①)', 's:1=국가·지자체 사업|2=국가·지자체 토지와|3=경작상 필요(새 농지 3년 재촌 경작)|4=농어촌정비법 등', '3'), Fm('v1', '내 토지가액', 'm'), Fm('v2', '상대 토지가액', 'm'), Fm('farm3y', '③ 새 농지 3년 이상 재촌 경작', 'c', 1)] }
  };
  YS.RHOUSE = ['97', '97의2', '97의3', '97의4', '97의5', '98', '98의2', '98의3', '98의4', '98의5', '98의6', '98의7', '98의8', '99', '99의2', '99의3'];
  YS.RJ = function (c, q, I, ctx) {
    var L = [], ok = true, S = I.saleDate, A = I.acqDate, inc = ctx.inc, CK = ctx.CK, D = ctx.D, nm = (YS.RLAW[c] || {}).law || c;
    if (YS.RLAW[c]) { var dfl = []; q = Object.assign({}, q); YS.RLAW[c].f.forEach(function (x) { if (q[x[0]] === undefined && x[3] !== '' && x[3] != null) { q[x[0]] = x[2] === 'c' ? !!x[3] : x[3]; dfl.push(x[0] + ' ' + (x[2] === 'c' ? (x[3] ? '참' : '거짓') : x[3])); } });
      if (dfl.length) D.push(nm + ' 칸 기본값 : ' + dfl.join(', ')); }
    var st = function (t, k, w) { L.push({ t: t, ok: !!k, why: w || '' }); if (!k) ok = false; return !!k; };
    var o = { rate: 100, part: inc, why: '' }, N = function (k) { return +q[k] || 0; };
    var land = function () { st('시 주거·상업·공업지역 편입(환지예정지 지정) 3년 지난 토지 아님(대규모개발 등 예외 · 조특령 §66④)', !q.cityInclOver3); var P = inclPart(q, inc, CK, nm); o.part = P.part; o.why = P.why; };
    var dl97 = function (q) { if (!rf(I)) return; var lim = q.capApt ? '2029-12-31' : '2031-12-31'; st(lim.slice(0, 4) + '.12.31.까지 양도(' + (q.capApt ? '수도권 아파트' : '수도권 아파트 아님') + ' · 양도기한 신설 = ' + TGs + ')', S <= lim, S); };
    var r5 = function (m, base) {   
      var w5 = S <= addY(A, 5); L.push({ t: '취득일부터 5년 ' + (w5 ? '안' : '지남') + ' 양도', ok: true, why: '5년 되는 날 ' + addY(A, 5) });
      if (w5) return true;
      var P = YS.stdPart(inc, q.stdAcq, q.std5, q.stdSale); if (P.cfm) D.push(nm + ' 5년간 소득 = 기준시가 칸 없어 소득 전부'); o.mode = 'inc'; o.part = Math.floor(P.part * (m || 100) / 100); o.why = '5년간 소득 = 양도소득금액 ' + P.why + (m && m !== 100 ? ' × ' + m + '%' : '') + ' → 과세대상소득금액에서 뺌'; return false;
    };
    switch (c) {
      case '69의2': st('축사용지 소재지 거주(조특령 §66의2①)', q.reside); st('8년 이상 직접 축산', N('useY') >= 8, N('useY') + '년'); st('폐업을 위한 양도', q.close); (rf(I) ? st('2011.7.25. 이후 양도(양도기한 삭제 · ' + TGs + ')', S >= '2011-07-25') : st('2011.7.25.~2028.12.31. 양도', inR(S, '2011-07-25', '2028-12-31'))); land();
        if (N('area') > 0 && N('totArea') > 0) { o.part = mulDiv(o.part, Math.min(N('area'), N('totArea')), N('totArea')); o.why += ' · 축사용지 면적 ' + N('area') + ' ÷ 전체 ' + N('totArea') + '㎡'; } break;
      case '69의3': st('어업용 토지등 소재지 거주(조특령 §66의3①)', q.reside); st('8년 이상 직접 어업 사용', N('useY') >= 8, N('useY') + '년'); (rf(I) ? st('2018.1.1. 이후 양도(양도기한 삭제 · ' + TGs + ')', S >= '2018-01-01') : st('2018.1.1.~2028.12.31. 양도', inR(S, '2018-01-01', '2028-12-31'))); land(); break;
      case '69의4': { var y = q.mgmtY !== '' && q.mgmtY != null ? N('mgmtY') : (q.apprD ? fullYears(q.apprD, S) : 0);
        o.rate = y >= 50 ? 50 : y >= 40 ? 40 : y >= 30 ? 30 : y >= 20 ? 20 : y >= 10 ? 10 : 0;
        st('산지 소재지 거주(조특령 §66의4①)', q.reside); st('산림경영계획 인가 후 10년 이상 직접 경영', y >= 10, y + '년 → ' + o.rate + '%(10년 단위 10~50%)'); st('2018.1.1. 이후 양도', S >= '2018-01-01'); land(); break; }
      case '70': { var post = S >= '2014-07-01', need = post ? 4 : 3, lim = q.expr ? 2 : 1;
        st('농지 소재지 거주(조특령 §67①)', q.reside); st('종전 농지 ' + need + '년 이상 재촌 경작', N('oldY') >= need, N('oldY') + '년' + (post ? '' : ' · 2014.6.30. 이전 양도 3년'));
        if (q.newAcqD) { var okT = q.newAcqD >= S ? q.newAcqD <= addY(S, lim) : S <= addY(q.newAcqD, 1); st(q.newAcqD >= S ? '종전 양도일부터 ' + lim + '년 안 신규 취득' : '신규 취득일부터 1년 안 종전 양도', okT, '신규 취득일 ' + q.newAcqD); }
        else st('신규 농지 취득일', false, '칸 없음');
        var aOK = N('oldA') > 0 && (post ? N('newA') * 3 >= N('oldA') * 2 : N('newA') * 2 >= N('oldA')), vOK = N('oldV') > 0 && (post ? N('newV') * 2 >= N('oldV') : N('newV') * 3 >= N('oldV'));
        st('신규 농지 = 종전 면적 ' + (post ? '2/3' : '1/2') + ' 이상 또는 가액 ' + (post ? '1/2' : '1/3') + ' 이상', aOK || vOK, '면적 ' + N('newA') + ' / ' + N('oldA') + '㎡ · 가액 ' + won0(N('newV')) + ' / ' + won0(N('oldV')));
        if (q.newStartD && q.newAcqD) { var b0 = q.newAcqD >= S ? q.newAcqD : S, l2 = q.unavoid ? 2 : 1; st('신규 농지 경작 개시 ' + l2 + '년 안', q.newStartD <= addY(b0, l2), '개시일 ' + q.newStartD); }
        if (q.sumY !== '' && q.sumY != null) st('종전 + 신규 합산 8년 이상 경작(사후관리 · 조특령 §67⑥)', N('sumY') >= 8, N('sumY') + '년'); else CK.push('§70 사후관리 : 신규 농지 경작 개시 1년(부득이 2년), 종전 + 신규 합산 8년 경작 — 못 채우면 감면세액 + 이자상당액(1일 22/100,000) 추징(§70④) [확인 필요]');
        st('2006.1.1. 이후 양도', S >= '2006-01-01'); land(); break; }
      case '66': case '68': case '67': {
        var d = q.inkD || S, fish = c === '67';
        st((fish ? '어업용 토지등 ' : '농지 ') + '소재지 거주', q.reside);
        if (fish) { st('4년 이상 직접 사용(2016.2.5. 이후 양도)', N('useY') >= 4 || S < '2016-02-05', N('useY') + '년');
          if (rf(I) && d >= '2027-01-01') { o.mode = 'defer'; o.ratio = 1; o.sched = '법인이 그 자산을 양도할 때 법인세로 납부(이월과세 §67④ · 출자일부터 3년 안 지분 50% 이상 처분 → 이월과세액 양도소득세로 납부 §67⑤)'; o.why = '2027.1.1. 이후 현물출자 = 이월과세(감면 → 이월과세 · ' + TGs + ' · 대안 부칙 §15 · 감면 종합한도 밖)'; break; }
          st('2026.12.31. 이전 현물출자', d <= '2026-12-31'); }
        else { st('4년 이상 직접 경작(2014.2.21. 이후 출자)', N('farmY') >= 4 || d < '2014-02-21', N('farmY') + '년');
          if (d >= '2026-01-01') { if (!rf(I)) st('2026.12.31. 이전 현물출자', d <= '2026-12-31');  o.mode = 'defer'; o.ratio = 1; o.sched = '법인이 그 자산을 양도할 때 법인세로 납부(이월과세 §2①6호 · §' + c + (c === '66' ? '⑦' : '③') + ') · 출자일부터 3년 안 지분 50% 이상 처분 → 이월과세액 양도소득세로 납부(§66⑨)'; o.why = '2026.1.1. 이후 현물출자 = 이월과세(2025.12.23. 개정 · 감면 종합한도 밖)'; break; }
          L.push({ ok: null, why: '', t: '§' + c + ' 2025.12.31. 이전 현물출자 감면 = 삭제 전 §' + (c === '66' ? '66④' : '68②') + '(조특법 부칙 제21223호 §37① · §38① = 2026.1.1. 전 현물출자는 종전 규정 · 원문 확인)' }); }
        land(); if (N('debt') > 0 && I.sale > 0) { var ex = mulDiv(inc, N('debt'), I.sale); o.part = Math.max(0, o.part - ex); o.why += ' · 인수 채무 소득 ' + won0(ex) + ' 뺌(양도소득금액 × 채무 ÷ 양도가액 · 조특령 §63⑮ · §65⑦)'; }
        CK.push('§' + c + ' 사후관리 : 출자일부터 3년 안 출자지분 양도 → 감면세액 × 양도지분 비율 + 이자상당액(1일 22/100,000) 납부 [확인 필요]'); break; }
      case '70의2': if (rf(I) && q.kD) st('2029.12.31.까지 공사에 양도(조특 대안 §70의2① · ' + TGs + ' · 2027.1.1. 시행)', q.kD <= '2029-12-31', q.kD); else if (rf(I)) CK.push('§70의2 개정법 : 한국농어촌공사 양도 2029.12.31.까지만(' + TGs + ') — 공사 양도일 칸을 넣으면 판정'); st('농업인 · 직접 경작·축산 농지등', q.farmer); st('한국농어촌공사에서 임차해 직접 경작·축산', q.lease); st('임차기간 안 환매', q.buyback);
        o.refund = N('paid'); o.part = 0; o.why = '공사에 양도할 때 낸 양도소득세 환급(가산세 제외 · 서면-2014-법령해석재산-22197) · 환매 농지를 다시 양도하면 취득가액·취득시기 = 공사 양도 전(§70의2②) — 취득가액·취득일 칸에 그 값으로'; break;
      case '85의10': st('도시지역 밖 산지 2년 이상 보유', q.outCity && fullYears(A, S) >= 2, '보유 ' + fullYears(A, S) + '년'); st('국유림법 §18 국가에 양도', q.toState); st('2022.12.31. 이전 양도(일몰)', inR(S, '2010-01-01', '2022-12-31')); o.rate = 10; break;
      case '77의2': { var nd = q.notifD && q.notifD < S ? q.notifD : S, af = (I.gift && I.gift.on && I.gift.acqDate && I._gfA !== false) ? I.gift.acqDate : decAcq(I);
        st('사업인정고시일(전 양도 = 양도일)부터 소급 2년 이전 취득', af <= addY(nd, -2), '취득일 ' + af + ' · 기준 ' + addY(nd, -2)); (function () { var l2 = rf(I) ? '2028-12-31' : '2026-12-31'; st(l2.slice(0, 4) + '.12.31. 이전 양도' + (rf(I) ? '(적용기한 2026.12.31. → 2028.12.31. · 법률 제22152호 개정 · 원문 확인)' : ''), S <= l2); })(); st('거주자(대토보상일 현재)', !I.nonres);
        if (N('totComp') > 0) { o.part = mulDiv(inc, Math.min(N('daeto'), N('totComp')), N('totComp')); o.why = '대토보상 몫 = 양도소득금액 × ' + won0(N('daeto')) + ' ÷ 총보상액 ' + won0(N('totComp')); } else { o.why = '총보상액 칸 없음 — 전부 대토보상으로 계산'; D.push('§77의2 대토보상 비율 = 전액(총보상액 미입력)'); }
        if (q.mode === 'defer') { o.mode = 'defer'; o.ratio = null; o.sched = '대토 양도 때 = 대토 취득가액 − 과세이연금액으로 과세(조특령 §73) · 종합한도·농특세 밖(사전법규재산2022-534)'; }
        else { o.rate = 40; if (S < '2020-01-01') CK.push('§77의2 2019.12.31. 이전 양도 감면율(40% 전 판) [확인 필요]'); }
        CK.push('§77의2 사후관리 : 전매금지 위반 현금 전환 · 등기 후 3년 안 양도 → 감면세액 전액 + 이자상당액, 그 밖 현금 전환·3년 안 증여·상속 → 현금보상과의 차액(§77의2③) [확인 필요]'); break; }
      case '77의3': { var af3 = decAcq(I), base = q.type === 'out' ? q.notifD : q.buyD;
        var r40 = !!q.zoneD && af3 <= q.zoneD, r25 = !!base && af3 <= addY(base, -20);
        o.rate = r40 ? 40 : r25 ? 25 : 0;
        st('개발제한구역 지정일 이전 취득(40%) 또는 ' + (q.type === 'out' ? '사업인정고시일' : '매수청구·협의매수일') + '부터 20년 이전 취득(25%)', o.rate > 0, '취득일 ' + af3 + (af3 !== A ? '(피상속인 · ③)' : '') + ' → ' + o.rate + '%');
        st('취득일~' + (q.type === 'out' ? '사업인정고시일' : '매수청구일') + ' 소재지 거주(조특령 §74①)', q.reside);
        if (q.type === 'out') st('해제일부터 ' + (q.ez ? 5 : 1) + '년 안 사업인정고시', !!q.releaseD && !!q.notifD && q.notifD <= addY(q.releaseD, q.ez ? 5 : 1), '해제 ' + (q.releaseD || '없음') + ' · 고시 ' + (q.notifD || '없음'));
        st('2028.12.31.까지 양도', S <= '2028-12-31'); break; }
      case '85의7': case '85의8': case '85의9': case '83': {
        var oldV = N('oldV') || I.sale, y7 = c === '85의9' ? N('useY') : N('runY');
        if (c === '85의7') { st('사업인정고시일부터 소급 2년 이상 가동(또는 1년 가동 + 5년 보유 토지)', y7 >= 2 || q.land5, y7 + '년'); st('2026.12.31.까지 사업시행자에게 양도', S <= '2026-12-31'); CK.push('§85의7 과 §77 동시 해당 = 하나만 선택(§127⑧)'); }
        if (c === '85의8') { st('2년 이상 공장시설 갖추고 사업한 중소기업', y7 >= 2 && q.sme, y7 + '년'); st('2009.1.1.~2028.12.31. 양도', inR(S, '2009-01-01', '2028-12-31')); }
        if (c === '85의9') { st('사업인정고시일부터 소급 5년 이상 사용 물류시설', y7 >= 5, y7 + '년'); st('2010.1.1.~2026.12.31. 양도', inR(S, '2010-01-01', '2026-12-31')); }
        if ((c === '85의7' || c === '85의9') && S > '2026-12-31') CK.push('§' + c + ' 2027.1.1. 이후 = 내국법인만(익금불산입 · 거주자 양도소득세 분할납부 삭제 · ' + TGs + ' · 대안 부칙 §53·§54 = 시행 전 사업인정고시 지역은 종전)');
        if (c === '83') { st('3년 이상 운영', y7 >= 3, y7 + '년'); st('2017.1.1.~2022.12.31. 양도(일몰)', inR(S, '2017-01-01', '2022-12-31')); }
        if (c !== '83') st('이전 지역 요건', q.area); st('이전 방법·기한', q.move);
        o.mode = 'defer'; o.ratio = Math.min(1, N('newV') / oldV); o.part = mulDiv(inc, Math.round(o.ratio * 1e6), 1e6);
        o.why = '분할납부 대상 = 세액 × MIN(1, 새 시설 취득가액 ' + won0(N('newV')) + ' ÷ 기존 양도가액 ' + won0(oldV) + ')';
        o.sched = c === '85의9' ? '확정신고기한 종료일 이후 3년 되는 날부터 3년 균분(3년 거치 3년 분할)' : c === '83' ? '3년 거치 5년 분할(책 543)' : '확정신고기한 종료일 이후 5년 되는 날부터 5년 균분(5년 거치 5년 분할)';
        CK.push(nm + ' 분할납부 대상 세액 = 양도차익 × 비율에 대한 세액 → 산출세액 비례로 계산(시행령 식 미대조) [확인 필요] · 이전 안 함·3년 안 폐업 → 분할납부할 세액 + 이자상당액(§33③ 후단)'); break; }
      case '97': st('2000.12.31. 이전 임대개시', !!q.startD && q.startD <= '2000-12-31', q.startD || '칸 없음'); st('5호 이상 임대(조특령 §97①)', q.n5); st('국민주택 · 부수토지 2배', q.small); st('신축 시기 요건(①1호 · 2호)', q.built); st('5년 이상 임대', N('rentY') >= 5, N('rentY') + '년'); st('거주자(비거주자 불가 · 재산-338)', !I.nonres); dl97(q);
        o.rate = N('rentY') >= 10 || q.kindR === 'build' || q.kindR === 'buy' ? 100 : 50; o.why = q.kindR === 'gen' && N('rentY') < 10 ? '일반 임대 5년 이상 50%' : '100%(' + (N('rentY') >= 10 ? '10년 이상' : '건설·매입임대 5년 이상') + ')'; break;
      case '97의2': st('5년 이상 임대', N('rentY') >= 5, N('rentY') + '년'); st('신축임대주택 1호 포함 2호 이상', q.n2); st('국민주택', q.small); st('1999.8.20.~2001.12.31. 요건', q.period); st('임대사업자 등록', q.reg); dl97(q); o.rate = 100; break;
      case '97의3': { var lim3 = q.build ? '2027-12-31' : '2020-12-31', pre23 = !!q.regD && q.regD <= '2022-12-31', ry = N('rentY');
        var pct = ry >= 10 ? 70 : (pre23 && ry >= 8 ? 50 : 0);
        var sd97 = I.saleDate || '';   
        if (sd97 && sd97 < '2015-01-01') pct = ry >= 8 ? 60 : 0; else if (sd97 && sd97 < '2016-01-01') pct = ry >= 10 ? 60 : ry >= 8 ? 50 : 0;
        st('등록 ' + lim3.slice(0, 4) + '.12.31.까지(' + (q.build ? '민간건설임대 · 현행 ①' : '매입임대 · 2020.12.31. 판') + ')', !!q.regD && q.regD <= lim3, q.regD || '칸 없음'); st('2020.7.11. 이후 아파트 등록·단기 변경 아님', !q.aptX);
        st('임대료·보증금 5% 증액 제한(②2호)', q.rent5); st('국민주택규모', q.small);
        if (A >= '2018-09-14') st('임대개시일 기준시가 ' + (q.cap ? '6억원' : '3억원') + ' 이하(2018.9.14. 이후 취득)', N('std') > 0 && N('std') <= (q.cap ? 6e8 : 3e8), won0(N('std')));
        st(pre23 ? '8년 이상 50% · 10년 이상 70%(2022.12.31. 이전 등록 · 책 368)' : '10년 이상 계속 임대(70%)', pct > 0, ry + '년 → ' + pct + '%');
        if (pre23) L.push({ t: '§97의3 2022.12.31. 이전 등록분 = 종전 규정(8년 50% · 10년 70%)', ok: null, why: '조특법 부칙 제19199호 §38 · 원문 확인' });
        var g4 = q.stdAcq || q.stdStart || q.stdEnd || q.stdSale; if (!g4) D.push('§97의3 임대기간 중 양도차익 = 양도차익 전부(기준시가 4칸 비움)');
        o.ltFn = function (H) { var g = H.gain, rg = g;
          if (g4) { var dn = N('stdSale') - N('stdAcq'), nu = N('stdEnd') - N('stdStart'); rg = dn > 0 ? Math.max(0, Math.min(g, mulDiv(g, Math.max(0, nu), dn))) : g; }
          var L1 = ltRateAt(H.holdY, 0, false, H.saleDate), rest = g - rg;
          return { t: 1, pct: rg === g ? pct : null, hold: pct, res: 0, full: fl(rg * pct / 100) + fl(rest * L1.pct / 100), why: '조특법 §97의3 임대기간 중 양도차익 ' + won0(rg) + ' × ' + pct + '%' + (rest > 0 ? ' + 나머지 ' + won0(rest) + ' × 표1 ' + L1.pct + '%(사전법규재산2026-439)' : '') }; };
        CK.push('§97의3 은 §97의4 · §97의5 와 중복 안 됨(§97의3② · §97의5②)'); break; }
      case '97의4': { var ry4 = N('rentY'), add = ry4 >= 10 ? 10 : ry4 >= 9 ? 8 : ry4 >= 8 ? 6 : ry4 >= 7 ? 4 : ry4 >= 6 ? 2 : 0;
        st('6년 이상 임대', add > 0, ry4 + '년 → 추가 ' + add + '%p'); st('2018.3.31. 이전 등록(소령 §167의3①2호 가·다목 장기임대주택)', !!q.regD && q.regD <= '2018-03-31', q.regD || '칸 없음');
        st('임대개시일 기준시가 ' + (q.cap ? '6억원' : '3억원') + ' 이하', N('std') > 0 && N('std') <= (q.cap ? 6e8 : 3e8), won0(N('std')));
        if (rf(I) && I.nonres && S >= '2029-01-01') st('거주자(2029.1.1. 이후 양도 비거주자 제외 · 조특법 §97의4① 개정 = 2026.12.22. 공포, 시행령 미정)', false, '비거주자');   
        o.ltFn = function (H) { if (H.lt.t === 2) return null; var p = (H.lt.pct || 0) + add; return { t: 1, hold: H.lt.pct || 0, res: 0, pct: p, add: add, why: '표1 ' + (H.lt.pct || 0) + '% + 조특법 §97의4 추가 ' + add + '%p(임대 ' + ry4 + '년)' }; };
        CK.push('§97의4 : 1세대1주택 표2 대상이면 적용 안 함(①단서) · 장특 합계 한도 문언 없음 [확인 필요]'); break; }
      case '97의5': { var cd = q.contractD || A; st('2015.1.1.~2018.12.31. 매입임대 취득(계약금 납부 포함)', inR(cd, '2015-01-01', '2018-12-31'), cd); st('취득일부터 3개월 안 장기일반·공공지원 등록', q.reg3m); st('등록 후 10년 이상 계속 임대', N('rentY') >= 10, N('rentY') + '년'); st('임대료 5% 증액 제한', q.rent5);
        var P5 = YS.stdPart(inc, q.stdAcq, q.stdEnd, q.stdSale); if (P5.cfm) D.push('§97의5 임대기간 중 소득 = 소득 전부(기준시가 칸 비움)'); o.part = P5.part; o.why = '임대기간 중 소득 = 양도소득금액 ' + P5.why + '(조특령 §97의5②)'; break; }
      case '98': { st('1995.11.1.~1997.12.31. 또는 1998.3.1.~1998.12.31. 취득', inR(A, '1995-11-01', '1997-12-31') || inR(A, '1998-03-01', '1998-12-31'), A); st('5년 이상 보유·임대', fullYears(A, S) >= 5); st('서울 밖 미분양 국민주택', q.unsold); dl97(q);
        o.rateFn = function () { return [{ n: '조특법 §98 미분양 국민주택 20%(①1호)', flat: 20, k: 'f20' }]; }; CK.push('§98 : 종합소득세 계산 방법(①2호) 선택은 계산 안 함 · 세율 특례라 농특세 감면 정의(농특세법 §2①) 밖으로 봄 [확인 필요]'); break; }
      case '98의2': st('2008.11.3.~2010.12.31. 취득(계약금 납부 포함)', inR(A, '2008-11-03', '2010-12-31'), A); st('수도권 밖 미분양·신규분양주택', q.unsold);
        o.rateFn = function () { return [{ n: '기본세율(조특법 §98의2①2호)', add: 0, k: 'b' }]; };
        o.ltFn = function (H) { var L2 = ltRateAt(H.holdY, 0, true, H.saleDate); return { t: 2, hold: L2.hold, res: 0, pct: L2.hold, why: '조특법 §98의2①1호 표2 보유기간별 공제율 ' + L2.hold + '%' }; };
        CK.push('§98의2 장특 = 표2 「보유기간별 공제율」만(거주기간별 공제율은 문언에 없음 · 2021.1.1. 이후 표2 나뉨) [확인 필요]'); break;
      case '98의3': { var nr = !!I.nonres; st((nr ? '2009.3.16.' : '2009.2.12.') + '~2010.2.11. 최초 계약 취득(계약금 납부 포함)', inR(A, nr ? '2009-03-16' : '2009-02-12', '2010-02-11'), A); st('서울 밖(지정지역 제외) 미분양주택 요건', q.unsold); if (q.dense) st('과밀억제권역 대지 660㎡ · 연면적 149㎡ 이내', q.areaOK);
        o.rate = q.dense ? 60 : 100; r5(q.dense ? 60 : 100); o.rateFn = function () { return [{ n: '기본세율(조특법 §98의3④2호)', add: 0, k: 'b' }]; }; o.noHeavy = '조특법 §98의3④ 기본세율'; break; }
      case '98의4': st('2009.3.16.~2010.2.11. 취득', inR(A, '2009-03-16', '2010-02-11'), A); st('취득일·양도일 모두 국내사업장 없는 비거주자(기준-2022-법무재산-0187)', q.nrBoth && !!I.nonres); st('§98의3 미분양주택 아님', q.notUnsold); o.rate = 10;
        if (rf(I)) st('2028.12.31. 이전 양도(조특법 §98의4 양도기한 신설 = 2026.12.22. 공포, 시행령 미정)', S <= '2028-12-31', S);
        break;
      case '71의3': { var y3 = S.slice(0, 4), rY3 = (+I.resY || 0) + (+I.resM || 0) / 12, sh3 = Math.min(100, Math.max(0, q.share === '' || q.share == null ? 100 : N('share')));
        var a60 = !!(q.age60 || q.age65), y28 = y3 === '2028';
        st('개정법 적용(reform26 · ' + TGs + ')', rf(I)); st('2027.1.1.~2028.12.31. 양도', inR(S, '2027-01-01', '2028-12-31'), S);
        st('1세대 1주택(수도권 주택 1채 · 이주주택 빼고)', I.count === 1 || !!I.temp2, '주택 수 ' + I.count); st('수도권 소재 주택', q.capArea);
        st('양도일 현재 2년 이상 계속 거주 중', q.res2); st('보유기간 중 총 5년 이상 거주', rY3 >= 5, '거주 ' + (Math.round(rY3 * 100) / 100) + '년');
        st('특수관계인 외 제3자에게 양도', q.third && !I.related);
        if (a60) { st('양도일 기준 만 60세 이상(①)', true); st('양도일 전후 6개월 안 본인·배우자 수도권 밖 이주', q.move6); o.rate = y28 ? 30 : 50; o.capOwn = Math.floor((y28 ? 3e8 : 5e8) * sh3 / 100); }
        else { st('60세 미만(②) — 양도일 전후 6개월 안 수도권 밖 주택 취득 + 본인·배우자 그 집으로 이주', !!q.buyLocal && !!q.move6); o.rate = y28 ? 15 : 25; o.capOwn = Math.floor((y28 ? 1e8 : 2e8) * sh3 / 100); }
        o.why = (a60 ? '60세 이상(①)' : '60세 미만 + 수도권 밖 주택 취득·이주(②)') + ' · 양도소득 전부 · ' + y3 + '년 양도 ' + o.rate + '%, 한도 ' + won0(o.capOwn) + (sh3 < 100 ? '(지분·분할 ' + sh3 + '% 안분)' : '');
        CK.push('§71의3 사후관리 : 양도 후 6개월 안 수도권 밖 이주(②는 이주주택 취득·이주) 못 함, 5년 안 수도권 주택 취득·수도권 재이주, 5년 안 같은 주택 세대원 재매수 → 그 달 말일부터 2개월 안 감면세액 + 이자상당액 납부(④⑤ · 사망 등 시행령 사유 제외)');
        CK.push('§71의3 농어촌특별세 = 감면세액 20%(농특세법 개정 대안 §4 비과세 목록에 없음) · 지방소득세 감면(지특법), 감면 종합한도(§133) 포함 여부 = 원문에 없음 → 이 조 한도만으로 계산 [확인 필요] · 60세 판정에 배우자 나이·공동소유 반영 방법 = 시행령'); break; }
      case '97의11공': { var y11 = S.slice(0, 4), sh11 = Math.min(100, Math.max(0, q.share === '' || q.share == null ? 100 : N('share')));
        st('개정법 적용(reform26 · ' + TGs + ')', rf(I)); st('2027.1.1.~2028.12.31. 양도', inR(S, '2027-01-01', '2028-12-31'), S);
        st('임대의무기간 종료 후 자동 등록말소된 조정대상지역 매입임대 아파트(종전 민간임대주택법 단기·장기일반 아파트)', q.auto); st('공공지원민간임대·공공매입임대 공급자(시행령)에게 양도', q.pub);
        o.rate = y11 === '2028' ? 15 : 25; var cap11 = Math.floor((y11 === '2028' ? 1e8 : 2e8) * sh11 / 100); o.capOwn = Math.max(0, cap11 - N('used'));
        o.why = y11 + '년 양도 ' + o.rate + '% · 누적 한도 ' + won0(cap11) + (N('used') > 0 ? ' − 앞서 감면 ' + won0(N('used')) : '') + ' = ' + won0(o.capOwn) + (sh11 < 100 ? '(지분 ' + sh11 + '% 안분)' : '');
        CK.push('§97의11⑥ : 양수자 범위, 2028년 「적용기간」 단서(임대의무기간 중·조정대상지역 신규 지정·재건축 이전고시 = 그날부터 2년) = 시행령 미정 [확인 필요] · 2028년 15% 한도 1억 = 2028년 기간 양도분 합계 기준 · 농특세 20%(비과세 목록에 없음)'); break; }
      case '97의11': { var bD = q.baseD || '', lo = bD ? addY(bD, 1) : '', hi = bD ? addY(bD, 2) : '';
        st('개정법 적용(reform26 · ' + TGs + ')', rf(I)); st('2028.1.1.~2028.12.31. 양도', inR(S, '2028-01-01', '2028-12-31'), S);
        st('임대의무기간 종료 후 자동 등록말소된 조정대상지역 매입임대 아파트', q.auto); st('양도 당시 조정대상지역', !!I.adjSale);
        st('기산일부터 1년 지나 2년 이내 양도', !!bD && S > lo && S <= hi, bD ? '기산일 ' + bD + ' → ' + lo + ' 다음 날 ~ ' + hi : '기산일 칸 없음');
        var n11 = Math.round(+I.count || 1) >= 3, add11 = n11 ? 15 : 10;
        var g11 = q.stdAcq || q.stdStart || q.stdEnd || q.stdSale; if (!g11) D.push('§97의11 임대기간 중 양도차익 = 양도차익 전부(기준시가 4칸 비움)');
        o.rateFn = function () { return [{ n: '조특법 §97의11 중과세율 1/2(기본세율 + ' + add11 + '%p · 2026.12.22. 공포)', add: add11, k: 'h' + add11 }]; }; o.noHeavy = '조특법 §97의11① 중과세율 1/2 적용(2026.12.22. 공포)';
        o.ltFn = function (H) { var g = H.gain, rg = g;
          if (g11) { var dn = N('stdSale') - N('stdAcq'), nu = N('stdEnd') - N('stdStart'); rg = dn > 0 ? Math.max(0, Math.min(g, mulDiv(g, Math.max(0, nu), dn))) : g; }
          var rest = g - rg, rp = (H.lt && H.lt.pct) || 0;
          return { t: 1, pct: rg === g ? 30 : null, hold: 30, res: 0, full: fl(rg * 30 / 100) + fl(rest * rp / 100), why: '조특법 §97의11 임대기간 중 양도차익 ' + won0(rg) + ' × 우대 30%(§97의11④ · 2026.12.22. 공포)' + (rest > 0 ? ' + 나머지 ' + won0(rest) + ' × ' + rp + '%' : '') }; };
        CK.push('§97의11 : 임대기간 밖 양도차익의 공제율, 2029.1.1. 이후 「중과 전면 적용·우대공제 배제」(v8 요약 표)는 상세본 조문 문구로 확인 못 함 [확인 필요] · 법인 = 추가과세 10%(이 계산 밖)'); break; }
      case '30의8': { var my = Math.floor(N('mgmtY'));
        st('개정법 적용(reform26 · ' + TGs + ')', rf(I)); st('2028.1.1.~2030.12.31. 양도', inR(S, '2028-01-01', '2030-12-31'), S);
        st('매도자 피승계기업 20년 이상 계속 경영', my >= 20, my + '년'); st('매도자 60세 이상 최대주주(최대출자자)', q.age60); st('가업상속공제 대상 업종 + 중소·중견(매출 5천억원 미만)', q.bizOK);
        st('매수자 요건(같은 대분류 업종 10년 경영 또는 5년 근무 임직원)', q.buyer); st('사업승계 위해 일정 비율 이상 양도', q.ratio);
        o.rate = 20; o.capOwn = my * 50000000; o.why = '양도소득 전부 · 20% 세액감면, 한도 경영연수 ' + my + '년 × 5천만원 = ' + won0(o.capOwn) + '(감면 종합한도와 별도)';
        CK.push('§30의8 사후관리(2026.12.22. 공포 · 시행령 미정) : 매도자가 5년 안 다시 사들이면 감면세액 + 이자상당액 추징 · 사업승계 유형·양도 비율 = 대통령령(미정) · 농어촌특별세 = 20%로 계산 [확인 필요]'); break; }
      case '98의5': { var off = N('offer'), cut = off > 0 ? (off - N('price')) / off * 100 : 0; o.rate = cut <= 10 ? 60 : cut <= 20 ? 80 : 100;
        st('2011.4.30.까지 최초 계약 취득', A <= '2011-04-30', A); st('2010.2.11. 현재 수도권 밖 미분양주택', q.unsold); L.push({ t: '분양가격 인하율 ' + (Math.round(cut * 100) / 100) + '% → 감면율 ' + o.rate + '%', ok: true, why: '10% 이하 60 · 20% 이하 80 · 초과 100(①각 호)' });
        if (!off) D.push('§98의5 분양가격 인하율 0% → 60%(offer 비움)'); CK.push('§98의5 취득 시작일 = 책 2010.5.14.(시행일) · 원문은 「2011.4.30.까지」만 [확인 필요]');
        r5(o.rate); o.rateFn = function () { return [{ n: '기본세율(조특법 §98의5③)', add: 0, k: 'b' }]; }; o.noHeavy = '조특법 §98의5③ 기본세율'; break; }
      case '98의6': st('준공후미분양 · 취득 당시 기준시가 6억원 이하', N('std') > 0 && N('std') <= 6e8, won0(N('std'))); st('연면적 149㎡ 이하', N('area') > 0 && N('area') <= 149, N('area') + '㎡'); st('임대 요건(' + (q.type === '2' ? '①2호 5년 임대' : '①1호 2년 임대 주택 취득') + ')', q.rentOK);
        o.rate = 50; if (r5(50) && q.type === '2') { o.rate = 0; L.push({ t: '①2호 = 5년 안 양도 세액감면 없음(1호만)', ok: true }); }
        o.rateFn = function () { return [{ n: '기본세율(조특법 §98의6③)', add: 0, k: 'b' }]; }; o.noHeavy = '조특법 §98의6③ 기본세율'; break;
      case '98의7': { var c7 = q.contractD || A; st('2012.9.24.~2012.12.31. 최초 계약(계약금 납부)', inR(c7, '2012-09-24', '2012-12-31'), c7); st('취득가액 9억원 이하', I.acq <= 9e8, won0(I.acq)); st('2012.9.24. 현재 미분양', q.unsold); r5(100); break; }
      case '98의8': { var c8 = q.contractD || A; st('2015.1.1.~2015.12.31. 최초 계약', inR(c8, '2015-01-01', '2015-12-31'), c8); st('취득가액 6억원 이하', I.acq <= 6e8, won0(I.acq)); st('연면적 135㎡ 이하', N('area') > 0 && N('area') <= 135, N('area') + '㎡'); st('5년 이상 임대 · 등록', q.rent5);
        var P8 = YS.stdPart(inc, q.stdAcq, q.std5, q.stdSale); if (P8.cfm) D.push('§98의8 5년간 소득 = 소득 전부(기준시가 칸 비움)'); o.part = Math.floor(P8.part * 50 / 100); o.why = '5년간 소득 × 50% → 과세대상소득금액에서 뺌 · ' + P8.why; break; }
      case '99': case '99의3': {
        if (c === '99') st('1998.5.22.~1999.6.30.(국민주택 1999.12.31.) 요건', q.period); else { var c9 = q.contractD || A; st('2000.11.1.~2003.6.30. 최초 계약·사용승인(①각 호 · 책 449 표)', inR(c9, '2000-11-01', '2003-06-30'), c9); st('지역 요건', q.area); }
        st('고가주택 아님(①단서)', !q.hi); st('거주자(주택건설사업자 제외)', !I.nonres);
        var w5 = S <= addY(A, 5);
        if (S <= '2015-12-31') { o.rate = 100; o.why = '2015.12.31. 이전 양도 = 양도소득세 100% 감면(책 419)'; break; }
        o.mode = 'inc';
        if (w5) { if (q.redev) { var P0 = YS.stdPart(inc, q.stdOldAcq, q.stdAcq, q.stdSale); o.part = Math.max(0, inc - P0.part); o.why = '5년 안 = 신축 취득 뒤 소득 = 양도소득금액 × (양도 − 신축 취득) ÷ (양도 − 종전 취득) 기준시가'; } else { o.part = inc; o.why = '5년 안 양도 = 취득일~양도일 소득 전부 뺌'; } }
        else { var a0 = q.redev ? N('stdOldAcq') : N('stdAcq'), dn9 = N('stdSale') - a0, nu9 = N('std5') - N('stdAcq');
          if (!(N('stdSale') || N('std5'))) { o.part = inc; D.push(nm + ' 5년간 소득 = 소득 전부(기준시가 칸 비움)'); o.why = '기준시가 칸 없음 — 전부 [확인 필요]'; }
          else { o.part = dn9 > 0 && nu9 > 0 ? Math.min(inc, mulDiv(inc, nu9, dn9)) : (dn9 <= 0 && nu9 > 0 ? inc : 0); o.why = '5년간 소득 = 양도소득금액 × (5년 되는 날 ' + won0(N('std5')) + ' − 취득 ' + won0(N('stdAcq')) + ') ÷ (양도 ' + won0(N('stdSale')) + ' − ' + (q.redev ? '종전주택 ' : '') + '취득 ' + won0(a0) + ')'; } }
        break; }
      case '99의2': { var c2 = q.contractD || A; st('2013.4.1.~2013.12.31. 최초 계약(계약금 지급 포함)', inR(c2, '2013-04-01', '2013-12-31'), c2); st('취득가액 6억원 이하 또는 85㎡ 이하', I.acq <= 6e8 || (N('area') > 0 && N('area') <= 85), won0(I.acq) + ' · ' + N('area') + '㎡'); st('사업주체 등 · 1세대1주택자 주택', q.seller); st('확인 날인(서면-2019-법령해석재산-2267)', q.stamp);
        r5(100); CK.push('§99의2 농어촌특별세 — 책에 언급 없음, 농특세법 시행령 §4⑦ 비과세 목록에 없어 20% 과세로 계산 [확인 필요]'); break; }
      case '99의4': { var home = q.kindH === 'home', ra = q.ruralAcqD || '';
        st('취득 ' + (home ? '2009.1.1.' : '2003.8.1.') + '~2028.12.31.', inR(ra, home ? '2009-01-01' : '2003-08-01', '2028-12-31'), ra || '칸 없음');
        var lim4 = q.hanok ? 4e8 : 3e8; st('취득 당시 기준시가 ' + (q.hanok ? '4억원' : '3억원') + ' 이하', N('std') > 0 && N('std') <= lim4, won0(N('std'))); if (S < '2023-01-01') CK.push('§99의4 2022.12.31. 이전 양도 가액 기준(2억원 등 연혁) [확인 필요]');
        st('지역 요건', q.area); st('일반주택과 같거나 연접한 곳 아님', q.notNear); st('양도 주택 = 농어촌주택등 취득 전부터 보유', q.preOwned);
        if (ra && fullYears(ra, S) < 3) CK.push('§99의4 농어촌주택등 3년 보유 전 양도 — 뒤에 3년 못 채우면 줄어든 세액 추징(조특령 §99의4 · 수용·상속·멸실 제외)');
        o.n = 1; break; }
      case '71의2': { var pa = q.popAcqD || '', lim7 = q.zone === 'pop' ? (pa >= '2025-08-14' ? 9e8 : 4e8) : 4e8, e71 = rf(I) ? '2029-12-31' : '2026-12-31';
        st('2024.1.4.~' + e71.slice(0, 4) + '.12.31. 취득' + (rf(I) ? '(2029.12.31.로 연장 · ' + TGs + ')' : ''), inR(pa, '2024-01-04', e71), pa || '칸 없음');
        if (q.zone === 'other') { st('수도권 밖 그 밖 지역(§71의2①3호 신설) = 2027.1.1. 이후 취득(대안 부칙 §16)', rf(I) && pa >= '2027-01-01', pa || '칸 없음'); CK.push('§71의2①3호(수도권 밖 인구감소·관심지역 아닌 곳) 주택 가액 한도 = 시행령 미정 → 4억원으로 둠 [확인 필요]'); } if (q.zone === 'concern') st('인구감소관심지역 = 2025.11.28. 이후 취득(책 352)', pa >= '2025-11-28');
        st('취득 당시 기준시가 ' + won0(lim7) + ' 이하', N('std') > 0 && N('std') <= lim7, won0(N('std'))); st('종전 주택과 다른 시군구', !q.sameSgg); st('분양권 취득 아님(사전법규재산2026-596)', !q.bunyang); st('양도 주택 = 취득 전부터 보유 · 1주택(입주권·분양권) 1세대', q.preOwned && (+I.count || 1) <= 2);
        o.n = 1; break; }
      case '98의9': { var na = q.newAcqD || '', lim9 = na <= '2026-02-26' ? 6e8 : 7e8;
        var e98 = rf(I) ? '2027-12-31' : '2026-12-31'; st('2024.1.10.~' + e98.slice(0, 4) + '.12.31. 취득' + (rf(I) ? '(2027.12.31.로 연장 · ' + TGs + ')' : ''), inR(na, '2024-01-10', e98), na || '칸 없음'); st('수도권 밖', q.outCap); st('전용 85㎡ 이하', N('area') > 0 && N('area') <= 85, N('area') + '㎡'); st('취득가액 ' + won0(lim9) + ' 이하', N('price') > 0 && N('price') <= lim9, won0(N('price'))); st('사업주체 최초 계약 · 미분양', q.seller); st('양도 주택 = 미분양주택 취득 전부터 보유 · 1주택 1세대', q.preOwned && (+I.count || 1) <= 2);
        o.n = 1; break; }
      case 'exH': { var of = q.of || '98의3', nn = Math.max(0, Math.round(N('n')));
        if (of === '99' || of === '99의3') st('그 밖 주택을 2007.12.31.까지 양도(§' + of + '②)', S <= '2007-12-31');
        st('감면주택 ' + nn + '채', nn > 0); o.n = nn; o.why = '§' + of + ' 감면주택 = 소유주택으로 보지 않음'; break; }
      case '14': st('주식 양도', /stock|other/.test(I.kind) || I.kind === 'stock'); st('그 호 취득 기간', q.acqOK); st('§13② 출자 방법', q.method); if (q.type === '4' || q.type === '8') st('출자일부터 3년 지남', q.hold3); st('특수관계 없음', q.noRel); if (q.type === '4') st('양도일 현재 벤처기업 주식', q.still); o.why = '양도소득으로 보지 않음(§14①) · 농특세 비과세(농특세법 시행령 §4⑦1호)'; break;
      case '16의4': st('적격 주식매수선택권 · 특례 신청 · 2027.12.31. 이전 부여', q.apply);
        o.acq = Math.max(N('exPrice'), N('grantFMV')) + N('c162') - N('d162'); o.why = '취득가액 = MAX(실제 매수가액, 부여 당시 시가) + (C − D)(§16의4 · 양도소득금액 = A − B − (C − D))'; break;
      case '16의5': st('2016.1.1.~2020.12.31. 현물출자(일몰)', inR(q.inD || '', '2016-01-01', '2020-12-31'), q.inD || '칸 없음'); o.acq = N('ipAcq'); o.why = '양도차익 = 주식 양도가액 − 산업재산권 취득가액(§16의5)'; break;
      case '121의28': st('사업재편계획 · 채무상환', q.plan); st('2026.12.31. 이전 증여', !!q.giftD && q.giftD <= '2026-12-31', q.giftD || '칸 없음');
        o.part = I.sale > 0 ? mulDiv(inc, Math.min(N('giftV'), I.sale), I.sale) : 0; o.why = '양도차익상당액 = 양도소득금액 × 증여금액 ' + won0(N('giftV')) + ' ÷ 양도가액(조특령 §116의32 · 책 555 식 판독 흐림)'; CK.push('§121의28③ 농특세 — 시행령 §4 비과세 목록에 없어 20% 과세로 계산 · 법인 사후관리 사유 때 법인이 주주 감면세액 납부(④) [확인 필요]'); break;
      case '121의30': st('사업재편계획 · 특수관계 아닌 교환양수법인', q.plan);
        if (q.stage === 'sell') { o.mode = 'pre'; o.acq = I.acq - (N('totN') > 0 ? mulDiv(N('deferInc'), N('soldN'), N('totN')) : 0); o.why = '처분 주식 취득가액 = 취득가액 − 과세이연소득 × 처분 주식 수 ÷ 양수 주식 수(조특령 §116의34⑤1호)'; }
        else { st('2026.12.31. 이전 교환', S <= '2026-12-31'); o.ratio = 1; o.sched = '교환양수법인 주식 처분·상속·증여 때까지 이연 · 5년 안 사후관리 사유 → 반기 말일부터 2개월 안 + 이자상당가산액(1일 22/100,000)'; } break;
      case '121의34': { var need3 = q.sme ? 2 : 3, ov = N('oldV') || I.sale; st('수도권 ' + need3 + '년 이상 계속 사업', N('bizY') >= need3, N('bizY') + '년'); st('이전 방법·기한', q.move); st('2026.12.31.까지 양도', S <= '2026-12-31');
        o.ratio = Math.min(1, N('newV') / ov); o.part = mulDiv(inc, Math.round(o.ratio * 1e6), 1e6); o.why = '양도차익상당액 = 양도차익 × 신규 취득가액 ' + won0(N('newV')) + ' ÷ 종전 양도가액 ' + won0(ov) + '(1 한도 [확인 필요])'; o.sched = '신규사업용부동산 처분 연도에 납부'; break; }
      case '31': st('중소기업 · 소비성서비스업 아님', q.sme); st('주된 자산 모두 승계 · 사업 동일성', q.allAssets); st('통합 주식가액 ≥ 순자산가액(조특령 §28①)', N('stockV') >= N('netV') && N('netV') > 0, won0(N('stockV')) + ' / ' + won0(N('netV'))); st('이월과세 적용신청', q.apply);
        o.ratio = 1; o.sched = '통합법인이 그 자산을 양도할 때 법인세로 납부 · 5년 안 사업 폐지·주식 50% 처분 → 이월과세액 양도소득세로 납부'; break;
      case '32': st('사업용고정자산(주택·주택 취득 권리 제외 · ①단서)', I.kind !== 'house' && I.kind !== 'ipju' && I.kind !== 'bunyang'); st('신설 법인 자본금 ≥ 순자산가액(②)', N('capital') >= N('netV') && N('netV') > 0, won0(N('capital')) + ' / ' + won0(N('netV'))); st('소비성서비스업 아님 · 사업장 전부', q.notConsum);
        if (q.method === 'transfer') { if (q.ownCap !== undefined && q.ownCap !== null && q.ownCap !== '') st('종전 사업자 본인 출자액 ≥ 순자산가액(사업양도일 · 조특령 §29② · 조심 2026구3314)', N('ownCap') >= N('netV') && N('netV') > 0, won0(N('ownCap')) + ' / ' + won0(N('netV')) + ' · 가족 출자분은 빼고 본인 몫만');
          else CK.push('§32 사업양수도 — 종전 사업자 본인 출자액(사업양도일 기준)도 순자산가액 이상이어야 함(조특령 §29② · 조심 2026구3314 2026.11.05.) · relief 칸 ownCap 비움 = 판정 안 함 [확인 필요]'); }
        st('이월과세 적용신청서(대법 2016두48386)', q.apply);
        if (!q.apply) (ctx.DU || CK).push('⚠ §32 이월과세 적용신청서 미체크 : 대법 2016두48386(2016.12.01. 심리불속행 · 원심 광주고법 2015누7585 「과세표준 신고 때까지 신청서 미제출 = 이월과세 배제, 신청은 필수 요건」) 배제(기본) / 조심 2026중2934(2026.10.02.) 법인이 양도세 확정신고기한 안에 법인세 신고와 함께 신청서를 냈고 사업·주주 유지 → 적용 — 법인 쪽 제출 여부 확인');
        o.ratio = 1; o.sched = '전환법인이 그 자산을 양도할 때 법인세로 납부(그 해 다른 양도 없다고 본 산출세액) · 설립일부터 5년 안 사업 폐지·주식 50% 처분 → 양도소득세로 납부'; break;
      case '97의9': st('2026.1.1.~2028.12.31. 현물출자', inR(q.inD || S, '2026-01-01', '2028-12-31')); st('설립 신고 수리일부터 5년 안', q.within5); st('토지·건물', I.kind !== 'ipju' && I.kind !== 'bunyang');
        o.ratio = 1; o.sched = '받은 주식 처분·해산 등 사유 달 말일부터 2개월(증여 3개월, 상속 6개월) 안 납부 · 공모 전 처분 등 이자상당가산액'; CK.push('§97의9 = 2025.12.23. 신설(책은 「§97의9」로 공공매입임대 토지와 같은 번호 · 현행 공공매입임대 토지는 §97의10)'); break;
      case '97의10': { st('공공매입임대 건설 약정자에게 주택 건설용 토지 양도', q.agree);
        var n10 = rf(I) && (S >= '2027-01-01' || (inR(S, '2026-08-13', '2026-12-31') && (I.y26file === true || (I.y26file !== false && y26auto(S)))));
        st('2021.3.16.~' + (rf(I) ? '2028' : '2027') + '.12.31. 양도', inR(S, '2021-03-16', rf(I) ? '2028-12-31' : '2027-12-31'));
        o.rate = n10 ? 15 : 10; if (n10) { o.g = ['B', 'B2']; o.why = '15%(2026.12.31. → ' + TGs + ' 개정 · 감면 종합한도 §133② 대상)'; if (S < '2027-01-01') CK.push('§97의10 2026.8.13.~12.31. 양도 + 2027.1.1. 이후 신고 = 개정 15% 선택(대안 부칙 §59②)'); }
        break; }
      case 'k89': { var v1 = N('v1'), v2 = N('v2'), mx = Math.max(v1, v2), df = Math.abs(v1 - v2);
        st('쌍방 가액 차이 ≤ 큰 편의 1/4(시행령 §153①)', mx > 0 && df * 4 <= mx, '차이 ' + won0(df) + ' / ' + won0(mx)); if (q.exType === '3') st('새 농지 3년 이상 재촌 경작', q.farm3y); o.why = '농지 교환·분합 비과세(소득세법 §89①2호) — 조특법 감면 아님(농특세 없음)'; break; }
      default: st('조문 코드 모름 — ' + c, false);
    }
    o.ok = ok; o.L = L; return o;
  };
  YS.capsFor = function (S, py, p4) {
    var Y = function (k) { return +py[k] || 0; }, P = function (k) { return +p4[k] || 0; };
    if (S >= '2025-01-01') return [
      { n: '§133①1호 과세기간 1억원', lim: 1e8, used: Y('A') + Y('x'), on: ['A', 'Ax'] },
      { n: '§133①2호나 5개 과세기간 2억원', lim: 2e8, used: Y('A') + P('A'), on: ['A'] },
      { n: '§133①2호가 §70 5개 과세기간 1억원', lim: 1e8, used: Y('d70') + P('d70'), on: ['A70'] },
      { n: '§133②1호 과세기간 2억원', lim: 2e8, used: Y('B'), on: ['B'] },
      { n: '§133②2호 5개 과세기간 3억원', lim: 3e8, used: Y('B') + P('B'), on: ['B'] }];
    if (S < '2018-01-01') { var H = YS.capHist(S); return [
      { n: '§133 과세기간 ' + (H.y / 1e8) + '억원(' + H.when + ' 양도 · 책 476)', lim: H.y, used: Y('A') + Y('x') + Y('B'), on: ['A', 'Ax', 'B'] }].concat(H.f ? [
      { n: '§133 5개 과세기간 ' + (H.f / 1e8) + '억원(' + H.when + ' 양도 · 책 476)', lim: H.f, used: Y('A') + P('A') + Y('B') + P('B') - Y('b3') - P('b3'), on: ['A', 'B2'] }] : []).concat(S >= '2006-01-01' ? [
      { n: '§133 §70 5개 과세기간 1억원', lim: 1e8, used: Y('d70') + P('d70'), on: ['A70'] }] : []); }
    return [   
      { n: '§133①1호 과세기간 1억원(§77·§77의2·§77의3 포함 · 2024.12.31. 판)', lim: 1e8, used: Y('A') + Y('x') + Y('B'), on: ['A', 'Ax', 'B'] },
      { n: '§133①2호나 5개 과세기간 2억원(§77·§77의2 포함 · 2024.12.31. 판)', lim: 2e8, used: Y('A') + P('A') + Y('B') + P('B') - Y('b3') - P('b3'), on: ['A', 'B2'] },
      { n: '§133①2호가 §70 5개 과세기간 1억원', lim: 1e8, used: Y('d70') + P('d70'), on: ['A70'] }];
  };
  YS.capHist = function (S) {   
    if (S < '2002-01-01') return { y: 3e8, f: 0, when: '1996.1.1.~2001.12.31.' };
    if (S < '2004-01-01') return { y: 2e8, f: 0, when: '2002.1.1.~2003.12.31.' };
    if (S < '2006-01-01') return { y: 1e8, f: 0, when: '2004.1.1.~2005.12.31.' };
    if (S < '2009-01-01') return { y: 1e8, f: 1e8, when: '2006.1.1.~2008.12.31.' };
    if (S < '2016-01-01') return { y: 2e8, f: 3e8, when: '2009.1.1.~2015.12.31.' };
    return { y: 1e8, f: 3e8, when: '2016.1.1.~2017.12.31.' };
  };
  YS.compStdPick = function (notifD, priceD, pubs) {
    var c = (pubs || []).filter(function (x) { return x.pub <= priceD && (priceD < notifD || x.base < notifD); });
    if (!c.length) return null;
    c.sort(function (a, b) { return priceD < notifD ? (a.pub < b.pub ? 1 : -1) : (a.base < b.base ? 1 : -1); });
    return Object.assign({ rule: priceD < notifD ? '사업인정 전 협의 = 가격시점 당시 공시된 것 중 가격시점과 가장 가까운 것(§70③)' : '사업인정 후 = 고시일 전 공시기준일 · 협의·재결 당시 공시된 것 중 고시일과 가장 가까운 것(§70④)' }, c[0]);
  };
  YS.reliefPre = function (I, F, CK, DU, D) {   
    var q = I.relief, out = [], fx = [];
    (q.list || []).forEach(function (e) { var T = YS.RLAW[e.c]; if (!T) return;
      var ck = [], dd = [], J0 = YS.RJ(e.c, e, I, { inc: 0, CK: ck, D: dd }), kind = J0.mode || T.kind;
      if (kind !== 'count' && kind !== 'lt' && kind !== 'rate' && kind !== 'pre' && !J0.rateFn && !J0.noHeavy) return;
      if (kind === 'count' || kind === 'lt' || kind === 'rate' || kind === 'pre') { ck.forEach(function (x) { CK.push(x); }); dd.forEach(function (x) { D.push(x); }); }
      var it = { c: e.c, law: T.law, kind: kind, ok: J0.ok, steps: J0.L, partWhy: J0.why, nongFree: !!T.free, rate: 0, part: 0, red: 0, pre: true };
      if (!J0.ok) { if (kind === 'count' || kind === 'lt' || kind === 'rate' || kind === 'pre') out.push(it); return; }
      if (kind === 'count') { if (I.kind === 'house' || I.kind === 'ipju') { var n0 = Math.max(1, Math.round(+I.count || 1)); I.count = Math.max(1, n0 - (J0.n || 1)); it.why = '주택 수 ' + n0 + ' → ' + I.count; fx.push(T.law + ' : ' + it.why); } out.push(it); }
      if (kind === 'lt' || J0.ltFn) { var prev = I._ltHook; I._ltHook = prev ? function (H) { var a = prev(H); return J0.ltFn(a ? Object.assign({}, H, { lt: a }) : H) || a; } : J0.ltFn; if (kind === 'lt') out.push(it); }
      if (J0.rateFn) { I._rateHook = J0.rateFn; if (kind === 'rate') out.push(it); }
      if (J0.noHeavy || J0.rateFn) { I._hxExcl = J0.noHeavy || T.law + ' — 기본세율(중과 배제)'; }
      if (kind === 'pre') { if (J0.acq != null) { fx.push(T.law + ' : 취득가액 ' + won0(I.acq) + ' → ' + won0(J0.acq)); I.acq = J0.acq; } out.push(it); }
    });
    fx.forEach(function (x) { F.push('✓ ' + x); });
    return out;
  };
  YS.relief = function (r, I, F, CK, DU, D) {
    var q = I.relief, out = { items: [], total: 0, nong: 0 };
    D = D || [];
    if (!r || r.loss || r.exempt || !(r.nat > 0)) return null;
    if (I.unreg) { F.push('미등기 양도자산 — 조특법 감면 배제(조특법 §129②)'); return null; }
    var inc = r.income, py = q.priorYear || {}, p4 = q.prior4y || {};
    var caps = YS.capsFor(I.saleDate, py, p4).map(function (x) { return Object.assign({}, x, { left: Math.max(0, x.lim - x.used) }); });
    out.caps0 = caps.map(function (x) { return { n: x.n, lim: x.lim, used: x.used, on: x.on.slice() }; });   
    if (I.saleDate < '2018-01-01') CK.push('2017.12.31. 이전 양도 감면 한도 = 책 476 연도별 한도(과세기간·5년) · 대상 조문 범위(책 571~579 일람표 A − MAX(B…F))는 2018 판으로 묶음 [확인 필요]');
    var items = [], ctx = { inc: inc, CK: CK, D: D, DU: DU };
    if (q.s69 && q.s69.on) {
      var s = q.s69, L = [], ok = true, st = function (t, k, w) { L.push({ t: t, ok: !!k, why: w || '' }); ok = ok && !!k; };
      st('농지 소재지 재촌(같은·연접 시군구 또는 30km 이내 · 조특령 §66①)', !!s.reside, '');
      st((s.transfer3 ? '3년' : '8년') + ' 이상 직접 경작(소득 3,700만원 이상 과세기간 빼고 · 조특령 §66⑬⑭)', (+s.farmY || 0) >= (s.transfer3 ? 3 : 8), '자경 ' + (+s.farmY || 0) + '년' + (s.transfer3 ? ' · 경영이양 직불 농지 공사·농업법인 2026.12.31.까지 양도' : ''));
      st('시 주거·상업·공업지역 편입 3년 지난 농지 아님(조특령 §66④1호)', !s.cityInclOver3, '');
      if (s.transfer3) { var l69 = rf(I) ? '2027-12-31' : '2026-12-31'; st(l69.slice(0, 4) + '.12.31.까지 양도' + (rf(I) ? '(§69① 2027.12.31.로 연장 · ' + TGs + ')' : ''), I.saleDate <= l69, ''); }
      var P = YS.s69Part(s, inc); if (P.cfm) CK.push('§69 감면소득 : ' + P.why);
      items.push({ c: '69', law: '조특법 §69 자경농지', kind: 'tax', rate: 100, part: P.part, g: ['A'], nongFree: true, ok: ok, steps: L, partWhy: P.why });
    }
    var LS = (q.list || []).map(function (e) { var T = YS.RLAW[e.c]; if (!T) return null; var J = YS.RJ(e.c, e, I, ctx), kind = J.mode || T.kind;
      if (kind === 'count' || kind === 'lt' || kind === 'rate' || kind === 'pre') return null;
      if (kind === 'tax' && J.rate <= 0 && J.ok) { J.ok = false; J.L.push({ t: '감면율 0%', ok: false }); }
      return { c: e.c, law: T.law, kind: kind, rate: J.rate, part: Math.min(inc, Math.max(0, J.part)), g: J.g || T.g, nongFree: !!T.free, freeWhy: T.free === 7 ? '(농특세법 §4 12호, 시행령 §4⑦1호)' : '', ok: J.ok, steps: J.L, partWhy: J.why, ratio: J.ratio, sched: J.sched, refund: J.refund, capOwn: J.capOwn };
    }).filter(Boolean);
    items = items.concat(LS.filter(function (x) { return x.kind === 'tax' && (x.g || []).indexOf('A') >= 0; }), LS.filter(function (x) { return x.kind === 'tax' && (x.g || []).indexOf('Ax') >= 0; }));
    if (q.s77 && q.s77.on) {
      var t = q.s77, L2 = [], ok2 = true, st2 = function (x, k, w) { L2.push({ t: x, ok: !!k, why: w || '' }); ok2 = ok2 && !!k; };
      var nd = t.notifD && t.notifD < I.saleDate ? t.notifD : I.saleDate, lim = addY(nd, -2);
      var acqFor = (I.hold && I.hold.kind === 'inh' && I.hold.decAcqD) ? I.hold.decAcqD : (I.gift && I.gift.on && I.gift.acqDate && I._gfA !== false ? I.gift.acqDate : I.acqDate);
      st2('사업인정고시일(전 양도 = 양도일)부터 소급 2년 이전 취득', !!acqFor && acqFor <= lim, '취득일 ' + acqFor + (acqFor !== I.acqDate ? '(피상속인·증여자 취득일 · §77⑨)' : '') + ' · 기준 ' + lim + ' 이전');
      var l77 = rf(I) ? '2028-12-31' : '2026-12-31'; st2(l77.slice(0, 4) + '.12.31. 이전 양도' + (rf(I) ? '(적용기한 2026.12.31. → 2028.12.31. · 법률 제22152호 개정 · 원문 확인)' : ''), I.saleDate <= l77, '');
      var bp = Math.min(100, Math.max(0, +t.bondPct || 0)), br = [20, 35, 45].indexOf(+t.bondRate) >= 0 ? +t.bondRate : 20;
      var rate = (15 * (100 - bp) + br * bp) / 100, p77 = inc, w77 = bp ? '현금 15% × ' + (100 - bp) + '% + 채권 ' + br + '% × ' + bp + '%' : '현금 보상 15%';
      var d2 = LS.filter(function (x) { return x.c === '77의2' && x.ok; })[0];
      if (d2) { p77 = Math.max(0, inc - d2.part); w77 += ' · 대토보상 몫 ' + won0(d2.part) + ' 뺀 현금·채권 몫(사전법규재산2022-534)'; }
      items.push({ c: '77', law: '조특법 §77 공익사업 ' + (t.type === 3 || t.type === '3' ? '수용' : '협의양도'), kind: 'tax', rate: rate, part: p77, g: ['B', 'B2'], nongFree: !!t.farm, ok: ok2, steps: L2, partWhy: w77, own77: !!d2 });
    }
    items = items.concat(LS.filter(function (x) { return x.kind === 'tax' && (x.g || []).indexOf('B') >= 0; }), LS.filter(function (x) { return x.kind === 'tax' && !(x.g || []).length; }));
    (q.etc || []).forEach(function (e) { items.push({ law: e.law || '그 밖 감면', kind: 'tax', rate: +e.rate || 0, part: Math.min(inc, Math.round(+e.income || 0)), g: e.group === 'A' ? ['A'] : e.group === 'B' ? ['B', 'B2'] : e.group === 'Ax' ? ['Ax'] : [], nongFree: !!e.nongFree, ok: true, steps: [] }); });
    var incI = LS.filter(function (x) { return x.kind === 'inc'; }), defI = LS.filter(function (x) { return x.kind === 'defer'; }), exI = LS.filter(function (x) { return x.kind === 'exempt'; }), rfI = LS.filter(function (x) { return x.kind === 'refund'; });
    if (!items.length && !incI.length && !defI.length && !exI.length && !rfI.length) return null;
    var exOK = exI.filter(function (x) { return x.ok; })[0];
    if (exOK) { exOK.red = r.nat; exOK.nong = exOK.nongFree ? 0 : Math.floor(r.nat * 20 / 100); out.items = exI; out.total = r.nat; out.nong = exOK.nong; out.exempt = true;
      F.push('✓ ' + exOK.law + ' — 비과세 : ' + exOK.partWhy); return out; }
    exI.forEach(function (x) { x.red = 0; out.items.push(x); });
    var exInc = 0;
    incI.forEach(function (x) { if (!x.ok) { x.red = 0; return; } var a = Math.min(x.part, inc - exInc); x.part = a; exInc += a; });
    if (exInc > 0) {
      var nat0 = r.nat, TB = tableFor(I.saleDate), tx = inc - exInc, ded2 = Math.min(r.ded, tx), base2 = Math.max(0, tx - ded2), best = null;
      (r.cands || []).forEach(function (c) { var T2 = taxOf(base2, c, TB.t); c.nat = T2.nat; c.loc = T2.loc; c.pct = T2.pct; c.dedAmt = T2.ded; c.pick = false; if (!best || c.nat > best.nat) best = c; });
      if (best) { best.pick = true; r.rate = best; r.nat = best.nat; r.loc = best.loc; }
      r.exInc = exInc; r.ded = ded2; r.base = base2; r.incTaxable = tx;
      var dif = nat0 - r.nat;
      incI.forEach(function (x) { if (!x.ok) return; x.red = exInc > 0 ? Math.floor(dif * x.part / exInc) : 0; x.nong = x.nongFree ? 0 : Math.floor(x.red * 20 / 100); });
      out.exInc = exInc; out.incDiff = dif;
    }
    incI.forEach(function (x) { out.items.push(x); });
    var base = r.base, nat = r.nat, inc2 = inc - exInc, ded = r.ded;
    var taxOK = items.filter(function (x) { return x.ok; });
    var reliefInc = Math.min(inc2, taxOK.reduce(function (s, x) { return s + Math.min(x.part, inc2); }, 0)), nonRel = inc2 - reliefInc, C = Math.max(0, ded - nonRel);
    var used = 0, left = nat, covered = 0, cutPool = 0, first = null;
    var sumP = taxOK.reduce(function (s, x) { return s + Math.min(x.part, inc2); }, 0), CiM = null;
    if (taxOK.length > 1 && sumP <= inc2) { CiM = {}; var lc = C; taxOK.slice().sort(function (a, b) { return a.rate - b.rate; }).forEach(function (x) { var v = Math.min(lc, Math.min(x.part, inc2)); CiM[taxOK.indexOf(x)] = v; lc -= v; }); }
    items.forEach(function (x) {
      if (!x.ok) { x.red = 0; out.items.push(x); return; }
      x.part = Math.min(x.part, inc2);
      var f90 = function (p) { var Ci = CiM && p === x.part ? CiM[taxOK.indexOf(x)] : (reliefInc > 0 ? Math.floor(C * p / reliefInc) : 0); x.Ci = Ci; return base > 0 ? Math.floor(nat * Math.max(0, p - Ci) / base * x.rate / 100) : 0; };
      var raw;
      if (!first || x.own77) { raw = f90(x.part); covered += x.part; if (!first) first = x; }
      else if (covered + x.part > inc2 + 1) {   
        var rem = Math.max(0, inc2 - covered); raw = (rem > 0 ? f90(rem) : 0) + (cutPool > 0 ? Math.floor(cutPool * x.rate / 100) : 0); covered = Math.min(inc2, covered + rem); cutPool = 0; x.after = true;
        if (rem > 0) CK.push(x.law + ' : 앞 감면이 덮지 않은 나머지 소득 ' + won0(rem) + '에 적용(§127⑦ 단서를 소득 기준으로 읽음) [확인 필요]');
      } else { raw = f90(x.part); covered += x.part; }
      if (x.Ci == null) x.Ci = reliefInc > 0 ? Math.floor(C * x.part / reliefInc) : 0;
      var red = Math.min(raw, left), hit = [];
      if (x.capOwn != null && red > x.capOwn) { hit.push(x.law.replace(/^조특법 /, '').replace(/\(.*$/, '') + ' 감면 한도 ' + won0(x.capOwn)); red = x.capOwn; }   
      caps.forEach(function (k) { if ((x.g || []).some(function (g) { return k.on.indexOf(g) >= 0; })) { if (red > k.left) hit.push(k.n); red = Math.min(red, k.left); } });
      caps.forEach(function (k) { if ((x.g || []).some(function (g) { return k.on.indexOf(g) >= 0; })) k.left -= red; });
      x.raw = raw; x.red = red; x.capCut = raw - red > 0 && x.rate >= 100 ? raw - red : 0; x.capHit = hit;
      if (x.capCut) cutPool += x.capCut;
      x.nong = x.nongFree ? 0 : Math.floor(red * 20 / 100);
      left -= red; used += red; out.items.push(x);
    });
    var defer = 0;
    defI.forEach(function (x) { if (!x.ok) { x.red = 0; out.items.push(x); return; }
      var avail = Math.max(0, nat - used - defer), amt = x.ratio != null ? Math.floor(avail * x.ratio) : (inc2 > 0 ? Math.floor(avail * Math.min(x.part, inc2) / inc2) : 0);
      x.defer = amt; x.red = 0; x.nong = 0; defer += amt; out.items.push(x); });
    rfI.forEach(function (x) { x.red = 0; x.nong = 0; out.items.push(x); if (x.ok && x.refund) out.refund = (out.refund || 0) + x.refund; });
    if (q.fake && used > 0) { var dfk = Math.abs((+q.fake.contractV || 0) - (+q.fake.realV || 0)); if (dfk > 0) { var cut = Math.min(used, dfk); used -= cut; out.fakeCut = cut; F.push('✗ 허위계약서 — 감면세액에서 ' + won0(cut) + ' 뺌(조특법 §129① · 소득세법 §91②2호)');
      var k2 = cut; out.items.slice().reverse().forEach(function (x) { if (k2 > 0 && x.kind === 'tax' && x.red > 0) { var d = Math.min(x.red, k2); x.red -= d; k2 -= d; x.nong = x.nongFree ? 0 : Math.floor(x.red * 20 / 100); } }); } }
    out.total = used; out.defer = defer; out.nong = out.items.reduce(function (s, x) { return s + (x.nong || 0); }, 0); out.C = C; out.nonRel = nonRel;
    out.items.forEach(function (x) {
      var head = (x.ok ? '✓ ' : '✗ ') + x.law + ' — ';
      if (!x.ok) { F.push(head + '요건 미충족' + (x.steps && x.steps.length ? ' : ' + x.steps.filter(function (s) { return !s.ok; }).map(function (s) { return s.t + (s.why ? '(' + s.why + ')' : ''); }).join(', ') : '')); return; }
      if (x.kind === 'inc') F.push(head + '감면소득 ' + won0(x.part) + ' 과세대상소득금액에서 뺌 → 세액 ' + won0(x.red) + ' 줄어듦' + (x.nongFree ? ' · 농특세 비과세' + (x.freeWhy || '(농특세법 시행령 §4①1호)') : ' · 농어촌특별세 ' + won0(x.nong) + '(줄어든 세액 × 20% · 농특세법 §5①1호·③)') + (x.partWhy ? ' · ' + x.partWhy : ''));
      else if (x.kind === 'defer') F.push(head + '이번 신고에 안 내는 세액 ' + won0(x.defer) + (x.partWhy ? ' · ' + x.partWhy : '') + (x.sched ? ' · ' + x.sched : '') + (x.c === '31' || x.c === '32' ? ' · 지방소득세도 이월' : ' · 지방소득세 이연 [확인 필요]'));
      else if (x.kind === 'refund') F.push(head + '환급 ' + won0(x.refund || 0) + ' · ' + x.partWhy);
      else if (x.kind === 'exempt') F.push(head + '요건 충족');
      else { var gB = (x.g || []).indexOf('B') >= 0, newC = x.c && x.c !== '69' && x.c !== '77';
        F.push(head + '감면 ' + won0(x.red) + '(산출세액 × (감면소득 ' + won0(x.part) + ' − 기본공제 ' + won0(x.Ci) + ') ÷ 과세표준 × ' + x.rate + '% · 소득세법 §90①)' + (x.raw > x.red ? ' · 한도로 ' + won0(x.raw - x.red) + ' 잘림(' + (newC && x.capHit && x.capHit.length ? x.capHit.join(', ') : '조특법 §133' + (gB ? '②' : '①')) + ')' : '') + (x.nongFree ? ' · 농어촌특별세 비과세' + (x.freeWhy || '(농특세법 §4 2호, 시행령 §4①1호)') : ' · 농어촌특별세 ' + won0(x.nong) + '(감면세액 × 20% · 농특세법 §5①1호)') + (newC && !(x.g || []).length ? ' · 감면 종합한도(§133) 밖' : '') + (x.partWhy ? ' · ' + x.partWhy : '')); }
    });
    if (items.length) {
      var lmQ = q.locMode || YS.locDefault(I.saleDate);
      if (lmQ === 'law') F.push('지방소득세 감면 = 소득세 감면액(§127~§129 · §133 적용 뒤)의 10%(지방세특례제한법 §167의2① · 2026.12.31.까지 · 원문 확인)');
      else if (lmQ === 'none') CK.push(I.saleDate > '2026-12-31' ? '2027.1.1. 이후 양도 : 지방세특례제한법 §167의2①(조특법 감면액 10% 지방소득세 감면) 적용 기한 2026.12.31. 지남 — 감면 전 산출세액 10%로 계산 · 연장 여부 [확인 필요]' : '지방소득세 = 감면 전 산출세액 10%(지방소득세 감면 미반영 선택 · 지방세특례제한법 §167의2① = 감면액의 10% 감면)');
      if (taxOK.length > 1) CK.push('둘 이상 감면 : 같은 토지 같은 부분은 하나만 선택(조특법 §127⑦), 한도로 잘린 나머지에 다른 감면(§127⑦ 단서 · 책 568쪽 「판단된다」) [확인 필요]');
      CK.push(I.saleDate >= '2025-01-01' ? '감면 종합한도 §133 : ① 그룹(§69 등) 과세기간 1억원·5개 과세기간 2억원, ② 그룹(§77 등) 2억원·3억원 — 직전 4개 과세기간 감면세액 = 입력값 · 1년 내 분할·2년 내 동일인 양도는 한 과세기간(§133③)'
        : '감면 종합한도 §133(2024.12.31. 판) : 과세기간 1억원(§77·§77의2·§77의3 포함), 5개 과세기간 2억원(§77의3 제외), §70 5개 과세기간 1억원 — 직전 4개 과세기간 감면세액 = 입력값 · 1년 내 분할·2년 내 동일인 양도는 한 과세기간');
    }
    return out;
  };
  YS.HELP['relief.list'] = '조특법 감면 전부(2026-11-16 묶음 1) — list [{c: 조문 코드, …칸}] · 코드 : ' + Object.keys(YS.RLAW).map(function (c) { return c + ' ' + YS.RLAW[c].law.replace(/^조특법 /, ''); }).join(' · ') + ' · 그 밖 relief 칸 : priorYear {A §66~§70 등, B §77·§77의2·§77의3, x §33·§43·§85의10, d70 §70 몫, b3 §77의3 몫} · prior4y {A, B, d70, b3} · fake {contractV 계약서 가액, realV 실지가액}(§129①) · nongCount tax(기본 · 주택 수 제외 특례 농특세 20%) | free · 하나만 고르는 조문 둘 이상 = 각각 계산해 세 부담 적은 쪽(reliefAlt)';
  Object.keys(YS.RLAW).forEach(function (c) { var T = YS.RLAW[c];
    YS.HELP['relief.list ' + c] = T.law + ' [' + T.kind + (T.g.length ? ' · 한도 ' + T.g.join('/') : ' · 한도 밖') + (T.free ? ' · 농특세 비과세' : (T.kind === 'tax' || T.kind === 'inc' || T.kind === 'lt' || T.kind === 'count' ? ' · 농특세 20%' : '')) + '] — ' + T.f.map(function (x) { return x[0] + ' ' + x[1] + (x[2] === 'm' ? '(원)' : x[2] === 'd' ? '(날짜)' : x[2] === 'n' ? '(수)' : x[2] === 'c' ? '(참/거짓)' : '(' + x[2].slice(2).replace(/=[^|]*/g, '').split('|').join('|') + ')') + (x[3] !== '' && x[3] != null ? ' 기본 ' + x[3] : ''); }).join(' · ');
  });
  YS.reliefBase = function (PRE, ob, o, I, DU, CK) {   
    if (!ob || ob.err || !ob.res || !o.res) return;
    var d0 = Math.max(0, (ob.res.nat || 0) - (o.res.nat || 0)), it = PRE.filter(function (x) { return x.ok && (x.kind === 'lt' || x.kind === 'rate' || x.kind === 'count'); })[0];
    it.red = d0; it.baseNat = ob.res.nat || 0; it.baseTotal = ob.res.total || 0; it.partWhy = (it.partWhy ? it.partWhy + ' · ' : '') + '특례 없이 산출세액 ' + won0(it.baseNat) + ' → ' + won0(o.res.nat || 0);
    var nm = (I.relief && I.relief.nongCount) || 'tax';
    if (it.kind === 'rate') it.nong = 0;
    else if (it.kind === 'count') { var n20 = Math.floor(d0 * 20 / 100); it.nong = nm === 'free' ? 0 : n20;
      if (d0 > 0) DU.push('⚠ ' + it.law + ' 주택 수 제외로 줄어든 세액 ' + won0(d0) + '의 농어촌특별세 : 20% ' + won0(n20) + '(농특세법 §2①1호 「비과세」 · §5③ · 시행령 §4 비과세 목록에 없음 — 기본) / 0원 [확인 필요]'); }
    else { it.nong = it.nongFree ? 0 : Math.floor(d0 * 20 / 100); if (d0 > 0) CK.push(it.law + ' 장특 특례로 줄어든 세액 × 20% 농어촌특별세(농특세법 §2①1호 소득공제 · §5③) [확인 필요]'); }
    it.red = 0; it.eff = d0;   
  };
  YS.reliefAlt = function (I0) {   
    var q = I0 && I0.relief; if (!q || !q.list || I0._rlOne) return null;
    var hs = q.list.filter(function (e) { return YS.RHOUSE.indexOf(e.c) >= 0; }), V = [];
    var mk = function (name, rel) { return { name: name, rel: rel }; };
    if (hs.length > 1) hs.forEach(function (e) { V.push(mk(YS.RLAW[e.c].law, Object.assign({}, q, { list: q.list.filter(function (x) { return x === e || YS.RHOUSE.indexOf(x.c) < 0; }) }))); });
    var f7 = q.list.filter(function (e) { return e.c === '85의7'; })[0];
    if (!V.length && f7 && q.s77 && q.s77.on) { V.push(mk('조특법 §77', Object.assign({}, q, { list: q.list.filter(function (x) { return x !== f7; }) }))); V.push(mk('조특법 §85의7', Object.assign({}, q, { s77: null }))); }
    if (V.length < 2) return null;
    var R2 = V.map(function (v) { var o = calc(Object.assign({}, I0, { relief: v.rel, _rlOne: true, _noPassed: true })); var r = o && o.res; return { name: v.name, o: o, cost: !r || o.err ? Infinity : (r.total || 0) + (r.defer || 0) + (r.nong || 0) }; });
    var B = R2.slice().sort(function (a, b) { return a.cost - b.cost; })[0], o = B.o;
    o.reliefAlt = R2.map(function (x) { return { law: x.name, cost: x.cost }; });
    (o.dual = o.dual || []).push('⚠ 하나만 선택(조특법 §127⑦⑧⑨ · §97의3② · §97의5②) : ' + R2.map(function (x) { return x.name + ' 세 부담 ' + (x.cost === Infinity ? '계산 안 됨' : won0(x.cost)); }).join(' / ') + ' → 적은 ' + B.name + ' 적용(기본 · 세 부담 = 납부 + 이연 + 농특세)');
    return o;
  };
  YS.major = function (q) {   
    var t = { kospi: 1, kosdaq: 2, konex: 4, unlisted: 4 }[q.market || 'unlisted'] || 4, pct = +q.pct || 0, v = +q.value || 0;
    return { major: pct >= t || v >= 5000000000, why: (q.market || 'unlisted') + ' 기준 지분 ' + t + '% 또는 시가총액 50억원 — 지분 ' + pct + '%, 시가총액 ' + won0(v) + '(시행령 §157①②③)' };
  };
  var STK = [[300000000, 20, 0], [Infinity, 25, 15000000]];   
  function secCalc(I0) {
    var I = Object.assign({}, I0), q = Object.assign({}, I.sec || {}), F = [], CK = [], DU = [], D = [];
    ['sale', 'acq', 'exp'].forEach(function (k) { I[k] = Math.round(+I[k] || 0); });
    if (!I.acqDate || !I.saleDate) return { err: ['취득일, 양도일 입력 필요'] };
    if (I.sale <= 0) return { err: ['양도가액 입력 필요'] };
    var cost = I.cost ? YS.cost(I) : null; if (cost) { if (cost.o.sale) I.sale = cost.o.sale; I.acq = cost.o.acq; I.exp = cost.o.exp; F = F.concat(cost.F); D = D.concat(cost.D); }
    var holdY = fullYears(I._rateFrom || I.acqDate, I.saleDate), r = { label: '주식등', acq: I.acq, acqDate: I.acqDate, exp: I.exp, sale: I.sale, holdY: holdY, hold: span(I.acqDate, I.saleDate) };
    r.gain = I.sale - I.acq - I.exp; r.lt = { t: 0, pct: 0, amt: 0, why: '주식·기타자산·파생상품 — 장기보유특별공제 없음(§95② = 토지·건물·조합원입주권)' }; r.taxGain = r.gain;
    var grp = { stock: '주식등(§94①3호)', other: '부동산 등 군(기타자산 §94①4호)', deriv: '파생상품등(§94①5호)', trust: '신탁 수익권(§94①6호)' }[I.kind];
    var loss = Math.max(0, Math.round(+q.lossSame || 0));
    r.income = r.gain - loss; if (loss) F.push('같은 해 같은 군(' + grp + ') 양도차손 ' + won0(loss) + ' 통산(소득세법 §102②)');
    if (r.income <= 0) { Object.assign(r, { loss: true, income: Math.max(0, r.income), ded: 0, base: 0, cands: [], nat: 0, efile: 0, natPay: 0, loc: 0, total: 0, total10: 0 }); return { I: I, res: r, flags: F.concat(['양도차손 — 같은 군(' + grp + ') 다른 자산 소득에서만 통산(§102①)']), _CK: CK, _DU: DU, _D: D, sec: { group: grp } }; }
    var dleft = Math.max(0, R.basicDed - Math.round(+q.dedUsed || 0));
    r.ded = Math.min(dleft, r.income); r.base = r.income - r.ded;
    if (q.dedUsed == null) D.push('같은 군에서 이미 쓴 기본공제 0원(sec.dedUsed)');
    var c = [], TB = tableFor(I.saleDate), info = {};
    if (I.kind === 'stock') {
      var tp = q.type || 'major';
      if (q.market && (q.pct != null || q.value != null) && tp !== 'foreign') { var MJ = YS.majorAt(Object.assign({}, q, I.sec3 ? { venture: I.sec3.venture, unlistedRule: I.sec3.unlistedRule } : {}), I.saleDate, DU); info.major = MJ; tp = MJ.major ? 'major' : 'minor'; F.push('대주주 판정 : ' + (MJ.major ? '대주주' : '대주주 아님') + ' — ' + MJ.why + ' · 최대주주 등 특수관계 합산 여부는 입력 지분에 넣음'); }
      else if (!q.type) D.push('주식 구분 = 대주주(sec.type)');
      if (tp === 'major') {
        if (holdY < 1 && !q.sme) c.push({ n: '대주주 1년 미만 · 중소기업 외(§104①11호가1)', flat: 30, k: 's30' });
        else c.push({ n: '대주주(§104①11호가2) — 3억원 이하 20%, 초과 25%', T: STK, k: 's20' });
      } else if (tp === 'minor') { c.push(q.sme ? { n: '소액주주 중소기업(§104①11호나1)', flat: 10, k: 's10' } : { n: '소액주주 그 밖(§104①11호나2)', flat: 20, k: 's20f' }); CK.push('소액주주 상장주식은 장외 양도분만 과세(§94①3호가2) · 비상장 K-OTC 소액 중소·중견 양도는 비과세 — 과세 대상인지 확인'); }
      else { c.push(q.sme ? { n: '국외주식 중소기업(§104①12호가)', flat: 10, k: 's10' } : { n: '국외주식 그 밖(§104①12호나)', flat: 20, k: 's20f' }); CK.push('국외주식 : 외국납부세액공제(§118의6 준용 여부) · 환율(양도·취득일 기준환율) 미반영 [확인 필요]'); }
      if (q.sme == null) D.push('중소기업 아님(sec.sme)');
    } else if (I.kind === 'other') {
      var ot = q.otherType || 'special';
      c.push({ n: '기타자산 기본세율(§104①1호 · ' + ({ goodwill: '영업권', member: '회원권·이용권', special: '특정주식(§94①4호다)', reCorp: '부동산과다법인 주식(§94①4호라)', ichuk: '이축권' }[ot] || ot) + ')', add: 0, k: 'b' });
      if (q.nbHeavy) c.push(rf(I) && I.saleDate >= '2028-01-01' ? { n: '비사업용 토지 과다 법인 주식(§104①9호 개정 · 기본세율 + 20%p · 2028.1.1. 이후 양도 · 2026.12.22. 공포)', add: 20, k: 'nbR' } : { n: '비사업용 토지 과다 법인 주식(§104①9호 · 기본세율 + 10%p)', add: 10, k: 'nb' });
      CK.push('기타자산 : 보유기간 단기세율 없음(§104①2·3호 = 토지·건물·부동산 권리만) · 특정주식 = 과점주주 50% 초과 + 부동산 등 50% 이상 + 3년 내 50% 이상 양도(시행령 §158①②) · 부동산과다법인 = 골프장 등 사업 + 80% 이상(§158⑥⑦⑧) 판정은 서류로');
    } else if (I.kind === 'deriv') {
      var dr = +q.derivRate === 20 ? 20 : +q.derivRate === 5 ? 5 : 10; if (q.derivRate == null && I.saleDate < '2018-04-01') { dr = 5; F.push('파생상품 2016.1.1.~2018.3.31. 양도 = 탄력세율 5%(시행령 §167의9 2017.6.1. 판 5% · 2018.4.1. 판 10% · 원문 확인)'); } else if (q.derivRate == null) D.push('파생상품 세율 10%(탄력세율 시행령 §167의9 · 법정 20%)');
      if (I.saleDate < '2016-01-01') CK.push('파생상품 양도소득 과세 = 2016.1.1. 이후 거래분부터(책 155) — 그 전 양도는 과세 대상 아님 [확인 필요]');
      c.push({ n: '파생상품등(§104①13호 · 탄력세율 §104⑥, 시행령 §167의9 ' + dr + '%)', flat: dr, k: 'd' + dr });
    } else { c.push({ n: '신탁 수익권(§104①14호) — 3억원 이하 20%, 초과 25%', T: STK, k: 't20' }); }
    var best = null;
    c.forEach(function (x) { var t = x.T ? taxOf(r.base, { add: 0 }, x.T) : taxOf(r.base, x, TB.t); x.nat = t.nat; x.loc = t.loc; x.pct = t.pct; x.dedAmt = t.ded; if (!best || x.nat > best.nat) best = x; });
    best.pick = true; r.cands = c; r.rate = best; r.nat = best.nat;
    var pri = Math.max(0, Math.round(+q.prior || 0)), priT = I.kind === 'other' ? TB.t : c.some(function (x) { return x.T; }) ? STK : null;   
    if (pri > 0 && priT) {
      var pT = taxOf(pri, { add: 0 }, priT), sT = taxOf(r.base + pri, { add: 0 }, priT), n0 = r.nat; best = null;
      c.forEach(function (x) { if (x.T || (I.kind === 'other' && !x.add)) { x.nat = sT.nat - pT.nat; x.loc = sT.loc - pT.loc; x.pct = sT.pct; x.dedAmt = sT.ded; } if (!best || x.nat > best.nat) best = x; });
      c.forEach(function (x) { delete x.pick; }); best.pick = true; r.rate = best; r.nat = best.nat; r.prior = { base: pri, nat: pT.nat, alone: n0 };
      F.push('같은 해 먼저 판 같은 군 과세표준 ' + won0(pri) + '과 합쳐 누진 : 합친 세액 − 먼저 판 것 세액 ' + won0(pT.nat) + ' = 이번 양도 몫 ' + won0(r.nat) + '(따로 계산하면 ' + won0(n0) + ' · 소득세법 §104⑤, §107②)');
    } else if (pri > 0) F.push('같은 해 먼저 판 과세표준 ' + won0(pri) + ' : 이 자산은 단일세율이라 합쳐도 세액이 같음');
    r.efile = I.efile ? Math.min(R.efile, r.nat) : 0; r.natPay = r.nat - r.efile; r.loc = best.loc; r.total = r.natPay + r.loc;
    F.push('기본공제 250만원은 군별로 따로(소득세법 §103① 2~4호 · ' + grp + ') · 지방소득세 = 산출세액의 10%');
    F.push('예정신고기한 : 주식 = 양도일이 속하는 반기 말일부터 2개월, 파생상품 = 확정신고만(소득세법 §105①2·3호) · 증권거래세 미반영');
    return { I: I, res: r, flags: F, _CK: CK, _DU: DU, _D: D, sec: Object.assign({ group: grp }, info) };
  }
  YS.penalty = function (q, T, saleDate, kind, X, XL) {
    var o = { lines: [] }, T0 = Math.max(0, T - Math.round(+X || 0)), fr = q.fraud || 'gen', file = q.file || 'ok';
    var due = q.dueD || BK.presetDue(saleDate, kind === 'stock' ? 'stock' : 're'); o.dueD = due;
    var dueRaw = q.dueD || (function () { var y = +saleDate.slice(0, 4), m = +saleDate.slice(5, 7), em = m; if (kind === 'stock') em = saleDate >= '2018-01-01' ? (m <= 6 ? 6 : 12) : Math.ceil(m / 3) * 3; return monthEndPlus(y, em, 2); })();   
    var rateN = fr === 'offshore' ? 60 : fr === 'fraud' ? 40 : 20, rateU = fr === 'offshore' ? 60 : fr === 'fraud' ? 40 : 10;
    var filed = Math.max(0, Math.round(+q.filedTax || 0)), unfiled = file === 'none' ? T0 : file === 'under' ? Math.max(0, T0 - filed) : 0;
    var red = function (d, tbl) { if (!d) return 0; for (var i = 0; i < tbl.length; i++) if (d <= MD(due, tbl[i][0])) return tbl[i][1]; return 0; };
    if (file === 'none') {
      var p = Math.floor(unfiled * rateN / 100), cut = red(q.lateD, [[1, 50], [3, 30], [6, 20]]);
      o.file = p - Math.floor(p * cut / 100); o.lines.push('무신고가산세 = 무신고납부세액 ' + won0(unfiled) + ' × ' + rateN + '%(국기법 §47의2①' + (fr === 'gen' ? '2호' : '1호') + ')' + (cut ? ' − 기한 후 신고 감면 ' + cut + '%(§48②2호)' : '') + ' = ' + won0(o.file));
    } else if (file === 'under') {
      var p2 = Math.floor(unfiled * rateU / 100), cut2 = red(q.amendD, [[1, 90], [3, 75], [6, 50], [12, 30], [18, 20], [24, 10]]);
      o.file = p2 - Math.floor(p2 * cut2 / 100); o.lines.push('과소신고가산세 = 과소신고납부세액 ' + won0(unfiled) + ' × ' + rateU + '%(국기법 §47의3①' + (fr === 'gen' ? '2호' : '1호가') + ')' + (cut2 ? ' − 수정신고 감면 ' + cut2 + '%(§48②1호)' : '') + ' = ' + won0(o.file) + (fr !== 'gen' ? ' · 부정 아닌 부분 10%는 나눠 넣어야 함 [확인 필요]' : ''));
    } else o.file = 0;
    if (T0 < T && file !== 'ok') o.lines.push('신고가산세 기준세액 = 환산가액 가산세 ' + won0(T - T0) + ' 제외(국기법 §47의2①, §47의3① 「세법에 따른 가산세 제외」)');
    var paid = Math.max(0, Math.round(q.preTax != null && q.preTax !== '' ? +q.preTax : (file === 'under' ? filed : 0))), unpaid = Math.max(0, T - paid);
    o.late = 0;
    if (unpaid > 0 && q.payD && q.payD > due) {
      var end = minD(q.payD, q.noticeD), inc = due >= '2027-01-01' && (!q.noticeD || q.payD < q.noticeD);   
      var days = Math.max(0, Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(due + 'T00:00:00Z')) / 86400000) - (inc ? 0 : 1));
      o.late = Math.floor(unpaid * days * 22 / 100000); o.days = days;
      o.lines.push('납부지연가산세 = 미납세액 ' + won0(unpaid) + ' × ' + days + '일(법정납부기한 다음 날 ~ ' + (end === q.payD && !(q.noticeD && q.noticeD <= q.payD) ? '납부일' : '납부고지일') + (inc ? '' : ' 전날') + ') × 1일 10만분의 22(국기법 §47의4①1호, 국기령 §27의4①) = ' + won0(o.late));
      if (due < '2026-07-01' && !inc) o.lines.push('⚠ 납부지연가산세 일수 : 법정납부기한 2026.6.30. 이전 도래분 종전 문언 「납부일까지」 적용 시 ' + (days + 1) + '일, ' + won0(Math.floor(unpaid * (days + 1) * 22 / 100000)) + ' [확인 필요]');
      if (q.designD && q.payD > q.designD) {
        var p3 = Math.floor(unpaid * 3 / 100), mo = 0; while (MD(q.designD, mo + 1) < q.payD && mo < 60) mo++;
        var p4 = unpaid >= 1500000 ? Math.floor(unpaid * mo * 67 / 10000) : 0;
        o.late += p3 + p4; o.lines.push('지정납부기한 지나 미납 : 3% ' + won0(p3) + ' + 월 1만분의 67 × ' + mo + '개월 ' + won0(p4) + '(§47의4①1의2·3호, ⑦ 5년 한도, ⑧ 150만원 미만 월분 없음)');
      }
    }
    o.total = (o.file || 0) + o.late; o.unpaid = unpaid; o.payNow = unpaid + o.total;
    if (q.loc) {   
      var LT = Math.max(0, Math.round(+q.loc || 0)), lf = q.locFiledTax != null ? Math.max(0, Math.round(+q.locFiledTax)) : (file === 'under' ? Math.floor(filed / 10) : 0), LT0 = Math.max(0, LT - Math.round(+XL || 0)), lun = file === 'none' ? LT0 : file === 'under' ? Math.max(0, LT0 - lf) : 0;
      var lr = file === 'none' ? (fr === 'gen' ? 20 : 40) : file === 'under' ? (fr === 'gen' ? 10 : 40) : 0, L = { file: Math.floor(lun * lr / 100), late: 0 };
      var ld = q.locDueD || YS.dueShift(YS.plus2M(dueRaw), q.holidays || ''), lpd = q.locPayD || q.payD || '';   
      if (lpd && lpd > ld) { var le = minD(lpd, q.locNoticeD), lds = Math.max(0, dDiff(ld, le)) , lup = Math.max(0, LT - (file === 'under' ? lf : 0)); L.late = Math.min(Math.floor(lup * lds * 22 / 100000), Math.floor(lup * 75 / 100)); L.days = lds;
        if (q.locNoticeD && lpd > q.locNoticeD) { var m2 = 0; while (MD(q.locNoticeD, m2 + 1) < lpd && m2 < 60) m2++; L.late += Math.floor(lup * 3 / 100) + (lup >= 450000 ? Math.floor(lup * m2 * 66 / 10000) : 0); } }
      L.total = L.file + L.late; L.due = ld; o.loc = L;
      o.lines.push('지방소득세 가산세 : ' + (lr ? (file === 'none' ? '무신고' : '과소신고') + ' ' + won0(lun) + ' × ' + lr + '%(지방세기본법 §' + (file === 'none' ? '53' : '54') + ') = ' + won0(L.file) : '신고 가산세 없음') + (L.late ? ' · 납부지연 ' + won0(L.late) + '(1일 10만분의 22 × 다음 날 ~ 납부일 일수 · 75% 한도 §55① · 시행령 §34①' + (q.locNoticeD ? ' + 고지 후 3% · 월 1만분의 66(45만원 미만 제외)' : '') + ')' : '') + ' → ' + won0(L.total) + ' · 지방소득세 신고기한 ' + ld + '(국세 기한 + 2개월 · 지방세법 §103의5①) · 역외 60% 구분 없음');
    }
    o.lines.push('가산세 합계 ' + won0(o.total) + ' · 이미 낸 세액 ' + won0(paid) + ' 빼고 더 낼 국세 ' + won0(o.payNow) + ' · 지방소득세 가산세(지방세기본법)는 미반영');
    return o;
  };
  var PU = {
    norm: function (A, lo, hi) {
      var L = (A || []).filter(function (p) { return p && p[0] && p[1] && p[0] <= p[1]; }).map(function (p) { return [p[0] < lo ? lo : p[0], p[1] > hi ? hi : p[1]]; }).filter(function (p) { return p[0] <= p[1]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
      var M = []; L.forEach(function (p) { if (M.length && p[0] <= addD(M[M.length - 1][1], 1)) { if (p[1] > M[M.length - 1][1]) M[M.length - 1][1] = p[1]; } else M.push([p[0], p[1]]); });
      return M;
    },
    inter: function (A, B) { var o = []; A.forEach(function (a) { B.forEach(function (b) { var s = a[0] > b[0] ? a[0] : b[0], e = a[1] < b[1] ? a[1] : b[1]; if (s <= e) o.push([s, e]); }); }); return o; },
    minus: function (A, B) {
      var o = A.map(function (p) { return [p[0], p[1]]; });
      B.forEach(function (b) { var n = []; o.forEach(function (a) { if (b[1] < a[0] || b[0] > a[1]) { n.push(a); return; } if (a[0] < b[0]) n.push([a[0], addD(b[0], -1)]); if (a[1] > b[1]) n.push([addD(b[1], 1), a[1]]); }); o = n; });
      return o;
    },
    comp: function (A, lo, hi) { return PU.minus([[lo, hi]], PU.norm(A, lo, hi)); },
    days: function (A) { return A.reduce(function (s, p) { return s + dDiff(p[0], p[1]) + 1; }, 0); }
  };
  YS.PU = PU;
  var per1 = function (p) { return p && p[0] ? [[p[0], p[1] || '9999-12-31']] : []; };   
  var perL = function (v) { if (!v) return []; if (typeof v === 'string') return []; if (v.length && typeof v[0] === 'string') return per1(v); return v.filter(function (p) { return p && p[0]; }).map(function (p) { return [p[0], p[1] || '9999-12-31']; }); };
  var numL = function (v) { return Array.isArray(v) ? v.map(Number) : String(v || '').split(/[,\s]+/).filter(Boolean).map(Number); };
  YS.RANCH = { hanwoo: [1, 7.5, 5, 0.5, 0.25, '한우·육우 사육'], hanwooFat: [1, 7.5, 5, 0.2, 0.1, '한우·육우 비육'], dairy: [1, 11, 7, 0.5, 0.25, '유우 목장'], sheep: [10, 8, 3, 0.5, 0.25, '양 목장'], deer: [10, 66, 16, 0.5, 0.25, '사슴 목장'], rabbit: [100, 33, 7, 0.2, 0.1, '토끼 사육'], pig: [5, 50, 13, 0, 0, '돼지 양돈'], poultry: [100, 33, 16, 0, 0, '가금 양계'], mink: [5, 7, 7, 0, 0, '밍크 사육'] };
  YS.NBF = {
    farm: [
      ['farm.res', '재촌 기간(같은·연접 시·군·구, 직선 30km · §168의8②)', 'pp'],
      ['farm.self', '자경 기간(비우면 재촌 기간 · 조특령 §66⑬)', 'pp'],
      ['farm.over', '사업소득 + 총급여 3,700만원 이상 연도(쉼표 · 자경 제외 · 조특령 §66⑭)', 't'],
      ['farm.deem', '사업용 의제(§168의8③)', 's:=없음|1=1호 농지법 §6②2·9·10가·다|2=2호 상속 3년|3=3호 이농 3년|4=4호 전용허가·협의 농지|5=5호 농지법 §6②10라~바|6=6호 종중(2005.12.31. 이전 취득)|7=7호 질병·고령 등 부득이 + 임대|8=8호 비영리 직접 사용|9=9호 농어촌공사 8년 이상 수탁|9의2=9의2호 평택 수용 대체 농지|10=10호 기재부령', ''],
      ['farm.deemD', '의제 시작(상속개시일 · 이농일 · 사유 발생일 · 사용 시작)', 'd'],
      ['farm.deemTo', '의제 끝(비우면 양도일)', 'd'],
      ['farm.pre5', '7호 : 사유 발생일 소급 5년 이상 재촌·자경 + 그 뒤 재촌 + 농지법 §23 임대·사용대', 'c', true]
    ],
    forest: [
      ['forest.res', '재촌 기간(주민등록 + 사실상 거주 · §168의9②)', 'pp'],
      ['forest.pub', '공익·보호 임야(§168의9①)', 's:=없음|1=1호 산림보호구역·채종림·시험림|2=2호 산림경영계획 시업·특수산림사업지구|3=3호 사찰림·동유림|4=4호 공원자연보존·환경지구|5=5호 도시공원|6=6호 문화·자연유산 보호구역|7=7호 전통사찰보존지|8=8호 개발제한구역|9=9호 군사기지·시설 보호구역|10=10호 접도구역|11=11호 철도보호지구|12=12호 홍수관리구역|13=13호 상수원보호구역|14=14호 기재부령', ''],
      ['forest.pubP', '그 지정 기간(비우면 보유 전체)', 'p'],
      ['forest.biz', '거주·사업 관련 임야(§168의9③)', 's:=없음|1=1호 임업후계자 임산물 생산|2=2호 종·묘 생산업자|3=3호 자연휴양림|4=4호 수목원|5=5호 산림계 고유목적|6=6호 비영리 직접 사용|7=7호 상속 3년|8=8호 종중(2005.12.31. 이전 취득)|9=9호 기재부령', ''],
      ['forest.bizP', '그 사용 기간(7호 = 상속개시일부터 · 비우면 보유 전체)', 'p']
    ],
    ranch: [
      ['ranch.direct', '축산업 경영 기간(§104의3①3호)', 'pp'],
      ['ranch.kind', '가축 종류(별표 1의3 · 고르면 두당 기준면적 자동)', 's:=직접 입력|hanwoo=한우·육우 사육(말·노새·당나귀 포함)|hanwooFat=한우·육우 비육|dairy=유우(젖소) 목장|sheep=양 목장|deer=사슴 목장|rabbit=토끼 사육(친칠라 포함)|pig=돼지 양돈(개 포함)|poultry=가금 양계|mink=밍크 사육(여우 포함)', ''],
      ['ranch.heads', '가축 두수(별표 1의3 2호 · 최근 과세기간 최고사육두수 평균 등)', 'n'],
      ['ranch.per', '두당 기준면적 축사·부대시설·초지·사료포(㎡, 쉼표)', 't'],
      ['ranch.actual', '실제 면적 축사·부대시설·초지·사료포(㎡, 쉼표)', 't'],
      ['ranch.area', '목장 전체 면적(㎡ · 비우면 실제 면적 합)', 'n'],
      ['ranch.deem', '거주·사업 관련 목장용지(§168의10②)', 's:=없음|1=1호 상속 3년|2=2호 종중(2005.12.31. 이전 취득)|3=3호 비영리 직접 사용|4=4호 기재부령', ''],
      ['ranch.deemD', '상속개시일(1호) · 사용 시작(3·4호)', 'd']
    ],
    houseLand: [
      ['houseLand.land', '주택 부속토지 면적(㎡)', 'n'],
      ['houseLand.floor', '주택 정착면적(㎡)', 'n'],
      ['houseLand.zone', '용도지역(§168의12)', 's:capRes=수도권 도시지역 주거·상업·공업 3배|capGreen=수도권 도시지역 녹지 5배|outCap=수도권 밖 도시지역 5배|nonUrban=도시지역 밖 10배', 'capRes'],
      ['houseLand.use', '주택이 있던 기간(비우면 보유 전체)', 'p']
    ],
    villa: [
      ['villa.use', '별장으로 쓴 기간(비우면 보유 전체)', 'p'],
      ['villa.eup', '읍·면 소재(§104의3①6호 단서)', 'c'],
      ['villa.floor', '건물 연면적(㎡)', 'n'],
      ['villa.land', '부속토지 면적(㎡)', 'n'],
      ['villa.std', '건물 + 부속토지 기준시가', 'm'],
      ['villa.excl', '조특법 §99의4①1호가1)~4) 지역(수도권, 도시지역, 조정대상지역, 허가구역, 관광단지 등)', 'c']
    ],
    bare: [
      ['bare.tax', '재산세 비과세·면제·별도합산·분리과세 기간(§104의3①4호가·나)', 'pp'],
      ['bare.area', '토지 면적(㎡)', 'n'],
      ['bare.bldFloor', '건축물 바닥면적(㎡ · 별도합산 기준면적)', 'n'],
      ['bare.zone', '용도지역(지방세법 시행령 §101②)', 's:=건축물 없음|exRes=전용주거 5배|semiCom=준주거·상업 3배|genInd=일반주거·공업 4배|green=녹지 7배|unplan=미계획 4배|nonUrban=도시지역 밖 7배', ''],
      ['bare.low2', '건축물 시가표준액 < 부속토지 시가표준액 2%(바닥면적만 별도합산 · 지방세법 시행령 §101①2호나)', 'c'],
      ['bare.etc', '거주·사업 관련 토지(§168의11①)', 's:=없음|1=1호 체육시설|2가=2호가 부설주차장|2나=2호나 업무용자동차 주차장|2다=2호다 주차장운영업(수입 3%)|3=3호 사업시행자 조성(완료 후 2년)|4=4호 청소년수련시설(정원 × 200㎡)|5=5호 예비군훈련장|6=6호 휴양시설업|7=7호 하치장·야적장(최대 사용 × 120%)|8=8호 골재채취장|9=9호 폐기물처리업|10=10호 광천지(수입 4%)|11=11호가·나 양어장·지소|11다=11호다 양어장·지소(수입 4%)|12=12호 블록·석물 등(수입 비율)|13=13호 무주택 1세대 1필지 나지(660㎡)|14=14호 기재부령', ''],
      ['bare.etcP', '그 사용 기간(13호 = 무주택 기간 · 비우면 보유 전체)', 'p'],
      ['bare.cap', '기준면적(㎡ · 1·2가·2나·5·6호) · 수용정원(4호) · 최대 사용면적(7호)', 'n'],
      ['bare.doneD', '조성 완료일(3호)', 'd'],
      ['bare.ind', '12호 업종(칙 §83의4⑮)', 's:block=블록·석물·토관 제조 20%|garden=조경작물식재·화훼판매 7%|acad=자동차·중장비 정비·운전 학원 10%|acadF=농업 학원 7%|retail=⑭ 도매·소매 10%', 'block'],
      ['bare.rev', '연도별 수입금액·토지 기준시가(연도:수입:기준시가, 쉼표 · 2다·10·11다·12호)', 't']
    ]
  };
  YS.NBC = [   
    ['urban.city', '특별시·광역시(군 제외)·특별자치시·특별자치도(행정시 읍·면 제외)·시(도농복합 읍·면 제외) 지역', 'c'],
    ['urban.zone', '용도지역(농지 §104의3①1호나 · 목장 3호가 · 임야 §168의9①2호)', 's:=모름|res=도시지역 주거·상업·공업|green=녹지(보전녹지 외)·개발제한구역|cons=보전녹지|none=도시지역 밖', ''],
    ['urban.inD', '도시지역 편입일(비우면 취득 때부터)', 'd'],
    ['hard0.c', '부득이 사유(§168의14① · 칙 §83의5①)', 's', ''],
    ['hard0.p', '그 기간(시작 = 사유일 · 끝 비우면 양도일)', 'p'],
    ['deemSale.c', '판정 양도일 의제(§168의14② · 칙 §83의5②)', 's:=없음|auction=경매 — 최초 경매기일|pubsale=공매 — 최초 공매일|kamco=자산관리공사 매각 위임일|notice=일간신문 3곳 이상 3일 이상 매각 공고 — 최초 공고일', ''],
    ['deemSale.d', '그날', 'd'],
    ['ancY', '1의2 : 직계존속·배우자 재촌·자경 연수', 'n'],
    ['leaveD', '5-2 : 이농일', 'd'],
    ['farmY', '5-6 : 직접 경작 연수', 'n'],
    ['areaPct', '비사업용 면적 부분 가액 비율(%, 비우면 면적 비율)', 'n'],
    ['sp09', '2009.3.16.~2012.12.31. 취득 = 기본세율(법률 제9270호 부칙 §14①)', 's:on=적용(기본)|off=안 함', 'on'],
    ['designPre', '지정지역 공고일 전 매매계약·계약금 수령(§104④3호 단서)', 'c']
  ];
  YS.NB_HARD = {
    r1: ['§168의14①1호 취득 후 법령상 사용 금지·제한 기간', 'p'],
    r2: ['§168의14①2호 취득 후 문화유산·자연유산 보호구역 지정 기간', 'p'],
    r3: ['§168의14①3호 1·2호 토지 상속 — 상속개시일부터', 'p'],
    k1: ['칙 §83의5①1호 인가·허가 신청 후 건축허가 제한 기간(매매업 매매용 제외)', 'p'],
    k2: ['①2호 건축자재 수급조절 착공 제한 기간(매매업 매매용 제외)', 'p'],
    k3: ['①3호 사업장 진입도로(사도·불특정다수 도로) 기간', 'p'],
    k4: ['①4호 건축허가 때 공공공지 제공 — 착공일 ~ 제공 끝', 'p'],
    k5: ['①5호 나지 취득 후 착공 — 취득일부터 2년 + 착공일 ~ 준공(공사 중)', 'p'],
    k6: ['①6호 저당권 실행·채권변제·잔여재산 분배 취득 — 취득일부터 2년', '-'],
    k7: ['①7호 취득 후 소유권 소송 계속 기간', 'p'],
    k8: ['①8호 환지방식 도시개발 — 건축 가능한 날부터 2년', 'd'],
    k9: ['①9호 건축물 멸실·철거·무너짐 — 그날부터 5년(2025.3.21. 전 양도 2년)', 'd'],
    k10: ['①10호 2년 이상 사업 사용 후 휴업·폐업·이전 — 그날부터 2년', 'd'],
    k11: ['①11호 천재지변 황지(소급 2년 재촌·자경) — 사유 발생일부터 2년 · 별지 제92호 신청', 'd'],
    k12: ['①12호 도시계획 변경 등 정당한 사유 기간', 'p']
  };
  YS.NB_DEEMSALE = { auction: '§168의14②1호 경매 — 최초 경매기일', pubsale: '§168의14②2호 공매 — 최초 공매일', kamco: '칙 §83의5②1호 한국자산관리공사 매각 위임일', notice: '칙 §83의5②2·3호 일간신문 3곳 이상 3일 이상 매각 공고(시가 이하 · 70% 이상 6월 뒤 결제 · 1년 안 계약) — 최초 공고일' };
  Object.assign(YS.NB_UNCOND, {
    '1': '2006.12.31. 이전 상속 농지·임야·목장 — 2009.12.31.까지 양도(§168의14③1호)',
    '2': '2006.12.31. 이전 20년 이상 소유 농지·임야·목장 — 2009.12.31.까지 양도(§168의14③2호)',
    '5-1': '공장 소음·분진·악취 피해지역 — 소유자 요구로 취득한 공장 인접 토지(칙 §83의5④1호)',
    '5-2': '2006.12.31. 이전 이농 — 이농 당시 농지 2009.12.31.까지 양도(칙 ④2호)',
    '5-3': '기업구조조정촉진법 부실징후기업 약정 양도(2008.12.31. 이전 취득 · 칙 ④3호)',
    '5-4': '채권은행협의회 운영협약 관리대상기업 특별약정 양도(칙 ④4호)',
    '5-5': '산업집적법 §39 산업용지 관리기관 양도(칙 ④5호)',
    '5-6': '방조제공사 보상 농지 최초 취득 + 8년 이상 직접 경작(칙 ④6호)',
    '5-7': '채무자회생법 §242 회생계획인가 결정에 따른 양도(칙 ④7호)'
  });
  YS.NB_UNCOND['3나'] = '협의매수·수용 — 취득일(상속 = 피상속인 취득일, §97의2① = 증여자 취득일)이 사업인정고시일부터 5년 이전(2021.5.4. 전 고시 = 2년 · §168의14③3호나)';
  YS.NB_UNCOND['1의2'] = '직계존속·배우자가 8년 이상 재촌·자경한 농지·임야·목장(칙 §83의5③)을 상속·증여(양도 당시 도시지역 — 녹지·개발제한구역 밖 — 제외 · §168의14③1의2호)';
  YS.NB_UNCOND['5'] = '그 밖 재정경제부령 부득이 사유(§168의14③5호 · 칙 §83의5④ — 5-1~5-7 로 고르기)';
  var yEnd = function (d, n) { return addY(d, n); };
  YS.nbBuild = function (q, I, acq, sale, F, CK, D) {
    var J = q.jimok, o = { biz: [], hard: [], over: 0, steps: [] }, U = q.urban || {}, S = function (t, k, w) { o.steps.push({ t: t, ok: k == null ? null : !!k, why: w || '' }); };
    var whole = [[acq, sale]], g3 = sale >= '2015-02-03' ? 3 : 2, urbanRes = !!U.city && U.zone === 'res', inD = U.inD && U.inD > acq ? U.inD : acq;
    var clip = function (A) { return PU.norm(A, acq, sale); };
    if (J === 'farm' && q.farm && (perL(q.farm.res).length || q.farm.deem)) {
      var f = q.farm, res = clip(perL(f.res)), self = f.self && perL(f.self).length ? clip(perL(f.self)) : res, b = PU.inter(res, self);
      var ov = numL(f.over).filter(function (y) { return y > 1900; });
      if (ov.length && sale >= '2016-02-17') { b = PU.minus(b, ov.map(function (y) { return [y + '-01-01', y + '-12-31']; })); S('사업소득 + 총급여 3,700만원 이상 과세기간 자경 제외 ' + ov.join(', '), null, '조특령 §66⑭ · 2016.2.17. 이후 양도(책 722)'); }
      S('재촌·자경 기간 ' + PU.days(b) + '일', null, '§168의8② · 재촌 ' + PU.days(res) + '일 · 자경 ' + PU.days(self) + '일');
      var dm = f.deem, dp = [];
      if (dm) {
        var d0 = f.deemD || acq, d1 = f.deemTo || sale;
        if (dm === '2' || dm === '3') dp = [[d0, yEnd(d0, 3)]];
        else if (dm === '6') { dp = acq <= '2005-12-31' ? whole : []; if (!dp.length) S('6호 종중 — 2005.12.31. 이전 취득 아님', false); }
        else if (dm === '7') { dp = f.pre5 === false ? [] : [[d0, d1]]; if (f.pre5 === false) S('7호 — 사유 전 5년 재촌·자경·임대 요건 안 맞음', false); CK.push('§168의8③7호 부득이 사유 : 별지 서류(§168의8⑦) 신고기한 안 제출 · 사유 = 질병·고령·징집·취학·선거 공직취임 등 [확인 필요]'); }
        else dp = [[d0, d1]];
        dp = clip(dp); if (dp.length) S('§168의8③' + dm + '호 사업용 의제 ' + PU.days(dp) + '일', true, dm === '2' ? '상속개시일부터 3년' : dm === '3' ? '이농일부터 3년' : '');
      }
      var bz = PU.norm(b.concat(dp), acq, sale);
      if (urbanRes) {
        var pre1 = dp.length > 0 || PU.days(PU.inter(b, [[addY(inD, -1), inD]])) >= dDiff(addY(inD, -1), inD) + 1;
        var cutFrom = pre1 ? addD(yEnd(inD, g3), 1) : inD;
        bz = PU.minus(bz, [[cutFrom, sale]]);
        S('시 지역 도시지역(주거·상업·공업) 농지 — ' + (pre1 ? '편입일 ' + inD + '부터 ' + g3 + '년 지난 뒤 비사업용(§104의3①1호나 단서, §168의8⑤⑥)' : '편입 전 1년 재촌·자경 아님 → 편입일부터 비사업용(§168의8⑤1호)'), !pre1 ? false : null, g3 === 2 ? '2015.2.2. 이전 양도 2년(책 723)' : '');
      } else if (U.zone === 'green') S('녹지지역·개발제한구역 — 도시지역 기준 적용 안 함(§168의8④)', true);
      o.biz = bz;
    }
    if (J === 'forest' && q.forest && (perL(q.forest.res).length || q.forest.pub || q.forest.biz)) {
      var fo = q.forest, rs = clip(perL(fo.res)), pb = [], bz2 = [];
      if (rs.length) S('임야 재촌 기간 ' + PU.days(rs) + '일', null, '§168의9② 주민등록 + 사실상 거주');
      if (fo.pub) {
        pb = clip(perL(fo.pubP).length ? perL(fo.pubP) : whole);
        if (fo.pub === '2' && (U.zone === 'res' || U.zone === 'green')) { pb = PU.minus(pb, [[addD(yEnd(inD, 3), 1), sale]]); S('§168의9①2호 — 도시지역(보전녹지 밖) 편입 3년 지난 기간 제외', null); }
        S('§168의9①' + fo.pub + '호 공익·보호 임야 ' + PU.days(pb) + '일', true);
      }
      if (fo.biz) {
        var c3 = fo.biz, p3 = perL(fo.bizP);
        if (c3 === '7') bz2 = [[(p3[0] && p3[0][0]) || acq, yEnd((p3[0] && p3[0][0]) || acq, 3)]];
        else if (c3 === '8') { bz2 = acq <= '2005-12-31' ? whole : []; if (!bz2.length) S('③8호 종중 — 2005.12.31. 이전 취득 아님', false); }
        else bz2 = p3.length ? p3 : whole;
        bz2 = clip(bz2); S('§168의9③' + c3 + '호 거주·사업 관련 임야 ' + PU.days(bz2) + '일', bz2.length > 0);
      }
      o.biz = PU.norm(rs.concat(pb, bz2), acq, sale);
    }
    if (J === 'ranch' && q.ranch && (perL(q.ranch.direct).length || q.ranch.deem || +q.ranch.heads > 0)) {
      var ra = q.ranch, dr = clip(perL(ra.direct)), rd = [];
      S('축산업 경영 기간 ' + PU.days(dr) + '일', null, '§104의3①3호가·나(소유자 직접 · 부부 공동 = 양도집행 104의3-168의10-4)');
      if (ra.deem) {
        var r0 = ra.deemD || acq;
        rd = ra.deem === '1' ? [[r0, yEnd(r0, 3)]] : ra.deem === '2' ? (acq <= '2005-12-31' ? whole : []) : [[r0, sale]];
        rd = clip(rd); S('§168의10②' + ra.deem + '호 ' + PU.days(rd) + '일', rd.length > 0);
      }
      var rb = PU.norm(dr.concat(rd), acq, sale);
      if (urbanRes && sale >= '2008-02-22') { rb = PU.minus(rb, [[addD(yEnd(inD, g3), 1), sale]]); S('시 지역 도시지역(주거·상업·공업) 목장 — 편입일 ' + inD + '부터 ' + g3 + '년 지난 뒤 비사업용(§104의3①3호가 · §168의10⑤)', null); }
      o.biz = rb;
      var pr = numL(ra.per), ac = numL(ra.actual), rk = YS.RANCH[ra.kind];
      if (rk && pr.length !== 4) { pr = [rk[1] / rk[0], rk[2] / rk[0], rk[3] * 10000 / rk[0], rk[4] * 10000 / rk[0]]; S('두당 기준면적 = 별표 1의3 ' + rk[5] + ' ' + rk[0] + '두당 축사 ' + rk[1] + '㎡ · 부대시설 ' + rk[2] + '㎡ · 초지 ' + rk[3] + 'ha · 사료포 ' + rk[4] + 'ha(원문 확인)', null); }
      if (+ra.heads > 0 && pr.length === 4 && ac.length === 4) {
        var KK = ['축사', '부대시설', '초지', '사료포'], per = {}, act = {}; KK.forEach(function (k, i) { per[k] = pr[i]; act[k] = ac[i]; });
        var RR = BK.ranch({ heads: +ra.heads, per: per, actual: act }), tot = +ra.area > 0 ? +ra.area : ac.reduce(function (s, x) { return s + x; }, 0);
        o.over = tot > 0 ? Math.min(1, RR.over / tot) : 0; o.overArea = RR.over; o.area = tot;
        S('기준면적 초과 ' + RR.over.toLocaleString('ko-KR') + '㎡ / ' + tot.toLocaleString('ko-KR') + '㎡(초과분만 합 · 미달 상계 안 함 · §168의10③ 별표 1의3)', RR.over > 0 ? false : true, KK.map(function (k) { return k + ' 기준 ' + RR.items[k].std.toLocaleString('ko-KR') + '㎡'; }).join(' · '));
      }
    }
    if (J === 'houseLand' && q.houseLand && +q.houseLand.land > 0 && +q.houseLand.floor > 0) {
      var hl = q.houseLand, z = hl.zone || 'capRes', mu = YS.LXZ[z] ? YS.LXZ[z][0] : 3;
      if (z === 'capRes' && sale < '2022-01-01') mu = 5;
      o.biz = clip(perL(hl.use).length ? perL(hl.use) : whole);
      if (+hl.land > 0 && +hl.floor > 0) {
        var capA = +hl.floor * mu, ova = Math.max(0, +hl.land - capA);
        o.over = ova / +hl.land; o.overArea = ova; o.area = +hl.land;
        S('주택 정착면적 ' + hl.floor + '㎡ × ' + mu + '배 = ' + capA + '㎡ · 초과 ' + ova + '㎡ = 비사업용(§104의3①5호 · §168의12)', ova > 0 ? false : true, mu === 5 && z === 'capRes' ? '2021.12.31. 이전 양도 5배(책 740)' : (YS.LXZ[z] || [0, ''])[1]);
      }
    }
    if (J === 'villa' && q.villa && (perL(q.villa.use).length || q.villa.eup || +q.villa.floor > 0 || +q.villa.land > 0)) {
      var v = q.villa, cap = sale >= '2015-02-03' ? 200000000 : 100000000;
      var rural = !!v.eup && +v.floor > 0 && +v.floor <= 150 && +v.land > 0 && +v.land <= 660 && +v.std > 0 && +v.std <= cap && !v.excl;
      if (v.eup) S('농어촌주택(§104의3①6호 단서 · §168의13) : 읍·면 · 연면적 150㎡ · 부속토지 660㎡ · 기준시가 ' + (cap / 1e8) + '억원 이하 · 제외지역 아님', rural, '연면적 ' + (v.floor || '?') + ' · 토지 ' + (v.land || '?') + ' · 기준시가 ' + won0(+v.std || 0) + (cap === 1e8 ? ' · 2015.2.2. 이전 양도 1억원(책 743)' : ''));
      o.biz = rural ? whole : PU.comp(clip(perL(v.use).length ? perL(v.use) : whole), acq, sale);
      if (!rural) S('별장 부속토지 — 별장으로 쓴 기간 비사업용(§104의3①6호)', null, sale < '2015-01-01' ? '2014.12.31. 이전 양도는 별장 건물도 판정(책 742)' : '');
    }
    if (J === 'bare' && q.bare && (perL(q.bare.tax).length || q.bare.etc || +q.bare.bldFloor > 0)) {
      var bb = q.bare, tx = clip(perL(bb.tax)), ep = [], capE = 0, area = +bb.area || 0;
      if (tx.length) S('재산세 비과세·면제·별도합산·분리과세 기간 ' + PU.days(tx) + '일', true, '§104의3①4호가·나');
      var BZ = { exRes: 5, semiCom: 3, genInd: 4, green: 7, unplan: 4, nonUrban: 7 };
      var capB = +bb.bldFloor > 0 && BZ[bb.zone] ? (bb.low2 ? +bb.bldFloor : +bb.bldFloor * BZ[bb.zone]) : 0;
      if (capB) S('별도합산 기준면적 = 바닥면적 ' + bb.bldFloor + '㎡' + (bb.low2 ? '(시가표준액 2% 미달 — 바닥면적만)' : ' × ' + BZ[bb.zone] + '배') + ' = ' + capB + '㎡', null, '지방세법 시행령 §101①2호 · ②');
      var c = bb.etc;
      if (c) {
        var ap = perL(bb.etcP), base = clip(ap.length ? ap : whole), REV = { '2다': 3, '10': 4, '11다': 4, '12': { block: 20, garden: 7, acad: 10, acadF: 7, retail: 10 }[bb.ind || 'block'] };
        if (REV[c] != null) {
          var rows = String(bb.rev || '').split(/[,\s]+/).filter(Boolean).map(function (x) { var a = x.split(':'); return { y: +a[0], rev: +a[1], land: +a[2] }; }).filter(function (x) { return x.y && x.land > 0; }).sort(function (a, b) { return a.y - b.y; });
          if (Array.isArray(bb.rev)) rows = bb.rev.slice().sort(function (a, b) { return a.y - b.y; });
          if (rows.length) {
            rows.forEach(function (x, i) { var p = i > 0 && rows[i - 1].y === x.y - 1 ? rows[i - 1] : null, RR2 = BK.revenueRatio({ rev: x.rev, land: x.land, prevRev: p ? p.rev : null, prevLand: p ? p.land : null, std: REV[c] });
              if (RR2.biz) ep.push([x.y + '-01-01', x.y + '-12-31']); S(x.y + '년 수입금액 비율 ' + RR2.ratio.toFixed(2) + '% (기준 ' + REV[c] + '%)', !!RR2.biz, '§168의11② 큰 쪽 · 당해 ' + RR2.cur.toFixed(2) + '%' + (RR2.two != null ? ' · 직전 합산 ' + RR2.two.toFixed(2) + '%' : '')); });
            ep = PU.inter(PU.norm(ep, acq, sale), base);
          } else { ep = base; CK.push('§168의11①' + c + '호 수입금액 비율(' + REV[c] + '%) 판정 칸(bare.rev) 비움 — 사용 기간 전체를 사업용으로 봄 [확인 필요]'); }
        } else if (c === '3') { ep = bb.doneD ? clip([[acq, yEnd(bb.doneD, 2)]]) : base; S('3호 사업시행자 조성 토지 — 조성 완료일 ' + (bb.doneD || '?') + '부터 2년 지나면 제외', !!bb.doneD); }
        else ep = base;
        if (c === '4' && +bb.cap > 0) capE = +bb.cap * 200;
        else if (c === '7' && +bb.cap > 0) capE = +bb.cap * 1.2;
        else if (c === '13') { capE = 660; CK.push('§168의11①13호 : 주택 없는 1세대 1필지 · 주택 신축 가능(칙 §83의4⑯) · 2필지 이상이면 제외신청서(별지 제91호) 선택, 없으면 세대주 → 배우자 → 연장자 · 큰 필지 순(⑰) [확인 필요]'); }
        else if (/^(1|2가|2나|5|6)$/.test(c) && +bb.cap > 0) capE = +bb.cap;
        if (c === '5' && U.zone === 'res') { ep = []; S('5호 예비군훈련장 — 도시지역 주거·상업·공업 안이면 제외(§168의11①5호나)', false); }
        S('§168의11①' + c + '호 사업용 ' + PU.days(ep) + '일' + (capE ? ' · 기준면적 ' + capE + '㎡' : ''), ep.length > 0);
      }
      o.biz = PU.norm(tx.concat(ep), acq, sale);
      var capAll = Math.max(capB, capE);
      if (area > 0 && capAll > 0 && area > capAll) { o.over = (area - capAll) / area; o.overArea = area - capAll; o.area = area; S('기준면적 넘는 ' + (area - capAll) + '㎡ = 비사업용(§104의3①4호 · §168의11⑤ 초과부분)', false); }
    }
    (q.hard || []).forEach(function (h) {
      if (!h || !h.c || !YS.NB_HARD[h.c]) return;
      var c = h.c, p = [], a = h.from || h.d || '', b = h.to || '', w = YS.NB_HARD[c][0];
      if (c === 'k5') { p = [[acq, yEnd(acq, 2)]]; if (a) p.push([a, b || sale]); }
      else if (c === 'k6') p = [[acq, yEnd(acq, 2)]];
      else if (c === 'k8' || c === 'k10' || c === 'k11') { if (a) p = [[a, yEnd(a, 2)]]; }
      else if (c === 'k9') { if (a) p = [[a, yEnd(a, sale >= '2025-03-21' ? 5 : 2)]]; if (sale < '2025-03-21') F.push('칙 §83의5①9호 멸실 후 기간 : 2025.3.21. 전 양도 = 2년(시행규칙 부칙 제1124호 §4 · 원문 확인)'); }
      else if (c === 'r3') { if (a) p = [[a > acq ? a : acq, b || sale]]; }
      else if (a) p = [[a, b || sale]];
      p = clip(p); o.hard = o.hard.concat(p);
      S(w + ' ' + PU.days(p) + '일', p.length > 0, p.map(function (x) { return x[0] + '~' + x[1]; }).join(', '));
      if (c === 'r1') CK.push('§168의14①1호 : 토지 본래 용도(농지 = 경작) 사용이 법령으로 실제 금지·제한된 기간만(대법원 2023두34637 2023.6.29. · 기재부 조세정책과-22039 2024.11.5. — 도시개발구역·주거지역 편입만으로는 아님) · 취득 전 이미 제한된 토지 제외 [확인 필요]');
    });
    return o;
  };
  YS.HXC = [
    ['adj.designD', '조정대상지역 지정 공고일(양도 주택 소재지)', 'd'],
    ['adj.releaseD', '조정대상지역 해제일', 'd'],
    ['rights', '주택 수 칸 중 조합원입주권·분양권 수(§167의4 · §167의11)', 'n'],
    ['bunOld', '그중 2020.12.31. 이전 취득 분양권 수(주택 수 제외)', 'n'],
    ['localR', '지방 가액 3억원 이하 입주권·분양권 수(§167의4②1호 · §167의11②1호)', 'n'],
    ['coinhMinor', '다른 주택 중 공동상속주택 소수지분 수(§167의3②2호)', 'n'],
    ['coinhSelf', '이 주택이 공동상속주택 소수지분(§167의3②2호)', 'c'],
    ['marry.d', '혼인일(§167의3⑨ · §167의4⑤ · 2주택 = 2023.2.27. 이전 양도 6호)', 'd'],
    ['marry.spouseN', '양도일 현재 배우자 쪽 주택(·입주권·분양권) 수', 'n'],
    ['marry.newD', '혼인 뒤 5년 안 새로 취득한 날', 'd'],
    ['bunGap', '청약당첨은 양도일 전 · 분양계약은 양도일 뒤인 분양권 수(보유 시작 = 분양계약일 · 대법원 2024두54560 → 주택 수에서 뺌 · ⚠ 예규 당첨일 두 값)', 'n'],
    ['bunGap21', '2020.12.31. 이전 청약당첨 · 2021.1.1. 이후 분양계약 분양권 수(대법원 = 2021년 취득 → 주택 수에 넣음 · ⚠ 두 값)', 'n'],
    ['nEx', '다른 주택 중 중과 제외 주택 수(3주택 = §167의3①2~8의2호 · 2주택 = §167의10①1~7호) → 10호 일반주택', 'n'],
    ['spec', '지정지역(투기지역) 3주택 이상 — 2017.8.3.~2018.3.31. 양도 +10%p(옛 §104④)', 'c'],
    ['improve', '주거환경개선사업 시행자에게 양도(9호 단서 괄호)', 'c']
  ];
  YS.HX12F = [
    ['k12.type', '이 주택 §167의3①12호 판정', 's:=판정 안 함|ga=가 소형 신축주택|na=나 준공 후 미분양주택|da=다 인구감소지역 주택|ra=라 인구감소관심지역 주택', ''],
    ['k12.acqD', '취득일(비우면 취득일 칸)', 'd'],
    ['k12.area', '전용면적(㎡)', 'n'],
    ['k12.price', '취득가액(비우면 취득가액 칸)', 'm'],
    ['k12.doneD', '준공일(가목)', 'd'],
    ['k12.std', '주택 + 토지 기준시가(취득일 · 다·라목)', 'm'],
    ['k12.capOut', '수도권 밖', 'c'],
    ['k12.apt', '아파트(도시형 생활주택 제외)', 'c'],
    ['k12.excl', '다목 : 수도권(접경지역 밖) · 광역시(군 제외) / 라목 : 광역시(군 제외)', 'c'],
    ['k12.sameSgg', '취득 전 보유 주택(입주권·분양권 = 공급 주택)과 같은 시·군·구', 'c']
  ];
  YS.HXF = {
    '2': [
      ['lease.mok', '장기임대주택 목(§167의3①2호)', 's:ga=가 민간매입 5년(2018.3.31.까지 등록)|na=나 기존사업자 매입 5년|da=다 건설 5년|ra=라 미분양 매입 5년|ma=마 장기일반 매입 10년|ba=바 장기일반 건설 10년|sa=사 자진말소 1년 안 양도|a=아 단기 매입 6년|ja=자 단기 건설 6년', 'ma'],
      ['lease.base', '사목 : 원래 목', 's:ga=가|da=다|ra=라|ma=마', 'ma'],
      ['lease.regD', '사업자등록 + 임대사업자 등록일', 'd'],
      ['lease.startD', '임대개시일(사업자등록 + 임대사업자 등록 + 실제 임대 모두 갖춘 날 · 서면-2020-부동산-0689 · 상속 = 피상속인 임대개시일 서면-2020-법규재산-1959)', 'd'],
      ['lease.years', '임대기간(년 · 비우면 임대개시일 ~ 양도일)', 'n'],
      ['lease.std', '기준시가(임대개시일 · 나·라목 = 취득 당시)', 'm'],
      ['lease.rise', '임대료 증가율(% · 2019.2.12. 이후 체결·갱신 계약부터 · 보증금↔월세 = 민특법 §44④ 전환율 · 서면-2021-법규재산-3399)', 'n'],
      ['lease.units', '임대 호수', 'n'],
      ['lease.cancelD', '등록 말소일(자진 = 사목 · 자동 = ⑪1호)', 'd'],
      ['lease.dl', '⑪2·3호 기한 늦추는 날(2027년 이후 조정 신규 지정 공고일 · 이전고시일)', 'd'],
      ['lease.capOut', '수도권 밖', 'c'],
      ['lease.area', '대지 298㎡ · 연면적 149㎡ 이하(다·라·바·자목)', 'c', true],
      ['lease.apt', '아파트(장기일반 매입 · 단기 매입) — ⑪ 2027.12.31. 양도기한', 'c'],
      ['lease.auto', '임대의무기간 끝나 자동말소(민특법 §6⑤) — 임대기간 요건 갖춘 것으로 봄', 'c'],
      ['lease.half', '사목 : 임대의무기간 1/2 이상 임대', 'c', true],
      ['lease.newAdj', '마·아목 : 1주택 이상 보유 중 새로 취득한 조정대상지역 주택(공고 전 취득·계약 · 2018.9.13. 이전 취득·계약(부칙 제29242호 §4② · 배우자 분양권 증여 포함 서면-2019-법령해석재산-0832) 제외)', 'c'],
      ['lease.apt0711', '라·마목 : 2020.7.11. 이후 등록 신청한 아파트 장기일반 매입 · 단기', 'c'],
      ['lease.conv0711', '라·마·바목 : 단기 → 장기일반 2020.7.11. 이후 변경 신고', 'c'],
      ['lease.unsold', '라목 : 2008.6.11.~2009.6.30. 최초 분양계약 미분양 · 수도권 밖 · 같은 시·군 5호 이상', 'c', true]
    ],
    '3': [['y5', '5년 이상 임대한 국민주택(조특법 §97·§97의2·§98 감면)', 'c', true], ['lease.apt', '아파트 장기일반 매입 · 단기 매입 — 2027.12.31. 양도기한(⑪)', 'c'], ['lease.dl', '⑪ 기한 늦추는 날', 'd']],
    '4': [['freeY', '종업원 무상 제공 기간(년 · 특수관계인 제외)', 'n']],
    '7': [['inhSameHH', '상속개시 당시 피상속인과 같은 세대(배우자 등) — §155② 상속주택 아님(서면5팀-498)', 'c'], ['inhMerge', '같은 세대지만 60세 이상 직계존속 동거봉양 합가 전부터 보유한 주택(§155② 단서)', 'c']],
    '8의2': [['dcY', '어린이집 사용 기간(년 · 인가·위탁 합산)', 'n'], ['dcEnd', '어린이집으로 쓰지 않게 된 날(비우면 지금도 사용)', 'd']],
    '11': [['noticeD', '조정대상지역 공고일', 'd'], ['conD', '매매계약 체결·계약금 수령일', 'd']],
    '2h3': [['need.why', '사유(칙 · §167의10①3호)', 's:study=취학(유치원·초·중 제외)|work=근무상 형편|ill=1년 이상 질병 요양|bully=학교폭력 전학', 'work'], ['need.same', '학교·직장·요양 장소와 같은 시·군', 'c', true], ['need.std', '취득 당시 기준시가', 'm'], ['need.resY', '취득 후 거주(년)', 'n'], ['need.endD', '사유 해소일(비우면 해소 전)', 'd']],
    '2h5': [['mergeD', '합가일', 'd']],
    '2h6': [['marryD', '혼인일', 'd']],
    '2h8': [['oldAcq', '종전주택 취득일(비우면 취득일 칸)', 'd'], ['newAcq', '신규주택 취득일', 'd'], ['late3y', '3년 안 매각의뢰·경매·공매 진행', 'c']]
  };
  Object.assign(YS.HEAVY_EXCL, {
    '13': ['§155·조특법 1세대1주택 특례 + §154① 요건 충족 주택(§167의3①13호 · 2주택 §167의10①15호 · §167의4③7호 · §167의11①13호)', '서류 판정'],
    '2h5': ['2주택 — 동거봉양 합가 10년(옛 §167의10①5호 · 2023.2.28. 삭제 → 전 양도분만)', 'mergeD · 2주택만'],
    '2h6': ['2주택 — 혼인 합가 5년(옛 §167의10①6호 · 2023.2.28. 삭제 → 전 양도분만)', 'marryD · 2주택만'],
    '2h8': ['2주택 — 일시적 2주택 신규 취득 3년(옛 §167의10①8호 · 2023.2.28. 삭제 → 전 양도분만)', 'newAcq · 2주택만']
  });
  YS.leaseJudge = function (L, I, code) {
    var st = [], ok = true, sd = I.saleDate, S = function (t, k, w) { st.push({ t: t, ok: !!k, why: w || '' }); ok = ok && !!k; };
    var mok = code === '3' ? '3' : (L.mok || 'ma'), m = mok === 'sa' ? (L.base || 'ma') : mok;
    var yrs = L.years !== '' && L.years != null && !isNaN(+L.years) && +L.years > 0 ? +L.years : (L.startD ? fullYears(L.startD, sd) : null);
    var need = { ga: 5, na: 5, da: 5, ra: 5, ma: (L.regD && L.regD < '2020-08-18') ? 8 : 10, ba: 10, a: 6, ja: 6 }[m];
    if (code === '3') { S('5년 이상 임대한 국민주택(조특법 §97·§97의2·§98 감면)', L.y5 !== false); }
    else {
      if (mok === 'sa') { S('자진말소(민특법 §6①11호) — 임대의무기간 1/2 이상 임대', L.half !== false); S('말소일부터 1년 안 양도', !!L.cancelD && sd <= addY(L.cancelD, 1), '말소일 ' + (L.cancelD || '?')); }
      else if (L.auto) S('임대의무기간 끝나 자동말소 — 임대기간 요건 갖춘 것으로 봄(§167의3①2호 단서)', true);
      else if (need) S('임대기간 ' + need + '년 이상', yrs != null && yrs >= need, yrs == null ? '임대개시일 없음' : yrs + '년' + (m === 'ma' && need === 8 ? ' · 2020.8.18. 전 등록 신청 8년(시행령 부칙 제31083호 §4② · 원문 확인)' : ''));
      var capV = { ga: L.capOut ? 3e8 : 6e8, na: 3e8, da: 6e8, ra: 3e8, ma: L.capOut ? 3e8 : 6e8, ba: (L.regD && L.regD >= '2025-02-28') ? 9e8 : 6e8, a: L.capOut ? 2e8 : 4e8, ja: 6e8 }[m];
      if (+L.std > 0) S('기준시가 ' + (m === 'na' || m === 'ra' ? '취득 당시' : '임대개시일') + ' ' + (capV / 1e8) + '억원 이하', +L.std <= capV, won0(+L.std) + (m === 'ba' && capV === 6e8 ? ' · 2025.2.27. 이전 등록 6억원(령 부칙 제35349호 · 책 804)' : ''));
      else st.push({ t: '기준시가 ' + (capV / 1e8) + '억원 이하', ok: null, why: '칸 비움 — 서류 확인' });
      if (m !== 'na' && m !== 'ra') S('임대료 증가율 5% 이하', !(+L.rise > 5), L.rise != null && L.rise !== '' ? L.rise + '%' : '칸 비움 = 5% 이하로 봄');
      if (m === 'ga' || m === 'da') S('2018.3.31.까지 사업자등록등(토요일 → 2018.4.2. 월요일까지 · 국세기본법 §5① · 사전-2021-법규재산-2109 2022.05.30.)', !L.regD || L.regD <= '2018-04-02', '등록일 ' + (L.regD || '칸 비움'));
      if (m === 'a' || m === 'ja') S('2025.6.4. 이후 단기민간임대주택 등록(시행령 부칙 제35349호 §15②)', !L.regD || L.regD >= '2025-06-04', '등록일 ' + (L.regD || '칸 비움') + ' · 그 전 단기(4년) = 가목 또는 자동말소 대상');   
      if (m === 'na') S('2003.10.29. 이전 사업자등록등 · 국민주택 2호 이상', (!L.regD || L.regD <= '2003-10-29') && !(+L.units > 0 && +L.units < 2), '등록일 ' + (L.regD || '칸 비움'));
      if (m === 'da' || m === 'ba' || m === 'ja') S('건설임대 2호 이상', !(+L.units > 0 && +L.units < 2));
      if (m === 'da' || m === 'ra' || m === 'ba' || m === 'ja') S('대지 298㎡ · 연면적 149㎡ 이하', L.area !== false);
      if (m === 'ra') S('미분양(2008.6.11.~2009.6.30. 계약) · 수도권 밖 · 같은 시·군 5호 이상', L.unsold !== false);
      if (m === 'ma' && L.newAdj) S('1주택 이상 보유 중 새로 취득한 조정대상지역 장기일반 아님(마목1)', false, '2018.9.14. 이후 취득분(부칙 · 책 804)');
      if (m === 'a' && L.newAdj) S('1주택 이상 보유 중 세대원이 새로 취득한 조정대상지역 단기 아님(아목4)', false);
      if ((m === 'ma' || m === 'ra') && L.apt0711) S('2020.7.11. 이후 등록 신청 아파트 장기일반 매입·단기 아님', false);
      if ((m === 'ma' || m === 'ra' || m === 'ba') && L.conv0711) S('단기 → 장기일반 2020.7.11. 이후 변경 신고 아님', false);
    }
    if (L.apt && (m === 'ga' || m === 'na' || m === 'ra' || m === 'ma' || code === '3') && mok !== 'sa') {
      var dl = '2027-12-31', why = '⑪ 본문 2027.12.31.';
      if (L.cancelD && L.auto && L.cancelD >= '2027-01-01' && addY(L.cancelD, 1) > dl) { dl = addY(L.cancelD, 1); why = '⑪1호 말소일부터 1년'; }
      if (L.dl && addY(L.dl, 1) > dl) { dl = addY(L.dl, 1); why = '⑪2·3호 공고일·이전고시일부터 1년'; }
      S('아파트 매입임대 양도기한 ' + dl + ' 안 양도(§167의3⑪ · 2026.10.1. 시행)', sd <= dl, why);
    }
    return { ok: ok, steps: st };
  };
  YS.k12Judge = function (k, I) {
    var st = [], ok = true, S = function (t, v, w) { st.push({ t: t, ok: !!v, why: w || '' }); ok = ok && !!v; };
    var ad = k.acqD || I.acqDate, pr = +k.price > 0 ? +k.price : +I.acq || 0, t = k.type;
    if (t === 'ga') {
      S('2024.1.10.~2027.12.31. 취득', ad >= '2024-01-10' && ad <= '2027-12-31', ad);
      S('전용 60㎡ 이하', +k.area > 0 && +k.area <= 60, (k.area || '?') + '㎡');
      S('취득가액 ' + (k.capOut ? '3억' : '6억') + '원 이하', pr > 0 && pr <= (k.capOut ? 3e8 : 6e8), won0(pr));
      S('2024.1.10.~2027.12.31. 준공', !!k.doneD && k.doneD >= '2024-01-10' && k.doneD <= '2027-12-31', k.doneD || '?');
      S('아파트 아님', !k.apt);
    } else if (t === 'na') {
      S('2024.1.10.~2027.12.31. 취득', ad >= '2024-01-10' && ad <= '2027-12-31', ad);
      S('전용 85㎡ 이하', +k.area > 0 && +k.area <= 85, (k.area || '?') + '㎡');
      var lim = ad >= '2026-02-27' ? 7e8 : 6e8;
      S('취득가액 ' + (lim / 1e8) + '억원 이하', pr > 0 && pr <= lim, won0(pr) + (lim === 6e8 ? ' · 2026.2.26. 이전 취득 6억원(령 부칙 제36129호 §11 · 책 801)' : ''));
      S('수도권 밖', !!k.capOut);
    } else if (t === 'da' || t === 'ra') {
      S('2026.1.1. 이후 취득', ad >= '2026-01-01', ad);
      if (t === 'ra') S('수도권 밖', !!k.capOut);
      S(t === 'da' ? '인구감소지역(수도권 비접경 · 광역시 동 제외)' : '인구감소관심지역(광역시 동 제외)', !k.excl);
      S('취득 전 보유 주택과 다른 시·군·구', !k.sameSgg);
      var cap = t === 'da' && k.capOut ? 9e8 : 4e8;
      S('기준시가 ' + (cap / 1e8) + '억원 이하(취득일)', +k.std > 0 && +k.std <= cap, won0(+k.std || 0));
    } else return null;
    if (t === 'ga' || t === 'na') st.push({ t: '재정경제부령 요건(사업주체 등에게서 최초 취득 · 미분양 확인 등)', ok: null, why: '서류 확인' });
    return { ok: ok, steps: st, law: '§167의3①12호' + { ga: '가', na: '나', da: '다', ra: '라' }[t] + '목' };
  };
  YS.hxArt = function (n, rights) { return n >= 3 ? (rights > 0 ? '§167의4' : '§167의3') : (rights > 0 ? '§167의11' : '§167의10'); };
  YS.hx2Pre = function (H, I, F, CK, DU, D, X) {
    var sd = I.saleDate, sub = 0, why = [];
    if (H.adj && H.adj.designD) { var inA = H.adj.designD <= sd && !(H.adj.releaseD && sd >= H.adj.releaseD); if (I.adjSale !== inA) F.push('조정대상지역 날짜 판정 : 지정 ' + H.adj.designD + (H.adj.releaseD ? ' · 해제 ' + H.adj.releaseD : '') + ' → 양도일 ' + (inA ? '조정대상지역' : '조정대상지역 아님') + '(체크 칸 대신 · 주택법 §63의2)'); I.adjSale = inA;
      CK.push('조정대상지역 지정·해제 날짜 = 입력값(국토교통부 공고 정본 표 없음) · 해제일 당일 양도 = 해제 뒤로 봄 [확인 필요]'); }
    if (+H.bunOld > 0) { sub += +H.bunOld; why.push('2020.12.31. 이전 취득 분양권 ' + H.bunOld + '개(분양권 주택 수 산입 = 2021.1.1. 이후 취득분 · 소득세법 부칙 제17477호 §4 · 시행령 부칙 제31442호 §10 · 원문 확인)'); }
    if (H._bunAlt) { if (+H.bunGap > 0) I.count = Math.max(1, Math.round(+I.count || 1)); if (+H.bunGap21 > 0) { sub += +H.bunGap21; why.push('⚠ 예규 기준 : 2020.12.31. 이전 청약당첨 분양권 ' + H.bunGap21 + '개(재산세제과-85)'); } }
    else { if (+H.bunGap > 0) { sub += +H.bunGap; why.push('청약당첨 뒤 분양계약 전 분양권 ' + H.bunGap + '개(보유 시작 = 분양계약일 · 대법원 2024두54560 2026.03.12.)'); } if (+H.bunGap21 > 0) F.push('2020.12.31. 이전 청약당첨 · 2021.1.1. 이후 분양계약 분양권 ' + H.bunGap21 + '개 = 2021년 취득으로 보아 주택 수에 넣음(대법원 2024두54560 2026.03.12. · 당첨일 기준 값은 두 값 줄)'); }
    if (+H.localR > 0) { sub += +H.localR; why.push('지방 가액 3억원 이하 입주권·분양권 ' + H.localR + '개(§167의4②1호 · §167의11②1호)'); }
    if (+H.coinhMinor > 0) { sub += +H.coinhMinor; why.push('공동상속주택 소수지분 ' + H.coinhMinor + '채(§167의3②2호 — 최대지분 상속인 소유로 셈)'); }
    var M = H.marry;
    if (M && M.d && +M.spouseN > 0) {
      var in5 = sd <= addY(M.d, 5), newOK = !(M.newD && M.newD >= M.d && M.newD <= addY(M.d, 5) && sd >= M.newD), c0 = Math.max(1, Math.round(+I.count || 1));
      if (c0 >= 3 && in5 && newOK) { sub += +M.spouseN; why.push('혼인 합가 5년 안 — 배우자 쪽 ' + M.spouseN + '채 차감(' + ((+H.rights || 0) > 0 ? '§167의4⑤' : '§167의3⑨') + ' · 배우자 세대 주택 전부 = 재산세제과-1400 2023.12.18.)'); }
      else F.push('혼인 합가 주택 수 차감 안 함 — ' + (c0 < 3 ? '혼인일 현재 3주택 이상일 때만(2주택 = 2023.2.27. 이전 양도 옛 §167의10①6호)' : !in5 ? '혼인일부터 5년 지남' : '혼인 뒤 5년 안 새로 취득한 주택의 취득일 이후 양도(§167의3⑨ 단서)'));
    }
    if (sub > 0) { I._cntSub = sub; F.push('주택 수에서 뺌 ' + sub + ' : ' + why.join(' · ')); }
    if (H.coinhSelf) { I._hxExcl = '공동상속주택 소수지분 — 주택 수 제외 · 그 지분 양도 중과 아님(§167의3②2호 · 재산세제과-290 2008.2.19. · 재산세제과-1188 2022.9.22. · 책 797~798)'; F.push('공동상속주택 소수지분 : 동일세대원에게 상속받은 소수지분 양도도 중과 아님(기획재정부 재산세제과-1035, 2023.09.04. · 서면-2021-법규재산-0843, 2023.09.08. · 원문 확인)'); }
    if (H.k12 && H.k12.type) { var K = YS.k12Judge(H.k12, I); if (K) { X.k12 = K; if (K.ok) I._self12 = true; F.push((K.ok ? '✓ ' : '✗ ') + K.law + ' ' + (K.ok ? '충족 — 주택 수 제외 · 중과 제외' : '미충족') + ' — ' + K.steps.filter(function (s) { return s.ok === false; }).map(function (s) { return s.t + '(' + s.why + ')'; }).join(', ')); } }
    if (H.spec) I._spec10 = true;
    if (H.improve) I.redev = false;
  };
  YS.nbJudge = function (q, I) {
    var acq = I.acqDate, sale = q.saleDeem || I.saleDate, L = [], F = [], CK = [], D = [];
    if (q.deemSale && q.deemSale.c && q.deemSale.d && YS.NB_DEEMSALE[q.deemSale.c]) { sale = q.deemSale.d; F.push('판정 양도일 의제 ' + sale + ' — ' + YS.NB_DEEMSALE[q.deemSale.c] + '(시행령 §168의14②)'); }
    var unc = q.uncond && YS.NB_UNCOND[q.uncond] ? q.uncond : '';
    if (unc) {
      var ok = true, w = YS.NB_UNCOND[unc], sd = I.saleDate, U = q.urban || {};
      if (unc === '1') ok = !!q.decInhD && q.decInhD <= '2006-12-31' && sd <= '2009-12-31';
      if (unc === '1의2') { ok = !(+q.ancY > 0 && +q.ancY < 8) && U.zone !== 'res'; if (!(+q.ancY > 0)) CK.push('§168의14③1의2호 : 직계존속·배우자 8년 재촌·자경(칙 §83의5③ · 부모 기간 합산 = 재산세제과-898 · 조부 → 부 → 자녀 = 부 기간만 재산세제과-901 · 대습상속 아닌 손자 유증 불가 사전-2024-법규재산-0820) [확인 필요]'); }
      if (unc === '2') ok = acq <= '1986-12-31' && sd <= '2009-12-31';
      if (unc === '3가') ok = !!q.notifD && q.notifD <= '2006-12-31';
      if (unc === '3나') { var a0 = (I.hold && I.hold.decAcqD) || acq, ny = q.notifD && q.notifD < '2021-05-04' ? 2 : 5; ok = !!q.notifD && a0 <= addY(q.notifD, -ny); if (ny === 2) F.push('§168의14③3호나 : 2021.5.3. 이전 사업인정고시 = 2년(시행령 부칙 제31659호 §4 · 원문 확인)'); }
      if (unc === '4가') ok = acq <= '2005-12-31';
      if (unc === '4나') ok = !!q.decInhD && I.saleDate <= addY(q.decInhD, 5);
      if (unc === '5-2') ok = !!q.leaveD && q.leaveD <= '2006-12-31' && sd <= '2009-12-31';
      if (unc === '5-3') ok = acq <= '2008-12-31';
      if (unc === '5-6') ok = !(+q.farmY > 0 && +q.farmY < 8);
      if (ok) return { nonbiz: 0, uncond: unc, why: '무조건 사업용 : ' + w, steps: [], CK: CK };
      F.push('무조건 사업용 요건 안 맞음 : ' + w);
    }
    var Bd = YS.nbBuild(q, I, acq, sale, F, CK, D);
    var B = (q.biz || []).concat(q.unavoid || []).concat(Bd.biz).concat(Bd.hard).filter(function (p) { return p && p[0] && p[1]; }).map(function (p) { return [p[0] < acq ? acq : p[0], p[1] > sale ? sale : p[1]]; }).filter(function (p) { return p[0] <= p[1]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    var M = []; B.forEach(function (p) { if (M.length && p[0] <= addD(M[M.length - 1][1], 1)) { if (p[1] > M[M.length - 1][1]) M[M.length - 1][1] = p[1]; } else M.push([p[0], p[1]]); });
    var NB = [], cur = acq;
    M.forEach(function (p) { var prevEnd = cur === acq ? acq : cur; var gapEnd = addD(p[0], -1); if (gapEnd > prevEnd) NB.push([prevEnd, gapEnd]); cur = p[1]; });
    if (cur < addD(sale, -1)) NB.push([cur, sale]);
    if (!M.length) NB = [[acq, sale]];
    var r80 = sale < '2015-02-03';
    var J = BK.nonbiz(r80 ? { acq: acq, sale: sale, nonbiz: NB, ratio: 0.2 } : { acq: acq, sale: sale, nonbiz: NB });
    if (r80) F.push('2015.2.2. 이전 양도 — 사업용 기간 비율 80%(비사업용 20% 초과 · §168의6 2015.1.1. 판 · 부칙 제26067호 §2② · 원문 확인)');
    J.periodsNonbiz = NB; J.why = (J.nonbiz ? '비사업용 토지' : '비사업용 아님') + ' — 보유 ' + J.holdY + '년 · 사업용 ' + J.bizPct.toFixed(1) + '% · 직전 5년 비사업용 ' + J.last5 + '일 · 직전 3년 ' + J.last3 + '일(시행령 §168의6 기간기준 · 일수)';
    if (Bd.steps.length) J.steps = Bd.steps;
    if (Bd.over > 0) { J.over = Bd.over; J.overArea = Bd.overArea; J.area = Bd.area; }
    J.F = F; J.CK = CK; return J;
  };
  YS.nbHist = function (I) {
    var s = I.saleDate, a = I.acqDate, nb = I.nb || {}, r = null;
    if (s >= '2007-01-01' && s <= '2009-03-15') r = { rate: 'f60', lt: 'none', why: '2007.1.1.~2009.3.15. 양도 60%(소득세법 §104①2의7호 2008.3.21. 판 원문 확인)' };
    else if (s >= '2009-03-16' && s <= '2015-12-31') r = { rate: 'b', lt: 'none', why: '2009.3.16.~2015.12.31. 양도 기본세율(책 707 · 옛 원문 미대조)' };
    else if (a >= '2009-03-16' && a <= '2012-12-31' && nb.sp09 !== 'off') r = { rate: 'b', why: '2009.3.16.~2012.12.31. 취득 — 기본세율' + (s < (+a.slice(0, 4) + 2) + a.slice(4) ? '(보유 2년 미만이라 단기세율)' : '') + '(법률 제9270호 부칙 §14① · 사전-2017-법령해석재산-0299 2018.10.22.)' };
    if (s >= '2016-01-01' && s <= '2016-12-31') r = Object.assign(r || { why: '2016년 양도 기본세율 + 10%p' }, { lt: '2016' });
    return r;
  };
  (function () {
    var ty = function (x) { var t = x[2]; return t === 'd' ? '(날짜)' : t === 'n' ? '(수)' : t === 'm' ? '(원)' : t === 'c' ? '(참/거짓)' : t === 'p' ? '([[시작, 끝]])' : t === 'pp' ? '([[시작, 끝], …])' : t === 't' ? '(글자)' : t.slice(0, 2) === 's:' ? '(' + t.slice(2).split('|').map(function (o) { return o.split('=')[0] || '빈칸'; }).join('|') + ')' : ''; };
    var line = function (L) { return L.map(function (x) { return x[0] + ' ' + x[1] + ty(x) + (x[3] !== undefined && x[3] !== '' ? ' 기본 ' + x[3] : ''); }).join(' · '); };
    YS.HELP.nb += ' · (묶음 2) 지목별 칸 = nb.farm · nb.forest · nb.ranch · nb.houseLand · nb.villa · nb.bare(help 따로) · 공통 = nb.common · 부득이 hard [{c, from, to}] = nb.hard · 기준면적 넘는 부분 = 비사업용 별개 자산(§104⑤ 후단)';
    Object.keys(YS.NBF).forEach(function (j) { YS.HELP['nb.' + j] = line(YS.NBF[j]); });
    YS.HELP['nb.common'] = line(YS.NBC.filter(function (x) { return !/^hard0/.test(x[0]); })) + ' · uncond 코드 : ' + Object.keys(YS.NB_UNCOND).join(' · ');
    YS.HELP['nb.hard'] = 'hard [{c, from, to}] (기간 = from~to · 날짜 하나 = from) · c : ' + Object.keys(YS.NB_HARD).map(function (k) { return k + ' ' + YS.NB_HARD[k][0]; }).join(' · ');
    YS.HELP.hx2 += ' · (묶음 2) 주택 수·조정대상지역 = hx2.count · 12호 판정 = hx2.k12 · 호별 요건 칸 = hx2.excl.<코드> · 장기임대 = hx2.excl.2';
    YS.HELP['hx2.count'] = line(YS.HXC);
    YS.HELP['hx2.k12'] = line(YS.HX12F);
    Object.keys(YS.HXF).forEach(function (c) { YS.HELP['hx2.excl.' + c] = (YS.HEAVY_EXCL[c] ? YS.HEAVY_EXCL[c][0] + ' — ' : '') + line(YS.HXF[c]); });
  })();
  var B3K = {
    ntx: '⑪ 비과세 · 양도 아님(소득세법 §88 1호 · §89①1·2·5호)', tm: '⑫ 취득·양도시기(소득세법 §98 · 시행령 §162)', acq3: '⑬ 취득가액 특례(시행령 §163⑨⑩ · §176의2③④ · §97의2④ · §100②③)',
    uf: '⑭ 부당행위계산 · 고가양도(소득세법 §101① · §96③ · 시행령 §167 · §163⑩2호)', dt: '⑮ 증여 후 우회양도(소득세법 §101②~④)', gx: '⑯ 이월과세 세부(소득세법 §97의2 · 시행령 §163의2)',
    exp3: '⑰ 필요경비 세부(소득세법 §97 · 시행령 §163)', hh: '⑱ 1세대 판정(소득세법 §88 6호 · 시행령 §152의3 · §155⑮)', ss: '⑲ 상생임대주택(시행령 §155의3)',
    sp3: '⑳ 1세대1주택 특례 나머지(시행령 §155⑩~㉓ · §155의2 · §156의2⑥~⑪ · §161)', lossIn: '㉑ 양도차손 통산(소득세법 §102② · 시행령 §167의2)', fd: '㉒ 신고·납부 기한 · 분할납부 · 제척기간(소득세법 §105 §110 §112 · 국기법 §5 §26의2 §45의2)',
    nrWh: '㉓ 비거주자 양도 원천징수(소득세법 §156①5호)', share: '㉔ 공동소유 지분(책 94~95 · 207)', rd3: '㉕ 재개발·재건축 나머지(1+1 · 2주택 → 1입주권 · 상가·나대지 · 합가·혼인 입주권)',
    sec3: '㉖ 주식·기타자산·파생·신탁 세부(소득세법 §94 · 시행령 §157 §158 §167의8 §167의9)', fx: '㉗ 국외자산 양도(소득세법 §118의2~§118의8)', ex: '㉘ 국외전출세(소득세법 §118의9~§118의18)'
  };
  var B3F = {
    ntx: [['type', '사유', 's:=없음|bankrupt=파산선고 처분(§89①1호)|farm=농지 교환·분합(§89①2호)|cadastral=지적재조사 면적 감소 조정금(§89①5호)|hwanji=환지처분 지목·지번 변경, 보류지 충당(§88 1호가)|border=경계 변경 토지 교환(§88 1호나)|trust=위탁자 지배 신탁 설정(§88 1호다)', ''],
      ['farmKind', '농지 교환·분합 사유', 's:1=국가·지자체 사업(§153①1호)|2=국가·지자체 토지와 교환(2호)|3=경작상 필요 교환(3호 · 3년 거주·경작)|4=농어촌정비법·농지법 등(4호)', '1'],
      ['valA', '교환 농지 가액 A', 'm'], ['valB', '교환 농지 가액 B', 'm'], ['cult3y', '새 농지 농지소재지 3년 이상 거주·경작(수용·사망 통산 §153⑤⑥)', 'c'],
      ['urban3y', '시 주거·상업·공업지역 편입 3년 지난 농지(§153④1호)', 'c'], ['hwanji3y', '농지 외 환지예정지 지정 3년 지남(§153④2호)', 'c'], ['splitPct', '경계 교환 분할 면적 ÷ 분할 전 전체 면적 %(20% 이하)', 'n']],
    tm: [['acqKind', '취득 원인', 's:=대금청산일(취득일 칸)|unclear=대금청산일 불분명|preReg=청산 전 소유권이전등기|install=장기할부|self=자기 건설 건축물|inh=상속|gift=증여|adverse=점유취득시효|unfinished=미완성·미확정 자산|hwanji=환지(환지 전 토지)|cadastral=지적재조사 증가 면적', ''],
      ['aPay', '취득 대금청산일', 'd'], ['aReg', '취득 등기·등록접수일(명의개서일)', 'd'], ['aDeliver', '인도일', 'd'], ['aUse', '사용수익일', 'd'], ['aApprove', '사용승인서 교부일', 'd'], ['aTempUse', '임시사용승인일', 'd'], ['aFactUse', '사실상 사용일', 'd'], ['aNoPermit', '건축허가 없이 건축', 'c'],
      ['aEvent', '상속개시일 · 증여받은 날', 'd'], ['aPossess', '점유 개시일', 'd'], ['aDone', '목적물 완성·확정일', 'd'], ['aOrig', '환지 전 · 종전 토지 취득일', 'd'],
      ['saleKind', '양도 원인', 's:=대금청산일(양도일 칸)|unclear=대금청산일 불분명|preReg=청산 전 소유권이전등기|install=장기할부|expr=공익사업 수용|exprSuit=수용 — 소유권 소송 보상금 공탁|unfinished=미완성·미확정 자산|hwanjiInc=환지 증감 면적|spc=특정주식 과점주주 50% 이상 양도', ''],
      ['sPay', '양도 대금청산일', 'd'], ['sReg', '양도 등기·등록접수일', 'd'], ['sDeliver', '양도 인도일', 'd'], ['sUse', '양수자 사용수익일', 'd'], ['sExprStart', '수용 개시일', 'd'], ['sSuitEnd', '소유권 소송 판결 확정일', 'd'], ['sDone', '양도 목적물 완성일', 'd'], ['sHwanjiD', '환지처분 공고일', 'd'], ['s50D', '과점주주 양도 합계 50% 이상 되는 날', 'd'],
      ['useChgD', '매매계약 뒤 잔금 전 용도변경·멸실 특약 — 매매계약일', 'd'], ['useChgDemo', '└ 위 특약이 멸실(철거) — 계약일과 상관없이 양도일 기준(조심 2026소2113)', 'c'], ['deemOff', '의제취득일(1985.1.1. · 주식 1986.1.1.) 치환 안 함', 'c']],
    acq3: [['inhV', '상속·증여 재산 상증법 평가액(§163⑨ · 결정·경정가액 우선)', 'm'], ['inhKind', '상속·증여', 's:inh=상속|gift=증여', 'inh'], ['pre90', '1990.8.30. 전 상속·증여 토지 / 건물 기준시가 고시 전 상속·증여 건물(§163⑨1·2호)', 'c'], ['std164', '§164④~⑦ 환산 기준시가', 'm'],
      ['taxAdj', '상증법 증여·증여의제로 과세된 가액 가감(§163⑩1호 · 빼면 −)', 'm'], ['corpDisp', '특수관계법인에게서 취득 — 상여·배당 처분액(§163⑩2호)', 'm'],
      ['deemV', '의제취득일 현재 매매사례·감정·환산가액(§176의2④1호)', 'm'], ['deemReal', '의제취득일 전 실지취득가액·매매사례·감정가액(④2호)', 'm'], ['ppiRate', '취득일 ~ 의제취득일 전날 생산자물가상승률 %', 'n'],
      ['biz', '가업상속공제 적용 자산(§97의2④)', 'c'], ['bizDecAcq', '피상속인 취득가액', 'm'], ['bizInhV', '상속개시일 현재 자산가액', 'm'], ['bizRate', '개인가업 가업상속공제적용률 %(공제금액 ÷ 가업상속재산)', 'n'], ['bizCorp', '법인가업(적용률 = 사업무관자산 뺀 자산 ÷ 총자산 · §163의2③2호)', 'c'], ['bizTot', '법인 총자산가액(상증법 평가)', 'm'], ['bizNon', '사업무관자산(상증령 §15⑤2호)', 'm'],
      ['split', '토지·건물 함께 거래 — 기준시가 안분(§100②③)', 'c'], ['spLand', '계약서 토지 가액', 'm'], ['spBldg', '계약서 건물 가액', 'm'], ['spLandStd', '토지 기준시가', 'm'], ['spBldgStd', '건물 기준시가', 'm'], ['spExc', '다른 법령으로 구분 · 철거 후 토지만 사용(§166⑧)', 'c'], ['spPart', '이 계산 대상', 's:all=전체|land=토지분|bldg=건물분', 'all'],
      ['auto', '실지거래가액 확인 안 됨 — 추계 순서 자동(§176의2③)', 'c'], ['tradeV', '매매사례가액(취득일 전후 3개월)', 'm'], ['tradeD', '매매사례 거래일', 'd'], ['appr1', '감정가액 1', 'm'], ['appr2', '감정가액 2', 'm'], ['apprD', '감정평가기준일', 'd'], ['acqStd', '취득 당시 기준시가', 'm'], ['saleStd', '양도 당시 기준시가', 'm']],
    uf: [['type', '유형', 's:=없음|lowSell=특수관계인에게 시가보다 낮게 양도(§101① · §167③④)|highBuy=특수관계인에게서 시가보다 높게 취득(§167④)|highSellCorp=특수관계법인에 고가양도 — 상여·배당 처분(§96③1호)|highSell=특수관계법인 외 자에게 고가양도(§96③2호가목)|corpLow=특수관계법인에게서 저가 취득 — 처분액(§163⑩2호)', ''],
      ['fmv', '시가(양도·취득일 전후 3개월 · 상증법 준용 §167⑤)', 'm'], ['listed', '주권상장법인 주식(법인세법 시가 · 3억원·5% 기준 없음 §167⑦)', 'c'], ['corpOK', '개인·법인 거래 — 법인세법 §52 부당행위 아님(§167⑥)', 'c'],
      ['giftV', '상증법 §35 증여재산가액(§96③2호가목)', 'm'], ['disp', '법인세법 §67 배당·기타소득 처분액(§96③2호나 · §161의3 / §163⑩2호)', 'm']],
    dt: [['on', '특수관계인에게 증여받은 자산을 수증자가 10년 안 양도(이월과세 대상 배우자·직계존비속 제외)', 'c'], ['giftD', '증여일(등기부 소유기간 기준 §97의2③ 준용)', 'd'], ['donorAcq', '증여자 취득가액', 'm'], ['donorAcqD', '증여자 취득일', 'd'], ['donorExp', '증여자 필요경비', 'm'],
      ['giftTax', '수증자 증여세(산출세액 − 공제·감면)', 'm'], ['donorOther', '증여자 같은 해 다른 양도소득금액', 'm'], ['real', '양도소득이 수증자에게 실질 귀속(§101② 단서)', 'c']],
    gx: [['expr', '협의매수·수용으로 양도', 'c'], ['exprNotice', '사업인정고시일(고시일 소급 2년 이전 증여 → 배제 §97의2②1호)', 'd'], ['donorCapex', '증여자가 지출한 자본적지출·양도비(§97의2①2호)', 'm'],
      ['giftTaxAll', '증여세 산출세액(상증법 §56)', 'm'], ['giftVal', '이 자산 증여세 과세가액', 'm'], ['giftTotal', '증여세 과세가액 합계(상증법 §47)', 'm'],
      ['doneeTax', '필요경비 가운데 증여받을 때 낸 취득세, 등기비(이월과세면 빠짐)', 'm'], ['donorDepr', '증여자가 필요경비에 넣은 감가상각비(§97③)', 'm'],
      ['donorStdAcq', '증여자 취득가액 모름 : 증여자 취득 당시 기준시가(환산 · 시행령 §176의2②)', 'm'], ['donorStdSale', '증여자 취득가액 모름 : 양도 당시 기준시가', 'm']],
    exp3: [['eAcqTax', '취득세·등록 비용 등 취득 부대비용', 'm'], ['eBroker', '양도 중개수수료·신고서 작성비 등 양도비', 'm'], ['eLegal', '소유권 확보 소송비·화해비용(자본적지출)', 'm'], ['eCondemn', '수용 보상금 증액 소송비', 'm'], ['eCondemnInc', '증액된 보상금(소송비 한도)', 'm'],
      ['eDev', '개발부담금', 'm'], ['eRebuild', '재건축부담금', 'm'], ['eDemolish', '토지 사용 목적 건물 철거비 · 철거 건물 취득가액', 'm'], ['eBond', '국민주택채권 매각차손', 'm'], ['eBondCap', '같은 날 금융기관 양도 때 차손(한도)', 'm'],
      ['eInterest', '취득 자금 이자(필요경비 아님)', 'm'], ['eRepair', '수익적 지출 수선비(필요경비 아님)', 'm'], ['eLateTax', '취득세 가산세 등(필요경비 아님)', 'm'], ['eNoProof', '2018.4.1. 이후 지출 자본적지출 중 적격증빙·금융거래 증명 없는 것', 'm'], ['eVatDed', '매입세액 공제받은 부가가치세', 'm'],
      ['eLtg', '토지초과이득세', 'm'], ['eLtgD', '토지초과이득세 결정일', 'd']],
    hh: [['on', '1세대 요건 판정', 'c'], ['spouse', '배우자', 's:yes=있음|none=없음(미혼)|dead=사별|divorced=이혼', 'yes'], ['age', '양도일 현재 나이', 'n'], ['income40', '소득 = 기준 중위소득 12개월 환산 40% 이상 + 주택·토지 관리·유지 독립생계(§152의3 3호)', 'c'],
      ['minor', '미성년자', 'c'], ['minorExc', '미성년자 혼인·가족 사망 등 1세대 구성 불가피(§152의3 3호 단서)', 'c'], ['factDiv', '법률상 이혼 뒤 생계 같이(사실상 이혼 아님 · §88 6호 괄호)', 'c'],
      ['dgUnits', '다가구주택(건축법 시행령 별표1 1호다)', 'c'], ['dgSplit', '다가구 구획별로 나눠 양도(구획 = 각 1주택 · §155⑮)', 'c']],
    ss: [['on', '상생임대주택 요건 판정', 'c'], ['pStart', '직전 임대차 시작', 'd'], ['pEnd', '직전 임대차 끝', 'd'], ['pDep', '직전 보증금', 'm'], ['pRent', '직전 월세', 'm'], ['succ', '직전 임대차 = 취득으로 임대인 지위 승계한 계약(승계 뒤 같은 임차인과 기간·보증금만 바꾼 새 계약 포함 · 재산세제과-952 2023.08.10.)', 'c'],
      ['nContract', '상생 임대차 계약일(계약금 받은 날)', 'd'], ['nStart', '상생 임대 시작', 'd'], ['nEnd', '상생 임대 끝', 'd'], ['nDep', '상생 보증금', 'm'], ['nRent', '상생 월세', 'm'], ['conv', '보증금·월세 전환율 %(민간임대주택법 §44④)', 'n']],
    sp3: [['type', '특례', 's:=없음|mort=장기저당담보주택(§155의2①)|mortCare=장기저당담보주택 직계존속 합가(§155의2②)|daycare=장기어린이집 + 거주주택(§155⑳3호)|dereg=장기임대 등록 말소 뒤 5년 안 거주주택(§155㉓)|rsv=직전거주주택보유주택(§155⑳ 후단 · §161)|guinong=귀농주택 + 일반주택(§155⑦3호 · ⑩⑪⑫)|undiv=상속주택 협의분할 미등기(§155⑲)|ri6=상속 조합원입주권 + 일반주택(§156의2⑥)|ri7=상속주택·입주권·분양권 + 일반주택 + 입주권(§156의2⑦)|ri8=동거봉양 합가 + 입주권(§156의2⑧)|ri9=혼인 + 입주권(§156의2⑨)|ri10=국가유산주택 + 일반주택 + 입주권(§156의2⑩)|ri11=이농주택 + 일반주택 + 입주권(§156의2⑪)', ''],
      ['age60', '대출 계약일 현재 가입자 60세 이상', 'c'], ['y10', '계약기간 10년 이상 · 매월·분기 수령', 'c'], ['lump', '만기에 주택 처분 일시상환', 'c'], ['early', '계약기간 만료 전 양도(배제 §155의2③)', 'c'],
      ['mergeD', '합가일', 'd'], ['marryD', '혼인일', 'd'], ['parent60', '직계존속 60세 이상(한 사람 이상)', 'c'], ['firstSale', '합가·혼인 뒤 먼저 양도하는 주택', 'c'], ['cond4', '1주택 + 입주권 세대 주택 요건(최초 입주권 = 사업시행인가 뒤 취득 1년 거주 · 승계 = 입주권 취득 전부터 소유 · 분양권 = 분양권 취득 전부터 소유)', 'c'], ['mix4', '양도 주택 = 1주택 + 입주권 세대 주택(⑧4호 · ⑨3호)', 'c'],
      ['res2', '거주주택 보유 중 거주 2년 이상(직전거주주택보유주택 = 등록일 뒤)', 'c'], ['dcOpen', '양도일 현재 고유번호 + 장기어린이집 운영', 'c'],
      ['deregD', '장기임대 등록 말소일(2호 이상이면 최초 말소일)', 'd'], ['deregType', '말소 유형', 's:self=의무기간 내 자진말소(1/2 이상 임대)|auto=의무기간 종료 자동말소|other=그 밖', 'auto'], ['reg0710', '2020.7.10. 이전 임대사업자등록 신청', 'c'],
      ['priorSaleD', '직전거주주택 양도일', 'd'], ['stdAcq', '이 주택 취득 당시 기준시가', 'm'], ['stdPrior', '직전거주주택 양도 당시 이 주택 기준시가', 'm'], ['stdSale', '이 주택 양도 당시 기준시가', 'm'],
      ['giAcq', '귀농주택 취득일', 'd'], ['giHi', '귀농주택 취득 당시 고가주택 아님', 'c'], ['gi660', '대지 660㎡ 이내', 'c'], ['gi1000', '1,000㎡ 이상 농지 소유자·배우자 그 농지소재지 취득(또는 어업인)', 'c'], ['giMove', '세대전원 이사·거주', 'c'], ['giFirst', '귀농 뒤 처음 양도하는 일반주택(§155⑪)', 'c'], ['gi3y', '귀농일부터 3년 영농·거주 지킴(못 지키면 2개월 안 추징 §155⑫)', 'c'],
      ['undivPct', '법정상속분 %(협의분할 미등기)', 'n'], ['maxPct', '최대 지분 %', 'n'], ['decNo', '피상속인 상속개시 당시 주택·분양권 없음(⑥)', 'c'], ['genOld', '일반주택 = 상속개시 당시 보유(2년 안 피상속인 증여 주택 아님)', 'c'],
      ['base', '⑦⑩⑪ 적용할 특례', 's:r3=일시적 1주택 1입주권 3년(③)|r4=3년 지나 실거주(④)|r5=대체주택(⑤)', 'r3'], ['oldAcq', '종전(일반)주택 취득일', 'd'], ['rAcq', '상속 외 조합원입주권 취득일', 'd'], ['doneDate', '신축 완성일', 'd'], ['moveDate', '신축 이사일', 'd'], ['stay1y', '신축 1년 이상 계속 거주', 'c'],
      ['implDate', '사업시행인가일', 'd'], ['altAcq', '대체주택 취득일', 'd'], ['altRes', '대체주택 거주 연수', 'n'], ['origOne', '대체주택 취득일 현재 1주택 원조합원', 'c']],
    lossIn: [['loss', '같은 해 같은 군 다른 자산 양도차손', 'm'], ['thisSame', '이 자산 = 차손 자산과 같은 세율', 'c'], ['sameOthers', '차손 자산과 같은 세율 다른 자산 소득금액(이 자산 뺌)', 'm'], ['diffOthers', '다른 세율 자산 소득금액(이 자산 뺌)', 'm'], ['fromExempt', '차손 자산 = 1세대1주택 비과세 주택', 'c']],
    fd: [['on', '신고·납부 기한 계산', 'c'], ['type', '양도 유형', 's:=일반|burden=부담부증여 채무분(달 말일부터 3개월 §105①3호)|permit=토지거래허가 전 대금청산(허가일·해제일 §105①1호 단서)|death=예정신고 전 사망(상속인 · 상속개시일 달 말일부터 6개월)', ''],
      ['permitD', '토지거래허가일 · 허가구역 해제일', 'd'], ['holidays', '공휴일·대체공휴일(쉼표로 YYYY-MM-DD)', 't'], ['deathD', '양도자 사망일', 'd'], ['preCount', '같은 해 누진세율 자산 예정신고 횟수', 'n'], ['fraud', '부정행위', 'c'], ['offshore', '역외거래', 'c'], ['noFile', '법정신고기한까지 신고 안 함', 'c']],
    nrWh: [['on', '비거주자 양도 — 양수자 원천징수(§156①5호 · 비과세·과세미달 증명 시 안 함 ⑮)', 'c'], ['pay', '지급금액', 'm'], ['known', '취득가액·양도비용 확인됨(양도차익 20%와 비교)', 'c']],
    share: [['pct', '본인 지분 %', 'n'], ['acqOwn', '이 지분 취득가액(따로 산 값, 증여재산가액 · 비우면 전체 취득가액 × 지분)', 'm']],   
    rd3: [['op', '1+1 — 이 주택 몫으로 계산(기획재정부재산-627 2023.05.02.)', 'c'], ['opTotal', '종전 권리가액 합계(평가액)', 'm'], ['opPart', '이 주택에 쓴 종전 권리가액', 'm'], ['opExtra', '이 주택 추가분담금(청산금 납부)', 'm'],
      ['opSucc', '승계조합원 1+1(사전법규재산2024-36 2025.04.03.)', 'c'], ['opSuccAcq', '입주권 취득금액 + 이후 분양금 합계', 'm'], ['opSuccPct', '이 주택 분양가액 비율 %', 'n'],
      ['two', '2주택 → 1입주권(선택 1주택분만 비과세 · 서면법령해석재산2015-1770)', 'c'], ['twoSel', '비과세 고른 종전주택 평가액', 'm'], ['twoTotal', '종전주택 2채 평가액 합계', 'm'],
      ['prevShop', '종전부동산 상가·나대지 — 신축 세율 보유기간 기산', 's:=종전 취득일(기본)|done=준공일(저자 의견 ⚠)', ''], ['mergeSell', '합가·혼인 전 보유 입주권 먼저 양도', 's:=해당 없음|care=동거봉양 합가|marry=혼인', '']],
    sec3: [['onMarket', '대주주 아닌 자 상장주식 증권시장 양도(과세 대상 아님 §94①3호가2)', 'c'], ['kotc', 'K-OTC 장외매매 — 대주주 아닌 자 중소·중견기업 주식(§94①3호나 단서)', 'c'], ['mid', '중견기업', 'c'], ['venture', 'K-OTC 벤처기업 주식(비상장 대주주 시가총액 40억원)', 'c'],
      ['unlistedRule', '비상장 대주주 시가총액 기준', 's:law=10억원(시행령 §167의8①2호나 · 원문 확인)|book50=50억원(책 142 표 — 상장 기준을 옮긴 것, 비교용)', 'law'],
      ['spc', '특정주식·부동산과다법인 판정(§94①4호다·라 · 시행령 §158)', 'c'], ['reRatio', '법인 자산총액 중 부동산 등 비율 %', 'n'], ['holderPct', '주주 1인 + 기타주주 소유 비율 %', 'n'], ['sold3y', '과점주주가 3년 안 양도한 합계 %', 'n'], ['golf', '골프장·스키장·휴양시설·부동산업(§158⑧)', 'c'], ['nbOver', '비사업용 토지 50% 이상 법인(§104①9호 +10%p)', 'c'],
      ['goodAlone', '영업권만 따로 양도(기타소득 §21①7호)', 'c'], ['ichukSep', '이축권 가액 따로 감정해 신고(기타소득 · §94①4호마 단서)', 'c'], ['memberStock', '주식 보유만으로 시설물 이용권(§94①4호나 괄호)', 'c'],
      ['trustCtl', '신탁 수익권 양도로 신탁재산 지배·통제 이전(신탁재산 양도 §94①6호 단서)', 'c'], ['trustSec', '자본시장법 수익증권·투자신탁 수익권(신탁 수익권 제외)', 'c'],
      ['giftOn', '배우자·직계존비속에게 증여받은 주식(1년 이월과세 §97의2①)', 'c'], ['giftAcq', '증여자 취득가액', 'm'], ['giftAcqD', '증여자 취득일', 'd'], ['giftD', '증여일', 'd'], ['giftTax', '증여세 상당액', 'm']],
    fx: [['res5', '양도일까지 계속 5년 이상 국내 주소·거소(§118의2)', 'c', true], ['type', '자산', 's:re=토지·건물|right=부동산 권리(취득 권리·지상권·전세권·임차권)|other=기타자산(영업권·회원권·특정주식 등)', 're'], ['cur', '통화', 't', 'USD'],
      ['fSale', '양도가액(외화)', 'n'], ['rSale', '양도대금 받은 날 기준환율·재정환율(원)', 'n'], ['fAcq', '취득가액(외화)', 'n'], ['rAcq', '취득대금 지급한 날 환율(원)', 'n'], ['fExp', '자본적지출·양도비(외화)', 'n'], ['rExp', '지출한 날 환율(원 · 비우면 양도일 환율)', 'n'],
      ['loanFx', '외화차입금 환차익(양도소득에서 뺌)', 'm'], ['ftc', '외국 납부 양도소득세(원)', 'm'], ['ftcMode', '외국납부세액', 's:credit=세액공제(§118의6①1호)|expense=필요경비 산입(2호)', 'credit'],
      ['allFor', '같은 해 국외자산 양도소득금액 합계(비우면 이 자산)', 'm'], ['dedUsed', '같은 해 국외자산 기본공제 이미 쓴 금액', 'm'], ['desig', '지정지역 비사업용 토지(§118의5② → §104④ +10%p)', 'c']],
    ex: [['res10', '출국일 10년 전부터 국내 주소·거소 합계 연수(5년 이상)', 'n'], ['major', '출국일이 속하는 연도 직전 연도 말 대주주(시행령 §178의8 → §167의8①)', 'c'],
      ['n1', '주식 1 이름', 't'], ['v1', '주식 1 출국일 시가', 'm'], ['a1', '주식 1 취득가액', 'm'], ['e1', '주식 1 필요경비', 'm'], ['act1', '주식 1 출국 뒤 실제 양도가액', 'm'], ['f1', '주식 1 국외주식(2027.1.1. 이후 출국분)', 'c'], ['s1', '주식 1 중소기업', 'c'],
      ['n2', '주식 2 이름', 't'], ['v2', '주식 2 출국일 시가', 'm'], ['a2', '주식 2 취득가액', 'm'], ['e2', '주식 2 필요경비', 'm'], ['act2', '주식 2 실제 양도가액', 'm'], ['f2', '주식 2 국외주식', 'c'], ['s2', '주식 2 중소기업', 'c'],
      ['ftc', '실제 양도 때 외국에 낸 양도세', 'm'], ['ftcBlock', '외국이 외납공제 허용 또는 취득가액 조정(§118의13② 배제)', 'c'], ['nrWh', '국내원천 원천징수세액(§118의14 · 외납공제와 택일)', 'm'], ['face', '보유현황 미신고·누락 액면가(2% · §118의15④)', 'm'],
      ['agent', '납세관리인 신고(신고기한 = 다음 해 5월 확정신고 기간)', 'c'], ['defer', '납부유예(납세담보 + 납세관리인 §178의12①)', 'c'], ['payD', '유예 뒤 납부일', 'd'], ['study', '국외유학(유예 10년)', 'c'], ['back', '5년 안 미양도 재입국 · 거주자 증여 · 상속(1년 안 환급·취소 신청)', 'c']]
  };
  var B3KIND = { ntx: 'house bunyang ipju land nonbiz stock other foreign', tm: 'house bunyang ipju land nonbiz stock other deriv trust foreign', acq3: 'house bunyang ipju land nonbiz stock other trust', uf: 'house bunyang ipju land nonbiz stock other trust',
    dt: 'house bunyang land nonbiz stock other', gx: 'house bunyang land nonbiz', exp3: 'house bunyang ipju land nonbiz other foreign', hh: 'house ipju', ss: 'house', sp3: 'house', lossIn: 'house bunyang ipju land nonbiz',
    fd: 'house bunyang ipju land nonbiz stock other deriv trust foreign exit', nrWh: 'house bunyang ipju land nonbiz', share: 'house bunyang land nonbiz', rd3: 'ipju', sec3: 'stock other deriv trust', fx: 'foreign', ex: 'exit' };
  YS.B3K = B3K; YS.B3F = B3F; YS.B3KIND = B3KIND;
  YS.HELP.kind = 'kind — house 주택 · bunyang 분양권 · ipju 조합원입주권(rd) · land 토지·건물 · nonbiz 비사업용 토지 · stock 주식 · other 기타자산 · deriv 파생상품 · trust 신탁 수익권 · foreign 국외자산(fx · §118의2) · exit 국외전출세(ex · §118의9 · saleDate = 출국일)';
  Object.keys(B3F).forEach(function (g) { YS.HELP[g] = B3K[g] + ' — ' + B3F[g].map(function (x) { return x[0] + ' ' + x[1] + (x[2] === 'm' ? '(원)' : x[2] === 'd' ? '(날짜)' : x[2] === 'n' ? '(수)' : x[2] === 'c' ? '(참/거짓)' : x[2] === 't' ? '(글자)' : '(' + x[2].slice(2).split('|').map(function (o) { return o.split('=')[0]; }).filter(Boolean).join('|') + ')') + (x[3] !== undefined && x[3] !== '' ? ' 기본 ' + x[3] : ''); }).join(' · ') + ' · 쓰는 kind : ' + B3KIND[g]; });
  YS.HELP.ex += ' · items [{name, value, acq, exp, actual, foreign, sme}] 로 줘도 됨(3개 이상)';
  var b3M = function (v) { return Math.round(+v || 0); }, b3has = function (v) { return v !== undefined && v !== null && v !== ''; };
  var b3min = function () { var a = [].slice.call(arguments).filter(Boolean).sort(); return a[0] || ''; }, b3max = function () { var a = [].slice.call(arguments).filter(Boolean).sort(); return a[a.length - 1] || ''; };
  var STKK = { stock: 1, other: 1, deriv: 1, trust: 1 };
  YS.ntxJudge = function (q, I) {
    var t = q.type; if (!t) return null;
    if (t === 'bankrupt') return { ok: true, why: '파산선고에 의한 처분 — 비과세(소득세법 §89①1호)' };
    if (t === 'cadastral') return { ok: true, why: '지적재조사 경계 확정 면적 감소 조정금 — 비과세(§89①5호)' };
    if (t === 'hwanji') return { ok: true, notXfer: true, why: '환지처분 지목·지번 변경 · 보류지 충당 — 양도 아님(§88 1호가 · 시행령 §152①②)' };
    if (t === 'trust') return { ok: true, notXfer: true, why: '위탁자 지배 신탁(신탁 해지·수익자 변경 가능) — 양도 아님(§88 1호다)' };
    if (t === 'border') { var p = +q.splitPct || 0, okb = p > 0 && p <= 20; return { ok: okb, notXfer: okb, why: '경계 변경 토지 교환 — 분할 면적 ' + p + '%(20% 이하 · 시행령 §152③2호) → ' + (okb ? '양도 아님(§88 1호나) · 입증자료 제출 §152④' : '20% 넘음 또는 비율 없음 — 양도') }; }
    if (t === 'farm') {
      var a = b3M(q.valA), b = b3M(q.valB), big = Math.max(a, b), dif = Math.abs(a - b), L = [], ok = true;
      var st = function (tt, k, w) { L.push(tt + (k ? ' ○' : ' ×') + (w ? '(' + w + ')' : '')); ok = ok && k; };
      st('교환·분합 쌍방 가액 차액 ≤ 큰 편 가액 1/4', big > 0 && dif * 4 <= big, '차액 ' + won0(dif) + ' · 큰 편 ' + won0(big));
      if ((q.farmKind || '1') === '3') st('새 농지 3년 이상 농지소재지 거주·경작', !!q.cult3y, '시행령 §153①3호 단서 · 3년 안 수용·사망은 통산 ⑤⑥');
      st('시 주거·상업·공업지역 편입 3년 지난 농지 아님', !q.urban3y, '§153④1호'); st('농지 외 환지예정지 지정 3년 지난 농지 아님', !q.hwanji3y, '§153④2호');
      return { ok: ok, why: '농지 교환·분합 비과세(§89①2호 · 시행령 §153①' + (q.farmKind || '1') + '호) — ' + L.join(', ') };
    }
    return null;
  };
  YS.tmJudge = function (q, I) {
    var L = [], acq = I.acqDate, sale = I.saleDate, ak = q.acqKind || '', sk = q.saleKind || '', o = {};
    var set = function (side, v, why) { if (!v) { L.push((side === 'a' ? '취득' : '양도') + '시기 날짜 칸 모자람 — ' + why + ' [확인 필요]'); return; } if (side === 'a') acq = v; else sale = v; L.push((side === 'a' ? '취득' : '양도') + '시기 = ' + v + ' — ' + why); };
    if (ak === 'unclear') set('a', q.aReg, '대금청산일 불분명 → 등기·등록접수일 또는 명의개서일(시행령 §162①1호)');
    else if (ak === 'preReg') set('a', q.aReg, '대금청산 전 소유권이전등기 → 등기접수일(§162①2호)');
    else if (ak === 'install') set('a', b3min(q.aReg, q.aDeliver, q.aUse), '장기할부 → 등기접수일·인도일·사용수익일 중 빠른 날(§162①3호)');
    else if (ak === 'self') set('a', q.aNoPermit ? q.aFactUse : b3min(q.aApprove, q.aFactUse, q.aTempUse), q.aNoPermit ? '허가 없이 건축 → 사실상 사용일(§162①4호 후단)' : '자기 건설 → 사용승인서 교부일, 그 전 사실상 사용·임시사용승인이면 빠른 날(§162①4호)');
    else if (ak === 'inh' || ak === 'gift') set('a', q.aEvent, ak === 'inh' ? '상속 → 상속개시일(§162①5호)' : '증여 → 증여받은 날(§162①5호 · 등기접수일)');
    else if (ak === 'adverse') set('a', q.aPossess, '점유취득시효 → 점유 개시일(§162①6호)');
    else if (ak === 'unfinished') set('a', b3max(q.aPay, q.aDone), '대금청산일까지 미완성 → 완성·확정일(§162①8호 · 건물은 4호 준용)');
    else if (ak === 'hwanji') set('a', q.aOrig, '환지 → 환지 전 토지 취득일(§162①9호 본문)');
    else if (ak === 'cadastral') set('a', q.aOrig, '지적재조사 증가 면적 → 종전 토지 취득일(§162①9의2호)');
    else if (q.aPay) set('a', q.aPay, '대금청산일(소득세법 §98 본문 · 양수자 부담 양도세는 대금에서 뺌)');
    if (sk === 'unclear') set('s', q.sReg, '대금청산일 불분명 → 등기·등록접수일(§162①1호)');
    else if (sk === 'preReg') set('s', q.sReg, '대금청산 전 이전등기 → 등기접수일(§162①2호)');
    else if (sk === 'install') set('s', b3min(q.sReg, q.sDeliver, q.sUse), '장기할부 → 빠른 날(§162①3호)');
    else if (sk === 'expr') set('s', b3min(q.sPay, q.sExprStart, q.sReg), '수용 → 대금청산일·수용개시일·이전등기접수일 중 빠른 날(§162①7호)');
    else if (sk === 'exprSuit') set('s', q.sSuitEnd, '소유권 소송으로 보상금 공탁 → 판결 확정일(§162①7호 단서)');
    else if (sk === 'unfinished') set('s', b3max(q.sPay, q.sDone), '미완성 자산 → 완성·확정일(§162①8호)');
    else if (sk === 'hwanjiInc') set('s', q.sHwanjiD ? addD(q.sHwanjiD, 1) : '', '환지 권리면적 증감 → 환지처분 공고일 다음 날(§162①9호 단서)');
    else if (sk === 'spc') set('s', q.s50D, '특정주식 → 과점주주 양도 합계 50% 이상 되는 날, 양도가액은 실제 양도한 날 가액(§162①10호)');
    else if (q.sPay) set('s', q.sPay, '대금청산일(§98 본문)');
    if (q.useChgD && q.useChgDemo) { o.judgeD = ''; L.push('매매계약 뒤 잔금 전 멸실(철거) 특약 : 계약일(' + q.useChgD + ')과 상관없이 양도일 기준 — 양도일 현재 주택이 없으면 토지 양도 · 1세대1주택 비과세 배제(조심 2026소2113 2026.10.26. · §154① 괄호는 용도변경만 · 2022.12.20. 이후 양도분 양도일 기준) · 자산 종류를 토지로 넣어 계산 [확인 필요] · 매매목적물에 주택이 들어 있고 매수인 책임으로 철거하면 주택 양도로 본 결정도 있음(조심 2026중1163 · 조특법 §97) — 계약서 목적물 확인'); }
    else if (q.useChgD) { o.judgeD = q.useChgD >= '2025-02-28' ? q.useChgD : ''; L.push('매매계약 뒤 잔금 전 용도변경 특약 : ' + (q.useChgD >= '2025-02-28' ? '2025.2.28. 이후 계약 → 1세대1주택·주택 판정 = 매매계약일 기준' : '2025.2.27. 이전 계약 → 양도일 기준(용도변경 2022.10.21.~)') + '(시행령 §154① 괄호 · 부칙 제35349호 §13 = 2025.2.28. 이후 매매계약분부터 · 원문 확인) · 멸실(철거) 특약이면 계약일과 상관없이 양도일 기준(조심 2026소2113 · useChgDemo)'); }
    if (!q.deemOff && acq) {
      var stk = STKK[I.kind] && I.kind !== 'other', dd = stk ? '1986-01-01' : '1985-01-01';
      if (acq < dd) { L.push('의제취득일 : ' + acq + ' 취득 → ' + dd + ' 취득으로 봄(법률 제4803호 부칙 §8 · 시행령 §162⑥⑦ · ' + (stk ? '주식등 1985.12.31. 이전' : '토지·건물·부동산 권리·기타자산 1984.12.31. 이전') + ')'); o.deemFrom = acq; acq = dd; o.deemed = true; }
    }
    o.acq = acq; o.sale = sale; o.steps = L; return o;
  };
  YS.acq3Apply = function (q, I, F, CK, DU, D) {
    var v;
    if (b3M(q.inhV) > 0) {
      v = b3M(q.inhV); var why = (q.inhKind === 'gift' ? '증여일' : '상속개시일') + ' 현재 상증법 §60~§66 평가액 ' + won0(v) + ' = 취득 당시 실지거래가액(시행령 §163⑨)';
      if (q.pre90 && b3M(q.std164) > v) { v = b3M(q.std164); why += ' → §163⑨1·2호 : §164④~⑦ 환산 기준시가가 더 커 ' + won0(v); }
      if (b3M(q.taxAdj)) { v += b3M(q.taxAdj); why += ' · 상증법 증여·증여의제 과세 가액 ' + won0(b3M(q.taxAdj)) + ' 가감(§163⑩1호)'; }
      I.acq = v; F.push('상속·증여 취득가액 : ' + why); if (I.gift && I.gift.on) CK.push('이월과세(§97의2) 대상이면 취득가액 = 증여자 취득가액 — 상속·증여 평가액 칸과 함께 넣음 [확인 필요]');
    }
    if (b3M(q.corpDisp) > 0) { I.acq += b3M(q.corpDisp); F.push('특수관계법인에게서 취득 — 상여·배당 처분액 ' + won0(b3M(q.corpDisp)) + ' 취득가액에 더함(시행령 §163⑩2호)'); }
    if (I._deemed && (b3M(q.deemV) > 0 || b3M(q.deemReal) > 0)) {
      var v1 = b3M(q.deemV), v2 = b3M(q.deemReal) > 0 ? Math.floor(b3M(q.deemReal) * (1 + (+q.ppiRate || 0) / 100)) : 0;
      I.acq = Math.max(v1, v2); F.push('의제취득일 취득가액 = MAX(의제취득일 현재 매매사례·감정·환산가액 ' + won0(v1) + ', 실지취득가액 × (1 + 생산자물가상승률 ' + (+q.ppiRate || 0) + '%) ' + won0(v2) + ') = ' + won0(I.acq) + '(시행령 §176의2④)');
      if (!b3has(q.ppiRate) && v2) D.push('생산자물가상승률 미입력 : 0%');
    }
    if (q.biz) {
      var rate = q.bizCorp ? (b3M(q.bizTot) > 0 ? Math.max(0, b3M(q.bizTot) - b3M(q.bizNon)) / b3M(q.bizTot) : 0) : Math.min(100, Math.max(0, +q.bizRate || 0)) / 100;
      var BZ = CGT.bizInheritAcq({ decAcq: b3M(q.bizDecAcq), inhValue: b3M(q.bizInhV), rate: rate, transfer: I.sale });
      I.acq = Math.floor(BZ.acq); F.push('가업상속공제 자산 취득가액 = 피상속인 취득가액 ' + won0(b3M(q.bizDecAcq)) + ' × 적용률 ' + (rate * 100).toFixed(2) + '% + 상속개시일 가액 ' + won0(b3M(q.bizInhV)) + ' × (1 − 적용률) = ' + won0(I.acq) + '(소득세법 §97의2④ · 시행령 §163의2③' + (q.bizCorp ? '2호 법인가업' : '1호 개인가업') + ')');
      CK.push('가업상속공제 자산 : 법인가업 = 가업상속공제 받은 주식등만(시행령 §163의2④2호 · 대법 2026두30294 책 57) · 피상속인 보유기간 세율 기산 = 피상속인 취득일(§104②1호 hold.decAcqD)');
    }
    if (q.split) {
      var ls = b3M(q.spLandStd), bs = b3M(q.spBldgStd), tot = b3M(q.spLand) + b3M(q.spBldg) || I.sale;
      if (ls + bs > 0) {
        var la = mulDiv(tot, ls, ls + bs), lbk = b3M(q.spLand), gap = la > 0 ? Math.abs(lbk - la) / la : 0, use = q.spExc ? 'book' : (!lbk || gap >= 0.3 ? 'std' : 'book');
        var land = use === 'std' ? la : lbk, bldg = tot - land;
        F.push('토지·건물 함께 거래 : 기준시가 안분 토지 ' + won0(la) + ' · 계약서 토지 ' + won0(lbk) + '(차이 ' + (gap * 100).toFixed(1) + '%) → ' + (q.spExc ? '다른 법령 구분·철거 후 토지만 사용 — 계약서 가액(시행령 §166⑧)' : use === 'std' ? '30% 이상 차이 또는 구분 없음 → 불분명으로 봄, 기준시가 안분(소득세법 §100②③ · 시행령 §166⑥ 부가령 §64①)' : '30% 미만 — 계약서 가액') + ' · 토지 ' + won0(land) + ' / 건물 ' + won0(bldg));
        if (q.spPart === 'land' || q.spPart === 'bldg') { var part = q.spPart === 'land' ? land : bldg; I.sale = part; CK.push('일괄 거래 중 ' + (q.spPart === 'land' ? '토지' : '건물') + '분만 계산 : 취득가액·필요경비도 같은 몫으로 넣어야 함(공통 비용 = 가액 비례 §100② 후단)'); }
      }
    }
    if (q.auto) {
      var near = function (d) { return !!d && !!I.acqDate && d >= addMonth(I.acqDate, -3) && d <= addMonth(I.acqDate, 3); }, stk2 = STKK[I.kind], std = b3M(q.acqStd), sstd = b3M(q.saleStd), a1 = b3M(q.appr1), a2 = b3M(q.appr2), pick = '', val = 0;
      if (b3M(q.tradeV) > 0 && (near(q.tradeD) || !q.tradeD) && !(I.kind === 'stock' && I.sec && I.sec.market && I.sec.market !== 'unlisted')) { pick = 'trade'; val = b3M(q.tradeV); }
      else if (!stk2 && a1 > 0 && (near(q.apprD) || !q.apprD) && (a2 > 0 || (std > 0 && std <= 1000000000))) { pick = 'appr'; val = a2 > 0 ? Math.floor((a1 + a2) / 2) : a1; }
      else if (std > 0 && sstd > 0) pick = 'conv'; else if (std > 0) pick = 'std';
      if (pick) {
        I.cost = Object.assign({}, I.cost || {}, { mode: pick, acqStd: std || (I.cost && I.cost.acqStd), saleStd: sstd || (I.cost && I.cost.saleStd) }); if (val) I.acq = val;
        F.push('취득가액 추계 순서(시행령 §176의2③ 1 매매사례 → 2 감정(둘 이상 평균 · 기준시가 10억원 이하 1곳) → 3 환산 → 4 기준시가) → ' + { trade: '1 매매사례가액 ' + won0(val), appr: '2 감정가액 ' + won0(val) + (a2 > 0 ? '(2곳 평균)' : '(기준시가 10억원 이하 1곳)'), conv: '3 환산취득가액', std: '4 기준시가' }[pick] + ' · 특수관계인 거래가액 등 부당한 사례는 뺌(③ 단서)');
        if (q.tradeD && !near(q.tradeD)) CK.push('매매사례 거래일 ' + q.tradeD + ' — 취득일 전후 3개월 밖이라 쓰지 않음');
      } else CK.push('추계 순서 자동 : 매매사례·감정·기준시가 칸이 모자라 입력 취득가액 그대로');
      if (I._deemed) CK.push('의제취득일 전 취득 자산 추계 = 시행령 §176의2④ 각 호 중 큰 금액');
    }
  };
  YS.ufTh = function (fmv, listed) { return listed ? 1 : Math.min(300000000, Math.floor(b3M(fmv) * 5 / 100)); };
  YS.ufApply = function (q, I, F, CK, DU) {
    var t = q.type; if (!t) return;
    if (t === 'lowSell' || t === 'highSellCorp') I.related = true;   
    var sl0 = b3M(I.sale), fmv = b3M(q.fmv), th = YS.ufTh(fmv, q.listed), why;
    if ((t === 'lowSell' || t === 'highBuy') && !(fmv > 0)) { CK.push('부당행위계산 : 시가 칸 필요'); return; }
    if (t === 'lowSell') {
      var d = fmv - I.sale, hit = d > 0 && d >= th && !q.corpOK;
      F.push((hit ? '✓ ' : '✗ ') + '저가양도 부당행위(소득세법 §101① · 시행령 §167③1호) : 시가 ' + won0(fmv) + ' − 대가 ' + won0(I.sale) + ' = ' + won0(Math.max(0, d)) + (q.listed ? '(상장주식 — 금액 기준 없음 §167⑦)' : ' · 기준 MIN(3억원, 시가 5%) ' + won0(th)) + (q.corpOK ? ' · 법인세법 §52 적용 안 되는 법인 거래 — 배제(§167⑥)' : '') + (hit ? ' → 양도가액 = 시가(§167④)' : ' → 부당행위 아님'));
      if (hit) { I.sale = fmv; CK.push('저가양수자 : 시가와 대가 차액(30% 또는 3억원 이상) 증여세(상증법 §35①) 별도'); }
    } else if (t === 'highBuy') {
      var d2 = I.acq - fmv, hit2 = d2 > 0 && d2 >= th && !q.corpOK;
      F.push((hit2 ? '✓ ' : '✗ ') + '고가취득 부당행위(§167③1호 · ④) : 취득가액 ' + won0(I.acq) + ' − 시가 ' + won0(fmv) + ' = ' + won0(Math.max(0, d2)) + ' · 기준 ' + won0(th) + (hit2 ? ' → 취득가액 = 시가' : ' → 그대로'));
      if (hit2) I.acq = fmv;
    } else if (t === 'highSellCorp') {
      if (!(fmv > 0)) { CK.push('§96③1호 : 법인세법 §52 시가 칸 필요'); return; }
      F.push('특수관계법인에 고가양도 + 상여·배당 처분 → 양도가액 = 법인세법 §52 시가 ' + won0(fmv) + '(소득세법 §96③1호 · 처분액은 종합소득)'); I.sale = fmv;
    } else if (t === 'highSell') {
      var g = b3M(q.giftV), ds = I.saleDate >= '2026-01-01' ? b3M(q.disp) : 0, au = false; if (!b3has(q.giftV) && fmv > 0 && I.sale > fmv) { g = BK.unfair({ price: I.sale, fmv: fmv, related: true }).gift || 0; au = true; I.related = true; } I.sale = Math.max(0, I.sale - g - ds);
      F.push('특수관계법인 외 자에게 고가양도 → 양도가액 − 증여재산가액 ' + won0(g) + (au ? '(상증법 §35① 특수관계 : (대가 − 시가) − MIN(시가 30%, 3억원) 자동)' : '') + (ds ? ' − 배당·기타소득 처분액 ' + won0(ds) + '(§96③2호나 · 시행령 §161의3)' : '') + ' = ' + won0(I.sale) + '(소득세법 §96③2호가목)');
      if (b3M(q.disp) && I.saleDate < '2026-01-01') F.push('§96③2호나(배당·기타소득 처분액 차감)는 2026.1.1. 이후 양도분부터(소득세법 부칙 제21221호 §6 · 원문 확인) → 이 양도는 처분액 안 뺌');
    } else if (t === 'corpLow') {
      var ad = b3M(q.disp) || (fmv > I.acq ? fmv - I.acq : 0); I.acq += ad;
      F.push('특수관계법인에게서 저가 취득 → 취득가액 + 상여·배당 처분액 ' + won0(ad) + (b3M(q.disp) ? '' : '(처분액 칸 없어 시가 − 대가로 봄 [확인 필요])') + ' = ' + won0(I.acq) + '(시행령 §163⑩2호)');
    }
if (I._w0 && +I.whole > 0 && sl0 > 0 && I.sale !== sl0) I.whole = t !== 'highSell' && q._full > 0 ? q._full : Math.round(I.whole * I.sale / sl0);
  };
  YS.gxApply = function (q, I, F, CK, DU) {
    var g = I.gift; if (!g || !g.on) return;
    g = I.gift = Object.assign({}, g);
    var pf = I._fr > 0 && I._fr < 1 ? I._fr : 1, pv = function (v) { return pf < 1 ? Math.floor(b3M(v) * pf + 1e-6) : b3M(v); };
    var pt = I.share && b3has(I.share.acqOwn) ? (I.bdn && +I.bdn.ratio < 1 ? +I.bdn.ratio : 1) : pf, pg = function (v) { return pt < 1 ? Math.floor(b3M(v) * pt + 1e-6) : b3M(v); };
    if (q.expr && q.exprNotice && I.acqDate <= addY(q.exprNotice, -2)) { g.on = false; F.push('이월과세 배제 : 사업인정고시일 ' + q.exprNotice + ' 소급 2년 이전(' + addY(q.exprNotice, -2) + ' 이전) 증여 + 협의매수·수용(소득세법 §97의2②1호)'); return; }
    if (b3M(q.giftTaxAll) > 0 && b3M(q.giftTotal) > 0) { var sh = BK.giftTaxShare({ tax: b3M(q.giftTaxAll), part: b3M(q.giftVal) || b3M(q.giftTotal), total: b3M(q.giftTotal) }); g.tax = pg(sh.share); F.push('증여세 상당액 = 증여세 산출세액 ' + won0(b3M(q.giftTaxAll)) + ' × 이 자산 과세가액 ÷ 증여세 과세가액 = ' + won0(sh.share) + (pt < 1 ? ' × ' + (Math.round(pt * 1e6) / 1e4) + '% = ' + won0(g.tax) : '') + '(시행령 §163의2② · 한도 = 양도가액 − 취득가액 − 자본적지출 등)'); }
    if (b3M(q.donorCapex) > 0) { if (I.saleDate >= '2024-01-01') { g.tax = b3M(g.tax) + pg(q.donorCapex); F.push('증여자가 지출한 자본적지출·양도비 ' + won0(b3M(q.donorCapex)) + ' 필요경비 포함(소득세법 §97의2①2호 · 2024.1.1. 이후 양도분 = 부칙 제19933호 §8 · 원문 확인)'); } else F.push('증여자 자본적지출 ' + won0(b3M(q.donorCapex)) + ' 미포함 — 2023.12.31. 이전 양도(§97의2①2호는 2024.1.1. 이후 양도분부터 · 부칙 제19933호 §8 · 원문 확인)'); }
        if (b3M(q.doneeTax) > 0) { g.expOut = pv(q.doneeTax); F.push('이월과세 적용 계산의 필요경비에서 수증자가 낸 취득세 등 ' + won0(g.expOut) + ' 뺌 — §97의2① 이 더하는 것은 증여세 상당액, 자본적지출, 양도비만 · 미적용 계산에는 그대로 넣음 [확인 필요]'); }
    if (b3M(q.donorDepr) > 0) { g.depr = pv(q.donorDepr); F.push('증여자가 사업소득 필요경비에 넣은 감가상각비 ' + won0(g.depr) + ' → 이월과세 취득가액에서 뺌(소득세법 §97③)'); }
    if (b3M(q.donorStdAcq) > 0 && b3M(q.donorStdSale) > 0) {
      g.acq = mulDiv(I.sale, b3M(q.donorStdAcq), b3M(q.donorStdSale)); g.deemed = pv(Math.floor(b3M(q.donorStdAcq) * (I.unreg ? 0.3 : 3) / 100)); g.conv = true;
      F.push('증여자 취득가액 모름 → 환산취득가액 = 양도가액 × 증여자 취득 당시 기준시가 ' + won0(b3M(q.donorStdAcq)) + ' ÷ 양도 당시 기준시가 ' + won0(b3M(q.donorStdSale)) + ' = ' + won0(g.acq) + '(시행령 §176의2②2호) · 개산공제 ' + won0(g.deemed) + '(시행령 §163⑥) 또는 자본적지출 + 양도비 큰 쪽(§97②2호 단서) + 증여세 상당액');
    } else if (b3M(q.donorStdAcq) > 0 || b3M(q.donorStdSale) > 0) CK.push('증여자 취득가액 환산 : 증여자 취득 당시, 양도 당시 기준시가를 둘 다 넣어야 계산');
    if (g.dead && g.rel !== 'spouse' && I.saleDate < '2026-01-01') F.push('직계존비속 사망 이월과세 배제(§97의2① 괄호) = 2026.1.1. 이후 양도분부터(소득세법 부칙 제21221호 §7 · 원문 확인) → 이 양도는 이월과세 판정 그대로');
  };
  YS.exp3Apply = function (q, I, F, CK, D, fr) {
    fr = fr > 0 && fr < 1 ? fr : 1; var fx = function (v) { return fr < 1 ? Math.floor(v * fr + 1e-6) : v; };
    var inc = [['eAcqTax', '취득 부대비용'], ['eBroker', '양도비'], ['eLegal', '소유권 확보 소송비'], ['eDev', '개발부담금'], ['eRebuild', '재건축부담금'], ['eDemolish', '철거비·철거 건물 취득가액']], add = 0, L = [];
    inc.forEach(function (x) { var v = b3M(q[x[0]]); if (v) { add += v; L.push(x[1] + ' ' + won0(v)); } });
    if (b3M(q.eCondemn)) { var c = b3has(q.eCondemnInc) ? Math.min(b3M(q.eCondemn), b3M(q.eCondemnInc)) : b3M(q.eCondemn); add += c; L.push('보상금 증액 소송비 ' + won0(c) + (b3has(q.eCondemnInc) ? '(증액 보상금 한도)' : '')); }
    if (b3M(q.eBond)) { var bd = b3has(q.eBondCap) ? Math.min(b3M(q.eBond), b3M(q.eBondCap)) : b3M(q.eBond); add += bd; L.push('국민주택채권 매각차손 ' + won0(bd) + '(같은 날 금융기관 양도 차손 한도 · 시행령 §163⑤1호다)'); }
    var no = [['eInterest', '취득 자금 이자'], ['eRepair', '수익적 지출 수선비'], ['eLateTax', '가산세'], ['eNoProof', '증빙 없는 자본적지출(2018.4.1. 이후 · 시행령 §163③ 본문)'], ['eVatDed', '공제받은 매입세액']], N = [];
    no.forEach(function (x) { var v = b3M(q[x[0]]); if (v) N.push(x[1] + ' ' + won0(v)); });
    if (b3M(q.eLtg)) {
      var ld = q.eLtgD || '', y = ld ? fullYears(ld, I.saleDate) + (addY(ld, fullYears(ld, I.saleDate)) < I.saleDate ? 0.5 : 0) : -1;
      if (ld && (I.saleDate <= addY(ld, 3))) I._ltgCredit = fx(b3M(q.eLtg)); else if (ld && I.saleDate <= addY(ld, 6)) I._ltgCredit = fx(Math.floor(b3M(q.eLtg) * 60 / 100)); else { add += b3M(q.eLtg); L.push('토지초과이득세 ' + won0(b3M(q.eLtg)) + '(결정일부터 6년 지남 → 필요경비)'); }
      if (I._ltgCredit) F.push('토지초과이득세 ' + won0(b3M(q.eLtg)) + ' : 결정일 ' + ld + ' → 양도일 ' + (I.saleDate <= addY(ld, 3) ? '3년 안 = 전액' : '3~6년 = 60%') + ' 세액공제 ' + won0(I._ltgCredit) + '(책 678~679 · 옛 소득세법 §97 · 토초세법 폐지 1998.12.28. — 옛 원문 미대조 [확인 필요])');
    }
    if (add) {
      var C = I.cost, three = C && (!C.mode || C.mode === 'real' || C.mode === 'conv') && (b3M(C.capex) || b3M(C.sellCost) || b3M(C.acqExp) || C.mode === 'conv');
      if (three) I.cost = Object.assign({}, C, { capex: b3M(C.capex) + add }); else I.exp = b3M(I.exp) + fx(add);
      F.push('필요경비 세부 더함 ' + won0(add) + (fr < 1 ? ' × ' + (Math.round(fr * 1e6) / 1e4) + '% = ' + won0(fx(add)) : '') + ' : ' + L.join(', ') + (three ? ' → 자본적지출 칸에 합산(cost)' : ' → 필요경비 칸에 합산') + '(소득세법 §97①2·3호 · 시행령 §163③⑤)');
      if (C && (C.mode === 'trade' || C.mode === 'appr' || C.mode === 'std')) CK.push('매매사례·감정·기준시가 방식 = 필요경비는 개산공제만(§97②2호) — 세부 경비는 빼야 함');
    }
    if (N.length) F.push('필요경비 아님(넣지 않음) : ' + N.join(', ') + '(소득세법 시행령 §163 · 통칙 97-0-3 등)');
  };
  YS.hhJudge = function (q, I, F, CK) {
    var sp = q.factDiv ? 'yes' : (q.spouse || 'yes'), age = +q.age || 0, ok, why;
    if (sp === 'yes') { ok = true; why = '배우자 있음(주소 따로여도 같은 1세대)'; }
    else if (age >= 30) { ok = true; why = '배우자 없음 · 30세 이상(시행령 §152의3 1호)'; }
    else if (sp === 'dead' || sp === 'divorced') { ok = true; why = '배우자 ' + (sp === 'dead' ? '사망' : '이혼') + '(§152의3 2호)'; }
    else if (q.income40 && (!q.minor || q.minorExc)) { ok = true; why = '소득 기준 중위소득 40% 이상 + 독립생계(§152의3 3호)'; }
    else { ok = false; why = '배우자 없음 · 30세 미만 · 소득 요건 없음' + (q.minor && !q.minorExc ? ' · 미성년자' : ''); }
    F.push((ok ? '✓ ' : '✗ ') + '1세대 판정(소득세법 §88 6호 · 시행령 §152의3) : ' + why + (ok ? '' : ' → 1세대 아님 — 1세대1주택 비과세·장기보유특별공제 표2 안 됨(부모 세대원으로 봄)'));
    if (!ok) I._noNT = true;
    if (q.factDiv) CK.push('법률상 이혼 뒤 생계 같이 = 배우자로 봄(§88 6호 괄호 · 2019.2.12. 이후)');
    if (q.dgUnits) F.push('다가구주택 : ' + (q.dgSplit ? '구획별로 나눠 양도 — 구획마다 1주택(시행령 §155⑮ 본문) → 주택 수 칸에 구획 수' : '하나의 매매단위로 양도 — 전체 1주택(§155⑮ 단서)') + ' · 3개 층 이하·660㎡ 이하·19세대 이하(건축법 시행령 별표1) 넘으면 공동주택 [확인 필요]');
    CK.push('1세대 : 같은 주소·생계 직계존비속(배우자 포함)·형제자매 · 취학·질병·근무·사업 일시 퇴거 포함 — 세대 분리는 주민등록이 아니라 실질(생계)로 판정');
  };
  YS.ssJudge = function (q, I, F, CK, DU) {
    var mo = function (a, b) { if (!a || !b || b < a) return 0; var n = 0; while (addMonth(a, n + 1) <= addD(b, 1)) n++; return addMonth(a, n) < addD(b, 1) ? n + 1 : n; };
    var L = [], ok = true, st = function (t, k, w) { L.push(t + (k ? ' ○' : ' ×') + (w ? '(' + w + ')' : '')); ok = ok && !!k; };
    var pm = mo(q.pStart, q.pEnd), nm = mo(q.nStart, q.nEnd), cr = +q.conv || 0;
    var cv = function (dep, rent) { return b3M(dep) + (b3M(rent) && cr > 0 ? Math.floor(b3M(rent) * 12 * 100 / cr) : 0); };
    var mixed = (b3M(q.pRent) || b3M(q.nRent)), base = mixed ? cv(q.pDep, q.pRent) : b3M(q.pDep), nw = mixed ? cv(q.nDep, q.nRent) : b3M(q.nDep), inc = base > 0 ? (nw - base) / base * 100 : 0;
    st('직전 임대차 = 취득 뒤 본인이 맺은 계약(승계 계약 아님)', !q.succ, '§155의3①1호 괄호');
    st('상생 임대차 2021.12.20.~2026.12.31. 계약(계약금 증빙)', !!q.nContract && q.nContract >= '2021-12-20' && q.nContract <= '2026-12-31', '계약일 ' + (q.nContract || '?'));
    st('임대료 증가율 5% 이하', base > 0 && inc <= 5 + 1e-9, (mixed ? '전환율 ' + cr + '% 환산 ' : '보증금 ') + won0(base) + ' → ' + won0(nw) + ' · ' + inc.toFixed(2) + '%' + (mixed && !cr ? ' · 전환율 없음 → 월세 빼고 계산 [확인 필요]' : ''));
    st('직전 임대 1년 6개월 이상', pm >= 18, pm + '개월(월력 · 1개월 미만 = 1개월 §155의3③)');
    st('상생 임대 2년 이상', nm >= 24, nm + '개월');
    var endD = q.nEnd || (q.nStart ? addD(addY(q.nStart, 2), -1) : ''), lim = endD ? (endD <= '2026-12-31' ? '2027-12-31' : b3min(addY(endD, 1), '2029-12-31')) : '';
    st('양도 기한 안 양도', !!lim && I.saleDate <= lim, '기한 ' + (lim || '?') + '(임대기간 끝 + 1년과 2029.12.31. 중 빠른 날 · 2026.12.31. 이전 끝나면 2027.12.31.)');
    F.push((ok ? '✓ ' : '✗ ') + '상생임대주택(시행령 §155의3①) : ' + L.join(', ') + (ok ? ' → 비과세·표2·거주주택 거주요건 면제' : ''));
    if (ok) I.sangsaeng = true; else I.sangsaeng = false;
    CK.push('상생임대 : 특례적용신고서 + 직전·상생 임대차계약서(§155의3⑤) · 임차인 사정 재계약 합산(④)');
  };
  YS.sp3Judge = function (q, I, F, CK, DU, X) {
    var T = q.type, L = [], ok = true, sd = I.saleDate, law = '';
    var st = function (t, k, w) { L.push({ t: t, ok: !!k, why: w || '' }); ok = ok && !!k; return !!k; };
    var cnt = Math.max(1, Math.round(+I.count || 1));
    if (T === 'mort') { law = '시행령 §155의2①'; st('가입자 계약일 현재 60세 이상', q.age60); st('계약기간 10년 이상 · 매월·분기 수령', q.y10); st('만기 처분 일시상환 조건', q.lump); st('계약기간 만료 전 양도 아님', !q.early, '③'); if (ok) I._resWaive = true; }
    else if (T === 'mortCare') { law = '시행령 §155의2②'; st('직계존속 장기저당담보주택 + 본인 1주택 합가', !!q.mergeD, '합가일 ' + (q.mergeD || '?')); st('먼저 양도하는 주택', q.firstSale); st('계약기간 만료 전 양도 아님', !q.early); if (ok) { I.temp2 = true; CK.push('장기저당담보주택은 거주기간 제한 없음(§155의2② 후단) · 특례적용신고서 + 대출계약서(④)'); } }
    else if (T === 'daycare') { law = '시행령 §155⑳3호'; st('거주주택 보유 중 거주 2년 이상', q.res2 || !!I.sangsaeng); st('양도일 현재 고유번호 + 장기어린이집 운영', q.dcOpen); if (ok) { I.temp2 = true; if (cnt > 2) I._as1h = true; } CK.push('운영기간요건 채우기 전 양도도 특례(㉑) · 뒤에 못 채우면 2개월 안 차액 신고(㉒)'); }
    else if (T === 'dereg') {
      law = '시행령 §155㉓'; var lim = q.deregD ? addY(q.deregD, 5) : '';
      st('2020.7.10. 이전 임대사업자등록 신청 장기임대주택', q.reg0710, '§155⑳ 괄호');
      st('말소 유형 = 의무기간 내 자진말소(1/2 이상 임대) 또는 의무기간 종료 자동말소', q.deregType === 'self' || q.deregType === 'auto' || !q.deregType, '㉓1·2호');
      st('최초 말소일부터 5년 이내 거주주택 양도', !!lim && sd <= lim, lim ? '기한 ' + lim : '말소일 필요');
      st('거주주택 거주 2년 이상', q.res2 || !!I.sangsaeng, !q.res2 && I.sangsaeng ? '상생임대주택 — 거주기간 제한 없음(§155의3①)' : '');
      st('거주주택 = 등록 말소 전에 가진 주택', !q.deregD || !I.acqDate || I.acqDate < q.deregD, '말소 뒤 취득한 주택 = ㉓ 안 됨(기획재정부 재산세제과-1308 2022.10.08.) · 거주주택 취득일 ' + (I.acqDate || '?'));   
      if (ok) { I.temp2 = true; if (cnt > 2) I._as1h = true; }
      CK.push('§155㉓ : 말소 임대주택을 이미 팔아 지금 갖고 있지 않고 남은 임대주택이 폐지 안 된 유형이면 ㉓ 아님 → ⑳ 본래 요건(기간 제한 없음 · 재산세제과-1420 2024.12.11.) · 자동말소 뒤 재등록해 요건 갖추면 5년 지나도 ⑳(서면-2022-법규재산-2334) · 말소 뒤엔 임대요건 지킬 의무 없음(재산세제과-151 2022.01.24.)');
    }
    else if (T === 'rsv') { law = '시행령 §155⑳ 후단 · §161'; st('거주주택 거주 2년 이상(등록일 뒤 거주)', q.res2); st('직전거주주택 양도일 · 기준시가 3칸', !!q.priorSaleD && b3M(q.stdSale) > b3M(q.stdAcq), ''); if (ok) { I.temp2 = true; X.rsv = q; if (cnt > 2) I._as1h = true; } }
    else if (T === 'guinong') {
      law = '시행령 §155⑦3호 · ⑩⑪⑫'; var g5 = q.giAcq ? addY(q.giAcq, 5) : '';
      st('귀농주택 취득일부터 5년 이내 일반주택 양도', !!g5 && sd <= g5, g5 ? '기한 ' + g5 : '취득일 필요');
      st('취득 당시 고가주택 아님', q.giHi, '⑩2호'); st('대지 660㎡ 이내', q.gi660, '⑩3호'); st('1,000㎡ 이상 농지 소유자·배우자 농지소재지 취득 · 어업인', q.gi1000, '⑩4호'); st('세대전원 이사·거주', q.giMove, '⑩5호'); st('귀농 뒤 처음 양도하는 일반주택', q.giFirst, '⑪');
      if (ok) I.temp2 = true; if (!q.gi3y) DU.push('⚠ 귀농 사후관리(§155⑫) : 귀농일부터 3년 영농·거주 요건 미충족 시 사유 발생일이 속하는 달의 말일부터 2개월 이내 「특례 미적용 시 납부할 세액 − 기납부세액」 신고·납부 (3년 영농·거주 준수 미입력 → 확인 필요)');
    }
    else if (T === 'undiv') {
      law = '시행령 §155⑲ · ③'; var my = +q.undivPct || 0, mx = +q.maxPct || 0;
      st('협의분할 미등기 → 법정상속분 ' + my + '%로 소유 판정 — 최대 지분자 아님', my > 0 && my < mx, '최대 지분 ' + mx + '%');
      if (ok) { I.temp2 = true; if (cnt > 2) I.count = cnt - 1; }
      CK.push('양도 뒤 제척기간 안 협의분할 등기로 특례 깨지면 등기일 달 말일부터 2개월 안 추가 납부(§155⑲ 단서)');
    }
    else if (/^ri/.test(T)) {
      var nn = T.slice(2), base = q.base || 'r3', RS = null;
      law = '시행령 §156의2' + ({ 6: '⑥', 7: '⑦', 8: '⑧', 9: '⑨', 10: '⑩', 11: '⑪' }[nn] || '');
      if (nn === '6') { st('피상속인 상속개시 당시 주택·분양권 없음(입주권만)', q.decNo); st('일반주택 = 상속개시 당시 보유(2년 안 피상속인 증여 아님)', q.genOld); if (ok) { I.temp2 = true; if (cnt > 2) I.count = 2; } }
      else if (nn === '8' || nn === '9') {
        var dd = nn === '8' ? q.mergeD : q.marryD, lim10 = dd ? addY(dd, 10) : '';
        if (nn === '8') st('60세 이상 직계존속(한 사람 60세 미만 포함) 동거봉양 합가', q.parent60);
        st((nn === '8' ? '합가일' : '혼인일') + '부터 10년 이내 먼저 양도하는 주택', !!lim10 && sd <= lim10 && q.firstSale !== false, lim10 ? '기한 ' + lim10 : '날짜 필요');
        if (q.mix4) st('1주택 + 입주권 세대 주택 요건(' + (nn === '8' ? '⑧4호' : '⑨3호') + ')', q.cond4, '최초 입주권 = 사업시행인가 뒤 취득 1년 거주 · 승계 입주권·분양권 = 그 취득 전부터 소유');
        if (ok) { I.temp2 = true; I.count = 2; }
      } else {
        if (nn === '7' || nn === '10' || nn === '11') { if (nn === '7' && base !== 'r5') st('일반주택 = 상속개시 당시 보유(⑦ 후단)', q.genOld); RS = RD.special({ type: base, oldAcq: q.oldAcq || I.acqDate, rAcq: q.rAcq, doneDate: q.doneDate, moveDate: q.moveDate, stay1y: q.stay1y, implDate: q.implDate, altAcq: q.altAcq, altRes: q.altRes, origOne: q.origOne }, sd);
          RS.steps.forEach(function (s) { L.push(s); if (s.ok === false) ok = false; }); ok = ok && RS.ok; }
        if (ok) { I.temp2 = true; I.count = 2; if (RS && RS.free) I._ntFree = true; }
      }
      if (ok) CK.push('조합원입주권 소유자 1세대1주택 특례적용신고서(§156의2⑫) · ④⑤ 사후 요건 못 지키면 2개월 안 신고(⑬)');
    } else return null;
    var S = { type: T, law: law, ok: ok, steps: L };
    F.push((ok ? '✓ ' : '✗ ') + law + ' 특례 ' + (ok ? '충족' : '미충족') + ' — ' + L.map(function (s) { return s.t + (s.why ? '(' + s.why + ')' : '') + (s.ok ? ' ○' : s.ok === false ? ' ×' : ''); }).join(', '));
    return S;
  };
  YS.rsvPost = function (o, I, q, F) {
    var r = o.res; if (!r || r.loss) return;
    var oa = calc0(Object.assign({}, I, { temp2: false, _noNT: true, count: Math.max(2, +I.count || 2) })); if (oa.err) return;
    var ra = oa.res, sa = b3M(q.stdAcq), sp = b3M(q.stdPrior), ss = b3M(q.stdSale), rt = Math.max(0, Math.min(1, (sp - sa) / (ss - sa)));
    var full1 = ra.income || 0, inc1 = Math.min(full1, Math.floor(full1 * rt + 1e-7)), inc2 = 0, W = r.whole || I.sale, HP = hiAt(I.saleDate);
    if (W > HP && r.gain > 0) { var full2 = r.gain - Math.floor(r.gain * ((r.lt && r.lt.pct) || 0) / 100); inc2 = Math.min(full2, mulDiv(mulDiv(full2, ss - sp, ss - sa), W - HP, W)); }
    var TB = tableFor(I.saleDate), inc = inc1 + inc2, ded = Math.min(R.basicDed, inc), base = inc - ded, c = { add: 0 }, t = taxOf(base, c, TB.t);
    Object.assign(r, { exempt: inc <= 0, rsv: { ratio: rt, inc1: inc1, inc2: inc2 }, income: inc, ded: ded, base: base, nat: t.nat, loc: t.loc, rate: { n: '기본세율(직전거주주택보유주택 과세분)', k: 'b', pct: t.pct, dedAmt: t.ded, pick: true }, cands: [{ n: '기본세율', k: 'b', nat: t.nat, pick: true }] });
    r.efile = I.efile ? Math.min(R.efile, r.nat) : 0; r.natPay = r.nat - r.efile; r.total = r.natPay + r.loc; r.total10 = null;
    F.push('직전거주주택보유주택(시행령 §161①) : 양도소득금액(표1) ' + won0(full1) + ' × (직전거주주택 양도 당시 기준시가 ' + won0(sp) + ' − 취득 당시 ' + won0(sa) + ') ÷ (양도 당시 ' + won0(ss) + ' − 취득 당시) = ' + won0(inc1) + (inc2 ? ' + 고가주택 직전 양도 뒤 분(표2 · §161②2호) ' + won0(inc2) : '') + ' → 과세표준 ' + won0(base) + ' · 직전 양도일 뒤 분 = 1세대1주택 비과세');
  };
  YS.lossCut = function (q, income) {
    var L = b3M(q.loss), so = b3M(q.sameOthers), dfo = b3M(q.diffOthers); if (!(L > 0) || !(income > 0) || q.fromExempt) return 0;
    if (q.thisSame) { var tot = income + so, c1 = Math.min(L, tot); return mulDiv(c1, income, tot); }
    var rem = Math.max(0, L - so), tot2 = income + dfo; return mulDiv(Math.min(rem, tot2), income, tot2);
  };
  var HOL_TBL = ',' + '2024-01-01,2024-02-09,2024-02-12,2024-03-01,2024-04-10,2024-05-06,2024-05-15,2024-06-06,2024-08-15,2024-09-16,2024-09-17,2024-09-18,2024-10-01,2024-10-03,2024-10-09,2024-12-25,2025-01-01,2025-01-27,2025-01-28,2025-01-29,2025-01-30,2025-03-03,2025-05-05,2025-05-06,2025-06-03,2025-06-06,2025-08-15,2025-10-03,2025-10-06,2025-10-07,2025-10-08,2025-10-09,2025-12-25,2026-01-01,2026-02-16,2026-02-17,2026-02-18,2026-03-02,2026-05-05,2026-05-25,2026-06-03,2026-07-17,2026-08-17,2026-09-24,2026-09-25,2026-10-05,2026-10-09,2026-12-25,2027-01-01,2027-02-08,2027-02-09,2027-03-01,2027-05-03,2027-05-05,2027-05-13,2027-07-19,2027-08-16,2027-09-14,2027-09-15,2027-09-16,2027-10-04,2027-10-11,2027-12-27,2028-01-26,2028-01-27,2028-01-28,2028-04-12,2028-05-02,2028-10-02,2028-10-03,2028-10-04,2028-10-05' + ',';
  YS.HOL_TBL_TO = '2027-12-31';
  YS.isOff = function (d, hol) {
    var w = new Date(d + 'T00:00:00Z').getUTCDay(), md = d.slice(5);
    if (w === 0 || w === 6 || md === '05-01') return true;
    if ((',' + (hol || '').replace(/\s/g, '') + ',').indexOf(',' + d + ',') >= 0) return true;
    if (HOL_TBL.indexOf(',' + d + ',') >= 0) return true;
    if (d > YS.HOL_TBL_TO && (['01-01', '03-01', '05-05', '06-06', '08-15', '10-03', '10-09', '12-25', '07-17'].indexOf(md) >= 0)) return true;
    return false;
  };
  YS.dueShift = function (d, hol) { for (var i = 0; i < 15; i++) { if (YS.isOff(d, hol)) d = addD(d, 1); else break; } return d; };
  YS.plus2M = function (d) { var y = +d.slice(0, 4), m = +d.slice(5, 7), dd = +d.slice(8, 10), last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    if (dd === last) { var y2 = y + Math.floor((m + 1) / 12), m2 = ((m + 1) % 12) + 1; return y2 + '-' + pad(m2) + '-' + pad(new Date(Date.UTC(y2, m2, 0)).getUTCDate()); }
    return addMonth(d, 2); };
  YS.fdCalc = function (q, I, r, F, CK, DU) {
    var sd = I.saleDate, y = +sd.slice(0, 4), m = +sd.slice(5, 7), stk = I.kind === 'stock', hol = q.holidays || '', o = {}, bd;
    if (q.type === 'burden') { bd = monthEndPlus(y, m, 3); o.why = '부담부증여 채무분 — 양도일 달 말일부터 3개월(§105①3호)'; }
    else if (q.type === 'permit' && q.permitD) { bd = monthEndPlus(+q.permitD.slice(0, 4), +q.permitD.slice(5, 7), 2); o.why = '토지거래허가 전 대금청산 — 허가일(해제일) 달 말일부터 2개월(§105①1호 단서)'; }
    else if (stk) { var em = sd >= '2018-01-01' ? (m <= 6 ? 6 : 12) : Math.ceil(m / 3) * 3; bd = monthEndPlus(y, em, 2); o.why = '주식 — 양도일 반기 말일부터 2개월(§105①2호)'; }
    else if (I.kind === 'deriv') { bd = ''; o.why = '파생상품 — 예정신고 없음, 확정신고만(§105① 괄호)'; }
    else { bd = monthEndPlus(y, m, 2); o.why = '양도일 달 말일부터 2개월(§105①1호)'; }
    if (q.type === 'death' && q.deathD) { bd = monthEndPlus(+q.deathD.slice(0, 4), +q.deathD.slice(5, 7), 6); o.why = '예정신고 전 사망 — 상속인 상속개시일 달 말일부터 6개월(§105 · §74 준용 · 책 848 [확인 필요])'; }
    o.pre = bd ? YS.dueShift(bd, hol) : '';
    var fy = q.type === 'permit' && q.permitD ? +q.permitD.slice(0, 4) : y;
    o.fin = YS.dueShift((fy + 1) + '-05-31', hol);
    o.locPre = bd ? YS.dueShift(YS.plus2M(bd), hol) : '';
    o.locFin = YS.dueShift(YS.plus2M((fy + 1) + '-05-31'), hol);
    if (bd && YS.plus2M(bd) !== addMonth(bd, 2)) CK.push('⚠ 두 값 — 지방소득세 예정신고기한 : 민법 기간 계산(지방세기본법 §23 → 민법 §157·§160) ' + YS.plus2M(bd) + '(채택) / 날짜에 2개월 더하기 ' + addMonth(bd, 2) + ' — 지방세법 §103의5① 「해당 신고기한에 2개월을 더한 날」');
    o.finNeed = (+q.preCount || 0) >= 2;
    var pb = bd || (fy + 1) + '-05-31'; o.split = r && r.natPay > 10000000 ? { amt: splitPay(r.natPay).later, until: YS.dueShift(monthEndPlus(+pb.slice(0, 4), +pb.slice(5, 7), 2), hol) } : null;
    var bar = q.offshore ? (q.fraud ? 15 : q.noFile ? 10 : 7) : (q.fraud ? 10 : q.noFile ? 7 : 5);
    o.barYears = bar; o.barEnd = addD(addY(addD(o.fin, 1), bar), -1); o.claimEnd = addY(o.fin, 5);
    F.push('신고·납부 기한 : 예정 ' + (o.pre || '없음') + '(' + o.why + ') · 확정 ' + o.fin + '(다음 해 5.1.~5.31. §110①)' + (o.finNeed ? ' — 누진세율 자산 예정신고 2회 이상 → 확정신고 해야 함(§110④ 단서)' : ' — 예정신고 했으면 확정신고 안 해도 됨(§110④)') + ' · 토·일·공휴일·노동절이면 다음 날(국기법 §5①)');
    F.push('지방소득세(양도소득분) 신고 : 예정 ' + (o.locPre || '없음') + ' · 확정 ' + o.locFin + '(국세 신고기한 + 2개월 · 지방세법 §103의5① · §103의7①)');
    if (o.split) F.push('분할납부 : 납부할 세액 1천만원 초과 → ' + won0(o.split.amt) + '까지 납부기한 지난 뒤 2개월 안(' + o.split.until + ' · 소득세법 §112 · 시행령 §175) · 물납 없음(옛 §113 삭제)');
    F.push('부과제척기간 ' + bar + '년(국기법 §26의2 ' + (q.fraud ? '②2호 부정' : q.noFile ? '②1호 무신고' : '①') + (q.offshore ? ' · 역외' : '') + ') → ' + o.barEnd + '까지(확정신고기한 다음 날부터 · 국기령 §12의3①1호 · 예정신고기한은 기산 안 함) · 경정청구 = 법정신고기한 지난 뒤 5년(' + o.claimEnd + ' · §45의2①) · 후발사유 = 안 날부터 3개월(②)');
    CK.push('기한 이월 = 토·일·5.1. 노동절·2024~2028 공휴일(설·추석·부처님 오신 날·선거일·대체공휴일 포함) 자동 · 2028년 설·추석·부처님 오신 날은 음력 환산값, 2029년 이후 음력 공휴일·선거일·임시공휴일은 입력한 날만 반영 [확인 필요]');
    return o;
  };
  YS.foreignCalc = function (I0) {
    var I = Object.assign({}, I0), q = Object.assign({ res5: true, ftcMode: 'credit', type: 're' }, I.fx || {}), F = [], CK = [], DU = [], D = [], X = {};
    var done = function (o) { YS.b3Post(o, I, F, CK, DU, D, X); Object.keys(X).forEach(function (k) { if (o[k] === undefined) o[k] = X[k]; }); return finish(o, I0, I, CK, DU, D, X); };
    YS.b3Pre(I, F, CK, DU, D, X);
    if (!I.acqDate || !I.saleDate) return { err: ['취득일, 양도일 입력 필요'] };
    if (I.fx && I.fx.res5 == null) D.push('양도일까지 계속 5년 이상 국내 거주 전제');
    var fxm = function (a, r) { return Math.floor((+a || 0) * (+r || 0) + 1e-7); };
    var sale = +q.fSale > 0 ? fxm(q.fSale, q.rSale) : b3M(I.sale), acq = +q.fAcq > 0 ? fxm(q.fAcq, q.rAcq) : b3M(I.acq), exp = +q.fExp > 0 ? fxm(q.fExp, q.rExp || q.rSale) : b3M(I.exp);
    if (+q.fSale > 0) F.push('외화 환산(시행령 §178의5①) : 양도가액 ' + q.fSale + ' ' + (q.cur || '') + ' × ' + q.rSale + ' = ' + won0(sale) + ' · 취득가액 ' + (q.fAcq || 0) + ' × ' + (q.rAcq || 0) + ' = ' + won0(acq) + (+q.fExp > 0 ? ' · 경비 ' + q.fExp + ' × ' + (q.rExp || q.rSale) + ' = ' + won0(exp) : '') + ' — 받은 날·지출한 날 기준환율·재정환율(장기할부 = §162①3호 날)');
    var ftc = b3M(q.ftc), expA = q.ftcMode === 'expense' ? ftc : 0, loan = b3M(q.loanFx);
    if (sale <= 0) return { err: ['양도가액(외화·환율 또는 원) 입력 필요'] };
    I.sale = sale; I.acq = acq; I.exp = exp + expA;
    var r = { label: '국외자산', acq: acq, acqDate: I.acqDate, exp: exp + expA, sale: sale, holdY: fullYears(I.acqDate, I.saleDate), hold: span(I.acqDate, I.saleDate), table: tableFor(I.saleDate).y };
    r.gain = sale - acq - exp - expA - loan; r.taxGain = r.gain; r.lt = { t: 0, pct: 0, amt: 0, why: '국외자산 — 장기보유특별공제 없음(소득세법 §118의8 단서)' };
    if (loan) F.push('외화차입금 환차익 ' + won0(loan) + ' 양도소득에서 뺌(§118의2 단서)');
    if (expA) F.push('외국납부세액 필요경비 산입 ' + won0(ftc) + '(§118의6①2호)');
    if (!q.res5) { Object.assign(r, { notTax: true, income: 0, ded: 0, base: 0, cands: [], nat: 0, efile: 0, natPay: 0, loc: 0, total: 0, total10: 0, exempt: true }); F.push('국외자산 과세 대상 아님 — 양도일까지 계속 5년 이상 국내 주소·거소 아님(§118의2 괄호)'); return done({ I: I, res: r, flags: F, foreign: { taxable: false } }); }
    if (r.gain <= 0) { Object.assign(r, { loss: true, income: 0, ded: 0, base: 0, cands: [], nat: 0, efile: 0, natPay: 0, loc: 0, total: 0 }); F.push('국외자산 양도차손 — 국내자산 소득과 통산 안 함(국외자산끼리만 · §118의8 → §102 준용)'); return done({ I: I, res: r, flags: F, foreign: {} }); }
    r.income = r.gain; r.ded = Math.min(Math.max(0, R.basicDed - b3M(q.dedUsed)), r.income); r.base = r.income - r.ded;
    var TB = tableFor(I.saleDate), c = [{ n: '국외자산 기본세율(§118의5① · §55①)', add: 0, k: 'b' }];
    if (q.desig) c.push({ n: '지정지역 비사업용 토지(§118의5② → §104④ +10%p)', add: 10, k: 'nb' });
    var best = null; c.forEach(function (x) { var t = taxOf(r.base, x, TB.t); x.nat = t.nat; x.loc = t.loc; x.pct = t.pct; x.dedAmt = t.ded; if (!best || x.nat > best.nat) best = x; }); best.pick = true; r.cands = c; r.rate = best; r.nat = best.nat; r.loc = best.loc;
    var cred = 0;
    if (ftc && q.ftcMode !== 'expense') { var C = b3M(q.allFor) || r.income, lim = mulDiv(r.nat, r.income, C); cred = Math.min(ftc, lim); F.push('외국납부세액공제(§118의6①1호) = MIN(외국 납부세액 ' + won0(ftc) + ', 한도 산출세액 ' + won0(r.nat) + ' × 이 자산 소득금액 ÷ 국외자산 소득금액 합계 ' + won0(C) + ' = ' + won0(lim) + ') = ' + won0(cred) + ' · 신청서 = 신고기한 안(시행령 §178의7②)'); if (b3M(q.allFor) > r.income) CK.push('국외자산 여러 건 : 한도 A = 국외자산 전체 산출세액 — 이 계산은 이 자산 산출세액으로 봄 [확인 필요]'); }
    r.ftc = cred; r.efile = I.efile ? Math.min(R.efile, Math.max(0, r.nat - cred)) : 0; r.natPay = r.nat - cred - r.efile; r.total = r.natPay + r.loc;
    F.push('기본공제 250만원 = 국외자산 따로(§118의7①) · 감면소득 외 먼저(②) · 세율 = 기본세율만(보유기간 단기세율·미등기 70% 없음)');
    F.push('예정·확정 신고, 분할납부, 부당행위계산, 환산가액 가산세 = 국내 규정 준용(§118의8) · 지방소득세 = 산출세액의 10%(외국납부세액공제 지방세 반영 미대조 [확인 필요])');
    CK.push('국외 시가 : 실지거래가액 확인 안 되면 외국정부 평가가액 → 전후 6개월 실거래 → 감정 → 보상가액 → 상증법 준용(시행령 §178의3) · 국외주식은 §94①3호다(주식 탭 · 국외주식)');
    return done({ I: I, res: r, flags: F, foreign: { sale: sale, acq: acq, exp: exp, ftc: cred } });
  };
  var EXR = { T: [[300000000, 20, 0], [Infinity, 25, 15000000]], fSme: 10, fOther: 20, foreignFrom: '2027-01-01', pen: 2, rate: 31, years: 5, study: 10, resid: 5 };
  YS.exitCalc = function (I0) {
    var I = Object.assign({}, I0), q = Object.assign({}, I.ex || {}), F = [], CK = [], DU = [], D = [], X = {}, date = I.saleDate || '';
    var done = function (o) { YS.b3Post(o, I, F, CK, DU, D, X); Object.keys(X).forEach(function (k) { if (o[k] === undefined) o[k] = X[k]; }); return finish(o, I0, I, CK, DU, D, X); };
    if (!date) return { err: ['출국일(양도일 칸) 입력 필요'] };
    var withF = date >= EXR.foreignFrom, items = q.items || [1, 2, 3].map(function (i) { return b3M(q['v' + i]) > 0 ? { name: q['n' + i] || ('주식 ' + i), value: b3M(q['v' + i]), acq: b3M(q['a' + i]), exp: b3M(q['e' + i]), actual: b3has(q['act' + i]) && b3M(q['act' + i]) > 0 ? b3M(q['act' + i]) : null, foreign: !!q['f' + i], sme: !!q['s' + i] } : null; }).filter(Boolean);
    if (!items.length) return { err: ['국외전출 주식 출국일 시가 입력 필요(ex.v1)'] };
    var L = items.map(function (x) { var g = b3M(x.value) - b3M(x.acq) - b3M(x.exp); return { name: x.name, value: b3M(x.value), acq: b3M(x.acq), exp: b3M(x.exp), gain: g, foreign: !!x.foreign, sme: !!x.sme, actual: x.actual == null || x.actual === '' ? null : b3M(x.actual), out: !!x.foreign && !withF }; });
    var inc = L.filter(function (x) { return !x.out; }), Dm = inc.filter(function (x) { return !x.foreign; }), Fm = inc.filter(function (x) { return x.foreign; }), sum = function (A, k) { return A.reduce(function (s, x) { return s + x[k]; }, 0); };
    var req = (+q.res10 || 0) >= EXR.resid && !!q.major, r = { label: '국외전출 주식등', sale: sum(inc, 'value'), acq: sum(inc, 'acq'), exp: sum(inc, 'exp'), acqDate: '', table: '' };
    r.gain = sum(inc, 'gain'); r.taxGain = r.gain; r.lt = { t: 0, pct: 0, amt: 0, why: '국외전출세 — 장기보유특별공제 없음' }; r.hold = { y: 0, m: 0 }; r.holdY = 0; I.sale = r.sale; I.acq = r.acq; I.exp = r.exp;
    if (!req) r.notTax = '국외전출자 요건 미충족(§118의9①) — 낼 세액 없음';
    F.push((req ? '✓ ' : '✗ ') + '국외전출자 요건(§118의9①) : 출국일 10년 전부터 국내 주소·거소 ' + (+q.res10 || 0) + '년(5년 이상) · 직전 연도 말 대주주 ' + (q.major ? '○' : '×'));
    if (L.some(function (x) { return x.out; })) F.push('국외주식 : 2027.1.1. 이후 출국분부터 포함(법률 제21221호 부칙) — 이번 계산에서 뺌');
    if (!req || r.gain <= 0) { Object.assign(r, { exempt: !req, loss: req && r.gain <= 0, income: 0, ded: 0, base: 0, cands: [], nat: 0, efile: 0, natPay: 0, loc: 0, total: 0, total10: 0 }); return done({ I: I, res: r, flags: F, exit: { applies: req, items: L } }); }
    var income = Math.max(0, r.gain), incD = Math.max(0, sum(Dm, 'gain')), incF = Math.max(0, sum(Fm, 'gain')), tot = incD + incF, shD = tot > 0 ? income * incD / tot : 0, shF = income - shD;
    var ded = Math.min(R.basicDed, income), dD = Math.min(ded, shD), bD = Math.floor(shD - dD + 1e-7), bF = Math.floor(shF - (ded - dD) + 1e-7);
    var tD = taxOf(bD, { add: 0 }, EXR.T), tF = 0;
    if (bF > 0) { var sF = sum(Fm.filter(function (x) { return x.gain > 0; }), 'gain'); Fm.forEach(function (x) { if (x.gain > 0) tF += bF * x.gain / sF * (x.sme ? EXR.fSme : EXR.fOther) / 100; }); }
    var nat = tD.nat + Math.floor(tF + 1e-7), rateD = tD.pct;
    var adj = 0; inc.forEach(function (x) { if (x.actual != null && x.actual < x.value) adj += (x.value - x.actual) * (x.foreign ? (x.sme ? EXR.fSme : EXR.fOther) : rateD) / 100; }); adj = Math.min(Math.floor(adj + 1e-7), nat);
    var cap = nat - adj, fx = 0;
    if (b3M(q.ftc) > 0 && !b3M(q.nrWh) && !q.ftcBlock) { var num = 0, den = 0; inc.forEach(function (x) { var act = x.actual != null ? x.actual : x.value; num += Math.min(x.value, act) - x.acq - x.exp; den += act - x.acq - x.exp; }); fx = den > 0 ? Math.floor(b3M(q.ftc) * Math.max(0, num) / den + 1e-7) : 0; }
    var fc = Math.min(fx, cap), nc = Math.min(b3M(q.nrWh), cap), pen = Math.floor(b3M(q.face) * EXR.pen / 100 + 1e-7);
    Object.assign(r, { income: income, ded: ded, base: income - ded, baseD: bD, baseF: bF, nat: nat, adjust: adj, ftc: fc, nrCredit: nc, penExit: pen, cands: [{ n: '국외전출세(§118의11) — 3억원 이하 20%, 초과 6천만원 + 25%', k: 'x', nat: nat, pick: true }] });
    r.rate = r.cands[0]; r.rate.pct = rateD; r.efile = 0;
    r.natPay = Math.max(0, nat - adj - fc - nc) + pen; r.loc = Math.floor((r.natPay - pen) / 10); r.total = r.natPay + r.loc;
    F.push('과세표준 = 출국일 시가 합계 ' + won0(r.sale) + ' − 필요경비 ' + won0(r.acq + r.exp) + ' − 기본공제 ' + won0(ded) + ' = ' + won0(r.base) + '(§118의10 · 종합·퇴직·다른 양도소득과 따로 ⑤)');
    if (adj) F.push('조정공제(§118의12) = (출국일 시가 − 실제 양도가액) × 세율 = ' + won0(adj) + ' · 실제 양도일부터 2년 안 경정청구(§118의15⑤)');
    if (fc) F.push('외국납부세액공제(§118의13①) = ' + won0(fc) + '(낸 세액 × [MIN(시가, 실제) − 경비] ÷ (실제 − 경비) · 한도 산출 − 조정공제)');
    if (nc) F.push('비거주자 국내원천소득 세액공제(§118의14) ' + won0(nc) + ' — 외납공제와 택일');
    if (pen) F.push('보유현황 미신고·누락 가산세 = 액면가 ' + won0(b3M(q.face)) + ' × 2% = ' + won0(pen) + '(§118의15④ · 산출세액에 더함 · 재전입 환급 때도 환급 안 함 §118의17③)');
    var y = +date.slice(0, 4), m = +date.slice(5, 7), due = YS.dueShift(q.agent ? (y + 1) + '-05-31' : monthEndPlus(y, m, 3), '');
    X.exitDue = due; F.push('신고·납부기한 ' + due + '(' + (q.agent ? '납세관리인 신고 — 다음 해 5월 확정신고 기간' : '출국일 달 말일부터 3개월') + ' · §118의15② · 보유현황·납세관리인 = 출국일 전날까지 ①) · 지방소득세 같은 기한(지방세법 §103의7⑥)');
    if (q.defer) {
      var dueN = monthEndPlus(y, m, 3), yrs = q.study ? EXR.study : EXR.years, endY = addY(date, yrs), lastPay = monthEndPlus(+endY.slice(0, 4), +endY.slice(5, 7), 3);
      var days = q.payD ? Math.max(0, dDiff(dueN, q.payD)) : 0, intr = Math.floor(r.natPay * days * EXR.rate / 1000 / 365 + 1e-7);
      r.deferInt = intr; X.exitDefer = { years: yrs, lastPay: lastPay, days: days, interest: intr };
      F.push('납부유예(§118의16 · 담보 + 납세관리인) : ' + yrs + '년 안 실제 양도 → 양도일 달 말일부터 3개월 안 납부 · 안 팔면 ' + lastPay + '까지 · 이자상당액 = 세액 × ' + days + '일 × 연 1천분의 31 ÷ 365 = ' + won0(intr) + '(시행령 §178의12③ · 국기칙 §19의3 · 신청일 이율)');
    }
    if (q.back) F.push('재전입·거주자 증여·상속(5년 안) : 사유 발생일부터 1년 안 환급·유예 취소 신청(§118의17 · 증여·상속 환급은 환급가산금 없음 ④)');
    CK.push('출국일 시가 : 거래가액 → 없으면 상장 = 기준시가, 비상장 = 전후 3개월 매매사례 → 기준시가(시행령 §178의9) · 대주주 = §167의8①(직전 연도 말)');
    if (L.some(function (x) { return x.foreign; }) && withF) CK.push('국외주식 포함 출국 : 국내·국외 소득 비율로 과세표준 나눔 · 기본공제 국내 몫부터(조문에 나눔 규정 없음 [확인 필요] · 비거주자 엔진과 같음)');
    return done({ I: I, res: r, flags: F, exit: { applies: true, items: L, due: due } });
  };
  YS.MAJ = [['2024-01-01', { kospi: [1, 50e8], kosdaq: [2, 50e8], konex: [4, 50e8], unlisted: [4, 10e8] }, '2024.1.1.~(현행 시행령 §157①② · §167의8①2호)'],
    ['2020-04-01', { kospi: [1, 10e8], kosdaq: [2, 10e8], konex: [4, 10e8], unlisted: [4, 10e8] }, '2020.4.1.~2023.12.31.(시행령 §157④ · §167의8 2021.6.1. 판 원문 확인)'],
    ['2018-04-01', { kospi: [1, 15e8], kosdaq: [2, 15e8], konex: [4, 10e8], unlisted: [4, 15e8] }, '2018.4.1.~2020.3.31.(시행령 §157④ · §167의8 2019.6.1. 판 원문 확인)'],
    ['2017-01-01', { kospi: [1, 25e8], kosdaq: [2, 20e8], konex: [4, 10e8], unlisted: [4, 25e8] }, '2017.1.1.~2018.3.31.(시행령 §157④ 2017.6.1. 판 원문 확인 · 2016 이전 양도도 이 줄)']];
  YS.majorAt = function (q, saleDate, DU) {
    var mk = q.market || 'unlisted', row = YS.MAJ[0];
    for (var i = 0; i < YS.MAJ.length; i++) if (!saleDate || saleDate >= YS.MAJ[i][0]) { row = YS.MAJ[i]; break; }
    if (saleDate && saleDate < YS.MAJ[YS.MAJ.length - 1][0]) row = YS.MAJ[YS.MAJ.length - 1];
    var t = (row[1][mk] || row[1].unlisted).slice(), pct = +q.pct || 0, v = +q.value || 0, alt = null;
    if (mk === 'unlisted' && row === YS.MAJ[0]) { if (q.venture) t[1] = 40e8; if (q.unlistedRule === 'book50') { t[1] = 50e8; } }   
    var maj = pct >= t[0] || v >= t[1];
    if (alt && pct < t[0] && v >= t[1] && v < alt && DU) DU.push('⚠ 비상장 대주주 시가총액 기준 : 현행 시행령 §167의8①2호나 10억원 → 대주주 / 책 142 표 50억원 → 대주주 아님 — 기본 = 현행 문언(sec.unlistedRule)');
    var MKN = { kospi: '코스피', kosdaq: '코스닥', konex: '코넥스', unlisted: '비상장' };   
    return { major: maj, why: (MKN[mk] || mk) + ' 기준 지분 ' + t[0] + '% 또는 시가총액 ' + (t[1] / 1e8) + '억원, ' + row[2] + ' — 지분 ' + pct + '%, 시가총액 ' + won0(v) + '(직전 사업연도 말 · 특수관계 합산 = 입력값)' };
  };
  YS.secPre = function (I, F, CK, DU, D) {
    var q3 = I.sec3 || {}, q = I.sec = Object.assign({}, I.sec || {}), zero = function (why) { var r = { label: '주식등', sale: b3M(I.sale), acq: b3M(I.acq), exp: b3M(I.exp), acqDate: I.acqDate, gain: b3M(I.sale) - b3M(I.acq) - b3M(I.exp), exempt: true, notTax: why, taxGain: 0, lt: { t: 0, pct: 0, amt: 0, why: '' }, income: 0, ded: 0, base: 0, cands: [], nat: 0, efile: 0, natPay: 0, loc: 0, total: 0, total10: 0 }; F.push(why); return { I: I, res: r, flags: [], sec: { group: '과세 대상 아님' } }; };
    if (I.kind === 'stock' && q3.memberStock) { I.kind = 'other'; q.otherType = 'member'; F.push('주식 보유만으로 시설물 이용권 → 기타자산(소득세법 §94①4호나 괄호 · ② 3호·4호 모두 = 4호)'); }
    if (I.kind === 'stock' && q3.spc) {
      var re = +q3.reRatio || 0, hp = +q3.holderPct || 0, s3 = +q3.sold3y || 0, ra = q3.golf && re >= 80, da = re >= 50 && hp > 50 && s3 >= 50;
      F.push((ra || da ? '✓ ' : '✗ ') + '특정주식·부동산과다법인 판정 : ' + (q3.golf ? '라목 골프장·스키장·휴양시설·부동산업 + 부동산 등 ' + re + '%(80% 이상 · 시행령 §158⑧)' : '다목 부동산 등 ' + re + '%(50% 이상) · 과점주주 ' + hp + '%(50% 초과 §158①) · 3년 안 양도 ' + s3 + '%(50% 이상 ②)') + (ra || da ? ' → 기타자산(§94①4호' + (ra ? '라' : '다') + ' · ② 주식 규정보다 먼저) · 세율 = 기본세율' + (q3.nbOver ? (rf(I) && I.saleDate >= '2028-01-01' ? ' + 20%p' : ' + 10%p') + '(비사업용 토지 50% 이상 §104①9호)' : '') + ' · 양도시기 = 50% 이상 양도되는 날(§162①10호)' : ' → 일반 주식'));
      if (ra || da) { I.kind = 'other'; q.otherType = ra ? 'reCorp' : 'special'; if (q3.nbOver) q.nbHeavy = true; CK.push('부동산 등 비율 = 자산총액(장부가 · 토지·건물은 기준시가 큰 값, 무형자산·1년 안 차입·증자 현금 뺌 §158④⑤) 중 부동산 등 + 다른 법인 주식 × 그 법인 비율(§158⑥⑦)'); }
    }
    if (I.kind === 'other' && q3.goodAlone) return zero('영업권만 따로 양도 — 양도소득 아님 · 기타소득(소득세법 §21①7호 · 필요경비 60% 시행령 §87 1호의2 · 이 계산 밖)');
    if (I.kind === 'other' && q3.ichukSep) return zero('이축권 가액을 따로 감정해 신고 — 양도소득 아님 · 기타소득(§94①4호마 단서 · 이 계산 밖)');
    if (I.kind === 'trust' && q3.trustSec) return zero('자본시장법 수익증권·투자신탁 수익권 — 신탁 수익권 양도소득 아님(§94①6호 괄호 · 배당·집합투자 과세)');
    if (I.kind === 'trust' && q3.trustCtl) CK.push('신탁 수익권 양도로 신탁재산 지배·통제 이전 = 신탁재산 자체 양도(§94①6호 단서) → 신탁재산 종류(토지·건물 등) 탭으로 다시 계산');
    if (I.kind === 'stock' && (q3.onMarket || q3.kotc)) {
      var mj = q.market && (q.pct != null || q.value != null) ? YS.majorAt(Object.assign({}, q, { venture: q3.venture, unlistedRule: q3.unlistedRule }), I.saleDate, DU).major : (q.type || 'major') === 'major';
      if (!mj && q3.onMarket && q.market && q.market !== 'unlisted') return zero('대주주 아닌 자가 증권시장에서 양도한 상장주식 — 양도소득세 과세 대상 아님(소득세법 §94①3호가2) · 증권거래세만');
      if (!mj && q3.kotc && (q.sme || q3.mid)) return zero('대주주 아닌 자가 K-OTC 장외매매로 양도한 중소·중견기업 주식 — 과세 대상 아님(§94①3호나 단서)');
      if (mj) F.push('대주주 — 장내·K-OTC 양도도 과세(§94①3호가1)');
    }
    return null;
  };
  YS.stockGift = function (so, I, F, CK, DU, D) {
    var q3 = I.sec3 || {}; if (I.kind !== 'stock' || !q3.giftOn) return so;
    var gd = q3.giftD || I.acqDate, w = !!gd && addY(I.saleDate, -1) <= gd;
    if (!w) { F.push('주식 이월과세 대상 아님 — 증여일 ' + gd + '부터 1년 지나 양도(§97의2① 괄호)'); return so; }
    if (gd < '2025-01-01') { F.push('주식 이월과세 대상 아님 — 2024.12.31. 이전 증여받은 주식(§97의2① 주식 괄호 = 2025.1.1. 이후 증여받는 자산부터 · 소득세법 부칙 제20615호 §8 · 원문 확인)'); return so; }
    var IA = Object.assign({}, I, { acq: b3M(q3.giftAcq), acqDate: q3.giftAcqD || I.acqDate, _rateFrom: q3.giftAcqD || I.acqDate, exp: b3M(I.exp) + b3M(q3.giftTax), sec3: Object.assign({}, q3, { giftOn: false }) }), sa = secCalc(IA);
    if (sa.err) return so;
    var nA = (sa.res.nat || 0), nB = (so.res.nat || 0), ap = nA >= nB;
    F.push((ap ? '✓ ' : '✗ ') + '주식 이월과세(§97의2① · 양도일 소급 1년 안 배우자·직계존비속 증여) : 적용 산출세액 ' + won0(nA) + ' / 미적용 ' + won0(nB) + (ap ? ' → 적용 — 취득가액·보유기간 = 증여자 기준(§104②2호), 증여세 상당액 필요경비' : ' → 적용 세액이 적어 미적용(§97의2②3호)'));
    if (ap) { sa.giftStock = { applied: true, A: nA, B: nB }; return sa; }
    so.giftStock = { applied: false, A: nA, B: nB }; return so;
  };
  YS.b3Pre = function (I, F, CK, DU, D, X) {
    if (I.tm) { var TM = YS.tmJudge(I.tm, I); X.tm = TM; TM.steps.forEach(function (s) { F.push('취득·양도시기 : ' + s); }); if (TM.acq) I.acqDate = TM.acq; if (TM.sale) I.saleDate = TM.sale; if (TM.deemed) I._deemed = true; }
    var bdr = I.bdn && +I.bdn.ratio > 0 && +I.bdn.ratio < 1 ? +I.bdn.ratio : 1, shOn = I.share && +I.share.pct > 0 && +I.share.pct < 100, p = shOn ? +I.share.pct : 100, own = shOn && b3has(I.share.acqOwn);
    var fr = bdr * p / 100, fl = function (v, f) { return f < 1 ? Math.floor(b3M(v) * f + 1e-6) : b3M(v); }, sc3 = function (q, ks) { var h = Object.assign({}, q); if (fr < 1) ks.forEach(function (k) { if (b3has(h[k])) h[k] = fl(h[k], fr); }); return h; };
    if (shOn && I.kind === 'house' && !(+I.whole > 0)) I.whole = b3M(I.sale);
    if (I.acq3) {
      var a0 = I.acq; if (bdr < 1) I.acq = b3M(I.bdn.acqFull);
      var a1 = I.acq; YS.acq3Apply(I.acq3, I, F, CK, DU, D);
      if (bdr < 1) { if (I.acq === a1) I.acq = a0; else { I.acq = fl(I.acq, bdr); F.push('부담부증여 : 취득가액 × 채무 비율 ' + (bdr * 100).toFixed(4) + '% = ' + won0(I.acq) + '(소득세법 시행령 §159①)'); } }
    }
    if (bdr < 1 && I.gift && I.gift.on) I.gift = Object.assign({}, I.gift, { acq: fl(I.gift.acq, bdr), tax: fl(I.gift.tax, bdr), expOut: fl(I.gift.expOut, bdr) });
    if (shOn) {
      var dq = I.acq3 && I._deemed && (b3M(I.acq3.deemV) > 0 || b3M(I.acq3.deemReal) > 0), cd = I.acq3 ? b3M(I.acq3.corpDisp) : 0;['sale', 'acq', 'exp'].forEach(function (k) { I[k] = k === 'acq' && own && !dq ? b3M(I.share.acqOwn) + fl(cd, fr) : Math.floor(b3M(I[k]) * p / 100); });
      if (own && !dq) F.push('공유자 지분 취득가액 = 입력값 ' + won0(b3M(I.share.acqOwn)) + '(따로 산 값 또는 증여재산가액 · 전체 × 지분으로 나누지 않음 · 2026-11-16 공유자 관계)');if (I.gift && I.gift.on && !own) I.gift = Object.assign({}, I.gift, { acq: Math.floor(b3M(I.gift.acq) * p / 100), tax: Math.floor(b3M(I.gift.tax) * p / 100), expOut: Math.floor(b3M(I.gift.expOut) * p / 100) });F.push('공동소유 지분 ' + p + '% : 양도가액·취득가액·필요경비 = 지분만큼(취득가액 세부, 필요경비 세부, 부당행위 시가 포함) · 고가주택 12억원 판정 = 주택 전체 양도가액(책 207) · 기본공제는 공유자마다 적용(소득세법 §103① · 장기거주주택 2,500만원 안분은 부부 공동소유 제외 §103④)');
    }
    if (fr < 1) { I._fr = fr; if (I.cost) I.cost = Object.assign({}, I.cost, { _sh: fr }); }
    if (I.uf) { var u3 = sc3(I.uf, ['fmv', 'giftV', 'disp']); if (shOn) { I._w0 = 1; u3._full = b3M(I.uf.fmv); } YS.ufApply(u3, I, F, CK, DU); }
    if (I.gx) YS.gxApply(I.gx, I, F, CK, DU);
    if (I.exp3) YS.exp3Apply(I.exp3, I, F, CK, D, fr);
    if (I.hh && I.hh.on && (I.kind === 'house' || I.kind === 'ipju')) YS.hhJudge(I.hh, I, F, CK);
    if (I.ss && I.ss.on && I.kind === 'house') YS.ssJudge(I.ss, I, F, CK, DU);
    if (I.sp3 && I.sp3.type && I.kind === 'house') { var S3 = YS.sp3Judge(I.sp3, I, F, CK, DU, X); if (S3) X.sp3 = S3; }
    if (I.ntx && I.ntx.type) { var NX = YS.ntxJudge(I.ntx, I); if (NX) { X.ntx = NX; F.push((NX.ok ? '✓ ' : '✗ ') + NX.why); } }
    if (I.kind === 'ipju' && I.rd && I.rd3) {
      var q = I.rd3, d = I.rd = Object.assign({}, I.rd);
      if (q.op && b3M(q.opTotal) > 0 && b3M(q.opPart) > 0) { var tt = b3M(q.opTotal), pp = b3M(q.opPart); I.acq = Math.floor(b3M(I.acq) * pp / tt + 1e-7); I.exp = Math.floor(b3M(I.exp) * pp / tt + 1e-7); d.value = pp; if (b3M(q.opExtra) > 0) { d.cashType = 'pay'; d.cash = b3M(q.opExtra); }
        F.push('1+1 : 이 주택 취득가액 = 종전 취득가액 × 이 주택 권리가액 ' + won0(pp) + ' ÷ 종전 권리가액 합계 ' + won0(tt) + ' = ' + won0(I.acq) + (b3M(q.opExtra) ? ' + 추가분담금 ' + won0(b3M(q.opExtra)) + '(청산금납부분 · 장특 = 인가일부터)' : '') + ' · 기존건물분 장특 = 종전 취득일부터(기획재정부재산-627 2023.05.02. · 서면법규재산2021-1176)'); CK.push('1+1 어느 주택이 평가액 상계분(B)·추가분담금분(C)인지 = 조합원공급계약서 기재(서면법규재산2021-1176) · 단기세율 보유기간 = 둘 다 종전 취득일(저자 의견) [확인 필요]'); }
      if (q.opSucc && b3M(q.opSuccAcq) > 0 && +q.opSuccPct > 0) { I.acq = Math.floor(b3M(q.opSuccAcq) * (+q.opSuccPct) / 100 + 1e-7); F.push('승계조합원 1+1 : 취득가액 = (입주권 취득금액 + 이후 분양금) ' + won0(b3M(q.opSuccAcq)) + ' × 이 주택 분양가 비율 ' + q.opSuccPct + '% = ' + won0(I.acq) + '(사전법규재산2024-36 2025.04.03.)'); }
      if (q.prevShop === 'done') DU.push('⚠ 종전 상가·나대지 신축 세율 보유기간 : 기본 = 종전 취득일 / 저자 의견 = 준공일 기산(예규 없음 · 책 c3a [18]~[20]) — 단기세율 결론이 갈리면 확인');
      if (q.mergeSell === 'care') DU.push('⚠ 동거봉양 합가 전 보유 입주권 먼저 양도 : 재산-1204(2009.06.17.) 불가 / 서면4팀-2582(2005.12.22.) · 국심2006서3136(2006.12.04.) 인정 — 기본 = 국세청 최근(불가)');
      if (q.mergeSell === 'marry') DU.push('⚠ 혼인 전 보유 입주권 먼저 양도 : 서면4팀-1387(2007.04.30.) 불가 / 조심2010서1322(2010.12.20.) §155⑤ 인정 — 기본 = 국세청(불가)');
      if (q.two) X.two = q;
    }
  };
  YS.b3Post = function (o, I, F, CK, DU, D, X) {
    var r = o.res; if (!r) return;
    if (X.ntx && X.ntx.ok) { Object.assign(r, { exempt: true, ntx: X.ntx.why, taxGain: 0, lt: { t: 0, pct: 0, amt: 0, why: '' }, income: 0, ded: 0, base: 0, cands: [], nat: 0, efile: 0, natPay: 0, loc: 0, total: 0, total10: 0, red: 0, nong: 0 }); delete o.multi; delete o.landX; delete o.mixed; }
    if (X.rsv && !(X.ntx && X.ntx.ok)) YS.rsvPost(o, I, X.rsv, F);
    if (X.two) {
      var q = X.two, ts = b3M(q.twoSel), tt = b3M(q.twoTotal);
      if (ts > 0 && tt > ts) {
        var pS = ts / tt, sc = function (J, f) { J = Object.assign({}, J); J.rd = Object.assign({}, J.rd); ['sale', 'acq', 'exp'].forEach(function (k) { J[k] = Math.floor(b3M(J[k]) * f + 1e-7); }); ['value', 'cash', 'rexp'].forEach(function (k) { if (J.rd[k]) J.rd[k] = Math.floor(b3M(J.rd[k]) * f + 1e-7); }); return J; };
        var JA = sc(I, pS); JA.rd.hiBase = b3M(I.rd.hiBase) || b3M(I.sale); var oA = calc0(JA), oB = calc0(Object.assign(sc(I, 1 - pS), { _rdNoEx: true }));
        if (!oA.err && !oB.err) {
          var rA = oA.res, rB = oB.res, inc = (rA.income || 0) + (rB.income || 0), ded = Math.min(R.basicDed, inc), base = inc - ded, TB = tableFor(I.saleDate), c = rB.rate || { add: 0, n: '기본세율', k: 'b' }, t = taxOf(base, c, TB.t);
          Object.assign(r, { two: { pct: pS, exemptPart: rA.income || 0, taxPart: rB.income || 0 }, exempt: inc <= 0, income: inc, ded: ded, base: base, nat: t.nat, loc: t.loc, rate: Object.assign({}, c, { nat: t.nat, pct: t.pct, pick: true }) });
          r.efile = I.efile ? Math.min(R.efile, r.nat) : 0; r.natPay = r.nat - r.efile; r.total = r.natPay + r.loc; r.total10 = null;
          F.push('2주택 → 1입주권 : 비과세 고른 종전주택 몫 ' + (pS * 100).toFixed(2) + '%(평가액 ' + won0(ts) + ' ÷ ' + won0(tt) + ') 소득 ' + won0(rA.income || 0) + '(12억원 판정 = 전체 양도가액) + 나머지 주택 몫 과세 ' + won0(rB.income || 0) + ' → 과세표준 ' + won0(base) + '(서면법령해석재산2015-1770 2016.01.22. · 조심2023인9292)');
          DU.push('⚠ 2주택 → 1입주권 주택별 양도차익 안분 : 기본 = 종전주택 평가액 비율(책에 방법 없음) [확인 필요]');
        }
      } else CK.push('2주택 → 1입주권 : 고른 주택 평가액 · 2채 평가액 합계 입력 필요');
    }
    if (I._ltgCredit && r.natPay > 0) { var lc = Math.min(I._ltgCredit, r.natPay); r.ltgCredit = lc; r.natPay -= lc; r.total = r.natPay + r.loc; r.total10 = null; }
    if (I.nrWh && I.nrWh.on) {
      var pay = b3M(I.nrWh.pay) || b3M(I.sale), w1 = Math.floor(pay / 10), w2 = I.nrWh.known && r.gain > 0 ? Math.floor(r.gain / 5) : Infinity, wh = Math.min(w1, w2);
      o.nrWh = { pay: pay, wh: wh, loc: Math.floor(wh / 10) };
      F.push('비거주자 원천징수(양수자 · 소득세법 §156①5호) = ' + (w2 < Infinity ? 'MIN(지급금액 10% ' + won0(w1) + ', 양도차익 20% ' + won0(w2) + ')' : '지급금액 10%') + ' = ' + won0(wh) + ' + 지방소득세 ' + won0(o.nrWh.loc) + ' · 양도자 신고 때 기납부세액으로 뺌 · 비과세·과세미달 증명 시 원천징수 안 함(⑮)');
    }
    if (I.fd && I.fd.on) o.filing = YS.fdCalc(I.fd, I, r, F, CK, DU);
    if (I.dt && I.dt.on && !(X.ntx && X.ntx.ok)) {
      var q2 = I.dt, gd = q2.giftD || I.acqDate, yrs = gd >= '2023-01-01' ? 10 : 5, within = addY(I.saleDate, -yrs) <= gd;
      var JD = Object.assign({}, I, { acq: b3M(q2.donorAcq), acqDate: q2.donorAcqD || I.acqDate, exp: (q2.donorExp != null && q2.donorExp !== '') ? b3M(q2.donorExp) : b3M(I.exp),    gift: { on: false }, dt: null, _nbHist: undefined, others: b3M(q2.donorOther) ? [{ name: '증여자 다른 양도', income: b3M(q2.donorOther), k: 'b', saleDate: I.saleDate }] : [] });
      if (JD.kind === 'nonbiz' || JD._nbArea) { var NHd = YS.nbHist(JD); if (NHd) JD._nbHist = NHd; }
      var od = calc0(JD);
      if (!od.err) {
        var sT = function (v) { return v.multi ? v.multi.nat || 0 : (v.res.nat || 0) - (v.res.red || 0); }, dOt = b3M(q2.donorOther), oOt = (I.others || []).filter(function (x) { return x && +x.income !== 0 && isFinite(+x.income); });
        var od0 = dOt ? calc0(Object.assign({}, JD, { others: [] })) : od, ow = oOt.length ? calc0(Object.assign({}, I, { others: [] })) : o, dInc = 0, dAll = 0;
        if (dOt && od.multi) od.multi.items.forEach(function (x) { dAll += x.income || 0; if (x.name !== '증여자 다른 양도') dInc += x.income || 0; });
        var donorTax = dOt && od.multi ? (dAll > 0 ? mulDiv(od.multi.nat, dInc, dAll) : 0) : sT(od0);
        var doneeTax = sT(ow), sumT = b3M(q2.giftTax) + doneeTax, unfair = within && !q2.real && donorTax > sumT;
        o.detour = { within: within, years: yrs, donorBase: od.multi ? od.multi.sumBase : od.res.base, donorTax: donorTax, giftTax: b3M(q2.giftTax), doneeTax: doneeTax, unfair: unfair };
        F.push((unfair ? '✓ ' : '✗ ') + '증여 후 우회양도(소득세법 §101②) : 증여일 ' + gd + ' + ' + yrs + '년 ' + (within ? '안' : '지남') + ' · 증여자 직접 양도 세액 ' + won0(donorTax) + (dOt && od.multi ? '(다른 양도소득과 합산 세액을 소득금액 비율로 나눔)' : '') + ' vs 수증자 증여세 ' + won0(b3M(q2.giftTax)) + ' + 양도세 ' + won0(doneeTax) + (oOt.length ? '(수증자의 다른 양도소득 제외)' : '') + ' = ' + won0(sumT) + (q2.real ? ' · 수증자 실질 귀속(② 단서) — 적용 안 함' : '') + (unfair ? ' → 증여자가 양도한 것으로 봄 · 수증자 증여세 부과 안 함(③) · 증여자·수증자 연대납세(국기법 §25)' : ' → 수증자 양도'));
        o.detour.donorRes = od0.res; o.detour.donorIn = JD; o.detour.donorMulti = !!od0.multi; o.detour.doneeIn = I;   
        if (unfair) {   
          o.detour.donee = r; o.res = od0.res; o.res.detour = true; o.split = od0.split;
          ['multi', 'outLand', 'landX', 'mixed', 'nbArea', 'gift'].forEach(function (k) { if (od0[k]) o[k] = od0[k]; else delete o[k]; }); if (!o.gift) o.gift = null;
          if (o.multi) o.multi.detour = true; o.I = Object.assign({}, o.I, { others: [] });
          if (oOt.length) {
            var mo = multi(oOt.map(function (x, i) { return { name: x.name || ('다른 양도 ' + (i + 1)), saleDate: x.saleDate || I.saleDate, income: Math.round(+x.income || 0), k: x.k || 'b', unreg: !!x.unreg }; }), I.saleDate), mf = I.efile ? Math.min(R.efile, mo.nat) : 0;
            o.detour.other = { nat: mo.nat, efile: mf, natPay: mo.nat - mf, loc: Math.floor(mo.nat / 10), total: mo.nat - mf + Math.floor(mo.nat / 10) };
            F.push('✓ 수증자의 다른 양도소득 = 증여자 양도분과 합산하지 않고 별도 계산 : 양도소득세 ' + won0(o.detour.other.natPay) + ' + 지방소득세 ' + won0(o.detour.other.loc) + ' = ' + won0(o.detour.other.total) + '(위 합계에 미포함)');
          }}
        if (gd < '2023-01-01') DU.push('⚠ 우회양도 기간 : 현행 §101② 10년 — 2022.12.31. 이전 증여분 5년(부칙) 으로 계산 [확인 필요]');
      }
    }
  };
  YS.b3Defaults = function (I0) {
    var D = [];
    if (I0.fx && I0.fx.ftc && !I0.fx.ftcMode) D.push('외국납부세액 = 세액공제 방법');
    if (I0.fx && I0.fx.fExp && !I0.fx.rExp) D.push('경비 환율 = 양도일 환율');
    if (I0.sec3 && I0.sec && I0.sec.market === 'unlisted' && !I0.sec3.unlistedRule) D.push('비상장 대주주 시가총액 기준 10억원(현행 시행령 §167의8①2호나)');
    if (I0.acq3 && I0.acq3.split && !I0.acq3.spPart) D.push('일괄 거래 = 전체 계산');
    if (I0.ss && I0.ss.on && (I0.ss.pRent || I0.ss.nRent) && !I0.ss.conv) D.push('상생임대 전환율 미입력 : 월세 제외, 보증금만 비교');
    if (I0.rd3 && I0.rd3.two) D.push('2주택 → 1입주권 안분 = 종전주택 평가액 비율');
    if (I0.ex && !I0.ex.agent) D.push('국외전출 납세관리인 신고 안 함 → 출국일이 속하는 달의 말일부터 3개월 내 신고');
    if (I0.fd && I0.fd.on && !I0.fd.holidays) D.push('공휴일 목록 미입력 : 토요일, 일요일, 노동절만 기한 이월');
    return D;
  };
  var SP155 = { t2: 1, inh: 1, coinh: 1, care: 1, marry: 1, heritage: 1, rural: 1, unavoid: 1, rent: 1 };
  function passedTot(o) { if (!o || (o.err && o.err.length)) return null; if (o.multi && o.multi.total != null) return { total: o.multi.total, total10: o.multi.total10, natPay: o.multi.natPay, loc: o.multi.loc }; var r = o.res; return r ? { total: r.total || 0, total10: r.total10 != null ? r.total10 : r.total || 0, natPay: r.natPay || 0, loc: r.loc || 0 } : null; }
  function demoTwo(I0, o) {
    var T0 = I0 && I0.tm; if (!T0 || !T0.useChgD || !T0.useChgDemo || I0.kind !== 'house' || !o || (o.err && o.err.length)) return;
    var T = Object.assign({}, T0); delete T.useChgD; delete T.useChgDemo;
    var z = calcCore(Object.assign({}, I0, { kind: 'land', tm: T })), a = passedTot(o), b = passedTot(z), w = function (v) { return Math.round(v).toLocaleString('ko-KR') + '원'; };
    if (!a || !b || a.total === b.total) return; o.demoLand = b;
    o.dual = ['⚠ 멸실 특약 두 값 — 주택 양도로 보면(이 계산) ' + w(a.total) + ' / 양도일 현재 집이 없어 토지 양도로 보면 ' + w(b.total) + ' · 기획재정부 해석(2022.12.20.)은 양도일 현황 기준이라 토지 쪽을 먼저 검토 [확인 필요]'].concat(o.dual || []);
  }
  function calc(I0) {
    var o = calcCore(I0); demoTwo(I0, o);
    if (!I0 || I0._noPassed || rfSet(I0) || lawOn() || !o || (o.err && o.err.length) || !(String(I0.saleDate || '') >= '2026-05-10')) return o;
    var p = calcCore(Object.assign({}, I0, { reform26: true })), a = passedTot(o), b = passedTot(p);
    if (!a || !b || a.total === b.total) return o;
    var tg = lawTag(), w = function (v) { return Math.round(v).toLocaleString('ko-KR') + '원'; };
    o.passed = { total: b.total, total10: b.total10, natPay: b.natPay, loc: b.loc, diff: b.total - a.total, tag: tg, cur: a, res: p.res, heavy: p.res && p.res.heavy, flags: p.flags };
    var line = '⚠ 세법 기준 두 값 — 현행법(기본 · 이 계산) 합계 ' + w(a.total) + ' / ' + tg + ' 적용 시 ' + w(b.total) + '(차이 ' + (b.total - a.total > 0 ? '+' : '') + w(b.total - a.total) + ') · 공포되면 개정법이 기본(공포상태_엔진.js 한 줄)';
    o.dual = [line].concat(o.dual || []);
    if (o.steps) o.steps.push({ label: tg + ' 적용 시 합계(양도소득세 + 지방소득세)', value: b.total, note: '현행법 합계 ' + w(a.total) + ' · 차이 ' + w(b.total - a.total) });
    return o;
  }
  function calcCore(I0) {
    if (!I0) return { err: ['입력 없음'] };
    if (I0.kind === 'foreign') return YS.foreignCalc(I0);   
    if (I0.kind === 'exit') return YS.exitCalc(I0);         
    var ALT = YS.reliefAlt(I0); if (ALT) return ALT;   
    var I = Object.assign({}, I0), F = [], CK = [], DU = [], D = [], X = {};
    if (I.kind === 'stock' || I.kind === 'other' || I.kind === 'deriv' || I.kind === 'trust') {
      YS.b3Pre(I, F, CK, DU, D, X);   
      var SX = YS.secPre(I, F, CK, DU, D); if (SX) { YS.b3Post(SX, I, F, CK, DU, D, X); SX.flags = F; return finish(SX, I0, I, CK, DU, D, X); }
      var Fh0 = I.hold ? YS.hold(I) : [];
      if (I.relief && I.relief.list) X.rlPre = YS.reliefPre(I, Fh0, CK, DU, D);
      var so = secCalc(I); if (so.err) return so;
      if (I.lossIn && so.res && so.res.income > 0) { var LS = YS.lossCut(I.lossIn, so.res.income); if (LS > 0) { I.sec = Object.assign({}, I.sec, { lossSame: LS }); var so2 = secCalc(I); if (!so2.err) { so = so2; F.push('양도차손 통산(시행령 §167의2①) : 같은 군 차손 중 이 자산 몫 ' + won0(LS) + '(같은 세율 먼저 → 다른 세율 소득금액 비율)'); } } }
      so = YS.stockGift(so, I, F, CK, DU, D); var P3 = []; YS.b3Post(so, I, P3, CK, DU, D, X); so.flags = F.concat(Fh0, so.flags, P3);
      CK = CK.concat(so._CK || []); DU = DU.concat(so._DU || []); D = D.concat(so._D || []); delete so._CK; delete so._DU; delete so._D;
      return finish(so, I0, I, CK, DU, D, X);
    }
    YS.b3Pre(I, F, CK, DU, D, X);   
    if (I.hold && (I.kind === 'house' || I.kind === 'land' || I.kind === 'nonbiz' || I.kind === 'bunyang')) F = F.concat(YS.hold(I));
    if (I.kind === 'house' && I.sp && SP155[I.sp.type]) {
      var S = YS.sp155(I.sp, Object.assign({}, I, { count: Math.max(1, Math.round(+I.count || 1)) }));
      if (S) { X.sp155 = S; I.temp2 = S.ok; if (I.sp.type === 'coinh' && S.ok && Math.round(+I.count || 1) > 2) I.count = Math.round(+I.count) - 1;
        if (I.sp.type === 'rent' && S.ok && Math.round(+I.count || 1) > 2) I._as1h = true;   
        I.sp = null;
        F.push((S.ok ? '✓ ' : '✗ ') + S.law + ' 특례 ' + (S.ok ? '충족 — 1세대1주택으로 봄' : '미충족') + ' · 특례적용신고서·서류로 확인'); if (S.dual) (/⚠/.test(S.dual) ? DU : CK).push(S.dual); }
    }
    if (I.kind === 'house' && I.hx2) {
      var H = I.hx2; YS.hx2Pre(H, I, F, CK, DU, D, X);   
      if (+H.n12 > 0) { I._n12 = +H.n12; F.push('다른 주택 중 §167의3①12호(소형 신축·준공 후 미분양·인구감소지역 등) ' + H.n12 + '채 주택 수 제외(시행령 §167의3① 괄호 · §167의10① 괄호)'); }
      if (H.self12) I._self12 = true;
      var cnt0 = Math.max(1, Math.round(+I.count || 1)), HCe = heavyCount(Object.assign({}, I, { count: cnt0 })), rts = Math.round(+H.rights || 0);
      var cnt = (HCe.selfLocal || HCe.self12) ? HCe.n + 1 : HCe.n; I._hxArt = YS.hxArt(cnt, rts);
      if (H.excl === '13') { I._as1h = true; F.push('중과 제외 13호(2주택 15호 · 주택 + 입주권·분양권 §167의4③7호 · §167의11①13호) : §155·조특법 특례로 1세대 1주택으로 봄 → 1세대1주택 비과세(12억원 이하) · 고가주택 넘는 부분 · 표2 장특을 이 주택에 적용(§154① 보유·거주 요건은 엔진이 판정 · 특례 자체 요건은 특례적용신고서·서류로 확인)'); }
      else if (H.excl) { var EX = YS.heavyExcl(H, Object.assign({}, I, { count: cnt })); X.hxExcl = EX; if (EX && EX.ok && !I._hxExcl) I._hxExcl = EX.why; else if (EX && !EX.ok) F.push('중과 제외 사유 미충족 : ' + EX.why); if (EX && EX.dual) DU.push(EX.dual); }
      if (!I._hxExcl && +H.nEx > 0 && cnt >= 2 && !(cnt === 2 && rts > 0)) {   
        var ten = cnt - Math.round(+H.nEx) <= 1, tl = I._hxArt + ({ '§167의3': '①10호', '§167의10': '①10호', '§167의4': '③4호' }[I._hxArt] || '');
        X.hx10 = { ok: ten, why: '일반주택 ' + tl + ' — 주택 ' + cnt + ' − 중과 제외 ' + H.nEx + ' = ' + (cnt - Math.round(+H.nEx)) };
        if (ten) I._hxExcl = '중과 제외 주택 외 1주택만 보유 — 그 일반주택(' + tl + ' · 임대의무기간 채우기 전 양도도 같음 §167의3④ · 사후 요건 깨지면 2개월 안 차액 신고 ⑤)'; F.push((ten ? '✓ ' : '✗ ') + X.hx10.why);
        CK.push('10호 일반주택 : 등록 말소된 임대주택을 중과 제외 수에 넣을 때 = 그 임대주택의 중과 배제 기간 안에서만(자진말소 = 말소 뒤 1년 사목 · 아파트 매입임대 = §167의3⑪ 기한 · 2026.10.1. 개정 마목4)) — 지나면 빼고 넣음 · 거주 2년 + §155㉓ 5년 안이면 13호로(서면-2022-법규재산-1999 = 개정 전 해석)');   
      }
      if (H.permit && H.permit.type) { var TR = YS.transit(H.permit, I.saleDate); X.transit = TR; I.transit = TR.ok; F.push((TR.ok ? '✓ ' : '✗ ') + '한시배제 경과규정 ' + TR.law + ' ' + (TR.ok ? '충족' : '미충족') + ' — ' + TR.steps.map(function (s) { return s.t + (s.why ? '(' + s.why + ')' : '') + (s.ok ? ' ○' : ' ×'); }).join(', ') + ' · 경계일(「4개월 이내」 = 계약일 + 4개월 같은 날까지) [확인 필요]'); }
    }
    if (I.cost && I.kind !== 'ipju') { var C = YS.cost(I); if (C) { X.cost = C.o; if (C.o.sale) { I.sale = C.o.sale; } if (+C.o.depr > 0 && C.o.mode !== 'std') I._deprA = C.o.depr; I.acq = C.o.acq; I.exp = C.o.exp; } F = F.concat(C ? C.F : []); D = D.concat(C ? C.D : []); if (!C) F.push('취득가액 방식 칸이 모자라 실지거래가액으로 계산'); }
    if (I.kind === 'house' && I.outLand && I.outLand.on) {
      var OLi = I.outLand, oSL = +OLi.saleStd || 0, oST = +OLi.saleTot || 0, oAL = +OLi.acqStd || 0, oAT = +OLi.acqTot || 0;
      var xs = oST > 0 ? oSL / oST : 0, xa = oAT > 0 && oAL >= 0 ? oAL / oAT : xs;
      if (!(xs > 0 && xs < 1)) F.push('주택 부수토지 밖 땅 : 판 때 기준시가(이 땅 / 집 전체 합계) 칸이 비었거나 비율이 0~100% 밖 — 따로 계산 안 함');
      else if (I.mix && I.mix.on) CK.push('주택 부수토지 밖 땅 + 겸용주택 함께 : 겸용주택 계산이 주택 외 부분(건물, 땅)을 이미 나눔 — 주택 부수토지 밖 땅 칸은 계산에 안 넣음 [확인 필요]');
      else {
        I._outLand = { xs: xs, xa: xa, nonbiz: !!OLi.nonbiz, saleStd: oSL, saleTot: oST, acqStd: oAL, acqTot: oAT };
        X.outLandIn = I._outLand;
        F.push('주택 부수토지 밖 땅(개별주택가격에 안 든 땅) = 주택과 따로 ' + (OLi.nonbiz ? '비사업용 토지(+10%p)' : '토지(기본세율)') + ' — 1세대1주택 비과세, 고가주택 12억원 판정, 장기보유특별공제 표2(80%) 밖 · 양도가액 × 판 때 기준시가 비율 ' + (xs * 100).toFixed(4) + '%(' + won0(oSL) + ' / ' + won0(oST) + '), 취득가액, 필요경비 × 산 때 비율 ' + (xa * 100).toFixed(4) + '%' + (oAT > 0 ? '(' + won0(oAL) + ' / ' + won0(oAT) + ')' : '(산 때 칸 없음 → 판 때 비율)') + ' — 소득세법 §100②, 시행령 §166⑥(부가세법 시행령 §64①1호 기준시가 비율) · 사전-2016-법령해석재산-0437(2017.05.01.) 「주택 및 그 부수토지와 그 외 토지를 일괄양도 … 자산별 기준시가 비율로 안분」');
        if (!(oAT > 0)) D.push('주택 부수토지 밖 땅 취득 당시 비율 = 양도 당시 기준시가 비율');
        D.push('주택 부수토지 밖 땅 필요경비 = 산 때 기준시가 비율로 나눔(양도비, 그 땅에만 든 비용이면 실제 귀속 — §100② 후단 「해당 자산의 가액에 비례」)');
        if (I.landX && I.landX.on) CK.push('주택 부수토지 밖 땅 + 부수토지 배율 초과 함께 : 배율 칸 「부수토지 면적」 = 주택 부수토지(산정 대지면적)만 넣어야 함(밖 땅 면적 빼고) [확인 필요]');
        if (+I.whole > 0) CK.push('공유 지분 주택 전체 양도가액 = 부수토지 외 토지를 제외한 주택 부분 금액으로 입력(고가주택 판정) [확인 필요]');
        if (+I.stdPrice > 0) CK.push('양도 당시 기준시가(중과 제외 3억원 판정) = 주택과 부수토지분만(부수토지 외 토지 제외) [확인 필요]');
        if (OLi.nonbiz) CK.push('주택 부수토지 밖 땅 비사업용 = 답(판정 이미 앎) — 판정 질문(지목별 기간, 재산세 종합합산 여부 등)은 이 땅만 「토지」로 따로 넣어 판정 [확인 필요]');
      }
    }
    if (I.kind === 'house' && I.mix && I.mix.on) { var MXr = YS.mix(I); F = F.concat(MXr.F); if (MXr.ratio > 0) I._mix = MXr; X.mix = MXr; if (I.landX && I.landX.on) CK.push('겸용주택 + 부수토지 배율 초과 함께 : 배율 초과 면적은 주택 부분 부수토지(§154④)로 넣어야 함 [확인 필요]'); }
    if (I.kind === 'house' && I.landX && I.landX.on && I.landX.zone && YS.LXZ[I.landX.zone]) {
      var z = YS.LXZ[I.landX.zone], mu = z[0];
      if (I.landX.zone === 'capRes' && I.saleDate < '2022-01-01') mu = 5;
      I.landX = Object.assign({}, I.landX, { mult: mu });
      F.push('부수토지 배율 자동 : ' + z[1] + (mu !== z[0] ? ' → 2021.12.31. 이전 양도 5배(시행령 §154⑦ 2021.12.31. 판 · 부칙 제30395호 §1 3호 = 2022.1.1. 시행 · 원문 확인)' : '') + '(시행령 §154⑦) · 수용이면 사업인정고시일 전날 용도지역 · 배율 초과분 = 중과 대상 아님(사전-2026-법규재산-0075 · 책 52쪽 · 원문 미대조)');
    }
    if ((I.kind === 'land' || I.kind === 'nonbiz') && I.nb && (I.nb.jimok || I.nb.biz || I.nb.uncond)) {
      var NJ = YS.nbJudge(I.nb, I); X.nb = NJ; var was = I.kind; I.kind = NJ.nonbiz ? 'nonbiz' : 'land';
      F = F.concat(NJ.F || []); CK = CK.concat(NJ.CK || []);
      if (!NJ.nonbiz && NJ.over > 0) {   
        var ap = +I.nb.areaPct > 0 ? Math.min(100, +I.nb.areaPct) / 100 : NJ.over;
        if (ap >= 1) I.kind = 'nonbiz'; else { I._nbArea = { ratio: ap, area: NJ.area, overArea: NJ.overArea }; F.push('기준면적 넘는 ' + NJ.overArea + '㎡ / ' + NJ.area + '㎡ = 비사업용 부분 ' + (ap * 100).toFixed(2) + '%' + (+I.nb.areaPct > 0 ? '(가액 비율 입력)' : '(면적 비율)') + ' → 따로 계산해 합산(소득세법 §104⑤ 후단)'); if (!(+I.nb.areaPct > 0)) D.push('비사업용 면적 부분 가액 = 면적 비율'); }
      } F.push((NJ.nonbiz ? '✗ ' : '✓ ') + '비사업용 토지 판정(' + ({ farm: '농지', forest: '임야', ranch: '목장용지', bare: '나대지·잡종지', houseLand: '주택부수토지', villa: '별장' }[I.nb.jimok] || '토지') + ') : ' + NJ.why + (was !== I.kind ? ' → 「' + (I.kind === 'nonbiz' ? '비사업용 토지' : '주택 외 토지') + '」로 계산' : ''));
      if (I.kind === 'nonbiz' || I._nbArea) { var NHs = YS.nbHist(I); if (NHs) { I._nbHist = NHs; F.push('비사업용 토지 세율·장특 연혁 : ' + (NHs.why || '') + (NHs.lt === '2016' ? ' · 2016년 양도 장특 보유기간 2016.1.1.부터' : NHs.lt === 'none' ? ' · 장기보유특별공제 없음' : '')); if (NHs.rate === 'b' && I.nb.designated) CK.push('2009.3.16.~2012.12.31. 취득 + 지정지역 : 부칙(법률 제9270호) §14① = §104①4~9호 대신 기본세율, 지정지역 가산(§104④3호)은 부칙 §14① 문언에 없어 별도 적용'); } }
      if ((I.kind === 'nonbiz' || I._nbArea) && I.nb.designated && !I.nb.designPre) { I._desig = true; F.push('지정지역 비사업용 토지 : 기본세율 + 20%p 후보(소득세법 §104④3호) · 지금 지정지역이 있는지(§104의2 고시) [확인 필요]'); }
      CK.push('사업용 기간 = 지목별 요건(농지 재촌·자경 §168의8, 임야 재촌 §168의9, 목장 축산·기준면적 §168의10, 그 밖 토지 재산세 별도합산·분리과세 §168의11)을 서류로 확인해 넣은 값 · 면적 일부만 비사업용이면 면적 비율 안분 [확인 필요]');
    }
    if (I.kind === 'nonbiz' && !I._nbHist) { var NH0 = YS.nbHist(I); if (NH0) { I._nbHist = NH0; F.push('비사업용 토지 세율·장특 연혁 : ' + (NH0.why || '') + (NH0.lt === '2016' ? ' · 2016년 양도 장특 보유기간 2016.1.1.부터' : NH0.lt === 'none' ? ' · 장기보유특별공제 없음' : '')); } }   
    var Ib = Object.assign({}, I);
    if (I.relief && I.relief.list) X.rlPre = YS.reliefPre(I, F, CK, DU, D);
    var o = calc0(I); if (o.err) return o;
    if (X.mix && X.mix.ratio === 0 && X.mix.houseArea > X.mix.otherArea && X.mix.otherArea > 0 && o.res && !(o.res.nt && o.res.nt.ok)) {
      var hvM = !!(o.res.heavy && o.res.heavy.on), nM = (o.multi || o.res).total || 0;
      I._mix = Object.assign({}, X.mix, { ratio: 1 - X.mix.pct / 100, heavySplit: hvM, ntSplit: !hvM }); Ib._mix = I._mix; X.mix = I._mix;
      var oMx = calc0(I); if (!oMx.err) { o = oMx;
        F = F.filter(function (x) { return !/^겸용주택 : 주택 연면적 > 주택 외 → 전부 주택/.test(String(x)); });
        if (hvM) F.push('겸용주택 다주택 중과 : 주택 연면적이 더 커도 주택 외 부분 ' + (I._mix.ratio * 100).toFixed(2) + '%는 중과 안 함 → 주택 외 건물·부수토지로 따로 일반세율(서면-2021-법규재산-8237, 2023.02.15.) · 주택 부분만 중과');
        else { F.push('✓ 겸용주택 1세대1주택 비과세 미해당 : 주택 외 부분 ' + (I._mix.ratio * 100).toFixed(2) + '%는 주택 외 건물·부수토지로 구분 계산 — 「전부 주택」 의제(소득세법 시행령 §154③ 본문)는 법 §89①3호 비과세 적용 시 한정 문언, 실제 안분 = 기준시가·감정가액 비율');
          var nS = (o.multi || o.res).total || 0; if (nS !== nM) DU.push('⚠ 겸용주택 세율·공제율 : 주택, 주택 외 구분 ' + won0(nS) + '(채택 · 시행령 §154③ 문언) / 전부 주택으로 보는 경우 ' + won0(nM) + ' — 단기세율·공제율에 관한 직접 해석 미확인 [확인 필요]'); }
    }
    }
    if (I.lossIn && o.res && o.res.income > 0) { var LC = YS.lossCut(I.lossIn, o.res.income); if (LC > 0) { var oL = calc0(Object.assign({}, I, { _incCut: LC })); if (!oL.err) { o = oL; F.push('양도차손 통산(소득세법 §102② · 시행령 §167의2①) : 같은 군 차손 ' + won0(+I.lossIn.loss) + ' 중 이 자산 몫 ' + won0(LC) + ' 뺌 — ' + (I.lossIn.thisSame ? '같은 세율 자산 먼저(1호), 같은 세율 자산끼리 소득금액 비율' : '같은 세율 자산 ' + won0(+I.lossIn.sameOthers || 0) + ' 먼저 뺀 나머지를 다른 세율 자산 소득금액 비율로(2호)') + ' · 감면소득 섞이면 비율 안분(②)'); } } }
    else if (I.lossIn && I.lossIn.fromExempt) F.push('양도차손 통산 안 함 — 차손 자산이 1세대1주택 비과세 주택(비과세 자산 차손은 통산 대상 아님 · 책 584)');
    if (X.rlPre && X.rlPre.some(function (x) { return x.ok && (x.kind === 'lt' || x.kind === 'rate' || x.kind === 'count'); })) YS.reliefBase(X.rlPre, calc0(Ib), o, I, DU, CK);
    YS.b3Post(o, I, F, CK, DU, D, X);   
    o.flags = F.concat(o.flags || []);
    Object.keys(X).forEach(function (k) { if (k !== 'rlPre') o[k] = X[k]; });
    var FO = finish(o, I0, I, CK, DU, D, X);
    if (I0.hx2 && !I0.hx2._bunAlt && (+I0.hx2.bunGap > 0 || +I0.hx2.bunGap21 > 0) && FO.res) {   
      var BA = calc(Object.assign({}, I0, { _noPassed: true, hx2: Object.assign({}, I0.hx2, { _bunAlt: true }) })), tv = function (q) { if (!q || q.err || !q.res) return null; var m = q.multi || q.res; return m.total10 != null ? m.total10 : m.total; };
      var bA = tv(FO), bB = tv(BA);
      if (bA !== bB) (FO.dual = FO.dual || []).push('⚠ 분양권 취득시기 : 분양계약일 기준(대법원 2024두54560, 2026.03.12. · 채택) ' + won0(bA) + ' / 청약당첨일 기준(기획재정부 재산세제과-85, 2022.01.14.) ' + won0(bB) + ' — 추천 = 대법원(분양계약일)');
      else (FO.flags = FO.flags || []).push('분양권 취득시기(분양계약일 · 대법원 2024두54560 / 당첨일 · 재산세제과-85)에 따라 세액 달라지지 않음');
    }
    if (X.outLandIn && FO.outLand && FO.outLand.res) {
      var AL = calc(Object.assign({}, I0, { outLand: null, _noPassed: true })), t10 = function (q) { if (!q || q.err) return null; var m = q.multi || q.res; return m ? (m.total10 != null ? m.total10 : m.total) : null; };
      var vA = t10(FO), vB = t10(AL);
      FO.outLandAlt = { sep: vA, asHouse: vB };
      (FO.flags = FO.flags || []).push('[확인 필요] 주택 부수토지 밖 땅 = 따로 토지로 계산(개별주택가격 산정 대지면적 밖) — 실제로 마당 등 주택과 같이 쓰는 땅이면 서류(사진, 현황측량)로 확인');   
    }
    return FO;
  }
  function finish(o, I0, I, CK, DU, D, X) {
    var r = o.res, F = o.flags || [];
    if (I.relief && r && !r.rd && !o.rd) {
      I._gfA = o.gift ? !!o.gift.apply : undefined; var RL = YS.relief(r, I, F, CK, DU, D), PRE = (X && X.rlPre) || [], rB = r;
      if (!RL && o.multi && !(r.nat > 0)) { var F2 = [];   
        [['main', { res: r, J: I }]].concat(['mixed', 'landX', 'outLand', 'nbArea'].map(function (k) { return [k, o[k]]; })).some(function (z) { var P0 = z[1]; if (!P0 || !P0.res || P0.res.exempt || !(P0.res.income > 0)) return false; RL = YS.relief(Object.assign({}, P0.res, { nat: P0.res.nat || 1 }), Object.assign({}, I, { kind: (P0.J && P0.J.kind) || I.kind }), F2, CK, DU, D); if (RL) { rB = P0.res; RL.fromSplit = z[0]; F2.forEach(function (x) { F.push(String(x).replace(/ — 감면 [\d,]+원\([\s\S]*$/, ' — 요건 충족 · 감면세액 = 합산 산출세액 기준')); }); } return !!RL; });
      }
      if (PRE.length) { RL = RL || { items: [], total: 0, nong: 0 }; RL.items = PRE.concat(RL.items); RL.nong = RL.items.reduce(function (s, x) { return s + (x.nong || 0); }, 0); }
      if (RL && !RL.fromSplit && (RL.total > 0 || RL.exInc || RL.defer || RL.exempt)) { o.relief = RL; if (RL.total > 0) { r.red = RL.total; r.nong = RL.nong; } else if (RL.nong > 0) r.nong = RL.nong;
        if (RL.defer) r.defer = RL.defer; if (RL.exInc) r.exInc = RL.exInc;
        r.efile = I.efile ? Math.min(R.efile, Math.max(0, r.nat - (r.red || 0) - (RL.defer || 0))) : 0; r.natPay = Math.max(0, r.nat - (r.red || 0) - r.efile - (RL.defer || 0));
        var lm = I.relief.locMode || YS.locDefault(I.saleDate); RL.locMode = lm;   
        if (lm === 'same' && RL.total > 0) r.loc = Math.floor(r.loc * (r.nat - r.red) / r.nat);
        else if (lm === 'law' && RL.total > 0) { r.locRed = Math.floor(r.red / 10); r.loc = Math.max(0, r.loc - r.locRed); }
        if (RL.exempt) r.loc = 0;
        r.total = r.natPay + r.loc; o.split = splitPay(r.natPay);
        if (RL.defer > 0 && !RL.exempt) { var dfC = (RL.items || []).reduce(function (s, x) { return s + (x.ok && x.kind === 'defer' && (x.c === '31' || x.c === '32') ? x.defer || 0 : 0); }, 0), dfL = Math.min(r.loc, Math.floor(dfC / 10));
          if (dfL > 0) { r.locDefer = dfL; r.loc -= dfL; r.total = r.natPay + r.loc; F.push('지방소득세 이월과세 ' + won0(dfL) + ' — 양도소득세와 같이 이번 신고에 안 냄(지방세특례제한법 §119, §120, §167의2② · 원문 확인) · 법인이 그 자산을 팔 때 법인지방소득세로 냄'); }
          var dLoc = Math.min(r.loc, Math.floor((RL.defer - dfC) / 10)); if (dLoc > 0) { r.locIfDefer = r.loc - dLoc; DU.push('⚠ 지방소득세(과세이연분) : 지금 계산 = 전액 부과 ' + r.loc.toLocaleString('ko-KR') + '원(합계 ' + r.total.toLocaleString('ko-KR') + '원) / 양도소득세와 함께 이연되면(지방세특례제한법에 과세이연 조문이 따로 있는 경우) ' + (r.loc - dLoc).toLocaleString('ko-KR') + '원(합계 ' + (r.natPay + r.loc - dLoc).toLocaleString('ko-KR') + '원) [확인 필요]'); } }
        F = F.filter(function (x) { return !/^분할납부 가능 : /.test(String(x)); }); if (o.split) F.push('분할납부 가능 : 납부기한 지난 뒤 2개월 안에 ' + o.split.later.toLocaleString('ko-KR') + '원까지(소득세법 §112, 시행령 §175 · 감면·이연 뒤 세액 기준)'); }
      else if (RL) { o.relief = RL; if (RL.nong > 0) r.nong = RL.nong; }
      if (RL && RL.refund) F.push('조특법 §70의2 환급 예정 ' + won0(RL.refund) + '(이번 계산 세액과 별도)');
      if (o.multi && RL && (RL.total > 0 || RL.fromSplit)) {
        var M = o.multi, tI = (RL.items || []).filter(function (x) { return x.ok && x.kind === 'tax' && +x.rate > 0 && +x.part > 0; });
        var own = M.items.filter(function (x, i) { return i === 0 || x.split; }), pI = function (x) { var hs = (YS.RLAW[x.c] || {}).house, ra = rB.income > 0 ? Math.min(1, x.part / rB.income) : 0; return own.reduce(function (s, y, i) { return hs && i > 0 ? s : s + (ra >= 1 ? y.income : Math.floor(y.income * ra)); }, 0); };
        var ownInc = own.reduce(function (s, y) { return s + y.income; }, 0); tI.forEach(function (x) { x.partM = pI(x); });
        var relInc = Math.min(ownInc, tI.reduce(function (s, x) { return s + x.partM; }, 0));
        var nonRel = Math.max(0, (M.sumInc || 0) - relInc), Cm = Math.max(0, (M.sumDed || 0) - nonRel), redM = 0;
        tI.forEach(function (x) { var p = x.partM, Ci = relInc > 0 ? Math.floor(Cm * p / relInc) : 0; x.redMulti = M.sumBase > 0 ? Math.floor(M.nat * Math.max(0, p - Ci) / M.sumBase * x.rate / 100) : 0; if (x.capOwn != null) x.redMulti = Math.min(x.redMulti, x.capOwn); redM += x.redMulti; });
        var cutM = 0; (RL.caps0 || []).forEach(function (k) { var L = Math.max(0, (+k.lim || 0) - (+k.used || 0)), T = tI.filter(function (x) { return (x.g || []).some(function (g) { return k.on.indexOf(g) >= 0; }); }), ov = T.reduce(function (s, x) { return s + x.redMulti; }, 0) - L; if (!(ov > 0)) return; cutM += ov; T.slice().reverse().forEach(function (x) { var d = Math.min(x.redMulti, ov); x.redMulti -= d; ov -= d; }); });
        redM = Math.min(tI.reduce(function (s, x) { return s + x.redMulti; }, 0), M.nat);
        M.red = redM; M.nong = tI.reduce(function (s, x) { return s + (x.nongFree ? 0 : Math.floor((x.redMulti || 0) * 20 / 100)); }, 0);
        M.efile = I.efile ? Math.min(R.efile, Math.max(0, M.nat - redM)) : 0; M.natPay = M.nat - redM - M.efile;
        var lmM = I.relief.locMode || YS.locDefault(I.saleDate), loc0 = Math.floor(M.nat / 10);
        M.locRed = lmM === 'law' ? Math.floor(redM / 10) : 0; M.loc = lmM === 'same' ? (M.nat > 0 ? Math.floor(loc0 * (M.nat - redM) / M.nat) : 0) : Math.max(0, loc0 - M.locRed);
        M.total = M.natPay + M.loc; M.split = splitPay(M.natPay);
        F.push('같은 해 합산 + 감면(§90①) : 합산 산출세액 ' + won0(M.nat) + ' × (감면소득 ' + won0(relInc) + (Cm ? ' − 기본공제 몫 ' + won0(Cm) : '') + ') ÷ 합산 과세표준 ' + won0(M.sumBase) + ' × 감면율 → 감면 ' + won0(redM) + ' · 지방소득세 감면 ' + won0(M.locRed) + ' → 합산 납부 ' + won0(M.total));
        if (tI.some(function (x) { return x.capHit || x.capCut; })) CK.push('같은 해 합산 + 감면 : 감면 종합한도(조특법 §133) = 합산 감면세액 기준 적용' + (cutM ? ', 한도 초과 ' + won0(cutM) + ' 배제' : ''));
        CK.push('같은 해 여러 건 비교과세(§104⑤) : 감면 뒤 세액으로 다시 견주는 것은 합산 산출세액(큰 쪽)에 감면을 뺀 값으로 봄 [확인 필요]');
      } else if (o.multi && RL) CK.push('같은 해 여러 건 + 감면(소득 차감·과세이연·비과세) : 합산 표엔 감면 미반영 [확인 필요]');
    }
    if (o.cost && o.cost.pen114) {
      var keep = o.cost.penMode !== 'drop', add = (r.exempt && !keep) ? 0 : o.cost.pen114;
      var addL = Math.floor(add / 10); r.pen114 = add; r.pen114Loc = addL; r.natPay += add; r.loc = (r.loc || 0) + addL; r.total += add + addL;   
      if (o.multi) { o.multi.pen114 = add; o.multi.pen114Loc = addL; o.multi.natPay += add; o.multi.loc = (o.multi.loc || 0) + addL; o.multi.total += add + addL; if (o.multi.total10 != null) o.multi.total10 = Math.floor(o.multi.natPay / 10) * 10 + Math.floor(o.multi.loc / 10) * 10; }
      if (r.exempt) DU.push('⚠ 환산가액 가산세 + 1세대1주택 비과세 : 「산출세액 없어도 적용」(소득세법 §114의2② 문언) → ' + won0(o.cost.pen114) + ' / 책 872~874 해석 사례 = 비과세분 제외 → 0원 — 기본 = 문언(가산) [확인 필요]');
    }
    if (I.pen && r && !(r.exempt && !(r.pen114 > 0))) {
      var T = o.multi ? o.multi.natPay : r.natPay, TX = r.pen114 || 0;
      var P = YS.penalty(I.pen.locOn ? Object.assign({}, I.pen, { loc: I.pen.loc || (o.multi ? o.multi.loc : r.loc) }) : I.pen, T, I.saleDate, I.kind, TX, I.pen.locOn && !I.pen.loc ? r.pen114Loc || 0 : 0); o.pen = P; P.lines.forEach(function (x) { F.push(x); });
      r.penTotal = P.total; r.payNow = P.payNow;
    }
    if (r) r.totalAll = (r.total || 0) + (r.nong || 0); if (o.multi) o.multi.totalAll = (o.multi.total || 0) + (o.multi.nong || 0);
    if (r && r.total10 == null) r.total10 = Math.floor((r.natPay || 0) / 10) * 10 + Math.floor((r.loc || 0) / 10) * 10;
    if (o.multi && o.multi.total10 == null) o.multi.total10 = Math.floor(o.multi.natPay / 10) * 10 + Math.floor(o.multi.loc / 10) * 10;
    o.flags = F;
    o.steps = YS.steps(o);
    o.defaults = D.concat(YS.defaults(I0, o), YS.b3Defaults(I0));
    var C = YS.classify(F);
    o.checks = C.checks.concat(CK); o.dual = C.dual.concat(DU); o.notes = C.notes;
    return o;
  }
  YS.classify = function (F) {
    var c = { checks: [], dual: [], notes: [] };
    (F || []).forEach(function (x) { x = String(x);
      if (/⚠/.test(x)) c.dual.push(x);
      else if (/원문 확인/.test(x) && !/확인 필요|미대조/.test(x)) c.notes.push(x);   
      else if (/^✓ |^분할납부|^끝수 |^양도소득 기본공제 250만원은|^같은 해 여러 건|^기본공제 250만원은 군별|^예정신고기한|^가산세 합계|^무신고가산세|^과소신고가산세|^납부지연가산세|^지정납부기한|^세율·한시배제|^이 입주권의|^지방소득세 = |^비사업용 토지 세율·장특 연혁|^기준면적 넘는 |^주택 수에서 뺌 |^조정대상지역 날짜 판정|^판정 양도일 의제/.test(x)) c.notes.push(x);
      else c.checks.push(x); });
    return c;
  };
  YS.defaults = function (I0, o) {
    var D = [], k = I0.kind, has = function (x) { return I0[x] !== undefined && I0[x] !== null && I0[x] !== ''; };
    if (!has('exp') && !I0.cost) D.push('필요경비 0원');
    if ((k === 'house' || (k === 'ipju' && I0.rd)) && !has('count')) D.push('주택 수 1채');
    if (k === 'house' && !has('resY') && !has('resM')) D.push('거주기간 0년');
    if (k === 'house' && !has('adjAcq')) D.push('취득 당시 조정대상지역 아님 — 거주 2년 요건 없음');
    if (k === 'house' && !has('adjSale')) D.push('양도 당시 조정대상지역 아님 — 다주택 중과 비해당');
    if (k === 'house' && !has('region')) D.push('소재지 미확인 : 지방 기준시가 3억원 이하, 2주택 기준시가 1억원 이하 중과 제외 판정 미적용');
    if (!has('efile')) D.push('전자신고세액공제 미적용');
    if (!has('reform26')) D.push(lawOn() ? '세법 기준 = ' + lawTag() + ' : 양도일 기준 적용' : '세법 기준 = 현행법(공포 전 기본) : ' + lawTag() + ' 금액 병기');
    var hv = o && o.res && o.res.heavy;   
    if (k === 'house' && hv && (hv.on || hv.grace) && !hv.old && !has('graceEnd')) D.push('중과 한시 배제 종료일 = 2026.5.9.(현행 시행령 §167의10①12의2호 가목)');
    if (I0.pen && !I0.pen.dueD) D.push('가산세 법정기한 = 예정신고기한 ' + (o.pen ? o.pen.dueD : '') + '(소득세법 §105①)');
    if (I0.relief && !I0.relief.prior4y) D.push('직전 4개 과세기간 감면세액 0원');
    if (I0.sp && I0.sp.type === 't2' && !I0.sp.rule) D.push('일시적 2주택 기간 = 현행 시행령 §155①');
    if (I0.sp && I0.sp.type === 't2' && !I0.sp.oldAcq) D.push('종전주택 취득일 = 양도 주택 취득일');
    if (I0.mix && I0.mix.on && (I0.mix.houseValPct == null || I0.mix.houseValPct === '')) D.push('겸용주택 주택 부분 가액 비율 = 연면적 비율');
    return D;
  };
  YS.ltName = function (o) {
    var r = o && o.res, I = (o && o.I) || {}; if (!r || !(I.saleDate >= '2028-01-01') || !rf(I)) return '장기보유특별공제';
    if (I.kind === 'house') return '장기거주 소득공제';
    if (I.kind === 'ipju') { var P = (r.lt && r.lt.parts) || [], a = P.some(function (x) { return x.reform; }), b = P.some(function (x) { return !x.reform && x.pct; }); return a && b ? '장기거주, 장기보유 소득공제' : b ? '장기보유 소득공제' : '장기거주 소득공제'; }
    return '장기보유 소득공제';
  };
  YS.steps = function (o) {
    var r = o.res, S = []; if (!r) return S;
    var add = function (label, value, note) { S.push({ label: label, value: value, note: note || '' }); };
    var P = r.parts;
    if (r.rd && P) {   
      add('양도가액', P.sale != null ? P.sale : r.sale);
      if (P.preGain != null) { add('관리처분계획인가 전 차익', P.preGain, '§166①'); add('인가 후 차익', P.postGain); }
      add('양도차익', P.gain);
    } else {
      add('양도가액', o.I.sale, o.cost && o.cost.mode === 'std' ? '양도 당시 기준시가 · §100①' : '실지거래가액 · 소득세법 §96');
      add('취득가액', -(r.acq || 0), o.cost ? ({ real: '실지거래가액', trade: '매매사례가액', appr: '감정가액', conv: '환산취득가액 · 시행령 §176의2②', std: '취득 당시 기준시가' }[o.cost.mode] || '') + (o.cost.depr ? ' · 감가상각비 차감 §97③' : '') : (r.label === '이월과세(증여자 취득 기준)' ? '증여자 취득가액 · §97의2①1호' : '실지거래가액 · §97①1호'));
      add('필요경비', -(r.exp || 0), o.cost && o.cost.deemed != null && o.cost.mode !== 'real' ? '개산공제 등 · §97②2호, 시행령 §163⑥' : '자본적지출, 양도비 · §97');
      add('양도차익', Math.max(0, r.gain || 0));
    }
    if (r.loss) { add('양도차손 — 세액 없음', 0); return S; }
    if (r.exempt) { add('1세대1주택 비과세', 0, '12억원 이하 · §89①'); if (r.pen114) { add('환산가액 가산세', r.pen114, '§114의2'); add('환산가액 가산세 지방소득세 몫', r.pen114Loc || 0, '지방세법 §103의9②'); } return S; }
    if (r.hi) add('과세 양도차익(12억원 초과분 안분)', r.taxGain, '시행령 §160①');
    add(YS.ltName(o) + (r.lt && r.lt.pct != null ? ' ' + r.lt.pct + '%' : ''), -((r.lt && r.lt.amt) || 0), (r.lt && r.lt.why) || '§95②');
    add('양도소득금액', r.income);
    if (r.exInc) add('감면소득(과세대상소득금액에서 뺌)', -r.exInc, o.relief ? o.relief.items.filter(function (x) { return x.kind === 'inc' && x.ok; }).map(function (x) { return x.law; }).join(', ') : '조특법');
    add('기본공제', -(r.ded || 0), r.bdReform && r.ded > R.basicDed ? '§103① 단서 · 장기거주주택' : '§103①');
    add('과세표준', r.base);
    if (r.rate) add('세율', r.rate.pct, r.rate.n + (r.rate.flat ? '' : ' · 누진공제 ' + won0(r.rate.dedAmt)) + ' (값 = %)');
    add('산출세액', r.nat);
    if (r.red) add('감면세액', -r.red, o.relief ? o.relief.items.filter(function (x) { return x.red && (!x.kind || x.kind === 'tax' || x.kind === 'exempt'); }).map(function (x) { return x.law; }).join(', ') : '조특법 §77');
    if (r.defer) add('과세이연·분할납부(이번 신고에 안 냄)', -r.defer, o.relief ? o.relief.items.filter(function (x) { return x.kind === 'defer' && x.ok; }).map(function (x) { return x.law; }).join(', ') : '조특법');
    if (r.efile) add('전자신고세액공제', -r.efile, '조특법 §104의8①');
    if (r.pen114) add('환산가액 가산세', r.pen114, '소득세법 §114의2');
    add('양도소득세', r.natPay);
    add('지방소득세', r.loc, '지방세법 §103의3' + (r.pen114Loc ? ' · 환산가액 가산세 몫 ' + won0(r.pen114Loc) + ' 넣음(§103의9②)' : ''));
    add('합계(양도소득세 + 지방소득세)', r.total);
    add('납부할 세액(각 10원 미만 버림)', r.total10, '국고금 관리법 §47①');
    if (r.nong) { add('농어촌특별세', r.nong, '감면세액 × 20% · 농특세법 §5①1호'); add('합계(양도소득세 + 지방소득세 + 농어촌특별세)', (r.total || 0) + r.nong); }
    if (o.relief && o.relief.refund) add('조특법 §70의2 환급(별도)', o.relief.refund, '공사 양도 때 낸 양도소득세');
    if (o.pen) { add('가산세', o.pen.total, '국기법 §47의2~4'); add('더 낼 국세(가산세 포함, 기납부 차감)', o.pen.payNow); }
    return S;
  };
  return { R: R, calc: calc, calc0: calc0, ys: YS, help: function () { return YS.HELP; }, one: one, multi: multi, altK: altK, splitPay: splitPay, tableFor: tableFor, ltRate: ltRate, taxOf: taxOf, fullYears: fullYears, addY: addY, span: span, heavyInfo: heavyInfo,
    ltRateAt: ltRateAt, ltReform: ltReform, cvHold: cvHold, y26on: y26on, hiAt: hiAt, heavyCount: heavyCount, bk: BK, rd: RD, redevCalc: redevCalc, calcCore: calcCore, rf: rf, lawOn: lawOn, lawTag: lawTag };
})();
HTX.t10 = function (r) { if (!r) return 0; var f = function (v) { return Math.floor((+v || 0) / 10 + 1e-9) * 10; }; return (r.total10 != null ? +r.total10 : r.natPay != null && r.loc != null ? f(r.natPay) + f(r.loc) : f(r.total)) + f(r.nong); };
if (typeof module !== 'undefined') module.exports = HTX;
;
/* ==== 사본 : chwideuk.html (기존 계산기를 못 읽을 때만 씀) ==== */
var ACQ = (function () {
  var P = 1000;                      
  var R = {
    base: 2 * P,                     
    lo: 600000000, hi: 900000000,    
    giftHeavy: 300000000,            
    luxStd: 900000000,               
    lowCap: 100000000, lowNon: 200000000, 
    reliefMax: 1200000000,           
    firstCut: 2000000, firstSmall: 3000000, firstEnd: '2028-12-31',
    firstSmallArea: 60, firstSmallCap: 600000000, firstSmallNon: 300000000,   
    firstFrom: '2020-07-10', firstNowFrom: '2022-06-21', firstSmallFrom: '2025-01-01',
    lawAsOf: '2026-01-01',           
    birthCut: 5000000, birthEnd: '2028-12-31', birthFrom: '2024-01-01',
    minTax: 2000000, minPct: 85,     
    ordMax: 25, capLaw: 750000, capOrd: 1500000, 
    sNpo: 2.8 * 1000, sSplit: 2.3 * 1000,
    farmRedPct: 50, farmRedEnd: '2026-12-31',
    exDateEnd: '2026-12-31',          
    nongArea: 85,                    
    nongAreaRural: 100,              
    lowStdMax: 100000000,            
    undueAmt: 300000000, undueRate: 5, undueFrom: '2023-01-01',   
    famAmt: 300000000, famRate: 30, famFrom: '2026-01-01',  
    selfFrom: '2024-01-10', selfTo: '2027-12-31', selfUnsoldTo: '2025-12-31', 
    penNo: 20, penNoFraud: 40, penUnder: 10, penUnderFraud: 40, 
    penDay: 22, penDayD: 100000, penCap: 75, 
    penSell: 80,                     
    holFixed: ['01-01', '03-01', '05-05', '06-06', '08-15', '10-03', '10-09', '12-25'], 
    holNew: ['05-01', '07-17'], holNewFrom: '2026-05-11', 
    holSub: ['03-01', '05-05', '08-15', '10-03', '10-09', '12-25'], 
    holSubNew: ['05-01', '07-17'],   
    holSubFrom: { '05-05': '2013-11-05', '03-01': '2021-08-04', '08-15': '2021-08-04', '10-03': '2021-08-04', '10-09': '2021-08-04', '12-25': '2023-05-04' },   
    cut10: 10,                       
    hLo: 1 * P, hHi: 3 * P,          
    hrDiv: 300000000, hrSub: 3,      
    sBuy: 4 * P, sBuyFarm: 3 * P,    
    sGift: 3.5 * P,                  
    sInh: 2.8 * P, sInhFarm: 2.3 * P, 
    sNew: 2.8 * P,                   
    heavyStd: 4 * P,                 
    h8Add: 4 * P, h12Add: 8 * P,     
    luxAdd: 8 * P,                   
    hqAdd: 4 * P,                    
    estSub: 4 * P, metroMul: 3,      
    nongStd: 2 * P,                  
    majMin: 50, majQ: 6 * P, majL: 10 * P, majNong: 10                   
  };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function lastDay(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function addDays(s, n) { var t = new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10) + n)); return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }
  function dow(s) { return new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))).getUTCDay(); }
  var HOL_TBL = ',' + '2024-01-01,2024-02-09,2024-02-12,2024-03-01,2024-04-10,2024-05-06,2024-05-15,2024-06-06,2024-08-15,2024-09-16,2024-09-17,2024-09-18,2024-10-01,2024-10-03,2024-10-09,2024-12-25,2025-01-01,2025-01-27,2025-01-28,2025-01-29,2025-01-30,2025-03-03,2025-05-05,2025-05-06,2025-06-03,2025-06-06,2025-08-15,2025-10-03,2025-10-06,2025-10-07,2025-10-08,2025-10-09,2025-12-25,2026-01-01,2026-02-16,2026-02-17,2026-02-18,2026-03-02,2026-05-05,2026-05-25,2026-06-03,2026-07-17,2026-08-17,2026-09-24,2026-09-25,2026-10-05,2026-10-09,2026-12-25,2027-01-01,2027-02-08,2027-02-09,2027-03-01,2027-05-03,2027-05-05,2027-05-13,2027-07-19,2027-08-16,2027-09-14,2027-09-15,2027-09-16,2027-10-04,2027-10-11,2027-12-27,2028-01-26,2028-01-27,2028-01-28,2028-04-12,2028-05-02,2028-10-02,2028-10-03,2028-10-04,2028-10-05' + ',';
  function isHol(s, extra) {
    var md = s.slice(5), w = dow(s);
    if (w === 0 || w === 6) return true;
    if (md === '05-01') return true;
    if (HOL_TBL.indexOf(',' + s + ',') >= 0) return true;
    if ((extra || []).indexOf(s) >= 0) return true;
    if (R.holFixed.indexOf(md) >= 0) return true;
    if (s >= R.holNewFrom && R.holNew.indexOf(md) >= 0) return true;
    {   
      for (var k = 1; k <= 3; k++) { var h = addDays(s, -k), hw = dow(h), hm = h.slice(5);
        if (((R.holSub.indexOf(hm) >= 0 && h >= (R.holSubFrom[hm] || '0000')) || (h >= R.holNewFrom && R.holSubNew.indexOf(hm) >= 0)) && (hw === 0 || hw === 6)) {
          var d = addDays(h, 1); while (dow(d) === 0 || dow(d) === 6 || R.holFixed.indexOf(d.slice(5)) >= 0 || (d >= R.holNewFrom && R.holNew.indexOf(d.slice(5)) >= 0)) d = addDays(d, 1);
          if (d === s) return true; } }
    }
    return false;
  }
  function nextBiz(s, extra) { var d = s, n = 0; while (isHol(d, extra) && n < 15) { d = addDays(d, 1); n++; } return d; }
  function floor10(v) { return Math.floor(Math.round(v) / R.cut10) * R.cut10; }
  var T2_FROM = '2026-10-01', T2_PRE = '2026-08-26';
  function dotD(d) { return d.slice(0, 4) + '.' + (+d.slice(5, 7)) + '.' + (+d.slice(8, 10)); }
  function t2Years(I) {
    var d = String(I.date || ''), old = (d && d < T2_FROM) || !!I.pre826;
    var o = { years: (I.prevAdj && !old) ? 2 : 3, old: old, why: '' };
    if (I.prevAdj && old) o.why = '처분 기한 종전 3년 — ' + (I.pre826 ? dotD(T2_PRE) + '. 이전 매매(분양)계약·계약금 지급' : '신규 주택 취득일 ' + dotD(T2_FROM) + '. 전') + '(대통령령 제36736호 부칙 §2)';
    else if (I.prevAdj && !old) o.why = '처분 기한 2년(영 §28의5① · 2026.10.1. 개정) — ' + dotD(T2_PRE) + '. 이전 매매(분양)계약·계약금 지급이 증명되면 종전 3년(부칙 §2②)';
    return o;
  }
  function addY(s, n) { var y = +s.slice(0, 4) + n, m = +s.slice(5, 7), d = +s.slice(8, 10); return ymd(y, m, Math.min(d, lastDay(y, m))); }
  function monthEndPlus(s, k) { 
    var y = +s.slice(0, 4), m = +s.slice(5, 7) + k; y += Math.floor((m - 1) / 12); m = ((m - 1) % 12) + 1; return ymd(y, m, lastDay(y, m));
  }
  function mulDiv(a, b, c) { return Number(BigInt(Math.round(a)) * BigInt(Math.round(b)) / BigInt(c)); } 
  function won0(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  function pct(r) { var s = (r / P).toFixed(3).replace(/0+$/, '').replace(/\.$/, ''); return s + '%'; }
  function houseRate(v) {
    if (v <= R.lo) return R.hLo;
    if (v > R.hi) return R.hHi;
    var N = 2 * v - R.hrSub * R.hrDiv, D = R.hrDiv / 100;          
    return Math.floor((2 * N + D) / (2 * D)) * 10;   
  }
  function exCheck(I) {
    var k = I.ex, ok = true, why = '';
    if (k === 'low') { var lim = I.cap || (I.date && I.date < '2025-01-02') ? R.lowCap : R.lowNon; ok = I.std > 0 && I.std <= lim; why = ok ? '' : '시가표준액 ' + (lim === R.lowCap ? '1억원' : '2억원') + ' 이하 아님(시가표준액 입력 확인)'; }
    if (k === 'unsold') { ok = !I.cap && I.area <= 85 && I.price <= 600000000 && I.date >= '2026-01-01' && I.date <= '2026-12-31'; why = ok ? '' : '수도권 밖, 85㎡ 이하, 6억원 이하, 2026.1.1.~12.31. 취득 요건 중 미충족 항목 있음'; }
    if (k === 'popRent') { ok = I.date >= '2026-01-01' && I.date <= '2026-12-31'; why = ok ? '' : '2026.1.1.~12.31. 취득분만'; }
    return { ok: ok, why: why };
  }
  function selfCheck(I) {
    var k = I.selfEx, ok = true, w = [];
    if (k === 'newSmall' || k === 'oldSmall') {
      if (!(I.date >= R.selfFrom && I.date <= R.selfTo)) { ok = false; w.push('2024.1.10.~2027.12.31. 유상승계취득 아님'); }
      if (!(I.area > 0 && I.area <= 60)) { ok = false; w.push('전용 60㎡ 이하 아님(면적 입력 확인)'); }
      var cap = I.cap === false ? 300000000 : 600000000;
      if (!(I.price <= cap)) { ok = false; w.push('취득당시가액 ' + (I.cap === false ? '3억원' : '6억원(수도권)') + ' 이하 아님'); }
    } else if (k === 'unsold') {
      if (!(I.date >= R.selfFrom && I.date <= R.selfUnsoldTo)) { ok = false; w.push('2024.1.10.~2025.12.31. 최초 유상승계취득 아님'); }
      if (I.cap !== false) { ok = false; w.push('수도권 밖 아님'); }
      if (!(I.area > 0 && I.area <= 85)) { ok = false; w.push('전용 85㎡ 이하 아님'); }
      if (!(I.price <= 600000000)) { ok = false; w.push('취득당시가액 6억원 이하 아님'); }
    } else return null;
    var n = { newSmall: '신축 소형주택(다가구·연립·다세대·도시형, 영 §28의4②1호)', oldSmall: '소형 기축주택 + 60일 이내 임대등록(영 §28의4②2호)', unsold: '지방 준공 후 미분양 아파트(영 §28의4②3호)' }[k];
    return { ok: ok, why: w, n: n };
  }
  var HXN = { inh: '상속 5년 이내(영 §28의4⑥3호)', low: '시가표준액 1억원(수도권 밖 2억원) 이하 주택(⑥1호가목, 정비구역 등 제외)', uns: '지방 준공 후 미분양 아파트(2024.1.10.~2026.12.31. 취득분, ⑥1호바목, 7호)', off: '시가표준액 1억원 이하 오피스텔(⑥4호)', land: '시가표준액 1억원 이하 부속토지만(⑥5호)',
    small: '2024.1.10.~ 소형 신축·기축, 신축 오피스텔 등(⑥7~9호)', etc: '그 밖(가정어린이집·노인복지·사원임대·주택건설사업자 신축 보유·혼인 전 주택 등 ⑥1·2·6호)' };
  function major(Iin) {
    var I = JSON.parse(JSON.stringify(Iin)), err = [], why = [], dual = [], dflt = [], flags0 = [];
    ['price', 'stkQ', 'stkL'].forEach(function (k) { I[k] = Math.max(0, Math.round(+I[k] || 0)); });
    var pn = function (k) { var v = I[k]; return v === '' || v == null || !isFinite(+v) ? null : +v; }, A = pn('stkA'), B = pn('stkB') || 0, M = pn('stkM') || 0;
    if (!(I.price > 0)) err.push('해당 법인이 보유한 부동산, 차량 등의 장부가액 합계 입력 필요');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(I.date || '')) err.push('취득일 입력 필요');
    if (A == null) err.push('취득 후 지분(본인 + 특수관계인, %) 입력 필요');
    if ([A || 0, B, M].some(function (x) { return x < 0 || x > 100; })) err.push('지분은 0 이상 100 이하');
    if (err.length) return { err: err };
    var q = Math.min(I.stkQ, I.price), l = Math.min(I.stkL, I.price - q);
    if (q + l < I.stkQ + I.stkL) dflt.push('중과 자산 장부가액 합계가 전체 장부가액보다 큼 → 전체 장부가액을 한도로 계산');
    var rd = function (x) { return Math.round(x * 1e6) / 1e6; }, pct0 = 0, kind = '', L1 = '지방세법 시행령 §11';
    if (I.stkSrc === 'found') { kind = 'found'; why.push('법인 설립 시 발행 주식 취득으로 과점주주 → 취득으로 보지 않음(§7⑤) · 이후 지분 증가분은 과세'); }
    else if (I.stkSrc === 'cut') { kind = 'cut'; why.push('감자, 자기주식 취득에 따른 지분율 상승 → 주식 취득에 해당하지 않아 과세 제외(§7⑤ 「주식 또는 지분을 취득함으로써」)'); }
    else if (!(A > R.majMin)) { kind = 'none'; why.push('취득 후 지분 ' + A + '% ≤ 50% → 과점주주 아님(지방세기본법 §46 2호) → 과세 제외'); }
    else if (B > R.majMin) { var top = Math.max(B, M); kind = 'more'; pct0 = rd(Math.max(0, A - top));
      why.push('기존 과점주주 → 증가 지분만 과세 : ' + A + '% − ' + top + '%' + (top > B ? '(종전 최고 비율)' : '') + ' = ' + pct0 + '%' + (pct0 ? '' : ' → 종전 비율 대비 증가 없음, 과세 제외') + '(' + L1 + '②)'); }
    else if (M > R.majMin && B > 0) { kind = 'again'; pct0 = rd(Math.max(0, A - M));
      why.push('종전 과점주주가 지분율 50% 이하로 하락 후 재차 과점주주 → 종전 비율 초과분만 과세 : ' + A + '% − ' + M + '% = ' + pct0 + '%(' + L1 + '③)'); }
    else { kind = 'first'; pct0 = A; why.push('최초 과점주주 → 보유 지분 전부 취득 의제 : ' + A + '%(' + L1 + '①)' + (M > R.majMin ? ' · 주식 전부 양도 후 재차 과점주주가 된 경우 동일(법제처 16-0196)' : '')); }
    var tx = function (pc) { var pm = Math.round(pc * 1e6), f = function (v) { return mulDiv(v, pm, 1e8); }, b = f(I.price), bq = f(q), bl = f(l), b0 = b - bq - bl;
      var t0 = mulDiv(b0, R.base, 100 * P), tq = mulDiv(bq, R.majQ, 100 * P), tl = mulDiv(bl, R.majL, 100 * P), a = t0 + tq + tl, n = mulDiv(a, R.majNong, 100); return { base: b, b0: b0, bq: bq, bl: bl, t0: t0, tq: tq, tl: tl, acq: a, nong: n, total: a + n }; };
    var T = tx(pct0), acq0 = T.acq, ex17 = T.base > 0 && T.base <= 500000;
    if (T.bq > 0) why.push('본점 사업용 신축·증축, 공장 신설·증설분(§13①) = 중과기준세율 2% × 3 = 6%(§15② 단서)');
    if (T.bl > 0) why.push('골프장, 고급주택, 고급오락장, 고급선박(§13⑤) = 중과기준세율 2% × 5 = 10%(§15② 단서)');
    if (kind === 'first' && M > R.majMin) { var T2 = tx(rd(Math.max(0, A - M))); dual.push('주식 전부 양도 후 재차 과점주주 : 지분 전부 ' + A + '% 과세 ' + won0(T.total) + '(본값 · 법제처 16-0196 「주주가 아닌 자가 된 경우는 영 §11③ 아님」) / 영 §11③을 적용해 종전 비율 ' + M + '%보다 증가분만 과세하면 ' + won0(T2.total)); }
    if (ex17) dflt.push('취득가액 50만원 이하 → 취득세 면세점(지방세법 §17①)');
    var acq = ex17 ? 0 : acq0, nong = ex17 ? 0 : T.nong, rate = T.base > 0 ? acq0 / T.base * 100 * P : R.base, nRate = rate * R.majNong / 100;
    var dueRaw = addDays(I.date, 60), due = nextBiz(dueRaw, I.holidays), dueWhy = '취득일(과점주주가 된 날, 지분이 늘어난 날)부터 60일' + (due !== dueRaw ? ' · 그 날(' + dueRaw + ')이 토·일·공휴일 → 다음 날(지방세기본법 §24①)' : '');
    I.share = 100;
    var o = { I: I, base: T.base, S: R.base, rate: rate, eRate: 0, nRate: nRate, nongEx: '', mode: 'std', sp15: false, lux: false, metro: '', acq0: acq0, acq: acq, edu: 0, nong: nong, nongT: nong, total: acq + nong, red: null, why: why, cnt: null, t2: null, exr: null,
      sumRate: rate + nRate, due: due, dueWhy: dueWhy, dueRaw: dueRaw, acq10: floor10(acq), edu10: 0, nong10: floor10(nong), exempt17: ex17, baseSrc: 'book', lowStd: false, cntX: null, famGift: false, dual: dual, defaults: dflt, notes: [],
      major: { kind: kind, before: B, after: A, top: M, pct: pct0, q: q, l: l, b0: T.b0, bq: T.bq, bl: T.bl, t0: T.t0, tq: T.tq, tl: T.tl } };
    o.total10 = o.acq10 + o.nong10;
    if (I.pen && !Iin._sub) o.pen = penalty(I.pen, o);
    var S = [], add = function (id, n, v, law, s) { S.push({ id: id, n: n, v: v, law: law || '', s: s || '' }); }, heavy = T.bq > 0 || T.bl > 0;
    add('maj', '과세 지분', pct0 + '%', '§7⑤, 영 §11', { first: '최초 과점주주 = 지분 전부', more: '증가 지분', again: '재차 과점주주 = 종전 비율 초과분', none: '50% 이하', found: '설립 시 주식', cut: '취득 아님' }[kind]);
    add('base', '과세표준', T.base, '§10의6④', '해당 법인의 취득세 과세대상 자산 장부가액 ' + won0(I.price) + ' × ' + pct0 + '%');
    if (heavy) add('majh', '중과 자산 상당액', T.bq + T.bl, '§15② 단서', [T.bq ? '6% 상당액 ' + won0(T.bq) : '', T.bl ? '10% 상당액 ' + won0(T.bl) : ''].filter(Boolean).join(' · '));
    add('rate', '적용 세율(취득세)', heavy ? '2%' + (T.bq ? ', 6%' : '') + (T.bl ? ', 10%' : '') : pct(R.base), '§15②3호', '중과기준세율 · 합계 ' + pct(o.sumRate) + '(농특세 포함)');
    add('acq', '취득세', acq, '§15②3호', heavy ? won0(T.t0) + (T.bq ? ' + ' + won0(T.tq) : '') + (T.bl ? ' + ' + won0(T.tl) : '') : '');
    add('edu', '지방교육세', 0, '§151①1호 괄호', '§15②에 해당하는 취득은 없음');
    add('nong', '농어촌특별세', nong, '농특세법 §5①6호, ⑤', '취득세의 10%');
    add('total', '납부할 세액', o.total, '', '취득세 + 농특세');
    if (o.total10 !== o.total) add('total10', '납부할 세액(세목별 10원 미만 절사)', o.total10, '국고금 관리법 §47①, 지방세기본법 §59', '취득세 ' + won0(o.acq10) + ' + 농특세 ' + won0(o.nong10));
    add('due', '신고·납부 기한', o.due, '§20①' + (due !== dueRaw ? ', 지방세기본법 §24①' : ''), dueWhy);
    if (o.pen && !o.pen.err) add('pen', '가산세', o.pen.total, '지방세기본법 §53, §55', '가산세 포함 ' + won0(o.pen.payNow));
    o.steps = S;
    var f = flags0;
    if (I.date < R.lawAsOf) f.push('취득일 ' + I.date.replace(/-/g, '.') + ' : 2026년 현행 규정으로 계산 · 영 §11의 「종전 최고 비율」은 종전 법에서 5년 이내만 봄 [확인 필요]');
    var tdy = I.today || (function () { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); })();
    if (o.total > 0 && o.due < tdy && !o.pen) f.push('신고·납부 기한 ' + o.due.replace(/-/g, '.') + '.경과 → 무신고, 납부지연 가산세 대상(지방세기본법 §53, §55) · 신고·납부일 입력 시 가산세 계산');
    f.push('장부가액 = 취득일 현재 결산서, 장부의 취득세 과세대상 자산만(부동산, 차량, 기계장비, 항공기, 선박, 입목, 광업권·어업권·양식업권, 골프·콘도·승마·종합체육시설·요트 회원권 · 신탁한 부동산 포함, 감가상각누계액 차감 후 금액) · 예금, 재고, 매출채권 제외(§7①⑤, §10의6④)');
    f.push('지분 = 본인 + 특수관계인 합계가 50% 초과 + 권리를 실질로 행사(지방세기본법 §46 2호, 지방세법 시행령 §10의2) · 특수관계인 간 거래로 합계 비율이 동일하면 비율 변동이 없어 과세 제외');
    f.push('주권상장법인(지방세기본법 §46, 시행령 §24의 증권시장)은 과세 제외 · 지주회사 설립·전환 등 과점주주 취득세 면제(지특법 §57의2⑤)는 계산에 없음 [확인 필요]');
    f.push('§15② 단서의 중과는 §13①(본점, 공장)과 §13⑤(사치성 재산)만 · 대도시 법인 중과(§13②), 다주택·법인 주택 중과(§13의2)는 과점주주 취득에 미적용');
    if (kind === 'more' || kind === 'again') f.push('종전 비율 = ' + (kind === 'again' ? '종전에 과점주주가 된 당시의 비율(영 §11③) · 그 뒤 더 높았으면 그 최고 비율(영 §11②)과 다를 수 있음 → 주주명부로 확인 [확인 필요]' : '종전 최고 비율(영 §11② 단서) · 주주명부로 확인'));
    if (o.total > 0) f.push('자산이 여러 시·군·구에 있으면 자산이 있는 곳마다 구분하여 신고 · 과점주주끼리 연대해 낼 의무(§7⑤ 후단, 지방세기본법 §44)');
    if (o.pen && !o.pen.err) f.push('가산세 : 고지 후 3%·월 0.66%(§55①3·4호), 정당한 사유 감면(§57①)은 미반영 [확인 필요] · 농특세 납부지연 = 국세기본법 §47의4');
    if (o.total10 !== o.total) f.push('납부세액 = 세목별 10원 미만 절사 ' + won0(o.total10) + '(국고금 관리법 §47①, 지방세기본법 §59) · 원 단위 합계 ' + won0(o.total));
    o.flags = f;
    return o;
  }
  var RLF = {
    unsold: { n: '지방 준공 후 미분양 아파트 감면(지특법 §33의3④⑤)', law: '지특법 §33의3④', pct: 25, ord: 1, cause: ['buy'] },
    rent: { n: '임대사업자 임대주택 감면(지특법 §31의3②1호)', law: '지특법 §31의3②1호, §177의2①', pct: 100, min: 1, nong0: 1, cause: ['buy'] },
    rent50: { n: '장기임대주택 20호 이상 감면(지특법 §31의3②2호)', law: '지특법 §31의3②2호', pct: 50, nong0: 1, cause: ['buy'] },
    poor: { n: '서민주택 감면(지특법 §33②)', law: '지특법 §33②', pct: 100, nong0: 1, cause: ['buy'] },
    depop: { n: '인구감소지역 등 주택 감면(지특법 §75의5④)', law: '지특법 §75의5④', pct: 25, ord: 1, cap: 1, cause: ['buy', 'new'] },
    vacant: { n: '빈집 철거 후 신축 감면(지특법 §75의6①)', law: '지특법 §75의6①', pct: 25, ord: 1, cap: 1, cause: ['new'] }
  };
  function rlfCheck(I, c, corp, cnt) {
    var w = [], k = I.relief, D = I.date || '', lim = I.cap ? 600000000 : 300000000, lt = I.cap ? '수도권 6억원' : '수도권 밖 3억원';
    if (RLF[k].cause.indexOf(c) < 0) w.push('대상 취득 원인 아님(' + (k === 'vacant' ? '신축' : k === 'depop' ? '유상거래, 신축' : '유상거래') + '만 해당)');
    if (I.burden) w.push('부담부증여 제외');
    if (k === 'unsold') { if (corp) w.push('법인 취득 제외'); if (I.cap) w.push('수도권 외 지역 아님'); if (!(I.area > 0 && I.area <= 85)) w.push('전용면적 85㎡ 이하 아님'); if (I.price > 600000000) w.push('취득당시가액 6억원 초과'); if (D < '2026-01-01' || D > '2026-12-31') w.push('2026.1.1.~2026.12.31. 취득 아님'); }
    if (k === 'rent' || k === 'rent50') { if (I.price > lim) w.push('취득당시가액 ' + lt + ' 초과'); if (D > '2027-12-31') w.push('2027.12.31. 후 취득'); if (k === 'rent' && !(I.area > 0 && I.area <= 60)) w.push('전용면적 60㎡ 이하 아님'); if (k === 'rent50' && !(I.area > 60 && I.area <= 85)) w.push('전용면적 60㎡ 초과 85㎡ 이하 아님'); }
    if (k === 'poor') { if (corp) w.push('법인 취득 제외'); if (!(I.area > 0 && I.area <= 40)) w.push('전용면적 40㎡ 이하 아님'); if (I.price >= 100000000) w.push('취득가액 1억원 미만 아님'); if (cnt > 1 && !I.poor60) w.push('1가구 1주택 아님(주택 수 ' + cnt + ', 취득일부터 60일 이내 종전 주택 매각(증여 제외) 시 1가구 1주택 간주)'); if (D > '2027-12-31') w.push('2027.12.31. 후 취득'); }
    if (k === 'depop') { if (corp) w.push('법인 취득 제외'); if (cnt > 2) w.push('무주택자 또는 1가구 1주택 소유자 아님'); if (D < '2025-01-01' || D > '2028-12-31') w.push('2025.1.1.~2028.12.31. 취득 아님'); }
    if (k === 'vacant') { if (D < '2026-01-01' || D > '2028-12-31') w.push('2026.1.1.~2028.12.31. 취득 아님'); }
    return w;
  }
  function calc(Iin) {
    if (Iin && Iin.kind === 'stk') return major(Iin);
    if (Iin && Iin.reliefs && Iin.reliefs.length) {   
      var RL = Iin.reliefs.filter(function (k, i, a) { return k && a.indexOf(k) === i; }), best = null, cmp = [];
      RL.forEach(function (k) { var q = calc(Object.assign({}, Iin, { reliefs: null, relief: k })); if (q.err) { best = best || q; return; } var ok = !!(q.red && q.red.ok); cmp.push({ k: k, n: q.red ? q.red.n : k, ok: ok, amt: ok ? q.red.amt : 0, total: q.total }); if (!best || best.err || q.total < best.total || (q.total === best.total && ok && !(best.red && best.red.ok))) best = q; });
      if (best && !best.err && cmp.length > 1) { best.reliefCmp = cmp; best.notes = (best.notes || []).concat('감면 중복 적용 배제(지특법 §180) : ' + cmp.map(function (x) { return x.n + ' ' + (x.ok ? won0(x.amt) : '요건 미달'); }).join(' / ') + ' → ' + (best.red && best.red.ok ? best.red.n + ' 하나만 적용' : '적용 감면 없음')); }
      if (best) return best;
    }
    if (Iin && !Iin._sub && !Iin._decl && Iin.cause === 'buy' && Iin.fam && Iin.famProof && !(+Iin.part > 0) && (Iin.date || '') >= R.famFrom) {
      var fmv = Math.round(+Iin.mv || 0), fpr = Math.round(+Iin.price || 0), fmA = Math.round(+Iin.mvAll || 0) || fmv, fgp = +Iin.mvAll > 0 && +Iin.prAll > 0 ? fmA - Math.round(+Iin.prAll) : fmv - fpr;
      if (fpr > 0 && fgp > 0 && (fgp >= R.famAmt || fgp * 100 >= fmA * R.famRate)) {
        var fd = calc0(Object.assign({}, Iin, { _decl: 1 })); if (fd.err) return fd;
        var fg = calc0(Object.assign({}, Iin, { famProof: false, _decl: 1 })); if (fg.err) return fg;
        fg.famLow = { gap: fgp, total: fg.total, rate: fg.rate, adopted: 'gift', decl: { total: fd.total, total10: fd.total10, base: fd.base, rate: fd.rate } };
        fg.declared = fd;
        fg.dual = (fg.dual || []).filter(function (s) { return !/^배우자·직계존비속에게서 산 주택/.test(s); });
        fg.dual.unshift('배우자·직계존비속 저가 매매 — 차액 ' + won0(fgp) + (fgp >= R.famAmt ? '(3억원 이상)' : '(시가인정액의 30% 이상)') + ' : 대가 증명과 무관하게 증여 취득 의제(§7⑪4호 각 목 외의 부분 단서, 영 §11의3, 부칙 법률 제21308호 §3 = 2026.1.1. 이후 취득분) → 시가인정액 ' + won0(fmv) + ' 증여 기준 ' + won0(fg.total) + '(본값) / 유상(실제 대가 ' + won0(fpr) + ') 기준 ' + won0(fd.total));
        (fg.notes = fg.notes || []).unshift('배우자·직계존비속으로부터 시가인정액보다 ' + won0(fgp) + ' 낮은 대가로 취득 → 차액 3억원 또는 시가인정액의 30% 이상으로 대가 증명과 무관하게 증여 취득(§7⑪4호 각 목 외의 부분 단서, 영 §11의3) — 과세표준 = 시가인정액');
        return fg;
      }
    }
    if (Iin && !Iin._sub && !Iin._decl && Iin.cause === 'buy' && !Iin.related && Iin.fam && Iin.famProof && +Iin.mv > +Iin.price && !(+Iin.part > 0) && (Iin.date || '9999') >= R.undueFrom) Iin = Object.assign({}, Iin, { related: true, _famRel: 1 });
    if (Iin && !Iin._sub && !Iin._decl && Iin.cause === 'buy' && Iin.related && !(+Iin.part > 0) && !(Iin.fam && !Iin.famProof) && (Iin.date || '9999') >= R.undueFrom) {   
      var mv0 = Math.round(+Iin.mv || 0), pr0 = Math.round(+Iin.price || 0), mA0 = Math.round(+Iin.mvAll || 0) || mv0, gp0 = +Iin.mvAll > 0 && +Iin.prAll > 0 ? mA0 - Math.round(+Iin.prAll) : mv0 - pr0;
      if (pr0 > 0 && gp0 > 0 && (gp0 >= R.undueAmt || gp0 * 100 >= mA0 * R.undueRate)) {
        var d = calc0(Object.assign({}, Iin, { _decl: 1 }));
        if (d.err) return d;
        var m = calc0(Object.assign({}, Iin, { price: mv0, related: false, _decl: 1 }));
        if (m.err) return m;
        m.undue = { gap: gp0, total: m.total, base: m.base, rate: m.rate, add: m.total - d.total, adopted: 'mv', decl: { total: d.total, total10: d.total10, base: d.base, rate: d.rate } };
        m.declared = d;
        if (d.famLow) m.famLow = d.famLow;
        m.dual = (m.dual || []).concat((d.dual || []).filter(function (s) { return /^배우자·직계존비속 저가 매매/.test(s); }));
        m.dual.unshift('특수관계인 저가 취득 — 차액 ' + won0(gp0) + (gp0 >= R.undueAmt ? '(3억원 이상)' : '(시가인정액의 5% 이상)') + ' : 시가인정액 ' + won0(mv0) + ' 기준(본값 · 지방자치단체가 부당행위로 결정할 때) ' + won0(m.total) + ' / 신고가액(사실상취득가격) ' + won0(pr0) + ' 기준 ' + won0(d.total) + '(−' + won0(m.total - d.total) + ') — §10의3②, 영 §18의2 「결정할 수 있다」');
        (m.notes = m.notes || []).unshift('취득당시가액 = 시가인정액 ' + won0(mv0) + '(특수관계인 저가 취득 부당행위계산, §10의3②, 영 §18의2) — 실제 대가 ' + won0(pr0));
        m.baseSrc = 'undueMv';
        return m;
      }
    }
    return calc0(Iin);
  }
  function calc0(Iin) {
    var I = JSON.parse(JSON.stringify(Iin));
    ['price', 'std', 'mv'].forEach(function (k) { I[k] = Math.round(+I[k] || 0); });
    I.share = (I.share === '' || I.share == null) ? 100 : +I.share; I.area = +I.area || 0;   
    ['nH', 'nI', 'nB', 'nO', 'nX'].forEach(function (k) { if (I[k] != null && I[k] !== '') I[k] = Math.max(0, Math.ceil((+I[k] || 0) - 1e-9)); });   
    var noMv = I.cause === 'gift' && I.noMv && I.std > 0 && !(+I.part > 0); if (noMv) I.price = I.std;   
    var err = [];
    if (!(I.price > 0)) err.push('가액 입력 필요');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(I.date || '')) err.push('취득일 입력 필요');
    if (!(I.share > 0 && I.share <= 100)) err.push('지분은 0 초과 100 이하');
    if (err.length) return { err: err };
    var bx = { src: '', notes: [], dual: [], defaults: [] };
    if (I.cause === 'buy' && I.fam && !I.famProof && !I.part) {
      bx.src = 'fam'; I.cause = 'gift'; I.famGift = true;
      if (I.mv > 0) I.price = I.mv; else bx.defaults.push('시가인정액 미입력 → 매매 대가를 시가인정액으로 적용');
    }
    var house = I.kind === 'house', c = I.cause, corp = I.owner === 'corp', npo = c === 'gift' && !!I.npo, spl = c === 'split', alter = c === 'alter';
    var base = +I.part > 0 ? Math.round(+I.part) : Math.floor(I.price * I.share / 100);
    var baseSrc = +I.part > 0 ? 'part' : { buy: 'real', gift: noMv ? 'stdNo' : 'mv', inh: 'std', 'new': 'real', split: 'split', alter: 'alter' }[c] || 'real';
    var lowStd = c === 'gift' && !noMv && !(+I.part > 0) && I.std > 0 && I.std <= R.lowStdMax;
    if (lowStd) {
      if (I.basePick === 'std') { base = Math.floor(I.std * I.share / 100); baseSrc = 'std'; }
      else if (!I.basePick) bx.defaults.push('시가표준액 1억원 이하 무상취득 — 과세표준 선택 없음 → 시가인정액 기준 계산, 시가표준액 선택 시 ' + won0(Math.floor(I.std * I.share / 100)) + '(§10의2②2호)');
    }
    if (!I.ex && I.relief === 'unsold' && c === 'buy' && !corp && exCheck(Object.assign({}, I, { ex: 'unsold' })).ok) I.ex = 'unsold';
    var S, hb = false, why = [], mode = 'std', sp15 = false, lux = false, metro = '';
    var t2 = null, exr = null, cnt = null, cntRaw = null, cntX = null;
    if (house) {
      if (c === 'buy') { S = houseRate(I.price); hb = true; why.push('주택 유상 표준세율 ' + pct(S) + (I.price > R.lo && I.price <= R.hi ? '(6억원 초과 9억원 이하 구간식)' : '') + ', §11①8호'); }
      else if (spl) { S = R.sSplit; sp15 = true; why.push('공유물·합유물 분할 2.3% − 2% = 0.3%, §11①5호·6호, §15①4호'); }
      else if (alter) { S = R.base; why.push('개수로 인한 취득 = 중과기준세율 2%, §15②1호'); }
      else if (c === 'gift') { S = npo ? R.sNpo : R.sGift; why.push(npo ? '비영리사업자 무상취득 2.8%, §11①2호 단서, 영 §22' : '무상취득 표준세율 3.5%, §11①2호'); }
      else if (c === 'inh') { S = R.sInh; why.push('상속 표준세율 2.8%, §11①1호나목'); }
      else { S = R.sNew; why.push('원시취득 표준세율 2.8%, §11①3호'); }
      var adj = !!I.adj && !I.preAdj;
      if (I.adj && I.preAdj) why.push('조정대상지역 지정고시일 전 계약 → 지정 전 취득 의제(§13의2④)');
      if (c === 'buy') {
        var hxSum = 0, hxL = [];
        if (I.hx) Object.keys(HXN).forEach(function (k) { var v = Math.max(0, Math.round(+I.hx[k] || 0)); if (v) { hxSum += v; hxL.push(HXN[k] + ' ' + v); } });
        var sx = I.selfEx ? selfCheck(I) : null;
        cntRaw = 1 + (+I.nH || 0) + (+I.nI || 0) + (+I.nB || 0) + (+I.nO || 0);
        cnt = Math.max(1, cntRaw - (+I.nX || 0) - hxSum - (sx && sx.ok ? 1 : 0));
        var preC = Math.ceil(+I.cntPre || 0);   
        if (preC >= 1) { why.push('입주권·분양권에 의하여 취득하는 주택 → 권리 취득일 기준 세대 주택 수 ' + preC + ' 적용(취득일 현재 ' + cnt + ', 영 §28의4① 후단)'); cnt = preC; }
        cntX = { pre: preC >= 1 ? preC : 0, raw: cntRaw, nX: +I.nX || 0, hx: hxSum, hxL: hxL, self: sx };
        if (hxL.length) why.push('주택 수 제외 ' + hxSum + '(' + hxL.join(', ') + '), 영 §28의4⑥');
        if (sx && sx.ok) why.push(sx.n + ' → 이번 취득 주택은 주택 수 산정 제외(기존 주택 수 기준 세율), 영 §28의4②');
        var firstOK = !corp && !I.burden && I.relief === 'first' && I.price <= R.reliefMax && I.date <= R.firstEnd && I.date >= R.firstNowFrom;   
        var ownH = (+I.nH || 0) + (+I.nI || 0), firstOwn = !corp && I.relief === 'first' && ownH > 0 && !I.firstOther;   
        if (firstOwn) firstOK = false;
        if (!corp && I.relief === 'first' && !firstOwn && cntRaw > 1 && ownH === 0 && !I.firstOther) why.push('분양권·주거용 오피스텔만 보유 → 본인·배우자가 주택을 소유한 사실 없음으로 보아 생애최초 감면 판정(지특법 §36의3①) [확인 필요 : 주택으로 등재·과세된 오피스텔이면 주택 소유]');
        var autoLow = false;
        if (!I.ex && !I.lowZone && I.std > 0 && I.std <= (I.cap || (I.date && I.date < '2025-01-02') ? R.lowCap : R.lowNon)) { I.ex = 'low'; autoLow = true; }
        if (I.ex) exr = exCheck(I);
        if (autoLow && exr.ok) { exr.auto = true; bx.notes.push('시가표준액 ' + won0(I.std) + ' ≤ ' + (I.cap ? '1억원(수도권)' : I.date && I.date < '2025-01-02' ? '1억원(2025.1.1.까지 취득)' : '2억원(수도권 밖)') + ' → 중과 제외 주택으로 자동 판정(영 §28의2 1호) · 정비구역(도시정비법), 소규모주택정비 사업시행구역 안 주택은 중과 제외 배제'); }
        var exOK = exr && exr.ok;
        if (corp) {
          if (exOK && !I.corpNew) why.push('법인이지만 중과 제외 주택 → 표준세율(영 §28의2)');
          else { mode = 'h12'; why.push('법인 주택 유상취득 12%(4% + 2% × 4), §13의2①1호' + (exOK && I.corpNew ? ', 중과 제외 주택이지만 대도시 신설 5년 이내 법인 → 높은 세율(§13②, §16⑤)' : '')); }
        } else if (firstOK) {
          why.push('생애최초 감면 대상 → 중과세율 배제(지특법 §36의3① 괄호)');
        } else if (exOK) {
          why.push('중과 제외 주택 → 주택 수와 무관하게 표준세율(영 §28의2)');
        } else {
          if (adj) {
            if (cnt === 2) {
              if (I.temp2) { why.push('조정대상지역 2주택이지만 일시적 2주택 → 표준세율(§13의2①2호 괄호, 영 §28의5)'); t2 = t2Years(I); t2.until = addY(I.date, t2.years); if (t2.why) why.push(t2.why); }
              else { mode = 'h8'; why.push('조정대상지역 1세대 2주택 8%(4% + 2% × 2), §13의2①2호'); }
            } else if (cnt >= 3) { mode = 'h12'; why.push('조정대상지역 1세대 ' + cnt + '주택 12%(4% + 2% × 4), §13의2①3호'); }
            else why.push('1세대 1주택 → 표준세율');
          } else {
            if (cnt === 3) { mode = 'h8'; why.push('조정대상지역 밖 1세대 3주택 8%, §13의2①2호'); }
            else if (cnt >= 4) { mode = 'h12'; why.push('조정대상지역 밖 1세대 ' + cnt + '주택 12%, §13의2①3호'); }
            else why.push('조정대상지역 밖 ' + cnt + '주택 → 표준세율');
          }
        }
      } else if (c === 'gift' && I.divSplit) {
        sp15 = true; why.push('이혼 재산분할 특례 3.5% − 2% = 1.5%, §15①6호' + (adj && I.std >= R.giftHeavy ? ' · 조정대상지역 3억원 이상이어도 무상 중과 제외(영 §28의6②2호)' : ''));
      } else if (c === 'gift') {
        if (npo && adj && I.std >= R.giftHeavy) bx.notes.push('조정대상지역 3억원 이상 주택 무상취득 중과(§13의2②)는 비영리사업자에도 적용');
        if (adj && I.std >= R.giftHeavy && !(I.donorOne && !corp)) { mode = 'h12'; why.push('조정대상지역 시가표준액 3억원 이상 주택 무상취득 12%, §13의2②, 영 §28의6①'); }
        else if (adj && I.std >= R.giftHeavy) why.push('조정대상지역 3억원 이상이지만 1세대 1주택자로부터 배우자·직계존비속 증여 → 중과 제외(영 §28의6②)');
        else if (adj) why.push(I.std > 0 ? '조정대상지역이지만 시가표준액 3억원 미만 → 3.5%' : '조정대상지역 · 시가표준액 미입력 → 3.5% 적용(3억원 이상이면 12%)');
      } else if (c === 'inh' && I.inhNone && I.lux && (I.luxPool || !(I.std > 0) || I.std > R.luxStd)) {   
        why.push('고급주택 → 무주택 가구 1주택 상속 특례(§15①2호가목) 배제, 표준세율 2.8%(영 §29①)'); bx.notes.push('고급주택 상속 = 1가구 1주택 상속 특례, 농어촌특별세 비과세(농특세법 §4 10의4호) 적용 대상 아님(지방세법 시행령 §29①)');
      } else if (c === 'inh' && I.inhNone) { sp15 = true; why.push('무주택 가구 1주택 상속 특례 2.8% − 2% = 0.8%, §15①2호가목'); }
      if (corp && c !== 'buy' && !alter && mode === 'std' && (I.corpNew || I.metro === 'est' || I.metro === 'both')) { metro = 'est'; why.push('대도시 설립·전입 5년 이내 법인 주택 ' + ({ gift: '무상', inh: '상속', 'new': '원시' }[c] || '') + '취득 → 표준세율 × 3 − 4%, §13②'); }
      if (I.lux && !I.luxPool && I.std > 0 && I.std <= R.luxStd) { why.push('고급주택 선택, 시가표준액 ' + won0(I.std) + ' ≤ 9억원 → 고급주택 아님(영 §28④ 단서 · 에스컬레이터, 67㎡ 이상 수영장(3호)은 가액 요건 없음)'); bx.notes.push('고급주택 아님 — 시가표준액 9억원 이하(영 §28④ 단서) → 8% 가산 제외'); }
      else if (I.lux) { lux = true; why.push('고급주택 + 8%(2% × 4), §13⑤3호' + (mode !== 'std' ? ', §13의2③' : '')); if (!I.luxPool && !(I.std > 0)) bx.defaults.push('고급주택 — 시가표준액 미입력 → 9억원 초과로 보아 8% 가산(영 §28④ 단서)'); }
    } else {
      var farm = !!I.farm;
      if (c === 'buy') { S = farm ? R.sBuyFarm : R.sBuy; why.push((farm ? '농지 유상 3%, §11①7호가목' : '부동산 유상 4%, §11①7호나목')); }
      else if (spl) { S = R.sSplit; sp15 = true; why.push('공유물·합유물 분할 2.3% − 2% = 0.3%, §11①5호·6호, §15①4호'); }
      else if (alter) { S = R.base; why.push('개수, 지목변경으로 인한 취득 = 중과기준세율 2%, §15②1호·2호'); }
      else if (c === 'gift') { S = npo ? R.sNpo : R.sGift; why.push(npo ? '비영리사업자 무상취득 2.8%, §11①2호 단서, 영 §22' : '무상취득 3.5%, §11①2호'); if (I.divSplit) { sp15 = true; why.push('이혼 재산분할 특례 3.5% − 2% = 1.5%, §15①6호'); } }
      else if (c === 'inh') { S = farm ? R.sInhFarm : R.sInh; why.push(farm ? '농지 상속 2.3%, §11①1호가목' : '상속 2.8%, §11①1호나목'); if (farm && I.selfFarm) { sp15 = true; why.push('자경농지 상속 특례 2.3% − 2%, §15①2호나목'); } }
      else { S = R.sNew; why.push('원시취득 2.8%, §11①3호'); }
      var farmRed = farm && I.selfFarmBuy && !corp && (c === 'buy' || c === 'gift');
      if (farmRed && I.date > R.farmRedEnd) { farmRed = false; bx.notes.push('자경농민 농지 감면(지특법 §6①)은 2026.12.31.까지 취득분 — 그 뒤 취득은 연장 개정이 있어야 감면 [확인 필요] → 감면 미적용'); }
      if (farmRed) why.push('자경농민 농지 취득 → 취득세 50% 경감(지특법 §6①), 농어촌특별세 비과세(농특세법 §4 10호)');
      if (I.vice && (I.vice === 'golf' || I.vice === 'play')) { lux = true; why.push((I.vice === 'golf' ? '회원제 골프장 + 8%(2% × 4), §13⑤2호' : '고급오락장 + 8%(2% × 4), §13⑤4호') + (alter ? ' → 개수·지목변경은 중과기준세율 × 5 = 10%, §15② 단서' : '')); }
      if (corp && I.metro && alter) { if (I.metro === 'hq' || I.metro === 'both') { metro = 'hq'; why.push('본점 사업용 신축·증축, 공장 = 중과기준세율 × 3 = 6%, §15② 단서'); } }
      else if (corp && I.metro) {
        metro = I.metro;
        var hqLand = !!I.hqLand && c !== 'new';
        if ((metro === 'hq' || metro === 'both') && c !== 'new' && !hqLand) { why.push('§13① 본점 중과는 신축·증축 건축물과 그 부속토지만 — 신축·증축 건축물의 부속토지가 아니라 ' + (metro === 'both' ? '§13②만 적용' : '적용 제외')); metro = metro === 'both' ? 'est' : ''; }
        if (hqLand && (metro === 'hq' || metro === 'both')) why.push('본점·주사무소용 신축·증축 건축물의 부속토지 → §13① 「건축물 … 과 그 부속토지」');
        if (metro === 'hq') why.push('과밀억제권역 본점 신축' + (hqLand ? ' 부속토지' : '') + ' + 4%(2% × 2), §13①');
        if (metro === 'est') why.push('대도시 법인 중과 표준세율 × 3 − 4%, §13②');
        if (metro === 'both') why.push('§13①, ② 동시 = 표준세율 × 3, §13⑥' + (lux ? ' · 사치성 재산 동시 해당 = 표준세율 × 3 + 중과기준세율 × 2(4%), §13⑦, §16⑤ 높은 세율' : ''));
      }
    }
    if (alter) mode = 'std';
    function acqRate(s, heavyStd) {
      var r;
      if (mode === 'h8') r = heavyStd + R.h8Add;
      else if (mode === 'h12') r = heavyStd + R.h12Add;
      else if (sp15) r = s - R.base;               
      else r = s;
      if (sp15 && metro === 'est') return (s - R.base) * R.metroMul + (lux ? R.luxAdd : 0);   
      if (metro === 'hq') r = s + (lux ? 0 : R.hqAdd);
      if (metro === 'est') r = R.metroMul * s - R.estSub;
      if (metro === 'both') r = R.metroMul * s;
      if (lux) r += metro === 'both' ? R.base * 2 : R.luxAdd;
      return r;
    }
    var rate = acqRate(S, R.heavyStd);
    var eRate;
    if (mode !== 'std') eRate = (R.heavyStd - R.base) / 5;                 
    else { eRate = alter ? 0 : hb ? S / 10 : Math.max(S - R.base, 0) / 5; if (metro === 'est' || metro === 'both') eRate *= R.metroMul; }
    var nongEx = '';
    if (!house && farmRed) nongEx = '지특법 §6① 자경농민 농지 취득세 — 농어촌특별세 비과세(농특세법 §4 10호)';
    var nA = I.rural ? R.nongAreaRural : R.nongArea;   
    if (nongEx) { }
    else if (house && I.area <= nA) nongEx = '전용 ' + I.area + '㎡ — 국민주택규모(' + nA + '㎡' + (I.rural ? ' · 수도권 밖 도시지역 아닌 읍·면, 주택법 §2 6호' : '') + ') 이하 주택 비과세(농특세법 §4 11호, 영 §4⑤)';
    else if (sp15 && I.divSplit) nongEx = '';
    else if (sp15 && spl) nongEx = '§15①4호 공유물 분할 — 감면분 비과세(농특세법 §4 8호, 영 §4④), 취득세분 0(표준세율 2% − 2%)';
    else if (sp15) nongEx = '§15①2호 특례 취득 비과세(농특세법 §4 10의4호)';
    var nDiv = sp15 && I.divSplit && !nongEx;
    var nRate = nongEx ? 0 : nDiv ? R.base * 20 / 100 + (lux ? R.luxAdd / 10 : 0) : acqRate(R.nongStd, R.nongStd) / 10;
    var acq0 = mulDiv(base, rate, 100 * P), edu = mulDiv(base, eRate, 100 * P), nong = mulDiv(base, nRate, 100 * P);
    var red = null;
    if (I.relief && RLF[I.relief] && (house || ((I.relief === 'rent') && I.kind === 'off'))) {
      var RK = RLF[I.relief], rw2 = rlfCheck(I, c, corp, cnt || (1 + (+I.nH || 0) + (+I.nI || 0))), pc = RK.pct, od = RK.ord ? Math.max(0, Math.min(R.ordMax, +I.ordPct || 0)) : 0, okR = !rw2.length, raw = 0;
      if (RK.min && acq0 > R.minTax) { pc = R.minPct; bx.notes.push('최소납부세제(지특법 §177의2①) : 취득세 산출세액 ' + won0(acq0) + ' > 200만원 → 면제 대신 감면율 85%'); }
      raw = mulDiv(acq0, Math.round((pc + od) * 1000), 100000);
      if (RK.cap) { var cp = od > 0 ? R.capOrd : R.capLaw, r25 = Math.min(mulDiv(acq0, pc * 1000, 100000), R.capLaw); raw = od > 0 ? Math.min(r25 + mulDiv(acq0, Math.round(od * 1000), 100000), R.capOrd) : r25; }
      red = { n: RK.n, law: RK.law, kind: I.relief, rateType: true, pct: pc + od, ord: od, cut: raw, tax11: acq0, ok: okR, why: rw2, amt: okR ? Math.min(raw, acq0) : 0 };
      red.nong = (okR && !nongEx && !RK.nong0) ? Math.floor(red.amt * 20 / 100) : 0;
    } else if (house && !corp && (I.relief === 'birth' ? !alter && !spl : c === 'buy' && I.relief)) {
      var tax11 = mulDiv(base, S, 100 * P), ok = true, rw = [];
      if (I.price > R.reliefMax) { ok = false; rw.push('취득당시가액 12억원 초과'); }
      if (I.relief === 'first') {
        if (I.burden) { ok = false; rw.push('부담부증여 제외(지특법 §36의3①)'); }
        if (firstOwn) { ok = false; rw.push('기존 주택·입주권 보유(' + ownH + '개) — 주택 취득일 현재 본인·배우자가 주택을 소유한 사실이 없어야 함(지특법 §36의3①) · 기존 주택이 본인·배우자 아닌 세대원 소유이면 해당 항목 선택'); }
        if (I.date > R.firstEnd) { ok = false; rw.push('2028.12.31. 이후 취득'); }
        if (I.date < R.firstFrom) { ok = false; rw.push('2020.7.10. 전 취득 — 생애최초 감면(지특법 §36의3)은 2020.7.10. 이후 취득분부터(부칙 2020.8.12. 제17474호 §4)'); }
        else if (I.date < R.firstNowFrom) { ok = false; rw.push('2022.6.21. 전 취득 — 현행 감면(12억원 이하, 200만원 공제)은 2022.6.21. 이후 취득분부터(부칙 2023.3.14. 제19232호 §5) · 당시 법(부부 합산소득 7천만원 이하, 3억원(수도권 4억원) 이하, 1.5억원 이하 면제 · 초과 50% 경감)은 계산 제외 [확인 필요]'); }
        var smallIn = !!(I.small || I.smallPop);
        if (I.small && !I.smallPop) { var smCap = I.cap ? R.firstSmallCap : R.firstSmallNon, smW = [];
          if (!(+I.area > 0 && +I.area <= R.firstSmallArea)) smW.push('전용면적 ' + (+I.area > 0 ? I.area + '㎡' : '모름') + ' — 60㎡ 이하여야 함');
          if (I.price > smCap) smW.push('취득당시가액 ' + won0(I.price) + ' — ' + (I.cap ? '수도권 6억원' : '수도권 밖 3억원') + ' 이하여야 함');
          if (smW.length) { smallIn = false; bx.notes.push('소형주택 감면 한도 300만원(지특법 §36의3①1호 가~다목) 요건 미충족 : ' + smW.join(', ') + ' → 200만원(2호)'); }
          else bx.notes.push('소형주택 300만원 한도(§36의3①1호) — 전용 60㎡ 이하, ' + (I.cap ? '수도권 6억원' : '수도권 밖 3억원') + ' 이하 확인 · 아파트는 제외(공동주택 중 다세대·연립, 도시형 생활주택, 다가구 호수만)'); }
        var smallOld = smallIn && I.date < R.firstSmallFrom;   
        var cut0 = smallIn && !smallOld ? R.firstSmall : R.firstCut, cut = cut0, jn = '';
        if (smallOld) bx.notes.push('소형주택 300만원 한도(지특법 §36의3①1호)는 2025.1.1. 이후 납세의무 성립분부터(부칙 2024.12.31. 제20632호 §2) → 그 전 취득은 200만원');
        if (I.share < 100) {
          if (I.coRelief !== '' && I.coRelief != null && isFinite(+I.coRelief)) { cut = Math.max(0, cut0 - Math.max(0, Math.round(+I.coRelief))); jn = '총 한도 ' + won0(cut0) + ' − 다른 공동 취득자 감면 ' + won0(Math.max(0, Math.round(+I.coRelief))); }
          else if (I.coFirst === 'n') jn = '다른 공동 취득자 감면 없음 → 총 한도 ' + won0(cut0) + ' 그대로';
          else {
            cut = Math.floor(cut0 * I.share / 100); jn = '총 한도 ' + won0(cut0) + ' × 지분 ' + I.share + '%';
            if (I.coFirst !== 'y') bx.defaults.push('공동 취득 — 다른 공동 취득자의 생애최초 감면 여부 미입력 → 적용받는 것으로 보아 총 한도 ' + won0(cut0) + '(지특법 §36의3②)를 지분 비율로 배분 = ' + won0(cut));
          }
        }
        red = { n: '생애최초 주택 구입 감면(지특법 §36의3①' + (smallIn && !smallOld ? '1호' : '2호') + (jn ? ', ②' : '') + ')', cut: cut };
        if (jn) { red.cut0 = cut0; red.joint = jn; }
        if (firstOwn) red.firstOwn = true;   
      } else {
        var b = I.birthD || '';
        if (!b) { ok = false; rw.push('출산일 없음'); }
        else {
          if (b < R.birthFrom) { ok = false; rw.push('2024.1.1. 전 출산 — 2024.1.1. 이후 자녀를 출산한 경우부터 적용(법률 제19862호 부칙 §5①)'); }
          if (b > R.birthEnd) { ok = false; rw.push('2028.12.31. 이후 출산'); }
          if (I.date < R.birthFrom) { ok = false; rw.push('2024.1.1. 전 취득'); }
          if (I.date > addY(b, 5) || I.date < addY(b, -1)) { ok = false; rw.push('출산일부터 5년 이내(출산 전 1년 이내 포함) 취득 아님'); }
        }
        var cntB = cnt || (1 + (+I.nH || 0) + (+I.nI || 0));   
        if (cntB > 1 && !I.birth1h) { ok = false; rw.push('1가구 1주택 아님(주택 수 ' + cntB + ') — 취득일부터 3개월 이내에 1가구 1주택이 되면 감면(지특법 §36의5①2호)'); var need1h = true; }
        red = { n: '출산·양육 주택 취득 감면(지특법 §36의5①)', cut: I.reliefLeft != null ? Math.min(R.birthCut, Math.max(0, +I.reliefLeft)) : R.birthCut };
        if (need1h) red.need1h = true;
      }
      red.tax11 = tax11; red.ok = ok; red.why = rw;
      red.amt = ok ? Math.min(tax11, red.cut, acq0) : 0;
      red.nong = (ok && !nongEx) ? Math.floor(red.amt * 20 / 100) : 0;   
    }
    var acq = acq0 - (red ? red.amt : 0), eduFull = edu, nongFull = nong;
    if (red && red.ok && red.amt > 0) {
      if (red.rateType) { edu = edu - mulDiv(edu, red.amt, acq0); nong = nong - mulDiv(nong, red.amt, acq0); red.full = red.amt >= acq0; }
      else { red.full = red.amt >= acq0;
        if (red.full) { edu = 0; nong = 0; }
        else if (nRate > 0) { var n2 = mulDiv(base, nRate * 10, 100 * P); nong = Math.floor(Math.max(0, n2 - red.amt) / 10); } }
      red.eduCut = eduFull - edu; red.nongCut = nongFull - nong;
    }
    var farmR = null;
    if (!house && farmRed) {   
      farmR = { pct: R.farmRedPct, amt: Math.floor(acq0 * R.farmRedPct / 100), eduAmt: Math.floor(edu * R.farmRedPct / 100) };
      acq -= farmR.amt; edu -= farmR.eduAmt;
    }
    var nongT = nong + (red ? red.nong : 0);
    if (red) red.eduFull = eduFull;
    var exempt17 = base > 0 && base <= 500000;
    if (exempt17) { acq = 0; edu = 0; nongT = 0; }
    var total = acq + edu + nongT;
    var due, dueWhy;
    if (c === 'inh') { due = monthEndPlus(I.date, I.abroad ? 9 : 6); dueWhy = '상속개시일이 속하는 달의 말일부터 ' + (I.abroad ? '9' : '6') + '개월'; }
    else if (c === 'gift') { due = monthEndPlus(I.date, 3); dueWhy = '취득일(증여계약일)이 속하는 달의 말일부터 3개월'; }
    else if (I.burden) { due = monthEndPlus(I.date, 3); dueWhy = '부담부 증여 — 취득일이 속하는 달의 말일부터 3개월'; }
    else { due = addDays(I.date, 60); dueWhy = '취득일부터 60일'; }
    var dueRaw = due; due = nextBiz(dueRaw, I.holidays);
    if (due !== dueRaw) dueWhy += ' · 그 날(' + dueRaw + ')이 토·일·공휴일 → 다음 날(지방세기본법 §24①)';
    var out = { I: I, base: base, S: S, rate: rate, eRate: eRate, nRate: nRate, nongEx: nongEx, mode: mode, sp15: sp15, lux: lux, metro: metro,
      acq0: acq0, acq: acq, edu: edu, nong: nong, nongT: nongT, total: total, red: red, why: why, cnt: cnt, t2: t2, exr: exr,
      sumRate: rate + eRate + nRate, due: due, dueWhy: dueWhy, dueRaw: dueRaw };
    if (farmR) out.farmRed = farmR; if (noMv) out.noMv = true; if (cntX && cntX.pre) out.cntPre = cntX.pre;
    out.acq10 = floor10(acq); out.edu10 = floor10(edu); out.nong10 = floor10(nongT); out.total10 = out.acq10 + out.edu10 + out.nong10;
    if (exempt17) out.exempt17 = true; if (exempt17) bx.defaults.push('취득가액 50만원 이하 → 취득세 면세점(지방세법 §17①) · 1년 이내에 붙은 토지, 건축물을 또 취득하면 합쳐서 판정(§17②)');
    out.baseSrc = baseSrc; out.lowStd = lowStd; out.cntX = cntX; out.famGift = !!I.famGift;
    out.dual = bx.dual; out.defaults = bx.defaults;
    if (nDiv) {   
      var nAlt = mulDiv(base, R.nongStd / 10, 100 * P);   
      var nCut = mulDiv(base, R.base * 20 / 100, 100 * P), nHv = nong - nCut;   
      out.nongAlt = nAlt; out.dual.push('재산분할 농어촌특별세 : 감면분 ' + won0(nCut) + '(과세표준 × 2% × 20%)' + (nHv > 0 ? ' + 고급주택 중과분 ' + won0(nHv) + '(과세표준 × 8% × 10%)' : '') + ' = ' + won0(nong) + ', 합계 ' + won0(total) + '(본값, 농특세법 §2①3호, §5①1호, 시행령 §4④ 비과세 열거에 §15①6호 없음) / 취득세분 0.2%만 과세하는 실무 세율표 기준 ' + won0(nAlt) + ' = 합계 ' + won0(total - nong + nAlt));
    }
    if (red && red.ok && red.amt > 0 && !red.rateType) {   
      if (red.full && eduFull > 0) { out.eduAlt = total + eduFull; out.eduAltV = eduFull; } if (red.full && eduFull > 0) out.dual.push('지방교육세 : 취득세 면제 = 감면율 100%(지방세법 §151①1호다목1), 지특법 §177의2①) → 0원(본값) / 감면율을 정한 감면으로 보지 않는 경우 ' + won0(eduFull) + ' = 합계 ' + won0(total + eduFull));
      else if (edu > 0) { var eduR = edu - mulDiv(edu, red.amt, acq0);
        out.dual.push('지방교육세 : 세액공제 방식 감면은 감면율 규정(지방세법 §151①1호다목1)) 해당 없음 → ' + won0(edu) + '(본값) / 감면 비율만큼 경감하는 경우 ' + won0(eduR) + '(차이 ' + won0(edu - eduR) + ')'); }
      if (red.nongCut > 0 && !red.full) out.dual.push('농어촌특별세 취득세분 : 표준세율 2%에 감면을 반영한 세액의 10% ' + won0(nong) + '(본값, 농특세법 §5①6호) / 감면 미반영 시 ' + won0(nongFull) + ' = 합계 ' + won0(total + red.nongCut));
    }
    var sub = function (o2) { o2 = Object.assign({}, Iin, o2, { _sub: 1 }); delete o2.pen; return calc0(o2); };
    if (!Iin._sub) {
      if (red && red.need1h) { var b1 = sub({ birth1h: true }); if (!b1.err && b1.red && b1.red.ok) out.dual.push('출산·양육 감면 : 1가구 1주택 요건 미충족 → 감면 미적용 ' + won0(total) + ' / 취득일부터 3개월 이내에 기존 주택을 처분해 1가구 1주택이 되면(지특법 §36의5①2호 괄호) ' + won0(b1.total) + '(감면 ' + won0(b1.red.amt) + ')'); }
      if (red && red.firstOwn) { var f1 = sub({ firstOther: true }); if (!f1.err && f1.red && f1.red.ok) out.dual.push('생애최초 감면 : 기존 주택이 있어 감면·중과 배제 없음 ' + won0(total) + ' / 기존 주택이 본인·배우자 아닌 세대원(부모 등) 것이라 본인·배우자는 주택 소유 사실이 없으면(지특법 §36의3①) ' + won0(f1.total) + ' · 일시적 2주택이면 「일시적 2주택」 칸으로 표준세율'); }
      if (t2) { var h2 = sub({ temp2: false }); if (!h2.err) { t2.heavyRate = h2.rate; t2.extra = h2.total - total; t2.extraAcq = h2.acq - acq; } }
      if (c === 'buy' && I.related && !Iin._decl && I.mv > I.price && !(+I.part > 0) && (I.date || '9999') >= R.undueFrom) {
        var gA = +I.mvAll > 0 && +I.prAll > 0, gap = gA ? Math.round(+I.mvAll) - Math.round(+I.prAll) : I.mv - I.price, hit = gap >= R.undueAmt || gap * 100 >= (gA ? +I.mvAll : I.mv) * R.undueRate;
        if (hit) { var u = sub({ price: I.mv, related: false }); out.undue = { gap: gap, total: u.total, base: u.base, rate: u.rate, add: u.total - total };
          out.dual.push('특수관계인 저가 취득 — 차액 ' + won0(gap) + (gap >= R.undueAmt ? '(3억원 이상)' : '(시가인정액의 5% 이상)') + ' : 신고가액(사실상취득가격) 기준 ' + won0(total) + ' / 지방자치단체가 부당행위로 시가인정액 ' + won0(I.mv) + ' 기준 결정 시 ' + won0(u.total) + '(+' + won0(u.total - total) + ') — §10의3②, 영 §18의2 「결정할 수 있다」'); }
        else bx.notes.push('특수관계인 거래지만 차액 ' + won0(gap) + ' < 3억원이고 시가인정액의 5% 미만 → 부당행위 아님(영 §18의2)');
      }
      if (c === 'buy' && I.fam && I.famProof && I.mv > I.price && !(+I.part > 0) && !Iin._decl && false) {   
        var g2 = I.mv - I.price;
        if (g2 >= R.famAmt || g2 * 100 >= I.mv * R.famRate) { var fg = sub({ fam: true, famProof: false });
          out.famLow = { gap: g2, total: fg.total, rate: fg.rate };
          out.dual.push('배우자·직계존비속 저가 매매 — 차액 ' + won0(g2) + ' : 유상(대가 증명) ' + won0(total) + ' / 증여로 볼 때(§7⑪4호 각 목 외의 부분 단서, 2026 개정) ' + won0(fg.total) + ' — 위임 시행령 조문 원문 못 찾음 [확인 필요]'); }
      }
    }
    if (I.pen && !Iin._sub) out.pen = penalty(I.pen, out);
    out.notes = bx.notes;
    out.steps = steps(I, out, { house: house, c: c, corp: corp, hb: hb, cnt: cnt });
    out.flags = flags(I, out);
    return out;
  }
  function daysBetween(a, b) { return Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86400000); }
  function addM(s, k) { var y = +s.slice(0, 4), m = +s.slice(5, 7) + k, d = +s.slice(8, 10); y += Math.floor((m - 1) / 12); m = ((m - 1) % 12) + 1; return ymd(y, m, Math.min(d, lastDay(y, m))); }
  function penalty(p, o) {
    var due = o.due, acq = o.acq, edu = o.edu, L = [], t = { acqRep: 0, acqDay: 0, eduDay: 0, sell: 0 };
    var ok = function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || ''); };
    var payD = ok(p.payD) ? p.payD : (ok(p.asOf) ? p.asOf : ''), repD = ok(p.reportD) ? p.reportD : '';
    if (!payD && !repD) return { err: '신고일·납부일(또는 계산 기준일) 입력 필요', total: 0, lines: [] };
    var noRep = !repD || repD > due, rAmt = p.reportAmt === '' || p.reportAmt == null ? acq : Math.max(0, Math.round(+p.reportAmt));
    if (p.sellNoReport && noRep) {
      t.sell = mulDiv(acq, R.penSell, 100);
      L.push('신고 없이 매각 : 산출세액 ' + won0(acq) + ' × 80% = ' + won0(t.sell) + ' (§21② — 무신고·납부지연 가산세 대신)');
    } else {
      if (noRep) {
        var r0 = p.fraud ? R.penNoFraud : R.penNo, a0 = mulDiv(acq, r0, 100), cut = 0, cutW = '';
        if (repD) { var m1 = addM(due, 1), m3 = addM(due, 3), m6 = addM(due, 6);
          cut = repD <= m1 ? 50 : repD <= m3 ? 30 : repD <= m6 ? 20 : 0; cutW = cut ? ' − 기한 후 신고 ' + (repD <= m1 ? '1개월' : repD <= m3 ? '3개월' : '6개월') + ' 이내 감면 ' + cut + '%(지방세기본법 §57②2호)' : ''; }
        t.acqRep = a0 - mulDiv(a0, cut, 100);
        L.push((repD ? '기한 후 신고' : '무신고') + ' 가산세 : ' + won0(acq) + ' × ' + r0 + '%' + cutW + ' = ' + won0(t.acqRep) + ' (지방세기본법 §53' + (p.fraud ? '②' : '①') + ')');
      } else if (rAmt < acq) {
        var r1 = p.fraud ? R.penUnderFraud : R.penUnder; t.acqRep = mulDiv(acq - rAmt, r1, 100);
        L.push('과소신고 가산세 : (' + won0(acq) + ' − 신고 ' + won0(rAmt) + ') × ' + r1 + '% = ' + won0(t.acqRep) + ' (지방세기본법 §54' + (p.fraud ? '②' : '①') + ')');
      }
      var late = !noRep && rAmt >= acq, unpaid = payD && payD > due ? (noRep || late ? acq : Math.max(0, acq - rAmt)) : 0, dd = payD ? Math.max(0, daysBetween(due, payD)) : 0;
      if (unpaid > 0 && dd > 0) {
        var x = mulDiv(unpaid * dd, R.penDay, R.penDayD), cap = mulDiv(unpaid, R.penCap, 100);
        t.acqDay = Math.min(x, cap);
        L.push('납부지연 가산세(취득세) : ' + won0(unpaid) + ' × ' + dd + '일 × 22/100,000 = ' + won0(x) + (x > cap ? ' → 한도 75% ' + won0(cap) : '') + ' (지방세기본법 §55①1호, 영 §34①)');
      }
    }
    var eUnpaid = payD && payD > due && (noRep || rAmt >= acq) && !(p.sellNoReport && noRep) ? edu : 0, ed = payD ? Math.max(0, daysBetween(due, payD)) : 0;   
    if (eUnpaid > 0 && ed > 0) { var ex = mulDiv(eUnpaid * ed, R.penDay, R.penDayD), ec = mulDiv(eUnpaid, R.penCap, 100); t.eduDay = Math.min(ex, ec);
      L.push('납부지연 가산세(지방교육세) : ' + won0(eUnpaid) + ' × ' + ed + '일 × 22/100,000 = ' + won0(t.eduDay) + ' — 지방교육세는 무신고·과소신고 가산세 없음 (§153①②)'); }
    t.nongDay = 0;
    var nUnpaid = payD && payD > due && (noRep || rAmt >= acq) && !(p.sellNoReport && noRep) ? (o.nongT || 0) : 0;
    if (nUnpaid > 0 && ed > 0) { var nd = Math.min(ed, 1826); t.nongDay = mulDiv(nUnpaid * nd, R.penDay, R.penDayD);
      L.push('납부지연 가산세(농어촌특별세) : ' + won0(nUnpaid) + ' × ' + nd + '일 × 22/100,000 = ' + won0(t.nongDay) + ' — 국세기본법 §47의4①1호 · 농특세 무신고 가산세 없음(§47의2① 괄호)'); }
    var tot = t.acqRep + t.acqDay + t.eduDay + t.sell + t.nongDay;
    var tot10 = floor10(t.acqRep + t.acqDay + t.sell) + floor10(t.eduDay) + floor10(t.nongDay);
    return { lines: L, parts: t, total: tot, total10: tot10, days: ed, payD: payD, reportD: repD, noReport: noRep, payNow: o.total + tot, payNow10: (o.total10 != null ? o.total10 : o.total) + tot10 };
  }
  function steps(I, o, x) {
    var S = [], add = function (id, n, v, law, s) { S.push({ id: id, n: n, v: v, law: law || '', s: s || '' }); };
    var BL = { real: ['사실상취득가격', '§10의3①'], mv: ['시가인정액', '§10의2①'], std: [x.c === 'inh' ? '시가표준액(상속)' : '시가표준액(1억원 이하 선택)', x.c === 'inh' ? '§10의2②1호' : '§10의2②2호, 영 §14의2'], part: ['무상·유상 구분액(부담부증여)', '§10의2⑥, 영 §14의4'], stdNo: ['시가표준액(시가인정액 산정 곤란)', '§10의2②3호'], alter: ['개수 비용, 지목변경 증가액', '§10의6①③'] };
    BL.split = ['분할로 취득하는 본인 지분 상당 가액', '§10①'];
    var bl = BL[o.baseSrc] || BL.real; if (x.c === 'new' && o.baseSrc === 'real') bl = ['사실상취득가격(원시)', '§10의4'];
    if (I.tradeLaw && o.baseSrc === 'real') bl = [I.tradeName || '교환·대물변제 취득당시가액', I.tradeLaw];   
    add('base', '과세표준', o.base, bl[1], bl[0] + (I.share < 100 ? ' × 지분 ' + I.share + '%' : '') + (o.famGift ? ' · 배우자·직계존비속 매매 → 증여(§7⑪)' : ''));
    if (x.house && x.c === 'buy') { var cx = o.cntX, xn = cx ? cx.nX + cx.hx + (cx.self && cx.self.ok ? 1 : 0) : 0;
      add('cnt', x.corp ? '취득자 = 법인' : '1세대 주택 수', x.corp ? '주택 수 무관' : o.cnt + '주택', x.corp ? '§13의2①1호' : '§13의2① 각 호 외의 부분 괄호, §13의3, 영 §28의4', !x.corp && xn ? '이번 주택 포함 ' + cx.raw + '개 − 제외 ' + xn : (x.corp ? '' : '이번 주택 포함')); }
    add('std', '표준세율', pct(o.S), x.house && x.c === 'buy' ? '§11①8호' : x.c === 'inh' ? '§11①1호' : x.c === 'gift' ? '§11①2호' : x.c === 'new' ? '§11①3호' : x.c === 'split' ? '§11①5호·6호' : x.c === 'alter' ? '§15②' : '§11①7호');
    var hv = o.mode === 'h8' ? '8% 중과' : o.mode === 'h12' ? '12% 중과' : '중과 아님';
    if (x.house && (x.c === 'buy' || x.c === 'gift')) add('heavy', '주택 중과 판정', hv, x.c === 'gift' ? '§13의2②, 영 §28의6' : '§13의2①, 영 §28의2·§28의5', o.t2 ? '일시적 2주택' : '');
    if (o.sp15) add('sp15', '세율 특례(− 2%)', pct(o.rate), I.divSplit ? '§15①6호' : x.c === 'split' ? '§15①4호' : '§15①2호');
    if (o.lux && !x.house) add('lux', (I.vice === 'golf' ? '골프장' : '고급오락장') + (o.metro === 'both' ? ' + 4%' : ' + 8%'), '중과', I.vice === 'golf' ? '§13⑤2호' : '§13⑤4호');
    else 
    if (o.lux) add('lux', '고급주택 + 8%', '중과', '§13⑤3호' + (o.mode !== 'std' ? ', §13의2③' : ''));
    if (o.metro) add('metro', '과밀억제권역 법인 중과', { hq: '§13① + 4%', est: '§13② × 3 − 4%', both: '§13⑥ × 3' }[o.metro], '§13①②⑥, §16⑤');
    add('rate', '적용 세율(취득세)', pct(o.rate), '', '합계 ' + pct(o.sumRate) + ' = 취득세 ' + pct(o.rate) + ' + 지방교육세 ' + pct(o.eRate) + ' + 농특세 ' + pct(o.nRate));
    add('acq0', '산출세액', o.acq0, '과세표준 × 세율');
    if (o.red) add('red', '감면', o.red.ok ? -o.red.amt : '요건 미달', o.red.law || (I.relief === 'first' ? '지특법 §36의3' : '지특법 §36의5'), o.red.rateType && o.red.ok ? '감면율 ' + o.red.pct + '%' : '');
    if (o.farmRed) add('farmRed', '자경농민 농지 감면 50%', -o.farmRed.amt, '지특법 §6①', '지방교육세도 50% 감면 −' + won0(o.farmRed.eduAmt) + '(§151①1호다목1)) · 농특세 비과세(농특세법 §4 10호)');
    if (o.exempt17) add('ex17', '면세점', '취득가액 50만원 이하 → 부과 제외', '§17①', '1년 이내 인접 토지·건축물 취득은 합쳐 판정(§17②)');
    add('acq', '취득세', o.acq);
    add('edu', '지방교육세', o.edu, '§151①1호');
    add('nong', '농어촌특별세', o.nongT, '농특세법 §5①', o.nongEx ? '비과세' : '');
    add('total', '납부할 세액', o.total, '', '취득세 + 지방교육세 + 농특세');
    if (o.total10 !== o.total) add('total10', '납부할 세액(세목별 10원 미만 절사)', o.total10, '국고금 관리법 §47①, 지방세기본법 §59', '취득세 ' + won0(o.acq10) + ' + 지방교육세 ' + won0(o.edu10) + ' + 농특세 ' + won0(o.nong10));
    add('due', '신고·납부 기한', o.due, '§20①' + (o.dueRaw && o.dueRaw !== o.due ? ', 지방세기본법 §24①' : ''), o.dueWhy);
    if (o.pen && !o.pen.err) add('pen', '가산세', o.pen.total, '지방세기본법 §53, §55', '가산세 포함 ' + won0(o.pen.payNow));
    return S;
  }
  function burden(Iin) {
    var I = JSON.parse(JSON.stringify(Iin)), V = Math.round(+I.price || 0), D0 = Math.round(+I.debt || 0), D = Math.min(D0, V), f = [], dual = [], dflt = [];
    if (!(V > 0)) return { err: ['시가인정액(전체) 입력 필요'] };
    if (D0 > V) f.push('채무부담액 ' + won0(D0) + ' > 시가인정액 → 시가인정액 한도로 둠(영 §14의4①)');
    var share = +I.share || 100, debtAsGift = !!I.fam && !I.famProof;
    var Vs = Math.floor(V * share / 100), Ds = Math.min(D, Vs), famLow = null, famHit = null, famAlt = null;
    if (I.fam && I.famProof && Ds > 0 && (I.date || '') >= R.famFrom) { var pW = Math.round(Ds * 100 / share), gW = V - pW;
      if (gW > 0 && (gW >= R.famAmt || gW * 100 >= V * R.famRate)) { if (I.burdenLow === 'Y') { famLow = { gap: gW, pay: pW }; debtAsGift = true; } else famHit = { gap: gW, pay: pW }; } }
    var whole = I.burdenRate !== 'debt';   
    var base = { kind: I.kind || 'house', owner: I.owner || 'person', price: V, share: 100, burden: true, noMv: false };
    var RB = I.relief === 'birth' ? 'birth' : '';
    var giftPart = debtAsGift ? Vs : Vs - Ds;
    var g = giftPart > 0 ? calc(Object.assign({}, I, base, { cause: 'gift', part: giftPart, fam: false, relief: RB })) : null;
    var b = (!debtAsGift && Ds > 0) ? calc(Object.assign({}, I, base, { cause: 'buy', price: whole ? V : Ds, part: Ds, fam: false, inhNone: false }, RB && g && g.red && g.red.ok ? { reliefLeft: R.birthCut - g.red.amt } : {})) : null;
    if ((g && g.err) || (b && b.err)) return { err: (g && g.err) || b.err };
    if (famLow) f.push('배우자·직계존비속 부담부증여 — 채무부담액과 시가인정액의 차액 ' + won0(famLow.gap) + (famLow.gap >= R.famAmt ? '(3억원 이상)' : '(시가인정액의 30% 이상)') + ' → 대가 증명과 무관하게 채무분도 증여 취득 의제(§7⑫ 단서, §7⑪4호 각 목 외의 부분 단서, 영 §11의3, 부칙 법률 제21308호 §3 = 2026.1.1. 이후 취득분)');
    else if (debtAsGift && D > 0) f.push('배우자·직계존비속 부담부 증여 — 채무 인수 대가(취득자 소득, 재산 처분 등) 증명이 없으면 채무분도 증여 의제(§7⑫ 단서 → §7⑪) · 대가 증명 시 채무분 유상 취득');
    if (!debtAsGift && D > 0) f.push('채무부담액 = 취득일이 속하는 달 말일부터 3개월 이내 인수를 입증한 채무(저당권·금융채무·임대보증금 등, 영 §14의4②) · 유상분 세율 구간 = ' + (whole ? '전체 주택 취득당시가액 ' + won0(V) + '(§11①8호 후단, 조심 2023지4991)' : '채무부담액'));
    if (!I._sub && !I._alt) {   
      if (famLow) { var a1 = burden(Object.assign({}, Iin, { burdenLow: 'N', _alt: 1 })); if (!a1.err) { famLow.alt = { total: a1.total, total10: a1.total10 }; dual.push('부담부증여 채무분 : 증여취득 의제 ' + won0((g ? g.total : 0)) + '(선택 값, §7⑪4호 각 목 외의 부분 단서) / 채무부담액 유상취득 ' + won0(a1.total) + '(§7⑫)'); } }
      else if (I.fam && I.famProof && Ds > 0 && b) { var a3 = burden(Object.assign({}, Iin, { famProof: false, _alt: 1 })); if (!a3.err) { famAlt = { total: a3.total, total10: a3.total10, hit: !!famHit, gap: famHit ? famHit.gap : 0 };
        dual.push('부담부증여 채무분 : 채무부담액 유상취득 ' + won0((g ? g.total : 0) + b.total) + '(본값, §7⑫) / 채무 인수 사실 미증명 시 증여취득 세액 ' + won0(a3.total) + '(§7⑫ 단서, §7⑪)' + (famHit ? ' · 채무부담액과 시가인정액의 차액 ' + won0(famHit.gap) + (famHit.gap >= R.famAmt ? '(3억원 이상)' : '(시가인정액의 30% 이상)') + ', 증여취득 의제(§7⑪4호 각 목 외의 부분 단서) 적용 시에도 같은 세액 · 의제 배제 근거 = 행정안전부 회신(2026. 5. 26.) 언론 보도, 회신 원문 미열람' : '')); } }
      if (b && whole && (I.kind || 'house') === 'house' && b.mode === 'std') { var a2 = burden(Object.assign({}, Iin, { burdenRate: 'debt', _alt: 1 })), t1 = (g ? g.total : 0) + b.total; if (!a2.err && a2.total !== t1) dual.push('부담부증여 유상분 세율 : 전체 주택 취득당시가액 기준 ' + pct(b.S) + ' = 합계 ' + won0(t1) + '(본값, 조심 2023지4991) / 채무부담액 기준 ' + pct(a2.buy ? a2.buy.S : 0) + ' = 합계 ' + won0(a2.total)); }
    }
    [g, b].forEach(function (o) { if (o && o.dual) o.dual.forEach(function (x) { if (dual.indexOf(x) < 0 && /지방교육세|농어촌특별세/.test(x)) dual.push((o === g ? '무상분 ' : '유상분 ') + x); }); });
    var tot = (g ? g.total : 0) + (b ? b.total : 0), S = [], pr = function (k, fm) { return [['무상분', g ? fm(g[k]) : '—'], ['유상분', b ? fm(b[k]) : '—']]; }, id = function (v) { return v; };
    var add = function (i2, n, v, law, s2, pair) { S.push({ id: i2, n: n, v: v, law: law || '', s: s2 || '', pair: pair || null }); };
    add('split', '과세표준 구분', Vs, '§7⑫, §10의2⑥, 영 §14의4', debtAsGift ? '채무분도 증여(§7⑪)' : '시가인정액 − 채무부담액 / 채무부담액', [['무상분', giftPart], ['유상분', b ? Ds : 0]]);
    if (b && (I.kind || 'house') === 'house') add('cnt', '유상분 1세대 주택 수', b.cnt + '주택', '§13의2① 각 호 외의 부분 괄호, §13의3, 영 §28의4');
    add('std', '표준세율', '', '§11①2호 · §11①8호', '', pr('S', pct));
    add('heavy', '중과 판정', '', '§13의2①②', '', [['무상분', g ? (g.mode === 'std' ? '중과 아님' : '12% 중과') : '—'], ['유상분', b ? (b.mode === 'h8' ? '8% 중과' : b.mode === 'h12' ? '12% 중과' : '중과 아님') : '—']]);
    add('rate', '적용 세율(취득세)', '', '', '', pr('rate', pct));
    add('acq', '취득세', (g ? g.acq : 0) + (b ? b.acq : 0), '', '', pr('acq', id));
    if ((g && g.red && g.red.ok) || (b && b.red && b.red.ok)) add('red', '감면', -((g && g.red ? g.red.amt : 0) + (b && b.red ? b.red.amt : 0)), '지특법 §36의5', '', [['무상분', g && g.red ? g.red.amt : 0], ['유상분', b && b.red ? b.red.amt : 0]]);
    add('edu', '지방교육세', (g ? g.edu : 0) + (b ? b.edu : 0), '§151①1호', '', pr('edu', id));
    add('nong', '농어촌특별세', (g ? g.nongT : 0) + (b ? b.nongT : 0), '농특세법 §5①', '', pr('nongT', id));
    add('total', '납부할 세액', tot, '', '무상분 + 유상분');
    add('due', '신고·납부 기한', (g || b).due, '§20①', '취득일이 속하는 달의 말일부터 3개월');
    var pen = null;
    if (I.pen) {   
      if (g) delete g.pen; if (b) delete b.pen;
      pen = penalty(I.pen, { due: (g || b).due, acq: (g ? g.acq : 0) + (b ? b.acq : 0), edu: (g ? g.edu : 0) + (b ? b.edu : 0), nongT: (g ? g.nongT : 0) + (b ? b.nongT : 0), total: tot, total10: (g ? g.total10 : 0) + (b ? b.total10 : 0) });
      if (!pen.err) add('pen', '가산세', pen.total, '지방세기본법 §53, §55', '가산세 포함 ' + won0(pen.payNow));
    }
    return { famLow: famLow, famAlt: famAlt, whole: whole, pen: pen, steps: S, V: V, D: D, share: share, debtAsGift: debtAsGift, gift: g, buy: b, giftPart: giftPart, buyPart: b ? Ds : 0, total: tot, total10: (g ? g.total10 : 0) + (b ? b.total10 : 0),
      acq: (g ? g.acq : 0) + (b ? b.acq : 0), edu: (g ? g.edu : 0) + (b ? b.edu : 0), nongT: (g ? g.nongT : 0) + (b ? b.nongT : 0),
      due: (g || b).due, dueWhy: '부담부 증여 — 취득일이 속하는 달의 말일부터 3개월(§20①)', flags: f, dual: dual, defaults: dflt };
  }
  function flags(I, o) {
    var f = [], house = I.kind === 'house', c = I.cause;
    if (I.date && I.date < R.lawAsOf) f.push('취득일 ' + I.date.replace(/-/g, '.') + '. — 이 계산은 ' + R.lawAsOf.slice(0, 4) + '년 현행 세율, 중과, 감면 규정 그대로 · 당시 법(예 다주택 중과 §13의2 = 2020.8.12. 신설, 생애최초 감면 = 2020.7.10. 이후분)과 다를 수 있음 [확인 필요]');
    var tdy = I.today || (function () { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); })();
    if (o.due && o.due < tdy && !o.pen) f.push('신고·납부 기한 ' + o.due.replace(/-/g, '.') + '.경과 → 무신고, 납부지연 가산세 대상(지방세기본법 §53, §55) — 신고·납부일 입력 시 가산세 계산');
    if (o.cntX && o.cntX.self && !o.cntX.self.ok) f.push(o.cntX.self.n + ' 요건 미달 — ' + o.cntX.self.why.join(', ') + ' → 이번 주택 주택 수 산입');
    if (o.cntX && o.cntX.self && o.cntX.self.ok) f.push(o.cntX.self.n + ' : 주택 유형(건축물대장), 최초 유상승계 여부, 임대등록(2호 = 60일 이내 · 임대의무기간 내 매각·증여 시 제외) 서류 확인(영 §28의4②)');
    if (o.cntX && o.cntX.hx) f.push('주택 수 제외(영 §28의4⑥) 항목별 요건 확인 — 상속 = 상속개시일부터 5년(입주권·분양권이 주택이 되면 5년 이내이라도 주택), 1억원 이하 = 주택 수 산정일 현재 시가표준액, 공동상속은 지분 가장 큰 상속인(같으면 거주자 → 연장자) 주택(⑤)');
    if (o.famGift) f.push('배우자·직계존비속으로부터 취득한 주택 → 대가 지급 증명(취득자 소득, 소유재산 처분·담보, 상속·증여재산, 그 밖 재산) 없으면 증여 취득 의제 — 증명 시 유상 취득(§7⑪4호)');
    if (o.lowStd) f.push('시가표준액 1억원 이하 무상취득 = 시가인정액과 시가표준액 중 납세자가 정한 가액(§10의2②2호, 영 §14의2 · 지분이면 전체 지분 시가표준액, 부속토지만이면 전체 주택 시가표준액)');
    if (I.cause === 'gift' && I.kind !== 'house' && !o.lowStd && !(+I.part > 0)) f.push('무상취득 과세표준 = 시가인정액(취득일 전 6개월~후 3개월 매매·감정·경매·공매가액, 영 §14①) · 산정이 어려우면 시가표준액(§10의2②3호) · 감정가액 신고는 감정기관 둘(시가표준액 10억원 이하는 하나, 영 §14의3①)');
    if (o.pen && !o.pen.err) f.push('가산세 : 과소신고·신고 없이 매각 때 지방교육세·농어촌특별세 납부지연 가산세는 계산 제외 · 정당한 사유 감면(지방세기본법 §57①), 고지 후 3%·월 0.66%(§55①3·4호)는 미반영 [확인 필요] · 농특세 납부지연 = 국세기본법 §47의4(무신고 가산세 없음 §47의2① 괄호)');
    if (o.pen || o.dueRaw !== o.due || o.due > '2027-12-31') f.push('신고·납부 기한 특례(지방세기본법 §24①) : 토·일, 5.1. 노동절(3호 · 해마다), 양력 공휴일(1.1., 3.1., 5.5., 6.6., 8.15., 10.3., 10.9., 12.25. · 2026.5.11.부터 7.17. 제헌절)과 대체공휴일 자동 · 2024~2028 설·추석·부처님 오신 날·선거일·임시공휴일도 자동' + (o.due > '2028-12-31' ? ' — 2029년 이후 음력 공휴일·선거일·임시공휴일은 표 확인 전이라 자동 미반영 [확인 필요]' : o.due > '2027-12-31' ? ' — 2028년 설·추석·부처님 오신 날은 음력 환산값(월력요항 발표 전) [확인 필요]' : ''));   
    if (o.total10 !== o.total) f.push('납부세액 = 세목별 10원 미만 절사 ' + won0(o.total10) + '(국고금 관리법 §47①, 지방세기본법 §59) · 원 단위 합계 ' + won0(o.total));
    if (o.t2 && o.t2.extra > 0) f.push('일시적 2주택 처분 기한 내 미처분 시 추가 납부 ' + won0(o.t2.extra) + '(중과 ' + pct(o.t2.heavyRate) + ' − 이번 신고) — 사유발생일부터 60일 이내 신고·납부하면 가산세 없음(2026 개정)');
    if (I.kind === 'house' && I.adj) f.push('조정대상지역 지정 현황(2025.10.16. 현재 37곳) : 서울 전 지역, 경기 과천·광명·성남 분당·수정·중원·수원 영통·장안·팔달·안양 동안·용인 수지·의왕·하남 — 그 뒤 지정·해제는 국토교통부 공고로 확인');
    if (o.exr && o.exr.auto) f.push('시가표준액 1억원(수도권 밖 2억원) 이하 주택 → 중과 제외로 자동 계산(영 §28의2 1호) · 「도시 및 주거환경정비법」 정비구역, 「빈집 및 소규모주택 정비에 관한 특례법」 사업시행구역 안 주택은 제외 안 됨(같은 호 단서) — 해당하면 「정비구역 안」 칸을 켜고 다시');
    if ((I.ex === 'unsold' || I.ex === 'popRent') && I.date) {   
      if (I.date > R.exDateEnd) f.push((I.ex === 'unsold' ? '지방 준공 후 미분양 아파트(영 §28의2 17호)' : '인구감소지역 임대 등록 주택(영 §28의2 18호)') + ' 중과 제외는 2026.1.1.~2026.12.31. 취득분만 — 2026.12.3. 시행 판까지 연장 개정 없음 → 2027년 이후 취득은 중과로 계산 · [확인 필요]');
      else if (I.date >= '2026-10-01') f.push('중과 제외 기한 2026.12.31.(영 §28의2 17·18호) — 잔금일(취득일)이 2027년으로 넘어가면 중과 · 연장 개정 여부 확인 [확인 필요]');
    }
    if (I.date > '2026-12-31') f.push('2027년 이후 취득 — 지방세법, 지방세특례제한법 개정안(생애최초 감면 확대 등)은 2026.12.21. 국회 행정안전위원회 통과, 공포 전이라 미반영 · 2026.12.31. 일몰 규정(지특법 §6① 자경농민 농지 감면, 영 §28의2 17·18호 지방 미분양·인구감소지역 임대 중과 제외 등)은 법제처 현행 판(2026.12.14. 조회) 기준 연장 개정 공포 없음 → 현행 원문대로 감면·제외 없이 계산 · 연장 개정이 국회 통과·공포되면 결과가 달라짐 [확인 필요 — 공포 여부]');
    if (!house && I.selfFarmBuy) f.push('자경농민 농지 감면(지특법 §6①) : 농업을 주업으로 2년 이상 영농(또는 후계·청년창업형 후계농업경영인), 거주지·면적 기준(시행령) 확인 · 2년 이내 직접 경작하지 않거나 2년 미만 경작 후 매각·증여·다른 용도면 추징 · 2026.12.31. 일몰 — 연장 확인');
    if (!house) f.push('계산 제외 항목 : 고급선박(§13⑤5호), 과밀억제권역 공장 신설·증설(§13①), 자경농민 농지조성용 임야 감면(지특법 §6①) — 해당 시 별도 계산');
    if (c === 'split') f.push('공유물 분할 : 등기부등본상 본인 지분 초과분은 0.3% 대상 아님 → 초과분은 매매 또는 증여로 별도 계산(§11①5호, §15①4호 괄호)');
    if (c === 'alter') f.push('개수·지목변경 : 과세표준 = 개수 비용, 지목변경에 따른 증가액(§10의6①③) · 면적이 증가하는 개수는 증가분 원시취득 2.8%(§11③) · 지방교육세 없음(§151①1호 괄호)');
    if (o.cntPre) f.push('입주권·분양권 취득일(최초 분양은 분양계약일) 기준 주택 수 = 가장 빠른 취득일 기준(영 §28의4①) · 분양계약서, 등기사항증명서로 확인');
    if (o.noMv) f.push('시가인정액 산정 곤란 → 시가표준액 과세(§10의2②3호) · 평가기간(취득일 전 6개월~후 3개월) 매매·감정·경매·공매가액, 유사부동산 매매사례가액(영 §14⑤) 없음 확인');
    if (o.exr && !o.exr.ok) f.push('중과 제외 주택으로 선택, 요건 미달 — ' + o.exr.why + ' → 중과 제외 미적용');
    if (o.exr && o.exr.ok && ['rural', 'demolish', 'etc', 'popRent'].indexOf(I.ex) >= 0) f.push('중과 제외 주택 요건(용도, 기간 내 멸실·사용·등록 등)은 서류로 확인, 미충족 시 중과세율로 추징(영 §28의2 각 호 단서)');
    if (o.t2) f.push('일시적 2주택 : ' + o.t2.until.replace(/-/g, '.') + '.까지(신규 주택 취득일부터 ' + o.t2.years + '년) 종전 주택등 처분, 미처분 시 사유발생일부터 60일 이내 8% 세율과의 차액 신고·납부(2026년 개정, 가산세 없음) · 처분 기한 3년, 종전·신규 주택 모두 조정대상지역이면 2년(영 §28의5①, 2026.10.1. 시행)');
    if (house && c === 'buy' && I.owner !== 'corp' && o.cnt >= 2) f.push('주택 수 ' + o.cnt + ' = 1세대(배우자, 미혼 30세 미만 자녀 포함, 소득 있는 30세 미만 자녀, 65세 이상 부모 동거봉양 합가는 별도 세대) 기준, 주택 수 제외 요건 확인(영 §28의3, §28의4)');
    if (house && c === 'buy' && I.adj) f.push('조정대상지역 여부는 취득일(잔금일) 현재, 지정고시일 전 계약은 지정 전 취득 의제, 해제는 잔금일 기준');
    if (house && c === 'gift') f.push('증여 과세표준 = 시가인정액(매매사례가액, 감정가액 등, §10의2①), 3억원 판정은 시가표준액(공시가격, 지분 증여도 전체 주택 기준), 증여 중과 판정 시 1억원 이하 등 중과 제외 주택, 주택 수 제외 규정 미적용');
    if (house && c === 'buy') f.push('배우자, 직계존비속으로부터 취득한 경우 증여 의제, 대가 지급(소득, 재산 처분 등) 증명 시 유상, 2026 개정 : 대가와 시가인정액 차액이 3억원 이상 또는 30% 이상인 저가 매매는 증여(3.5%, 조정 3억원 이상은 12%)로 의제(§7⑪) — 시가인정액 입력 시 자동 판정');
    if (o.red) {
      if (!o.red.ok) f.push(o.red.n + ' 요건 미달 — ' + o.red.why.join(', ') + ' → 감면 미적용');
      else if (o.red.rateType) {
        f.push(o.red.n + ' : 감면율 ' + o.red.pct + '%' + (o.red.ord ? '(법률 ' + (o.red.pct - o.red.ord) + '% + 조례 ' + o.red.ord + '%)' : RLF[o.red.kind].ord ? '(법률 감면율, 조례 추가 감면 최대 25%는 관할 지방자치단체 조례 확인)' : '') + ', 지방교육세도 같은 비율 감면(§151①1호다목1))');
        f.push({ unsold: '법정 감면 25%(지특법 §33의3④, 2026.12.31.까지), 조례 추가 감면 25% 이내(지특법 §33의3⑤), 사업주체로부터 최초 유상취득(부담부증여 제외, 법인·단체 취득 제외), 실제 입주기간 1년 미만 아파트', rent: '취득일부터 60일 이내 임대사업자 등록, 건축주로부터 최초 유상취득, 임대의무기간 내 매각·증여 시 추징(지특법 §31의3③)', rent50: '10년 이상 장기임대, 20호 이상 취득 또는 보유, 임대의무기간 내 매각·증여 시 추징(지특법 §31의3③)', poor: '취득일부터 3개월 이내 상시 거주 개시, 2년 이상 거주(지특법 §33③) · 40㎡, 1억원 기준은 시행령 원문 미열람', depop: '인구감소지역·인구감소관심지역 소재, 3년 이내 매각·증여 시 추징(지특법 §75의5⑥) · 주택 가액 기준은 시행령 원문 미열람', vacant: '빈집 철거일부터 3년 이내 신축 취득(지특법 §75의6①)' }[o.red.kind] + ' 요건 확인');
      } else {
        f.push(o.red.n + ' 요건(무주택, 거주, 1가구 1주택 등)과 3년 이내 매각·증여·임대 시 추징(§36의3④, §36의5②) 확인');
        f.push(o.red.full ? '취득세 면제(산출세액이 감면 한도 이하) → 지방교육세 0(감면율 100%, §151①1호다목1))' : '세액공제 방식 감면 → 지방교육세 경감 없음(§151①1호다목1)은 감면율을 정하는 경우)');
        if (!o.nongEx) f.push('농어촌특별세 = 감면 반영 취득세분(표준세율 2%) × 10% + 감면세액 × 20%(농특세법 §5①1호·6호)');
      }
      if (I.relief === 'first') f.push('생애최초 감면 기한 2028.12.31.(지특법 §36의3①)');
      if (I.relief === 'first' && o.red.joint) f.push('공동 취득 생애최초 : 그 주택 총 감면액 ' + won0(o.red.cut0) + ' 이하(지특법 §36의3②) → 이 사람 한도 ' + won0(o.red.cut) + '(' + o.red.joint + ') · 공동 취득자끼리 배분하는 방법은 규정 없음(지분 비율 적용) → 관할 지자체 확인 · 감면 여부는 취득자별 판단(법제처 22-0447, 2022.11.25.)');
    }
    if (o.lux) f.push('고급주택 요건(시가표준액 9억원 초과 + 면적·시설) 확인, 고급주택 농어촌특별세는 「표준세율 2% + 8%」 × 10%로 계산([확인 필요])');
    if (o.metro) f.push('과밀억제권역 중과 : 법인 설립·전입 5년 이내 취득, 대도시 중과 제외 업종(영 §26), 사업용 여부, 산업단지 해당 여부 확인, 법령 원문으로 계산(§13①②⑥, §151①1호가목) — [확인 필요]');
    if (o.metro && I.hqLand && (I.metro === 'hq' || I.metro === 'both') && c !== 'new') f.push('§13① 부속토지 : 본점·주사무소 사업용(영 §25 — 사무소용, 복지후생시설 제외) 건축물을 신축·증축하는 경우만 · 토지를 먼저 사고 5년 이내에 본점 건축물을 신축하면 §13① 세율로 추징(§16①1호), 이미 §13② 로 낸 토지는 차액만 추가(조심 2020지0532, 2021.06.24.) · 본점용·다른 용도 겸용이면 부속토지를 면적으로 안분 [확인 필요]');
    if (!house && c === 'buy' && I.owner === 'corp' && !I.metro) f.push('법인이 대도시(수도권 과밀억제권역)에서 설립 5년 이내이면 §13② 중과 여부 확인');
    if (!house) f.push('주택 외 세율 = 법령 원문(§11①, §151, 농특세법 §5)으로 계산');
    if (o.I.share < 100) f.push('지분 취득 : 세율 판정은 전체 주택 가액, 과세표준은 지분만큼으로 둠(§11①8호 후단은 시가표준액 비율로 환산 — 직접 확인)');
    if (house && o.nongEx && I.area > 0) f.push('국민주택규모 = 전용 85㎡(수도권 밖 도시지역 아닌 읍·면 100㎡, 주택법 §2 6호), 부속토지는 용도지역별 배율 안만 비과세(농특세법 시행령 §4⑤)');
    f.push('끝수 : 원 미만 절사, 납부할 세액은 세목마다 10원 미만 절사 반영, 지방교육세 조례 가감(§151②)은 미반영');
    return f;
  }
  function split(tot, hb, hl, cb, cl) {
    var h = hb + hl, cm = cb + cl, all = h + cm; if (!(all > 0)) return null;
    var hEx = Math.floor(tot * h / all), cEx = tot - hEx;
    var hP = Math.round(h * 1000 / all), cP = 1000 - hP;   
    return { h: h, c: cm, all: all, hEx: hEx, cEx: cEx, hP: hP, cP: cP, hBook: Math.round(tot * hP / 1000), cBook: Math.round(tot * cP / 1000) };
  }
  function sumRate(o) {
    o = o || {};
    var r = calc({ kind: o.kind || 'land', cause: o.cause || 'buy', owner: o.owner || 'person', metro: o.metro || '', hqLand: !!o.hqLand, adj: !!o.adj, std: o.std || 0,
      area: o.area || 0, nH: o.nH || 0, price: o.price || 1000000000, date: o.date || '2026-01-01', cap: o.cap, corpNew: !!o.corpNew });
    if (r.err) throw new Error('ACQ.sumRate: ' + r.err.join(', '));
    var D = 100 * P;
    return { sum: r.sumRate / D, main: r.rate / D, edu: r.eRate / D, nong: r.nRate / D };
  }
  function xlTable() {
    var D = 100 * P, r = function (v) { return v / D; };
    return [
      ['G', '세율'], ['BASE', '중과기준세율', '§6 19호', r(R.base), 'r'],
      ['HLO', '주택 유상 6억원 이하', '§11①8호가목', r(R.hLo), 'r'], ['HHI', '주택 유상 9억원 초과', '§11①8호다목', r(R.hHi), 'r'],
      ['LO', '주택 유상 구간 아래(이하)', '§11①8호', R.lo, 'w'], ['HI', '주택 유상 구간 위(이하)', '§11①8호', R.hi, 'w'],
      ['HRDIV', '6억~9억 구간식 나눗수(3억원)', '§11①8호나목 (가액 × 2/3억원 − 3) × 1/100', R.hrDiv, 'w'], ['HRSUB', '6억~9억 구간식 차감 값', '§11①8호나목', R.hrSub, 'n'],
      ['SBUY', '주택 외 유상', '§11①7호나목', r(R.sBuy), 'r'], ['SBUYF', '농지 유상', '§11①7호가목', r(R.sBuyFarm), 'r'],
      ['SGIFT', '무상취득(증여)', '§11①2호', r(R.sGift), 'r'], ['SINH', '상속', '§11①1호나목', r(R.sInh), 'r'], ['SINHF', '농지 상속', '§11①1호가목', r(R.sInhFarm), 'r'],
      ['SNEW', '원시취득(신축)', '§11①3호', r(R.sNew), 'r'],
      ['G', '중과, 특례'], ['HEAVYSTD', '중과 산식 표준세율(1천분의 40)', '§13의2①②', r(R.heavyStd), 'r'], ['H8ADD', '8% 중과 = 중과기준세율 × 2', '§13의2①2호', r(R.h8Add), 'r'],
      ['H12ADD', '12% 중과 = 중과기준세율 × 4', '§13의2①1·3호, ②', r(R.h12Add), 'r'], ['LUXADD', '고급주택 + 중과기준세율 × 4', '§13⑤3호', r(R.luxAdd), 'r'],
      ['HQADD', '과밀억제권역 본점 신축 + 중과기준세율 × 2', '§13①', r(R.hqAdd), 'r'], ['METROMUL', '대도시 법인 표준세율 배수', '§13②⑥', R.metroMul, 'n'],
      ['ESTSUB', '대도시 법인 차감 세율(중과기준세율 × 2)', '§13②', r(R.estSub), 'r'], ['NSTD', '농특세 계산용 표준세율', '농특세법 §5①6호', r(R.nongStd), 'r'],
      ['GIFTHEAVY', '무상 중과 시가표준액(이상)', '영 §28의6①', R.giftHeavy, 'w'], ['LOWSTD', '무상 시가표준액 선택 가능(이하)', '§10의2②2호, 영 §14의2', R.lowStdMax, 'w'],
      ['NONGAREA', '농특세 비과세 국민주택규모(㎡ 이하)', '농특세법 §4 11호', R.nongArea, 'n'],
      ['G', '감면'], ['RMAX', '생애최초, 출산·양육 취득당시가액(이하)', '지특법 §36의3①, §36의5①', R.reliefMax, 'w'], ['FCUT', '생애최초 감면 한도', '지특법 §36의3①2호', R.firstCut, 'w'],
      ['FSMALL', '생애최초 소형주택 감면 한도', '지특법 §36의3①1호', R.firstSmall, 'w'], ['BCUT', '출산·양육 감면 한도', '지특법 §36의5①', R.birthCut, 'w'],
      ['G', '가산세'], ['PNO', '무신고', '지방세기본법 §53①', R.penNo, 'p'], ['PNOF', '무신고(부정행위)', '지방세기본법 §53②', R.penNoFraud, 'p'],
      ['PU', '과소신고', '지방세기본법 §54①', R.penUnder, 'p'], ['PUF', '과소신고(부정행위)', '지방세기본법 §54②', R.penUnderFraud, 'p'],
      ['PDAY', '납부지연 1일(분자)', '지방세기본법 §55①1호, 영 §34①', R.penDay, 'n'], ['PDAYD', '납부지연 1일(분모)', '영 §34①', R.penDayD, 'n'],
      ['PCAP', '납부지연 한도(미납세액의)', '지방세기본법 §55①', R.penCap, 'p'], ['PSELL', '신고 없이 매각(산출세액의)', '§21②', R.penSell, 'p']
    ].map(function (a) { return a.length === 2 ? { sec: a[1] } : { k: a[0], n: a[1], law: a[2], v: a[3], fmt: a[4] }; });
  }
  function tradeBase(o) {
    o = o || {}; var n = function (k) { return Math.max(0, Math.round(+o[k] || 0)); }, mvAll = n('mvIn'), sp = +o.share > 0 && +o.share < 100 ? +o.share : 100, mvIn = sp < 100 ? Math.floor(mvAll * sp / 100 + 1e-6) : mvAll;
    var sW = sp < 100 ? '(전체 ' + won0(mvAll) + ' × 지분 ' + sp + '%)' : '';
    if (o.type === 'dpay') { var dv = n('dpay') + n('payOut'), b1 = Math.max(dv, mvIn);
      return { base: b1, a: dv, b: mvIn, why: '대물변제 취득당시가액 = 대물변제액 ' + won0(dv) + (dv < mvIn ? ' < 시가인정액 → 시가인정액 ' + won0(mvIn) + sW : ''), law: '영 §18의4①1호가목' }; }
    var out = Math.max(0, n('mvOut') + n('payOut') + n('debtIn') - n('payIn') - n('debtOut')), b2 = Math.max(mvIn, out);
    return { base: b2, a: mvIn, b: out, why: '교환 취득당시가액 = MAX(받는 부동산 시가인정액 ' + won0(mvIn) + sW + ', 내주는 부동산 시가인정액 ± 정산금·채무 ' + won0(out) + ') = ' + won0(b2), law: '영 §18의4①1호나목' };
  }
  return { t2Years: t2Years, R: R, P: P, calc: calc, tradeBase: tradeBase, RLF: RLF, xlTable: xlTable, burden: burden, penalty: penalty, selfCheck: selfCheck, HXN: HXN, houseRate: houseRate, split: split, major: major, pct: pct, addY: addY, monthEndPlus: monthEndPlus, addDays: addDays, sumRate: sumRate, won0: won0 };
})();
if (typeof module !== 'undefined') module.exports = ACQ;
;
/* ==== 사본 : jongbu.html (기존 계산기를 못 읽을 때만 씀) ==== */
var LAWST = (function () {
  var T = {
    '소득세법': { bill: '2223414', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22151호' },
    '상속세및증여세법': { bill: '2223416', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22150호' },
    '종합부동산세법': { bill: '2223417', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22153호' },
    '농어촌특별세법': { bill: '2223418', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22147호' },
    '조세특례제한법': { bill: '2223419', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22152호' }
  };
  var A = { '소득': '소득세법', '상증': '상속세및증여세법', '종부': '종합부동산세법', '농특': '농어촌특별세법', '조특': '조세특례제한법' }, APPLY = true;   
  function get(k) { return T[A[k] || k] || null; }
  function on(k) { var ks = [].concat(k); return ks.length > 0 && ks.every(function (x) { var t = get(x); return !!t && (t.status === '공포' || (APPLY && !!t.passed)); }); }
  function dot(d) { return d ? d.slice(0, 4) + '.' + (+d.slice(5, 7)) + '.' + (+d.slice(8, 10)) + '.' : ''; }
  function tag(k) {
    var ks = [].concat(k), t = get(ks[0]) || T['소득세법'];
    if (on(ks)) return t.status === '공포' ? '개정법(' + (t.lawNo ? t.lawNo + ' · ' : '') + (t.promulgated ? dot(t.promulgated) + ' 공포' : '공포') + ')' : '개정법(' + dot(t.passed) + ' 국회 통과 · 공포 전)';
    return '개정법(' + dot(t.passed) + ' 국회 의결)';
  }
  function basis(k) {
    return on(k) ? '세법 기준 = ' + tag(k) + ' — 시행일(양도일·상속개시일·과세연도) 기준 자동'
                 : '세법 기준 = 현행법(기본) — ' + tag(k) + ' 값은 나란히 표시 · 공포되면 개정법이 기본';
  }
  return { T: T, get: get, on: on, tag: tag, basis: basis, apply: APPLY, asOf: '2026-12-22' };
})();
if (typeof module !== 'undefined') module.exports = LAWST;
var LAWST = (typeof LAWST !== 'undefined' && LAWST) ? LAWST : (function () { try { return typeof require === 'function' ? require('./공포상태_엔진.js') : null; } catch (e) { return null; } })();
var JBS = (function () {
  function lawOn() { try { return !!(LAWST && LAWST.on && LAWST.on('종합부동산세법')); } catch (e) { return false; } }
  function lawTag() { try { return LAWST && LAWST.tag ? LAWST.tag('종합부동산세법') : '개정법(2026.12.22. 공포)'; } catch (e) { return '개정법(2026.12.22. 공포)'; } }
  var EOK = 1e8, MAN = 1e4, INF = Infinity;
  var RATE = {
    cur2: [[3,.005],[6,.007],[12,.010],[25,.013],[50,.015],[94,.020],[INF,.027]], 
    cur3: [[3,.005],[6,.007],[12,.010],[25,.020],[50,.030],[94,.040],[INF,.050]], 
    y27_2: [[3,.005],[6,.007],[12,.013],[25,.015],[50,.020],[94,.027],[INF,.035]], 
    y27_3: [[3,.005],[6,.007],[12,.013],[25,.020],[50,.030],[94,.040],[INF,.050]], 
    y28:   [[3,.005],[6,.007],[12,.013],[25,.020],[50,.030],[94,.040],[INF,.050]]  
  };
  var PT_STD = [[0.6,.001],[1.5,.0015],[3,.0025],[INF,.004]];
  var PT_ONE = [[0.6,.0005],[1.5,.001],[3,.002],[INF,.0035]];
  var FIX = { e1: true, e3: true, e4: true, e5: true, s1: true, r1: true, r2: true };   
  function setFix(o) { var old = {}; Object.keys(FIX).forEach(function (k) { old[k] = FIX[k]; }); if (o) Object.keys(o).forEach(function (k) { if (k in FIX) FIX[k] = !!o[k]; }); return old; }
  function r4(v) { return FIX.s1 ? Math.round(v * 1e4) / 1e4 : v; }   
  function cl(v) { return isFinite(v) && v !== 0 ? +(+v).toPrecision(15) : v; }   
  function fl(v) { return FIX.e4 ? Math.floor(cl(v)) : v; }                   
  function rd(v) { return FIX.e4 ? Math.round(cl(v)) : v; }                  
  function fl10(v) { return Math.floor(cl(v) / 10) * 10; }                    
  function tr10(x) { return Math.trunc(cl(cl(x) * 1e10)) / 1e10; }          
  function prog(base, table) {
    var tax = 0, lo = 0, steps = [];
    for (var i = 0; i < table.length; i++) {
      var hi = table[i][0] * EOK, r = table[i][1];
      if (base > lo) { var part = Math.min(base, hi) - lo; tax += part * r; steps.push({ lo: lo, hi: hi, part: part, r: r }); }
      lo = hi;
    }
    return { tax: tax, steps: steps };
  }
  function clampR(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function ptFmv(price, one, rule) { if (rule && rule.fmvH != null) return one ? clampR(rule.fmvH, .3, .7) : clampR(rule.fmvH, .4, .8);
    if (!one || (rule && rule.fmvOne === false)) return .6; return price <= 3 * EOK ? .43 : price <= 6 * EOK ? .44 : .45; }
  function propTax(price, one, rule, cap, lim, sp) {
    var f = ptFmv(price, one, rule), base0 = price * f, base = (cap != null && cap < base0) ? cap : base0;
    if (FIX.e4) { base0 = Math.floor(cl(base0)); base = Math.floor(cl(base)); }
    var special = sp != null ? !!sp : (one && price <= 9 * EOK && !(rule && rule.special === false));
    var adj = rule && +rule.ptAdj ? clampR(+rule.ptAdj, -.5, .5) : 0, stdT = prog(base, PT_STD).tax * (1 + adj);   
    var t = fl(special ? (adj ? Math.min(prog(base, PT_ONE).tax, stdT) : prog(base, PT_ONE).tax) : stdT), city = fl(base * .0014), limited = false;
    if (lim && lim.tax != null && t > lim.tax) { t = fl(lim.tax); limited = true; }
    if (lim && lim.city != null && city > lim.city) { city = fl(lim.city); limited = true; }
    return { fmv: f, base: base, base0: base0, tax: t, special: special, city: city, edu: fl(t * .2), limited: limited };
  }
  function limRate(price, corp) { return corp ? 1.5 : price <= 3 * EOK ? 1.05 : price <= 6 * EOK ? 1.1 : 1.3; }
  function priorPT(prevPrice, price, one, rule) {
    var ruleOn = !(rule && rule.special === false), spNow = one && price <= 9 * EOK && ruleOn;
    var r0 = rule && rule.fmvH != null ? Object.assign({}, rule) : rule; if (r0 && r0.fmvH != null) delete r0.fmvH;   
    var p = propTax(prevPrice, one, r0, null, null, spNow);
    return { tax: p.tax, city: p.city };
  }
  function rateBy(yrs, t) { return yrs >= t[2][0] ? t[2][1] : yrs >= t[1][0] ? t[1][1] : yrs >= t[0][0] ? t[0][1] : 0; }
  var HOLD = [[5,.2],[10,.4],[15,.5]];
  var FMV28 = { lo: .7, hi: .8 };   
  function gOk(v) { return v != null && v !== '' && isFinite(+v) && +v > -1; }   
  function installment(tax) {
    var t = +tax || 0, later = t <= 250 * MAN ? 0 : t <= 500 * MAN ? t - 250 * MAN : t * .5;
    return { tax: t, can: t > 250 * MAN, later: later, now: t - later };
  }
  function calc0(inp, year) {   
    var corp = inp.owner === '법인';
    var hs = inp.houses.filter(function (h) { return h.price > 0 && (h.share == null || h.share > 0); });
    function sh(h) { return h.share == null ? 1 : h.share; }
    var one = !corp && !!inp.one && hs.length >= 1 && !inp.nonres;
    var jne = !corp && !one && !!inp.jointNoElect;            
    var ptOne = inp.ptOne != null ? !!inp.ptOne : one;         
    var hOne = function (h) { return h.ptOne != null ? !!h.ptOne && ptOne : ptOne; };   
    var n = one ? 1 : hs.filter(function (h) { return !h.xr; }).length;
    var sum = hs.reduce(function (a, h) { return a + r4(h.price * sh(h)); }, 0);   
    var residSum = hs.reduce(function (a, h) { return a + (h.resid && !h.ex ? r4(h.price * sh(h)) : 0); }, 0);   
    var exSum = hs.reduce(function (a, h) { return a + (h.ex && (h.crx !== false || (FIX.r1 && year >= 2027)) ? r4(h.price * sh(h)) : 0); }, 0);
    var anyAdj = hs.some(function (h) { return h.adj; });
    var notes = [];
    var ded, dedWhy;
    if (corp) { ded = 0; dedWhy = year === 2026 ? '법인 0원(§8①2호)' : '법인 0원(§8①3호나목 개정)'; }
    else if (jne) {
      if (year === 2026) { ded = 9 * EOK; dedWhy = '공동명의 각자 9억(§8①3호)'; }
      else if (residSum > 0) { ded = 9 * EOK; dedWhy = '공동명의 거주 각 9억(§8①2호 개정)'; }
      else { ded = 6 * EOK; dedWhy = '공동명의 비거주 각 6억(§8①2호 개정)'; }
    }
    else if (one) {
      if (year === 2026) { ded = 12 * EOK; dedWhy = '1세대 1주택 12억(§8①1호)'; }
      else if (residSum > 0) { ded = 14 * EOK; dedWhy = '실거주 1주택 14억(§8①1호 개정)'; }
      else { ded = 12 * EOK; dedWhy = '비거주 1주택 12억(§8①1호 개정)'; }
    } else if (year === 2026 || inp.multi === '9억') { ded = 9 * EOK; dedWhy = '9억(§8①3호' + (year === 2026 ? ')' : ' · 현행법 비교용)'); }
    else if (+inp.pubCorp > 0) { ded = 9 * EOK; dedWhy = '공익법인 등 9억(§8①3호 가목 개정)'; }
    else { var residAll = hs.reduce(function (a, h) { return a + (h.resid ? r4(h.price * sh(h)) : 0); }, 0); ded = 4 * EOK + 5 * EOK * (sum ? residAll / sum : 0); dedWhy = '4억 + 5억 × 거주주택 공시가 비중(§8①4호 개정)'; }
    var fmv;
    if (year === 2026) fmv = .6;
    else if (inp.fmvOpt === 'high') fmv = 1;   
    else if (year === 2027 || inp.fmvOpt === 'low') fmv = FMV28.lo;
    else fmv = (!one && !jne && (n >= 3 || anyAdj)) ? FMV28.hi : FMV28.lo;   
    var fmvBase = fmv;
    if (inp.fmvSet != null) fmv = clampR(inp.fmvSet, (FIX.r2 && year >= 2027) ? .7 : .6, 1);       
    else if (inp.fmvAdd) fmv = Math.min(1, fmv + inp.fmvAdd);    
    var base = fl(Math.max(0, sum - ded) * fmv);                
    var tbl, flat = null, tblName;
    var pubOne = !corp && +inp.pubCorp === 1;
    if (pubOne) {
      if (year === 2026) { tbl = RATE.cur2; tblName = '공익법인 등(§9②1호) 2주택 이하 세율'; }
      else if (year === 2027) { tbl = RATE.y27_2; tblName = '공익법인 등(§9②1호) 2027년분 2주택 이하 세율'; }
      else { tbl = RATE.y28; tblName = '공익법인 등(§9②1호) 2028년분 이후 단일 세율'; }
    } else if (corp) {
      flat = year === 2026 ? (n >= 3 ? .05 : .027) : year === 2027 ? (n >= 3 ? .05 : .035) : .05;
      tblName = '법인 단일 ' + (flat * 100).toFixed(1) + '%';
    } else if (year === 2026) { tbl = n >= 3 ? RATE.cur3 : RATE.cur2; tblName = n >= 3 ? '3주택 이상' : '2주택 이하'; }
    else if (year === 2027) { tbl = n >= 3 ? RATE.y27_3 : RATE.y27_2; tblName = n >= 3 ? '2027년분 3주택 이상' : '2027년분 2주택 이하'; }
    else { tbl = RATE.y28; tblName = '2028년분 이후 단일 세율(가액 기준)'; }
    var calcTax = fl(flat !== null ? base * flat : prog(base, tbl).tax);
    var ptHouse = (inp.houses || []).map(function () { return null; });
    var pts = hs.map(function (h) {
      var o1 = hOne(h), f0 = ptFmv(h.price, o1, inp.ptRule), cap = h.ptCap, lim = null;
      if (cap == null && h.prevPrice > 0) cap = h.prevPrice * f0 + h.price * f0 * .05;
      if (FIX.e3 && !h.new24) {
        var pr = h.ptPrev || (h.prevPrice > 0 ? priorPT(h.prevPrice, h.price, o1, inp.ptRule) : null), k = limRate(h.price, corp || +inp.pubCorp > 0);
        if (pr) lim = { tax: pr.tax * k, city: pr.city * k };
      }
      var p = propTax(h.price, o1, inp.ptRule, cap, lim), s = sh(h);
      if (inp.noCity) p.city = 0;   
      var tax0 = p.tax; if (+h.cut > 0) { p.tax = fl(p.tax * (1 - Math.min(1, +h.cut))); p.edu = fl(p.tax * .2); }   
      ptHouse[(inp.houses || []).indexOf(h)] = { tax: tax0, city: p.city, base: p.base, special: p.special, adj: inp.ptRule && +inp.ptRule.ptAdj || 0 };
      return { fmv: p.fmv, base: p.base * s, tax: p.tax * s, special: p.special, city: p.city * s, edu: p.edu * s, capped: p.base < p.base0, limited: p.limited };
    });
    var ptSum = pts.reduce(function (a, p) { return a + p.tax; }, 0);
    var h1 = hs.filter(hOne)[0];   
    var pf = ptOne && h1 ? ptFmv(h1.price, true, inp.ptRule) : ptFmv(0, false, inp.ptRule);   
    var ptStdAll = prog(sum * pf, PT_STD).tax;               
    var ptNum = (corp && FIX.e1 && !inp.ptNum04) ? prog(base * pf, PT_STD).tax : base * pf * .004;   
    var ptCredit;
    if (FIX.e4) ptCredit = ptStdAll > 0 ? Math.min(calcTax, Math.floor(cl(inp.ptExact ? ptSum * ptNum / ptStdAll : ptSum * tr10(ptNum / ptStdAll)))) : 0;      
    else { ptCredit = ptStdAll > 0 ? Math.min(calcTax, ptSum * ptNum / ptStdAll) : 0; ptCredit = Math.floor(ptCredit / 10) * 10; }   
    if (FIX.e1) ptCredit = Math.min(ptCredit, Math.floor(cl(ptSum)));   
    var afterPt = calcTax - ptCredit;
    var ageR = 0, holdR = 0, resR = 0, crRate = 0, crRaw = 0, crBase = 0, crCap = null, credit = 0;
    if (one) {
      ageR = inp.age >= 70 ? .4 : inp.age >= 65 ? .3 : inp.age >= 60 ? .2 : 0;
      holdR = rateBy(inp.hold || 0, HOLD);
      resR = residSum > 0 || inp.residCum ? rateBy((inp.resid || 0) + (year >= 2027 ? Math.min(4, Math.max(0, +inp.residAdd || 0)) : 0), HOLD) : 0;   
      var tenure = year === 2026 ? holdR : year === 2027 ? Math.max(holdR / 2, resR) : resR;
      crRate = Math.min(.8, ageR + tenure);
      crBase = fl(exSum > 0 && sum > 0 ? afterPt * (sum - exSum) / sum : afterPt);
      crRaw = !FIX.e4 ? crBase * crRate : (ageR + tenure > .8 ? fl(crBase * .8) : fl(crBase * ageR) + fl(crBase * tenure));
      crCap = year === 2027 ? 800 * MAN : year >= 2028 ? 600 * MAN : null;   
      credit = crCap === null ? crRaw : Math.min(crRaw, crCap);
    }
    var jbs = afterPt - credit;
    var capCut = 0, capInfo = null;
    if (!corp && inp.prev > 0) {
      var thisTot = ptSum + jbs, lim = inp.prev * 1.5;
      if (thisTot > lim) capCut = FIX.e4 ? jbs - Math.min(jbs, Math.max(0, fl(lim - ptSum))) : Math.min(jbs, thisTot - lim);   
      capInfo = { thisTot: thisTot, lim: lim };
    }
    jbs -= capCut;
    var duty7 = null;
    if (year >= 2027 && !corp) { duty7 = { thr: (one ? 14 : 9) * EOK, none: sum <= (one ? 14 : 9) * EOK }; if (duty7.none) { jbs = 0; capCut = 0; capInfo = null; dedWhy += ' · 공시가격 합계 ' + Math.round(sum / 1e4).toLocaleString() + '만원 ≤ ' + (one ? '14억' : '9억') + ' → 납세의무 없음(§7①' + (one ? '1호' : '3호') + ' 개정)'; } }
    var agri = inp.nongTrunc ? fl(jbs * .2) : rd(jbs * .2);   
    var instAmt = installment(jbs).later;
    var pay = jbs + agri;
    var hold = { prop: ptSum, city: pts.reduce(function (a, p) { return a + p.city; }, 0), edu: pts.reduce(function (a, p) { return a + p.edu; }, 0) };
    hold.total = hold.prop + hold.city + hold.edu + pay;
    var notice = { jbs: fl10(jbs), agri: fl10(agri), prop: fl10(hold.prop), city: fl10(hold.city), edu: fl10(hold.edu) };
    notice.pay = notice.jbs + notice.agri; notice.total = notice.pay + notice.prop + notice.city + notice.edu;
    return {
      year: year, corp: corp, one: one, n: n, sum: sum, ded: ded, dedWhy: dedWhy, fmv: fmv, fmvBase: fmvBase, base: base,
      tblName: tblName, calcTax: calcTax, ptSum: ptSum, ptCredit: ptCredit, afterPt: afterPt,
      exSum: exSum, crBase: crBase, ageR: ageR, holdR: holdR, resR: resR, crRate: crRate, crRaw: crRaw, crCap: crCap, credit: credit,
      capCut: capCut, capInfo: capInfo, jbs: jbs, agri: agri, pay: pay, installment: jbs > 250 * MAN, instAmt: instAmt, duty7: duty7,
      hold: hold, ptFmvs: pts.map(function (p) { return p.fmv; }), ptFmvLegal: hs.map(function (h) { var r0 = inp.ptRule ? Object.assign({}, inp.ptRule) : null; if (r0) delete r0.fmvH; return ptFmv(h.price, hOne(h), r0); }), fmvSet: inp.fmvSet != null, anySpecial: pts.some(function (p) { return p.special; }), ptCapped: pts.some(function (p) { return p.capped; }), ptOne: ptOne,
      ptLimited: pts.some(function (p) { return p.limited; }), ptHouse: ptHouse, notice: notice
    };
  }
  var L_COMB = [[15,.01],[45,.02],[INF,.03]];                 
  var L_COMB27 = [[15,.01],[45,.02],[INF,.04]];               
  var L_SEP = [[200,.005],[400,.006],[INF,.007]];             
  var PTL_COMB = [[0.5,.002],[1,.003],[INF,.005]];            
  var PTL_SEP = [[2,.002],[10,.003],[INF,.004]];              
  function rgOk(r) { if (!r || !r.length || r.length < 2) return null; var t = r.reduce(function (a, w) { return a + (+w > 0 ? +w : 0); }, 0); return t > 0 ? r.map(function (w) { return (+w > 0 ? +w : 0) / t; }) : null; }   
  function fireTax(b) { b = Math.max(0, b); var L = [[0, 6e6, 0, 0.0004], [6e6, 13e6, 2400, 0.0005], [13e6, 26e6, 5900, 0.0006], [26e6, 39e6, 13700, 0.0008], [39e6, 64e6, 24100, 0.001], [64e6, Infinity, 49100, 0.0012]];
    for (var i = 0; i < L.length; i++) if (b <= L[i][1]) return fl(L[i][2] + (b - L[i][0]) * L[i][3]); return 0; }
  var BUN = { farm: .0007, etc: .002, lux: .04 };                    
  var BLR = { gen: .0025, fac: .005, lux: .04, new5: .0125 };
  function land(inp, year, caps, prevTot) {
    caps = caps || {}; prevTot = prevTot || {};
    var lf = inp.ptFmvL != null ? clampR(inp.ptFmvL, .5, .9) : .7;   
    function capC(v, m) { return m != null && v > m ? fl(m) : v; }
    function part(sum, ded, tbl, ptTbl, top, ptMax, prevT, rg, ctMax) {
      var ptBase = fl(sum * lf), ptRaw = fl(prog(ptBase, ptTbl).tax);  
      var ptStdAll = ptRaw;   
      if (rg && rg.length > 1) ptRaw = rg.reduce(function (a, w) { return a + fl(prog(fl(sum * w * lf), ptTbl).tax); }, 0);
      var pt = (ptMax != null && ptRaw > ptMax) ? fl(ptMax) : ptRaw;
      var base = fl(Math.max(0, sum - ded));                   
      var t = fl(prog(base, tbl).tax);
      var cr = ptStdAll > 0 && ptRaw > 0 ? Math.min(t, pt, FIX.e4 ? fl10(pt * tr10((base * lf * top) / ptStdAll)) : pt * (base * lf * top) / ptStdAll) : 0;
      var j = t - cr, capCut = 0;
      if (prevT > 0 && pt + j > prevT * 1.5) { capCut = FIX.e4 ? j - Math.min(j, Math.max(0, fl(prevT * 1.5 - pt))) : Math.min(j, pt + j - prevT * 1.5); j -= capCut; }
      return { sum: sum, ded: ded, base: base, calcTax: t, pt: pt, ptRaw: ptRaw, ptCredit: cr, jbs: j, capCut: capCut, city: inp.noCity ? 0 : capC(fl(ptBase * .0014), ctMax), edu: fl(pt * .2) };
    }
    var c = part(inp.comb || 0, 5 * EOK, year >= 2028 ? L_COMB27 : L_COMB, PTL_COMB, .005, caps.comb, prevTot.comb, rgOk(inp.combSplit), caps.combC);
    var s = part(inp.sep || 0, 80 * EOK, L_SEP, PTL_SEP, .004, caps.sep, prevTot.sep, null, caps.sepC);
    var bBase = fl((inp.bldg || 0) * lf), bRaw = fl(bBase * .0025);   
    var bPt = (caps.bldg != null && bRaw > caps.bldg) ? fl(caps.bldg) : bRaw;
    var b = { pt: bPt, ptRaw: bRaw, genPt: bPt, genCity: inp.noCity ? 0 : capC(fl(bBase * .0014), caps.bldgC), edu: fl(bPt * .2), fire: 0, x: [] }; b.city = b.genCity;
    var bF = (inp.bldgF || []).filter(function (z) { return +z.v > 0; }), bFs = bF.reduce(function (a, z) { return a + z.v * z.w; }, 0);
    b.fire = bF.length && Math.abs(bFs - (inp.bldg || 0)) < Math.max(1, bFs * 1e-6) ? bF.reduce(function (a, z) { return a + fl(fireTax(fl(z.v * lf)) * z.w); }, 0) : fireTax(bBase);
    (inp.bldgX || []).forEach(function (o, i) {
      var xb = fl((+o.v || 0) * lf), raw = fl(fl(xb * (BLR[o.rk] || BLR.gen)) * (1 - Math.min(1, Math.max(0, +o.cut || 0)))), cp = caps.bx && caps.bx[i], pt = cp != null && raw > cp ? fl(cp) : raw, fire = fl(fl(fireTax(fl((+o.full || +o.v || 0) * lf)) * (+o.full > 0 ? Math.min(1, (+o.v || 0) / +o.full) : 1)) * (+o.fm || 1)), xCt = inp.noCity ? 0 : capC(fl(xb * .0014), caps.bxC && caps.bxC[i]);
      var q = { pt: pt, raw: raw, city: xCt, edu: fl(pt * .2), fire: fire, rk: o.rk, fm: +o.fm || 1 };
      b.x.push(q); b.pt += q.pt; b.ptRaw += raw; b.city += q.city; b.edu += q.edu; b.fire += fire; });
    var u = { sum: 0, pt: 0, ptRaw: 0, city: 0, edu: 0, x: [] };
    (inp.bun || []).forEach(function (o, i) {
      var ub = fl((+o.v || 0) * lf), rk = BUN[o.rk] ? o.rk : 'farm', raw = fl(fl(ub * BUN[rk]) * (1 - Math.min(1, Math.max(0, +o.cut || 0)))), cp = caps.bun && caps.bun[i], pt = cp != null && raw > cp ? fl(cp) : raw, cOn = o.city != null ? !!o.city : rk !== 'farm';
      var q = { pt: pt, raw: raw, city: inp.noCity || !cOn ? 0 : capC(fl(ub * .0014), caps.bunC && caps.bunC[i]), edu: fl(pt * .2), rk: rk };
      u.x.push(q); u.sum += +o.v || 0; u.pt += pt; u.ptRaw += raw; u.city += q.city; u.edu += q.edu; });   
    var jbs = c.jbs + s.jbs, agri = inp.nongTrunc ? fl(jbs * .2) : rd(jbs * .2);
    var hold = c.pt + s.pt + b.pt + c.city + s.city + b.city + c.edu + s.edu + b.edu + jbs + agri + b.fire + u.pt + u.city + u.edu;
    return { comb: c, sep: s, bldg: b, bun: u, jbs: jbs, agri: agri, pay: jbs + agri, fire: b.fire, hold: hold, ptFmv: lf };
  }
  function person(inp, year) {
    var h = (inp.houses && inp.houses.some(function (x) { return x.price > 0 && (x.share == null || x.share > 0); })) ? calc(inp, year) : null;
    var l = land(inp, year);
    var pay = (h ? h.pay : 0) + l.pay, hold = (h ? h.hold.total : 0) + l.hold;
    return { house: h, land: l, pay: pay, hold: hold };
  }
  function scenarios(hh, year) {
    var hs = hh.houses.filter(function (h) { return h.price > 0; });
    var A = hh.a, B = hh.b, out = [];
    function P(houses, who, extra) { return Object.assign({ owner: '개인', houses: houses, age: who.age, hold: who.hold, resid: who.resid, prev: null, multi: hh.multi === '9억' ? '9억' : '산식' }, who.nonres ? { nonres: true } : {}, who.residCum ? { residCum: true } : {}, +who.residAdd > 0 ? { residAdd: who.residAdd } : {}, hh.noCity ? { noCity: true } : {}, extra || {}); }
    function add(key, label, people) {
      var rs = people.map(function (p) { return person(p, year); });
      out.push({ key: key, label: label, n: people.length, pay: rs.reduce(function (a, r) { return a + r.pay; }, 0), hold: rs.reduce(function (a, r) { return a + r.hold; }, 0), parts: rs });
    }
    var one = hs.length === 1;
    add('solo', '대표 단독 명의', [P(hs, A, one ? { one: true, ptOne: true } : { one: false })]);
    if (one) {
      var half = [{ price: hs[0].price, adj: hs[0].adj, resid: hs[0].resid, share: .5 }];
      if (!A.nonres && !B.nonres) 
      add('jointElect', '부부 50:50, 1주택 특례 신청(본인 납세의무자)', [P([hs[0]], A, { one: true })]);
      if (!A.nonres && !B.nonres) 
      add('jointElectSp', '부부 50:50, 1주택 특례 신청(배우자 납세의무자)', [P([hs[0]], B, { one: true })]);   
      add('jointNo', '부부 50:50, 특례 미신청', [P(half, A, { jointNoElect: true, ptOne: true }), P(half, B, { jointNoElect: true, ptOne: true })]);
    } else {
      var ha = [], hb = [], sa = 0, sb = 0;                      
      hs.slice().sort(function (x, y) { return y.price - x.price; }).forEach(function (h) { if (sa <= sb) { ha.push(h); sa += h.price; } else { hb.push(h); sb += h.price; } });
      add('split', '부부 각자 명의로 나눔', [P(ha, A), P(hb, B)]);
      var halves = hs.map(function (h) { return { price: h.price, adj: h.adj, resid: h.resid, share: .5 }; });
      add('jointAll', '모든 주택 부부 50:50', [P(halves, A), P(halves, B)]);
    }
    add('corp', '법인 명의', [Object.assign(P(hs, A), { owner: '법인' })]);
    if (one && year >= 2027) { var jn = out.filter(function (x) { return x.key === 'jointNo'; })[0];
      out.forEach(function (x) { if ((x.key === 'jointElect' || x.key === 'jointElectSp') && jn && jn.pay < x.pay) { x.low = true; x.label += ' → 각자 과세가 적어 그 값(§10의2②)'; x.pay = jn.pay; x.hold = jn.hold; x.parts = jn.parts; } }); }
    return out;
  }
  function yearly(inp, o) {
    o = o || {};
    if (!o.chain || !(+o.start >= 2027)) return yearly0(inp, o);
    var N = Math.max(1, Math.min(30, Math.round(o.years || 4))), S = Math.round(o.start), u0 = 1 + (+inp.landUp > 0 ? +inp.landUp : 0), hz = function (h) { return Object.assign({}, h, { p1: h.price, price: h.new27 && S === 2027 ? 0 : +h.prevPrice > 0 ? +h.prevPrice : h.price, bstd: h.bstd > 0 ? h.bstd / (1 + (o.gb || 0)) : h.bstd, prevPrice: undefined, p27: undefined }); }, res0 = !!(inp.houses || []).some(function (h) { return h.resid; });
    var L = function (v, u) { return [{ v: (v || 0) / u, p1: v || 0 }]; }, z1 = function (z) { return Object.assign({}, z, { p1: z.v, p27: undefined }); };
    var X = Object.assign({}, inp, { houses: (inp.houses || []).map(hz), rents: (inp.rents || []).map(hz), combL: L(inp.comb, u0), sepL: L(inp.sep, u0), bldgL: L(inp.bldg, 1), bldgF: (inp.bldgF || []).map(z1), bun: (inp.bun || []).map(z1), bldgX: (inp.bldgX || []).map(z1),
      age: (inp.age || 0) - 1, hold: (inp.hold || 0) - 1, resid: (inp.resid || 0) - (inp.residCum && !res0 ? 0 : 1), prev: null, prev1: inp.prev, landUp: 0, prevComb: 0, prevSep: 0, prevComb1: inp.prevComb, prevSep1: inp.prevSep });
    var old = (inp.houses || []).filter(function (h) { return h.price > 0; }); if (S === 2027 && old.some(function (h) { return h.new27; }) && inp.owner !== '법인' && !(+inp.pubCorp > 0)) X.ptOne0 = old.filter(function (h) { return !h.new27; }).length === 1;   
    if (X.ptOne0 != null && !(+inp.prev > 0)) { var W0 = yearly0(Object.assign({}, X, { ptOne0: undefined, houses: X.houses.map(function (h) { return h.new27 ? Object.assign({}, h, { price: h.p1 }) : h; }) }), Object.assign({}, o, { start: S - 1, years: 1, chain: false, adjY: S })).rows[0].house; if (W0) X.prev1 = W0.ptSum + W0.jbs; }
    var Y = yearly0(X, Object.assign({}, o, { start: S - 1, years: N + 1, chain: false, adjY: S })), cum = 0;
    Y.rows = Y.rows.slice(1); Y.rows.forEach(function (r, i) { r.k = i + 1; cum += r.total; r.cum = cum; }); Y.total = cum; Y.N = N; Y.start = S; return Y;
  }
  function yearly0(inp, o) {
    o = o || {};
    var N = Math.max(1, Math.min(31, Math.round(o.years || 4)));   
    var S = Math.round(o.start || 2026), g = o.g != null ? o.g : 0, gb = o.gb || 0;   
    var reform = o.mode === 'reform', rs = Math.round(o.reformStart || 2027), keep = !!o.keepSpecial;
    function ruleYear(Y) { if (!reform || Y < rs) return 2026; return Y === rs ? 2027 : 2028; }
    function ruleLabel(Y) { var R = ruleYear(Y); return R === 2026 ? '현행' : R === 2027 ? '개정법 2027년분' : '개정법 2028년분~'; }
    function ov(m, Y) { var v = m ? m[Y] : null; return v != null && v !== '' && isFinite(+v) ? +v : null; }
    function ptRule(Y) { var r = (Y >= 2027 && !keep) ? { fmvOne: false, special: false } : null, hv = ov(o.ptFmvH, Y); if (hv != null) r = Object.assign({}, r || {}, { fmvH: hv }); if (Y === (o.adjY || S) && +inp.ptAdj) r = Object.assign({}, r || {}, { ptAdj: +inp.ptAdj }); return r; }   
    function pAt(v, p27, gg, k, p1) { if (p1 != null) return k ? p1 * Math.pow(1 + gg, k - 1) : v; return +p27 > 0 && S < 2027 && S + k >= 2027 ? +p27 * Math.pow(1 + gg, S + k - 2027) : v * Math.pow(1 + gg, k); }
    function sumAt(L, v, gg, k) { return L && L.length ? L.reduce(function (a, z) { return a + pAt(+z.v || 0, z.p27, gg, k, z.p1); }, 0) : (v || 0) * Math.pow(1 + gg, k); }
    function inpAt(k, Y) {
      var f = Math.pow(1 + g, k), fb = Math.pow(1 + gb, k);
      return Object.assign({}, inp, {
        houses: (inp.houses || []).map(function (h) { var x = Object.assign({}, h, { price: pAt(h.price, h.p27, gOk(h.g) ? +h.g : g, k, h.p1) }); if (x.bstd > 0) x.bstd *= fb; delete x.ptCap; delete x.prevPrice; delete x.ptPrev; return x; }),
        rents: (inp.rents || []).map(function (h) { return Object.assign({}, h, { price: pAt(h.price, h.p27, gOk(h.g) ? +h.g : g, k, h.p1), bstd: (h.bstd || 0) * fb, prevPrice: undefined }); }),   
        comb: sumAt(inp.combL, inp.comb, g, k), sep: sumAt(inp.sepL, inp.sep, g, k), bldg: sumAt(inp.bldgL, inp.bldg, gb, k), bldgF: (inp.bldgF || []).map(function (z) { return { v: pAt(+z.v || 0, z.p27, gb, k, z.p1), w: z.w }; }),
        bun: (inp.bun || []).map(function (z) { return Object.assign({}, z, { v: pAt(+z.v || 0, z.p27, g, k, z.p1) }); }), bldgX: (inp.bldgX || []).map(function (z) { var v = pAt(+z.v || 0, z.p27, gb, k, z.p1); return Object.assign({}, z, { v: v, full: +z.full > 0 && +z.v > 0 ? z.full * v / z.v : undefined }); }),
        age: (inp.age || 0) + k, hold: (inp.hold || 0) + k, resid: (inp.resid || 0) + (inp.residCum && !(inp.houses || []).some(function (h) { return h.resid; }) ? 0 : k),   
        ptRule: ptRule(Y), prev: null, fmvAdd: (o.fmvAdd && o.fmvAdd[Y]) || 0, fmvSet: ov(o.fmvSet, Y), fmvOpt: o.fmvOpt || undefined, ptFmvL: ov(o.ptFmvL, Y)
      });
    }
    function adjR(r, a) { var q = Object.assign({}, r || {}); delete q.ptAdj; if (a) q.ptAdj = a; return q; }
    function live(h) { return h.price > 0 && (h.share == null || h.share > 0); }
    function rentHold(x, k, Y, R, pX, pR) {
      var L = (x.rents || []); if (!L.some(live)) return null;
      var y = Object.assign({}, x, { houses: L, one: false, ptOne: !!x.rentPtOne, jointNoElect: false, prev: null, fmvSet: null, fmvAdd: 0 });
      y.houses = L.map(function (h, i) {
        if (k === 0) { var pv0 = (inp.rents[i] || {}).prevPrice; return pv0 > 0 ? Object.assign({}, h, { prevPrice: pv0 }) : h; }
        var ph = pX && pX.rents[i], one = !!x.rentPtOne && (h.ptOne == null || h.ptOne), f = ptFmv(h.price, one, x.ptRule); if (!(ph && ph.price > 0)) return h;
        var o = Object.assign({}, h, { ptCap: ph.price * f + h.price * f * .05 }), pv = pR && pR.ptHouse ? pR.ptHouse[i] : null, on = !(x.ptRule && x.ptRule.special === false);
        if (FIX.e3 && Y <= 2028 && pv) { var spNow = one && h.price <= 9 * EOK && on, aNow = x.ptRule && +x.ptRule.ptAdj || 0;
          o.ptPrev = (pv.special === spNow && (pv.adj || 0) === aNow) ? { tax: pv.tax, city: pv.city } : (function () { var p = propTax(ph.price, one, adjR(pX.ptRule, aNow), pv.base, null, spNow); return { tax: p.tax, city: p.city }; })(); }
        return o;
      });
      return calc(y, R);
    }
    function houseFire(L, x, ptOne) { return (L || []).reduce(function (a, h) { if (!live(h) || !(h.bstd > 0)) return a; var one = h.ptOne != null ? !!h.ptOne && ptOne : ptOne; return a + fireTax(fl(h.bstd * ptFmv(h.price, one, x.ptRule))) * (h.share == null ? 1 : h.share); }, 0); }
    var qPX = null, qPR = null, rows = [], cum = 0, prevX = null, prevHRaw = null, prevHRes = null, prevL = null, prevLRaw = null;
    for (var k = 0; k < N; k++) {
      var Y = S + k, R = ruleYear(Y), x = inpAt(k, Y), flags = [];
      if (k === 0 && inp.ptOne0 != null) x.ptOne = inp.ptOne0;
      var hs = x.houses.filter(live), hRes = null, hRaw = null;
      if (hs.length) {
        hRaw = calc(x.ptRule && +x.ptRule.ptAdj ? Object.assign({}, x, { ptRule: adjR(x.ptRule, 0) }) : x, R);                                     
        var y = Object.assign({}, x);
        if (k === 0) {
          y.prev = inp.prev;
          if ((inp.houses || []).some(function (h) { return h.prevPrice > 0; })) y.houses = x.houses.map(function (h, i) { var o = inp.houses[i]; return o && o.prevPrice > 0 ? Object.assign({}, h, { prevPrice: +o.prevPrice }) : h; });
        } else {
          y.prev = k === 1 && +inp.prev1 > 0 ? +inp.prev1 : prevHRaw ? prevHRaw.ptSum + prevHRaw.jbs : null;
          var ptOneK = x.ptOne != null ? !!x.ptOne : (x.owner !== '법인' && !!x.one && hs.length >= 1);
          var ruleOnK = !(x.ptRule && x.ptRule.special === false);
          y.houses = x.houses.map(function (h, i) {
            var oK = h.ptOne != null ? !!h.ptOne && ptOneK : ptOneK, ph = prevX.houses[i], f = ptFmv(h.price, oK, x.ptRule);   
            if (!(ph && ph.price > 0)) return h;
            var o = Object.assign({}, h, { ptCap: ph.price * f + h.price * f * .05 }), pv = prevHRes && prevHRes.ptHouse ? prevHRes.ptHouse[i] : null;
            if (FIX.e3 && Y <= 2028 && pv) {
              var spNow = oK && h.price <= 9 * EOK && ruleOnK, aNow = x.ptRule && +x.ptRule.ptAdj || 0;
              o.ptPrev = (pv.special === spNow && (pv.adj || 0) === aNow) ? { tax: pv.tax, city: pv.city } : (function () { var p = propTax(ph.price, oK, adjR(prevX.ptRule, aNow), pv.base, null, spNow); return { tax: p.tax, city: p.city }; })();
            }
            return o;
          });
        }
        hRes = calc(y, R);
        if (hRes.capCut > 0) flags.push('§10 상한 −' + Math.round(hRes.capCut / MAN).toLocaleString('ko-KR') + '만');
        if (hRes.ptCapped) flags.push('재산세 과표상한');
        if (hRes.ptLimited) flags.push('재산세 세부담상한(종전 §122)');
        if (Y >= 2027 && !keep && hRes.ptOne) flags.push('1주택 재산세 특례 종료');
      }
      var lRaw = land(x, R), lRes = lRaw, lP = null, caps0 = null;
      if (k === 0 && +inp.landUp > 0 && (x.comb > 0 || x.sep > 0)) {
        var u0 = 1 + +inp.landUp; lP = land(Object.assign({}, x, { comb: x.comb / u0, sep: x.sep / u0 }), R); caps0 = {};
        if (lP.comb.pt > 0) caps0.comb = lP.comb.pt * 1.5;
        if (lP.sep.pt > 0) caps0.sep = lP.sep.pt * 1.5;
        if (lP.comb.city > 0) caps0.combC = lP.comb.city * 1.5; if (lP.sep.city > 0) caps0.sepC = lP.sep.city * 1.5;
        lRes = land(x, R, caps0, { comb: lP.comb.pt + lP.comb.jbs, sep: lP.sep.pt + lP.sep.jbs });
        if (lRes.comb.pt < lRes.comb.ptRaw || lRes.sep.pt < lRes.sep.ptRaw) flags.push('§122 재산세 상한');
        if (lRes.comb.capCut + lRes.sep.capCut > 0) flags.push('§15 토지 상한');
      }
      if (k === 0 && (+inp.prevComb > 0 || +inp.prevSep > 0)) {   
        lRes = land(x, R, caps0 || {}, { comb: +inp.prevComb > 0 ? +inp.prevComb : lP ? lP.comb.pt + lP.comb.jbs : 0, sep: +inp.prevSep > 0 ? +inp.prevSep : lP ? lP.sep.pt + lP.sep.jbs : 0 });
        if (lRes.comb.capCut + lRes.sep.capCut > 0 && flags.indexOf('§15 토지 상한') < 0) flags.push('§15 토지 상한');
      }
      if (k > 0 && prevL) {
        var caps = {};
        if (prevL.comb.pt > 0) caps.comb = prevL.comb.pt * 1.5;
        if (prevL.sep.pt > 0) caps.sep = prevL.sep.pt * 1.5;
        if (prevL.bldg.genPt > 0) caps.bldg = prevL.bldg.genPt * 1.5;
        if (prevL.comb.city > 0) caps.combC = prevL.comb.city * 1.5; if (prevL.sep.city > 0) caps.sepC = prevL.sep.city * 1.5; if (prevL.bldg.genCity > 0) caps.bldgC = prevL.bldg.genCity * 1.5;
        var c15 = function (z) { return z.city > 0 ? z.city * 1.5 : null; }; caps.bxC = prevL.bldg.x.map(c15); caps.bunC = prevL.bun.x.map(c15);
        caps.bx = prevL.bldg.x.map(function (z) { return z.pt > 0 ? z.pt * 1.5 : null; }); caps.bun = prevL.bun.x.map(function (z) { return z.pt > 0 ? z.pt * 1.5 : null; });
        lRes = land(x, R, caps, { comb: k === 1 && +inp.prevComb1 > 0 ? +inp.prevComb1 : prevLRaw.comb.pt + prevLRaw.comb.jbs, sep: k === 1 && +inp.prevSep1 > 0 ? +inp.prevSep1 : prevLRaw.sep.pt + prevLRaw.sep.jbs });
        if (lRes.comb.pt < lRes.comb.ptRaw || lRes.sep.pt < lRes.sep.ptRaw || lRes.bldg.pt < lRes.bldg.ptRaw || lRes.bun.pt < lRes.bun.ptRaw) flags.push('§122 재산세 상한');
        if (lRes.comb.capCut + lRes.sep.capCut > 0) flags.push('§15 토지 상한');
      }
      var lProp = lRes.comb.pt + lRes.sep.pt + lRes.bldg.pt + lRes.bun.pt;
      var qRes = rentHold(x, k, Y, R, qPX, qPR), qh = qRes ? qRes.hold : { prop: 0, city: 0, edu: 0 }, qT = qh.prop + qh.city + qh.edu; qPX = x; qPR = qRes;
      var hFire = houseFire(x.houses, x, x.ptOne != null ? !!x.ptOne : (x.owner !== '법인' && !!x.one && !x.nonres)) + houseFire(x.rents, x, !!x.rentPtOne);
      var r = {
        k: k + 1, year: Y, rule: R, ruleLabel: ruleLabel(Y), age: x.age, hold: x.hold, resid: x.resid,
        houseSum: hRes ? hRes.sum : 0, landSum: x.comb + x.sep + lRes.bun.sum, bunSum: lRes.bun.sum, bldgStd: x.bldg + x.bldgX.reduce(function (a, z) { return a + z.v; }, 0),
        jbsH: hRes ? hRes.jbs : 0, jbsL: lRes.jbs, agri: (hRes ? hRes.agri : 0) + lRes.agri,
        jbsPay: (hRes ? hRes.pay : 0) + lRes.pay,
        prop: (hRes ? hRes.hold.prop : 0) + lProp + qh.prop, rentProp: qh.prop, rentLocal: qh.city + qh.edu, rent: qRes, hFire: hFire,
        local: (hRes ? hRes.hold.city + hRes.hold.edu : 0) + (lRes.hold - lProp - lRes.pay) + qh.city + qh.edu + hFire, fire: lRes.fire + hFire,   
        total: (hRes ? hRes.hold.total : 0) + lRes.hold + qT + hFire, house: hRes, land: lRes, flags: flags
      };
      cum += r.total; r.cum = cum;
      rows.push(r);
      prevX = x; prevHRaw = hRaw; prevHRes = hRes; prevL = lRes; prevLRaw = lRaw;
    }
    return { rows: rows, total: cum, N: N, start: S, g: g, gb: gb, mode: reform ? 'reform' : 'cur', reformStart: rs, keepSpecial: keep };
  }
  function household(base, objs, sp) {
    var live = (objs || []).filter(function (o) { return (o.price > 0 || o.land > 0) && !(o.owner !== 'joint' && o.share != null && !(+o.share > 0)); });
    var exNo = [];   
    live = live.map(function (o) { if (o.ex !== 'local' || !(o.price > 4 * EOK)) return o; exNo.push({ ex: 'local', why: '공시가격 4억원 초과(영 §4의2③1호)' }); return Object.assign({}, o, { ex: '' }); });
    var isRentH = function (o) { return (o.type === 'house' || o.type === 'otRes') && (o.ex === 'rent' || o.ex === 'exh'); };
    var rentList = live.filter(isRentH), rentOthers = live.filter(function (o) { return (o.type === 'house' || o.type === 'otRes') && !isRentH(o); });
    var rentOut = rentList.length > 0 && rentOthers.some(function (o) { return o.resid; });
    var nhAll = rentList.length + rentOthers.length;
    var pNew = function () { return { houses: [], rents: [], comb: 0, sep: 0, bldg: 0, bun: [], bldgX: [], combL: [], sepL: [], bldgL: [], bldgF: [] }; }, P = { me: pNew(), sp: pNew() }, any27 = live.some(function (o) { return +o.p27 > 0 || +o.land27 > 0; });
    var hObjs = live.filter(function (o) { return (o.type === 'house' || o.type === 'otRes') && !(rentOut && o.ex === 'rent') && o.ex !== 'exh'; });
    var nh = hObjs.length, joint1 = nh === 1 && hObjs[0].owner === 'joint';
    var jHh = !base.notOne && !(+base.pubCorp > 0) && !(Math.round(+base.hhOther || 0) > 0 && base.hhOtherJ !== false), jNr = !!base.nonres || !!(sp && sp.nonres);   
    var jointOne = joint1 && jHh && !jNr && hObjs[0].elect !== false, jointNo = joint1 && jHh && (jNr || hObjs[0].elect === false);
    var DEEM = ['temp', 'inh', 'local', 'land', 'pop', 'popw', 'pop3', 'unsold'], XR_ALWAYS = ['inh', 'small', 'unsold', 'pop', 'popw'], CRX = ['temp', 'inh', 'local', 'land'];
    function isDeemEx(o) { return !!o.ex && DEEM.indexOf(o.ex) >= 0; }
    var exList = hObjs.filter(isDeemEx), core = hObjs.filter(function (o) { return !isDeemEx(o); }), xrOnly = hObjs.filter(function (o) { return o.ex === 'small'; });
    var exCnt = {}, exMany = ''; exList.forEach(function (o) { exCnt[o.ex] = (exCnt[o.ex] || 0) + 1; }); Object.keys(exCnt).forEach(function (k) { if (k !== 'inh' && exCnt[k] > 1) exMany = { temp: '일시적 2주택', local: '지방 저가주택', land: '부속토지', pop: '인구감소지역 주택', popw: '인구감소관심지역 주택', pop3: '인구감소지역 주택', unsold: '준공 후 미분양주택' }[k] || k; });
    var exMix = Object.keys(exCnt).length > 1;
    var deem = false, exWhy = '', jointDeem = false, jointDeemNo = false, payer = null;
    if (exList.length) {
      var owners = hObjs.map(function (o) { return o.owner === 'sp' ? 'sp' : o.owner === 'joint' ? 'joint' : 'me'; });
      var sole = owners.filter(function (w) { return w !== 'joint'; }), hasJoint = owners.indexOf('joint') >= 0;
      var sameSole = sole.every(function (w) { return w === sole[0]; });
      if (core.length !== 1) exWhy = core.length === 0 ? '일반 주택 없음(§8④ 「1주택과 … 함께」)' : '일반 주택 ' + core.length + '채' + (xrOnly.length ? '(소형 신축주택은 1세대 1주택 판정 주택 수에 들어감)' : '');
      else if (exMany) exWhy = '주택 수 제외 사유 「' + exMany + '」 주택 2채 이상, 해당 규정 = 1채 기준';
      else if (exMix && base.exMix === false) exWhy = '서로 다른 주택 수 제외 사유 동시 해당, 간주 미적용 기준 계산';
      else if (!sameSole) exWhy = '두 주택 단독 소유자가 다름 — 영 §2의3① 「세대원 중 1명만」(「2026 주택과 세금」 p.121 사례①)';
      else if (hasJoint && hObjs.some(function (o) { return o.owner === 'joint' && o.elect === false; })) { jointDeemNo = true; exWhy = '부부 공동명의 주택 §10의2 특례 미신청 — 각자 과세'; }
      else if (hasJoint && jNr) { jointDeemNo = true; exWhy = '비거주자는 §10의2 공동명의 특례 적용 제외 · 각자 과세'; }
      else { deem = true; if (hasJoint) { jointDeem = true; payer = sole.length ? sole[0] : 'me'; } }
    }
    var notOne = !!base.notOne || +base.pubCorp > 0;   
    var hhOther0 = Math.max(0, Math.round(+base.hhOther || 0)), notOneHh = hhOther0 > 0 && !notOne && base.hhOtherJ !== false;
    if (hhOther0 > 0 && base.hhOtherJ !== false) notOne = true;   
    if (notOne && deem) { deem = false; jointDeem = false; payer = null; exWhy = '배우자 아닌 세대원(자녀 등)도 세대 주택 지분 소유 — 영 §2의3① 「세대원 중 1명만」(조심2026소2049)'; }
    var marryOne = !!base.marry && base.owner !== '법인' && !notOne && !exList.length && nh === 2 && hObjs.every(function (o) { return (o.owner === 'me' || o.owner === 'sp') && (o.share == null || o.share >= 1); }) && hObjs[0].owner !== hObjs[1].owner;
    var hAll = rentList.concat(rentOthers), hhO = Math.max(0, Math.round(+base.hhOther || 0));
    var ptxOf = function (o) { return !!o.ptx || (marryOne && base.marry === '5'); };
    var ptBy = hAll.some(ptxOf) || hhO > 0, ptPick = null;
    if (ptBy) {
      var ptCore = hAll.filter(function (o) { return !ptxOf(o); }), nPtCore = ptCore.length + hhO;
      if (nPtCore === 1) ptPick = ptCore[0] || null;
      else if (nPtCore === 0) ptPick = hAll.slice().sort(function (x, y) { return y.price - x.price; })[0] || null;
    }
    live.forEach(function (o) {
      if (isRentH(o)) {   
        var rs0 = o.share == null ? 1 : Math.max(0, Math.min(1, o.share));
        (o.owner === 'joint' ? [['me', rs0], ['sp', Math.round((1 - rs0) * 1e12) / 1e12]] : [[o.owner === 'sp' ? 'sp' : 'me', rs0]]).forEach(function (pp) {
          if (!(pp[1] > 0)) return; var rx = { price: o.price, share: pp[1], adj: false, resid: false };
          if (gOk(o.g)) rx.g = +o.g; if (+o.prevPrice > 0) rx.prevPrice = +o.prevPrice; if (+o.bstd > 0) rx.bstd = +o.bstd; if (ptBy) rx.ptOne = o === ptPick; if (+o.p27 > 0) rx.p27 = +o.p27; if (+o.cut > 0) rx.cut = +o.cut; if (o.new24) rx.new24 = true;
          P[pp[0]].rents.push(rx); });
        return;
      }   
      var s = o.share == null ? 1 : Math.max(0, Math.min(1, o.share));
      var parts = o.owner === 'joint' ? [['me', s], ['sp', FIX.s1 ? Math.round((1 - s) * 1e12) / 1e12 : 1 - s]] : [[o.owner === 'sp' ? 'sp' : 'me', s]];   
      if (jointOne && (o.type === 'house' || o.type === 'otRes')) parts = [[base.jointPayer === 'sp' ? 'sp' : 'me', 1]];   
      if (jointDeem && (o.type === 'house' || o.type === 'otRes')) parts = [[payer, 1]];   
      parts.forEach(function (pp) {
        var q = P[pp[0]], w = pp[1];
        if (!(w > 0)) return;
        if (o.type === 'house' || o.type === 'otRes') {
          var nrP = base.owner !== '법인' && (pp[0] === 'sp' ? !!(sp && sp.nonres) : !!base.nonres);
          var hx = { price: o.price, share: w, adj: !!o.adj, resid: !!o.resid && !nrP };   
          if (+o.p27 > 0) hx.p27 = +o.p27;
          if (gOk(o.g)) hx.g = +o.g;   
          if (+o.prevPrice > 0) hx.prevPrice = +o.prevPrice; if (o.new24) hx.new24 = true;   if (+o.bstd > 0) hx.bstd = +o.bstd;   
          if (ptBy) hx.ptOne = o === ptPick;   
          if (o.ex === 'small') hx.xr = true;
          else if (o.ex && o.ex !== 'rent') { hx.ex = o.ex; if (o.ex === 'pop3') hx.new27 = true; hx.crx = CRX.indexOf(o.ex) >= 0; hx.xr = XR_ALWAYS.indexOf(o.ex) >= 0 || (deem && (o.ex === 'temp' || o.ex === 'local' || o.ex === 'pop3')); }
          q.houses.push(hx);
        }
        else if (o.type === 'comb') { q.comb += r4(o.price * w); q.combL.push({ v: r4(o.price * w), p27: +o.p27 > 0 ? r4(o.p27 * w) : undefined }); }
        else if (o.type === 'sep') { q.sep += r4(o.price * w); q.sepL.push({ v: r4(o.price * w), p27: +o.p27 > 0 ? r4(o.p27 * w) : undefined }); }
        else if (o.type === 'bun') q.bun.push({ v: r4(o.price * w), p27: +o.p27 > 0 ? r4(o.p27 * w) : undefined, rk: o.rk || 'farm', city: o.city, cut: +o.cut || 0 });
        else if (o.type === 'otBiz') {
          if (o.price > 0) { if ((o.rk && o.rk !== 'gen') || +o.fm > 1 || +o.cut > 0) q.bldgX.push({ v: r4(o.price * w), p27: +o.p27 > 0 ? r4(o.p27 * w) : undefined, rk: o.rk || 'gen', fm: +o.fm || 1, cut: +o.cut || 0, full: o.price }); else { q.bldgF.push({ v: o.price, w: w, p27: +o.p27 > 0 ? +o.p27 : undefined }); q.bldg += r4(o.price * w); q.bldgL.push({ v: r4(o.price * w), p27: +o.p27 > 0 ? r4(o.p27 * w) : undefined }); } }
          q.sep += r4((o.land || 0) * w); if (o.land > 0) q.sepL.push({ v: r4(o.land * w), p27: +o.land27 > 0 ? r4(o.land27 * w) : undefined }); }
      });
    });
    var one = (nh === 1 && !notOne) || deem || marryOne, people = [];
    ['me', 'sp'].forEach(function (k) {
      var q = P[k];
      if (!q.houses.length && !q.rents.length && !q.comb && !q.sep && !q.bldg && !q.bun.length && !q.bldgX.length) return;
      if (!any27) { delete q.combL; delete q.sepL; delete q.bldgL; } if (!q.bun.length) delete q.bun; if (!q.bldgX.length) delete q.bldgX;
      var who = k === 'me' ? base : Object.assign({}, base, { owner: '개인', age: sp.age, hold: sp.hold, resid: sp.resid, prev: sp.prev != null ? sp.prev : null, nonres: !!sp.nonres, residCum: !!sp.residCum, residAdd: sp.residAdd != null ? sp.residAdd : base.residAdd, prevComb: sp.prevComb, prevSep: sp.prevSep });
      people.push({ key: k, label: k === 'me' ? '본인' : '배우자', inp: Object.assign({}, who, q, { one: one && !jointNo && q.houses.length > 0, ptOne: (ptBy ? q.houses.some(function (h) { return h.ptOne; }) : FIX.e5 ? nhAll === 1 : nhAll === 1) && (FIX.e5 ? who.owner !== '법인' && !(+base.pubCorp > 0) && !(who.nonres && base.nonresPtOne === false) : true), jointNoElect: jointNo, rentPtOne: !!q.rents.length && who.owner !== '법인' && !(+base.pubCorp > 0) && !(who.nonres && base.nonresPtOne === false) && (ptBy ? q.rents.some(function (h) { return h.ptOne; }) : nhAll === 1) }) });   
    });
    var nrOwn = hObjs.length > 0 && base.owner !== '법인' && hObjs.some(function (o) { return (o.owner !== 'sp' && !!base.nonres) || ((o.owner === 'sp' || o.owner === 'joint') && !!(sp && sp.nonres)); });
    return { people: people, nrOwn: nrOwn, exNo: exNo, nHouse: nh, nOt: hObjs.filter(function (o) { return o.type === 'otRes'; }).length, one: one, notOne: notOne || undefined, notOneHh: notOneHh || undefined, marryOne: marryOne || undefined, marry: marryOne ? base.marry : undefined, ptBy: ptBy || undefined, hhOther: hhO || undefined, jointOne: jointOne, jointPayer: jointOne ? (base.jointPayer === 'sp' ? 'sp' : 'me') : null, jointNo: jointNo, deem: deem, exMix: exMix || undefined, exList: exList, xrOnly: xrOnly, exWhy: exWhy, jointDeem: jointDeem, jointDeemNo: jointDeemNo, payer: payer, rentList: rentList, rentOut: rentOut };
  }
  var APPLY = [
    ['세제', ['현행', '현행', '현행', '현행'], ['현행', '개정법 2027년분', '개정법 2028년분', '2028년분과 같음(§9①2호 「2028년 이후」)']],
    ['1세대 1주택 기본공제', ['12억', '12억', '12억', '12억'], ['12억', '거주 14억, 비거주 12억', '거주 14억, 비거주 12억', '거주 14억, 비거주 12억']],
    ['그 외 기본공제(법인 0)', ['9억', '9억', '9억', '9억'], ['9억', '4억 + 5억 × 거주주택 공시가 비중(§8①4호 · ③ 칸 「9억」 = 현행법 비교용)', '같음', '같음']],
    ['종부세 주택분 공정시장가액비율(기본)', ['60%', '60%', '60%', '60%'], ['60%', '70%(법 하한 · 시행령 미정)', '3주택 이상, 조정지역(1주택 제외) 80%, 그 외 70%(정부 계획값 · 시행령 미정)', '2028과 같음']],
    ['종부세 주택분 세율(개인)', ['2주택 이하 0.5~2.7%, 3주택 이상 0.5~5.0%', '같음', '같음', '같음'], ['현행', '1·2주택 0.5~3.5%(6~12억 1.3%), 3주택 이상 0.5~5.0%(6~12억 1.3%)', '가액 기준 일원화 0.5~5.0%', '2028과 같음']],
    ['법인 세율', ['2.7% / 5.0%', '같음', '같음', '같음'], ['2.7% / 5.0%', '3.5% / 5.0%', '5.0%', '5.0%']],
    ['1세대 1주택 세액공제', ['연령 + 보유, 합계 80%', '같음', '같음', '같음'], ['연령 + 보유', '연령 + max(보유 × 1/2, 거주), 한도 800만', '연령 + 거주, 한도 600만', '2028과 같음']],
    ['세부담 상한(주택 §10, 토지 §15)', ['150%', '150%', '150%', '150%'], ['150%', '150%(개정 없음)', '150%', '150%']],
    ['종합합산 토지 세율', ['1~3%', '1~3%', '1~3%', '1~3%'], ['1~3%', '1~3%', '45억 초과 4%', '45억 초과 4%']],
    ['별도합산 토지, 토지 비율 100%', ['0.5~0.7%, 100%', '같음', '같음', '같음'], ['0.5~0.7%, 100%', '같음', '같음', '같음']],
    ['재산세 주택 공정시장가액비율', ['1주택 43~45%, 그 외 60%', '60%(영 §109①2호 단서 2026년도 한정)', '60%', '60%'], null],
    ['재산세 1주택 특례세율(§111의2)', ['9억 이하 0.05~0.35%', '종료(2026.12.28. 성립분까지)', '종료', '종료'], null],
    ['재산세 주택 세부담 상한(종전 §122)', ['105 / 110 / 130%', '105 / 110 / 130%', '105 / 110 / 130%(2028년분까지)', '없음(과세표준상한 §110③만)'], ['105 / 110 / 130%', '105 / 110 / 130%', '105 / 110 / 130%(2028년분까지)', '없음(과세표준상한 §110③만)']]   
  ];
  function applied(mode, keep, start) {
    var sh = Math.max(0, Math.round(+start || 2026) - 2026);
    return APPLY.map(function (r) {
      var v = (mode === 'reform' && r[2]) ? r[2] : r[1];
      if (keep && r[2] === null) v = [r[1][0], r[1][0] + '(연장 가정)', r[1][0] + '(연장 가정)', r[1][0] + '(연장 가정)'];
      return { item: r[0], y: sh ? [0, 1, 2, 3].map(function (i) { return v[Math.min(3, i + sh)]; }) : v };
    });
  }
  function officetel(inp, o, ot) {
    var base = (inp.houses || []).filter(function (h) { return h.price > 0; });
    var hp = ot.housePrice > 0 ? ot.housePrice : (ot.bldg || 0) + (ot.land || 0);
    var res = Object.assign({}, inp, { houses: base.concat([{ price: hp, adj: !!ot.adj, resid: false }]) });
    if (base.length >= 1) res.one = false;                     
    var biz = Object.assign({}, inp, { houses: base, sep: (inp.sep || 0) + (ot.land || 0), bldg: (inp.bldg || 0) + (ot.bldg || 0) });
    return { housePrice: hp, nRes: base.length + 1, oneLost: base.length >= 1 && !!inp.one && inp.owner !== '법인',
      without: yearly(Object.assign({}, inp, { houses: base }), o), res: yearly(res, o), biz: yearly(biz, o) };
  }
  var CASES = [
    { id: 'A-15억', d: '1주택 거주 60세 10년 · 공시 15억', inp: { one: 1, p: 15, age: 60, hold: 10, resid: 10 }, exp: { 2026: [27.6, 370.5] } },
    { id: 'A-20억', d: '같은 조건 · 공시 20억', inp: { one: 1, p: 20, age: 60, hold: 10, resid: 10 }, exp: { 2026: [91.0, 573.4] } },
    { id: 'A-35억', d: '같은 조건 · 공시 35억', inp: { one: 1, p: 35, age: 60, hold: 10, resid: 10 }, exp: { 2026: [453.9, 1354.8] } },
    { id: 'A-50억', d: '같은 조건 · 공시 50억', inp: { one: 1, p: 50, age: 60, hold: 10, resid: 10 }, exp: { 2026: [937.7, 2257.1] } },
    { id: 'B-15억', d: '1주택 거주 50세 2년 · 공시 15억', inp: { one: 1, p: 15, age: 50, hold: 2, resid: 2 }, exp: { 2026: [69.1, 412.0], 2028: [26.9, 369.8] } },
    { id: 'B-20억', d: '같은 조건 · 공시 20억', inp: { one: 1, p: 20, age: 50, hold: 2, resid: 2 }, exp: { 2026: [227.5, 709.9], 2028: [190.1, 672.5] } },
    { id: 'B-35억', d: '같은 조건 · 공시 35억', inp: { one: 1, p: 35, age: 50, hold: 2, resid: 2 }, exp: { 2026: [1134.7, 2035.6], 2028: [1698.5, 2599.4] } },
    { id: 'B-50억', d: '같은 조건 · 공시 50억', inp: { one: 1, p: 50, age: 50, hold: 2, resid: 2 }, exp: { 2026: [2344.3, 3663.7], 2028: [4015.7, 5335.1] } },
    { id: '사례①', d: '1주택 거주 70세 10년 · 공시 30억(p.44)', inp: { one: 1, p: 30, age: 70, hold: 10, resid: 10 }, exp: { 2026: [154.9, 916.3], 2027: [200.3, 961.7], 2028: [281.3, 1042.7] } },
    { id: '사례③', d: '1주택 거주 70세 10년 · 공시 50억(p.44)', inp: { one: 1, p: 50, age: 70, hold: 10, resid: 10 }, exp: { 2026: [468.9, 1788.3], 2027: [1205.5, 2524.9], 2028: [3295.7, 4615.1] }, prevY: { 2027: 2026 } }
  ];
  function runCases() {
    var rows = [];
    CASES.forEach(function (c) {
      var inp = { owner: '개인', one: !!c.inp.one, houses: [{ price: c.inp.p * EOK, adj: false, resid: true }], age: c.inp.age, hold: c.inp.hold, resid: c.inp.resid, prev: null, multi: '산식' };
      Object.keys(c.exp).forEach(function (y) {
        var py = c.prevY && c.prevY[y], r0 = py ? calc(inp, py) : null, r = calc(py ? Object.assign({}, inp, { prev: r0.ptSum + r0.jbs }) : inp, +y), e = c.exp[y];
        var g1 = Math.round(r.pay / 1000) / 10, g2 = Math.round(r.hold.total / 1000) / 10;
        rows.push({ id: c.id, d: c.d, year: +y, expJ: e[0], gotJ: g1, expH: e[1], gotH: g2, ok: Math.abs(g1 - e[0]) <= 0.15 && Math.abs(g2 - e[1]) <= 0.15 });
      });
    });
    return rows;
  }
  function calc(inp, year) { var r = calc0(inp, year); r.steps = hSteps(r, inp); return r; }
  function wonT(v) { return Math.round(v).toLocaleString('ko-KR') + '원'; }
  function pc(v) { return (Math.round(v * 10000) / 100) + '%'; }
  function liveH(h) { return h.price > 0 && (h.share == null || h.share > 0); }
  function hSteps(r, inp) {
    var S = [], add = function (id, n, v, law, s) { S.push({ id: id, n: n, v: v, law: law || '', s: s || '' }); };
    var nh = (inp.houses || []).filter(liveH).length;
    add('hsum', '주택 공시가격 합계', r.sum, '§8①, §2 3호', nh + '채' + (r.one ? ' · 1세대 1주택' : ''));
    add('ded', '(−) 기본공제', r.ded, '§8①', r.dedWhy);
    add('fmv', '(×) 공정시장가액비율', pc(r.fmv), r.year === 2026 ? '영 §2의4' : '개정법 §8①', r.fmv !== r.fmvBase ? '기본 ' + pc(r.fmvBase) + ' + 입력 %p' : r.year > 2026 ? (inp.fmvOpt === 'low' ? '법률 하한' : inp.fmvOpt === 'high' ? '법률 상한' : '정부 발표 기준, 시행령 미공포') : '');
    add('hbase', '과세표준', r.base, '§8①');
    add('rate', '세율', r.tblName, r.corp ? '§9②' : '§9①', r.corp ? '법인' : r.one ? '1세대 1주택' : '세율 주택 수 ' + r.n + '채');
    add('calc', '산출세액', r.calcTax, '§9①②');
    add('ptc', '(−) 재산세 중복분 공제', r.ptCredit, '§9③, 영 §4의3', '주택분 재산세 ' + wonT(r.ptSum) + (r.ptCapped ? ' · 과세표준상한(지방세법 §110③)' : '') + (r.ptLimited ? ' · 세부담상한(종전 §122)' : '') + (r.corp ? ' · 법인 분자 = 누진 표준세율' : ''));
    if (r.one) add('cr', '(−) 1세대 1주택 세액공제', r.credit, '§9⑤~⑨', '연령 ' + pc(r.ageR) + ' + 보유 ' + pc(r.holdR) + (r.year > 2026 ? ' · 거주 ' + pc(r.resR) : '') + ' → ' + pc(r.crRate) + (r.crCap ? ', 한도 ' + wonT(r.crCap) : '') + (r.exSum > 0 ? ', 공제 대상 산출세액(주택 수 제외분 제외) ' + wonT(r.crBase) : ''));
    if (r.capInfo) add('cap', '(−) 세부담 상한 초과분', r.capCut, '§10', '직전 연도 × 150% = ' + wonT(r.capInfo.lim));
    add('jbsH', '종합부동산세(주택분)', r.jbs);
    add('agriH', '농어촌특별세(주택분 20%)', r.agri, '농특세법 §5①8호');
    add('payH', '주택분 납부할 세액', r.pay, '§20, 영 §16①', (r.installment ? '분납 가능 ' + wonT(r.instAmt) + '(6개월 안)' : '분납 없음(종부세 250만원 이하)') + (r.notice ? ' · 고지 예상(10원 미만 버림) ' + wonT(r.notice.pay) : ''));
    return S;
  }
  function lSteps(l) {
    var S = [], add = function (id, n, v, law, s) { S.push({ id: id, n: n, v: v, law: law || '', s: s || '' }); };
    if (l.comb.sum > 0) add('lcomb', '종합합산 토지 종부세', l.comb.jbs, '§11~§15, §14①', '공시지가 ' + wonT(l.comb.sum) + ' − 5억 = 과세표준 ' + wonT(l.comb.base) + ' · 산출 ' + wonT(l.comb.calcTax) + ' − 재산세 공제 ' + wonT(l.comb.ptCredit) + (l.comb.capCut ? ' − 상한 ' + wonT(l.comb.capCut) : ''));
    if (l.sep.sum > 0) add('lsep', '별도합산 토지 종부세', l.sep.jbs, '§12①2호, §14④', '공시지가 ' + wonT(l.sep.sum) + ' − 80억 = 과세표준 ' + wonT(l.sep.base) + ' · 산출 ' + wonT(l.sep.calcTax) + ' − 재산세 공제 ' + wonT(l.sep.ptCredit) + (l.sep.capCut ? ' − 상한 ' + wonT(l.sep.capCut) : ''));
    if (l.comb.sum > 0 || l.sep.sum > 0) add('agriL', '농어촌특별세(토지분 20%)', l.agri, '농특세법 §5①8호');
    return S;
  }
  function rowSteps(r) {
    var S = [], add = function (id, n, v, law, s) { S.push({ id: id, n: n, v: v, law: law || '', s: s || '' }); };
    if (r.house) S = S.concat(r.house.steps || hSteps(r.house, { houses: [] }));
    S = S.concat(lSteps(r.land));
    if (r.land.bun && r.land.bun.pt > 0) add('bun', '분리과세토지 재산세(재산세 본세에 포함)', r.land.bun.pt, '지방세법 §111①1호다목', '공시지가 ' + wonT(r.land.bun.sum) + ' × ' + pc(r.land.ptFmv) + ' × ' + r.land.bun.x.map(function (z) { return (Math.round(BUN[z.rk] * 1e5) / 1e3) + '%'; }).filter(function (z, i, a) { return a.indexOf(z) === i; }).join(', ') + ', 종합부동산세 과세 제외');
    add('pay', '종부세 + 농특세', r.jbsPay, '', '주택분 + 토지분');
    add('prop', '재산세(본세)', r.prop, '지방세법 §111, §111의2', '물건별' + (r.rentProp > 0 ? ' · 합산배제 임대주택 ' + wonT(r.rentProp) + ' 포함' : ''));
    add('local', '도시지역분 + 지방교육세', r.local - (r.fire || 0), '지방세법 §112, §151');
    if (r.fire > 0) add('fire', '지역자원시설세(소방분)', r.fire, '지방세법 §146③', '건물 재산세 과세표준 × 0.04~0.12%' + (r.hFire > 0 ? ' · 주택은 건축물 시가표준액 × 재산세 공정시장가액비율' : ''));
    add('total', '보유세 합계', r.total, '', '종부세 + 농특세 + 재산세 + 도시지역분 + 지방교육세' + (r.fire > 0 ? ' + 소방분' : ''));
    return S;
  }
  var ORD = ['hsum', 'ded', 'fmv', 'hbase', 'rate', 'calc', 'ptc', 'cr', 'cap', 'jbsH', 'agriH', 'payH', 'lcomb', 'lsep', 'agriL', 'bun', 'pay', 'prop', 'local', 'fire', 'total'];
  function mergeSteps(list) {
    if (list.length === 1) return list[0].S;
    var out = [];
    ORD.forEach(function (id) {
      var xs = list.map(function (p) { return p.S.filter(function (x) { return x.id === id; })[0] || null; });
      var f = xs.filter(Boolean)[0]; if (!f) return;
      var num = xs.every(function (x) { return !x || typeof x.v === 'number'; });
      out.push({ id: id, n: f.n, law: f.law, s: '', v: num ? xs.reduce(function (a, x) { return a + (x ? x.v : 0); }, 0) : '',
        pair: list.map(function (p, i) { return [p.label, xs[i] ? xs[i].v : '—']; }) });
    });
    return out;
  }
  var EXN = { temp: '일시적 2주택(신규주택)', inh: '상속주택', local: '지방 저가주택', land: '부속토지만 소유', pop: '인구감소지역 주택', popw: '비수도권 인구감소관심지역 주택', unsold: '비수도권 준공 후 미분양주택', pop3: '수도권 밖 지역 주택(2027.1.1. 이후 취득)', small: '소형 신축주택(세율 적용 주택 수 제외)', rent: '합산배제 임대주택', exh: '합산배제 사원용 주택 등' };
  var EXQ = {
    temp: '1세대 1주택자가 종전주택 양도 전 신규주택 취득 · 과세기준일 현재 신규주택 취득일부터 3년 이내(취득 당시 두 주택 모두 조정대상지역이면 2년) · 9.16.~9.30. 신청',
    inh: '상속주택 · 상속개시일부터 5년 이내, 지분율 40% 이하, 지분 상당 공시가격 6억원(수도권 밖 3억원) 이하 중 하나',
    local: '공시가격 4억원 이하 · 수도권 밖 시·군(광역시의 구, 세종시 동 지역 제외), 광역시의 군, 세종시 읍·면 등 · 9.16.~9.30. 신청',
    land: '건물 소유자와 다른 부속토지만 소유 · 다른 1주택은 건물과 부속토지 모두 소유 · 신청 불요',
    small: '2024.1.10.~2027.12.31. 준공, 취득 · 전용 60㎡ 이하, 취득가액 6억원(수도권 밖 3억원) 이하, 아파트 제외 · 세율 적용 주택 수에서만 제외',
    rent: '임대사업자, 사업자 등록 · 9.16.~9.30. 합산배제 신고 · 매입임대는 임대개시일 공시가격 6억원(수도권 밖 3억원) 이하, 10년 이상, 임대료 증가율 5% 이내',
    exh: '사원용 주택, 기숙사, 미분양주택 등(영 §4) · 9.16.~9.30. 합산배제 신고',
    pop: '1주택 세대가 2024.1.4.~2029.12.31. 인구감소지역 주택 1채 취득 · 수도권, 광역시(군 제외), 종전주택과 같은 시·군·구 제외 · 기준시가 4억원(수도권 밖 9억원) 이하 · 9.16.~9.30. 신청',
    popw: '1주택 세대가 2025.11.28.~2029.12.31. 수도권 밖 인구감소관심지역 주택 1채 취득(광역시의 구 제외) · 종전주택과 다른 시·군·구 · 기준시가 4억원 이하 · 9.16.~9.30. 신청',
    pop3: '1주택 세대가 2027.1.1.~2029.12.31. 수도권 밖의 지역(인구감소지역, 인구감소관심지역 외) 주택 1채 취득 · 가액 요건 등 시행령 미공포 · 9.16.~9.30. 신청',
    unsold: '1주택 세대가 2024.1.10.~2026.12.31. 수도권 밖 준공 후 미분양주택을 사업주체로부터 최초 취득 · 전용 85㎡ 이하, 취득가액 7억원 이하 · 9.16.~9.30. 신청'
  };
  function judge(HH, base) {
    var n = HH.nHouse, ex = HH.exList || [], xo = HH.xrOnly || [], corp = base.owner === '법인', corpT = corp ? ' · 본인 = 법인(기본공제 0, 세액공제 없음)' : '';
    if (n >= 1 && corp) return '법인 — 1세대 1주택 아님(세대 주택 ' + n + '채 · 기본공제 0, 세액공제 없음 · §8①, §9②)';
    if (n >= 1 && +base.pubCorp > 0) return '공익법인 등 — 1세대 1주택 아님(법인 · 주택 ' + n + '채 · 기본공제 9억(§8①3호), ' + (+base.pubCorp === 1 ? '직접 공익목적 주택만·공공주택사업자 등 = 2주택 이하 세율(§9②1호)' : '개인 세율표(§9②2호)') + ' · 세액공제 없음)';   
    if (n >= 1 && (HH.nrOwn != null ? HH.nrOwn : base.nonres)) return '비거주자 — 1세대 1주택 아님(세대 주택 ' + n + '채 · 1세대 1주택자 = 거주자만, 영 §2의3① · 9억 공제, 세액공제 없음)';
    var otT = HH.nOt ? ' · 주거용 오피스텔 ' + HH.nOt + '채 포함' : '';
    var xoT = xo.length ? ' · 소형 신축주택 ' + xo.length + '채 = 세율 적용 주택 수에서만 제외(영 §4의3③3호바목1)' : '';
    if (HH.notOneHh && n >= 1) return '1세대 1주택 아님 — 동일 세대원 단독 명의 주택 보유(' + HH.hhOther + '채 · 영 §2의3① 「세대원 중 1명만이 … 1주택만을 소유」 · 입력 주택 ' + n + '채 · 해당 세대원 세액 별도)' + xoT + corpT;      
    if (ex.length) {
      var ew = ex.map(function (o) { return EXN[o.ex] || ''; }).join(', ');
      var tk = ex.some(function (o) { return ['pop', 'popw', 'pop3', 'unsold'].indexOf(o.ex) >= 0; }) ? '조특법 §71의2②·§98의9②' : '§8④';
      var crT = ex.every(function (o) { return ['pop', 'popw', 'pop3', 'unsold'].indexOf(o.ex) >= 0; }) ? '세액공제는 2026년분 전체분, 2027년분 이후 해당 주택분 산출세액 제외(개정 §9⑦5호, 6호)' : '세액공제는 해당 주택분 산출세액 제외(§9⑦⑨)';
      var jT = HH.jointDeem ? ', 공동명의 §10의2 특례 신청 = ' + (HH.payer === 'sp' ? '배우자' : '본인') + '에게 두 주택 전체 귀속(「2026 주택과 세금」 p.121)' : '';
      return '주택 ' + n + '채 중 ' + ex.length + '채 주택 수 제외(' + ew + ') → ' + (HH.deem ? '1세대 1주택(' + tk + jT + ' · 12억 공제, ' + crT + ')' : '1세대 1주택 아님(' + HH.exWhy + ')' + (ex.some(function (o) { return ['inh', 'pop', 'popw', 'unsold'].indexOf(o.ex) >= 0; }) ? ' · 상속주택, 인구감소(관심)지역, 준공 후 미분양은 세율 적용 주택 수에서만 제외(영 §4의3③3호나·바목)' : '')) + xoT + corpT;
    }
    if (HH.marryOne) return '혼인 합가 ' + (HH.marry === '5' ? '5년' : '10년') + ' 이내 — 본인, 배우자 각각 1세대 1주택(혼인 전부터 각자 1채 · 종부령 §1의2④ 혼인한 날부터 10년 동안 각각 1세대 · 각자 12억 공제, 나이·보유 세액공제)' + (HH.marry === '5' ? ' · 재산세 = 시가표준액이 높은 주택만 1세대 1주택(지방세법 시행령 §110의2①9호, ②2호)' : ' · 재산세 = 세대 2주택(혼인 5년 지남 · 지방세법 시행령 §110의2①9호)');   
    if (HH.notOne && n >= 1) return '1세대 1주택 아님(배우자 아닌 세대원(자녀 등)과 함께 소유 · 영 §2의3① 「세대원 중 1명만」, §10의2 특례는 배우자만 · 조심2026소2049 · 세대 주택 ' + n + '채)' + xoT + corpT;
    if (xo.length) return '1세대 1주택 아님(세대 주택 ' + n + '채 · 소형 신축주택도 1세대 1주택 판정 주택 수에 포함)' + xoT + corpT;
    return (n === 0 ? '주택 없음(토지, 건축물만)' : n === 1 ? '1세대 1주택(세대 주택 1채' + (HH.jointOne ? ', 부부 공동 = §10의2 특례 신청, 납세의무자 ' + (HH.jointPayer === 'sp' ? '배우자' : '본인') + '(영 §5의2③)' : HH.jointNo ? ', 부부 공동 = 특례 미신청, 각자 과세' : '') + ')' : '1세대 1주택 아님(세대 주택 ' + n + '채' + otT + ')') + corpT;
  }
  function assumeLines(YO, objs) {
    YO = YO || {}; var S0 = Math.round(YO.start || 2026), L = [], Ys = [0, 1, 2, 3].map(function (i) { return S0 + i; }), pc = function (v) { return Math.round(v * 1000) / 10 + '%'; };
    var g = YO.g != null ? YO.g : 0, gb = YO.gb || 0;
    L.push(Math.abs(g) < 1e-12 ? '가정 : 공시가격, 공시지가 연 상승률 0%(' + S0 + '년 공시가격 유지)' : '가정 : 공시가격, 공시지가 연 상승률 ' + pc(g));
    if ((objs || []).some(function (o) { return +o.p27 > 0 || +o.land27 > 0; }) && S0 < 2027) L.push('가정 : 2027년분 = 직접 입력한 2027년 공시가격, 이후 연도 = 그 금액에 연 상승률 적용');
    var hg = (objs || []).map(function (o, i) { return (o.type === 'house' || o.type === 'otRes' || o.type == null) && gOk(o.g) ? (o.type === 'otRes' ? '주거용 오피스텔' : '주택') + (i + 1) + ' ' + pc(+o.g) : null; }).filter(Boolean);
    if (hg.length) L.push('가정 : ' + hg.join(', ') + '(주택별 공시가격 연 상승률, 그 외 공통 ' + pc(g) + ')');
    if (Math.abs(gb) > 1e-12) L.push('가정 : 건축물 시가표준액 연 변동률 ' + pc(gb) + '(기본 0%)');
    function one(m, nm, rng, lo, hi, loY) {
      var a = Ys.filter(function (y) { return m && m[y] != null && m[y] !== '' && isFinite(+m[y]); });
      if (a.length) L.push('가정 : ' + nm + ' ' + a.map(function (y) { var v = +m[y], c = clampR(v, loY ? loY(y) : lo, hi); return y + ' ' + pc(c) + (Math.abs(c - v) > 1e-12 ? '(입력 ' + pc(v) + ' → 법 범위로 맞춤)' : ''); }).join(', ') + ' · 나머지 연도 = 법정 비율 · 법 범위 ' + rng);
    }
    if (YO.mode !== 'cur') L.push('가정 : 종합부동산세 주택분 공정시장가액비율 = ' + (YO.fmvOpt === 'low' ? '법률 하한 70%' : YO.fmvOpt === 'high' ? '법률 상한 100%' : '정부 발표 기준(2027년분 70%, 2028년분 이후 3주택 이상 또는 조정대상지역 80%, 그 외 70%)') + ', 법률 범위 70% 이상 100% 이하(법 §8①), 시행령 미공포 · 토지분 100%(영 §2의4②) · 거주 판정(법 §8①②), 부득이한 사유(법 §9⑩)는 시행령 미공포');
    var refY = function (y) { return FIX.r2 && YO.mode !== 'cur' && y >= (YO.reformStart || 2027) ? .7 : .6; };   
    one(YO.fmvSet, '종부세 주택분 공정시장가액비율', '60~100%(종부세법 §8① · 2027년분~ 개정법 70~100%)', .6, 1, refY);
    one(YO.ptFmvH, '재산세 주택 공정시장가액비율', '40~80%, 1세대 1주택 30~70%(지방세법 §110①2호)', .3, .8);
    one(YO.ptFmvL, '재산세 토지, 건축물 공정시장가액비율', '50~90%(지방세법 §110①1호)', .5, .9);
    return L;
  }
  function notesOf(HH, YO, anySpecial) {
    var S0 = Math.round((YO && YO.start) || 2026), todo = [
      '개정 종합부동산세법(법률 제22153호, 2026.12.22. 공포) — 부칙 §1 2027.1.1. 시행, 종합합산토지 세율(§14①) 2028.1.1. 시행 · 공정시장가액비율, 거주 판정 등 시행령 미공포',
      '종합부동산세 주택분 공정시장가액비율 — 법률 범위 70% 이상 100% 이하(법 §8①), 정부 발표 기준 2027년분 70%, 2028년분 이후 3주택 이상 또는 조정대상지역 80%, 그 외 70% · 조정대상지역 주택분에만 80%를 적용하는 해석은 미반영',
      '거주 판정 — 취학, 질병 요양, 근무상 형편 등 부득이한 사유의 미거주는 거주로 간주(법 §8②, 사유는 시행령 사항) · 거주기간별 세액공제 산입기간은 합산 4년 이내(법 §9⑩)',
      '1세대 1주택자 외 기본공제 — 2027년분 이후 4억원 + 5억원 × 거주주택 가액 ÷ 주택 가액 합계(법 §8①4호), 2026년분 9억원',
      '재산세액 공제 분자의 표준세율 적용방법(영 §4의3) — 개인 1천분의 4, 법인 누진 표준세율 적용, 위임 시행규칙 조문 미확인 · 공제 한도는 부과 재산세액',
      '세부담 상한(법 §10, 영 §5) — 당해 연도 총세액은 과세표준상한 적용 후 재산세와 종합부동산세 합계, 직전 연도 총세액상당액은 당해 연도 주택을 직전 연도 가액, 법령으로 재계산한 금액',
      '토지분 재산세액 공제 분자(영 §5의3) — 최고세율(종합합산 1천분의 5, 별도합산 1천분의 4) 적용, 위임 시행규칙 조문 미확인',
      '공동명의 특례 미신청 부부 — 2028년분 이후 공정시장가액비율 70% 적용(세대 1주택, 시행령 미공포), 재산세액 공제 분모는 지분 공시가격 기준',
      '재산세 1세대 1주택 특례 — 공정시장가액비율 43~45%는 2026년도 납세의무 성립분 한정(지방세법 시행령 §109①2호 단서), 특례세율은 2026.12.28.까지 성립분(지방세법 §111의2, 법률 제17769호 부칙 §2) · 연장 개정 여부 미확인'
    ];
    if (anySpecial) todo.push('공시 9억 이하 1세대 1주택 재산세는 §111의2 특례세율로 계산함');
    var anyPrev = (HH.people || []).some(function (p) { return (p.inp.houses || []).some(function (h) { return h.prevPrice > 0; }); });   
    if (S0 >= 2027) todo.push('첫 과세연도 재산세 과세표준상한(지방세법 §110③), 종전 §122 세부담 상한, 종합부동산세 세부담 상한(법 §10) — ' + (S0 - 1) + '년 ' + (anyPrev ? '공시가격 입력값' : '공시가격을 당해 연도와 동일한 금액으로 가정') + ' 기준 재계산');
    else todo.push(anyPrev ? '직전 연도 공시가격 입력 주택 — 2026년분 재산세 과세표준상한(지방세법 §110③), 종전 §122 세부담 상한 반영, 직전 연도 재산세액은 재계산한 상당액으로 실제 고지세액과 차이 가능' : '직전 연도 공시가격 미입력 — 당해 연도와 동일 가정, 2026년분 재산세 과세표준상한(지방세법 §110③), 종전 §122 세부담 상한 미적용 · 공시가격 상승 주택은 직전 연도 공시가격 입력 필요');
    if (YO.mode === 'reform') todo.push('연도별 세율 — 2027년분 2주택 이하 0.5~3.5%, 3주택 이상 0.5~5.0%(법 §9①1호), 2028년분 이후 0.5~5.0% 단일(같은 항 2호) · 세액공제 한도 2027년분 800만원, 2028년분 이후 600만원(법 §9⑤)');
    if ((HH.jointOne || HH.jointNo || HH.jointDeem || HH.jointDeemNo)) todo.push('부부 공동명의 1주택(법 §10의2) — 2027년분부터 신청 시 각자 과세 합산액과 1인 과세액 중 적은 금액으로 결정 가능(같은 조 ②) · 신청기간 9.16.~9.30.');
    var FA = YO.fmvAdd || {};
    if ([2026, 2027, 2028, 2029].some(function (y) { return FA[y]; })) todo.push('종합부동산세 공정시장가액비율 가산 입력 — ' + [2026, 2027, 2028, 2029].map(function (y) { return y + '년 +' + Math.round((FA[y] || 0) * 100) + '%p'; }).join(', '));
    if ((HH.people || []).some(function (p) { return p.inp.comb > 0 || p.inp.sep > 0; })) 
    todo.push('토지분 세부담 상한(법 §15) — 직전 연도 총세액상당액은 주택분(영 §5②)과 같은 방법으로 재계산한 금액의 150% · 종합합산 과세표준 45억원 초과분 4%는 2028년분부터(법 §14①)');
    if (HH.nOt) 
    todo.push('주거용 오피스텔 — 사실상 현황 기준 주택 과세(지방세법 §106③), 주택공시가격이 없는 경우 시가표준액(종합부동산세법 §2 9호), 국세청 기준시가 입력 시 근사값');
    todo.push('1세대 1주택 간주(법 §8④, 조특법 §71의2②, §98의9②)와 세율 적용 주택 수 제외(영 §4의3③) — 선택한 사유의 요건 충족 전제');
    var EXL = (HH.exList || []).concat(HH.xrOnly || []).map(function (o) { return o.ex; });
    if (EXL.length) {
      if (EXL.indexOf('temp') >= 0) todo.push('일시적 2주택 요건(영 §4의2①) — 1세대 1주택자가 종전주택 양도 전 신규주택 취득 후 과세기준일 현재 3년 이내(취득 당시 두 주택 모두 조정대상지역이면 2년, 조정대상지역 공고 전 취득, 계약분 제외) · 9.16.~9.30. 신청(법 §8⑤) · 처분기한 경과 연도는 종전주택 미처분 시 2주택');
      if (EXL.indexOf('inh') >= 0) todo.push('상속주택 요건(영 §4의2②, §4의3③3호나목) — 상속개시일부터 5년 이내, 지분율 40% 이하, 지분 상당 공시가격 6억원(수도권 밖 3억원) 이하 중 하나 · 1세대 1주택 간주는 9.16.~9.30. 신청(법 §8⑤), 세율 적용 주택 수 제외는 보유현황 신고 시 서류 제출(영 §4의3④) · 과세표준에는 합산(서면-2024-부동산-0152, 2026.7.9.)');
      if (EXL.indexOf('local') >= 0) todo.push('지방 저가주택 요건(영 §4의2③) — 공시가격 4억원 이하 · 소재지는 수도권 밖 시·군, 광역시의 군, 세종시 읍·면, 경기·인천 인구감소지역 중 접경지역 · 9.16.~9.30. 신청(법 §8⑤)');
      if (EXL.indexOf('pop3') >= 0) todo.push('수도권 밖 지역 주택 요건(조특법 §71의2①3호, 법률 제22152호 신설) — 인구감소지역, 인구감소관심지역 외의 수도권 밖 지역 · 2027.1.1. 이후 취득분부터 2029.12.31.까지(부칙 §16) · 가액 요건, 제외 지역은 시행령 미공포 · 세율 적용 주택 수 제외 규정 미확인, 1세대 1주택 간주 시에만 반영');
      if (EXL.indexOf('pop') >= 0 || EXL.indexOf('popw') >= 0) { todo.push('인구감소지역 등 주택의 1세대 1주택 간주 요건(조특법 §71의2②③) — 1주택 세대가 2024.1.4.~2029.12.31. 인구감소지역 또는 수도권 밖 인구감소관심지역(2025.11.28. 이후 취득분) 주택 1채 취득 · 수도권(접경지역 제외), 광역시(군 제외), 종전주택과 같은 시·군·구 제외 · 기준시가 수도권 밖 인구감소지역 9억원, 그 외 4억원 이하 · 9.16.~9.30. 신청');
        todo.push('인구감소지역 등 주택의 세율 적용 주택 수 제외 요건(영 §4의3③3호바목3), 4)) — 2026.1.1. 이후 취득분, 기준시가 4억원(수도권 밖 인구감소지역 9억원) 이하, 보유현황 신고 시 서류 제출 · 2025년 이전 취득분은 1세대 1주택 간주 요건 충족 시에만 제외'); }
      if (EXL.indexOf('unsold') >= 0) todo.push('준공 후 미분양주택 요건(조특법 §98의9②③) — 수도권 밖, 전용 85㎡ 이하, 취득가액 7억원 이하, 사업주체로부터 최초 매매계약, 매매계약서 미분양 확인 날인 · 1세대 1주택 간주는 2024.1.10.~2026.12.31. 취득분, 9.16.~9.30. 신청 · 세율 적용 주택 수 제외는 2027.12.31.까지 취득분(영 §4의3③3호바목2)), 국세청 책자 「2026 주택과 세금」의 기한(2026.12.31.)과 차이가 있어 법령 기준 적용');
      if (EXL.indexOf('small') >= 0) todo.push('소형 신축주택 요건(영 §4의3③3호바목1)) — 2024.1.10.~2027.12.31. 준공, 취득, 전용 60㎡ 이하, 취득가액 6억원(수도권 밖 3억원) 이하, 아파트 제외(도시형 생활주택 포함), 사업주체로부터 최초 매매계약 · 세율 적용 주택 수에서만 제외, 과세표준과 1세대 1주택 판정 주택 수에는 포함 · 보유현황 신고 시 서류 제출(영 §4의3④)');
      if (EXL.some(function (k) { return ['pop', 'popw', 'pop3', 'unsold'].indexOf(k) >= 0; })) todo.push('인구감소지역 등 주택, 준공 후 미분양주택 보유 시 세액공제 — 2026년분은 두 주택 전체 산출세액 기준(법 §9⑦, ⑨에 제외 규정 없음, 예규와 심판례 미확인), 2027년분부터 해당 주택분 산출세액 제외(법 §9⑦5호, 6호)');
      if (HH.jointDeem || HH.jointDeemNo) todo.push('부부 공동명의와 1세대 1주택 간주 특례 병용 — 국세청 책자 「2026 주택과 세금」 p.121 사례 기준, 신청인에게 두 주택 지분 전체를 귀속하고 신청인의 연령, 보유기간으로 세액공제(영 §5의2⑥, ⑧) · 법 §10의2①, 영 §5의2②의 요건은 「1주택만 소유」 · 두 주택 모두 공동명의인 경우 본인을 납세의무자로 계산');
      if (EXL.indexOf('land') >= 0) todo.push('부속토지 요건(법 §8④1호) — 건물 소유자와 부속토지 소유자가 다른 주택의 부속토지 · 나머지 1주택은 건물과 부속토지 모두 소유 · 신청 불요 · 가액은 부속토지분 공시가격 · 세율 적용 주택 수에는 포함');
      todo.push('주택 수 제외 시 세액공제 — 제외 주택분 산출세액(재산세액 공제 후 세액을 공시가격으로 안분) 차감 후 공제율 적용(법 §9⑦, ⑪) · 재산세 1세대 1주택 특례는 세대 주택 수 기준(종합부동산세 간주 규정 미적용)');
      if (!HH.deem && (HH.exList || []).length) todo.push('1세대 1주택 간주 미적용 — ' + HH.exWhy + ' · 일시적 2주택, 지방 저가주택은 간주되는 경우에만 세율 적용 주택 수에서 제외(영 §4의3③3호라목, 마목)');
    }
    if (HH.notOneHh) todo.push('동일 세대원(자녀, 부모 등) 단독 명의 주택 보유 시 1세대 1주택 및 법 §8④ 간주 배제(영 §2의3①, 세대원 중 1명만 1주택 소유) · 동일 세대 여부(영 §1의2)는 사실판단 사항, 30세 미만 미혼 무소득 자녀는 부모 세대, 동거봉양 합가와 혼인은 10년간 각각 1세대');
    else if (HH.notOne) todo.push('배우자 외 세대원과 공동소유 시 1세대 1주택 배제(영 §2의3①, 조심2026소2049 2026.9.3., 종합부동산세과-47 2009.12.21.) · 동일 세대 여부(영 §1의2)는 사실판단 사항 · 재산세는 동일 세대 내 공동소유를 1주택으로 판정(지방세법 시행령 §110의2④ 단서)');
    var pp = HH.people || [], hasL = pp.some(function (p) { return p.inp.comb > 0 || p.inp.sep > 0 || p.inp.bldg > 0; }), hasB = (HH.nOt > 0), dflt = [
      '재산세 도시지역분 0.14%(지방세법 §112), 지방교육세는 재산세 본세의 20%(지방세법 §151)' + (hasL ? ', 토지 재산세는 동일 시·군·구 소재로 보아 합산' : ''),
      '주택 재산세 세부담 상한 — 주택공시가격 3억원 이하 105%, 6억원 이하 110%, 6억원 초과 130%, 법인, 공익법인 등 150%(종전 지방세법 §122, 법률 제19230호 부칙 §15에 따라 2028년분까지, 2024.1.1. 전 재산세 과세 주택 기준, 최초 과세연도 2024년 이후 선택 주택은 미적용), 과세표준상한(지방세법 §110③) 적용 세액과 비교하여 적은 금액',
      '끝수 처리(국고금 관리법 §47) — 과세표준, 산출세액, 재산세, 세액공제는 원 미만 버림, 농어촌특별세는 원 미만 반올림(홈택스 모의계산 방식), 고지세액은 세목별 10원 미만 버림',
      '세액공제 공제율 — 2026년분 연령별 + 보유기간별, 2027년분 연령별 + 거주기간별과 보유기간별(1/2) 중 높은 율, 2028년분 이후 연령별 + 거주기간별, 합계 80% 한도(법 §9⑤~⑪)',
      '연령, 보유기간, 거주기간 — 첫 과세연도 과세기준일 현재 기준, 이후 연도는 계속 보유, 계속 거주 가정으로 1년씩 가산',
      '세부담 상한 — 첫 과세연도는 입력한 전년도 세액 기준, 이후 연도는 직전 연도 재계산 세액의 150%(법 §10, §15, 지방세법 §122)',
      '소유 형태별 비교 — 주택만 대상, 명의만 변경하고 주택 수 제외 사유, 합산배제, 세부담 상한 동일 적용한 연간 보유세, 명의 이전에 따른 증여세, 취득세, 양도소득세 제외'
    ];
    if (pp.some(function (p) { return p.inp.bldg > 0 || (p.inp.bldgX || []).length; })) dflt.push('건축물 소방분 지역자원시설세 — 1동 전체 시가표준액에 누진세율 적용 후 지분율로 안분(지방세법 §146③), 도시지역분은 직전 연도 세액의 150% 한도(§122)');
    if (HH.jointOne || HH.jointNo) dflt.push('공동명의 납세의무자별 재산세 — 세대 세액 × 지분율(지방세법 §107①1호), 원 미만 유지');
    if (hasB) dflt.push('오피스텔 용도별 비교 — 해당 오피스텔만 반대 용도로 전환, 주거용은 세대 주택 수 포함, 업무용은 건축물분과 별도합산토지로 과세');
    if (pp.some(function (p) { return p.inp.owner === '법인' || +p.inp.pubCorp > 0; })) dflt.push('법인 세율 — 일반 법인은 법 §9②3호 단일세율, 공익법인 등은 같은 항 1호, 2호의 세율과 기본공제 9억원 적용');
    return { flags: todo, defaults: dflt };
  }
  function sumRows(Ys, P) {   
    return Ys[0].rows.map(function (r, i) {
      var o = { year: r.year, houseSum: 0, jbsPay: 0, prop: 0, local: 0, fire: 0, rentHold: 0, hFire: 0, total: 0 };
      Ys.forEach(function (Y) { var x = Y.rows[i]; o.houseSum += x.houseSum; o.jbsPay += x.jbsPay; o.prop += x.prop; o.local += x.local; o.fire += x.fire || 0; o.rentHold += (x.rentProp || 0) + (x.rentLocal || 0); o.hFire += x.hFire || 0; o.total += x.total; });
      if (P) o.parts = P.map(function (p, j) { return { key: p.key, label: String(p.label).replace(/\(.*$/, ''), row: Ys[j].rows[i] }; });
      return o;
    });
  }
  function untilOf(o, S) { return /^\d{4}-\d{2}-\d{2}$/.test(o.exUntil || '') ? o.exUntil : o.ex === 'temp' ? (S + 3) + '-05-31' : ''; }   
  function exBad(o, Y, YO) {
    if (!(o.type === 'house' || o.type === 'otRes' || o.type == null) || !o.ex) return '';
    if (o.ex === 'temp' || o.ex === 'inh') { var u = untilOf(o, YO.start); return u && u < Y + '-06-01' ? (o.ex === 'temp' ? '처분기한 경과' : '상속개시일부터 5년 경과') : ''; }
    if (o.ex === 'local') { var g = gOk(o.g) ? +o.g : (YO.g || 0), p = +o.p27 > 0 && YO.start < 2027 && Y >= 2027 ? o.p27 * Math.pow(1 + g, Y - 2027) : o.price * Math.pow(1 + g, Y - YO.start); return p > 4 * EOK ? '공시가격 4억원 초과' : ''; }
    if (o.ex === 'pop3') return Y < 2027 ? '2027.1.1. 이후 취득분부터 적용' : '';
    return '';
  }
  function core1(base, objs, sp, YO) {
    var HH = household(base, objs, sp), jOn = HH.jointOne || HH.jointDeem, alt = null, lowPick = [], altPeople = null;
    if (HH.jointOne || HH.jointNo || HH.jointDeem || HH.jointDeemNo) alt = household(base, objs.map(function (o) { return Object.assign({}, o, { elect: !jOn }); }), sp);
    var run = function (H, t) { return H.people.map(function (p) { return { key: p.key, label: p.label + (t || ''), inp: p.inp, cur: yearly(p.inp, Object.assign({}, YO, { mode: 'cur' })), reform: yearly(p.inp, Object.assign({}, YO, { mode: 'reform' })) }; }); };
    if (!HH.people.length) return { HH: HH, people: [] };
    var people = run(HH), pack = function (P, k) { return sumRows(P.map(function (p) { return p[k]; }), P); }, C = pack(people, 'cur'), F = pack(people, 'reform');
    if (jOn && alt && alt.people.length) {
      altPeople = run(alt, '(§10의2② 비교 · 각자 과세)'); var FA = pack(altPeople, 'reform');
      F = F.map(function (r, i) { var a = FA[i]; if (a && r.year >= (YO.reformStart || 2027) && a.jbsPay < r.jbsPay) { lowPick.push(r.year); return Object.assign({}, a, { lowPick: 'each' }); } return r; });
    }
    return { HH: HH, people: people, C: C, F: F, jOn: jOn, alt: alt, altPeople: altPeople, lowPick: lowPick };
  }
  function core2(base, objs, sp, YO) {
    if (!base.jointAuto) return core1(base, objs, sp, YO);
    var el = function (v) { return objs.map(function (o) { return o.owner === 'joint' ? Object.assign({}, o, { elect: v }) : o; }); }, py = base.jointPayer === 'sp' ? 'sp' : 'me', A = core1(base, el(true), sp, YO);
    if (!A.people.length || !A.jOn) return A;
    var L = [{ c: A, p: py }]; if (A.HH.jointOne) L.push({ c: core1(Object.assign({}, base, { jointPayer: py === 'me' ? 'sp' : 'me' }), el(true), sp, YO), p: py === 'me' ? 'sp' : 'me' }); L.push({ c: core1(base, el(false), sp, YO), p: 'each' });
    var k = YO.mode !== 'cur' && YO.start >= 2027 ? 'F' : 'C', main = YO.mode !== 'cur' ? 'F' : 'C', low = [], M0 = L.reduce(function (a, b) { return b.c[k][0].total < a.c[k][0].total ? b : a; }), P = M0.c, J1 = [];
    var R3 = { C: P.C, F: P.F }, by = function (z, r) { return r.lowPick === 'each' ? 'each' : z.p; };
    ['C', 'F'].forEach(function (m) { P[m] = R3[m].map(function (r, i) { var w = M0; L.forEach(function (z) { if (z.c[m][i].total < w.c[m][i].total) w = z; }); var o = w.c[m][i], b = by(w, o), q = w === M0 ? r : Object.assign({}, o, { lowPick: b === 'each' ? 'each' : 'one' }); if (m === main) { if (q !== r || r.lowPick) low.push(q.year); J1.push([q.year, b !== 'each', b]); } return q; }); });
    P.jointY = J1; P.lowPick = low; return P;
  }
  function core(base, objs, sp, YO) {
    var S = YO.start, N = Math.max(1, Math.min(30, Math.round(YO.years || 4))), M = {}, exEnd = [], sig = [], i, Y;
    var at = function (Y) { return objs.map(function (o, j) { var w = exBad(o, Y, YO); if (w) exEnd.push({ year: Y, i: j, ex: o.ex, why: w, until: untilOf(o, S), est: o.ex === 'temp' && !o.exUntil }); return w ? Object.assign({}, o, { ex: '', exWas: o.ex, ptx: o.ex === 'inh' ? undefined : o.ptx }) : o; }); };
    for (i = 0; i < N; i++) { Y = S + i; var L = at(Y), g = L.map(function (o) { return o.ex ? 1 : 0; }).join(''); sig.push(g); if (!M[g]) M[g] = core2(base, L, sp, YO); }
    var R = M[sig[0]]; if (!R.people.length) return Object.assign({}, R, { exEnd: exEnd });
    var mk = function (k) { var rows = sig.map(function (g, i) { var r = M[g][k][i], w = exEnd.filter(function (z) { return z.year === S + i; }); return w.length ? Object.assign({}, r, { exEnd: w, tempEnd: w[0].until || undefined }) : r; }); return { rows: rows, total: rows.reduce(function (a, r) { return a + r.total; }, 0) }; };
    return Object.assign({}, R, { C: mk('C'), F: mk('F'), exEnd: exEnd });
  }
  function norm(I) {
    I = I || {};
    var YO = Object.assign({ start: 2026, years: 4, g: 0, gb: 0, fmvAdd: {}, reformStart: 2027, keepSpecial: false, mode: lawOn() ? 'reform' : 'cur' }, I.yo || {}); if (!YO.mode) YO.mode = lawOn() ? 'reform' : 'cur'; if (+YO.start >= 2027 && YO.chain == null) YO.chain = true;
    return { base: Object.assign({ owner: '개인', age: 0, hold: 0, resid: 0, prev: null, multi: '산식', jointPayer: 'me', nonres: false }, I.base || {}), sp: Object.assign({ age: 0, hold: 0, resid: 0 }, I.sp || {}), objs: (I.objs || []).filter(function (o) { return o.price > 0 || o.land > 0; }), YO: YO };
  }
  function totals(I, d) {
    d = d || {}; var X = norm({ base: Object.assign({}, (I || {}).base, d.base), sp: Object.assign({}, (I || {}).sp, d.sp), objs: d.objs || (I || {}).objs, yo: Object.assign({}, (I || {}).yo, d.yo) }), K = core(X.base, X.objs, X.sp, X.YO);
    return K.people.length ? K[X.YO.mode !== 'cur' ? 'F' : 'C'].rows.map(function (r) { return { year: r.year, total: r.total, jbsPay: r.jbsPay }; }) : [];
  }
  function report(I) {
    I = I || {};
    var base = Object.assign({ owner: '개인', age: 0, hold: 0, resid: 0, prev: null, multi: '산식', jointPayer: 'me', nonres: false }, I.base || {});
    var sp = Object.assign({ age: 0, hold: 0, resid: 0 }, I.sp || {});
    var objs = (I.objs || []).filter(function (o) { return o.price > 0 || o.land > 0; });
    var YO = Object.assign({ start: 2026, years: 4, g: 0, gb: 0, fmvAdd: {}, reformStart: 2027, keepSpecial: false, mode: lawOn() ? 'reform' : 'cur' }, I.yo || {}); if (!YO.mode) YO.mode = lawOn() ? 'reform' : 'cur'; if (+YO.start >= 2027 && YO.chain == null) YO.chain = true;   
    var K0 = core(base, objs, sp, YO), HH = K0.HH;
    if (!HH.people.length) return { empty: true, HH: HH, judge: judge(HH, base), err: ['부동산 금액 입력 필요'] };
    var people = K0.people, C = K0.C, F = K0.F, jOn = K0.jOn, alt = K0.alt, altPeople = K0.altPeople, lowPick = K0.lowPick, tempEnd = K0.exEnd.filter(function (z) { return z.ex === 'temp'; }).map(function (z) { return z.year; });
    var tmpO = objs.filter(function (o) { return o.ex === 'temp'; }), MM = YO.mode !== 'cur' && YO.start >= 2027 ? F : C, nr = MM.rows[0];
    var now = { year: nr.year, jbsPay: nr.jbsPay, prop: nr.prop, local: nr.local, fire: nr.fire || 0, rentHold: nr.rentHold || 0, hFire: nr.hFire || 0, total: nr.total, houseSum: nr.houseSum };
    var altT = null;
    if (alt) altT = ['cur', 'reform'].map(function (mode) { return sumRows(alt.people.map(function (p) { return yearly(p.inp, Object.assign({}, YO, { mode: mode })); })).reduce(function (a, r) { return a + r.total; }, 0); });
    var stepsOf = function (r) { return mergeSteps(r.parts.map(function (p) { return { label: p.label, S: rowSteps(p.row) }; })); }, steps = stepsOf(nr), stepsY = (YO.mode !== 'cur' ? F : C).rows.map(function (r) { return { year: r.year, total: r.total, steps: stepsOf(r), pick: r.lowPick || '', ex: r.exEnd || '' }; });
    var anySpecial = people.some(function (p) { return (p.inp.houses || []).some(liveH) && calc0(p.inp, 2026).anySpecial; });
    var N = notesOf(HH, YO, anySpecial);
    if (HH.marryOne) N.flags.push('혼인 합가(종부령 §1의2④, 지방세법 시행령 §110의2①9호) — 혼인 전부터 각자 1주택, 혼인 후 추가 취득 없음, 경과기간은 선택값 기준 · 배우자는 거주자 가정 · 이후 연도도 같은 판정, 혼인 5년, 10년 경과 연도 미반영');
    if (HH.ptBy) N.flags.push('재산세 1세대 1주택 주택별 판정(지방세법 시행령 §110의2) — 주택 수 제외 주택(상속개시일부터 5년 이내 상속주택, 인구감소지역 등 주택, 혼인 5년 이내)은 표준세율과 60%, 잔여 1주택만 특례' + (HH.hhOther ? ' · 동일 세대원 단독 명의 주택 ' + HH.hhOther + '채 세대 주택 수 포함(해당 주택 세액 별도)' : '') + ' · 이후 연도도 같은 판정, 5년 경과 연도 미반영');
    var fireO = objs.filter(function (o) { return o.type === 'otBiz' && +o.price > 0; });
    if (fireO.length > 1 || fireO.some(function (o) { return o.owner === 'joint' || (o.share != null && +o.share < 1); })) N.flags.push('건축물 소방분 지역자원시설세(지방세법 §146③) — 납세의무자별 건축물 시가표준액(지분 상당액) 합계에 누진세율 적용, 건축물별 과세 시 세액 차이 가능');
    if (base.noCity) N.flags.push('도시지역분(지방세법 §112) 비과세 선택 — 입력한 전체 부동산에 적용');
    if (rgOk(base.combSplit)) N.flags.push('종합합산토지 재산세 — 시·군·구별 합산 누진세율(지방세법 §113①1호), 비율 ' + rgOk(base.combSplit).map(function (w) { return Math.round(w * 1000) / 10 + '%'; }).join(', ') + ' · 도시지역분, 종합부동산세는 합계 기준 · 배우자 명의 토지도 같은 비율 적용');
    if (+base.landUp > 0) N.flags.push('토지분 세부담 상한(지방세법 §122, 종합부동산세법 §15) — 직전 연도 공시지가 = 당해 연도 ÷ (1 + ' + Math.round(base.landUp * 1000) / 10 + '%), 직전 연도 세액은 재계산한 상당액으로 실제 고지세액과 차이 가능');
    var dual = [], m0 = MM === F ? 'reform' : 'cur', YL = nr.year + '년', yo1 = Object.assign({}, YO, { mode: m0 });
    var corpH = people.filter(function (p) { return p.inp.owner === '법인' && (p.inp.houses || []).some(liveH); });
    if (corpH.length) {
      var c04 = sumRows(people.map(function (p) { return yearly(Object.assign({}, p.inp, { ptNum04: true }), yo1); }));
      dual.push('법인 주택 재산세액 공제 분자(영 §4의3①) — 누진 표준세율(홈택스 법인 고지 2건 역산, 본 계산) ' + YL + ' 보유세 ' + wonT(nr.total) + ' / 1천분의 4(조문 문언, 서울행법 2023구합71483 계산례) ' + wonT(c04[0].total) + ' · 표준세율 적용방법을 위임한 시행규칙 조문 미확인');
    }
    var nrP = people.filter(function (p) { return p.inp.nonres && p.inp.owner !== '법인' && (p.inp.houses || []).some(liveH); });
    if (nrP.length && YO.start < 2027) {
      var nrAlt = base.nonresPtOne === false;   
      var HHn = household(Object.assign({}, base, { nonresPtOne: nrAlt }), objs, sp), nrT = sumRows(HHn.people.map(function (p) { return yearly(p.inp, yo1); }));
      if (Math.round(nrT[0].total) !== Math.round(nr.total)) { var L60 = '1세대 1주택 비해당 60%(국세청 「해외납세자 세금상식」 p.64)', L45 = '세대별 주민등록표 기준 1세대 1주택 43~45%(지방세법 시행령 §110의2① 문언, 비거주자 제외 문언 없음)';
        dual.push('비거주자 1주택 재산세 공정시장가액비율 — ' + (nrAlt ? L60 : L45) + ', 본 계산 ' + YL + ' 보유세 ' + wonT(nr.total) + ' / ' + (nrAlt ? L45 : L60) + ' ' + wonT(nrT[0].total) + ' · 예규, 심판례 미확인'); }
    }
    var row0 = function (flag) { return sumRows(people.map(function (p) { return yearly(Object.assign({}, p.inp, flag), Object.assign({}, yo1, { years: 1 })); }))[0]; }, nr0 = row0({});
    var e1r = row0({ ptExact: true });
    if (Math.round(e1r.jbsPay) !== Math.round(nr0.jbsPay)) dual.push('공제할 재산세액 끝수 — 홈택스 모의계산 방식(비율 소수 10자리 미만 버림 후 원 미만 버림, 본 계산) ' + YL + ' 종합부동산세, 농어촌특별세 ' + wonT(nr0.jbsPay) + ' / 곱셈 후 나눗셈(「2026 주택과 세금」 p.101) ' + wonT(e1r.jbsPay) + ' · 법령상 끝수 단계 규정 없음');
    var n2r = row0({ nongTrunc: true });
    if (Math.round(n2r.jbsPay) !== Math.round(nr0.jbsPay)) dual.push('농어촌특별세 끝수 — 홈택스 모의계산 반올림(본 계산) ' + YL + ' ' + wonT(nr0.jbsPay) + ' / 국고금 관리법 §47① 원 미만 버림 ' + wonT(n2r.jbsPay) + ' · 고지세액은 10원 미만 버림');
    var refMain = YO.mode !== 'cur', TG = lawTag(), LON = lawOn(), I1 = { base: base, sp: sp, objs: objs, yo: YO }, mr = (refMain ? F : C).rows, mt = (refMain ? F : C).total;
    var tot = function (L) { return L.reduce(function (a, r) { return a + r.total; }, 0); }, diff = function (L) { return L.length && L.some(function (r, i) { return Math.round(r.total) !== Math.round(mr[i].total); }); }, yrs = function (L) { return L.map(function (r, i) { return [r, mr[i]]; }).filter(function (z) { return Math.round(z[0].total) !== Math.round(z[1].total); }).map(function (z) { return z[0].year + '년 ' + wonT(z[1].total) + ' / ' + wonT(z[0].total); }).join(', '); };
    dual.push('2027년 이후 적용 법령 — ' + (refMain ? '개정 종합부동산세법(법률 제22153호, 본 계산) ' + YO.years + '년 보유세 ' + wonT(F.total) + ' / 종전 규정 유지 ' + wonT(C.total) : '종전 규정 유지(본 계산) ' + YO.years + '년 보유세 ' + wonT(C.total) + ' / 개정 종합부동산세법(법률 제22153호) ' + wonT(F.total)) + ', 개정 후 증감 ' + (F.total - C.total >= 0 ? '+' : '') + wonT(F.total - C.total) + ' · 연도별 개정 / 종전 : ' + C.rows.map(function (r, i) { return [r.year, r.year + '년 ' + wonT(F.rows[i].total) + ' / ' + wonT(r.total)]; }).filter(function (z) { return z[0] >= 2027; }).map(function (z) { return z[1]; }).join(', '));
    var alts = {}, anyH = people.some(function (p) { return (p.inp.houses || []).some(liveH); });
    if (refMain && anyH) {
      if (YO.fmvOpt !== 'low') { var aL = totals(I1, { yo: { fmvOpt: 'low' } }); if (diff(aL)) { alts.fmvLow = aL; dual.push('종합부동산세 주택분 공정시장가액비율 — ' + (YO.fmvOpt === 'high' ? '법률 상한 100%' : '정부 발표 기준(2028년분 이후 3주택 이상, 조정대상지역 80%)') + ', 본 계산 / 법률 하한 70%(법 §8①) : ' + yrs(aL) + ' · 시행령 미공포'); } }
      else { var aG = totals(I1, { yo: { fmvOpt: 'gov' } }); if (diff(aG)) { alts.fmvGov = aG; dual.push('종합부동산세 주택분 공정시장가액비율 — 법률 하한 70%(법 §8①), 본 계산 / 정부 발표 기준(2028년분 이후 3주택 이상, 조정대상지역 80%) : ' + yrs(aG) + ' · 시행령 미공포'); } }
      if (YO.fmvOpt !== 'high') { var aH = totals(I1, { yo: { fmvOpt: 'high' } }); if (diff(aH)) { alts.fmvHigh = aH; dual.push('종합부동산세 주택분 공정시장가액비율 — 본 계산 / 법률 상한 100%(법 §8①) : ' + yrs(aH) + ' · 법률 범위 70% 이상 100% 이하, 시행령 미공포'); } }
    }
    if (anyH || people.some(function (p) { return (p.inp.rents || []).length; })) { var aK = totals(I1, { yo: { keepSpecial: !YO.keepSpecial } }); if (diff(aK)) { alts.keep = aK; dual.push('재산세 1세대 1주택 특례(지방세법 §111의2, 영 §109①2호 단서) — ' + (YO.keepSpecial ? '2027년 이후 연장, 본 계산 / 2026년분까지 적용' : '2026년분까지 적용, 본 계산 / 2027년 이후 연장') + ' : ' + yrs(aK) + ' · 2026.12. 지방세법 개정분 미확인'); } }
    if (refMain && (base.residCum || sp.residCum)) { var aR = totals(I1, { base: { residCum: false }, sp: { residCum: false } }); if (diff(aR)) { alts.resid = aR; dual.push('거주기간별 세액공제(법 §9⑧) — 보유기간 중 거주기간 합산(조문 후단 문언), 본 계산 / 과세기준일 현재 거주 요건 적용 시 : ' + yrs(aR) + ' · 거주 판정 시행령 미공포'); } }
    if (HH.exMix && HH.deem) { var aM = totals(I1, { base: { exMix: false } }); if (diff(aM)) { alts.exMix = aM; dual.push('서로 다른 주택 수 제외 사유 동시 해당 — 사유별 1채(상속주택 채수 제한 없음) 1세대 1주택 간주 적용, 본 계산 / 간주 미적용 : ' + yrs(aM) + ' · 국세청 회신 원문 미열람(언론 보도 문답 기준)'); } }
    if (K0.exEnd.some(function (z) { return z.ex === 'temp' && z.est; })) { var aT = totals(I1, { objs: objs.map(function (o) { return o.ex === 'temp' ? Object.assign({}, o, { exUntil: (YO.start + 1) + '-05-31' }) : o; }) }); if (diff(aT)) alts.temp = aT; }
    var badSh = (I.objs || []).filter(function (o) { return o.share != null && o.share !== '' && (+o.share > 1 || +o.share < 0 || !isFinite(+o.share)); });
    if (badSh.length) { var shMsg = '입력 오류 — 지분율 ' + badSh.map(function (o) { return Math.round(+o.share * 1000) / 10 + '%'; }).join(', ') + ' : 0% 초과 100% 이하 범위 초과, ' + badSh.map(function (o) { return (+o.share > 1 ? '100%' : '0%'); }).join(', ') + ' 적용'; N.flags.unshift(shMsg); var inputErr = [shMsg]; }
    if ((I.objs || []).some(function (o) { return o.owner !== 'joint' && o.share != null && o.share !== '' && +o.share === 0 && (o.price > 0 || o.land > 0); })) N.defaults.push('지분율 0% 부동산 = 소유 비해당, 세대 주택 수 및 과세 제외(영 §2의3①)');
    if (K0.jointY) { var jN = function (w, t) { var y = K0.jointY.filter(function (z) { return z[2] === w; }).map(function (z) { return z[0]; }); return y.length ? t + ' 신청(1인 납세의무자) ' + y.join(', ') + '년분' : ''; }, yNo = K0.jointY.filter(function (z) { return !z[1]; }).map(function (z) { return z[0]; }); N.flags.push('부부 공동명의 1주택 특례(법 §10의2) 연도별 적은 세액 적용 — ' + [jN('me', '본인'), jN('sp', '배우자'), yNo.length ? '각자 과세 ' + yNo.join(', ') + '년분' : ''].filter(Boolean).join(', ') + ' · 신청기간 9.16.~9.30., 2027년분부터 신청 시 관할세무서장이 적은 금액으로 결정(§10의2②)'); }
    else if (lowPick.length) N.flags.push('부부 공동명의 1주택 특례 신청 — ' + lowPick.join(', ') + '년분은 각자 과세 합산액이 적어 해당 금액 적용(법 §10의2②, 2027.1.1. 시행)');
    if (altT && !K0.jointY) dual.push((HH.jointDeem || HH.jointDeemNo ? '부부 공동명의 주택과 신규주택 등' : '부부 공동명의 1주택') + ' 특례(법 §10의2) — ' + (jOn ? '신청' : '미신청') + '(본 계산) ' + YO.years + '년 보유세 ' + wonT(mt) + ' / ' + (jOn ? '미신청(각자 과세)' : '신청(1인 납세의무자)') + ' ' + wonT(altT[refMain ? 1 : 0]) + ' · 신청기간 9.16.~9.30.');
    var rc = runCases(), rok = rc.filter(function (r) { return r.ok; }).length;
    var basis = refMain ? '기준 : 2026년분 현행 규정, 2027년분 이후 개정 종합부동산세법(법률 제22153호)' : '기준 : 2027년분 이후에도 종전 규정 유지 가정(비교용)';
    var notes = [basis].concat(assumeLines(YO, objs)).concat(['정부 사례 검산(재정경제부 2026.8.3. 문답자료 별첨) ' + rok + ' / ' + rc.length + '건 일치(±0.1만원)']);
    var exMsg = K0.exEnd.reduce(function (a, z) { var k = z.ex + z.why, q = a.filter(function (x) { return x.k === k; })[0]; if (q) q.y.push(z.year); else a.push({ k: k, z: z, y: [z.year] }); return a; }, []).map(function (q) {
      var z = q.z, t = EXN[z.ex].replace(/\(.*$/, ''), all = q.y.length >= (YO.years || 4), y = all ? '전 기간' : q.y.join(', ') + '년분';
      if (z.ex === 'temp') return z.est ? '일시적 2주택 신규주택 취득일 미입력 — ' + YO.start + '.6.1. 이전 취득으로 보아 처분기한 3년(영 §4의2①2호), ' + y + '은 종전주택 미처분 시 2주택으로 계산' : '일시적 2주택 처분기한(' + z.until.replace(/-/g, '.') + '.) 경과 — ' + y + '은 종전주택 미처분 시 2주택으로 계산(영 §4의2①)';
      return t + ' 요건 미충족(' + z.why + ') — ' + (all ? '전 기간 ' : y + '은 ') + '주택 수 포함'; });
    exMsg.forEach(function (t) { N.flags.unshift(t); });
    if (alts.temp) dual.push('일시적 2주택 — ' + YO.start + '.6.1. 이전 취득 및 처분기한 3년 가정, 본 계산 / 처분기한이 ' + (YO.start + 1) + '.6.1. 전에 끝나는 경우(종전주택 미처분) : ' + yrs(alts.temp));   
    return { tempEnd: tempEnd.length ? tempEnd : undefined, inputErr: inputErr || undefined, HH: HH, judge: judge(HH, base), base: base, sp: sp, yo: YO, people: people, altPeople: altPeople, lowPick: lowPick, cur: C, reform: F, main: refMain ? F : C, mainMode: refMain ? 'reform' : 'cur', basis: basis, now: now, alt: alt, altT: altT, jOn: jOn, steps: steps, dual: dual, flags: N.flags, defaults: N.defaults, notes: notes, assume: assumeLines(YO, objs), anySpecial: anySpecial, stepsY: stepsY, alts: alts, exEnd: K0.exEnd, exMsg: exMsg, jointY: K0.jointY };
  }
  return { totals: totals, exBad: exBad,lawOn: lawOn, lawTag: lawTag, setFix: setFix, limRate: limRate, priorPT: priorPT, calc: calc, calc0: calc0, report: report, judge: judge, notesOf: notesOf, hSteps: hSteps, lSteps: lSteps, rowSteps: rowSteps, mergeSteps: mergeSteps, EXN: EXN, EXQ: EXQ, CASES: CASES, installment: installment, land: land, person: person, scenarios: scenarios, runCases: runCases, yearly: yearly, assumeLines: assumeLines, officetel: officetel, applied: applied, household: household, propTax: propTax, EOK: EOK, MAN: MAN };
})();
if (typeof module !== 'undefined') module.exports = JBS;
;
/* ==== 사본 : sangjeung.html (기존 계산기를 못 읽을 때만 씀) ==== */
var LAWST = (function () {
  var T = {
    '소득세법': { bill: '2223414', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22151호' },
    '상속세및증여세법': { bill: '2223416', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22150호' },
    '종합부동산세법': { bill: '2223417', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22153호' },
    '농어촌특별세법': { bill: '2223418', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22147호' },
    '조세특례제한법': { bill: '2223419', passed: '2026-12-02', status: '공포', promulgated: '2026-12-22', lawNo: '법률 제22152호' }
  };
  var A = { '소득': '소득세법', '상증': '상속세및증여세법', '종부': '종합부동산세법', '농특': '농어촌특별세법', '조특': '조세특례제한법' }, APPLY = true;   
  function get(k) { return T[A[k] || k] || null; }
  function on(k) { var ks = [].concat(k); return ks.length > 0 && ks.every(function (x) { var t = get(x); return !!t && (t.status === '공포' || (APPLY && !!t.passed)); }); }
  function dot(d) { return d ? d.slice(0, 4) + '.' + (+d.slice(5, 7)) + '.' + (+d.slice(8, 10)) + '.' : ''; }
  function tag(k) {
    var ks = [].concat(k), t = get(ks[0]) || T['소득세법'];
    if (on(ks)) return t.status === '공포' ? '개정법(' + (t.lawNo ? t.lawNo + ' · ' : '') + (t.promulgated ? dot(t.promulgated) + ' 공포' : '공포') + ')' : '개정법(' + dot(t.passed) + ' 국회 통과 · 공포 전)';
    return '개정법(' + dot(t.passed) + ' 국회 의결)';
  }
  function basis(k) {
    return on(k) ? '세법 기준 = ' + tag(k) + ' — 시행일(양도일·상속개시일·과세연도) 기준 자동'
                 : '세법 기준 = 현행법(기본) — ' + tag(k) + ' 값은 나란히 표시 · 공포되면 개정법이 기본';
  }
  return { T: T, get: get, on: on, tag: tag, basis: basis, apply: APPLY, asOf: '2026-12-22' };
})();
if (typeof module !== 'undefined') module.exports = LAWST;
var LAWST = (typeof LAWST !== 'undefined' && LAWST) ? LAWST : (function () { try { return typeof require === 'function' ? require('./공포상태_엔진.js') : null; } catch (e) { return null; } })();
var IGT = (function () {
  var R = {
    rate: [[0, 0.10, 0], [100000000, 0.20, 10000000], [500000000, 0.30, 60000000], [1000000000, 0.40, 160000000], [3000000000, 0.50, 460000000]],
    minBase: 500000,                                      
    report: 0.03,                                         
    skip: { normal: 0.30, large: 0.40, over: 2000000000 }, 
    giftDed: { spouse: 600000000, adult: 50000000, minor: 20000000, relative: 10000000, other: 0, marriageBirth: 100000000 },
    inh: { basic: 200000000, child: 50000000, lump: 500000000, spouseMin: 500000000, spouseMax: 3000000000,
           finFloor: 20000000, finRate: 0.20, finMax: 200000000, houseMax: 600000000 },
    special: { deduct: 1000000000, lowLimit: 12000000000, low: 0.10, high: 0.20 },
    startup: { deduct: 500000000, rate: 0.10, limit: 5000000000, limitHire: 10000000000 },
    bizInh: [[10, 30000000000], [20, 40000000000], [30, 60000000000]],
    bizInhReform: { from: 2027, fromDate: '2027-07-01', perYear: 2000000000, cap: 100000000000, minYears: 20, fullYears: 30, follow: 10 },
    bizInhFollow: 5,   
    rentRate: 0.12,   
    excludedDed: 30000000, feeMax: { appraisal: 5000000, stockEval: 10000000 }
  };
  function rateTax(base, T) {
    T = T || R.rate;
    if (!(base > 0)) return { rate: 0, deduct: 0, tax: 0 };
    for (var i = 0; i < T.length; i++) {
      var lim = T[i + 1] ? T[i + 1][0] : Infinity;
      if (base <= lim) return { rate: T[i][1], deduct: T[i][2], tax: base * T[i][1] - T[i][2] };
    }
  }
  function bizInhCap(years) {
    var c = 0;
    for (var i = 0; i < R.bizInh.length; i++) if (years >= R.bizInh[i][0]) c = R.bizInh[i][1];
    return c;
  }
  function bizInhCapReform(years) {
    var F = R.bizInhReform, y = Math.floor((+years || 0) + 1e-9);
    return y >= F.minYears ? Math.min(y * F.perYear, F.cap) : 0;
  }
  function lawOn() { try { return !!(LAWST && LAWST.on && LAWST.on('상속세및증여세법')); } catch (e) { return false; } }
  function lawTag() { try { return LAWST && LAWST.tag ? LAWST.tag('상속세및증여세법') : '개정법(2026.12.22. 공포)'; } catch (e) { return '개정법(2026.12.22. 공포)'; } }
  function bizInhDateOn(ymd) { return !!ymd && String(ymd).slice(0, 10) >= R.bizInhReform.fromDate; }   
  function bizInhReformOn(ymd, law) { if (!bizInhDateOn(ymd) || law === 'cur' || law === false) return false; return law === 'passed' || law === true || lawOn(); }
  function bizInhCapAt(years, ymd, law) { return bizInhReformOn(ymd, law) ? bizInhCapReform(years) : bizInhCap(years); }
  function bizInhRule(years, ymd, law) {
    var F = R.bizInhReform, on = bizInhReformOn(ymd, law), y = Math.floor((+years || 0) + 1e-9);
    return on ? { reform: true, min: F.minYears, follow: F.follow + Math.max(0, F.fullYears - y), cap: bizInhCapReform(y) }
              : { reform: false, min: R.bizInh[0][0], follow: R.bizInhFollow, cap: bizInhCap(y) };
  }
  function xlRate(ref, T) {
    T = T || R.rate; var f = '', cl = '';
    for (var i = 0; i < T.length; i++) {
      var term = ref + '*' + T[i][1] + (T[i][2] ? '-' + T[i][2] : '');
      if (i === T.length - 1) { f += term; break; }
      f += 'IF(' + ref + '<=' + T[i + 1][0] + ',' + term + ','; cl += ')';
    }
    return f + cl;
  }
  function belowMin(base) { return base > 0 && base < R.minBase; }
  function skipRate(minor, amount) { return (minor && amount > R.skip.over) ? R.skip.large : R.skip.normal; }
  function specialTax(base, lowLimit) {
    var L = (typeof lowLimit === 'number') ? lowLimit : R.special.lowLimit;
    var low = Math.min(base, L), high = Math.max(0, base - low);
    return low * R.special.low + high * R.special.high;
  }
  function finDeduct(net) {
    if (!(net > 0)) return 0;
    if (net <= R.inh.finFloor) return net;
    return Math.min(Math.max(net * R.inh.finRate, R.inh.finFloor), R.inh.finMax);
  }
  function spouseDed(actual, limit) {
    return Math.min(Math.max(actual, R.inh.spouseMin), Math.max(limit, R.inh.spouseMin), R.inh.spouseMax);
  }
  function lumpSum(personal, soleSpouse) { return soleSpouse ? personal : Math.max(personal, R.inh.lump); }
  function houseDed(x) { return Math.min(x, R.inh.houseMax); }
  function reinheritRate(years) { return years > 10 ? 0 : (years <= 1 ? 1 : 1 - 0.1 * (Math.ceil(years) - 1)); }
  function legalShares(o) {
    o = o || {};
    var k = Math.max(0, Math.round(o.kids || 0)), p = Math.max(0, Math.round(o.parents || 0));
    var n = k > 0 ? k : p, w = k > 0 ? 'kids' : (p > 0 ? 'parents' : '');
    var sp = o.spouse ? 1.5 : 0, tot = sp + n;
    if (!(tot > 0)) return { spouse: 0, each: 0, with: w };
    return { spouse: sp / tot, each: n > 0 ? 1 / tot : 0, with: w };
  }
  function deemedInsurance(amount, paidBy, totalPremium) {
    if (!(totalPremium > 0)) return 0;
    return Math.max(0, amount) * Math.min(1, Math.max(0, paidBy) / totalPremium);
  }
  function insuranceGift(o) {
    o = o || {};
    var b = Math.max(0, o.benefit || 0), T = o.totalPremium || 0;
    var no1 = deemedInsurance(b, o.otherPaid || 0, T);
    var no2 = (o.giftedPaid > 0) ? Math.max(0, deemedInsurance(b, o.giftedPaid, T) - o.giftedPaid) : 0;
    return { no1: no1, no2: no2, value: no1 + no2 };
  }
  function giftBase(o) {
    o = o || {};
    var a = Math.max(0, o.amount || 0), t = o.type || 'normal';
    var pre = t === 'excluded' ? Math.max(0, a - R.excludedDed) : (t === 'normal' ? Math.max(0, a - Math.max(0, o.deduction || 0)) : a);
    var fee = Math.min(R.feeMax.appraisal, Math.max(0, o.appraisalFee || 0));
    (o.stockEvalFees || []).forEach(function (f) { fee += Math.min(R.feeMax.stockEval, Math.max(0, f || 0)); });
    return { beforeFee: pre, fee: fee, base: Math.max(0, pre - fee) };
  }
  function inKindLimit(o) {
    o = o || {};
    var byRatio = o.estate > 0 ? (o.tax || 0) * (o.reSec || 0) / o.estate : 0;
    var byFin = (o.tax || 0) - (o.financial || 0) - (o.listed || 0);
    return { byRatio: byRatio, byFin: byFin, limit: Math.max(0, Math.min(byRatio, byFin)) };
  }
  function inKindUnlisted(o) {
    o = o || {};
    var other = Math.max(0, o.otherEstate || 0);
    return { otherEstate: other, able: Math.max(0, (o.tax || 0) - other) };
  }
  function inKindPrice(price, steps) {
    var p = price;
    (steps || []).forEach(function (s) {
      p = Math.floor(s.type === 'paid' ? (p + (s.pay || 0) * s.ratio) / (1 + s.ratio) : p / (1 + s.ratio));
    });
    return p;
  }
  function dueDate(kind, y, m, d, o) {
    o = o || {};
    var add = kind === 'gift' ? 3 : (o.abroad ? 9 : 6);
    var t = new Date(Date.UTC(y, m - 1 + add + 1, 0));   
    if (o.weekend) { while (t.getUTCDay() === 0 || t.getUTCDay() === 6) t = new Date(t.getTime() + 86400000); }
    return t.getUTCFullYear() * 10000 + (t.getUTCMonth() + 1) * 100 + t.getUTCDate();
  }
  function useRefund(tax, from, to) {
    var F = Date.UTC(from[0], from[1] - 1, from[2]), E = Date.UTC(to[0], to[1] - 1, to[2] + 1);   
    var mo = (to[0] - from[0]) * 12 + (to[1] - from[1]);
    while (mo > 0 && Date.UTC(from[0], from[1] - 1 + mo, from[2]) > E) mo--;
    if (Date.UTC(from[0], from[1] - 1 + mo, from[2]) < E) mo++;   
    return { months: mo, refund: Math.max(0, tax) * mo / 60 };
  }
  function securedValue(o) {
    o = o || {};
    var rentConv = (o.deposit || 0) + (o.monthlyRent || 0) * 12 / R.rentRate;
    var base = o.market > 0 ? o.market : Math.max(o.std || 0, (o.deposit || o.monthlyRent) ? rentConv : 0);
    var collat = (o.securedDebt || 0) + (o.lease || 0);
    return { rentConv: rentConv, base: base, collat: collat, value: Math.max(base, collat) };
  }
  function divDiff(par, rate, days, shares) { return (par || 0) * (rate || 0) * (days || 0) / 365 * (shares == null ? 1 : shares); }
  function convBond(o) {
    o = o || {};
    var accrued = (o.face || 0) * (o.rate || 0) * (o.days || 0) / (o.yearDays || 365);
    var bond = (o.face || 0) + accrued;
    var stock = o.convShares ? o.convShares * (o.price || 0) - (o.divDiff || 0) : 0;
    return { accrued: accrued, bond: bond, stock: stock, value: Math.max(bond, stock) };
  }
  function warrantValue(price, strike, shares) { return Math.max(0, (price || 0) - (strike || 0)) * (shares || 0); }
  function irr(flows) {
    var lo = -0.99, hi = 10;
    var npv = function (r) { return flows.reduce(function (s, c, t) { return s + c / Math.pow(1 + r, t); }, 0); };
    for (var i = 0; i < 200; i++) { var mid = (lo + hi) / 2; if (npv(mid) > 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function cryptoDayAvg(list) { var a = (list || []).filter(function (x) { return x > 0; }); return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : 0; }
  function splitDeduction(amounts, ded) {
    var s = 0; (amounts || []).forEach(function (a) { s += Math.max(0, a || 0); });
    return (amounts || []).map(function (a) { return s > 0 ? ded * Math.max(0, a || 0) / s : 0; });
  }
  function startupTax(amount, prior, hire10) {
    var S = R.startup, lim = hire10 ? S.limitHire : S.limit;
    function t(x) { var b = Math.max(0, Math.min(x, lim) - S.deduct); return b * S.rate; }
    var p = Math.max(0, prior || 0), tot = p + Math.max(0, amount || 0);
    var inLim = Math.min(tot, lim);
    return { total: tot, inLimit: inLim, over: Math.max(0, tot - lim), base: Math.max(0, inLim - S.deduct),
             tax: t(tot), taxNow: t(tot) - t(p) };
  }
  function giftCreditByHeir(o) {
    var H = o.heirs || [], gb = 0, es = 0;
    H.forEach(function (h) { gb += Math.max(0, h.giftBase || 0); es += Math.max(0, h.estate || 0); });
    var rest = Math.max(0, (o.taxBase || 0) - gb), total = 0;
    var rows = H.map(function (h) {
      var direct = Math.max(0, h.giftBase || 0), indirect = es > 0 ? rest * Math.max(0, h.estate || 0) / es : 0;
      var base = direct + indirect, tax = (o.taxBase > 0) ? (o.calcTax || 0) * base / o.taxBase : 0;
      var cap = base > 0 ? tax * direct / base : 0, credit = Math.min(Math.max(0, h.giftTax || 0), cap);
      total += credit;
      return { direct: direct, indirect: indirect, base: base, tax: tax, cap: cap, credit: credit };
    });
    return { rows: rows, credit: total };
  }
  function netWithdrawal(o) {
    o = o || {};
    var reinv = Math.max(0, (o.deposited || 0) - (o.notReinvested || 0));
    return Math.max(0, (o.withdrawn || 0) - reinv);
  }
  return { R: R, rateTax: rateTax, bizInhCap: bizInhCap, bizInhCapReform: bizInhCapReform, bizInhReformOn: bizInhReformOn, bizInhDateOn: bizInhDateOn, lawOn: lawOn, lawTag: lawTag, bizInhCapAt: bizInhCapAt, bizInhRule: bizInhRule, xlRate: xlRate, belowMin: belowMin, skipRate: skipRate, specialTax: specialTax, finDeduct: finDeduct,
    spouseDed: spouseDed, lumpSum: lumpSum, houseDed: houseDed, reinheritRate: reinheritRate,
    legalShares: legalShares, deemedInsurance: deemedInsurance, insuranceGift: insuranceGift, netWithdrawal: netWithdrawal,
    securedValue: securedValue, divDiff: divDiff, convBond: convBond, warrantValue: warrantValue, irr: irr, cryptoDayAvg: cryptoDayAvg,
    inKindLimit: inKindLimit, inKindUnlisted: inKindUnlisted, inKindPrice: inKindPrice, dueDate: dueDate, useRefund: useRefund,
    giftBase: giftBase, splitDeduction: splitDeduction, startupTax: startupTax, giftCreditByHeir: giftCreditByHeir };
})();
if (typeof module !== 'undefined' && module.exports) module.exports.IGT = IGT;
var CIT = (function () {
  var R = {
    cur: [[0, 0.10, 0], [200000000, 0.20, 20000000], [20000000000, 0.22, 420000000], [300000000000, 0.25, 9420000000]],
    y2023: [[0, 0.09, 0], [200000000, 0.19, 20000000], [20000000000, 0.21, 420000000], [300000000000, 0.24, 9420000000]],
    local: 0.10,
    smallFrom: 2025
  };
  function table(o) {
    o = o || {};
    if (o.T) return o.T;
    var y = +o.year;
    return (y >= 2023 && y <= 2025) ? R.y2023 : R.cur;
  }
  function isSmall(o) { return !!(o && o.small) && !(+o.year && +o.year < R.smallFrom); }
  function locRate(o) { return (o && o.local != null && o.local !== false) ? (o.local === true ? R.local : +o.local) : 0; }
  function row(x, o) {
    var T = table(o), r = T[0];
    for (var i = 0; i < T.length; i++) if (x > T[i][0]) r = T[i];
    var sm = isSmall(o) && T[1];
    if (sm && r === T[0]) r = T[1];
    return { rate: r[1], deduct: sm ? Math.max(0, r[2] - T[1][2]) : r[2] };
  }
  function tax(x, o) {
    if (!(x > 0)) return 0;
    var r = row(x, o);
    return x * r.rate - r.deduct;
  }
  function brackets(o) {
    var T = table(o), u = (o && o.unit) || 1;
    var rows = T.map(function (r, i) { return { limit: T[i + 1] ? (u === 1 ? T[i + 1][0] : T[i + 1][0] / u) : Infinity, rate: r[1] }; });
    return isSmall(o) ? rows.slice(1) : rows;
  }
  function steps(x, o) {
    var B = brackets(o), out = [], prev = 0, sub = 0;
    if (x > 0) {
      for (var i = 0; i < B.length; i++) {
        if (x > prev) { var amt = Math.min(x, B[i].limit) - prev, t = amt * B[i].rate; out.push({ from: prev, limit: B[i].limit, amount: amt, rate: B[i].rate, tax: t }); sub += t; prev = B[i].limit; }
        else break;
      }
    }
    return { steps: out, subtotal: sub, withLocal: sub * (1 + R.local) };
  }
  function xlTax(ref, o) {
    var T = table(o), sm = isSmall(o) && T[1], cut = sm ? T[1][2] : 0, rows = sm ? T.slice(1) : T, f = '', cl = '';
    for (var i = 0; i < rows.length; i++) {
      var d = Math.max(0, rows[i][2] - cut), term = ref + '*' + rows[i][1] + (d ? '-' + d : '');
      if (i === rows.length - 1) { f += term; break; }
      f += 'IF(' + ref + '<=' + rows[i + 1][0] + ',' + term + ','; cl += ')';
    }
    return f + cl;
  }
  function marginal(x, o) {
    var r = row(x, o).rate, l = locRate(o);
    return l ? r * (1 + l) : r;
  }
  return { R: R, table: table, row: row, tax: tax, xlTax: xlTax, brackets: brackets, steps: steps, marginal: marginal };
})();
if (typeof module !== 'undefined' && module.exports) module.exports.CIT = CIT;
var LIFE = (function () {
  var D = {"이름":"통계청 완전생명표(1세 단위) 성별·연령별 기대여명","판":2025,"출처":"KOSIS 국가통계포털 · 통계청(국가데이터처) 「생명표」 완전생명표(1세 단위 표) DT_1B42 · 항목 기대여명(남자 T16 · 여자 T26 · 전체 T6) · 단위 년 · 0~99세 + 100세이상","받은날":"2026-12-12","공표일":"2026-12-05","메모":"공표일 = KOSIS 최종 갱신일(LST_CHN_DE). 상속개시일·평가기준일 현재 공표된 가장 최근 판을 쓴다(상증법 §20①4호 · 상증령 §62 3호).","최신":{"남":[81.22309,80.38959,79.40982,78.42203,77.42894,76.43365,75.43887,74.44561,73.45309,72.46045,71.46682,70.47226,69.4777,68.48448,67.49338,66.50434,65.5172,64.53198,63.5484,62.56593,61.58422,60.60344,59.62395,58.64613,57.66997,56.69534,55.72193,54.74992,53.77925,52.80984,51.84191,50.87559,49.91008,48.94455,47.97928,47.01553,46.05439,45.09645,44.14159,43.18971,42.24023,41.29276,40.34695,39.40288,38.46107,37.52252,36.58749,35.65591,34.72807,33.80482,32.88605,31.97215,31.0638,30.16094,29.26351,28.3716,27.4855,26.60641,25.73535,24.87155,24.01422,23.16232,22.31642,21.4785,20.64955,19.82788,19.01201,18.20123,17.39755,16.60395,15.82293,15.05561,14.30133,13.56091,12.83427,12.12014,11.42217,10.73995,10.07334,9.4231,8.79254,8.18918,7.61755,7.07893,6.57213,6.09293,5.6437,5.22382,4.83246,4.46869,4.13143,3.81953,3.53175,3.26682,3.02343,2.8003,2.59612,2.40964,2.23964,2.08496,1.9445],"여":[86.86004,86.03513,85.04642,84.05386,83.05912,82.06399,81.06964,80.07592,79.08188,78.08683,77.09087,76.09465,75.09888,74.10443,73.11211,72.1227,71.13634,70.15209,69.1685,68.18457,67.20054,66.21696,65.23384,64.25073,63.26697,62.283,61.30008,60.31925,59.34037,58.36244,57.38425,56.40512,55.42538,54.44624,53.46886,52.49348,51.51941,50.54604,49.57321,48.60149,47.63158,46.66418,45.69903,44.73528,43.77258,42.81092,41.85044,40.89183,39.93512,38.97999,38.02645,37.0755,36.12762,35.18187,34.23718,33.29265,32.34862,31.4064,30.46653,29.52868,28.59203,27.65625,26.72188,25.78984,24.86141,23.93726,23.01783,22.10216,21.19086,20.28522,19.38612,18.49449,17.61148,16.73802,15.87571,15.02608,14.19129,13.37012,12.56283,11.77148,11.00159,10.26076,9.55348,8.87917,8.23546,7.62255,7.04429,6.50094,5.99244,5.51843,5.07828,4.67108,4.29574,3.95095,3.63528,3.34721,3.08514,2.84745,2.63253,2.4388,2.26473]},"연도별":{"2022":{"공표일":"2023-11-27","남":[79.86091,79.06129,78.08077,77.09565,76.10704,75.11622,74.1242,73.13158,72.13838,71.14453,70.15058,69.15664,68.16315,67.17076,66.17996,65.19145,64.20579,63.22282,62.2413,61.25981,60.27777,59.29574,58.31522,57.33749,56.36256,55.38979,54.41868,53.44907,52.481,51.51404,50.54747,49.58066,48.61399,47.64796,46.68333,45.7202,44.75781,43.79592,42.83583,41.87876,40.92558,39.97611,39.02995,38.08646,37.14554,36.20713,35.27163,34.34032,33.41448,32.49446,31.57961,30.66957,29.76459,28.86635,27.97594,27.09348,26.21749,25.34662,24.47992,23.61803,22.76246,21.91579,21.07822,20.24832,19.42391,18.60554,17.79451,16.99211,16.2016,15.42436,14.66032,13.90964,13.1711,12.44735,11.73772,11.04164,10.3582,9.69049,9.04681,8.43315,7.85154,7.30098,6.77932,6.28852,5.82926,5.39932,4.99803,4.62452,4.27775,3.95662,3.65992,3.38642,3.13484,2.90389,2.69228,2.49877,2.32212,2.16117,2.0148,1.88195,1.76162],"여":[85.61967,84.78949,83.80674,82.82115,81.83307,80.84279,79.85073,78.85716,77.86247,76.86731,75.8721,74.877,73.88209,72.88797,71.89494,70.90355,69.91421,68.92648,67.93985,66.95446,65.97058,64.98833,64.00755,63.0278,62.04812,61.06818,60.08821,59.1087,58.12956,57.15057,56.17151,55.19247,54.21375,53.2354,52.25778,51.28088,50.305,49.33057,48.35779,47.38696,46.41831,45.4518,44.48691,43.52297,42.56038,41.59969,40.64135,39.68557,38.73195,37.77983,36.82864,35.87762,34.92676,33.97683,33.02877,32.08362,31.14138,30.20151,29.26243,28.32347,27.38603,26.45188,25.52174,24.59566,23.67259,22.75283,21.83798,20.92921,20.02744,19.13317,18.24774,17.37152,16.50376,15.64635,14.79935,13.96348,13.14132,12.33793,11.55974,10.80922,10.08692,9.39332,8.72798,8.09426,7.49451,6.93026,6.40039,5.90474,5.44286,5.01402,4.6173,4.25155,3.91547,3.60764,3.32656,3.07066,2.83837,2.62814,2.43844,2.26779,2.11482],"전체":[82.73978,81.92614,80.94457,79.95924,78.9709,77.98036,76.98833,75.99526,75.00135,74.00688,73.01233,72.01785,71.02368,70.03047,69.03861,68.04874,67.06134,66.07612,65.09219,64.10886,63.12598,62.14388,61.16327,60.18463,59.20749,58.23136,57.2561,56.28184,55.30858,54.33598,53.36356,52.39102,51.41872,50.44695,49.47626,48.50673,47.53806,46.57038,45.60443,44.64101,43.68071,42.7234,41.76864,40.81577,39.86492,38.91632,37.97041,37.02797,36.0895,35.15488,34.22351,33.29484,32.369,31.44726,30.53065,29.61971,28.71366,27.81151,26.91201,26.01519,25.12251,24.23619,23.35667,22.48319,21.61408,20.74975,19.89167,19.04107,18.20013,17.3698,16.55063,15.74286,14.94544,14.16064,13.38806,12.62771,11.88033,11.15003,10.44429,9.76735,9.12037,8.50291,7.91346,7.35456,6.82758,6.3322,5.86742,5.43269,5.02729,4.65032,4.30079,3.9776,3.67955,3.40542,3.15395,2.92388,2.71394,2.52292,2.34961,2.19289,2.05167],"받은날":"2026-12-04"},"2023":{"공표일":"2024-12-03","남":[80.56913,79.78535,78.80361,77.81566,76.82408,75.83122,74.8383,73.84512,72.85084,71.85541,70.85967,69.8642,68.86938,67.87596,66.88467,65.89539,64.9083,63.92343,62.94047,61.95929,60.97994,60.00269,59.0275,58.05381,57.08079,56.10811,55.13678,54.16759,53.20039,52.23448,51.26877,50.30292,49.33686,48.37047,47.40382,46.43778,45.47368,44.51219,43.55347,42.59742,41.64346,40.69134,39.74142,38.795,37.85235,36.91287,35.97573,35.04111,34.11051,33.18578,32.26771,31.35559,30.44865,29.54729,28.65135,27.76192,26.87975,26.00475,25.13664,24.27362,23.41508,22.56194,21.71602,20.87799,20.04711,19.22254,18.40515,17.59647,16.79735,16.0084,15.23068,14.46592,13.71592,12.98012,12.26006,11.55243,10.85667,10.17368,9.50826,8.86843,8.25994,7.6865,7.14818,6.64267,6.1672,5.71576,5.29344,4.89946,4.5329,4.19271,3.87778,3.58689,3.31881,3.07225,2.84593,2.63859,2.44898,2.2759,2.11819,1.97475,1.84454],"여":[86.42134,85.60599,84.61788,83.62979,82.64075,81.64999,80.6573,79.66306,78.66799,77.67266,76.67763,75.68314,74.68942,73.69691,72.70602,71.71703,70.72993,69.74417,68.75905,67.77411,66.78967,65.80584,64.82262,63.84024,62.859,61.87875,60.89907,59.91914,58.93845,57.95765,56.97808,56.00027,55.02365,54.04732,53.07094,52.09491,51.11972,50.14552,49.1726,48.20162,47.23301,46.26652,45.30159,44.33778,43.37514,42.4139,41.4543,40.49671,39.54131,38.58757,37.63461,36.68162,35.72968,34.78028,33.83442,32.89174,31.95114,31.01124,30.07157,29.13245,28.1948,27.2595,26.3279,25.40044,24.47637,23.55431,22.63475,21.71955,20.81,19.90746,19.01354,18.12889,17.25486,16.39126,15.53891,14.69617,13.86498,13.04901,12.25332,11.48348,10.74244,10.0311,9.34938,8.69769,8.07842,7.49047,6.93599,6.41505,5.92739,5.47254,5.04977,4.65813,4.29653,3.96369,3.65826,3.37878,3.12377,2.89174,2.68117,2.49063,2.3187],"전체":[83.49467,82.69646,81.71167,80.72367,79.73332,78.74149,77.74868,76.75501,75.76035,74.76498,73.76959,72.77459,71.78031,70.78734,69.79626,68.80714,67.82007,66.8348,65.85084,64.86789,63.88615,62.9058,61.92682,60.94904,59.97215,58.99593,58.02069,57.04645,56.07291,55.1,54.12779,53.15635,52.18537,51.21436,50.2432,49.27253,48.3033,47.33592,46.37064,45.4077,44.447,43.4883,42.53151,41.57714,40.62534,39.67593,38.72855,37.78348,36.84163,35.90373,34.96981,34.0391,33.11172,32.18855,31.27,30.35649,29.44791,28.54358,27.6431,26.74567,25.85137,24.96111,24.07651,23.19813,22.32522,21.45666,20.59315,19.73637,18.88738,18.04712,17.21693,16.39802,15.59196,14.79834,14.01831,13.24929,12.49188,11.74836,11.02372,10.32492,9.65632,9.02013,8.41609,7.84296,7.30042,6.78487,6.29988,5.845,5.41962,5.02293,4.65401,4.31182,3.99522,3.70301,3.43397,3.18683,2.96034,2.75326,2.5644,2.39259,2.23674],"받은날":"2026-12-04"},"2024":{"공표일":"2025-12-01","남":[80.80831,80.01964,79.03906,78.05291,77.06284,76.07059,75.07728,74.08338,73.08858,72.09308,71.09764,70.10301,69.10956,68.11746,67.1268,66.13748,65.14961,64.16364,63.17937,62.19678,61.21548,60.23506,59.25591,58.2785,57.30318,56.32985,55.35843,54.38874,53.42053,52.45359,51.4874,50.52188,49.55741,48.5937,47.63061,46.66801,45.7064,44.74667,43.78977,42.83588,41.88469,40.93583,39.9895,39.04588,38.10534,37.1683,36.23474,35.30479,34.3793,33.4593,32.54503,31.6363,30.73278,29.83436,28.94181,28.05609,27.17753,26.30546,25.43841,24.57701,23.72133,22.87206,22.02961,21.19429,20.3652,19.54125,18.72215,17.90984,17.10648,16.31314,15.53174,14.76424,14.01167,13.2748,12.55155,11.84282,11.14666,10.46405,9.79599,9.14636,8.52429,7.93504,7.37989,6.85632,6.36071,5.895,5.45892,5.05174,4.6726,4.3205,3.99434,3.69292,3.41501,3.15933,2.92457,2.70945,2.5127,2.33307,2.16938,2.02049,1.88532],"여":[86.57869,85.7639,84.78443,83.79754,82.80582,81.81214,80.81838,79.82493,78.83103,77.83592,76.83996,75.84359,74.84786,73.85365,72.86148,71.87129,70.88283,69.89633,68.91176,67.92868,66.94643,65.96442,64.98308,64.00211,63.0217,62.04137,61.06073,60.08051,59.1014,58.12348,57.14642,56.16963,55.19265,54.2154,53.23846,52.26206,51.28669,50.31318,49.34212,48.37362,47.40789,46.4445,45.48271,44.52162,43.56025,42.59883,41.6385,40.68041,39.72511,38.77232,37.82141,36.8722,35.92521,34.98017,34.03619,33.09265,32.14944,31.20742,30.26708,29.32873,28.39179,27.45617,26.52297,25.59347,24.66862,23.74812,22.83097,21.91739,21.0084,20.10555,19.21024,18.32296,17.44464,16.57608,15.71818,14.87313,14.04125,13.22448,12.42447,11.64452,10.88959,10.16237,9.46433,8.79763,8.16298,7.56279,6.99663,6.46466,5.96671,5.50237,5.07094,4.67151,4.30297,3.96405,3.65336,3.3694,3.11065,2.87555,2.66254,2.47012,2.29683],"전체":[83.69302,82.89245,81.91243,80.92594,79.93509,78.94216,77.94864,76.95496,75.96061,74.9653,73.96962,72.97416,71.97962,70.98652,69.99515,69.00543,68.0173,67.0311,66.04671,65.06392,64.08221,63.10107,62.12091,61.14184,60.16415,59.18754,58.21179,57.23715,56.26383,55.29174,54.32046,53.34968,52.37936,51.40933,50.43977,49.47075,48.50274,47.53662,46.57316,45.61253,44.65466,43.69913,42.74573,41.79411,40.84403,39.8958,38.94997,38.00714,37.06804,36.13308,35.20211,34.27493,33.35163,32.43202,31.5161,30.60409,29.69613,28.79224,27.89187,26.99549,26.10288,25.21435,24.33063,23.45248,22.57986,21.71205,20.8484,19.99008,19.13869,18.29555,17.46232,16.64025,15.83028,15.03314,14.24813,13.47672,12.71803,11.97349,11.24446,10.53457,9.85094,9.19745,8.57528,7.98405,7.42223,6.89196,6.39277,5.92435,5.48613,5.07741,4.6973,4.34481,4.01883,3.71815,3.44155,3.18775,2.95547,2.74343,2.5504,2.37516,2.21657],"받은날":"2026-12-04"},"2025":{"공표일":"2026-12-05","남":[81.22309,80.38959,79.40982,78.42203,77.42894,76.43365,75.43887,74.44561,73.45309,72.46045,71.46682,70.47226,69.4777,68.48448,67.49338,66.50434,65.5172,64.53198,63.5484,62.56593,61.58422,60.60344,59.62395,58.64613,57.66997,56.69534,55.72193,54.74992,53.77925,52.80984,51.84191,50.87559,49.91008,48.94455,47.97928,47.01553,46.05439,45.09645,44.14159,43.18971,42.24023,41.29276,40.34695,39.40288,38.46107,37.52252,36.58749,35.65591,34.72807,33.80482,32.88605,31.97215,31.0638,30.16094,29.26351,28.3716,27.4855,26.60641,25.73535,24.87155,24.01422,23.16232,22.31642,21.4785,20.64955,19.82788,19.01201,18.20123,17.39755,16.60395,15.82293,15.05561,14.30133,13.56091,12.83427,12.12014,11.42217,10.73995,10.07334,9.4231,8.79254,8.18918,7.61755,7.07893,6.57213,6.09293,5.6437,5.22382,4.83246,4.46869,4.13143,3.81953,3.53175,3.26682,3.02343,2.8003,2.59612,2.40964,2.23964,2.08496,1.9445],"여":[86.86004,86.03513,85.04642,84.05386,83.05912,82.06399,81.06964,80.07592,79.08188,78.08683,77.09087,76.09465,75.09888,74.10443,73.11211,72.1227,71.13634,70.15209,69.1685,68.18457,67.20054,66.21696,65.23384,64.25073,63.26697,62.283,61.30008,60.31925,59.34037,58.36244,57.38425,56.40512,55.42538,54.44624,53.46886,52.49348,51.51941,50.54604,49.57321,48.60149,47.63158,46.66418,45.69903,44.73528,43.77258,42.81092,41.85044,40.89183,39.93512,38.97999,38.02645,37.0755,36.12762,35.18187,34.23718,33.29265,32.34862,31.4064,30.46653,29.52868,28.59203,27.65625,26.72188,25.78984,24.86141,23.93726,23.01783,22.10216,21.19086,20.28522,19.38612,18.49449,17.61148,16.73802,15.87571,15.02608,14.19129,13.37012,12.56283,11.77148,11.00159,10.26076,9.55348,8.87917,8.23546,7.62255,7.04429,6.50094,5.99244,5.51843,5.07828,4.67108,4.29574,3.95095,3.63528,3.34721,3.08514,2.84745,2.63253,2.4388,2.26473],"전체":[84.04153,83.21241,82.22834,81.23826,80.24438,79.24917,78.2546,77.26113,76.26789,75.2741,74.27935,73.284,72.28887,71.29507,70.3034,69.3142,68.32745,67.34272,66.35917,65.37603,64.39324,63.41116,62.42997,61.44966,60.46992,59.49088,58.51299,57.53683,56.56231,55.58891,54.61618,53.64384,52.67166,51.69974,50.72882,49.75965,48.79249,47.82737,46.86414,45.90303,44.94406,43.98735,43.03261,42.07946,41.12803,40.17885,39.23211,38.28812,37.34704,36.40918,35.47449,34.54366,33.61727,32.69485,31.77589,30.85999,29.94748,29.03962,28.1372,27.23966,26.34619,25.45604,24.56979,23.68891,22.81453,21.94604,21.08284,20.2241,19.37118,18.52626,17.69106,16.86658,16.05298,15.25107,14.46154,13.68444,12.92269,12.17542,11.44263,10.72565,10.02891,9.35999,8.72342,8.11937,7.54585,7.00076,6.48721,6.00497,5.55361,5.13249,4.74081,4.37761,4.04182,3.73227,3.44771,3.18687,2.94843,2.73109,2.53357,2.3546,2.19299],"받은날":"2026-12-12"}}};
  var RATE = 0.03;   
  function pick(date) {   
    var ys = Object.keys(D.연도별 || {}).sort(), y = ys[ys.length - 1];
    if (date) { var ok = ys.filter(function (k) { return D.연도별[k].공표일 <= String(date).slice(0, 10); }); y = ok.length ? ok[ok.length - 1] : ys[0]; }
    return { year: +y, t: D.연도별[y] };
  }
  function sexKey(s) { s = String(s || '').trim(); return /^(f|w|여|female|2)/i.test(s) ? '여' : /^(m|남|male|1)/i.test(s) ? '남' : null; }
  function exp(sex, age, date) {
    var k = sexKey(sex), a = Math.floor(Number(age));
    if (!k || !(a >= 0)) return null;
    var P = pick(date); if (!P.t) return null;
    return { years: P.t[k][Math.min(100, a)], table: P.year, sex: k, age: a, label: label(P.year) };
  }
  function parse(list) {
    if (Array.isArray(list)) return list;
    return String(list || '').split(/[,·\/\n]+/).map(function (s) {
      var m = s.match(/(남|여|m|f)\s*(\d{1,3})/i) || s.match(/(\d{1,3})\s*세?\s*(남|여)/);
      if (!m) return null;
      return /\d/.test(m[1]) ? { sex: m[2], age: +m[1] } : { sex: m[1], age: +m[2] };
    }).filter(Boolean);
  }
  function disabled(list, date) {
    var L = parse(list), rows = [], sum = 0;
    L.forEach(function (p) { var e = exp(p.sex, p.age, date); if (!e) return; var y = Math.max(1, Math.ceil(e.years - 1e-9)); rows.push({ sex: e.sex, age: e.age, exp: e.years, years: y }); sum += y; });
    return { years: sum, rows: rows, table: rows.length ? pick(date).year : null, label: rows.length ? label(pick(date).year) : '' };
  }
  function annuity(perYear, sex, age, date, lump) {
    var e = exp(sex, age, date); if (!e) return null;
    var n = Math.floor(e.years + 1e-9), v = 0, i;
    for (i = 1; i <= n; i++) v += Number(perYear) / Math.pow(1 + RATE, i);
    v = Math.floor(v);
    var lp = Number(lump) || 0;
    return { value: Math.max(v, lp), pv: v, lump: lp, years: n, exp: e.years, rate: RATE, table: e.table, label: e.label };
  }
  function label(y) { return '통계청 완전생명표 ' + y + '년판'; }
  return { D: D, RATE: RATE, exp: exp, disabled: disabled, parse: parse, annuity: annuity, pick: pick, label: function () { return label(D.판); } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports.LIFE = LIFE;
var IGTC = (function () {
  var G = (typeof IGT !== 'undefined' && IGT) || (typeof require === 'function' ? require('./상증세_엔진.js').IGT : null);
  var C = (typeof CIT !== 'undefined' && CIT) || (typeof require === 'function' ? require('./법인세_엔진.js').CIT : null);
  var LIF = (typeof LIFE !== 'undefined' && LIFE) || (function () { try { return typeof require === 'function' ? require('./생명표_엔진.js').LIFE : null; } catch (e) { return null; } })();   
  if (!G || !C) throw new Error('IGTC : 상증세_엔진.js(IGT) · 법인세_엔진.js(CIT) 가 먼저 있어야 함');
  var R = {
    sumFloor: 10000000,                 
    inh: {
      minorPerYear: 10000000,           
      minorAge: 19,
      elderly: 50000000,                
      disabledPerYear: 10000000,        
      funeralMin: 5000000, funeralMax: 10000000, bonganMax: 5000000,   
      limitFloor: 500000000, farmMax: 3000000000             
    },
    fee: { appraisal: 5000000, stockEval: 10000000 },   
    sp45: { ctrl: 0.30, threshold: 100000000, lowRate: 0.30, lowAmt: 300000000, selfFrom: '1900-01-01', loanRate: 0.046 }   ,   
    presume: { y1: 200000000, y2: 500000000, rate: 0.20, cap: 200000000 },   
    inst: { rate: 0.031, rateLaw: '국세기본법 시행규칙 §19의3(연 1천분의 31 · 2025.03.21. 시행 — 그 전 2024.03.22.~ 1천분의 35, 2023.03.20.~ 29 · 날짜별 표)', min: 20000000, perMin: 10000000,
      rates: [['2018-04-01', 0.018], ['2019-03-20', 0.021], ['2020-03-13', 0.018], ['2021-03-16', 0.012], ['2023-03-20', 0.029], ['2024-03-22', 0.035], ['2025-03-21', 0.031]],
      years: { inh: 10, inhBiz: 20, gift: 5, giftBiz: 15 }, defer: 10 },   
    s35: { relRate: 30, relCap: 300000000, othRate: 30, othDed: 300000000 }   
  };
  function num(v) {
    if (v === null || v === undefined || v === '') return 0;
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var n = parseFloat(String(v).replace(/[,\s원]/g, ''));
    return isFinite(n) ? n : 0;
  }
  function has(v) { return v !== undefined && v !== null && v !== ''; }
  function w(x) { return Math.round(x).toLocaleString('ko-KR') + '원'; }
  function baseTax(b) { return G.rateTax(num(b), G.R.rate); }
  function pay10(x) { return Math.max(0, Math.floor((x + 1e-6) / 10) * 10); }
  var REL = {
    spouse:   { ded: 'spouse',   lab: '배우자',                      law: '§53 1호' },
    parent:   { ded: 'lineal',   lab: '직계존속(부모 등)',            law: '§53 2호' },
    child:    { ded: 'lineal_adult', lab: '직계비속(자녀 등)',        law: '§53 3호' },
    grand:    { ded: 'lineal',   lab: '조부모 등(세대생략)',          law: '§53 2호 · §57' },
    relative: { ded: 'relative', lab: '기타친족(4촌 이내 혈족, 3촌 이내 인척)', law: '§53 4호' },
    other:    { ded: 'other',    lab: '그 밖의 사람',                 law: '§53(공제 없음)' }
  };
  function dedCap(key, minor) {
    var D = G.R.giftDed;
    if (key === 'spouse') return D.spouse;
    if (key === 'lineal') return minor ? D.minor : D.adult;
    if (key === 'lineal_adult') return D.adult;
    if (key === 'lineal_minor') return D.minor;
    if (key === 'relative') return D.relative;
    return D.other;
  }
  function specialWhy(o) {
    var nm = o.special === 'startup' ? '창업자금 특례(조특법 §30의5①)' : '가업승계 특례(조특법 §30의6①)';
    if (o.rel && !(o.rel === 'parent' || (o.rel === 'grand' && o.parentDead))) return nm + ' = 60세 이상 부모(부모 사망 시 그 부모의 부모 포함)로부터의 증여 한정 — ' + (REL[o.rel] ? REL[o.rel].lab : o.rel) + (o.rel === 'grand' ? '(수증자의 부모 생존)' : '') + '로부터의 증여';
    if (has(o.doneeAge) && num(o.doneeAge) < 18) return nm + ' = 수증자 18세 이상 — ' + num(o.doneeAge) + '세';
    if (!has(o.doneeAge) && o.minor) return nm + ' = 수증자 18세 이상 — 미성년(19세 미만) 입력, 18세 미만으로 간주(만 18세인 경우 특례 대상)';
    if (has(o.donorAge) && num(o.donorAge) > 0 && num(o.donorAge) < 60) return nm + ' = 증여자 60세 이상 — ' + num(o.donorAge) + '세';
    return '';
  }
  function giftDonor(o) {
    var jt = o.donorPay === 'joint', yes = !!o.donorPay && !jt, A = Math.max(0, num(o.donorAcq)), net = Math.max(0, num(o.amount) - num(o.debt));
    var o0 = Object.assign({}, o, { donorPay: null, donorTax: 0, donorAcq: 0, donorAcqIn: 0 }), r0 = gift(o0), c0 = r0.reportCredit || 0;
    var run = function (acq, y) { var b = Object.assign({}, o0, { donorAcqIn: acq }), q = acq > 0 ? gift(b) : r0, x = q.payable10, n = 0; if (y) while (x > 0 && n++ < 300) { q = gift(Object.assign({}, b, { donorTax: x })); if (q.payable10 <= x) break; x = q.payable10; } return q; };
    var lateF = function (q) { return pay10(q.payableTax + (q.reportCredit || 0) - Math.min(c0, q.reportCredit || 0)); };   
    var r = run(A, yes), late = 0; if (yes || A > 0) { late = lateF(A > 0 ? gift(Object.assign({}, o0, { donorAcqIn: A })) : r0); var m = 0, y1; while (yes && late > 0 && m++ < 300) { y1 = lateF(gift(Object.assign({}, o0, { donorAcqIn: A, donorTax: late }))); if (y1 <= late) break; late = y1; } }
    var t = r.payable10, a = r0.payable10, tx = jt || yes ? t : 0, who = yes && A > 0 ? '증여세, 취득세' : A > 0 ? '취득세' : '증여세';
    r.donorPaid = { mode: jt ? 'joint' : yes ? 'y' : 'acq', acq: A, amount: tx, tax: t, first: a, extra: t - a, late: late, noAcq: A > 0 ? run(0, yes).payable10 : t, net: net, outlay: net + A + tx, who: who, self: r0 };
    if (tx > 0) r.lines.push({ k: jt ? '  증여자 연대납부의무에 따른 납부세액(재차증여 비해당)' : '  증여자 대납 증여세 합계', v: tx, law: jt ? '§4의2⑥' : '§36 · §47② · §4의2①', nf: 1,
      sub: jt ? '수증자 비거주자, 주소 불명, 납부능력 상실로 강제징수 곤란한 경우 한정 · 수증자의 현금 부족만으로는 비해당' : '수증자 납부 시 ' + w(a) + ' · 대납액을 증여재산에 합산하여 반복 재계산, 증가세액 ' + w(t - a) + ' · 대납분 신고기한 내 신고 기준(신고세액공제 3%), 미신고 시 ' + w(late) + ' + 가산세' + (r0.special ? ' · 특례 세액 대납액은 일반 증여로 계산' : '') });
    r.lines.push({ k: '  증여자 부담 합계(증여재산' + (num(o.debt) > 0 ? ' − 인수채무' : '') + ' + 대납세액)', v: net + A + tx, law: '', nf: 1 });
    return r;
  }
  function payTxt(p) {
    if (!p) return { J: [], C: [] }; var J = [], C = [];
    if (p.mode === 'joint') { J.push('증여자 연대납부의무에 따른 증여세 납부 ' + w(p.amount) + ' → 재차증여 비해당(상증법 §4의2⑥), 증여자 부담 합계 ' + w(p.outlay));
      C.push('연대납부의무 성립 요건 = 수증자 비거주자, 주소 불명, 납부능력 상실로 강제징수 곤란(상증법 §4의2⑥) · 수증자 비거주자인 경우 증여재산공제 배제(§53), 「비거주자」 계산기에서 계산'); return { J: J, C: C }; }
    J.push('증여자 ' + p.who + ' 대납 → 대납액 증여재산 합산(상증법 §36, §47②) : 증여세 ' + w(p.first) + '(수증자 납부 시) → ' + w(p.tax) + ', 증가세액 ' + w(p.extra) + ', 증여자 부담 합계 ' + w(p.outlay));
    C.push('증여세 두 값 병기 : 대납액 포함 신고기한 내 신고 시(본 계산, 신고세액공제 3% §69) ' + w(p.tax) + ' / 대납분 기한 내 미신고 시(대납분 신고세액공제 배제) ' + w(p.late) + ' + 가산세');
    if (p.acq > 0) C.push('대납 취득세 ' + w(p.acq) + ' = 증여로 간주(취득세 납세의무자 = 수증자, 지방세법 §7① → 채무 변제 이익, 상증법 §36) · 직접 적용 예규 미확인, 조문 문언 기준 · 대납 취득세 제외 시 증여세 ' + w(p.noAcq));
    return { J: J, C: C };
  }
  function giftSpecial(o) {
    var r = giftSpecialCore(o);
    if (o && o.special === 'biz' && o.dateAssumed && !o.law && G.bizInhDateOn && !G.bizInhDateOn(o.date || '')) {   
      var q = giftSpecialCore(Object.assign({}, o, { date: G.R.bizInhReform.fromDate }));
      r.bizDateAlt = { from: G.R.bizInhReform.fromDate, payableTax: q.payableTax, payable10: q.payable10, limit: q.special ? q.special.limit : 0, blocked: q.specialBlocked || '', diff: q.payableTax - r.payableTax, follow: G.R.bizInhReform.follow };
      if (q.special && q.bizReq.unk.length) { var qx = giftSpecialCore(Object.assign({}, o, { date: G.R.bizInhReform.fromDate, reqInd: 'N' })); r.bizDateAlt.reqFail = { payableTax: qx.payableTax, payable10: qx.payable10, unk: q.bizReq.unk }; }
      r.lines.push({ k: '  2027.7.1. 이후 증여 시 납부할 세액', v: q.payableTax, law: '조특법 §30의6①(법률 제22152호)', nf: 1, sub: q.specialBlocked ? (q.bizReq && q.bizReq.fail && Math.floor(num(o.bizYears) + 1e-9) >= G.R.bizInhReform.minYears ? '특례 배제(' + q.bizReq.fail + '), 일반 증여세 적용' : '특례 배제(부모 경영 20년 미만), 일반 증여세 적용') : '한도 ' + w(q.special ? q.special.limit : 0) + '(경영 연수 × 20억원, 최대 1,000억원), 사후관리 10년' + (r.bizDateAlt.reqFail ? ', 업종·기술 요건 미충족 시 세액 ' + w(r.bizDateAlt.reqFail.payable10) : '') });
    }
    if (o && r.special && r.bizReq && r.bizReq.unk.length) {   
      var qn = giftSpecialCore(Object.assign({}, o, { reqInd: 'N' }));
      r.bizReqAlt = { payableTax: qn.payableTax, payable10: qn.payable10, unk: r.bizReq.unk, diff: qn.payableTax - r.payableTax };
      r.lines.push({ k: '  업종·기술 요건 미충족 시 납부할 세액', v: qn.payableTax, law: '조특법 §30의6① · 상증법 §18의2①1호', nf: 1, sub: '특례 배제, 일반 증여세 적용 · ' + r.bizReq.unk.join(', ') + ' 요건 미확인, 충족 전제로 계산' });
    }
    if (!o || o.special !== 'biz' || o.law || !G.bizInhDateOn || !G.bizInhDateOn(o.date || '') || (G.lawOn && G.lawOn())) return r;
    var p = giftSpecialCore(Object.assign({}, o, { law: 'passed' }));
    if (!p || p.payableTax === r.payableTax) return r;
    var tg = G.lawTag ? G.lawTag() : '개정법(2026.12.22. 공포)';
    r.passed = { payableTax: p.payableTax, payable10: p.payable10, limit: p.special ? p.special.limit : 0, blocked: p.specialBlocked || '', diff: p.payableTax - r.payableTax, tag: tg };
    r.lines.push({ k: '⚠ ' + tg + ' 적용 시 납부할 세액', v: p.payableTax, law: '조특법 §30의6①(법률 제22152호 · 2027.7.1. 이후 증여)', sub: (p.specialBlocked ? '특례 배제(' + p.specialBlocked + ') → 일반 증여' : '한도 ' + w(p.special ? p.special.limit : 0)) + ' · 현행법(기본) 납부할 세액 ' + w(r.payableTax) + ' · 차이 ' + w(p.payableTax - r.payableTax) });
    return r;
  }
  function bizReqOf(q, on) {
    var i = q && q.reqInd, t = q && q.reqTech, f = [], u = [];
    if (on && q) { if (i === 'N') f.push('업종 요건(다목)'); else if (i === 'U') u.push('업종'); if (t === 'N') f.push('심사위원회 인정 기술·노하우 요건(라목)'); else if (t === 'U') u.push('기술·노하우'); }
    return { on: !!on, ind: i || '', tech: t || '', fail: f.length ? f.join(', ') + ' 미충족(상증법 §18의2①1호)' : '', unk: f.length ? [] : u };
  }
  function giftSpecialCore(o) {
    var RF = o.special === 'biz' && G.bizInhReformOn ? G.bizInhReformOn(o.date || '', o.law) : false;
    var why = specialWhy(o) || (RF && Math.floor(num(o.bizYears) + 1e-9) < G.R.bizInhReform.minYears ? '가업승계 특례(조특법 §30의6①) = ' + G.R.bizInhReform.fromDate.replace(/-/g, '.') + '. 이후 증여는 부모 경영 ' + G.R.bizInhReform.minYears + '년 이상(개정법) — ' + num(o.bizYears) + '년' : ''), RQ = bizReqOf(o, RF);
    if (!why && RQ.fail) why = '가업승계 특례(조특법 §30의6①) = 상증법 §18의2①1호 요건 전부 충족 기업 한정 — ' + RQ.fail;
    if (why) { var g0 = gift(Object.assign({}, o, { special: null })); g0.specialBlocked = why; g0.bizReq = RQ; g0.lines.unshift({ k: '⚠ 특례 배제, 일반 증여로 계산 : ' + why, v: Math.max(0, num(o.amount) - num(o.debt)), law: o.special === 'startup' ? '조특법 §30의5①' : '조특법 §30의6①' }); return g0; }
    var st = o.special === 'startup', amt = Math.max(0, num(o.amount) - num(o.debt)), sp = Math.max(0, num(o.specialPrior));
    var ratio = st ? 1 : (has(o.bizRatio) ? Math.min(1, Math.max(0, num(o.bizRatio))) : 1);
    var spAmt = Math.floor(amt * ratio + 1e-6), lim, ded, inLim, base, tax, rate;
    if (st) { var S = G.startupTax(spAmt, sp, !!o.hire10); lim = o.hire10 ? G.R.startup.limitHire : G.R.startup.limit; ded = G.R.startup.deduct;
      inLim = Math.max(0, Math.min(spAmt, lim - sp)); base = Math.max(0, Math.min(sp + inLim, lim) - ded); tax = Math.max(0, S.taxNow); rate = G.R.startup.rate; }
    else { lim = RF ? G.bizInhCapReform(num(o.bizYears)) : G.bizInhCap(num(o.bizYears)); ded = G.R.special.deduct;
      inLim = Math.max(0, Math.min(spAmt, lim - sp, o.specialGroup && o.specialGroup.x > 0 ? Math.floor(Math.max(0, lim - o.specialGroup.prior) * Math.min(1, spAmt / o.specialGroup.x) + 1e-6) : Infinity)); base = Math.max(0, sp + inLim - ded);
      tax = Math.max(0, G.specialTax(base) - (sp > 0 ? G.specialTax(Math.max(0, sp - ded)) : 0)); rate = base > G.R.special.lowLimit ? G.R.special.high : G.R.special.low; }
    tax = Math.floor(tax + 1e-6);
    var spMin = G.belowMin(base); if (spMin) tax = 0;   
    var DX = Math.max(0, num(o.donorTax)), DA = Math.max(0, num(o.donorAcqIn)), DT = DX + DA, over = Math.max(0, amt - inLim), gen = over + DT > 0 ? gift(Object.assign({}, o, { special: null, amount: over, debt: 0 })) : null;
    var payable = tax + (gen ? gen.payableTax : 0);
    var nm = st ? '창업자금 과세특례(조특법 §30의5)' : '가업승계 주식 과세특례(조특법 §30의6)', law = st ? '조특법 §30의5①' : '조특법 §30의6①', L = [];
    L.push({ k: '증여재산가액', v: amt, law: '§47①' });
    if (!st && ratio < 1) L.push({ k: '  그중 가업자산상당액(' + Math.round(ratio * 10000) / 100 + '%)', v: spAmt, law: '조특령 §27의6⑩' });
    if (sp > 0) L.push({ k: o.specialPriorCo ? '+ 앞서 넘긴 특례 증여(다른 자녀가 받은 몫 포함)' : '+ 기존 동일 특례 증여재산가액(합산)', v: sp, law: st ? '조특법 §30의5①' : o.specialPriorCo ? '조특령 §27의6②2호' : '조특법 §30의6①' });
    L.push({ k: '= ' + nm + ' 과세가액' + (lim > 0 ? '(한도 ' + w(lim) + ')' : '(부모 경영 10년 미만, 특례 배제)'), v: sp + inLim, law: law });
    L.push({ k: '− 특례 공제' + (o.specialPriorCo ? '(자녀 모두 합쳐 한 번)' : ''), v: Math.min(sp + inLim, ded), law: law });
    L.push({ k: '= 과세표준(특례분)', v: base, law: law });
    L.push({ k: '× 세율', v: rate, rate: true, deduct: 0, law: law });
    L.push({ k: '= 산출세액(특례분)' + (sp > 0 ? '(기존 특례분 세액 차감)' : '') + (spMin ? '(과세표준 50만원 미만, 부과 제외)' : ''), v: tax, law: spMin ? law + ' · 상증법 §55②' : law, sub: '신고세액공제 없음(조특법 §30의5⑪' + (st ? '' : ' · §30의6⑤ 준용') + ')' });
    if (gen) { if (over > 0) L.push({ k: '한도 초과분, 가업자산상당액 외 금액 = 일반 증여', v: over, law: '상증법 §47 · §53 · §56' }); if (DT > 0) L.push({ k: '+ 증여자 대납세액 = 일반 증여', v: DT, law: '상증법 §36 · §47②', sub: '특례 재산(창업자금, 가업 주식) 비해당, 특례세율 적용 배제' }); L.push({ k: '  일반 증여 납부할 세액', v: gen.payableTax, law: '§56 · §58 · §69' }); }
    L.push({ k: '= 납부할 세액', v: payable, law: '', big: true });
    var payable10 = pay10(payable);
    if (payable10 !== Math.floor(payable + 1e-6)) L.push({ k: '  고지·납부 금액(10원 미만 버림)', v: payable10, law: '국고금 관리법 §47①' });
    return { kind: 'gift', bizReq: RQ, special: { kind: o.special, limit: lim, inLimit: inLim, prior: sp, ratio: ratio, base: base, tax: tax, over: over, donorTax: DT, general: gen }, grossGift: amt + DT, priorGifts: 0, taxableTotal: sp + inLim,
      deduction: Math.min(sp + inLim, ded), taxBase: base, belowTaxMinimum: spMin, marginalRate: rate, progressiveDeduct: 0, calculatedTax: tax + (gen ? gen.calculatedTax : 0),
      genSkip: false, genSkipSurcharge: 0, prepaidTax: gen ? gen.prepaidTax : 0, reportCredit: gen ? gen.reportCredit : 0, payableTax: payable, payable10: payable10, lines: L };
  }
  function gift(o) {
    o = o || {};
    if (o.donorPay || num(o.donorAcq) > 0) return giftDonor(o);
    if (o.special === 'startup' || o.special === 'biz') return giftSpecial(o);   
    var DX = Math.max(0, num(o.donorTax)), DA = Math.max(0, num(o.donorAcqIn)), DT = DX + DA;   
    var rel = REL[o.rel] ? o.rel : null;
    var key = o.dedKey || (rel ? REL[rel].ded : 'other');
    var minor = !!o.minor;
    var skip = (o.skip !== undefined) ? !!o.skip : (rel === 'grand' && !o.parentDead);
    var gross = Math.max(0, num(o.amount) - num(o.debt)) + DT;
    var prior = num(o.prior), priorIn = prior;
    var priorBelowFloor = prior > 0 && prior < R.sumFloor;
    if (priorBelowFloor) prior = 0;
    if (num(o.amount) > 0 && !(gross > 0)) prior = 0;   
    var taxableTotal = gross + prior;
    var cap = dedCap(key, minor);
    var smallDed = 0;
    if (priorBelowFloor) { var cl0 = Math.max(0, cap - num(o.usedDed)); smallDed = Math.min(has(o.priorDed) ? Math.max(0, num(o.priorDed)) : priorIn, priorIn, cl0); }
    var deduction = Math.max(0, cap - num(o.usedDed) - smallDed);
    var capLeft = deduction;
    var priorDedIn = has(o.priorDed) ? Math.max(0, num(o.priorDed)) : null;
    var priorDedRaw = priorDedIn; if (priorDedIn !== null && priorDedIn > capLeft) priorDedIn = capLeft;   
    if (priorDedIn !== null && prior > 0) deduction = Math.min(priorDedIn, prior) + Math.min(Math.max(0, cap - num(o.usedDed) - priorDedIn), gross);
    var lin = rel ? (rel === 'parent' || rel === 'grand') : true, mbOK = !!o.marriage && lin;
    var pMb = lin && prior > 0 ? Math.min(Math.max(0, num(o.priorMb)), G.R.giftDed.marriageBirth, prior) : 0;   
    var mb = mbOK ? Math.max(0, G.R.giftDed.marriageBirth - Math.max(num(o.marriageUsed), pMb)) : 0;
    if (pMb > 0) mb = Math.min(mb, gross);   
    var dedGen = pMb > 0 ? Math.min(deduction, Math.max(0, taxableTotal - pMb)) : deduction;
    deduction = dedGen + mb + pMb;
    deduction = Math.min(deduction, taxableTotal);
    var fee = Math.min(R.fee.appraisal, Math.max(0, num(o.appraisalFee)), Math.max(0, taxableTotal - deduction));   
    var taxBase = Math.max(0, Math.floor(taxableTotal - deduction - fee + 1e-6));   
    var b = baseTax(taxBase), calculated = Math.max(0, b.tax);
    var belowMin = G.belowMin(taxBase);
    if (belowMin) calculated = 0;
    var surcharge = 0, skipGross = 0, priorSur = 0, priorSurAssumed = false, sRate = 0;
    var priorGross = (prior > 0 && has(o.priorGross)) ? Math.max(prior, num(o.priorGross)) : prior;
    if (skip) {
      skipGross = Math.max(0, num(o.amount)) + DT + priorGross;
      sRate = G.skipRate(minor, skipGross);
      if (prior > 0 && has(o.priorSurcharge)) priorSur = Math.max(0, num(o.priorSurcharge));
      else if (prior > 0) {
        var uIn = (priorDedIn !== null) ? priorDedIn : capLeft;
        var psBase = Math.max(0, prior - Math.min(prior, uIn + pMb));
        priorSur = (psBase >= G.R.minBase) ? Math.max(0, baseTax(psBase).tax) * G.skipRate(minor, priorGross) : 0;
        priorSurAssumed = priorSur > 0;
      }
      surcharge = Math.max(0, calculated * sRate - priorSur);
    }
    var beforeCredit = calculated + surcharge;
    var prepaid = num(o.priorTax);
    var pd58 = priorDedIn === 0 && prior > 0 && taxableTotal > 0 ? Math.min(prior, dedGen * prior / taxableTotal) : null;   
    var pBase = Math.max(0, prior - Math.min(prior, (pd58 !== null ? pd58 : priorDedIn !== null ? priorDedIn : capLeft) + pMb));
    var pOwn = pd58 !== null ? Math.max(0, prior - pMb) : pBase;    
    var prepaidCap = taxBase > 0 ? calculated * Math.min(1, pBase / taxBase) : 0;
    var prepaidIn = prepaid > 0 ? prepaid : 0, prepaidCapped = false, prepaidAuto = false;
    if (prepaid > 0) { if (prepaid > prepaidCap) { prepaid = prepaidCap; prepaidCapped = true; } }
    else if (prior > 0 && taxBase > 0 && pBase > 0 && !has(o.priorTax)) { prepaid = Math.min(Math.max(0, baseTax(pOwn).tax), prepaidCap); prepaidAuto = true; }   
    else prepaid = 0;
    var afterPrepaid = Math.max(0, beforeCredit - prepaid);
    var reportCredit = Math.floor(afterPrepaid * G.R.report + 1e-6);   
    var payable = Math.max(0, afterPrepaid - reportCredit);
    var L = [];
    if (num(o.debt) > 0) { L.push({ k: '증여재산가액', v: num(o.amount), law: '§47①' }); L.push({ k: '− 인수채무(부담부증여)', v: Math.min(num(o.debt), num(o.amount)), law: '§47①' }); }
    else L.push({ k: '증여재산가액', v: gross - DT, law: '§47①' });
    if (DA > 0) L.push({ k: '+ 증여자 대납 취득세(재차증여 합산)', v: DA, law: '§36 · §47②' });
    if (DX > 0) L.push({ k: '+ 증여자 대납 증여세(재차증여 합산)', v: DX, law: '§36 · §47② · §4의2①' });
    if (priorIn > 0) L.push({ k: priorBelowFloor ? '10년 이내 동일인 증여 1천만원 미만, 합산 배제' : '+ 10년 이내 동일인 증여재산가액 합산', v: prior, law: '§47②', sub: priorBelowFloor ? '1천만원 기준 = 해당 증여일 전 10년 이내 동일인 증여 합계' : undefined });
    L.push({ k: '= 증여세 과세가액', v: taxableTotal, law: '§47' });
    L.push({ k: '− 증여재산공제(' + (rel ? REL[rel].lab : key) + ')', v: dedGen > taxableTotal ? taxableTotal : dedGen, law: rel ? REL[rel].law : '§53', sub: '한도 ' + w(cap) + (num(o.usedDed) > 0 ? ', 10년 이내 다른 증여자로부터 공제받은 금액 ' + w(num(o.usedDed)) + ' 차감' + (num(o.usedDed) > cap ? '(한도 ' + w(cap) + ' 초과 입력, 잔여 공제 0원)' : '') : '') + (smallDed > 0 ? ', 합산 배제된 1천만원 미만 증여의 기공제액 ' + w(smallDed) + ' 차감(§53 10년 통산)' : '') + (priorDedRaw !== null && priorDedRaw > priorDedIn ? ', 종전 증여 기공제액 ' + w(priorDedRaw) + ' 중 한도 이내 ' + w(priorDedIn) + ' 반영(§53 10년 통산)' : '') });
    if (mb + pMb > 0) L.push({ k: '− 혼인·출산 증여재산공제', v: deduction - Math.min(dedGen, taxableTotal), law: '§53의2', sub: pMb > 0 ? '통합 한도 1억원 · 합산한 종전 증여의 기공제액 ' + w(pMb) + ' 포함' + (mbOK ? ', 금번 공제 ' + w(mb) : '') : undefined });
    if (fee > 0) L.push({ k: '− 감정평가 수수료', v: fee, law: '§55① · 령 §46의2', sub: '한도 ' + w(R.fee.appraisal) + ' · 감정가액으로 신고, 납부하는 경우 한정' });
    L.push({ k: '= 과세표준', v: taxBase, law: '§55①' });
    L.push({ k: '× 세율', v: b.rate, rate: true, deduct: b.deduct, law: '§56(§26 세율)' });
    L.push({ k: '= 산출세액' + (belowMin ? '(과세표준 50만원 미만, 부과 제외)' : ''), v: calculated, law: belowMin ? '§55②' : '§56' });
    if (skip) L.push({ k: '+ 세대생략 할증(' + Math.round(sRate * 100) + '%)', v: surcharge, law: '§57 · 령 §46의3', sub: priorSur > 0 ? '종전 증여 할증세액 ' + w(priorSur) + ' 차감' : '' });
    if (prepaid > 0 || prior > 0) L.push({ k: '− 납부세액공제(10년 내 합산분)', v: prepaid, law: '§58', sub: '한도 ' + w(prepaidCap) });
    L.push({ k: '− 신고세액공제(' + Math.round(G.R.report * 100) + '%)', v: reportCredit, law: '§69' });
    L.push({ k: '= 납부할 세액', v: payable, law: '', big: true });
    var payable10 = pay10(payable);
    if (payable10 !== Math.floor(payable + 1e-6)) L.push({ k: '  고지·납부 금액(10원 미만 버림)', v: payable10, law: '국고금 관리법 §47①' });
    return {
      kind: 'gift', grossGift: gross, priorGifts: prior, priorInput: priorIn, priorBelowFloor: priorBelowFloor, taxableTotal: taxableTotal,
      deductionCap: cap, appraisalDeduction: fee, priorMarriageDeduction: pMb, deductionGeneral: Math.min(dedGen, taxableTotal), marriageDeduction: deduction - Math.min(dedGen, taxableTotal), deduction: deduction,
      taxBase: taxBase, belowTaxMinimum: belowMin, marginalRate: b.rate, progressiveDeduct: b.deduct, calculatedTax: calculated,
      genSkip: skip, genSkipRate: skip ? sRate : 0, genSkipSurcharge: surcharge, genSkipGross: skipGross, priorGrossUsed: priorGross !== prior, priorSurcharge: priorSur, priorSurchargeAssumed: priorSurAssumed,
      prepaidTax: prepaid, prepaidTaxInput: prepaidIn, prepaidTaxCap: prepaidCap, prepaidTaxCapped: prepaidCapped, prepaidTaxAuto: prepaidAuto, priorGiftTaxBase: pBase,
      priorDeductionAssumed: prior > 0 && priorDedIn === null, priorDedCapped: priorDedRaw !== null && priorDedRaw > priorDedIn ? { input: priorDedRaw, used: priorDedIn } : null, usedDedOver: num(o.usedDed) > cap, smallPriorDed: smallDed, reportCredit: reportCredit, payableTax: payable, payable10: payable10, effectiveRate: gross > 0 ? payable / gross : 0, lines: L
    };
  }
  function jointPrep(o) {
    var J = o.priorJoint, SGA = o.priorSpecial ? Math.max(0, num(o.priorSpecial.amount)) : 0; if (!J || !(num(o.prior) - SGA > 0) || !(has(J.tax) || has(J.base) || num(J.other) > 0)) return { o: o, info: null };
    var p = Math.max(0, num(o.prior) - SGA), ot = Math.max(0, num(J.other)), tot = p + ot, sh = tot > 0 ? p / tot : 1, n = Object.assign({}, o);
    var ded = has(J.ded) ? Math.max(0, num(J.ded)) : G.R.giftDed.adult, jb = has(J.base) ? Math.max(0, num(J.base)) : Math.max(0, tot - Math.min(tot, ded));
    var ord = J.order === 'dead' || J.order === 'spouse' ? J.order : 'same', dTot = Math.max(0, tot - Math.min(tot, jb)), dDead, dSp;
    if (ord === 'dead') { dDead = Math.min(p, dTot); dSp = Math.min(ot, dTot - dDead); }
    else if (ord === 'spouse') { dSp = Math.min(ot, dTot); dDead = Math.min(p, dTot - dSp); }
    else { dDead = null; dSp = null; }
    n.priorBase = ord === 'same' ? Math.floor(jb * sh + 1e-6) : Math.max(0, p - dDead); delete n.priorDed;
    var taxSeq = null;
    if (has(J.tax)) {
      n.priorTax = Math.floor(Math.max(0, num(J.tax)) * sh + 1e-6);
      if (ord === 'dead') taxSeq = Math.min(num(J.tax), Math.max(0, baseTax(n.priorBase).tax));
      else if (ord === 'spouse') taxSeq = Math.max(0, num(J.tax) - Math.max(0, baseTax(Math.max(0, ot - dSp)).tax));
    }
    return { o: n, info: { share: sh, other: ot, order: ord, dedTotal: dTot, dedDead: ord === 'same' ? Math.max(0, p - n.priorBase) : dDead, dedSpouse: ord === 'same' ? null : dSp, jointTax: has(J.tax) ? num(J.tax) : null, jointBase: jb, baseAssumed: !has(J.base), tax: has(J.tax) ? n.priorTax : null, taxSeq: taxSeq, base: n.priorBase } };
  }
  function presumedInherit(p) {
    p = p || {}; var P = R.presume, a = Math.max(0, num(p.amount)), u = Math.min(a, Math.max(0, num(p.unexplained))), two = num(p.within) === 2;
    var th = two ? P.y2 : P.y1, hit = a >= th, ded = Math.min(a * P.rate, P.cap), amt = hit && u >= ded ? Math.floor(u - ded + 1e-6) : 0;
    return { amount: amt, hit: hit, th: th, ded: ded, unexplained: u, base: a, within: two ? 2 : 1 };
  }
  function splitOf(B) { var v = B && B.split; return v === 'other' || v === 'input' ? v : 'legal'; }
  function nonHeirW(o) { var a = Math.max(0, num(o.bequestNonHeir)), k = num(o.skipEstate) > 0 && o.skipLink !== false ? Math.max(0, Math.min(num(o.skipEstate), num(o.estate)) - a - Math.max(0, num(o.renounced))) : 0; return a + k; }
  function spouseCap(o) {
    var B = o && o.bizInh; if (!o || !o.spouse || !B || splitOf(B) !== 'other' || !(num(B.spShares) > 0)) return Infinity;
    return Math.max(0, num(o.estate) - num(o.debts) - num(B.spShares) - nonHeirW(o));
  }
  function splitCompare(o) {
    o = o || {}; var B = o.bizInh;
    if (!B || !o.spouse || !(num(B.spShares) > 0) || !(num(B.asset) > 0)) return { on: false, cur: splitOf(B) };
    function one(sp, keepAct) {
      var n = Object.assign({}, o, { bizInh: Object.assign({}, B, { split: sp }) }); if (!keepAct) delete n.spouseActual;
      var r = inherit(n), F = r.bizInh && r.bizInh.spFrom;
      return { split: sp, payableTax: r.payableTax, payable10: r.payable10, bizInhDeduction: r.bizInhDeduction || 0, spouseDeduction: r.spouseDeduction || 0, spouseActual: r.spouseActual || 0, fromShares: F ? F.fromShares : 0, other: F ? F.other : null, totalDeduction: r.totalDeduction, r: r };
    }
    var a = one('other', false), b = one('legal', false), c = has(o.spouseActual) ? one('input', true) : null;
    var pa = a.payable10 != null ? a.payable10 : a.payableTax, pb = b.payable10 != null ? b.payable10 : b.payableTax;
    return { on: true, cur: splitOf(B) === 'legal' && has(o.spouseActual) ? 'input' : splitOf(B), other: a, legal: b, input: c, better: pa < pb ? 'other' : pa > pb ? 'legal' : 'same', diff: pb - pa,
      law: '상증법 §18의2①(가업상속인이 받은 가업상속재산) · §19①④(배우자 실제 상속받은 금액 · 5억 최소 · 30억 상한) · 민법 §1013(협의분할)' };
  }
  function bizInhPrep(o) {
    var B = o.bizInh; if (!B || !(num(B.asset) > 0)) return null;
    var asset = Math.max(0, num(B.asset)), yrs = Math.max(0, num(B.years)), cap = yrs >= 10 ? (G.bizInhCapAt ? G.bizInhCapAt(yrs, B.date || '', B.law) : G.bizInhCap(yrs)) : 0;
    var RU = G.bizInhRule ? G.bizInhRule(yrs, B.date || '', B.law) : { reform: false, min: 10, follow: 5 };      
    var I = { asset: asset, years: yrs, cap: cap, ded: Math.min(asset, cap), rule: RU, fail: B.fail ? String(B.fail) : (yrs < RU.min ? '피상속인 경영 ' + RU.min + '년 미만' + (RU.reform ? ', 법률 제22150호' : '') : ''), mid: !!B.mid, pay: null };
    I.req = bizReqOf(B, RU.reform); if (!I.fail && I.req.fail) I.fail = I.req.fail;
    if (o.spouse && num(B.spShares) > 0 && asset > 0) {
      var spl = splitOf(B), shV = num(B.spShares), spA = has(o.spouseActual) ? Math.max(0, num(o.spouseActual)) : (function () { var n0 = Object.assign({}, o); delete n0.bizInh; return inheritCore(n0).spouseActual || 0; })();
      var othN = Math.max(0, num(o.estate) - num(o.debts) - shV - nonHeirW(o)), fromSh = spl === 'other' ? 0 : Math.min(shV, Math.max(0, spA - othN));
      if (spl === 'other') { I.spSet = Math.min(spA, othN); I.spFrom = { spouse: I.spSet, want: spA, other: othN, fromShares: 0, shares: shV, asset0: asset, split: spl, capped: spA > othN }; }
      else if (fromSh > 0) { I.spFrom = { spouse: spA, other: othN, fromShares: fromSh, shares: shV, asset0: asset }; var redPart = has(B.spAsset) ? Math.min(asset, Math.max(0, num(B.spAsset))) : asset; asset = Math.max(0, asset - Math.floor(redPart * fromSh / shV + 1e-6)); I.asset = asset;    I.ded = Math.min(asset, cap); }
      else I.spFrom = { spouse: spA, other: othN, fromShares: 0, shares: shV, asset0: asset };
      I.spFrom.split = spl;
    }
    if (I.fail) I.ded = 0;
    if (I.mid && I.ded > 0) {
      var n = Object.assign({}, o); delete n.bizInh; var R0 = inherit(n);
      var den = Math.max(0, R0.grossEstate + R0.priorGifts - R0.debts), other = Math.max(0, num(B.heirOther)), hd = Math.max(0, num(B.heirDebt));
      var sh = has(B.heirShare) ? Math.min(1, Math.max(0, num(B.heirShare))) : den > 0 ? Math.min(1, Math.max(0, asset + other - hd) / den) : 1;
      var net = Math.max(0, other - hd), heirTax = Math.floor(R0.payableTax * sh + 1e-6), lim = heirTax * 2;
      I.pay = { other: other, debt: hd, net: net, share: sh, shareAssumed: !has(B.heirShare), taxNoBiz: R0.payableTax, heirTax: heirTax, limit: lim, fail: net > lim };
      if (I.pay.fail) { I.ded = 0; I.fail = '중견기업 납부능력 요건 미충족 : 가업상속인의 그 밖의 상속재산 ' + w(net) + ' > 공제 미적용 시 해당 상속인 상속세 ' + w(heirTax) + ' × 200%(' + w(lim) + ')'; }
    }
    return I;
  }
  function farmPrep(o) {   
    var F = o.farmInh; if (!F || !(num(F.asset) > 0)) return null;
    var B = o.bizInh ? Math.max(0, num(o.bizInh.asset)) : 0, sb = o.priorSpecial && o.priorSpecial.biz ? Math.max(0, num(o.priorSpecial.biz.amount)) : 0;
    var a0 = Math.max(0, num(F.asset)), asset = Math.min(a0, Math.max(0, num(o.estate) - Math.max(0, B - sb))), cap = R.inh.farmMax;
    return { asset0: a0, asset: asset, cap: cap, fail: F.fail ? String(F.fail) : '', ded: F.fail ? 0 : Math.min(asset, cap) };
  }
  function minorYears(ages, after) {
    return (Array.isArray(ages) ? ages : String(ages == null ? '' : ages).split(/[,\s]+/)).reduce(function (t, x) { if (!has(x) || !isFinite(+x)) return t; var a = Math.floor(+x + (+after || 0)); return t + (a < R.inh.minorAge ? Math.max(1, R.inh.minorAge - Math.max(0, a)) : 0); }, 0);
  }
  function inherit(o) {
    var r = inheritCore(o), B = o && o.bizInh, F0 = G.R.bizInhReform.fromDate;
    if (o && o.spouse && r.presumedAmount > 0 && o.spPresumed !== 'N') { var z = inheritCore(Object.assign({}, o, { spPresumed: 'N' }));
      if (z.payableTax !== r.payableTax) { r.spousePresumedAlt = { payableTax: z.payableTax, payable10: z.payable10, spouseDeduction: z.spouseDeduction, spouseLegalShare: z.spouseLegalShare, diff: z.payableTax - r.payableTax };
        r.lines.push({ k: '  배우자상속공제 한도에서 추정상속재산 제외 시 납부할 세액', v: z.payableTax, law: '§19①1호 · 령 §17①', nf: 1, sub: '배우자상속공제 ' + w(z.spouseDeduction) + ' · 본값 = 조문 문언 기준(차감 항목에 추정상속재산 없음), 관련 예규 미확인' }); } }
    if (B && B.dateAssumed && !B.law && num(B.asset) > 0 && G.bizInhDateOn && !G.bizInhDateOn(B.date || '')) { var q = inheritCore(Object.assign({}, o, { bizInh: Object.assign({}, B, { date: F0 }) })), qb = q.bizInh || {};
      r.bizDateAlt = { from: F0, payableTax: q.payableTax, payable10: q.payable10, bizInhDeduction: q.bizInhDeduction, cap: qb.cap || 0, fail: qb.fail || '', follow: qb.fail ? 0 : qb.rule && qb.rule.follow, diff: q.payableTax - r.payableTax };
      if (q.bizInhDeduction > 0 && qb.req && qb.req.unk.length) { var qx = inheritCore(Object.assign({}, o, { bizInh: Object.assign({}, B, { date: F0, reqInd: 'N' }) })); r.bizDateAlt.reqFail = { payableTax: qx.payableTax, payable10: qx.payable10, unk: qb.req.unk }; }
      r.lines.push({ k: '  2027.7.1. 이후 상속개시 시 납부할 세액', v: q.payableTax, law: '§18의2①(법률 제22150호)', nf: 1, sub: qb.fail ? '가업상속공제 배제(' + qb.fail + ')' : '가업상속공제 ' + w(q.bizInhDeduction) + ', 한도 ' + w(qb.cap) + '(경영 연수 × 20억원, 최대 1,000억원), 사후관리 ' + r.bizDateAlt.follow + '년' + (r.bizDateAlt.reqFail ? ', 업종·기술 요건 미충족 시 세액 ' + w(r.bizDateAlt.reqFail.payable10) : '') }); }
    var SF = r.bizInh && r.bizInh.spFrom; if (B && SF && SF.split === 'legal' && SF.fromShares > 0 && !B.law) { var qs = Object.assign({}, o, { bizInh: Object.assign({}, B, { split: 'other' }) }); delete qs.spouseActual; qs = inheritCore(qs);
      r.splitAlt = { payableTax: qs.payableTax, payable10: qs.payable10, bizInhDeduction: qs.bizInhDeduction, spouseDeduction: qs.spouseDeduction, fromShares: SF.fromShares };
      r.lines.push({ k: '  배우자가 가업 주식 외 재산만 상속 시 납부할 세액', v: qs.payableTax, law: '§18의2① · §19① · 민법 §1013', nf: 1, sub: '본값 = 배우자 상속분 중 ' + w(SF.fromShares) + '을 가업 주식으로 충당, 해당분 가업상속공제 제외 · 주식 전부 가업상속인 상속 시 가업상속공제 ' + w(qs.bizInhDeduction) + ', 배우자상속공제 ' + w(qs.spouseDeduction) }); }
    if (B && !B.law && o.bizDup && o.spouse && r.bizInhDeduction > 0 && (num(o.kids) > 0 || num(o.parents) > 0)) { var qd = inheritCore(Object.assign({}, o, { bizDup: false, bizInh: Object.assign({}, B, { split: 'legal', spShares: num(o.bizDupSh) || num(B.asset) }) }));
      r.bizDupAlt = { payableTax: qd.payableTax, payable10: qd.payable10, bizInhDeduction: qd.bizInhDeduction, spouseDeduction: qd.spouseDeduction };
      var ci = -1; r.lines.forEach(function (l, i) { if (ci < 0 && /^\s*[=+]?\s*산출세액/.test(l.k)) ci = i; });
      r.lines.splice(ci < 0 ? r.lines.length : ci + 1, 0, { k: '  배우자도 가업상속인 요건(상증령 §15③2호) 충족 전제, 미충족 시 세액', v: qd.payable10 != null ? qd.payable10 : qd.payableTax, law: '§18의2① · 령 §15③2호', nf: 1, sub: '미충족 시 배우자 상속 주식 가업상속공제 제외, 가업상속공제 ' + w(qd.bizInhDeduction) }); }
    if (r.bizInh && r.bizInhDeduction > 0 && r.bizInh.req && r.bizInh.req.unk.length) { var qn = inheritCore(Object.assign({}, o, { bizInh: Object.assign({}, B, { reqInd: 'N' }) }));
      r.bizReqAlt = { payableTax: qn.payableTax, payable10: qn.payable10, unk: r.bizInh.req.unk, diff: qn.payableTax - r.payableTax };
      r.lines.push({ k: '  업종·기술 요건 미충족 시 납부할 세액', v: qn.payableTax, law: '§18의2①1호(법률 제22150호)', nf: 1, sub: '가업상속공제 배제 · ' + r.bizInh.req.unk.join(', ') + ' 요건 미확인, 충족 전제로 계산' }); }
    if (!B || B.law || !(num(B.asset) > 0) || !G.bizInhDateOn || !G.bizInhDateOn(B.date || '') || (G.lawOn && G.lawOn())) return r;
    var p = inheritCore(Object.assign({}, o, { bizInh: Object.assign({}, B, { law: 'passed' }) }));
    if (!p || p.payableTax === r.payableTax) return r;
    var tg = G.lawTag ? G.lawTag() : '개정법(2026.12.22. 공포)';
    r.passed = { payableTax: p.payableTax, payable10: p.payable10, bizInhDeduction: p.bizInhDeduction, bizInh: p.bizInh, diff: p.payableTax - r.payableTax, tag: tg };
    r.lines.push({ k: '⚠ ' + tg + ' 적용 시 납부할 세액', v: p.payableTax, law: '상증법 §18의2(법률 제22150호)', sub: '가업상속공제 ' + w(p.bizInhDeduction) + (p.bizInh && p.bizInh.fail ? '(' + p.bizInh.fail + ')' : '') + ' · 현행법(기본) 공제 ' + w(r.bizInhDeduction) + ', 납부할 세액 ' + w(r.payableTax) + ' · 차이 ' + w(p.payableTax - r.payableTax) });
    return r;
  }
  function inheritCore(o) {
    o = o || {}; var JP = jointPrep(o); o = JP.o;
    var BI = bizInhPrep(o), bizDed = BI ? BI.ded : 0, FI = farmPrep(o), farmDed = FI ? FI.ded : 0;
    var PZ = o.presumedCalc ? presumedInherit(o.presumedCalc) : null;   
    var gross = num(o.estate) + (PZ ? PZ.amount : 0), prior = num(o.prior), debts = num(o.debts);
    var funeralGiven = has(o.funeral) || has(o.bongan);
    var funeralAssumed = !funeralGiven && !o.noFuneral;
    var fD = funeralAssumed ? R.inh.funeralMin : 0, fB = 0;
    if (funeralGiven) { fD = Math.min(R.inh.funeralMax, Math.max(R.inh.funeralMin, Math.max(0, num(o.funeral)))); fB = Math.min(R.inh.bonganMax, Math.max(0, num(o.bongan))); }
    var funeralDeduct = fD + fB;
    var taxable = Math.max(0, gross - debts - funeralDeduct) + prior;
    var kids = Math.max(0, Math.round(num(o.kids))), parents = Math.max(0, Math.round(num(o.parents)));
    var childDed = kids * G.R.inh.child;
    var minorYrs = Math.max(0, Math.ceil(num(o.minorYears))) || (o.minorAges ? minorYears(o.minorAges) : 0);
    var minorDed = minorYrs * R.inh.minorPerYear;
    var elderlyDed = Math.max(0, Math.round(num(o.elderly))) * R.inh.elderly;
    var disYrs = Math.max(0, Math.ceil(num(o.disabledYears))), disInfo = null;
    if (!(disYrs > 0) && o.disabledList && LIF) { disInfo = LIF.disabled(o.disabledList, o.date); disYrs = disInfo.years; }
    var disDed = disYrs * R.inh.disabledPerYear;
    var dBasic = G.R.inh.basic + childDed + minorDed + elderlyDed + disDed;
    var mode = o.deductMode || 'auto';
    var hasSp = !!o.spouse;
    var soleSpouse = hasSp && kids === 0 && parents === 0;
    if (soleSpouse) mode = 'personal';
    var personal = mode === 'personal' ? dBasic : mode === 'lump' ? G.R.inh.lump : G.lumpSum(dBasic, false);
    var lumpUsed = mode !== 'personal' && personal === G.R.inh.lump && dBasic <= G.R.inh.lump;
    var spBaseC = has(o.priorHeir) ? Math.max(0, num(o.priorHeir)) : prior;
    var l1in = Math.max(0, num(o.bequestNonHeir)), l2 = Math.max(0, num(o.renounced));
    var skipLink = num(o.skipEstate) > 0 && o.skipLink !== false ? Math.max(0, Math.min(num(o.skipEstate), gross) - l1in - l2) : 0, l1 = l1in + skipLink;   
    var presAmt = Math.max(0, num(o.presumed)) + (PZ ? PZ.amount : 0), presOut = o.spPresumed === 'N' ? presAmt : 0;
    var spBase = Math.max(0, gross - presOut - debts - l1 + spBaseC);
    var spLegalRaw = 0, share = null;
    if (hasSp) { share = G.legalShares({ spouse: true, kids: kids, parents: kids ? 0 : parents }); spLegalRaw = Math.floor(spBase * share.spouse + 1e-6); }
    var spE = Math.max(0, num(o.spousePriorBase)), spLegal = Math.max(0, spLegalRaw - spE);
    var spNet = Math.max(0, gross - presAmt - debts - l1);   
    var spActDef = hasSp && share ? Math.floor(spNet * share.spouse + 1e-6) : 0;
    if (o.spDefLimit && hasSp && share) spActDef = Math.min(spNet, Math.max(spActDef, Math.min(spLegal, G.R.inh.spouseMax)));   
    var spCut = !(BI && BI.spSet != null) && has(o.spouseActual) && num(o.spouseActual) > spNet;   
    var spActual = BI && BI.spSet != null ? BI.spSet : has(o.spouseActual) ? Math.min(num(o.spouseActual), spNet) : spActDef;   
    var spouseDeduct = hasSp ? Math.floor(G.spouseDed(spActual, spLegal) + 1e-6) : 0;   
    var finDebt = Math.max(0, num(o.finDebt)), finNet = Math.max(0, num(o.financial) - finDebt), finDeduct = finNet > 0 ? G.finDeduct(finNet) : 0;
    var houseDebt = Math.max(0, num(o.houseDebt)), houseIn = Math.max(0, num(o.house) - houseDebt), houseHeirOK = has(o.houseHeir) ? !!o.houseHeir : (has(o.kids) ? kids > 0 : true);
    var houseDeduct = houseHeirOK ? G.houseDed(houseIn) : 0, houseBlocked = houseIn > 0 && !houseHeirOK;
    var before = personal + spouseDeduct + finDeduct + houseDeduct + bizDed + farmDed;   
    var SPG = o.priorSpecial && (num(o.priorSpecial.amount) > 0 || num(o.priorSpecial.tax) > 0) ? { amount: Math.max(0, num(o.priorSpecial.amount)), tax: Math.max(0, num(o.priorSpecial.tax)) } : null;
    var priorPos = Math.max(0, prior - (SPG ? SPG.amount : 0)), priorBase, priorBaseAssumed = false;
    if (has(o.priorBase)) priorBase = Math.min(priorPos, Math.max(0, num(o.priorBase)));
    else if (has(o.priorDed)) priorBase = Math.max(0, priorPos - Math.max(0, num(o.priorDed)));
    else { priorBase = Math.max(0, priorPos - Math.min(priorPos, G.R.giftDed.adult)); priorBaseAssumed = priorPos > 0; }
    var l3 = taxable > R.inh.limitFloor ? priorBase : 0;
    var limit = Math.max(0, taxable - l1 - l2 - l3);
    var totalDeduct = Math.min(before, limit), limitApplied = before > limit;
    var fee = Math.min(R.fee.appraisal, Math.max(0, num(o.appraisalFee)));
    var taxBase = Math.max(0, Math.floor(taxable - totalDeduct - fee + 1e-6));   
    var b = baseTax(taxBase), calculated = Math.max(0, b.tax), belowMin = G.belowMin(taxBase);
    if (belowMin) calculated = 0;
    var skipG = num(o.skipEstate) > 0 ? Math.min(prior, Math.max(0, num(o.skipGift))) : 0, skipN = Math.max(1, Math.round(num(o.skipN)) || 1), skipA = num(o.skipEstate) + skipG;   
    var skipDen = gross + (has(o.priorHeir) ? Math.min(prior, Math.max(0, num(o.priorHeir)) + skipG) : prior);
    var skipShare = has(o.skipShare) ? Math.min(1, Math.max(0, num(o.skipShare))) : (o.skipAuto && num(o.skipEstate) > 0 && skipDen > 0 ? Math.min(1, skipA / skipDen) : 0);
    var sRate = G.skipRate(!!o.skipMinor && has(o.skipEstate), skipA / skipN);
    var surcharge = skipShare > 0 ? calculated * skipShare * sRate : 0;
    var beforeCredit = calculated + surcharge;
    var gIn = Math.max(0, num(o.priorTax)), gCap = 0, gBlocked = false;
    var nhB = 0, nhT = 0, gCapH = 0, gCapN = 0, gSplit = false;
    if (o.priorNonHeir && (num(o.priorNonHeir.base) > 0 || num(o.priorNonHeir.tax) > 0)) { gSplit = true; nhB = Math.min(priorBase, Math.max(0, num(o.priorNonHeir.base))); nhT = Math.min(gIn, Math.max(0, num(o.priorNonHeir.tax))); }
    if (gIn > 0) { if (taxable <= R.inh.limitFloor) gBlocked = true; else if (taxBase > 0) {
      if (!gSplit) gCap = calculated * Math.min(1, priorBase / taxBase);
      else { var tDen = taxBase - nhB; gCapH = tDen > 0 ? calculated * Math.min(1, (priorBase - nhB) / tDen) : 0; gCapN = calculated * Math.min(1, nhB / taxBase); gCap = gCapH + gCapN; } } }
    var gHs = null; if (o.priorHeirs && o.priorHeirs.length > 1 && gIn > 0 && !gBlocked && taxBase > 0) {   
      if (!gSplit) { gSplit = true; gCapN = 0; gCapH = gCap; } var hDen = taxBase - nhB; gHs = o.priorHeirs.map(function (h) { var hb = Math.max(0, num(h.base)), ht = Math.max(0, num(h.tax)), c = hDen > 0 ? calculated * Math.min(1, hb / hDen) : 0; return { rel: h.rel, base: hb, tax: ht, cap: c, credit: Math.min(ht, c) }; }); }
    var giftCredit = gBlocked ? 0 : gHs ? Math.min(gHs.reduce(function (t, h) { return t + h.credit; }, 0) + Math.min(nhT, gCapN), beforeCredit) : gSplit ? Math.min(Math.min(gIn - nhT, gCapH) + Math.min(nhT, gCapN), beforeCredit) : Math.min(gIn, gCap, beforeCredit);
    var spCredit = SPG ? Math.min(SPG.tax, Math.max(0, beforeCredit - giftCredit)) : 0;   
    var RI = o.reinherit, reRate = 0, reRaw = 0, reCap = 0, reCredit = 0;
    if (RI && num(RI.prevTax) > 0 && num(RI.prevEstate) > 0 && num(RI.reAmt) > 0) {
      reRate = G.reinheritRate(Math.max(0, num(RI.years))); reRaw = Math.floor(num(RI.prevTax) * Math.min(1, num(RI.reAmt) / num(RI.prevEstate)) * reRate + 1e-6);
      reCap = Math.max(0, beforeCredit - giftCredit - spCredit); reCredit = Math.min(reRaw, reCap); }
    var afterCredit = Math.max(0, beforeCredit - giftCredit - spCredit - reCredit);
    var reportCredit = Math.floor(afterCredit * G.R.report + 1e-6);   
    var payable = Math.max(0, afterCredit - reportCredit);
    var L = [];
    L.push({ k: '상속재산가액', v: gross, law: '§7~§15' });
    if (PZ && PZ.base > 0) L.push({ k: '  그중 추정상속재산(용도 불분명 처분, 인출, 채무)' + (PZ.amount ? '' : ' 비해당'), v: PZ.amount, law: '§15① · 령 §11④',
      sub: (PZ.within === 2 ? '2년 이내 ' : '1년 이내 ') + w(PZ.base) + (PZ.hit ? '(기준 ' + w(PZ.th) + ' 이상)' : '(기준 ' + w(PZ.th) + ' 미만, 추정 배제)') + ', 미입증 ' + w(PZ.unexplained) + ' − MIN(20%, 2억원) ' + w(PZ.ded) });
    L.push({ k: '− 공과금, 채무', v: debts, law: '§14①1·3호' });
    L.push({ k: '− 장례비용' + (funeralAssumed ? '(미입력, 최소 500만원)' : ''), v: funeralDeduct, law: '§14①2호 · 령 §9②' });
    var SPS = SPG && o.priorSpecial.startup ? Math.max(0, num(o.priorSpecial.startup.amount)) : 0, SPB = SPG && o.priorSpecial.biz ? Math.max(0, num(o.priorSpecial.biz.amount)) : 0, SP2 = SPS + SPB > 0;   
    if (prior - (SP2 ? SPG.amount : 0) > 0) L.push({ k: '+ 사전증여재산(상속인 10년, 그 밖 5년)', v: prior - (SP2 ? SPG.amount : 0), law: '§13①' });
    if (SPS > 0) L.push({ k: '+ 사전증여재산 : 창업자금 특례(기간 제한 없이 합산)', v: SPS, law: '조특법 §30의5⑨', sub: '증여 당시 가액 · 공제 종합한도(§24 3호) 차감 제외' });
    if (SPB > 0) L.push({ k: '+ 사전증여재산 : 가업승계 주식 특례(기간 제한 없이 합산)', v: SPB, law: '조특법 §30의6⑤ · §30의5⑨', sub: '증여 당시 가액 · 공제 종합한도(§24 3호) 차감 제외' });
    L.push({ k: '= 상속세 과세가액', v: taxable, law: '§13' });
    L.push({ k: soleSpouse ? '− 기초공제 + 인적공제(배우자 단독상속, 일괄공제 배제)' : lumpUsed ? '− 일괄공제' : '− 기초공제 + 인적공제(일괄공제 초과)', v: personal, law: soleSpouse ? '§18 · §20 · §21②' : '§18 · §20 · §21①',
      sub: '기초 ' + w(G.R.inh.basic) + (childDed ? ', 자녀 ' + kids + '명 ' + w(childDed) : '') + (minorDed ? ', 미성년 ' + w(minorDed) : '') + (elderlyDed ? ', 65세 이상 ' + w(elderlyDed) : '') + (disDed ? ', 장애인 ' + w(disDed) : '') + ' = ' + w(dBasic) + (soleSpouse ? '' : ', 일괄공제 ' + w(G.R.inh.lump) + '과 비교하여 큰 금액') });
    if (hasSp) L.push({ k: '− 배우자상속공제', v: spouseDeduct, law: '§19①②④ · 령 §17①', sub: '실제 상속받은 금액 ' + w(spActual) + (spCut ? '(입력 ' + w(num(o.spouseActual)) + ' → 상속재산가액(채무, 추정상속재산 차감) ' + w(spNet) + ' 한도 적용)' : '') + ', 법정상속분 한도 ' + w(spLegal) + '((상속재산' + (presAmt > 0 ? presOut ? '(추정상속재산 제외)' : '(추정상속재산 포함)' : '') + ' − 비과세, 공과금, 채무, 불산입 재산 − 상속인 외의 자 유증 + 상속인 사전증여) × 법정상속분 − 배우자 사전증여 과세표준), 최소 ' + w(G.R.inh.spouseMin) + ', 최대 ' + w(G.R.inh.spouseMax) + (spouseDeduct > G.R.inh.spouseMin ? ' · 신고기한 다음 날부터 9개월 이내 분할(등기 등), 신고 요건(§19②)' : '') });
    if (finDeduct || (finDebt > 0 && num(o.financial) > 0)) L.push({ k: '− 금융재산상속공제', v: finDeduct, law: '§22 · 령 §19', sub: '순금융재산 ' + w(finNet) + (finDeduct >= G.R.inh.finMax ? ' × 20%, 2억원 한도' : finNet * G.R.inh.finRate > G.R.inh.finFloor ? ' × 20%' : '') });
    if (houseDeduct) L.push({ k: '− 동거주택상속공제', v: houseDeduct, law: '§23의2', sub: '담보채무 차감 후 ' + w(houseIn) + (houseIn > G.R.inh.houseMax ? ', 6억원 한도' : '') });
    else if (houseBlocked) L.push({ k: '− 동거주택상속공제(배제 : 동거 상속인이 직계비속, 대습상속인인 직계비속의 배우자 비해당)', v: 0, law: '§23의2① 1호' });
    if (BI) L.push({ k: '− 가업상속공제' + (BI.fail ? '(요건 미충족, 공제 0원)' : ''), v: bizDed, law: BI.pay ? '§18의2①② · 령 §15⑥⑦' : '§18의2①',
      sub: '가업상속 재산가액 ' + w(BI.asset) + ', 경영 ' + BI.years + '년 → 한도 ' + w(BI.cap) + (BI.fail ? ' · ' + BI.fail : (BI.pay && !BI.pay.fail ? ' · 중견기업 납부능력 요건 충족(그 밖의 상속재산 ' + w(BI.pay.net) + ' ≤ 해당 상속인 상속세 ' + w(BI.pay.heirTax) + ' × 200%)' : '') +(BI.rule && BI.rule.reform ? ' · 사후관리 ' + BI.rule.follow + '년(가업용 자산 처분, 가업 종사, 지분, 고용 요건 위반 시 추징 §18의2⑤) · 일정 규모 이상 가업은 사후관리기간 매년 국세청 홈페이지 공시(§18의2⑭) · 업종 요건(다목)과 심사위원회 인정 기술·노하우 요건(라목) 모두 충족 필요(§18의2①1호)' : ' · 사후관리 5년(가업용 자산 40% 이상 처분, 가업 종사, 지분, 고용 요건 위반 시 추징 §18의2⑤)')) });
    if (FI) L.push({ k: '− 영농상속공제' + (FI.fail ? '(요건 미충족, 공제 0원)' : ''), v: farmDed, law: '§18의3① · 령 §16',
      sub: '영농상속 재산가액 ' + w(FI.asset) + ', 한도 ' + w(FI.cap) + (FI.asset < FI.asset0 ? ' · 입력 ' + w(FI.asset0) + ' 중 상속재산(가업상속 재산 제외) 초과분 제외(§18의4 동일 재산 중복 적용 배제)' : '') + (FI.fail ? ' · ' + FI.fail : ' · 사후관리 5년(영농상속 재산 처분, 영농 미종사 시 추징 §18의3④)') });
    if (limitApplied) L.push({ k: '공제 종합한도 적용 → 공제 합계', v: totalDeduct, law: '§24', sub: '공제 전 ' + w(before) + ', 한도 ' + w(limit) + (l1 + l2 + l3 > 0 ? '(과세가액 − ' + [l1 ? '상속인 외의 자 유증 ' + w(l1) + (skipLink ? '(세대생략분 포함)' : '') : '', l2 ? '상속포기분 ' + w(l2) : '', l3 ? '사전증여 과세표준 ' + w(l3) : ''].filter(Boolean).join(' − ') + ')' : '') });
    if (fee) L.push({ k: '− 감정평가수수료', v: fee, law: '§25①2호 · 령 §20의3' });
    L.push({ k: '= 과세표준', v: taxBase, law: '§25' });
    L.push({ k: '× 세율', v: b.rate, rate: true, deduct: b.deduct, law: '§26' });
    L.push({ k: '= 산출세액' + (belowMin ? '(과세표준 50만원 미만, 부과 제외)' : ''), v: calculated, law: belowMin ? '§25②' : '§26' });
    if (surcharge) L.push({ k: '+ 세대생략 할증(' + Math.round(sRate * 100) + '%)', v: surcharge, law: '§27', sub: skipG > 0 || skipN > 1 ? '세대생략 상속재산가액 ' + w(num(o.skipEstate)) + (skipG > 0 ? ' + 수유자의 가산 사전증여재산 ' + w(skipG) : '') + (skipN > 1 ? ', ' + skipN + '명 균등 전제 1인당 ' + w(Math.round(skipA / skipN)) : '') : undefined });
    if (JP.info) { var JI = JP.info, ordLab = JI.order === 'dead' ? '피상속인 선행 증여, 피상속인분에서 우선 공제' : JI.order === 'spouse' ? '배우자 선행 증여, 배우자분에서 우선 공제 후 잔여 공제만 피상속인분' : '동시 증여, 증여가액 비율로 안분';   
      L.push({ k: '  배우자 증여와 합산신고한 사전증여 중 피상속인분(증여가액 비율 ' + Math.round(JI.share * 10000) / 100 + '%)', v: JI.tax != null ? JI.tax : JI.base, law: '§28① · 재산세과-81', sub: (JI.jointTax != null ? '합산 산출세액 ' + w(JI.jointTax) + ' → 피상속인분 ' + w(JI.tax) + '(증여가액 비율 안분), ' : '') + '증여재산공제 ' + w(JI.dedTotal) + ' 배분 = ' + ordLab + '(상증령 §46①) → 피상속인분 공제 ' + w(JI.dedDead) + ', 과세표준 ' + w(JI.base) + '(합산 과세표준 ' + w(JI.jointBase) + (JI.baseAssumed ? ' · 미입력, 합산 가액 − 성년 공제' : '') + ' · §24 3호, §28②)' });
      if (JI.taxSeq != null && JI.taxSeq !== JI.tax) L.push({ k: '  ⚠ 증여세액공제 산출세액을 증여 순서로 안분 시', v: JI.taxSeq, law: '§28① · 서울고법 2026누3401 은 배척', sub: (JI.order === 'spouse' ? '합산 산출세액 − 선행 배우자 증여 단독 산출세액' : '선행 피상속인 증여 단독 산출세액') + ' · 본값 = 증여가액 비율 안분 ' + w(JI.tax) + '(재산세과-81, 2013.03.18. · 서울고법 2026누3401, 2026.10.08.)' }); }
    if (gIn > 0) L.push({ k: '− 증여세액공제' + (gBlocked ? '(과세가액 5억원 이하, 공제 배제)' : ''), v: giftCredit, law: gSplit ? '§28② 후단, 영 §20의4' : '§28', sub: (gBlocked ? '' : gSplit ? '상속인분 한도 ' + w(gCapH) + '(§28② 후단) + 상속인 외의 자 한도 ' + w(gCapN) : '한도 ' + w(gCap)) + (gBlocked ? '' : gHs ? ', 상속인별 한도 적용(' + gHs.map(function (h) { return 'MIN(' + w(h.tax) + ', ' + w(Math.floor(h.cap)) + ')'; }).join(' + ') + ')' : ', 상속인별 한도 미반영(상속인 전원 합산 기준, 수증자별 입력 시 상속인별 산출세액과 과세표준으로 한도 산정)') });
    var spC1 = SP2 ? Math.min(spCredit, SPS > 0 ? Math.max(0, num(o.priorSpecial.startup.tax)) : 0) : 0;
    if (SP2) { var spN = '전액(§28② 한도 적용 제외 · 초과분 환급 배제)';
      if (SPS > 0) L.push({ k: '− 증여세액공제(창업자금 특례)', v: spC1, law: '조특법 §30의5⑩', sub: '특례 증여세액 ' + w(num(o.priorSpecial.startup.tax)) + ' ' + spN + (o.priorSpecial.startup.auto ? ' · 세액 미확인, 현행 특례세율로 계산' : '') });
    if (SPB > 0) L.push({ k: '− 증여세액공제(가업승계 주식 특례)', v: spCredit - spC1, law: '조특법 §30의6⑤ · §30의5⑩', sub: '특례 증여세액 ' + w(num(o.priorSpecial.biz.tax)) + ' ' + spN + (o.priorSpecial.biz.auto ? ' · 세액 미확인, 현행 특례세율로 계산' : '') }); }
    else if (SPG) L.push({ k: '− 증여세액공제(가업승계 증여특례 주식)', v: spCredit, law: '조특법 §30의6⑤ · §30의5⑩', sub: '특례 증여세액 ' + w(SPG.tax) + ' 전액(§28② 한도 적용 제외 · 초과분 환급 배제) · 특례 증여재산가액 ' + w(SPG.amount) + ' = 기간 제한 없이 합산, 공제 종합한도 차감 제외(§30의5⑨)' });
    if (reRaw > 0) L.push({ k: '− 단기재상속 세액공제(' + Math.round(reRate * 100) + '%)', v: reCredit, law: '§30', sub: '전 산출세액 ' + w(num(RI.prevTax)) + ' × 재상속분 ' + w(num(RI.reAmt)) + ' ÷ 전 상속재산 ' + w(num(RI.prevEstate)) + ' × ' + Math.round(reRate * 100) + '% = ' + w(reRaw) + ', 한도 ' + w(reCap) + '(산출세액 − 증여세액공제 · §30③)' });
    L.push({ k: '− 신고세액공제(' + Math.round(G.R.report * 100) + '%)', v: reportCredit, law: '§69' });
    L.push({ k: '= 납부할 세액', v: payable, law: '', big: true });
    var payable10 = pay10(payable);
    if (payable10 !== Math.floor(payable + 1e-6)) L.push({ k: '  고지·납부 금액(10원 미만 버림)', v: payable10, law: '국고금 관리법 §47①' });
    return {
      kind: 'inherit', priorSpecial: SPG ? { amount: SPG.amount, tax: SPG.tax, startup: SPS, biz: SPB } : null, farmInh: FI, farmDeduction: farmDed, specialGiftCredit: spCredit, bizInhDeduction: bizDed, bizInh: BI, presumedCalc: PZ, reinheritCredit: reCredit, reinheritRaw: reRaw, reinheritRate: reRate, genSkipShare: skipShare, genSkipRate: skipShare > 0 ? sRate : 0, priorJoint: JP.info, grossEstate: gross, debts: debts, funeralDeduction: funeralDeduct, funeralAssumed: funeralAssumed, priorGifts: prior, taxableEstate: taxable,
      personalDeduction: personal, personalBasic: dBasic, lumpUsed: lumpUsed, soleSpouse: soleSpouse, childDeduction: childDed, minorDeduction: minorDed, elderlyDeduction: elderlyDed, disabledDeduction: disDed, disabledYears: disYrs, disabledInfo: disInfo,
      spouseDeduction: spouseDeduct, spouseActual: spActual, spouseLegalShare: spLegal, spouseLimitBase: spBase, spouseShareRate: share ? share.spouse : 0,
      presumedAmount: presAmt, spousePresumedIn: presAmt > 0 && !presOut, spouseNetMax: spNet, bequestNonHeirUsed: l1, skipLinked: skipLink, renouncedUsed: l2, financialNet: finNet, financialDebt: finDebt, financialDeduction: finDeduct, houseNet: houseIn, houseDeduction: houseDeduct, houseBlocked: houseBlocked, deductionBeforeLimit: before, deductionLimit: limit, deductionLimitApplied: limitApplied, totalDeduction: totalDeduct,
      priorGiftTaxBase: priorBase, priorGiftBaseAssumed: priorBaseAssumed, appraisalDeduction: fee, taxBase: taxBase, belowTaxMinimum: belowMin, marginalRate: b.rate, progressiveDeduct: b.deduct,
      calculatedTax: calculated, genSkipSurcharge: surcharge, giftTaxCredit: giftCredit, giftTaxCreditCap: gCap, giftTaxCreditBlocked: gBlocked, giftTaxCreditSplit: gSplit ? { heirCap: gCapH, nonHeirCap: gCapN, nonHeirBase: nhB, nonHeirTax: nhT, heirs: gHs } : null,
      reportCredit: reportCredit, payableTax: payable, payable10: payable10, effectiveRate: taxable > 0 ? payable / taxable : 0, lines: L
    };
  }
  var SH = {
    self: { lab: '증여자 본인', fam: true, ded: null }, spouse: { lab: '배우자', fam: true, ded: 'spouse' },
    adultChild: { lab: '성년 자녀', fam: true, ded: 'adult' }, minorChild: { lab: '미성년 자녀', fam: true, ded: 'minor' },
    adultGrand: { lab: '성년 손자녀(세대생략)', fam: true, ded: 'adult', skip: true }, minorGrand: { lab: '미성년 손자녀(세대생략)', fam: true, ded: 'minor', skip: true, minor: true },
    relative: { lab: '기타친족', fam: true, ded: 'relative' }, other: { lab: '친족 아닌 주주', fam: false, ded: 'other' },
    parent: { lab: '부모(증여자의 직계존속)', fam: true, ded: 'adult' }   
  };
  SH.minorChild.minor = true;
  function credited(cur, prior, rel, useSkip, used, px) {
    if (px && (has(px.priorTax) || has(px.priorDed) || has(px.priorSur) || has(px.priorGross))) {
      var s0 = SH[rel] || SH.adultChild, KEY = { adult: 'lineal_adult', minor: 'lineal_minor', spouse: 'spouse', relative: 'relative', other: 'other' };
      if (!s0.ded) return { ded: 0, base: 0, rawTax: 0, total: 0, priorCredit: 0, finalTax: 0 };
      var gO = { amount: cur, dedKey: KEY[s0.ded], minor: !!s0.minor, skip: !!s0.skip, prior: prior || 0, priorTax: has(px.priorTax) ? px.priorTax : undefined, priorDed: has(px.priorDed) ? px.priorDed : undefined,
        priorSurcharge: has(px.priorSur) ? px.priorSur : undefined, priorGross: has(px.priorGross) ? px.priorGross : undefined, usedDed: used || 0 };
      var gg = gift(gO);
      var tot = gg.calculatedTax + (useSkip ? gg.genSkipSurcharge : 0);
      return { ded: gg.deduction, base: gg.taxBase, rawTax: gg.calculatedTax, total: tot, priorCredit: Math.min(gg.prepaidTax, tot), finalTax: Math.max(0, tot - gg.prepaidTax), gift: gg };
    }
    prior = prior || 0; var small = prior > 0 && prior < R.sumFloor ? prior : 0; if (small) prior = 0;   
    var s = SH[rel] || SH.adultChild, ded = s.ded ? Math.max(0, G.R.giftDed[s.ded] - Math.max(0, num(used))) : 0;
    ded = Math.max(0, ded - Math.min(small, ded));   
    var comb = cur + prior, base = Math.max(0, comb - ded);
    var gt = function (x) { return x > 0 ? Math.max(0, baseTax(x).tax) : 0; };
    var ts = function (x, g) { var t = gt(x); if (s.skip) t *= 1 + G.skipRate(!!s.minor, g === undefined ? x : g); return t; };
    var raw = gt(base), total = useSkip ? ts(base, comb) : raw;
    var pBase = Math.max(0, prior - Math.min(prior, ded));
    var alone = useSkip ? ts(pBase, prior) : gt(pBase);
    var pro = base > 0 ? total * (pBase / base) : 0;
    var credit = prior > 0 ? Math.min(alone, pro) : 0;
    return { ded: ded, base: base, rawTax: raw, total: total, priorCredit: credit, finalTax: Math.max(0, total - credit) };
  }
  function corpTax(amount, other, loss, small, sme, year) {   
    var base = Math.max(0, amount), loss0 = Math.max(0, loss || 0);
    var offset18 = Math.min(loss0, base), taxable = base - offset18;
    var grossIncome = (other || 0) + taxable;
    var isSme = !small && sme !== false;
    var capRate = isSme ? 1 : 0.8;
    var used13 = Math.min(loss0 - offset18, grossIncome * capRate);
    if (!(used13 > 0)) used13 = 0;
    var total = Math.max(0, grossIncome - used13);
    var st = C.steps(total, year ? { small: !!small, year: year } : { small: !!small });
    var ap = (total > 0 && grossIncome > 0) ? Math.min(1, base / grossIncome) : 0;
    return { offset18: offset18, taxable: taxable, grossIncome: grossIncome, lossUsed13: used13, lossCapRate: capRate, totalIncome: total,
      steps: st.steps, subtotal: st.subtotal, withLocal: st.withLocal, apportion: ap, national: st.subtotal * ap, nationalWithLocal: st.withLocal * ap };
  }
  function corpTaxHS(amount, other, loss, small, sme, year) {   
    var r = corpTax(0, Math.max(0, other || 0) + Math.max(0, amount), loss, small, sme, year), gi = r.grossIncome;
    var ap = (r.totalIncome > 0 && gi > 0) ? Math.min(1, Math.max(0, amount) / gi) : 0;
    return Object.assign({}, r, { taxable: Math.max(0, amount), offset18: 0, apportion: ap, national: r.subtotal * ap, nationalWithLocal: r.withLocal * ap });
  }
  function corpLoan(o) { 
    o = o || {};
    var amt = Math.max(0, num(o.amount)), rate = has(o.rate) ? Math.max(0, num(o.rate)) : R.sp45.loanRate, thr = R.sp45.threshold, benefit = amt * rate;
    var rows = (o.holders || []).map(function (h) { var rel = SH[h.rel] ? h.rel : (h.rel ? 'other' : ''), ratio = Math.max(0, num(h.ratio)), b = benefit * ratio, tg = !rel || (SH[rel].fam && rel !== 'self');
      return { rel: rel, ratio: ratio, benefit: b, target: tg, over: tg && b >= thr }; });
    var famRatio = rows.reduce(function (a, r) { return a + (!r.rel || SH[r.rel].fam ? r.ratio : 0); }, 0);
    var mx = rows.reduce(function (a, r) { return r.target ? Math.max(a, r.ratio) : a; }, 0), maxB = benefit * mx;
    return { amount: amt, rate: rate, benefit: benefit, maxRatio: mx, maxBenefit: maxB, over: maxB >= thr, special: famRatio >= R.sp45.ctrl - 1e-12,
      cap: mx > 0 && rate > 0 ? (thr - 1) / (rate * mx) : Infinity, rows: rows, law: '상증법 §45의5①·상증령 §34의5 · 적정이자율 상증령 §31의4①' };
  }
  function corpGift(o) {
    o = o || {};
    var LB = null;
    if (o.lowBuy) { var lv = Math.max(0, Math.round(num(o.lowBuy.fmv))), lp = Math.max(0, Math.round(num(o.lowBuy.price))), ld = Math.max(0, lv - lp);
      LB = { fmv: lv, price: lp, diff: ld, th: Math.floor(lv * R.sp45.lowRate + 1e-6), amt: R.sp45.lowAmt }; LB.hit = ld > 0 && (ld >= LB.th || ld >= LB.amt); }
    var HS = null;
    if (!LB && o.highSell) { var hv = Math.max(0, Math.round(num(o.highSell.fmv))), hp = Math.max(0, Math.round(num(o.highSell.price))), hd = Math.max(0, hp - hv);
      HS = { fmv: hv, price: hp, diff: hd, th: Math.floor(hv * R.sp45.lowRate + 1e-6), amt: R.sp45.lowAmt }; HS.hit = hd > 0 && (hd >= HS.th || hd >= HS.amt); }
    var gross = LB ? (LB.hit ? LB.diff : 0) : HS ? (HS.hit ? HS.diff : 0) : Math.max(0, num(o.amount)), small = !!o.small;
    var cyD = /^\d{4}-\d{2}-\d{2}$/.test(o.date || '') ? o.date : '', cyr = has(o.corpYear) ? Math.round(num(o.corpYear)) : (cyD ? +cyD.slice(0, 4) : 0);
    var ct = HS ? corpTaxHS(gross, num(o.other), num(o.loss), small, o.sme, cyr || undefined) : corpTax(LB ? 0 : gross, num(o.other), num(o.loss), small, o.sme, cyr || undefined);
    if (LB) ct = Object.assign({}, ct, { subtotal: 0, withLocal: 0, national: 0 });   
    var FL = function (v) { return Math.floor(+(Math.max(0, +v || 0)).toPrecision(15)); };   
    var national = LB ? 0 : (typeof o.national === 'number' && o.national >= 0) ? o.national : FL(ct.national);
    var net = Math.max(0, gross - national);
    var H = (o.holders || []).map(function (h) { return { ratio: Math.max(0, num(h.ratio)), rel: SH[h.rel] ? h.rel : 'other', prior: num(h.prior), used: Math.max(0, num(h.usedDed)),
      px: { priorTax: has(h.priorTax) ? num(h.priorTax) : undefined, priorDed: has(h.priorDed) ? num(h.priorDed) : undefined, priorSur: has(h.priorSur) ? num(h.priorSur) : undefined, priorGross: has(h.priorGross) ? num(h.priorGross) : undefined } }; });
    var famRatio = H.reduce(function (a, h) { return a + (SH[h.rel].fam ? h.ratio : 0); }, 0);
    var special = famRatio >= R.sp45.ctrl - 1e-12;
    var date = /^\d{4}-\d{2}-\d{2}$/.test(o.date || '') ? o.date : (function () { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); })();
    var selfR = H.reduce(function (a, h) { return a + (h.rel === 'self' ? h.ratio : 0); }, 0), othMax = H.reduce(function (a, h) { return h.rel !== 'self' && SH[h.rel].fam ? Math.max(a, h.ratio) : a; }, 0);
    var selfCtrl = selfR > 0 && selfR >= othMax - 1e-12, oldNoTax = selfCtrl && date < R.sp45.selfFrom && !o.ignoreOld;
    var alt = oldNoTax && special ? corpGift(Object.assign({}, o, { ignoreOld: true })) : null;
    if (oldNoTax) special = false;
    var rows = H.map(function (h) {
      var s = SH[h.rel], ratio = h.ratio, isGift = special && s.fam && h.rel !== 'self';
      var alloc = FL(gross * ratio), deemed = FL(net * ratio), corpShare = FL(national * ratio);
      var over = isGift && deemed >= R.sp45.threshold;
      var r = { rel: h.rel, relLabel: s.lab, ratio: ratio, prior: h.prior, usedDed: h.used, alloc: alloc, deemed: isGift ? deemed : 0, corpShare: corpShare, target: isGift, over: over,
        ded: 0, base: 0, rateTax: 0, preSkipTax: 0, cap: 0, capApplied: false, limitedTax: 0, skipAdd: 0, priorCredit: 0, beforeCredit: 0, reportCredit: 0, payable: 0, directTax: 0 };
      if (!isGift) return r;
      var direct = credited(alloc, h.prior, h.rel, true, h.used, h.px);
      r.directTax = FL(FL(direct.finalTax) * (1 - G.R.report));
      var capCalc = credited(over ? alloc : 0, h.prior, h.rel, true, h.used, h.px);
      r.cap = Math.max(0, FL(capCalc.finalTax) - (over ? corpShare : 0));
      var st = credited(over ? deemed : 0, h.prior, h.rel, true, h.used, h.px), stT = FL(st.finalTax);
      var pre = FL(credited(over ? deemed : 0, h.prior, h.rel, false, h.used, h.px).finalTax);
      r.ded = st.ded; r.base = st.base; r.priorCredit = st.priorCredit; r.rateTax = st.rawTax; r.rawStructTax = stT; r.preSkipTax = pre;
      r.beforeCredit = over ? Math.min(stT, r.cap) : 0; r.capApplied = over && stT > r.cap;
      r.limitedTax = stT > 0 ? FL(r.beforeCredit * pre / stT) : 0;
      r.skipAdd = r.beforeCredit - r.limitedTax;
      r.reportCredit = Math.floor(r.beforeCredit * G.R.report + 1e-6); r.payable = Math.floor((r.beforeCredit - r.reportCredit) / 10 + 1e-9) * 10;
      var rk = G.rateTax(st.base, G.R.rate); r.marginalRate = st.base > 0 ? rk.rate : 0;
      return r;
    });
    var sum = function (k) { return rows.reduce(function (a, c) { return a + (c[k] || 0); }, 0); };
    var L = [];
    if (LB) { L.push({ k: '시가 − 대가(저가 양수 차액)', v: LB.diff, law: '상증령 §34의5④1호다목' }); L.push({ k: LB.hit ? '차액 ≥ 시가 30% 또는 3억원 → 현저히 낮은 대가' : '차액 < 시가 30%, 3억원 → 증여의제 없음', v: LB.th, law: '상증령 §34의5⑦' }); L.push({ k: '법인세 상당액(저가 양수 부동산, 해당 사업연도 법인세 없음)', v: 0, law: '상증령 §34의5④2호 · 서면-2024-법규재산-4676' }); }
    else if (HS) { L.push({ k: '대가 − 시가(고가 양도 차액)', v: HS.diff, law: '상증령 §34의5④1호다목' }); L.push({ k: HS.hit ? '차액 ≥ 시가 30% 또는 3억원 → 현저히 높은 대가' : '차액 < 시가 30%, 3억원 → 증여의제 없음', v: HS.th, law: '상증령 §34의5⑦' }); L.push({ k: '특정법인 이익 상당액(고가 양도 차액, 법인 처분이익에 포함)', v: gross, law: '법인세법 §15①' }); }
    else L.push({ k: '법인 수증 재산(자산수증이익)', v: gross, law: '법인세법 §15①' });
    if (ct.offset18) L.push({ k: '− 이월결손금 보전 충당(익금불산입)', v: ct.offset18, law: '법인세법 §18 6호' });
    if (!LB) L.push({ k: '+ 그 밖 각 사업연도 소득', v: num(o.other), law: '법인세법 §14' });
    if (!LB) {
      if (ct.lossUsed13) L.push({ k: '− 이월결손금 공제(' + Math.round(ct.lossCapRate * 100) + '% 한도)', v: ct.lossUsed13, law: '법인세법 §13①1호' });
      L.push({ k: '= 과세표준', v: ct.totalIncome, law: '법인세법 §13' });
      L.push({ k: '법인세 산출세액(' + (small ? '소규모 성실신고 법인' : '일반 법인') + (cyr ? ' · ' + cyr + ' 사업연도 세율' + (cyr >= 2023 && cyr <= 2025 ? ' 9/19/21/24%' : '') : '') + ')', v: ct.subtotal, law: '법인세법 §55①', sub: cyr && !has(o.corpYear) ? '사업연도 = 거래일이 든 해(12월 결산 가정)' : undefined });
      L.push({ k: '법인 실부담(지방소득세 10% 포함)', v: ct.withLocal, law: '지방세법 §103의20' });
      L.push({ k: '법인세 상당액(산출세액 × 이 ' + (HS ? '이익' : '증여 이익') + ' ÷ 소득금액)', v: national, law: '상증령 §34의5④2호' });
    }
    L.push({ k: '특정법인의 이익(' + (LB ? '저가 양수 차액' : HS ? '고가 양도 차액' : '증여가액') + ' − 법인세 상당액)', v: net, law: '상증령 §34의5④' });
    L.push({ k: '지배주주등 지분 합계 ' + (famRatio >= R.sp45.ctrl - 1e-12 ? '30% 이상 → 특정법인' : '30% 미만 → 특정법인 아님(주주 증여세 없음)'), v: famRatio, pct: true, law: '§45의5①' });
    if (oldNoTax) L.push({ k: '⚠ ' + date + ' 거래 = 2025.12.31. 이전 · 증여자 본인이 지배주주 → 거래상대방(「지배주주의 특수관계인」)이 아님 → 주주 증여의제 없음(구 §45의5① 문언) · 과세하면 주주 증여세 ' + w(alt ? alt.giftTaxTotal : 0), v: alt ? alt.giftTaxTotal : 0, law: '구 §45의5① · 법률 제21219호' });
    var corpW = LB ? 0 : ct.withLocal;
    return { kind: 'corp', corpYear: cyr || null, gross: gross, corp: ct, national: national, net: net, famRatio: famRatio, special: special, rows: rows, lowBuy: LB, highSell: HS, date: date, selfCtrl: selfCtrl, oldNoTax: oldNoTax,
      altGiftTotal: alt ? alt.giftTaxTotal : null, altTotalBurden: alt ? alt.totalBurden : null,
      corpTaxNational: LB ? 0 : ct.subtotal, corpTaxWithLocal: corpW, giftTaxTotal: sum('payable'), directTaxTotal: sum('directTax'), anyOver: rows.some(function (c) { return c.over; }),
      totalBurden: corpW + sum('payable'), lines: L };
  }
  function lowBuy(o) {
    o = o || {};
    var S = R.s35, V = Math.max(0, Math.round(num(o.fmv))), P = Math.max(0, Math.round(num(o.price))), related = o.related !== false;
    var direct = related && !!o.direct, paid = o.paid !== false, d = V - P;
    var r = { fmv: V, price: P, diff: d, related: related, direct: direct, paid: paid, presumed: false, hit: false, th: 0, ded: 0, value: 0, minPrice: null, law: '' };
    if (direct && !paid) {
      r.presumed = true; r.hit = true; r.value = V; r.minPrice = null;
      r.law = '상증법 §44① : 배우자·직계존비속에게 양도한 재산 = 증여 추정(대가 지급 사실 미입증 · §44③5호) → 재산가액 전부 증여재산가액';
      return r;
    }
    if (related) {
      r.th = Math.min(Math.floor(V * S.relRate / 100), S.relCap); r.ded = r.th;
      r.hit = d > 0 && d >= r.th; r.value = r.hit ? d - r.th : 0; r.minPrice = Math.max(0, V - r.th);
      r.law = '상증법 §35① · 시행령 §26② : 차액 ≥ MIN(시가 30%, 3억원) → 차액 − MIN(시가 30%, 3억원)';
    } else {
      r.th = Math.floor(V * S.othRate / 100); r.ded = S.othDed;
      r.hit = !o.reason && d > 0 && d >= r.th; r.value = r.hit ? Math.max(0, d - r.ded) : 0;
      r.minPrice = o.reason ? 0 : Math.max(0, V - Math.min(V, Math.max(r.ded, r.th - 1)));
      r.law = '상증법 §35② · 시행령 §26③④ : 거래 관행상 정당한 사유 없이 차액 ≥ 시가 30% → 차액 − 3억원' + (o.reason ? ' · 정당한 사유 인정 시 적용 배제' : '');
    }
    return r;
  }
  function lowGift(o, g) {
    var b = lowBuy(o), t = b.value > 0 ? gift(Object.assign({}, g || {}, { amount: b.value, debt: 0 })) : null;
    return { b: b, tax: t, payable: t ? t.payableTax : 0, payable10: t ? t.payable10 : 0 };
  }
  function instAdd(d, y) { var p = String(d).split('-'), Y = +p[0] + y, M = +p[1], D = +p[2], L = new Date(Date.UTC(Y, M, 0)).getUTCDate(); return Y + '-' + (M < 10 ? '0' : '') + M + '-' + (Math.min(D, L) < 10 ? '0' : '') + Math.min(D, L); }
  function instDays(a, b) { var f = function (x) { var p = x.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }; return Math.round((f(b) - f(a)) / 864e5); }
  function instRateAt(d) { var T = R.inst.rates, r = T[0][1]; for (var i = 0; i < T.length; i++) if (d >= T[i][0]) r = T[i][1]; return r; }
  function instDayRate(a, b, fixed) {
    if (fixed != null) return instDays(a, b) * fixed;
    var s = 0, cur = a, T = R.inst.rates;
    for (var i = 0; i < T.length; i++) { var c = T[i][0]; if (c > cur && c < b) { s += instDays(cur, c) * instRateAt(cur); cur = c; } }
    return s + instDays(cur, b) * instRateAt(cur);
  }
  function instPart(T, n, defer, d0, rate, lab, fixed) {
    var per = Math.floor(T / (n + 1)), first = T - per * n, P = T - first, rows = [], left = P, prev = d0, it = 0;
    for (var k = 1; k <= n; k++) {
      var due = instAdd(d0, (defer ? R.inst.defer : 0) + k), days = instDays(prev, due), intr = Math.floor(left * instDayRate(prev, due, fixed) / 365 + 1e-6);
      rows.push({ n: k, due: due, bal: left, days: days, principal: per, interest: intr, pay: per + intr, lab: lab }); it += intr; left -= per; prev = due;
    }
    return { lab: lab, tax: T, years: n, defer: !!defer, first: first, permitted: P, per: per, rows: rows, interest: it };
  }
  function instMax(T, cap) { return Math.max(0, Math.min(cap, Math.floor(Math.floor(T) / (R.inst.perMin + 1)) - 1)); }   
  function installment(o) {
    o = o || {}; var I = R.inst, T = Math.max(0, Math.floor(num(o.tax))), gift = o.kind === 'gift', biz = !!o.biz, fixed = has(o.rate) ? num(o.rate) : null;
    var d0 = /^\d{4}-\d{2}-\d{2}$/.test(o.date || '') ? o.date : (function (d) { var z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); })(new Date());
    var rate = fixed != null ? fixed : instRateAt(d0);
    var law = '상증법 §71, §72 · 령 §68, §69 · ' + I.rateLaw;
    var r = { ok: false, kind: gift ? 'gift' : 'inh', tax: T, rate: rate, date: d0, parts: [], rows: [], interest: 0, first: 0, notes: [], law: law, maxYears: 0, bizMax: 0 };
    if (!(T > I.min)) { r.reason = '납부세액 ' + w(T) + ' 2천만원 이하, 연부연납 대상 제외(§71①)'; return r; }
    var capO = gift ? I.years.gift : I.years.inh, capB = gift ? I.years.giftBiz : (o.defer ? I.defer : I.years.inhBiz);
    var TB = biz ? Math.min(T, has(o.bizTax) ? Math.max(0, Math.floor(num(o.bizTax))) : T) : 0, TO = T - TB;
    r.maxYears = TO > 0 ? instMax(TO, capO) : 0; r.bizMax = TB > 0 ? instMax(TB, capB) : 0;
    var nO = TO > 0 ? Math.min(r.maxYears, has(o.years) ? Math.max(0, Math.floor(num(o.years))) : r.maxYears) : 0;
    var nB = TB > 0 ? Math.min(r.bizMax, has(o.bizYears) ? Math.max(0, Math.floor(num(o.bizYears))) : r.bizMax) : 0;
    if (has(o.years) && num(o.years) > r.maxYears && TO > 0) r.notes.push('신청 기간 ' + num(o.years) + '년 → ' + r.maxYears + '년 적용(§71② 단서 각 회분 1천만원 초과 · 법정 최대 ' + capO + '년)');
    if (has(o.bizYears) && num(o.bizYears) > r.bizMax && TB > 0) r.notes.push((gift ? '과세특례 증여분' : '가업상속분') + ' 기간 ' + num(o.bizYears) + '년 → ' + r.bizMax + '년 적용');
    if (TB > 0) r.parts.push(nB > 0 ? instPart(TB, nB, !gift && !!o.defer && nB > 0, d0, rate, gift ? '과세특례(조특법 §30의6) 증여분' : '가업상속재산분', fixed) : { lab: '가업상속재산분', tax: TB, years: 0, first: TB, permitted: 0, rows: [], interest: 0 });
    if (TO > 0) r.parts.push(nO > 0 ? instPart(TO, nO, false, d0, rate, TB > 0 ? '그 밖의 재산분' : (gift ? '증여세' : '상속세'), fixed) : { lab: '그 밖의 재산분', tax: TO, years: 0, first: TO, permitted: 0, rows: [], interest: 0 });
    if (!r.parts.some(function (p) { return p.years > 0; })) { r.reason = '각 회분 분할납부세액 1천만원 초과 기간 없음(§71② 단서)'; return r; }
    var by = {};
    r.parts.forEach(function (p) { r.first += p.first; r.interest += p.interest; p.rows.forEach(function (x) { var b = by[x.due] || (by[x.due] = { due: x.due, principal: 0, interest: 0, pay: 0, bal: 0, days: x.days }); b.principal += x.principal; b.interest += x.interest; b.pay += x.pay; b.bal += x.bal; }); });
    r.rows = Object.keys(by).sort().map(function (k, i) { by[k].n = i + 1; return by[k]; });
    r.ok = true; r.years = Math.max(nO, nB); r.permitted = T - r.first; r.total = T + r.interest; r.extra = r.interest;
    r.notes.push('분할납부기한 = 신고기한(' + d0 + ') 후 매년 같은 날 · 가산금 이율 연 ' + Math.round(rate * 1000) / 10 + '%(' + (fixed != null ? '입력 이율' : d0 + ' 현재 · 국세기본법 시행규칙 §19의3') + ' · 이율 변경 시 변경일부터 변경 이율 적용 · 령 §69②' + (fixed == null && d0 < I.rates[I.rates.length - 1][0] ? ' · 기간 중 변경된 이율은 기간별 안분 계산' : '') + ') · 단수 금액은 신고 시 납부 · 가산금 원 미만 절사');
    r.notes.push('담보 제공 필요(§71① · 국세징수법 §18 납세담보 = 금전·국공채·납세보증보험증권 등인 경우 신청일에 허가 간주) · 연부연납 신청서 = 과세표준 신고와 함께 제출(령 §67①)');
    if (biz && !gift) r.notes.push('가업상속재산분 = 상속세 × (기업상속재산 − 가업상속공제) ÷ (총상속재산 − 가업상속공제)(령 §68②) · 요건 = 령 §68③(최대주주 지분 40% 이상 5년, 피상속인 경영 5년 등, 상속인 18세 이상, 임원 취임)');
    if (o.defer && !gift && TB > 0) r.notes.push('10년 거치 = 허가 후 10년이 되는 날부터 10년 분할납부(§71②1호가 · 령 §68①1호) · 가산금 = §72 문언대로 거치기간 가산금을 첫 회분에 합산(매년 납부 시에도 합계 동일)');
    return r;
  }
  function heirTax(r, ids, est, by, pt, sk) {
    by = by || { base: {}, norm: {}, tax: {}, sp: {} };
    var wt = {}, sum = 0, E = 0, P = 0, k; ids.forEach(function (e) { E += est[e] || 0; }); for (k in by.base) P += by.base[k];
    var A = Math.max(0, (r.taxBase || 0) - P);
    ids.forEach(function (e) { wt[e] = (by.base[e] || 0) + (E > 0 ? A * (est[e] || 0) / E : 0); sum += wt[e]; });
    if (!(sum > 0)) { ids.forEach(function (e) { wt[e] = E > 0 ? (est[e] || 0) / E : 1 / ids.length; }); return { w: wt, s: wt }; }
    var calc = r.calculatedTax || 0, cr = r.giftTaxCredit || 0, sc = r.specialGiftCredit || 0, S = r.giftTaxCreditSplit;
    var hc = S ? Math.min(Math.max(0, (pt || 0) - S.nonHeirTax), S.heirCap, cr) : cr, own = {}, o = 0, q = 0;
    ids.forEach(function (e) { own[e] = Math.min(by.tax[e] || 0, calc * (by.norm[e] || 0) / sum); o += own[e]; q += by.sp[e] || 0; });
    var gs = r.genSkipSurcharge || 0, skS = 0; if (sk && gs > 0) ids.forEach(function (e) { skS += Math.max(0, sk[e] || 0); }); var gsOwn = skS > 0 ? gs : 0;
    var pool = Math.max(0, calc + gs - gsOwn - (cr - (o > 0 ? hc : 0)) - (r.reinheritCredit || 0)), out = {}, t = 0, s = {};
    ids.forEach(function (e) { s[e] = wt[e] / sum; out[e] = Math.max(0, pool * s[e] - (o > 0 ? hc * own[e] / o : 0) - (q > 0 ? sc * (by.sp[e] || 0) / q : 0)) + (gsOwn > 0 ? gsOwn * Math.max(0, sk[e] || 0) / skS : 0); t += out[e]; });
    ids.forEach(function (e) { out[e] = t > 0 ? out[e] / t : s[e]; });
    return { w: out, s: s, gsOwn: gsOwn };
  }
  return { R: R, REL: REL, SH: SH, num: num, heirTax: heirTax, corpLoan: corpLoan, gift: gift, giftDonor: giftDonor, payTxt: payTxt, minorYears: minorYears, giftSpecial: giftSpecial, presumedInherit: presumedInherit, inherit: inherit, splitCompare: splitCompare, spouseCap: spouseCap, splitOf: splitOf, corpTax: corpTax, corpGift: corpGift, credited: credited, lowBuy: lowBuy, lowGift: lowGift, installment: installment };
})();
if (typeof module !== 'undefined' && module.exports) module.exports.IGTC = IGTC;
;
/* ==== 사본 : geonbo.html (기존 계산기를 못 읽을 때만 씀) ==== */
var GBR = (function () {
  var R = {
    year: 2026,
    rate: 0.0719,            
    ltcRatio: 0.1314,        
    point: 211.5,            
    capWage: 9183480,        
    capOther: 4591740,       
    floor: 20160,            
    incFloorM: 280000,       
    propDeduct: 10000,       
    finCut: 1000,            
    extraCut: 2000,          
    depInc: 2000, depInc2: 1000, depBus: 500,            
    depProp1: 54000, depProp2: 90000, depPropSib: 18000, 
    rentMul: 40, rentRate: 0.3,                          
    loanCap: 5000,                                       
    hsBase: 60000                                        
  };
  var YR = {
    2026: { rate: 0.0719, ltcRatio: 0.1314, point: 211.5, capWage: 9183480, capOther: 4591740, floor: 20160, sure: true },
    2027: { rate: 0.0719, ltcRatio: 0.1390, point: 211.5, capWage: 9183480, capOther: 4591740, floor: 20160, sure: false }
  };
  var GU = [[2023, 0.11], [2026, 0.10], [9999, 0.11]];   
  function guRate(y) { y = +y || R.year; for (var i = 0; i < GU.length; i++) if (y <= GU[i][0]) return GU[i][1]; return GU[GU.length - 1][1]; }
  function grossUp(dv, oth, y) { dv = Math.max(0, +dv || 0); oth = Math.max(0, +oth || 0); return Math.round(Math.min(dv, Math.max(0, dv + oth - 2000)) * guRate(y) * 1e4) / 1e4; }   
  var CAPPLAN = { wage: 12244640, other: 6122320 };
  function setYear(y, plan) {
    y = YR[+y] ? +y : 2026; var t = YR[y];
    R.year = y; R.rate = t.rate; R.point = t.point; R.capWage = t.capWage; R.capOther = t.capOther; R.floor = t.floor;
    R.ltcRatio = t.ltcRatio;
    return yearNote();
  }
  function yearNote() {
    var tl = '건강보험료율 7.19%(시행령 §44①), 장기요양보험료 = 건강보험료 × ', nl = '소수점 이하 다섯째 자리 반올림 · 노인장기요양보험법 §9①)';
    if (R.year === 2026) return '2026년 요율 : ' + tl + '13.14%(0.9448% ÷ 7.19%, ' + nl + ', 재산보험료부과점수당 211.5원, 월별 보험료 상한·하한 = 보건복지부고시 제2025-222호';
    return R.year + '년 요율 : ' + tl + '13.90%(0.9994% ÷ 7.19%, ' + nl + ', 재산보험료부과점수당 211.5원, 월별 보험료 상한·하한 = ' + R.year + '년 고시 미고시 → 2026년 고시 금액(제2025-222호) 적용, 고시 확정 시 변동 가능';
  }
  var G = [[450,22],[900,44],[1350,66],[1800,97],[2250,122],[2700,146],[3150,171],[3600,195],[4050,219],[4500,244],
    [5020,268],[5590,294],[6220,320],[6930,344],[7710,365],[8590,386],[9570,412],[10700,439],[11900,465],[13300,490],
    [14800,516],[16400,535],[18300,559],[20400,586],[22700,611],[25300,637],[28100,659],[31300,681],[34900,706],[38800,731],
    [43200,757],[48100,785],[53600,812],[59700,841],[66500,881],[74000,921],[82400,961],[91800,1001],[103000,1041],[114000,1091],
    [127000,1141],[142000,1191],[158000,1241],[176000,1291],[196000,1341],[218000,1391],[242000,1451],[270000,1511],[300000,1571],[330000,1641],
    [363000,1711],[399300,1781],[439230,1851],[483153,1921],[531468,1991],[584615,2061],[643077,2131],[707385,2201],[778124,2271],[Infinity,2341]];
  function n(v) { v = +v; return isFinite(v) && v > 0 ? v : 0; }
  function T10(x) { return Math.floor(x / 10) * 10; }   
  function grade(base) { 
    if (base <= 0) return { grade: 0, point: 0 };
    for (var i = 0; i < G.length; i++) if (base <= G[i][0]) return { grade: i + 1, point: G[i][1] };
  }
  function income(p) {
    var fin = n(p.int) + n(p.div);
    var finIn = fin > R.finCut ? fin : 0;
    var full = finIn + n(p.bus) + n(p.oth);   
    var half = n(p.wage) + n(p.pen);          
    return { fin: fin, finIn: finIn, finOut: fin > R.finCut ? 0 : fin, full: full, half: half,
             total: full + half, evalTotal: full + half * 0.5 };
  }
  function fmN(v) { return (Math.round((+v || 0) * 100) / 100).toLocaleString('ko-KR', { maximumFractionDigits: 2 }); }
  function busOK(p) {
    var b = n(p.bus); if (b <= 0) return { ok: true };
    var exc = (!p.reg && !p.rent) || p.dis;
    if (exc && b <= R.depBus) return { ok: true, note: '사업소득 ' + fmN(b) + '만원 — 500만원 이하 예외(' + (p.dis ? '장애인 등' : '사업자등록 없음') + ')' };
    return { ok: false, note: p.dis || (!p.reg && !p.rent) ? '사업소득 ' + fmN(b) + '만원 > 500만원' : '사업소득 있음(' + (p.reg ? '사업자등록' : '주택임대소득') + ') — 1원이라도 탈락' };
  }
  function depOne(p, sib) {
    var I = income(p), why = [], incOK = true, propOK;
    if (I.total > R.depInc) { incOK = false; why.push('소득 합계 ' + fmN(I.total) + '만원 > 2,000만원'); }
    var B = busOK(p); if (!B.ok) { incOK = false; why.push(B.note); } else if (B.note) why.push(B.note);
    var pr = n(p.prop);
    if (sib) { propOK = pr <= R.depPropSib; if (!propOK) why.push('형제자매 — 재산 과세표준 ' + fmN(pr) + '만원 > 1.8억'); }
    else if (pr <= R.depProp1) propOK = true;
    else if (pr <= R.depProp2) { propOK = I.total <= R.depInc2; if (!propOK) why.push('재산 과세표준 5.4억~9억 + 소득 ' + fmN(I.total) + '만원 > 1,000만원'); }
    else { propOK = false; why.push('재산 과세표준 ' + fmN(pr) + '만원 > 9억'); }
    return { I: I, incOK: incOK, propOK: propOK, ok: incOK && propOK, why: why };
  }
  function dependent(a, b, opt) {
    opt = opt || {};
    var A = depOne(a, opt.sib), Bq = opt.married ? depOne(b, opt.sib) : null;
    if (opt.supNo) { A.ok = false; A.propOK = false; A.why.push('부양요건 미충족(입력)'); }
    if (opt.sib && opt.ageNo) { A.ok = false; A.propOK = false; A.why.push('형제자매 나이 요건 미충족(입력)'); }
    var incBoth = A.incOK && (!Bq || Bq.incOK);
    var aOK = incBoth && A.propOK, bOK = Bq ? incBoth && Bq.propOK : null;
    return { A: A, B: Bq, aOK: aOK, bOK: bOK, incBoth: incBoth };
  }
  function rentEval(dep, mon) { return (n(dep) + n(mon) * R.rentMul) * R.rentRate; }
  function regional(people, h) {
    h = h || {};
    var full = 0, half = 0, prop = 0, fin = 0, finIn = 0;
    people.forEach(function (p) { var I = income(p); full += I.full; half += I.half; fin += I.fin; finIn += I.finIn; prop += n(p.prop); });
    var annual = full + half * 0.5;                 
    var incM = annual * 10000 / 12;                 
    var incFloor = incM <= R.incFloorM;
    var incPrem = incFloor ? R.floor : incM * R.rate;
    var own = h.ownHouse === undefined || h.ownHouse === null ? prop > 0 : !!h.ownHouse;
    var rent = own ? 0 : rentEval(h.rentDep, h.rentMon);
    var loan = Math.min(R.loanCap, n(h.hLoan) * (h.loanRatio || (R.year >= 2027 ? 0.6 : 0.43)), h.houseStd != null ? n(h.houseStd) : Infinity);
    var base = prop + rent - R.propDeduct - loan;
    var g = grade(base);
    var propPrem = g.point * R.point;
    var raw = Math.floor(incPrem) + Math.floor(propPrem);
    var health0 = T10(Math.min(R.capOther, Math.max(R.floor, raw)));   
    var cutIn = h.cutPct, cutBad = cutIn != null && cutIn !== '' && (!isFinite(+cutIn) || +cutIn < 0 || +cutIn > 100);
    var cut = cutBad ? 0 : Math.min(100, n(cutIn)) / 100;
    var health = T10(health0 * (1 - cut));
    var ltc = T10(health * R.ltcRatio);
    return { annualIncome: annual, health0: health0, cut: cut, fin: fin, finIn: finIn, incM: incM, incFloor: incFloor, incPrem: Math.floor(incPrem), prop: prop, rent: rent, loan: loan,
             base: base, grade: g.grade, point: g.point, propPrem: Math.floor(propPrem), raw: raw, capped: raw > R.capOther,
             health: health, ltc: ltc, month: health + ltc, year: (health + ltc) * 12,
             err: cutBad ? ['경감률 ' + cutIn + '% : 0~100% 범위 입력 대상(국민건강보험법 §75) → 경감 0% 적용'] : undefined };
  }
  function employee(wageM, p, more) {
    var w = n(wageM) * 10000;
    var wp = T10(Math.min(R.capWage, Math.max(R.floor, w * R.rate)));
    var I = income(p), S = I.total, extraM = 0, ep = 0;
    if (S > R.extraCut) {
      var share = (I.full + I.half * 0.5) / S;     
      extraM = (S - R.extraCut) * 10000 / 12 * share;
      ep = T10(Math.min(R.capOther, extraM * R.rate));
    }
    var wSelf = T10(wp / 2);
    var mo = (more || []).map(function (m) { var x = n(m) * 10000; if (!(x > 0)) return null; var q = T10(Math.min(R.capWage, Math.max(R.floor, x * R.rate))), z = T10(q / 2); return { wage: x, wagePrem: q, wageSelf: z, wageLtcSelf: T10(z * R.ltcRatio) }; }).filter(Boolean);
    var moS = mo.reduce(function (t, x) { return t + x.wageSelf + x.wageLtcSelf; }, 0);
    return { more: mo, wage: w, wagePrem: wp, wageSelf: wSelf, wageLtcSelf: T10(wSelf * R.ltcRatio),
             extraTotal: S, extraM: extraM, extraPrem: ep, extraLtc: T10(ep * R.ltcRatio),
             selfMonth: wSelf + T10(wSelf * R.ltcRatio) + ep + T10(ep * R.ltcRatio) + moS };
  }
  function houseStd(price, kind, y) { 
    price = n(price);
    var r = kind === 'one' && (+y || R.year || 2026) <= 2026 ? (price <= 30000 ? 0.43 : price <= 60000 ? 0.44 : 0.45) : 0.6;
    return { std: price * r, ratio: r };
  }
  function timing(y) { y = +y; return { other: (y + 1) + '.11월 ~ ' + (y + 2) + '.10월분', pension: (y + 1) + '.1월 ~ ' + (y + 1) + '.12월분', judge: (y + 1) + '년 11월' }; }
  function wage(m, o) {
    o = o || {}; var u = o.round || 10, RD = function (x) { return Math.floor(x / u) * u; };
    var y = m * R.rate; if (o.floor !== false) y = Math.max(R.floor, y);
    var full = Math.min(RD(y), R.capWage), emp = RD(full / 2), com = full - emp;
    return { full: full, emp: emp, com: com, ltcE: RD(emp * R.ltcRatio), ltcC: RD(com * R.ltcRatio) };
  }
  return { YR: YR, guRate: guRate, grossUp: grossUp, CAPPLAN: CAPPLAN, setYear: setYear, yearNote: yearNote, R: R, G: G, grade: grade, income: income, dependent: dependent, regional: regional, employee: employee, wage: wage, houseStd: houseStd, timing: timing };
})();
;
/* ==== 사본 : heureum.html (기존 계산기를 못 읽을 때만 씀) ==== */
var FLOW = (function () {
  var EOK = 1e8;
  function fl(v) { return Math.floor(+(Math.max(0, +v || 0)).toPrecision(15)); }
  function rd(v) { return Math.round(+v || 0); }
  function z(n) { return (n < 10 ? '0' : '') + n; }
  function okD(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || ''); }
  function addM(s, m) {    
    var y = +s.slice(0, 4), mo = +s.slice(5, 7) - 1 + m, d = +s.slice(8, 10);
    y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12;
    var last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    return y + '-' + z(mo + 1) + '-' + z(Math.min(d, last));
  }
  function yrsBetween(a, b) { return (Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / (365.2425 * 864e5); }
  function yrsCal(a, b) { var t = yrsBetween(a, b), n = +b.slice(0, 4) - +a.slice(0, 4) - (b.slice(5) < a.slice(5) ? 1 : 0); return Math.max(0, n + Math.max(0, Math.min(0.9999, t - n))); }
  function grow(v, g, t) { return fl(v * Math.pow(1 + g, Math.max(0, t))); }
  function t10(a) { return a ? (a.total10 != null ? a.total10 : a.total) : 0; }
  function cgtAmt(o) { var r = (o && o.res) || {}; if (r.total10 != null) return Math.max(0, +r.total10 || 0); return Math.max(0, +r.natPay || 0) + Math.max(0, +r.loc || 0) + Math.max(0, +r.nong || 0); }
  function cgtWhy(r) { r = r || {}; if (r.exempt) return r.ntx || '1세대 1주택 비과세'; var t = r.rate && r.rate.n ? r.rate.n : ''; if (r.nt && r.nt.ok && r.hi) return '1세대 1주택 고가주택, 12억원 초과분 과세(' + t + ')'; return t; }
  function inhAmt(o) { return o ? (o.payable10 != null ? o.payable10 : o.payableTax) || 0 : 0; }
  function eok(v) { v = Math.round(v || 0); if (!v) return '0원'; var n = v < 0 ? '−' : '', x = Math.abs(v), f = function (k) { return String(k).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }; if (x >= 1e8) { var e = (Math.round(x / 1e6) / 100).toFixed(2).split('.'); return n + f(e[0]) + '.' + e[1] + '억원'; } if (x >= 1e4) return n + f(Math.round(x / 1e4)) + '만원'; return n + f(x) + '원'; }
  function norm(raw) {
    var S = {}, D = [];
    var n = function (v, d) { v = String(v == null ? '' : v).replace(/,/g, '').trim(); if (v === '') return d; v = +v; return isFinite(v) ? v : d; };
    var q = function (k, lab, d, lo, hi, u, it) { var t = String(raw[k] == null ? '' : raw[k]).replace(/,/g, '').trim(), x = n(raw[k], d), y = Math.max(lo, Math.min(hi, it ? Math.round(x) : x)); if (t === '' || !isFinite(+t) || y !== +t) D.push(lab + ' ' + (t === '' ? '미입력' : t) + ' → ' + y + u); return y; };
    var hs = raw.kind !== 'bldg';
    S.kind = raw.kind === 'bldg' ? 'bldg' : 'house';
    S.acq = Math.round(n(raw.acq, 0) * EOK);
    S.acqDate = okD(raw.acqDate) ? raw.acqDate : '2016-06-15'; if (!okD(raw.acqDate)) D.push('취득일 미입력 → ' + S.acqDate);
    S.g = q('g', '시세 상승률', 4, -10, 30, '%') / 100;
    S.ratio = q('ratio', '공시가격 비율', hs ? 69 : 60, 10, 100, '%') / 100;
    S.N = q('N', '취득 후 1차 이전까지 기간', 10, 0, 50, '년');
    S.M = q('M', '1차 이전 후 2차 이전까지 기간', 2, 0, 30, '년');
    S.cap = raw.cap !== false && raw.cap !== '0';
    S.adj = !!raw.adj && raw.adj !== '0';
    S.area = S.kind === 'house' ? (n(raw.area, 84) > 85 ? 86 : 84) : 0;
    S.pCnt = Math.max(1, Math.min(4, Math.round(n(raw.pCnt, 1))));
    S.res = hs ? q('res', '부모 거주기간', S.N, 0, S.N, '년') : 0;
    var rq = function (k, lab) { var t = String(raw[k] == null ? '' : raw[k]).trim(); return hs && t !== '' ? q(k, lab, 0, 0, S.M, '년') : 0; };
    S.resSp = rq('resSp', '배우자 상속 후 거주기간'); S.resCh = rq('resCh', '자녀 상속 후 거주기간');    
    S.fmv = raw.fmv === 'high' || raw.fmv === 'low' ? raw.fmv : ''; S.rx8 = raw.rx8 === 'N' ? 'N' : undefined;
    S.age = q('age', '취득 당시 부모 연령', 60, 20, 100, '세');
    S.spouse = raw.spouse !== false && raw.spouse !== '0';
    S.kids = q('kids', '자녀 수', 2, 1, 10, '명', true);
    S.other = Math.max(0, Math.round(n(raw.other, 0) * EOK)); if (String(raw.other == null ? '' : raw.other).trim() === '') D.push('그 밖의 상속재산 미입력 → 0원');
    [['other', '그 밖의 상속재산'], ['pOth', '부모 명의 다른 주택 공시가격'], ['dL', '해당 부동산 대출'], ['dJ', '해당 부동산 임대보증금'], ['dE', '부모 그 밖의 채무'], ['finO', '금융재산'], ['pg', '상속인 사전증여재산'], ['pgB', '증여세 과세표준'], ['pgT', '증여세 산출세액'], ['hOthP', '상속인 다른 주택 공시가격']].forEach(function (x) { if (n(raw[x[0]], 0) < 0) D.push(x[1] + ' ' + raw[x[0]] + ' → 0원'); });
    if (S.spouse && n(raw.spP, 0) !== Math.max(0, Math.min(100, n(raw.spP, 0)))) D.push('배우자 상속비율 ' + raw.spP + '% → ' + Math.max(0, Math.min(100, n(raw.spP, 0))) + '%');
    if (n(raw.rentT, 0) !== Math.max(0, Math.min(60, n(raw.rentT, 0)))) D.push('임대소득 적용 세율 ' + raw.rentT + '% → ' + Math.max(0, Math.min(60, n(raw.rentT, 0))) + '%');
    S.unit = [['acq', '취득가액'], ['other', '그 밖의 상속재산'], ['pOth', '부모 명의 다른 주택 공시가격'], ['dL', '해당 부동산 대출'], ['dJ', '해당 부동산 임대보증금'], ['dE', '부모 그 밖의 채무'], ['pg', '상속인 사전증여재산'], ['hOthP', '상속인 다른 주택 공시가격'], ['rent', '상속인 연간 임대 순수입']].filter(function (x) { return n(raw[x[0]], 0) >= 1e4; }).map(function (x) { var v = n(raw[x[0]], 0); return { k: x[0], lab: x[1], v: v, over: v > 1e6, fix: v >= 1e6 ? v / 1e8 : null }; });
    S.hOther = Math.max(0, Math.min(3, Math.round(n(raw.hOther, 0))));
    S.val = raw.val === 'std' ? 'std' : 'mv';
    S.r = q('r', '양도대금 운용수익률', 2.5, 0, 20, '%') / 100;
    S.sc = q('sc', '양도비용 비율', 0.5, 0, 10, '%') / 100;
    S.landR = hs ? 0.7 : q('landR', '토지 가액 비율', 70, 0, 100, '%') / 100;
    var won0 = function (k) { return Math.max(0, Math.round(n(raw[k], 0) * EOK)); }, bl = function (k) { return String(raw[k] == null ? '' : raw[k]).replace(/,/g, '').trim() === '' || !isFinite(+String(raw[k]).replace(/,/g, '')); };
    S.pOth = hs ? won0('pOth') : 0; if (S.pOth && S.pCnt < 2) { D.push('부모 명의 다른 주택 공시가격 → 미적용(부모 세대 주택 수 1채)'); S.pOth = 0; }
    S.hOthP = hs ? won0('hOthP') : 0; if (S.hOthP && S.hOther < 1) { D.push('상속인 다른 주택 공시가격 → 미적용(상속인 다른 주택 없음)'); S.hOthP = 0; }
    S.dL = won0('dL'); S.dJ = won0('dJ'); S.dE = won0('dE'); S.dEk = raw.dEk === 'etc' ? 'etc' : 'bank';
    S.finO = won0('finO'); if (S.finO > S.other) { D.push('금융재산 → 그 밖의 상속재산가액 한도 적용'); S.finO = S.other; }
    S.pg = won0('pg'); S.pgD = okD(raw.pgD) ? raw.pgD : '';
    S.pgB = bl('pgB') ? Math.max(0, S.pg - 5e7) : Math.min(S.pg, won0('pgB')); S.pgT = bl('pgT') ? Math.floor(IGT.rateTax(S.pgB, IGT.R.rate).tax + 1e-6) : won0('pgT');
    S.spP = !S.spouse || bl('spP') ? null : Math.max(0, Math.min(100, n(raw.spP, 0))) / 100;
    S.coh = hs && !!raw.coh && raw.coh !== '0'; if (S.coh && (S.pCnt > 1 || S.hOther > 0)) { D.push('동거주택 상속공제 → 미적용(부모 세대 1주택, 동거 자녀 무주택 요건 미충족)'); S.coh = false; }
    S.rent = Math.round(n(raw.rent, 0) * EOK); S.rentT = bl('rentT') ? null : Math.max(0, Math.min(60, n(raw.rentT, 0))) / 100;
    S.fill = D;
    S.law = raw.law === 'cur' ? 'cur' : 'reform';
    S.first = raw.first === 'inh' ? 'inh' : 'sale';
    S.T1 = addM(S.acqDate, Math.round(S.N * 12));
    S.T2 = addM(S.T1, Math.round(S.M * 12));
    return S;
  }
  function jun1s(from, to) { var L = [], y = +from.slice(0, 4); for (; y <= +to.slice(0, 4); y++) { var d = y + '-06-01'; if (d >= from && d < to) L.push(d); } return L; }
  function lawLab(S, y, kind) {
    if (y < 2026) return '2026년 세법(' + y + '년분 준용)';
    if (kind === 'inh') return y + '년 상속개시 · 현행 상속세 및 증여세법';
    if (kind === 'acq') return y + '년 취득 · 현행 지방세법';
    if (S.law === 'cur' || y < 2027) return y + '년 · 현행법' + (y > 2026 ? '(개정 미반영)' : '');
    return y + '년 · 개정법(2026.12.22. 공포)';
  }
  function holdOne(S, P, sh, cy, o) {
    var inp = S.kind === 'house' ? { owner: '개인', one: !!o.one, houses: [{ price: P, share: sh, resid: !!o.residing }], age: o.age || 0, hold: o.hold || 0, resid: o.resid || 0 } : { owner: '개인', houses: [], sep: P * S.landR * sh, bldg: P * (1 - S.landR) * sh };
    if (S.kind === 'house' && !inp.one) inp.houses[0].adj = S.adj;    
    var pre = cy <= 2020 && S.kind === 'house' && !S.oldKeep;    
    var YO = pre ? { start: 2027, years: 1, g: 0, gb: 0, mode: 'cur', reformStart: 2027 } : { start: cy, years: 1, g: 0, gb: 0, mode: S.law, reformStart: 2027, fmvOpt: S.fmv || undefined }, nO = o.oth > 0 ? Math.max(1, o.othN || 1) : 0, all = null, only = null, i;
    function Y1(I) {
      if (cy < 2027) return JBS.yearly(I, YO).rows[0];
      var g = S.g || 0, s0 = cy <= 2028 ? 2027 : cy, dk = cy - s0, q = Math.pow(1 + g, dk), main = I.houses && I.houses[0] === inp.houses[0], PY = main && o.PY ? o.PY : null;
      var I2 = Object.assign({}, I, { houses: (I.houses || []).map(function (h, k) { var mine = PY && k === 0, p0 = mine ? PY(s0) : h.price / q, pv = mine ? PY(s0 - 1) : p0 / (1 + g); return Object.assign({}, h, { price: dk ? p0 : h.price, prevPrice: pv }, mine && dk ? { g: h.price / p0 - 1 } : {}); }), sep: (I.sep || 0) / q, bldg: (I.bldg || 0) / q, landUp: g > 0 ? g : 0, age: (I.age || 0) - dk, hold: (I.hold || 0) - dk, resid: (I.resid || 0) - dk });
      return JBS.yearly(I2, Object.assign({}, YO, { start: s0, years: dk + 1, g: g, gb: g, chain: true })).rows[dk];
  }
    if (nO) {    
      var ot = []; for (i = 0; i < nO; i++) ot.push({ price: o.oth / nO, share: 1, resid: !!o.othRes, adj: S.adj && !o.deem });
      if (o.othRes) ot.forEach(function (h, k) { h.resid = k === 0; });
      if (o.inh5) { inp.houses[0].ex = 'inh'; inp.houses[0].crx = true; inp.houses[0].xr = true; }    
      if (o.deem) { inp.one = true; inp.houses[0].ptOne = false; ot[0].ptOne = o.pt5 !== false; }
      inp.houses = inp.houses.concat(ot);
      only = Y1(Object.assign({}, inp, { houses: ot, one: !!o.deem }));
    }
    var r = Y1(inp);
    if (only) { all = r; r = { total: Math.max(0, r.total - only.total), jbsPay: Math.max(0, (r.jbsPay || 0) - (only.jbsPay || 0)), rule: r.rule }; }
    return { all: all ? fl(all.total) : null, only: only ? fl(only.total) : null, amt: fl(r.total), jbs: fl(r.jbsPay || 0), rule: cy < 2026 ? (pre ? '2026년 세법, 재산세 특례 배제' : '2026년 세법 준용') : (r.rule === 2026 ? (cy >= 2027 ? '현행법(' + (S.law === 'cur' ? '개정 미반영' : '2026년 규칙') + ')' : '현행법') : '개정법 ' + r.rule + '년분' + (r.rule === 2028 && cy > 2028 ? '~' : '')) };
  }
  function oldHouse(S) {
    var P = S.acq, y20 = S.acqDate >= '2020-01-01', four = y20 && S.pCnt >= 4;
    var r = four ? 0.04 : P <= 6e8 ? 0.01 : P > 9e8 ? 0.03 : y20 ? Math.round((P * 2 / 3e8 - 3) * 1e2) / 1e4 : 0.02;
    var d = function (x) { return Math.floor(+(x).toPrecision(15) / 10) * 10; }, acq = d(P * r), edu = d(P * (four ? 0.004 : r * 0.1)), ag = S.area > 85 ? d(P * 0.002) : 0;
    return { amt: acq + edu + ag, rate: r, acq: acq, edu: edu, ag: ag, why: (four ? '1세대 4주택 이상 4%' : '유상취득 ' + (Math.round(r * 1e4) / 100) + '%') + ' + 지방교육세 ' + (four ? 0.4 : Math.round(r * 1e4) / 1000) + '%' + (ag ? ' + 농특세 0.2%' : '') + (S.acqDate < '2013-08-28' ? ' · 2013.8.27. 이전 취득 = 한시 감면 등으로 실제 납부세액과 차이 가능 [확인 필요]' : '') };
  }
  function stAcq(S) {
    var A = { kind: S.kind === 'house' ? 'house' : 'land', cause: 'buy', owner: 'person', price: S.acq, std: fl(S.acq * S.ratio), mv: S.acq, share: 100, date: S.acqDate, cap: S.cap, adj: S.adj, area: S.area, nH: S.kind === 'house' ? S.pCnt - 1 : 0 };
    var old = S.kind === 'house' && S.acqDate < '2020-08-12' ? oldHouse(S) : null;
    if (old) return { id: 'acq', tax: '취득세', who: '부모', when: S.acqDate, amt: old.amt, base: S.acq, inp: A, old: old, law: S.acqDate.slice(0, 4) + '년 취득 · 취득 당시 지방세법(다주택 중과 §13의2 = 2020.8.12. 취득분부터)',
      lines: ['취득가액 ' + eok(S.acq) + ' · 주택 ' + S.pCnt + '번째 취득' + (S.adj ? ' · 조정대상지역' : ''), old.why] };
    var o = ACQ.calc(A); if (o.err) return { err: '취득세 : ' + [].concat(o.err).join(', ') };
    return { id: 'acq', tax: '취득세', who: '부모', when: S.acqDate, amt: t10(o), base: S.acq, inp: A, raw: o, law: lawLab(S, +S.acqDate.slice(0, 4), 'acq'),
      lines: ['취득가액 ' + eok(S.acq) + ' · ' + (S.kind === 'house' ? '주택 ' + S.pCnt + '번째 취득' + (S.adj ? ' · 조정대상지역' : '') : '상가·건물 4%') , (o.why || []).slice(0, 2).join(' · ')].filter(Boolean) };
  }
  function exO(S, h, P, d) { return d < addM(S.T1, 60) || h.sh <= 0.4 || P * h.sh <= (S.cap ? 6e8 : 3e8); }
  function othAt(S, v, cy) { return v > 0 ? fl(v * Math.pow(1 + S.g, cy - 2026)) : 0; }
  function stHoldP(S) {
    var L = jun1s(S.acqDate, S.T1), sum = 0, jb = 0, sA = 0, sO = 0, rows = [];
    L.forEach(function (d) { var t = yrsBetween(S.acqDate, d), tc = yrsCal(S.acqDate, d), P = fl(grow(S.acq, S.g, t) * S.ratio), h = holdOne(S, P, 1, +d.slice(0, 4), { PY: function (y) { return fl(grow(S.acq, S.g, yrsBetween(S.acqDate, y + d.slice(4))) * S.ratio); }, one: S.pCnt === 1, age: Math.floor(S.age + tc), hold: Math.floor(tc), resid: Math.floor(Math.min(tc, S.res)), residing: S.res > 0 && t <= S.res + 1e-9, oth: othAt(S, S.pOth, +d.slice(0, 4)), othN: S.pCnt - 1 }); sum += h.amt; jb += h.jbs; sA += h.all || 0; sO += h.only || 0; rows.push({ d: d, P: P, amt: h.amt, jbs: h.jbs, rule: h.rule }); });
    var kp = 0, S0 = Object.assign({}, S, { oldKeep: true }), old20 = S.kind === 'house' && L.some(function (d) { return d < '2021-01-01'; });
    if (old20) L.forEach(function (d) { var t = yrsBetween(S.acqDate, d), tc = yrsCal(S.acqDate, d), P = fl(grow(S.acq, S.g, t) * S.ratio); kp += holdOne(S0, P, 1, +d.slice(0, 4), { PY: function (y) { return fl(grow(S.acq, S.g, yrsBetween(S.acqDate, y + d.slice(4))) * S.ratio); }, one: S.pCnt === 1, age: Math.floor(S.age + tc), hold: Math.floor(tc), resid: Math.floor(Math.min(tc, S.res)), residing: S.res > 0 && t <= S.res + 1e-9, oth: othAt(S, S.pOth, +d.slice(0, 4)), othN: S.pCnt - 1 }).amt; });
    return { id: 'hold', tax: '보유세(재산세, 종합부동산세)', who: '부모', when: S.acqDate + ' ~ ' + S.T1, amt: sum, rows: rows, law: '연도별 세법(하단 표 「세법」 열)',
      lines: [L.length + '회(매년 6월 1일) · 공시가격 = 시가 × ' + Math.round(S.ratio * 100) + '%', '종합부동산세, 농어촌특별세 ' + eok(jb) + (S.kind === 'house' ? (S.pCnt === 1 ? ' · 1세대 1주택(12억 공제, 고령자·장기보유 세액공제)' : ' · ' + S.pCnt + '주택(' + (S.pOth ? '다른 주택 합산 후 해당 주택 증가액' : '다른 주택 공시가격 미입력, 동일 명의인 경우 종합부동산세 증가') + ')') : ' · 토지 ' + Math.round(S.landR * 100) + '%(별도합산), 그 외 건물')].concat(S.pOth ? ['다른 주택(2026년 공시가격 ' + eok(S.pOth) + ') 합산 보유세 ' + eok(sA) + ' − 다른 주택 보유세 ' + eok(sO) + ' = 해당 주택 증가액 ' + eok(sum) + ' · 종합부동산세 = 인별 주택 공시가격 합산(종부세법 §8①, §9①)'] : []).concat(old20 && kp !== sum ? ['2020년 이전 연도 재산세 = 공정시장가액비율 60%, 표준세율 적용 · 2026년 1세대 1주택 특례(43~45%, 특례세율) 소급 가정 시 보유세 ' + eok(kp)] : []) };
  }
  function cgtIn(S, sale, acq, exp, acqDate, saleDate, cnt, resY, inh, whole, who) {
    var X = { kind: S.kind === 'house' ? 'house' : 'land', sale: rd(sale), acq: rd(acq), exp: rd(exp), acqDate: acqDate, saleDate: saleDate, efile: false, unreg: false, transit: false };
    if (S.kind === 'house') { X.count = cnt; X.temp2 = false; X.resY = Math.floor(resY); X.resM = Math.min(11, Math.round((resY % 1) * 12)); X.adjSale = S.adj; X.adjAcq = S.adj && !inh && acqDate >= '2017-08-03'; X.whole = rd(whole != null ? whole : sale); }
    X.rx8 = S.rx8;
    if (inh) X.hold = { kind: 'inh', decAcqD: S.acqDate };
    if (inh && S.kind === 'house') {
      if (who === '배우자') { X.hold.sameHH = true; X.hold.sameFrom = S.acqDate; X.hold.sameRes = S.res; X.adjAcq = S.adj && S.acqDate >= '2017-08-03'; }
      else if (S.coh && (who === '자녀' || who === '자녀1')) { X.hold.sameHH = true; X.hold.sameFrom = S.acqDate; X.hold.sameRes = S.res; X.adjAcq = S.adj && S.acqDate >= '2017-08-03'; }
      else { X.adjAcq = !!S.adj && S.T1 >= '2017-08-03'; if (S.adj && cnt >= 2) X.hx2 = { excl: '7', inhD: S.T1 }; }
    }
    X.reform26 = S.law === 'reform'; X._noPassed = true;
    return X;
  }
  function y26Lab(S, X, amt) {
    if (S.kind !== 'house' || S.law === 'cur' || !S.adj || X.count < 2 || X.saleDate < '2026-05-10' || X.saleDate > '2026-12-31') return null;
    if (X.saleDate >= '2026-11-01') { var o6 = HTX.calc(Object.assign({}, X, { y26file: false })), v6 = cgtAmt(o6); return { law: '2026년 양도 · 부칙 §14② 적용(2027.1.1. 이후 신고 가정)', line: !(o6.err && o6.err.length) && v6 !== amt ? '2026년 중 신고 시 ' + eok(v6) + '(소득세법 §104⑦ 본칙 중과 +' + (X.count >= 3 ? 30 : 20) + '%p)' : '' }; }
    var o = HTX.calc(Object.assign({}, X, { y26file: true })), v = cgtAmt(o); if ((o.err && o.err.length) || v === amt) return null;
    return { law: '2026년 양도 · 2026년 중 신고', line: '2027.1.1. 이후 신고 시 ' + eok(v) + '(부칙 §14② · 중과 +' + (X.count >= 3 ? 10 : 5) + '%p)' };
  }
  function stSaleP(S, acqTax) {
    var V = grow(S.acq, S.g, S.N), sc = fl(V * S.sc), X = cgtIn(S, V, S.acq, acqTax + sc, S.acqDate, S.T1, S.pCnt, S.res, false), o = HTX.calc(X);
    if (o.err && o.err.length) return { err: '양도소득세 : ' + [].concat(o.err).join(', ') };
    var r = o.res || {}, amt = cgtAmt(o), yl = y26Lab(S, X, amt);
    return { id: 'sale', tax: '양도소득세', who: '부모', when: S.T1, amt: amt, law: yl ? yl.law : lawLab(S, +S.T1.slice(0, 4), 'sale'), sale: V, sc: sc, inp: X, raw: o,
      lines: ['양도가액 ' + eok(V) + ' − 취득가액 ' + eok(S.acq) + ' − 필요경비 ' + eok(acqTax + sc), '필요경비 = 취득세 ' + eok(acqTax) + ' + 양도비용 ' + eok(sc) + '(양도가액의 ' + (Math.round(S.sc * 1000) / 10) + '%)', cgtWhy(r), r.lt && r.lt.pct ? '장기보유특별공제 ' + r.lt.pct + '%' : '', yl && yl.line].filter(Boolean) };
  }
  function cntOf(S, h) { return h.who === '배우자' ? S.pCnt : 1 + S.hOther; }
  function shares(S) {
    if (S.spP != null) { var M = []; if (S.spP > 0) M.push({ who: '배우자', sh: S.spP }); if (S.spP < 1) for (var j = 0; j < S.kids; j++) M.push({ who: '자녀' + (S.kids > 1 ? j + 1 : ''), sh: (1 - S.spP) / S.kids }); return M; }
    var w = (S.spouse ? 1.5 : 0) + S.kids, L = []; if (S.spouse) L.push({ who: '배우자', sh: 1.5 / w }); for (var i = 0; i < S.kids; i++) L.push({ who: '자녀' + (S.kids > 1 ? i + 1 : ''), sh: 1 / w }); return L; }
  function pgIn(S, when) { return S.pg > 0 && (!S.pgD || (S.pgD <= when && S.pgD >= addM(when, -120))); }    
  function stInh(S, estateAsset, fin, when, label, D) {
    D = D || { debts: 0, bank: 0, house: 0 };
    var I = { estate: rd(estateAsset + S.other), debts: rd(D.debts), spouse: S.spouse, financial: rd(Math.max(0, fin + S.finO - D.bank)), kids: S.kids, house: rd(D.house) }, pgOn = pgIn(S, when);
    if (S.spP != null) I.spouseActual = fl(Math.max(0, I.estate - I.debts) * S.spP);
    if (pgOn) { I.prior = S.pg; I.priorBase = S.pgB; I.priorTax = S.pgT; }
    var o = IGTC.inherit(I);
    return { id: 'inh', tax: '상속세', who: '상속인', when: when, amt: inhAmt(o), law: lawLab(S, +when.slice(0, 4), 'inh'), inp: I, raw: o,
      lines: [label + ' ' + eok(estateAsset) + (S.other ? ' + 그 밖의 상속재산 ' + eok(S.other) : '') + ' = 상속재산 ' + eok(I.estate),
        I.debts ? '− 채무 ' + eok(I.debts) + (D.why ? '(' + D.why + ')' : '') + ' · 상증법 §14①3호' : '',
        S.pg ? (pgOn ? '+ 사전증여 ' + eok(S.pg) + '(상속개시일 전 10년 이내, §13①) · 증여세액공제 ' + eok(o.giftTaxCredit || 0) + '(§28)' : '사전증여 ' + eok(S.pg) + (S.pgD > when ? ' = 증여일이 상속개시일 이후로 가산 제외(증여일 확인 필요)' : ' = 상속개시일 전 10년 경과로 가산 제외(§13①)')) : '',
        '공제: ' + (o.lumpUsed ? '일괄 ' : '인적 ') + eok(o.personalDeduction || 0) + (o.spouseDeduction ? ' · 배우자 ' + eok(o.spouseDeduction) : '') + (o.financialDeduction ? ' · 금융재산 ' + eok(o.financialDeduction) : '') + (o.houseDeduction ? ' · 동거주택 ' + eok(o.houseDeduction) : '') + ' · 신고세액공제 3% 반영'].filter(Boolean) };
  }
  function run(S, first) {
    var st = [], err = null, push = function (x) { if (x && x.err) { err = err || x.err; return null; } st.push(x); return x; };
    var a = push(stAcq(S)); if (!a) return { err: err };
    push(stHoldP(S));
    var V1 = grow(S.acq, S.g, S.N), V2 = grow(S.acq, S.g, S.N + S.M), keep = 0;
    if (first === 'sale') {
      var s = push(stSaleP(S, a.amt)); if (!s) return { err: err };
      var dP = S.dL + S.dJ, net = s.sale - s.sc - s.amt - dP, cash = Math.max(0, net), short = Math.max(0, -net), cash2 = grow(cash, S.r, S.M);
      st.push({ id: 'cash', tax: '현금 운용', who: '부모', when: S.T1 + ' ~ ' + S.T2, amt: 0, info: true, lines: ['양도대금 ' + eok(s.sale) + ' − 양도비용 ' + eok(s.sc) + ' − 양도소득세 ' + eok(s.amt) + (dP ? ' − 해당 부동산 채무 상환 ' + eok(dP) : '') + ' = 현금 ' + eok(cash) + (short ? ' · 미상환 채무 ' + eok(short) + ' = 상속개시일까지 존속' : ''), S.M > 0 ? '연 ' + (Math.round(S.r * 1000) / 10) + '%(세후) × ' + S.M + '년 → ' + eok(cash2) : '양도 직후 상속'], cash: cash, cash2: cash2 });
      var dA = S.dE + short, bA = (S.dEk === 'bank' ? S.dE : 0) + Math.min(short, S.dL);
      var i = push(stInh(S, cash2, cash2, S.T2, '현금(양도대금 잔액)', { debts: dA, bank: bA, house: 0, why: '해당 부동산 채무 = 양도 시 상환' }));
      keep = cash2 + S.other - dA - i.amt;
    } else {
      var val = S.val === 'std' ? fl(V1 * S.ratio) : V1, dQ = S.dL + S.dJ, dB = dQ + S.dE, bB = S.dL + (S.dEk === 'bank' ? S.dE : 0), vN = S.val === 'std' ? '공시가격' : '시가';
      if (dQ > val) { val = dQ; vN = '담보채권액이 평가액 초과 → 채권액 적용, §66'; }
      var SH = shares(S), kSh = (SH.filter(function (h) { return h.who !== '배우자'; })[0] || {}).sh || 0, cohV = S.coh ? Math.max(0, val - dQ) * kSh : 0;
      var ih = push(stInh(S, val, 0, S.T1, (S.kind === 'house' ? '주택' : '상가·건물') + '(' + vN + ')', { debts: dB, bank: bB, house: cohV, why: '상속인 승계' }));
      var spH = (SH.filter(function (h) { return h.who === '배우자'; })[0] || {}).sh || 0, topN = spH > 0 && spH >= kSh ? S.pCnt : 1 + S.hOther, stdT1 = fl(V1 * S.ratio), inA = 0, inRows = [];
      SH.forEach(function (h) { var A = { kind: S.kind === 'house' ? 'house' : 'land', cause: 'inh', owner: 'person', price: stdT1, std: stdT1, mv: stdT1, share: Math.round(h.sh * 1e6) / 1e4, date: S.T1, cap: S.cap, adj: S.adj, area: S.area, inhNone: S.kind === 'house' && cntOf(S, h) === 1 && topN === 1 }, o = ACQ.calc(A); if (o.err) { err = err || '상속 취득세 : ' + [].concat(o.err).join(', '); return; } var x = t10(o); inA += x; inRows.push({ who: h.who, sh: h.sh, amt: x, lo: !!A.inhNone }); });
      if (err) return { err: err };
      st.push({ id: 'inhAcq', tax: '상속 취득세', who: '상속인', when: S.T1, amt: inA, law: lawLab(S, +S.T1.slice(0, 4), 'acq'), rows: inRows, std: stdT1, lines: ['시가표준액 ' + eok(stdT1) + ' × ' + (S.spP != null ? '상속인별 상속비율' : '법정상속분') + ' · 상속 2.8%(+ 지방교육세 등)' + (S.kind === 'house' && inRows.some(function (r) { return r.lo; }) ? ' · 무주택 상속인 1주택 상속 특례 0.8%' : S.kind === 'house' && spH > 0 && spH >= kSh && S.pCnt > 1 ? ' · 최대 지분 상속인(배우자) 세대 다주택 → 0.8% 특례 배제' : '')] });
      var L = jun1s(S.T1, S.T2), hs = 0, hRows = [], rl = '';
      L.forEach(function (d) { var t = yrsBetween(S.acqDate, d), P = fl(grow(S.acq, S.g, t) * S.ratio), y = 0; SH.forEach(function (h) { var rh = h.who === '배우자' ? S.resSp : S.resCh, ts = yrsBetween(S.T1, d), x = holdOne(S, P, h.sh, +d.slice(0, 4), { PY: function (y) { return fl(grow(S.acq, S.g, yrsBetween(S.acqDate, y + d.slice(4))) * S.ratio); }, one: S.kind === 'house' && cntOf(S, h) === 1, age: 0, residing: rh > 0 && ts <= rh + 1e-9, resid: rh > 0 ? Math.floor((h.who === '배우자' ? S.res : 0) + Math.min(ts, rh)) : 0, hold: Math.floor(yrsCal(h.who === '배우자' ? S.acqDate : S.T1, d)), oth: h.who === '배우자' ? 0 : othAt(S, S.hOthP, +d.slice(0, 4)), othN: S.hOther, othRes: true, inh5: exO(S, h, P, d), deem: S.hOther === 1 && exO(S, h, P, d), pt5: d < addM(S.T1, 60) }); y += x.amt; rl = x.rule; }); hs += y; hRows.push({ d: d, P: P, amt: y, rule: rl }); });
      st.push({ id: 'holdH', tax: '보유세(상속인)', who: '상속인', when: S.T1 + ' ~ ' + S.T2, amt: hs, rows: hRows, law: L.length ? '연도별 세법(하단 표 「세법」 열)' : '', lines: [L.length ? L.length + '회 · 상속지분별 계산' + (S.hOthP ? ' · 자녀 = 본인 주택(' + eok(S.hOthP) + ') 합산 보유세 − 본인 주택 보유세 · 상속주택 = 5년 이내, 지분 40% 이하, 지분 공시가격 6억원(수도권 밖 3억원) 이하 중 하나 해당 시 주택 수 제외(종부세법 §8④3호, 영 §4의2② · 신청)' : '') : '상속 후 과세기준일(6월 1일) 전 양도 → 해당 없음'] });
      var cg = 0, cRows = [], acqB = val, sc2 = fl(V2 * S.sc);
      SH.forEach(function (h) { var X = cgtIn(S, V2 * h.sh, acqB * h.sh, ((inRows.filter(function (r) { return r.who === h.who; })[0] || {}).amt || 0) + sc2 * h.sh, S.T1, S.T2, cntOf(S, h), h.who === '배우자' ? S.resSp : S.resCh, true, V2, h.who), o = HTX.calc(X); if (o.err && o.err.length) { err = err || '상속인 양도소득세 : ' + [].concat(o.err).join(', '); return; } var x = cgtAmt(o); cg += x; cRows.push({ who: h.who, sh: h.sh, amt: x, raw: o, inp: X }); });
      if (err) return { err: err };
      var r0 = cRows[0] && cRows[0].raw.res || {};
      st.push({ id: 'saleH', tax: '양도소득세(상속인)', who: '상속인', when: S.T2, amt: cg, law: lawLab(S, +S.T2.slice(0, 4), 'sale'), rows: cRows, sale: V2, sc: sc2,
        lines: ['양도가액 ' + eok(V2) + ' − 취득가액 = 상속재산 평가액 ' + eok(acqB) + '(' + vN + ')', '필요경비 = 상속 취득세 + 양도비용 ' + eok(sc2) + '(양도가액의 ' + (Math.round(S.sc * 1000) / 10) + '%) · 상속지분별 안분', r0.exempt || (r0.nt && r0.nt.ok && r0.hi) ? cgtWhy(r0) : (r0.rate && r0.rate.n ? r0.rate.n + '(세율 적용 보유기간 = 피상속인 취득일부터)' : ''), cRows.some(function (r) { return r.inp.hx2 && S.T2 <= addM(S.T1, 60); }) ? '자녀 지분 : 상속개시일부터 5년 이내 양도 → 다주택 중과 배제(시행령 §167의3①7호)' + (S.pCnt > 1 ? ' · 피상속인 다주택인 경우 1채(§155② 순서)에 한정 [확인 필요]' : '') : ''].filter(Boolean) });
      var rn = 0;
      if (S.rent) {
        var RT = 0; SH.forEach(function (h) { var x = S.rent * h.sh; if (x > 0) RT += S.rentT != null ? fl(x * S.rentT) : (function () { var b = Math.floor(CGT.basicTax(x).tax + 1e-6); return b + Math.floor(b * 0.1 + 1e-6); })(); });
        rn = rd((S.rent - RT) * S.M);
        st.push({ id: 'rentH', tax: '임대 순수입', who: '상속인', when: S.T1 + ' ~ ' + S.T2, amt: 0, info: true, lines: ['연 순수입 ' + eok(S.rent) + ' − 소득세 ' + eok(RT) + (S.rentT != null ? '(' + Math.round(S.rentT * 1000) / 10 + '%)' : '(상속인별 귀속분 × 기본세율, 지방소득세 포함 · 소득세법 §55)') + ' = ' + eok(S.rent - RT), '× ' + S.M + '년 = ' + eok(rn) + (S.r > 0 && S.M > 1 ? ' + 운용수익(연 ' + (Math.round(S.r * 1000) / 10) + '%)' : '') + ' → 가족 순재산에만 가산(양도대금 운용수익률도 세후 기준으로 세액 합계 제외)'], rn: rn, rt: RT });
    }
      var cy = function (y) { var a = 0, m = Math.floor(S.M + 1e-9), f = S.M - m; for (var i = 1; i <= m; i++) a += Math.pow(1 + S.r, S.M - i) * y; return rd(a + f * y); };
      var LR = 0.045, li = S.dL > 0 && !S.rent ? fl(S.dL * LR) : 0, liT = rd(li * S.M), opT = grow(ih.amt + inA, S.r, S.M) - (ih.amt + inA), opH = hRows.reduce(function (a, x) { return a + grow(x.amt, S.r, Math.max(0, yrsBetween(x.d, S.T2))) - x.amt; }, 0), opL = li ? cy(li) - liT : 0, opR = S.rent && rn ? cy(S.rent - RT) - rn : 0, opp = rd(opT + opH + opL);
      if (S.M > 0) st.push({ id: 'oppH', tax: '납부세액 환산', who: '상속인', when: S.T1 + ' ~ ' + S.T2, amt: 0, info: true, opp: opp, li: liT, lines: ['상속세, 상속 취득세 ' + eok(ih.amt + inA) + ' × 연 ' + (Math.round(S.r * 1000) / 10) + '%(세후) ' + S.M + '년 = 운용수익 상당액 ' + eok(opT) + (opH ? ' · 보유세분 ' + eok(opH) : ''), li ? '해당 부동산 대출 ' + eok(S.dL) + ' × 연 4.5%(가정) × ' + S.M + '년 = 이자 ' + eok(liT) + ' · 연간 임대 순수입 입력 시 입력값의 이자 적용' : '', '합계 ' + eok(opp + liT) + ' → 가족 순재산에서만 차감(① 양도대금 운용수익과 동일 기준, 세액 합계 제외)'].filter(Boolean) });
      if (dB) st.push({ id: 'debtH', tax: '채무 상환', who: '상속인', when: S.T2, amt: 0, info: true, lines: ['승계 채무 ' + eok(dB) + ' → 가족 순재산에서 차감' + (li ? ' · 두 이전 시점 사이 대출이자 = 「납부세액 환산」 단계 반영' : '')] });
      keep = V2 - sc2 - cg - inA - hs + S.other - ih.amt - dB + rn - opp - liT + rd(opR);
    }
    var total = st.reduce(function (s, x) { return s + (x.info ? 0 : x.amt); }, 0);
    return { first: first, steps: st, total: total, keep: keep, V1: V1, V2: V2 };
  }
  function both(raw) {
    var S = norm(raw); if (!(S.acq > 0)) return { S: S, err: '취득가액 입력 필요' };
    var ov = S.unit.filter(function (x) { return x.over; }); if (ov.length) return { S: S, err: '입력 단위 오류 : ' + ov.map(function (x) { return x.lab + ' ' + x.v.toLocaleString('ko-KR') + '억원(입력 한도 1,000,000억원 초과), 원 단위 입력인 경우 정정값 ' + x.fix.toLocaleString('ko-KR') + '억원'; }).join(' / ') };
    var A = run(S, 'sale'), B = run(S, 'inh');
    return { S: S, A: A, B: B, err: A.err || B.err };
  }
  function sens(raw) {
    var S = norm(raw), pc = function (x) { return Math.round(x * 1000) / 10; }, L = [], hold = function (z) { return z.steps.reduce(function (a, x) { return a + (/^hold/.test(x.id) ? x.amt : 0); }, 0); }, add = function (nm, o) { var r = both(Object.assign({}, raw, o)); if (!r.err) L.push({ nm: nm, hA: hold(r.A), hB: hold(r.B), dT: r.B.total - r.A.total, dK: r.B.keep - r.A.keep, tA: r.A.total, tB: r.B.total }); };
    add('현재 입력값', {});
    if (Math.abs(S.g) > 1e-9) add('시세 상승률 연 0%', { g: 0 }); add('시세 상승률 연 ' + pc(Math.min(0.3, S.g + 0.02)) + '%', { g: pc(Math.min(0.3, S.g + 0.02)) });
    if (S.r > 0) add('양도대금 운용수익률 연 0%', { r: 0 }); add('양도대금 운용수익률 연 ' + pc(Math.min(0.2, S.r + 0.025)) + '%', { r: pc(Math.min(0.2, S.r + 0.025)) });
    add('2차 이전까지 기간 ' + (S.M + 1) + '년', { M: S.M + 1 }); if (S.M !== 10) add('2차 이전까지 기간 10년', { M: 10 });
    add('상속재산 평가 = ' + (S.val === 'std' ? '시가' : '공시가격'), { val: S.val === 'std' ? 'mv' : 'std' });
    if (S.kind === 'house' && S.law === 'reform') {
      if (S.adj) { var n0 = L.length; add('소득세법 §104⑧ ' + (S.rx8 ? '해당(정부 발표 기준)' : '비해당(본칙 중과)'), { rx8: S.rx8 ? '' : 'N' }); if (L.length > n0 && L[n0].tA === L[0].tA && L[n0].tB === L[0].tB) L.pop(); }
      if (S.fmv !== 'high') { var n1 = L.length; add('종합부동산세 공정시장가액비율 100%(법률 상한)', { fmv: 'high' }); if (L.length > n1) L[n1].hv = 1; if (L.length > n1 && L[n1].tA === L[0].tA && L[n1].tB === L[0].tB) L.pop(); }
    }
    return L;
  }
  return { norm: norm, run: run, both: both, sens: sens, eok: eok, addM: addM, grow: grow };
})();
;
