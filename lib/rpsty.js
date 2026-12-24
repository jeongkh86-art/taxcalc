/* 보고서 PDF 단추 : 누구나 H2, 정기홍 로그인(이 브라우저)이면 H2와 갈색 두 가지 · 로그인 상태 = 자산 흐름 그림판과 같은 로그인 */
(function (root) {
  'use strict';
  if (root.RPSTY) return;
  var D = document, H = D.documentElement, SBU = 'https://yymluuuywnoenogwdqwa.supabase.co', SBK = 'sb_publishable_c_rDxJJ4goAHG5drDOQaJg_rbivkO_0', KEY = 'sb-yymluuuywnoenogwdqwa-auth-token',
    DADH = ['75ff5802b9d9492e3beddc012f7e17bc2ed65070f8018b9cb1c3228c857ffd12', '11ecc4d445c6bcae1b6d787b85a00cfc898890dd2b81b5dea033aea53b4dcd69'], dad = false, who = '', fns = [];
  var CSS = '.rp-dad{display:none!important}html.rp-d .rp-dad{display:inline-flex!important}html.rp-d span.rp-dad{display:inline!important}html.rp-d .rp-pub{display:none!important}.rp-dadg{display:none!important}html.rp-d .rp-dadg{display:grid!important}' +
    '.rp-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:14px 0}.rp-b{font:inherit;font-size:15px;min-height:44px;padding:8px 16px;border:1px solid #CBD5E1;border-radius:8px;background:#fff;color:#1F3A68;cursor:pointer;align-items:center;justify-content:center}.rp-b[data-rp=h2]{background:#1F3A68;border-color:#1F3A68;color:#fff}.rp-b[data-rp=crt]{border-color:#8E753E;color:#49342E}.rp-b:disabled{opacity:.6;cursor:default}.rp-m{flex:1 0 100%;grid-column:1/-1;text-align:center;font-size:14px;color:#55607A}.rp-m:empty{display:none}' +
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
  function js(u) { return LD[u] || (LD[u] = new Promise(function (ok, no) { var s = D.createElement('script'); s.src = u; s.onload = function () { ok(); }; s.onerror = function () { delete LD[u]; no(new Error('파일을 받지 못했어요. 인터넷 연결을 확인해 주세요')); }; D.head.appendChild(s); })); }
  function save(o) { var u = URL.createObjectURL(o.blob), a = D.createElement('a'); a.href = u; a.download = o.name; a.rel = 'noopener'; D.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000); }
  var busy = false;
  function go(b) { if (busy) return; var st = b.getAttribute('data-rp') === 'crt' && dad ? 'crt' : 'h2', row = b.parentNode, m = row.querySelector('.rp-m'); if (!m) { m = D.createElement('div'); m.className = 'rp-m'; m.setAttribute('role', 'status'); row.appendChild(m); }
    busy = true; b.disabled = true; m.textContent = 'PDF 만드는 중…'; root.JBRP_BASE = BASE;
    return (root.CALCRP ? Promise.resolve() : js(BASE + 'calc_report.js?v=0395111e')).then(function () { return root.CALCRP.make(st); }).then(function (o) { save(o); m.textContent = '받았어요 · ' + o.name; }, function (e) { m.textContent = e && e.message || String(e); }).then(function () { busy = false; b.disabled = false; }); }
  D.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('[data-rp]'); if (b) { e.preventDefault(); go(b); } });
  function btns(x) { return '<button type="button" class="rp-b" data-rp="h2">PDF로 저장<span class="rp-dad"> · H2</span></button><button type="button" class="rp-b rp-dad" data-rp="crt">PDF로 저장 · 갈색</button>' + (x || ''); }
  function brown(box, fn) { if (!box || (box.nextElementSibling && box.nextElementSibling.classList.contains('rp-cr'))) return; var d = D.createElement('div'); d.className = 'rb-btns rp-dadg rp-cr'; d.innerHTML = '<button type="button" class="o" data-k="pdf">PDF 받기 · 갈색</button><button type="button" class="o" data-k="pptx">PPT 받기 · 갈색</button>'; d.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b && dad) fn(b.getAttribute('data-k'), b); }); box.parentNode.insertBefore(d, box.nextSibling); }
  /* ── 로그인(가입 없음) ── */
  var sb = null;
  function client() { return (root.supabase && root.supabase.createClient ? Promise.resolve() : js('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2')).then(function () { return sb || (sb = root.supabase.createClient(SBU, SBK, { auth: { persistSession: true, detectSessionInUrl: false } })); }); }
  function login() { var o = D.createElement('div'); o.className = 'rp-ov'; o.innerHTML = '<form class="rp-dl" role="dialog" aria-modal="true" aria-label="로그인"><h3>로그인</h3><label>이메일<input type="email" autocomplete="username" required></label><label>비밀번호<input type="password" autocomplete="current-password" required></label><div class="rp-row"><button type="button" class="rp-b" data-x>닫기</button><button type="submit" class="rp-b" style="background:#1F3A68;color:#fff">로그인</button></div><p role="alert"></p></form>'; D.body.appendChild(o);
    var f = o.firstChild, I = f.querySelectorAll('input'), p = f.querySelector('p'), close = function () { o.remove(); }; f.querySelector('[data-x]').onclick = close; o.addEventListener('click', function (e) { if (e.target === o) close(); }); o.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); }); I[0].focus();
    f.onsubmit = function (e) { e.preventDefault(); p.textContent = '확인 중…'; client().then(function (c) { return c.auth.signInWithPassword({ email: I[0].value.trim(), password: I[1].value }); }).then(function (r) { if (r.error) { p.textContent = /confirm/i.test(r.error.message) ? '메일함의 확인 링크를 먼저 눌러 주세요' : '이메일이나 비밀번호가 맞지 않아요'; return; } check().then(close); }, function (x) { p.textContent = x && x.message || '로그인하지 못했어요'; }); }; }
  function logout() { return client().then(function (c) { return c.auth.signOut(); }).then(null, function () {}).then(function () { try { root.localStorage.removeItem(KEY); } catch (e) {} return check(); }); }
  root.RPSTY = { isDad: function () { return dad; }, user: function () { return who; }, on: function (f) { fns.push(f); f(dad); }, check: check, btns: btns, brown: brown, go: go, save: save, login: login, logout: logout };
  check();
})(window);
