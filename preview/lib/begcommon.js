/* 초보용 화면 공통(2026-12-30) : 억 단위 칸의 한글 단위 변환, 단위 오입력 경고, 예시 값 유지 항목 표시
   각 화면의 초보 탭 스크립트가 window.BGC 로 사용, 이 파일을 못 읽으면 종전 동작 그대로 */
(function (root) {
  'use strict';
  if (root.BGC) return;
  var SMALL = 100, LARGE = 1000;   /* 경고 기준(억원) : 소액 항목 100억원, 시가와 재산 항목 1,000억원 */
  var SMALL_RE = /예금|현금|금융|보험|채무|부채|빚|차입|대출|보증금|비용|경비|지출|수수료|양도비|보수|종합소득|증여재산|사전증여|시가총액|세액|증여세/;

  /* ── 금액 글자 → 억 단위 값 : 숫자만 = 종전 뜻(억) 그대로, 조·억·만·천·백·십·원 단위가 있으면 환산, 해석 불가 = NaN ── */
  var DG = { '영': 0, '공': 0, '일': 1, '이': 2, '삼': 3, '사': 4, '오': 5, '육': 6, '칠': 7, '팔': 8, '구': 9 }, UN = { '천': 1000, '백': 100, '십': 10 };
  function sec(x) { if (x === '') return NaN;   /* 「1천5백」 「5천500」 「1200.5」 → 수 */
    if (/^(\d+\.?\d*|\.\d+)$/.test(x)) return +x; var t = 0, last = 1e4, r = x, m;
    while ((m = /^(\d*\.?\d*)([천백십])/.exec(r))) { if (m[1] === '.' || UN[m[2]] >= last || (m[1] !== '' && !(+m[1] < 1000))) return NaN; t += (m[1] === '' ? 1 : +m[1]) * UN[m[2]]; last = UN[m[2]]; r = r.slice(m[0].length); }
    if (r === '') return t; return /^\d+$/.test(r) && +r < last ? t + +r : NaN;
  }
  function parse(s) {
    s = String(s == null ? '' : s).replace(/[,\s]/g, '').replace(/[영공일이삼사오육칠팔구]/g, function (c) { return DG[c]; });
    var wn = /원$/.test(s); s = s.replace(/원$/, ''); if (!s || /[^0-9.조억만천백십]/.test(s)) return NaN;
    var m = /^(?:([^조억만]*)조)?(?:([^조억만]*)억)?(?:([^조억만]*)만)?([^조억만]*)$/.exec(s); if (!m) return NaN;
    var has = m[1] !== undefined || m[2] !== undefined || m[3] !== undefined, v = 0, j, e, n, z;
    if (!has) { z = sec(m[4]); return wn && z >= 1e4 ? r8(z / 1e8) : NaN; }   /* 「5천」 = 단위 불명 */
    if (m[1] !== undefined) { j = sec(m[1]); v += j * 1e4; }
    if (m[2] !== undefined) { e = sec(m[2]); if (m[1] !== undefined && !(e < 1e4)) return NaN; v += e; }
    if (m[3] !== undefined) { n = sec(m[3]); if ((m[1] !== undefined || m[2] !== undefined) && !(n < 1e4)) return NaN; v += n / 1e4; }
    if (m[4] !== '') { z = sec(m[4]); if (!(z < 1e4)) return NaN; if (m[3] !== undefined) v += z / 1e8; else if (m[2] !== undefined) v += z / 1e4; else return NaN; }   /* 「1억 5천」 「1억5000」 = 만원 */
    return isNaN(v) ? NaN : r8(v);
  }
  function r8(v) { return Math.round(v * 1e8) / 1e8; }
  function unit(t) { return /[조만천백십원일이삼사오육칠팔구]/.test(String(t)); }
  function eok(t, old) { var s = String(t == null ? '' : t).replace(/[,\s]/g, ''); if (s === '' || /^(\d+\.?\d*|\.\d+)(억원?)?$/.test(s) || !unit(s) && !/억/.test(s)) return old ? old(t) : s === '' ? '' : /\d/.test(s) ? parseFloat(s) : NaN; return parse(s); }
  /* 입력칸 단위(뒤 글자)에 맞춘 값 : 억 칸, 만원 칸 = 한글 단위 환산, 그 밖 = 종전 */
  function suf(i) { var u = i && i.parentNode && i.parentNode.querySelector('b'); return u ? u.textContent.trim() : ''; }
  function val(i, old) { var t = i.value, u = suf(i), v; if (/^억/.test(u)) return eok(t, old); if (/^만원/.test(u) && unit(String(t).replace(/[,\s]|원$/g, ''))) { v = parse(t); return isNaN(v) ? v : Math.round(v * 1e8) / 1e4; } return old(t); }
  function st(i, s) { var u = suf(i); if (!/^(억|만원)/.test(u) || !/[가-힣]/.test(s)) return s; var v = val(i, function (t) { t = String(t).replace(/[,\s]|억|원$/g, ''); return /^(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN; }); return typeof v === 'number' && !isNaN(v) ? String(v) : s; }
  var MSG = '숫자 입력 필요(단위 억원, 예 1.5 또는 5,000만원)';

  /* ── 단위 경고 ── */
  function warn(lab, x) { x = +x; var g = SMALL_RE.test(lab) ? SMALL : LARGE; return x >= g ? g.toLocaleString('ko-KR') + '억원 이상' : ''; }
  function eokT(x) { return (Math.round(x * 1e4) / 1e4).toLocaleString('ko-KR', { maximumFractionDigits: 4 }) + '억원'; }

  /* ── 예시 값 유지 항목 ── */
  var T = {}, NAMES = [], XTRA = null;
  function $(i) { return document.getElementById(i); }
  function key(e) { var d = e.dataset || {}; return d.bgx ? 'x:' + d.bgx : d.bgm || d.bgn || d.bgd || d.bgt || ''; }
  function today() { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function name(f) { var l = f.querySelector('.bg-fl'); if (!l) return ''; try { if (root.XPT && root.XPT.el) root.XPT.el(l); } catch (e) {} var c = f.closest('.bg-2c>div'), p = c && c.querySelector('b'); return l.firstChild ? (p ? p.textContent.replace(/ ?제공 ?자산.*$/, '') + ' ' : '') + l.firstChild.textContent.trim() : ''; }   /* 화면에 보이는 세법 용어 이름 */
  function boxes() { var F = $('bgForm'); return F ? [].filter.call(F.querySelectorAll('.bg-f'), function (f) { return !!inp(f); }) : []; }
  function inp(f) { return f.querySelector('input[data-bgm],input[data-bgn],input[data-bgd],input[data-bgt],input[data-bgx]'); }
  function isEx(i) { var v = String(i.value || '').trim(), k = key(i); return !!v && !!k && !T[k] && !/^0(\.0*)?$/.test(v) && v !== today(); }
  function left() { return boxes().filter(function (f) { return isEx(inp(f)); }); }
  function mark() { NAMES = []; boxes().forEach(function (f) { var on = isEx(inp(f)); f.classList.toggle('bg-exv', on); if (on) { var n = name(f); if (n && NAMES.indexOf(n) < 0) NAMES.push(n); } }); return NAMES; }
  function band() {   /* 상단 띠 : 예시 값이 하나라도 남으면 항목 수와 이름 */
    css(); var n = left().length; mark(); if (!n) return '<b>입력값 기준 계산</b>';
    return '<b>예시 값 유지 항목 ' + n + '개</b><span class="bg-exn">(' + NAMES.slice(0, 4).join(', ').replace(/&/g, '&amp;').replace(/</g, '&lt;') + (NAMES.length > 4 ? ' 외 ' + (NAMES.length - 4) + '개' : '') + ')</span>';
  }

  /* ── 결과 옆 경고 : 계산은 그대로, 금액 칸의 단위 재확인 문구 ── */
  function warns() {
    var L = [], R = $('bgRoot'); if (!R) return L;
    [].forEach.call(R.querySelectorAll('input[data-bgm],input[data-bgxm],input[data-bgx],input[data-st]'), function (i) {
      var u = i.parentNode && i.parentNode.querySelector('b'), f = i.closest('.bg-f'); if (!f || !u || !/^억/.test(u.textContent) || (i.closest('#bgMore') && $('bgMore').hidden)) return;
      var x = +eok(i.value), lab = f.querySelector('.bg-fl') && f.querySelector('.bg-fl').firstChild ? f.querySelector('.bg-fl').firstChild.textContent + ' ' + name(f) : '', w = x > 0 ? warn(lab, x) : ''; if (!w) return;
      var s = f.querySelector('.bg-won'); if (s) s.textContent = '= ' + Math.round(x * 1e8).toLocaleString('ko-KR') + '원 (' + w + ', 입력 단위 억원 재확인)';
      L.push(name(f) + ' ' + eokT(x) + '(' + w + ')');
    });
    return L;
  }
  function paint() {
    css(); mark(); var H = $('bgHero'); if (!H) return; var old = H.querySelector('.bg-uw'); if (old) old.remove();
    var L = warns(), X = []; try { X = XTRA ? (XTRA() || []).filter(Boolean) : []; } catch (e) {}
    if (!L.length && !X.length) return; var d = document.createElement('div'); d.className = 'bg-uw'; d.setAttribute('role', 'status');
    d.innerHTML = (L.length ? ['<b>입력 단위(억원) 재확인</b>'] : []).concat(L.concat(X).map(function (t) { return '<span></span>'; })).join(''); [].forEach.call(d.querySelectorAll('span'), function (s, i) { s.textContent = L.concat(X)[i]; }); H.appendChild(d);
  }

  /* 보고서 「입력 조건」 : 예시 값 유지 항목 한 줄 */
  function wrap() { var B = root.BEGTAB; if (!B && root.BEGST && $('bgRoot')) B = root.BEGTAB = {}; if (!B || B.__bgc) return; var f = B.ins; B.__bgc = 1; B.ins = function () { var L = (f ? f.apply(B, arguments) : []) || []; return NAMES.length ? L.concat([['예시 값 유지 항목', NAMES.join(', ')]]) : L; }; }

  function later() { setTimeout(function () { wrap(); paint(); }, 0); }
  function touched(e) { var i = e.target; if (!i || !i.closest || !i.closest('#bgForm') || i.tagName !== 'INPUT') return; var k = key(i); if (!k) return; var dt = i.type === 'date' || i.classList.contains('dmi-in'); if (dt ? i.value && !/^(19|20)\d\d-\d\d-\d\d$/.test(i.value) : e.type === 'change') return; T[k] = 1; var f = i.closest('.bg-f'); if (f) f.classList.remove('bg-exv'); }
  document.addEventListener('input', touched, true); document.addEventListener('change', touched, true);
  /* 단위를 붙여 넣은 금액 = 칸을 벗어날 때 억 단위 숫자로 표시 */
  document.addEventListener('change', function (e) { var i = e.target; if (!i || !i.closest || !i.closest('#bgRoot') || i.tagName !== 'INPUT' || i.type !== 'text' || !/^(억|만원)/.test(suf(i))) return; var x = st(i, i.value); if (x !== i.value) i.value = x; });

  var done = 0;
  function css() { if (done) return; done = 1; var s = document.createElement('style'); s.id = 'bgcCss'; s.textContent =
    '#bgRoot .bg-f.bg-exv>.bg-fl::before{content:"예시";display:inline-block;margin-right:6px;padding:0 7px;border-radius:999px;background:#FBEFD5;color:#7A4B00;font-size:12px;font-weight:700;line-height:19px;vertical-align:1px;white-space:nowrap}' +
    '#bgRoot .bg-band .bg-exn{word-break:keep-all;overflow-wrap:anywhere;min-width:0}' +
    '#bgRoot .bg-won{word-break:keep-all;overflow-wrap:anywhere}' +
    '#bgRoot .bg-uw{display:flex;flex-direction:column;gap:3px;margin:0 0 16px;padding:12px 14px;border-radius:14px;border:1.5px solid #E0A030;background:#FFF7E6;color:#5C3A00;font-size:var(--t-body,16px);line-height:1.45;text-align:center;word-break:keep-all;overflow-wrap:anywhere}#bgRoot .bg-uw b{color:#8A2A12}'; document.head.appendChild(s); }

  root.BGC = {
    eok: eok, parse: parse, val: val, st: st, MSG: MSG, warn: warn, SMALL: SMALL, LARGE: LARGE, band: band, paint: paint, left: function () { return mark().slice(); },
    lead: function (t) { return left().length ? t : '<b>입력 항목 공란</b> 항목 입력 시 세액 계산'; },   /* 예시 값이 없는 첫 화면 */
    after: function (f) { XTRA = f || null; wrap(); paint(); },
    reset: function () { T = {}; }, touch: function (L) { (L || []).forEach(function (k) { T[k] = 1; }); },
    diff: function (a, b) { var n = 0; Object.keys(b).forEach(function (k) { if (typeof b[k] !== 'object' && a[k] !== b[k]) { T[k] = 1; n++; } }); return n; }, later: later
  };
})(typeof window !== 'undefined' ? window : globalThis);
