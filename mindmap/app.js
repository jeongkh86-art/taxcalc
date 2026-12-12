/* 마인드맵 공개판 본체 (2026-12-12 · 서버 없이 브라우저 혼자 도는 판)
   지도 자료 map = { id, title, style, layout:'auto'|'free', root, nodes:{id:{id,t,p,k[],note,b[],s,url,c,side,ox,oy,x,y,w,color,q}}, floats[], links[{id,a,b,t}] }
   - 자동 정렬 = 가운데 양옆으로 나무꼴 · 자유 배치 = 자동 자리 + 칸마다 옮긴 만큼(ox,oy · 자식은 같이 움직임)
   - 떠 있는 칸 = 부모 없는 칸(floats · x,y 고정)
   - 저장 = 이 기기 localStorage 만(mm:<id> 지도 · mmt:<id> 미리보기 · mmv:<id> 이전 판 10개) + 「파일로 저장 / 파일 열기」(.json)
   - 어디에도 보내지 않음(네트워크 = 자기 파일·글꼴만) */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => new Date().toISOString();
  const uid = (p) => (p || 'n') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const THEMES = window.MM_THEMES;
  const FONT = "Freesentation,-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif";

  /* ── 그림 글자(아이콘) ── */
  const IC = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 010 12h-2" transform="translate(0 -6)"/>',
    redo: '<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 000 12h2" transform="translate(0 -6)"/>',
    palette: '<path d="M12 3a9 9 0 100 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1 0-.9.7-1.6 1.6-1.6H16a5 5 0 005-5C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.3"/><circle cx="10" cy="7" r="1.3"/><circle cx="14.5" cy="7" r="1.3"/><circle cx="17" cy="10.5" r="1.3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/><path d="M12 0v1M3 9H2M22 9h-1M5 3l.8.8M19 3l-.8.8"/>',
    outline: '<rect x="3" y="3" width="6" height="5" rx="1"/><rect x="12" y="10" width="9" height="4" rx="1"/><rect x="12" y="17" width="9" height="4" rx="1"/><path d="M6 8v11h6M6 12h6"/>',
    more: '<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
    spark: '<path d="M12 2l2.2 6.3L20 10l-5.8 1.7L12 18l-2.2-6.3L4 10l5.8-1.7z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    sib: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.4"/>',
    note: '<path d="M5 3h10l4 4v14H5z"/><path d="M8 11h8M8 15h8M8 7h4"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    width: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
    fold: '<path d="M6 9l6 6 6-6"/>',
    color: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 010 16z" fill="currentColor"/>',
    detach: '<rect x="3" y="14" width="8" height="6" rx="2"/><rect x="13" y="4" width="8" height="6" rx="2"/><path d="M11 17h2a2 2 0 002-2v-5" stroke-dasharray="2 2"/>',
    go: '<path d="M7 17L17 7M9 7h8v8"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    home: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    flip: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
    gap: '<circle cx="10.5" cy="10.5" r="7" stroke-dasharray="3 2.4"/><path d="M16 16l5 5M10.5 7v4.2M10.5 14v.01"/>',
    open: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M12 11v6M9 14l3-3 3 3"/>',
    save: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 18v2h16v-2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k] || ''}</svg>`;

  /* ── 딱지·전략 ── */
  const BADGE = { star: { g: '★', c: '#B09250', n: '있는 도구' }, new: { g: '☆', c: '#2F6F73', n: '새 도구 후보' }, warn: { g: '⚠', c: '#C2410C', n: '쟁점' }, done: { g: '✔', c: '#3F7D3A', n: '결정' }, check: { g: '?', c: '#2E4BFF', n: '확인 필요' } };
  const BORDER = ['star', 'new', 'warn', 'done', 'check'];
  /* 전략 칩 = 공개 세금계산기 전략 탭(새 창) · 공개 계산기에 없는 전략은 칩 글자만(누르면 안내) */
  const TAX = 'https://jeongkh86-art.github.io/taxcalc/';
  const S = {
    s1: { t: '1번 가업승계', scr: null }, s2: { t: '2번 사전증여', scr: null }, s3: { t: '3번 법인전환', scr: null },
    s4: { t: '4번 부담부증여', scr: null }, s5: { t: '5번 지분이전 4안', scr: null }, s6: { t: '6번 다주택 정리', scr: 'dajutaek.html' },
    s7: { t: '7번 부동산 매입', scr: 'budongsan.html' }, s8: { t: '8번 회사 출구', scr: 'chulgu.html' }, s9: { t: '9번 회사 돈 꺼내기', scr: 'kkeonaegi.html' },
    s10: { t: '10번 자녀 목돈', scr: 'mokdon.html' }, s11: { t: '11번 건물 처분', scr: 'cheobun.html' }, sj: { t: '상속세 절감 비교', scr: 'sangsokjeolgam.html' },
    gi: { t: '공익법인', scr: null }, jo: { t: '조직재편', scr: null }, ct: { t: '주식 가치 평가', scr: null },
  };
  const chipText = (k) => (S[k] && S[k].scr ? '▶ ' : '') + (S[k] ? S[k].t.replace(/^(\d+번).*/, '$1') : k);
  function stratUrl(k) { const s = S[k]; return s && s.scr ? TAX + s.scr : null; }

  /* ── 상태 ── */
  const PREF_KEY = 'mm:prefs';
  const LS = (() => { try { const k = '__mmt'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; } catch (e) { const mem = {}; return { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, key: (i) => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } }; } })();   // 사생활 모드 등 저장 막힘 = 이 창 안에서만
  const prefs = Object.assign({ fontScale: 1, style: 'ink', autoFocus: true, voiceAdd: true, whyAll: true }, (() => { try { return JSON.parse(LS.getItem(PREF_KEY) || '{}'); } catch (e) { return {}; } })());
  const savePrefs = () => { try { LS.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} };
  const st = {
    map: null, sel: new Set(), primary: null, selLink: null,
    view: { tx: 0, ty: 0, s: 1 }, undo: [], redo: [],
    readOnly: false, autoRO: false, filter: null, outline: false, quick: false, gap: false,
    present: null, drag: null, linkPick: false, L: null, saveT: 0, saving: false,
  };

  /* ── 지도 만들기·고치기 ── */
  function blankMap(title, rootText) {
    const rid = uid('r');
    return { id: uid('m'), title: title || '새 생각', style: prefs.style || 'ink', layout: 'auto', created: now(), updated: now(), root: rid,
      nodes: { [rid]: { id: rid, t: rootText || title || '가운데 주제', p: null, k: [] } }, floats: [], links: [] };
  }
  function addTree(map, parentId, tn) {   /* 틀(t,k,b,s,note,q,side) → 칸들 */
    const id = uid();
    const n = { id, t: tn.t || '', p: parentId, k: [] };
    if (tn.b) n.b = Array.isArray(tn.b) ? tn.b.slice() : [tn.b];
    if (tn.s) n.s = tn.s; if (tn.note) n.note = tn.note; if (tn.q) n.q = true; if (tn.side) n.side = tn.side; if (tn.url) n.url = tn.url;
    map.nodes[id] = n;
    if (parentId) map.nodes[parentId].k.push(id);
    (tn.k || []).forEach((c) => addTree(map, id, c));
    return id;
  }
  function mapFromTemplate(tp, title) {
    const m = blankMap(title || tp.name);
    const r = m.nodes[m.root];
    r.t = tp.key === 'blank' ? (title || '가운데 주제') : tp.root.t;
    if (tp.root.note) r.note = tp.root.note;
    (tp.root.k || []).forEach((c) => addTree(m, m.root, c));
    (tp.floats || []).forEach((f) => { const id = addTree(m, null, f); m.nodes[id].x = 0; m.nodes[id].y = 0; m.floats.push(id); });
    m.tpl = tp.key;
    return m;
  }
  const N = (id) => st.map && st.map.nodes[id];
  function depthOf(id) { let d = 0, n = N(id); while (n && n.p) { d++; n = N(n.p); } return d; }
  function isFloat(id) { return st.map.floats.includes(id); }
  function descendants(id, out) { out = out || []; const n = N(id); if (!n) return out; for (const c of n.k) { out.push(c); descendants(c, out); } return out; }
  function isAncestor(a, b) { let n = N(b); while (n && n.p) { if (n.p === a) return true; n = N(n.p); } return false; }
  function removeNode(id) {
    const m = st.map, n = m.nodes[id]; if (!n || id === m.root) return;
    for (const d of [id, ...descendants(id)]) { delete m.nodes[d]; m.links = m.links.filter((l) => l.a !== d && l.b !== d); }
    if (n.p && m.nodes[n.p]) m.nodes[n.p].k = m.nodes[n.p].k.filter((x) => x !== id);
    m.floats = m.floats.filter((x) => x !== id);
  }
  function reparent(id, np, idx) {
    const m = st.map, n = m.nodes[id]; if (!n || id === m.root || id === np || isAncestor(id, np)) return false;
    if (n.p) m.nodes[n.p].k = m.nodes[n.p].k.filter((x) => x !== id); else m.floats = m.floats.filter((x) => x !== id);
    n.p = np; delete n.ox; delete n.oy; delete n.x; delete n.y;
    if (np !== m.root) delete n.side;
    const k = m.nodes[np].k; k.splice(idx == null ? k.length : Math.max(0, Math.min(idx, k.length)), 0, id);
    return true;
  }
  function detach(id) {
    const m = st.map, n = m.nodes[id], b = st.L && st.L.box[id]; if (!n || !n.p) return;
    m.nodes[n.p].k = m.nodes[n.p].k.filter((x) => x !== id); n.p = null; delete n.side; delete n.ox; delete n.oy;
    n.x = b ? b.x + 40 : 0; n.y = b ? b.y + 40 : 0; m.floats.push(id);
  }

  /* ── 되돌리기·저장 ── */
  const snap = () => JSON.stringify({ root: st.map.root, nodes: st.map.nodes, floats: st.map.floats, links: st.map.links, layout: st.map.layout, style: st.map.style, title: st.map.title });
  function restore(s) { Object.assign(st.map, JSON.parse(s)); for (const id of [...st.sel]) if (!N(id)) st.sel.delete(id); if (st.primary && !N(st.primary)) st.primary = null; st.selLink = null; }
  function change(fn, o) {
    if (!st.map) return;
    if (!(o && o.noHist)) { st.undo.push(snap()); if (st.undo.length > 120) st.undo.shift(); st.redo = []; }
    fn();
    afterChange();
  }
  function afterChange() { st.map.updated = now(); render(); saveLocal(); scheduleSave(); updBar(); }
  function undo() { if (!st.undo.length) return; st.redo.push(snap()); restore(st.undo.pop()); afterChange(); }
  function redo() { if (!st.redo.length) return; st.undo.push(snap()); restore(st.redo.pop()); afterChange(); }
  /* 저장 = 이 기기 localStorage 만 · 꽉 차면 알림(파일로 저장 권함) */
  let fullWarned = false;
  function lsSet(k, v) { try { LS.setItem(k, v); return true; } catch (e) { if (!fullWarned) { fullWarned = true; toast('이 기기 저장 공간이 꽉 찼어요 — 더보기 ▸ 파일로 저장을 써 주세요'); } return false; } }
  function saveLocal() { if (st.viewOnly) return true; return lsSet('mm:' + st.map.id, JSON.stringify(st.map)); }   /* 2026-12-12 보기 전용 지도(?view=)는 이 기기에 안 남김 */
  function scheduleSave() { clearTimeout(st.saveT); setSave('고침 — 곧 저장'); st.saveT = setTimeout(saveNow, 2000); }
  const hhmm = (t) => String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
  /* 이전 판 = 앞 판이 2분 넘게 지난 고침마다 한 판, 10개(mmv:<id>) */
  function readVers(id) { try { return JSON.parse(LS.getItem('mmv:' + id) || '[]'); } catch (e) { return []; } }
  function pushVersion(m) {
    const L = readVers(m.id), last = L[0], t = Date.now();
    const body = JSON.stringify({ root: m.root, nodes: m.nodes, floats: m.floats, links: m.links, layout: m.layout, style: m.style, title: m.title });
    if (last && (t - last.at < 120000 || last.m === body)) return;
    L.unshift({ v: uid('v'), at: t, nodes: Object.keys(m.nodes).length, m: body });
    while (L.length > 10) L.pop();
    while (L.length && !lsSet('mmv:' + m.id, JSON.stringify(L))) { L.pop(); if (!L.length) break; }
  }
  async function saveNow() { if (st.viewOnly) return;
    clearTimeout(st.saveT); if (!st.map) return false;
    const m = st.map;
    m.savedAt = now();
    const ok = saveLocal();
    try { lsSet('mmt:' + m.id, exportSvg({ thumb: true }).svg); } catch (e) { /* 그림 없이 */ }
    try { pushVersion(m); } catch (e) {}
    setSave(ok ? '저장됨 ' + hhmm(new Date()) + ' · 이 기기' : '저장 못 함 — 파일로 저장을 써 주세요');
    return ok;
  }
  function setSave(t) { $('tSave').textContent = t; }

  /* ── 글자 재기·줄 바꿈 ── */
  const cv = document.createElement('canvas').getContext('2d');
  const tw = (s, fs, wt) => { cv.font = `${wt || 400} ${fs}px ${FONT}`; return cv.measureText(s).width; };
  function wrap(text, fs, wt, maxW) {
    const out = [];
    for (const para of String(text || '').split('\n')) {
      if (!para) { out.push(''); continue; }
      let line = '';
      for (const word of para.split(/(\s+)/)) {
        if (!word) continue;
        const cand = line + word;
        if (tw(cand, fs, wt) <= maxW || !line.trim()) {
          if (tw(cand, fs, wt) > maxW && !line.trim()) {   // 한 낱말이 너무 길면 글자로 자름
            let cur = line;
            for (const ch of word) { if (tw(cur + ch, fs, wt) > maxW && cur) { out.push(cur); cur = ch; } else cur += ch; }
            line = cur;
          } else line = cand;
        } else { out.push(line.trimEnd()); line = word.trimStart(); }
      }
      out.push(line.trimEnd());
    }
    return out.length ? out : [''];
  }

  /* ── 자리 잡기(배치) ── */
  function layout(map, o) {
    o = o || {};
    const T = THEMES[map.style] || THEMES.ink;
    const fsc = (o.fontScale || prefs.fontScale || 1);
    const box = {};
    const collapsedOverride = o.collapse || null;   // 발표 모드 등
    const isShut = (n) => (collapsedOverride && collapsedOverride[n.id] != null) ? collapsedOverride[n.id] : !!n.c;
    function measure(n, d, color) {
      const sty = d === 0 ? T.root : T.node(d, color);
      const fs = Math.round((d === 0 ? 24 : d === 1 ? 19 : 16) * fsc), wt = d <= 1 ? 700 : 400;
      const circle = sty.shape === 'circle';
      const maxW = (n.w || (d === 0 ? 300 : d === 1 ? 250 : 230)) * (circle ? 0.7 : 1);
      const lines = wrap(n.t || ' ', fs, wt, maxW);
      const lh = Math.round(fs * 1.28);
      const bw = (n.b || []).filter((x) => BADGE[x]).length * (fs * 0.95 + 4);
      const chip = n.s ? tw(chipText(n.s), Math.max(14, 14 * fsc), 700) + 14 : 0;
      const ext = (n.note ? fs * 0.9 + 6 : 0) + (n.url ? fs * 0.9 + 6 : 0) + (chip ? chip + 6 : 0);
      const textW = Math.max(fs * 1.6, ...lines.map((l) => tw(l, fs, wt)));
      const flat = sty.shape === 'text' || sty.shape === 'underline';
      const padX = flat ? 6 : (d === 0 ? 24 : 16), padY = flat ? 5 : (d === 0 ? 14 : 9);
      let w = bw + textW + ext + padX * 2, h = Math.max(lines.length * lh, fs * 1.3) + padY * 2;
      if (circle) { const r = Math.max(w, h) / 2 + 6; w = h = r * 2; }
      return { w: Math.ceil(w), h: Math.ceil(h), fs, wt, lh, lines, bw, chip, sty, padX, padY };
    }
    const HG = 46 * fsc, HG0 = 70 * fsc, VG = 12 * fsc;
    function sub(id, d, color) {   // 크기 재고 하위 높이
      const n = map.nodes[id]; if (!n) return 0;
      const c = n.color || color;
      const m = measure(n, d, c);
      const kids = isShut(n) ? [] : n.k.filter((k) => map.nodes[k]);
      let kh = 0; kids.forEach((k, i) => { kh += sub(k, d + 1, d === 0 ? (map.nodes[k].color || T.pal[i % T.pal.length]) : c) + (i ? VG : 0); });
      box[id] = Object.assign(m, { id, d, color: c, kids, H: Math.max(m.h, kh), kh });
      return box[id].H;
    }
    function place(id, edgeX, top, side, ox, oy) {   // edgeX = 칸 안쪽 가장자리 x
      const b = box[id], n = map.nodes[id];
      const free = map.layout === 'free';
      const dx = (free ? (n.ox || 0) : 0) + ox, dy = (free ? (n.oy || 0) : 0) + oy;
      b.side = side; b.x = edgeX + side * b.w / 2 + dx; b.y = top + b.H / 2 + dy;
      let y = top + (b.H - b.kh) / 2;
      for (const k of b.kids) { place(k, edgeX + side * (b.w + HG), y, side, dx, dy); y += box[k].H + VG; }
    }
    const r = map.nodes[map.root];
    sub(map.root, 0, T.pal[0]);
    const rb = box[map.root]; rb.x = 0; rb.y = 0; rb.side = 1;
    const kids = rb.kids, R = [], Lf = [];
    // 양쪽 나누기 : side 정한 것은 그대로, 나머지는 앞 절반 오른쪽 · 뒤 절반 왼쪽
    const free = kids.filter((k) => !map.nodes[k].side);
    const half = Math.ceil(free.length / 2);
    kids.forEach((k) => { const sd = map.nodes[k].side; if (sd === 'r') R.push(k); else if (sd === 'l') Lf.push(k); else (free.indexOf(k) < half ? R : Lf).push(k); });
    const col = (arr, side) => { let tot = arr.reduce((a, k, i) => a + box[k].H + (i ? VG * 2 : 0), 0); let y = -tot / 2; for (const k of arr) { place(k, side * (rb.w / 2 + HG0), y, side, 0, 0); y += box[k].H + VG * 2; } };
    col(R, 1); col(Lf, -1);
    // 떠 있는 칸
    map.floats.forEach((fid, i) => {
      const fn = map.nodes[fid]; if (!fn) return;
      sub(fid, 1, fn.color || T.pal[(i + 3) % T.pal.length]);
      const fb = box[fid];
      if (fn.x == null) fn.x = 0; if (fn.y == null) fn.y = rb.H / 2 + 120;
      fb.float = true;
      place(fid, fn.x - fb.w / 2, fn.y - fb.H / 2, 1, 0, 0);
      fb.x = fn.x; fb.y = fn.y;   // 떠 있는 칸 자체는 저장된 자리
    });
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const id in box) { const b = box[id]; if (b.x == null) continue; minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2); minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2); }
    return { box, bounds: { minX, minY, maxX, maxY }, T, fsc };
  }
  function placeNewFloats(map) {   // 틀에서 온 떠 있는 칸(x,y=0) → 지도 아래 가운데
    const tmp = layout(Object.assign({}, map, { floats: [] }));
    const full = layout(map);   // 떠 있는 칸 하위 높이(H)를 알려고 한 번 더
    const y0 = tmp.bounds.maxY + 90; let x = tmp.bounds.minX + 40;
    map.floats.forEach((fid) => { const n = map.nodes[fid], b = full.box[fid]; if (n.x === 0 && n.y === 0) { n.x = x + b.w / 2; n.y = y0 + b.H / 2; x += b.w + 420; } });   // 하위까지 지도 아래에 다 들어가게
  }

  /* ── 그리기 ── */
  function edgePath(pb, cb, T) {
    const s = cb.x >= pb.x ? 1 : -1;
    const csty = cb.sty, psty = pb.sty;
    const pUnder = psty.shape === 'underline' && pb.d > 0, cUnder = csty.shape === 'underline';
    const ax = pb.d === 0 ? pb.x + s * pb.w * 0.32 : pb.x + s * (psty.shape === 'circle' ? pb.w / 2 - 2 : pb.w / 2);
    const ay = pUnder ? pb.y + pb.h / 2 : pb.y;
    const bx = cb.x - s * (csty.shape === 'circle' ? cb.w / 2 - 2 : cb.w / 2);
    const by = cUnder ? cb.y + cb.h / 2 : cb.y;
    const dx = bx - ax;
    let d = `M${ax.toFixed(1)},${ay.toFixed(1)} C${(ax + dx * 0.5).toFixed(1)},${ay.toFixed(1)} ${(bx - dx * 0.5).toFixed(1)},${by.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
    if (cUnder) d += ` L${(cb.x + s * cb.w / 2).toFixed(1)},${by.toFixed(1)}`;
    return d;
  }
  function rectEdge(b, px, py) {   // 칸 가운데 → (px,py) 쪽 가장자리 점
    const dx = px - b.x, dy = py - b.y; if (!dx && !dy) return [b.x, b.y];
    const sx = (b.w / 2 + 3) / Math.abs(dx || 1e-9), sy = (b.h / 2 + 3) / Math.abs(dy || 1e-9), k = Math.min(sx, sy);
    return [b.x + dx * k, b.y + dy * k];
  }
  function linkPath(A, B) {
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
    const bend = Math.min(160, len * 0.28), cx = mx - dy / len * bend, cy = my + dx / len * bend;
    const [ax, ay] = rectEdge(A, cx, cy), [bx, by] = rectEdge(B, cx, cy);
    return { d: `M${ax.toFixed(1)},${ay.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`, lx: (ax + 2 * cx + bx) / 4, ly: (ay + 2 * cy + by) / 4 };
  }
  function nodeSvg(n, b, T, o) {
    const s = b.sty, w = b.w, h = b.h;
    let g = '';
    const fill = s.fill || 'none', stroke = s.stroke || 'none', sw = s.sw || 1.5;
    const dash = n.q ? ' stroke-dasharray="5 4"' : '';
    if (s.shape === 'circle') g += `<circle cx="${w / 2}" cy="${h / 2}" r="${w / 2}" fill="${fill}" stroke="${n.q ? (T.dark ? '#aaa' : '#8a8178') : stroke}" stroke-width="${n.q ? 1.5 : sw}"${dash}/>`;
    else if (s.shape === 'text') g += `<rect width="${w}" height="${h}" fill="${T.bg}" fill-opacity="0.01"${n.q ? ` rx="8" stroke="${T.link}" stroke-width="1.2"${dash}` : ''}/>`;
    else if (s.shape === 'underline') g += `<rect width="${w}" height="${h}" fill="${T.bg}" fill-opacity="0.01"/>`;
    else g += `<rect width="${w}" height="${h}" rx="${s.shape === 'pill' ? Math.min(h / 2, 26) : 10}" fill="${fill}" stroke="${n.q && stroke === 'none' ? T.link : stroke}" stroke-width="${sw}"${dash}/>`;
    let x = b.padX + (s.shape === 'circle' ? (w - (b.bw + Math.max(...b.lines.map((l) => tw(l, b.fs, b.wt))) + (n.note ? b.fs * 0.9 + 6 : 0) + (n.url ? b.fs * 0.9 + 6 : 0) + (b.chip ? b.chip + 6 : 0))) / 2 - b.padX : 0);
    const cy = h / 2;
    for (const k of (n.b || [])) {
      const B = BADGE[k]; if (!B) continue; const r = b.fs * 0.47;
      g += `<circle cx="${x + r}" cy="${cy}" r="${r}" fill="${B.c}"/><text x="${x + r}" y="${cy}" font-size="${(b.fs * 0.62).toFixed(1)}" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="central">${B.g}</text>`;
      x += r * 2 + 4;
    }
    const textW = Math.max(...b.lines.map((l) => tw(l, b.fs, b.wt)));
    const ty0 = cy - (b.lines.length - 1) * b.lh / 2;
    const anchorMid = b.lines.length > 1;
    b.lines.forEach((l, i) => {
      g += `<text x="${(anchorMid ? x + textW / 2 : x).toFixed(1)}" y="${(ty0 + i * b.lh).toFixed(1)}" font-size="${b.fs}" font-weight="${b.wt}" fill="${s.text}" ${anchorMid ? 'text-anchor="middle" ' : ''}dominant-baseline="central">${esc(l)}</text>`;
    });
    x += textW + 6;
    if (n.note) { const z = b.fs * 0.9; g += `<g transform="translate(${x},${cy - z / 2}) scale(${z / 24})" fill="none" stroke="${s.text}" stroke-opacity=".55" stroke-width="2">${IC.note}</g>`; x += z + 6; }
    if (n.url) { const z = b.fs * 0.9; g += `<g transform="translate(${x},${cy - z / 2}) scale(${z / 24})" fill="none" stroke="${s.text}" stroke-opacity=".55" stroke-width="2">${IC.link}</g>`; x += z + 6; }
    if (n.s && b.chip) {
      const cf = Math.max(14, 14 * (o.fsc || 1)), ch = cf + 12;
      const lk = !!stratUrl(n.s);   // 공개 계산기에 있는 전략 = 채운 칩(누르면 새 창) · 없는 전략 = 테두리 칩(글자만)
      g += `<g data-chip="${n.id}" style="cursor:pointer"><rect x="${x}" y="${cy - ch / 2}" width="${b.chip}" height="${ch}" rx="${ch / 2}" fill="${lk ? '#513528' : '#fff'}" stroke="#513528" stroke-width="${lk ? 0 : 1.5}"/><text x="${x + b.chip / 2}" y="${cy}" font-size="${cf}" font-weight="700" fill="${lk ? '#fff' : '#513528'}" text-anchor="middle" dominant-baseline="central">${esc(chipText(n.s))}</text></g>`;
    }
    return g;
  }
  function renderSvg(map, L, o) {   /* 지도 → SVG 안쪽 글 (화면·내보내기·미리보기 같이 씀) */
    o = o || {};
    const T = L.T, box = L.box;
    const dimSet = o.dim || null;
    let edges = '', nodes = '', links = '', extra = '';
    const op = (id) => (dimSet && dimSet.has(id) ? ' opacity="0.18"' : '');
    for (const id in box) {
      const b = box[id]; if (b.x == null) continue;
      for (const k of b.kids) { const cb = box[k]; if (!cb || cb.x == null) continue; const e = T.edge(cb.d, cb.color); edges += `<path d="${edgePath(b, cb, T)}" fill="none" stroke="${e.color}" stroke-width="${e.w}" stroke-linecap="round"${op(k)}/>`; }
    }
    const mk = o.mk || 'mmArrow';
    for (const l of map.links || []) {
      const A = box[l.a], B = box[l.b]; if (!A || !B || A.x == null || B.x == null) continue;
      const p = linkPath(A, B), sel = o.selLink === l.id;
      links += `<g data-link="${l.id}"${dimSet && (dimSet.has(l.a) && dimSet.has(l.b)) ? ' opacity="0.18"' : ''}><path d="${p.d}" fill="none" stroke="transparent" stroke-width="18"/><path d="${p.d}" fill="none" stroke="${sel ? '#E2552B' : T.link}" stroke-width="${sel ? 3 : 2}" stroke-dasharray="7 6" marker-end="url(#${mk})"/>`;
      if (l.t) links += `<text x="${p.lx}" y="${p.ly}" font-size="15" fill="${T.dark ? '#cfd3dc' : '#5b5048'}" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="${T.bg}" stroke-width="5">${esc(l.t)}</text>`;
      links += '</g>';
    }
    for (const id in box) {
      const b = box[id]; if (b.x == null) continue; const n = map.nodes[id];
      const sel = o.sel && o.sel.has(id);
      nodes += `<g class="nd" data-id="${id}" transform="translate(${(b.x - b.w / 2).toFixed(1)},${(b.y - b.h / 2).toFixed(1)})"${op(id)}>`;
      if (o.gap && o.gap.has(id)) nodes += `<rect class="gapr" x="-10" y="-10" width="${b.w + 20}" height="${b.h + 20}" rx="${Math.min((b.h + 20) / 2, 32)}" fill="none" stroke="#D32F2F" stroke-width="4"/>`;
      if (sel) nodes += `<rect x="-6" y="-6" width="${b.w + 12}" height="${b.h + 12}" rx="${Math.min((b.h + 12) / 2, 30)}" fill="none" stroke="#E2552B" stroke-width="3"${o.sel.size > 1 ? ' stroke-dasharray="6 4"' : ''}/>`;
      nodes += nodeSvg(n, b, T, { fsc: L.fsc }) + '</g>';
      if (n.c && n.k.length) {   // 접힘 표시
        const cx = b.x + b.side * (b.w / 2 + 16), r = 13;
        nodes += `<g data-cnt="${id}" style="cursor:pointer"${op(id)}><circle cx="${cx}" cy="${b.y}" r="${r}" fill="${T.dark ? '#2a2e38' : '#fff'}" stroke="${b.color}" stroke-width="2"/><text x="${cx}" y="${b.y}" font-size="13" font-weight="700" fill="${T.dark ? '#fff' : '#241B14'}" text-anchor="middle" dominant-baseline="central">${descendants(id).length}</text></g>`;
      }
    }
    if (o.handles) extra = o.handles;
    return `<g class="edges">${edges}</g><g class="links">${links}</g><g class="nodes">${nodes}</g>${extra}`;
  }
  const markerDef = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${color}"/></marker>`;

  function presentState() {
    if (!st.present) return {};
    const m = st.map, r = m.nodes[m.root], i = st.present.i, kids = r.k;
    const collapse = {}, dim = new Set();
    if (i === 0) kids.forEach((k) => { collapse[k] = true; });
    else if (i <= kids.length) kids.forEach((k, j) => { if (j !== i - 1) { collapse[k] = true; dim.add(k); } });
    m.floats.forEach((f) => { if (i <= kids.length) { dim.add(f); descendants(f).forEach((d) => dim.add(d)); } });
    return { collapse, dim };
  }
  function filterDim() {
    if (!st.filter) return null;
    const keep = new Set();
    for (const id in st.map.nodes) { const n = st.map.nodes[id]; if ((n.b || []).includes(st.filter)) { keep.add(id); let p = n.p; while (p) { keep.add(p); p = N(p) && N(p).p; } } }
    keep.add(st.map.root);
    const dim = new Set(); for (const id in st.map.nodes) if (!keep.has(id)) dim.add(id);
    return dim;
  }
  function editable() { return !st.readOnly && !st.autoRO && !st.present; }
  function render() {
    if (!st.map) return;
    const ps = presentState();
    const L = layout(st.map, { collapse: ps.collapse, fontScale: st.present ? (prefs.fontScale || 1) * 1.3 : prefs.fontScale });
    if (st.drag && st.drag.kind === 'node') {   // 끄는 중 — 끄는 칸과 하위를 손가락만큼
      for (const id of [st.drag.id, ...descendants(st.drag.id)]) { const b = L.box[id]; if (b && b.x != null) { b.x += st.drag.dx; b.y += st.drag.dy; } }
    }
    st.L = L;
    const T = L.T;
    $('stage').style.background = T.bg;
    document.querySelector('meta[name=theme-color]').content = T.bg;
    $('defs').innerHTML = markerDef('mmArrow', T.link) + markerDef('mmArrowS', '#E2552B');
    let dim = ps.dim && ps.dim.size ? ps.dim : filterDim();
    const gs = st.gap && !st.present ? gapScan() : null;
    $('world').innerHTML = renderSvg(st.map, L, { sel: st.present ? null : st.sel, dim, selLink: st.selLink, handles: handlesSvg(L), gap: gs && gs.all }) + tempSvg(L);
    applyView();
    renderOutline(gs); renderNbar(); renderGap(gs); renderWhy(); updBar();
  }
  function handlesSvg(L) {
    if (!editable() || st.sel.size !== 1 || !st.primary || st.drag) return '';
    const b = L.box[st.primary]; if (!b || b.x == null) return '';
    const side = b.side || 1, root = st.primary === st.map.root;
    const hs = (x, y, k, ic, title) => `<g data-h="${k}" style="cursor:pointer"><title>${title}</title><circle cx="${x}" cy="${y}" r="19" fill="#E2552B" stroke="#fff" stroke-width="3"/><g transform="translate(${x - 11},${y - 11}) scale(0.92)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round">${IC[ic]}</g></g>`;
    let s = '';
    const shut = N(st.primary).c && N(st.primary).k.length;
    s += hs(b.x + side * (b.w / 2 + (shut ? 52 : 26)), b.y, 'add', 'plus', '하위 칸 (끌어 놓아도 됨)');
    if (root) s += hs(b.x - (b.w / 2 + 26), b.y, 'addL', 'plus', '왼쪽 가지');
    else s += hs(b.x, b.y + b.h / 2 + 26, 'sib', 'plus', '형제 칸');
    s += `<g data-h="link" style="cursor:pointer"><title>교차 연결 (끌어서 다른 칸에)</title><circle cx="${b.x + side * (b.w / 2 - 4)}" cy="${b.y - b.h / 2 - 20}" r="17" fill="#fff" stroke="#E2552B" stroke-width="2.5"/><g transform="translate(${b.x + side * (b.w / 2 - 4) - 10},${b.y - b.h / 2 - 30}) scale(0.84)" fill="none" stroke="#E2552B" stroke-width="2.6" stroke-linecap="round">${IC.link}</g></g>`;
    return `<g class="handles">${s}</g>`;
  }
  function tempSvg(L) {
    const d = st.drag; if (!d || (d.kind !== 'link' && d.kind !== 'new')) return '';
    const b = L.box[d.id]; if (!b) return '';
    return `<path d="M${b.x},${b.y} L${d.wx},${d.wy}" stroke="#E2552B" stroke-width="3" stroke-dasharray="8 6" fill="none" marker-end="url(#mmArrowS)"/>` + (d.kind === 'new' ? `<circle cx="${d.wx}" cy="${d.wy}" r="14" fill="#E2552B" opacity=".6"/>` : '');
  }

  /* ── 보기(이동·확대) ── */
  function applyView() {
    const v = st.view;
    $('world').setAttribute('transform', `translate(${v.tx},${v.ty}) scale(${v.s})`);
    const ro = !st.readOnly && v.s < 0.4 && !st.present;
    if (ro !== st.autoRO) {
      st.autoRO = ro; $('ro').style.display = ro ? 'block' : 'none';
      if (ro) { clearTimeout(applyView.t); applyView.t = setTimeout(() => { $('ro').style.display = 'none'; }, 2600); }
      if (ro) { st.sel.clear(); st.primary = null; }
      render();
    }
    if (st.editing) placeEditor();
  }
  const stageRect = () => $('stage').getBoundingClientRect();
  function toWorld(cx, cy) { const r = stageRect(), v = st.view; return [(cx - r.left - v.tx) / v.s, (cy - r.top - v.ty) / v.s]; }
  function zoomAt(f, cx, cy) {
    const r = stageRect(), v = st.view, ns = Math.max(0.12, Math.min(4, v.s * f));
    const px = cx - r.left, py = cy - r.top;
    v.tx = px - (px - v.tx) * ns / v.s; v.ty = py - (py - v.ty) * ns / v.s; v.s = ns; applyView();
  }
  function fitBounds(bd, pad, anim) {
    const r = stageRect(); pad = pad == null ? 40 : pad;
    const bw = Math.max(1, bd.maxX - bd.minX), bh = Math.max(1, bd.maxY - bd.minY);
    const bottomPad = st.sel.size && !st.present ? 80 : 0;
    const s = Math.max(0.12, Math.min(1.6, Math.min((r.width - pad * 2) / bw, (r.height - pad * 2 - bottomPad) / bh)));
    const to = { s, tx: r.width / 2 - (bd.minX + bw / 2) * s, ty: (r.height - bottomPad) / 2 - (bd.minY + bh / 2) * s };
    animateView(to, anim);
  }
  function animateView(to, anim) {
    const v = st.view; if (!anim) { Object.assign(v, to); applyView(); return; }
    const from = Object.assign({}, v), t0 = performance.now(), dur = 280;
    cancelAnimationFrame(animateView.f);
    const stp = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); v.s = from.s + (to.s - from.s) * e; v.tx = from.tx + (to.tx - from.tx) * e; v.ty = from.ty + (to.ty - from.ty) * e; applyView(); if (k < 1) animateView.f = requestAnimationFrame(stp); };
    animateView.f = requestAnimationFrame(stp);
  }
  function fitAll(anim) { if (st.L) fitBounds(st.L.bounds, 40, anim); }
  function focusNode(id, anim) {
    const b = st.L && st.L.box[id]; if (!b || b.x == null) return;
    const r = stageRect(), v = st.view; const s = Math.max(v.s, 0.6);
    const vis = { x0: (-v.tx) / v.s, y0: (-v.ty) / v.s, x1: (r.width - v.tx) / v.s, y1: (r.height - 90 - v.ty) / v.s };
    if (b.x - b.w / 2 > vis.x0 + 20 && b.x + b.w / 2 < vis.x1 - 20 && b.y - b.h / 2 > vis.y0 + 20 && b.y + b.h / 2 < vis.y1 - 20 && s === v.s) return;
    animateView({ s, tx: r.width / 2 - b.x * s, ty: (r.height - 80) / 2 - b.y * s }, anim !== false);
  }

  /* ── 고르기 ── */
  function select(id, o) {
    st.selLink = null;
    if (!id) { st.sel.clear(); st.primary = null; }
    else if (o && o.subtree) { st.sel = new Set([id, ...descendants(id)]); st.primary = id; }
    else { st.sel = new Set([id]); st.primary = id; }
    render();
    if (id && prefs.autoFocus && !(o && o.noFocus)) focusNode(id);
  }

  /* ── 칸 더하기 ── */
  function addChild(pid, text, o) {
    o = o || {};
    if (!N(pid)) pid = st.map.root;
    let nid;
    change(() => {
      const p = N(pid); if (p.c) p.c = false;
      nid = addTree(st.map, pid, { t: text || '', side: o.side });
      if (o.at && st.map.layout === 'free') st.pendingAt = { id: nid, at: o.at };
    });
    if (st.pendingAt) {   // 자유 배치에서 놓은 자리로
      const { id, at } = st.pendingAt; st.pendingAt = null; const b = st.L.box[id];
      if (b) { const n = N(id); n.ox = (n.ox || 0) + at[0] - b.x; n.oy = (n.oy || 0) + at[1] - b.y; render(); saveLocal(); }
    }
    if (!o.keepSel) { st.sel = new Set([nid]); st.primary = nid; render(); if (prefs.autoFocus) focusNode(nid); }
    if (o.edit) startEdit(nid, true);
    return nid;
  }
  function addSibling(id) {
    const n = N(id); if (!n) return;
    if (!n.p) { return addFloat(st.L.box[id] ? [st.L.box[id].x, st.L.box[id].y + st.L.box[id].h + 40] : [0, 0], true); }
    const p = N(n.p), idx = p.k.indexOf(id) + 1; let nid;
    change(() => { nid = addTree(st.map, null, { t: '', side: n.side }); const c = N(nid); c.p = n.p; p.k.splice(idx, 0, nid); });
    select(nid, { noFocus: !prefs.autoFocus }); startEdit(nid, true);
  }
  function addFloat(at, edit) {
    let nid;
    change(() => { nid = addTree(st.map, null, { t: '' }); const n = N(nid); n.x = at[0]; n.y = at[1]; st.map.floats.push(nid); });
    select(nid, { noFocus: true }); if (edit) startEdit(nid, true);
    return nid;
  }
  function deleteSel() {
    if (st.selLink) { change(() => { st.map.links = st.map.links.filter((l) => l.id !== st.selLink); }); st.selLink = null; render(); return; }
    const ids = [...st.sel].filter((id) => id !== st.map.root && N(id)); if (!ids.length) { toast(st.sel.has(st.map.root) ? '가운데 칸은 지울 수 없어요' : '지울 칸을 먼저 고르세요'); return; }
    const p = N(ids[0]).p;
    const cnt = ids.reduce((a, id) => a + 1 + descendants(id).length, 0);
    change(() => { ids.forEach(removeNode); });
    st.sel.clear(); st.primary = null;
    if (p && N(p)) { st.sel.add(p); st.primary = p; }
    render(); toast(`${cnt}칸 지움`, '되돌리기', undo);
  }

  /* ── 글 고치기 ── */
  function startEdit(id, isNew) {
    if (!editable() && !isNew) return;
    st.editing = { id, isNew: !!isNew, orig: N(id).t };
    const ed = $('ed'); ed.value = N(id).t || ''; ed.classList.remove('hide');
    const touch = matchMedia('(pointer:coarse)').matches; $('edbar').classList.toggle('hide', !touch);
    placeEditor(); setTimeout(() => { ed.focus(); ed.select(); }, 0);
  }
  function placeEditor() {
    const e = st.editing; if (!e) return; const b = st.L && st.L.box[e.id]; if (!b) return;
    const r = stageRect(), v = st.view, ed = $('ed');
    const fs = Math.max(16, b.fs * v.s);
    const w = Math.max(180, Math.min(r.width - 20, Math.max(b.w * v.s + 40, 260)));
    let left = r.left + v.tx + b.x * v.s - w / 2; left = Math.max(r.left + 8, Math.min(left, r.right - w - 8));
    let top = r.top + v.ty + (b.y - b.h / 2) * v.s - 4; top = Math.max(r.top + 8, Math.min(top, r.bottom - 160));
    ed.style.left = left + 'px'; ed.style.top = top + 'px'; ed.style.width = w + 'px'; ed.style.fontSize = fs + 'px';
    ed.style.height = 'auto'; ed.style.height = Math.max(fs * 1.6 + 14, ed.scrollHeight) + 'px';
    const eb = $('edbar'); eb.style.left = left + 'px'; eb.style.top = (top + ed.offsetHeight + 8) + 'px';
  }
  function endEdit(ok, then) {
    const e = st.editing; if (!e) return; st.editing = null;
    const ed = $('ed'); const val = ed.value.replace(/\s+$/g, '').replace(/^\s+/g, '');
    ed.classList.add('hide'); $('edbar').classList.add('hide'); ed.blur();
    if (!N(e.id)) return;
    if (e.isNew && (!ok || !val)) {   // 새 칸을 비운 채 끝내면 없던 일로
      if (st.undo.length) { restore(st.undo.pop()); afterChange(); }
      const p = st.map.nodes[st.primary] ? st.primary : null; select(p, { noFocus: true }); return;
    }
    if (ok && val !== e.orig) {
      if (e.isNew) { N(e.id).t = val; afterChange(); }   // 새 칸 = 더할 때 이미 되돌리기 칸이 있음
      else change(() => { N(e.id).t = val; });
    } else render();
    if (then === 'child') addChild(e.id, '', { edit: true });
    if (then === 'sib') addSibling(e.id);
  }
  $('ed').addEventListener('keydown', (ev) => {
    if (ev.isComposing || ev.keyCode === 229) return;
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); endEdit(true); }
    else if (ev.key === 'Tab') { ev.preventDefault(); endEdit(true, 'child'); }
    else if (ev.key === 'Escape') { ev.preventDefault(); endEdit(false); }
  });
  $('ed').addEventListener('input', placeEditor);
  $('ed').addEventListener('blur', () => { setTimeout(() => { if (st.editing && document.activeElement !== $('ed') && !st.edbarDown) endEdit(true); }, 120); });
  $('edbar').addEventListener('pointerdown', () => { st.edbarDown = true; setTimeout(() => { st.edbarDown = false; }, 400); });
  $('edNl').onclick = () => { const ed = $('ed'), p = ed.selectionStart; ed.value = ed.value.slice(0, p) + '\n' + ed.value.slice(ed.selectionEnd); ed.selectionStart = ed.selectionEnd = p + 1; ed.focus(); placeEditor(); };
  $('edOk').onclick = () => endEdit(true);
  $('edCancel').onclick = () => endEdit(false);

  /* ── 손동작 ── */
  const ptr = new Map(); let down = null, pinch = null, lastTap = { id: null, t: 0, x: 0, y: 0 };
  function hitInfo(target) {
    const h = target.closest && target.closest('[data-h]'); if (h) return { kind: 'handle', h: h.dataset.h };
    const c = target.closest && target.closest('[data-chip]'); if (c) return { kind: 'chip', id: c.dataset.chip };
    const k = target.closest && target.closest('[data-cnt]'); if (k) return { kind: 'cnt', id: k.dataset.cnt };
    const n = target.closest && target.closest('[data-id]'); if (n) return { kind: 'node', id: n.dataset.id };
    const l = target.closest && target.closest('[data-link]'); if (l) return { kind: 'link', id: l.dataset.link };
    return { kind: 'bg' };
  }
  function nodeAt(wx, wy, exclude) {
    const box = st.L.box; let best = null;
    for (const id in box) { const b = box[id]; if (b.x == null || (exclude && exclude.has(id))) continue; if (Math.abs(wx - b.x) <= b.w / 2 + 6 && Math.abs(wy - b.y) <= b.h / 2 + 6) best = id; }
    return best;
  }
  const stage = $('stage');
  stage.addEventListener('pointerdown', (e) => {
    if (st.editing) endEdit(true);
    stage.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptr.size === 2) {
      clearTimeout(down && down.lp); down = null; st.drag = null;
      const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: st.view.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, tx: st.view.tx, ty: st.view.ty };
      return;
    }
    if (ptr.size > 2) return;
    const info = hitInfo(e.target);
    down = { x: e.clientX, y: e.clientY, t: Date.now(), info, moved: false, vx: st.view.tx, vy: st.view.ty, mouse: e.pointerType === 'mouse', btn: e.button };
    if (info.kind === 'node' && editable()) down.lp = setTimeout(() => { if (down && !down.moved) { down.long = true; select(info.id, { subtree: true, noFocus: true }); toast(`하위까지 ${st.sel.size}칸 고름`); if (navigator.vibrate) navigator.vibrate(20); } }, 550);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!ptr.has(e.pointerId)) return;
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptr.size >= 2) {
      const [a, b] = [...ptr.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const r = stageRect(), v = st.view, ns = Math.max(0.12, Math.min(4, pinch.s * d / pinch.d));
      const wx = (pinch.mx - r.left - pinch.tx) / pinch.s, wy = (pinch.my - r.top - pinch.ty) / pinch.s;
      v.s = ns; v.tx = mx - r.left - wx * ns; v.ty = my - r.top - wy * ns; applyView(); return;
    }
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) < 8) return;
    if (!down.moved) {
      down.moved = true; clearTimeout(down.lp);
      const i = down.info;
      if (down.long) down.mode = 'none';
      else if (i.kind === 'handle' && (i.h === 'add' || i.h === 'addL') && editable()) { down.mode = 'new'; st.drag = { kind: 'new', id: st.primary, side: i.h === 'addL' ? 'l' : null }; }
      else if (i.kind === 'handle' && i.h === 'link' && editable()) { down.mode = 'link'; st.drag = { kind: 'link', id: st.primary }; }
      else if (i.kind === 'node' && editable() && i.id !== st.map.root) { down.mode = 'node'; st.drag = { kind: 'node', id: i.id, dx: 0, dy: 0 }; if (!st.sel.has(i.id)) { st.sel = new Set([i.id]); st.primary = i.id; } }
      else { down.mode = 'pan'; stage.classList.add('panning'); }
    }
    if (down.mode === 'pan') { st.view.tx = down.vx + dx; st.view.ty = down.vy + dy; applyView(); }
    else if (down.mode === 'node') { st.drag.dx = dx / st.view.s; st.drag.dy = dy / st.view.s; render(); }
    else if (down.mode === 'new' || down.mode === 'link') { const [wx, wy] = toWorld(e.clientX, e.clientY); st.drag.wx = wx; st.drag.wy = wy; render(); }
  });
  function endPointer(e) {
    ptr.delete(e.pointerId);
    if (pinch) { if (ptr.size < 2) pinch = null; down = null; return; }
    if (!down) return;
    const d = down; down = null; clearTimeout(d.lp); stage.classList.remove('panning');
    if (d.long) return;
    if (!d.moved) return tap(d, e);
    const [wx, wy] = toWorld(e.clientX, e.clientY);
    if (d.mode === 'node') {
      const id = st.drag.id; const ex = new Set([id, ...descendants(id)]);
      const tgt = nodeAt(wx, wy, ex); const dxw = st.drag.dx, dyw = st.drag.dy; st.drag = null;
      const n = N(id);
      if (tgt && tgt !== n.p) { change(() => { reparent(id, tgt); }); toast('「' + short(N(tgt).t) + '」 밑으로 옮김'); }
      else if (isFloat(id)) change(() => { n.x += dxw; n.y += dyw; });
      else if (st.map.layout === 'free') change(() => { n.ox = (n.ox || 0) + dxw; n.oy = (n.oy || 0) + dyw; });
      else reorderDrop(id, wx, wy);
    } else if (d.mode === 'new') {
      const from = st.drag.id, side = st.drag.side; st.drag = null;
      const tgt = nodeAt(wx, wy);
      if (tgt && tgt !== from) { render(); return; }
      addChild(from, '', { edit: true, at: [wx, wy], side: from === st.map.root ? (side || (wx < 0 ? 'l' : 'r')) : null });
    } else if (d.mode === 'link') {
      const from = st.drag.id; st.drag = null;
      const tgt = nodeAt(wx, wy);
      if (tgt && tgt !== from) addLink(from, tgt); else { render(); toast('이을 칸 위에 놓으세요'); }
    }
  }
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', (e) => { ptr.delete(e.pointerId); pinch = null; if (down) clearTimeout(down.lp); down = null; st.drag = null; stage.classList.remove('panning'); render(); });
  function reorderDrop(id, wx, wy) {
    const n = N(id), p = N(n.p), pb = st.L.box[n.p];
    const change1 = () => {
      if (n.p === st.map.root) { const want = wx < pb.x ? 'l' : 'r'; const cur = st.L.box[id].side < 0 ? 'l' : 'r'; if (want !== cur) n.side = want; }
      const sibs = p.k.filter((k) => k !== id && st.L.box[k] && (n.p !== st.map.root || ((st.L.box[k].side < 0 ? 'l' : 'r') === (n.side || (st.L.box[id].side < 0 ? 'l' : 'r')))));
      let before = sibs.find((k) => st.L.box[k].y > wy);
      const rest = p.k.filter((k) => k !== id);
      const idx = before ? rest.indexOf(before) : (sibs.length ? rest.indexOf(sibs[sibs.length - 1]) + 1 : rest.length);
      rest.splice(idx, 0, id); p.k = rest;
    };
    change(change1);
  }
  function tap(d, e) {
    const i = d.info;
    if (st.present) { if (i.kind === 'chip' || (i.kind === 'node' && N(i.id).s)) return openStrat(N(i.kind === 'chip' ? i.id : i.id).s); const r = stageRect(); return presentGo((e.clientX - r.left) > r.width * 0.33 ? 1 : -1); }
    const dbl = lastTap.id === (i.id || i.kind) && Date.now() - lastTap.t < 380 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24;
    lastTap = { id: i.id || i.kind, t: Date.now(), x: e.clientX, y: e.clientY };
    if (i.kind === 'chip') return openStrat(N(i.id).s);
    if (i.kind === 'cnt') { change(() => { N(i.id).c = !N(i.id).c; }, { noHist: false }); return; }
    if (i.kind === 'handle') {
      if (i.h === 'add') return addChild(st.primary, '', { edit: true });
      if (i.h === 'addL') return addChild(st.primary, '', { edit: true, side: 'l' });
      if (i.h === 'sib') return addSibling(st.primary);
      if (i.h === 'link') { st.linkPick = st.primary; toast('이을 칸을 누르세요', '그만', () => { st.linkPick = false; }); return; }
    }
    if (i.kind === 'link') { st.sel.clear(); st.primary = null; st.selLink = i.id; render(); return; }
    if (i.kind === 'node') {
      if (st.linkPick && st.linkPick !== i.id) { const a = st.linkPick; st.linkPick = false; hideToast(); return addLink(a, i.id); }
      if (!editable()) { select(i.id, { noFocus: true }); return; }
      if (dbl) return startEdit(i.id);
      select(i.id); return;
    }
    // 바탕
    st.linkPick = false;
    if (dbl && editable()) { const [wx, wy] = toWorld(e.clientX, e.clientY); return addFloat([wx, wy], true); }
    if (st.sel.size || st.selLink) { select(null); }
  }
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
    else if (Math.abs(e.deltaY) > 40 && e.deltaMode === 0 && !e.deltaX && Number.isInteger(e.deltaY) && e.deltaY % 100 === 0) zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY);   // 마우스 바퀴
    else { st.view.tx -= e.deltaX; st.view.ty -= e.deltaY; applyView(); }
  }, { passive: false });
  stage.addEventListener('dblclick', (e) => e.preventDefault());
  function addLink(a, b) {
    if (st.map.links.some((l) => (l.a === a && l.b === b))) { toast('이미 이어져 있어요'); return; }
    change(() => { st.map.links.push({ id: uid('l'), a, b }); });
    toast('교차 연결 「' + short(N(a).t) + '」 → 「' + short(N(b).t) + '」');
  }
  const short = (s) => { s = String(s || '').replace(/\s+/g, ' '); return s.length > 14 ? s.slice(0, 13) + '…' : s; };

  /* ── 열쇠(맥) ── */
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || !st.map || $('list').style.display === 'block') return;   // 글 고치기 칸·빠른 입력이 이미 쓴 Enter·Tab 은 건너뜀
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (st.editing || /INPUT|TEXTAREA|SELECT/.test(tag)) return;
    const mod = e.metaKey || e.ctrlKey;
    if (st.present) { if (/ArrowRight|ArrowDown| |PageDown|Enter/.test(e.key)) { e.preventDefault(); presentGo(1); } else if (/ArrowLeft|ArrowUp|PageUp/.test(e.key)) { e.preventDefault(); presentGo(-1); } else if (e.key === 'Escape') presentEnd(); return; }
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); saveNow(); return; }
    if (mod && (e.key === '=' || e.key === '+')) { e.preventDefault(); const r = stageRect(); zoomAt(1.2, r.left + r.width / 2, r.top + r.height / 2); return; }
    if (mod && e.key === '-') { e.preventDefault(); const r = stageRect(); zoomAt(1 / 1.2, r.left + r.width / 2, r.top + r.height / 2); return; }
    if (mod && e.key === '0') { e.preventDefault(); fitAll(true); return; }
    if (!editable()) return;
    const id = st.primary;
    if (e.key === 'Tab') { e.preventDefault(); addChild(id || st.map.root, '', { edit: true }); return; }
    if (!id) { if (e.key === 'Enter') { e.preventDefault(); select(st.map.root); } return; }
    if (e.key === 'Enter') { e.preventDefault(); id === st.map.root ? addChild(id, '', { edit: true }) : addSibling(id); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return; }
    if (e.key === 'F2' || e.key === ' ') { e.preventDefault(); startEdit(id); return; }
    if (e.key === 'Escape') { select(null); return; }
    if (/^Arrow/.test(e.key)) {
      e.preventDefault(); const n = N(id), b = st.L.box[id], side = b.side || 1;
      let to = null;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const sibs = n.p ? N(n.p).k.filter((k) => st.L.box[k] && st.L.box[k].x != null && Math.sign(st.L.box[k].side) === Math.sign(side)) : []; const i = sibs.indexOf(id) + (e.key === 'ArrowUp' ? -1 : 1); to = sibs[i]; }
      else { const out = (e.key === 'ArrowRight') === (side > 0); if (id === st.map.root) { const k = N(id).k.find((x) => st.L.box[x] && Math.sign(st.L.box[x].side) === (e.key === 'ArrowRight' ? 1 : -1)); to = k; } else to = out ? (n.c ? null : n.k[0]) : n.p; }
      if (to) select(to);
    }
  });

  /* ── 도구줄 ── */
  const B = { bMenu: 'menu', bBack: 'back', bUndo: 'undo', bRedo: 'redo', bStyle: 'palette', bDel: 'trash', bAdd: 'plus', bQuick: 'bulb', bGap: 'gap', bOutline: 'outline', bMore: 'more' };
  for (const k in B) $(k).innerHTML = icon(B[k]);
  $('qIcon').innerHTML = icon('bulb'); $('qMic').innerHTML = icon('mic'); $('qX').innerHTML = icon('x');
  $('zoomBtn').innerHTML = icon('fit'); $('lOpen').innerHTML = icon('open'); $('lInfo').innerHTML = icon('info'); $('fabI').innerHTML = icon('plus');
  function updBar() {
    if (!st.map) return;
    $('tName').textContent = st.map.title || '마인드맵';
    $('bUndo').disabled = !st.undo.length; $('bRedo').disabled = !st.redo.length;
    $('bQuick').classList.toggle('on', st.quick); $('bGap').classList.toggle('on', st.gap); $('bOutline').classList.toggle('on', st.outline);
    $('bDel').disabled = !editable(); $('bAdd').disabled = !editable();
    document.title = (st.map.title || '마인드맵') + ' · 마인드맵';
  }
  $('bUndo').onclick = undo; $('bRedo').onclick = redo;
  $('bDel').onclick = deleteSel;
  $('bAdd').onclick = () => { if (!editable()) return; const id = st.primary || st.map.root; addChild(id, '', { edit: true, side: id === st.map.root ? undefined : null }); };
  $('bQuick').onclick = () => toggleQuick();
  $('bGap').onclick = () => toggleGap();
  $('bOutline').onclick = () => { st.outline = !st.outline; $('outline').classList.toggle('hide', !st.outline); render(); if (st.primary) focusNode(st.primary, false); else fitAll(false); };   // 판 크기가 바뀌니 다시 맞춤
  $('bStyle').onclick = styleSheet;
  $('bMore').onclick = moreSheet;
  $('bMenu').onclick = menuSheet;
  $('bBack').onclick = () => goList();
  $('bTitle').onclick = titleSheet;
  $('zoomBtn').onclick = () => fitAll(true);

  /* ── 아래 칸 도구 ── */
  function nb(ic, label, fn, cls) { const b = document.createElement('button'); b.innerHTML = icon(ic) + '<span>' + label + '</span>'; if (cls) b.className = cls; b.onclick = fn; return b; }
  function renderNbar() {
    const bar = $('nbar'); bar.innerHTML = '';
    if (st.present || !st.map) { bar.classList.add('hide'); return; }
    if (st.selLink) {
      const l = st.map.links.find((x) => x.id === st.selLink); if (!l) { bar.classList.add('hide'); return; }
      bar.append(nb('edit', '글 달기', () => askText('교차 연결 글', l.t || '', (v) => change(() => { l.t = v; }))), nb('flip', '방향', () => change(() => { const a = l.a; l.a = l.b; l.b = a; })), nb('trash', '지우기', deleteSel));
      bar.classList.remove('hide'); return;
    }
    const id = st.primary, n = id && N(id);
    if (!n) { bar.classList.add('hide'); return; }
    if (n.s && stratUrl(n.s)) bar.append(nb('go', chipText(n.s).replace('▶ ', '') + ' 열기', () => openStrat(n.s), 'go'));
    if (n.url) bar.append(nb('link', '링크 열기', () => window.open(n.url, '_blank'), 'go'));
    if (!editable()) { if (n.note) bar.append(nb('note', '메모', noteSheet)); bar.classList.toggle('hide', !bar.children.length); return; }
    if (st.sel.size > 1) {
      bar.append(nb('tag', st.sel.size + '칸 딱지', badgeSheet), nb('trash', st.sel.size + '칸 지우기', deleteSel));
      bar.classList.remove('hide'); return;
    }
    bar.append(nb('plus', '하위', () => addChild(id, '', { edit: true })));
    if (id !== st.map.root) bar.append(nb('sib', '형제', () => addSibling(id)));
    bar.append(nb('edit', '고치기', () => startEdit(id)), nb('tag', '딱지', badgeSheet), nb('note', '메모', noteSheet), nb('link', '전략·링크', linkSheet));
    if (n.k.length) bar.append(nb('fold', n.c ? '펴기' : '접기', () => change(() => { n.c = !n.c; })));
    bar.append(nb('width', '너비', widthSheet), nb('color', '색', colorSheet));
    if (n.p) bar.append(nb('detach', '떼어 놓기', () => { change(() => detach(id)); toast('떠 있는 칸으로 뗐어요 — 다른 칸 위로 끌면 다시 붙어요'); }));
    bar.append(nb('trash', '지우기', deleteSel));
    bar.classList.remove('hide');
  }

  /* ── 시트 ── */
  function openSheet(html, onReady) { const s = $('sheet'); s.innerHTML = html; s.style.display = 'block'; $('veil').style.display = 'block'; s.scrollTop = 0; const x = s.querySelector('.x'); if (x) x.onclick = closeSheet; if (onReady) onReady(s); }
  function closeSheet() { $('sheet').style.display = 'none'; $('sheet').innerHTML = ''; $('veil').style.display = 'none'; }   // 닫은 시트 단추가 남아 다시 눌리지 않게 비움
  $('veil').onclick = closeSheet;
  const H = (t) => `<h3>${t}<button class="x" title="닫기">✕</button></h3>`;
  function askText(title, val, cb, multi) {
    openSheet(H(esc(title)) + (multi ? `<textarea id="sx">${esc(val)}</textarea>` : `<input type="text" id="sx" value="${esc(val)}">`) + `<div class="row"><button class="btn p" id="sOk">확인</button><button class="btn" id="sNo">취소</button></div>`, (s) => {
      const x = s.querySelector('#sx'); setTimeout(() => x.focus(), 50);
      s.querySelector('#sOk').onclick = () => { closeSheet(); cb(x.value.trim()); };
      s.querySelector('#sNo').onclick = closeSheet;
      if (!multi) x.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); s.querySelector('#sOk').click(); } };
    });
  }
  const SAMPLE = (() => { const t = { t: '생각', k: [{ t: '왜', k: [{ t: '가족' }, { t: '세금' }] }, { t: '무엇', k: [{ t: '회사' }, { t: '집' }] }, { t: '어떻게', k: [{ t: '1번 길' }] }, { t: '누구와', k: [{ t: '배우자' }, { t: '자녀' }] }, { t: '언제', k: [{ t: '올해' }] }, { t: '안 하면?', q: true }] }; const m = blankMap('견본', '생각'); t.k.forEach((c) => addTree(m, m.root, c)); return m; })();
  function previewSvg(map, styleKey, w, h, mk) {
    const m = Object.assign({}, map, { style: styleKey, layout: 'auto' });
    const L = layout(m, { fontScale: 1 }); const bd = L.bounds, pad = 24;
    const T = L.T;
    return `<svg class="pv" xmlns="${NS}" viewBox="${bd.minX - pad} ${bd.minY - pad} ${bd.maxX - bd.minX + pad * 2} ${bd.maxY - bd.minY + pad * 2}" preserveAspectRatio="xMidYMid meet" style="background:${T.bg}" font-family="${FONT.replace(/"/g, "'")}"><defs>${markerDef(mk, T.link)}</defs>${renderSvg(m, L, { mk })}</svg>`;
  }
  function styleSheet() {
    let h = H('스타일 시트 — 지도 전체 모양') + '<div class="sgrid">';
    for (const k in THEMES) h += `<button class="scard${st.map.style === k ? ' on' : ''}" data-k="${k}">${previewSvg(SAMPLE, k, 250, 150, 'pv' + k)}<div class="nm">${esc(THEMES[k].name)}</div></button>`;
    h += '</div><div class="row"><label class="hint"><input type="checkbox" id="sDef"> 새 지도의 기본 모양으로도</label></div>';
    openSheet(h, (s) => s.querySelectorAll('.scard').forEach((b) => { b.onclick = () => { const k = b.dataset.k; if (s.querySelector('#sDef').checked) { prefs.style = k; savePrefs(); } closeSheet(); change(() => { st.map.style = k; }); }; }));
  }
  function badgeSheet() {
    const ids = [...st.sel]; if (!ids.length) return;
    const has = (k) => ids.every((id) => (N(id).b || []).includes(k));
    let h = H('딱지') + '<ul class="menu">';
    for (const k of BORDER) h += `<li data-k="${k}"><span class="bdg ${k}">${BADGE[k].g}</span>${BADGE[k].n}<span class="ck${has(k) ? ' on' : ''}">${has(k) ? '✓' : ''}</span></li>`;
    h += '</ul><p class="hint">★ 있는 도구 · ☆ 새 도구 후보 · ⚠ 쟁점 · ✔ 결정 · ? 확인 필요 — 더보기 ▸ 딱지로 거르기에서 골라 보기</p>';
    openSheet(h, (s) => s.querySelectorAll('li').forEach((li) => { li.onclick = () => { const k = li.dataset.k, on = !has(k); change(() => { ids.forEach((id) => { const n = N(id); n.b = (n.b || []).filter((x) => x !== k); if (on) n.b.push(k); if (!n.b.length) delete n.b; }); }); badgeSheet(); }; }));
  }
  function noteSheet() {
    const id = st.primary; const n = N(id); if (!n) return;
    const ro = !editable();
    let h = H('칸 메모 — ' + esc(short(n.t))) + (ro ? `<div style="white-space:pre-wrap;font-size:18px;line-height:1.55">${esc(n.note || '(메모 없음)')}</div>` : `<textarea id="sx" placeholder="생각, 근거, 할 일을 길게 적어 두세요">${esc(n.note || '')}</textarea><div class="row"><button class="btn p" id="sOk">저장</button><button class="btn" id="sDel">메모 지우기</button></div>`);
    openSheet(h, (s) => {
      if (!ro) { s.querySelector('#sOk').onclick = () => { const v = s.querySelector('#sx').value.trim(); closeSheet(); change(() => { if (v) n.note = v; else delete n.note; }); };
        s.querySelector('#sDel').onclick = () => { closeSheet(); change(() => { delete n.note; }); }; }
    });
  }
  function linkSheet() {
    const n = N(st.primary); if (!n) return;
    let h = H('전략 카드 잇기 · 링크') + '<p class="hint">칸에 전략을 이으면 칸 옆 ▶ 칩으로 공개 세금계산기의 그 전략 화면이 새 창으로 열려요 · 공개 계산기에 없는 전략은 칩 글자만 붙어요</p><div class="tgrid">';
    for (const k in S) h += `<button class="tcard${n.s === k ? ' on' : ''}" data-k="${k}"><b>${esc(S[k].t)}</b><small>${S[k].scr ? '공개 세금계산기 ▶ 새 창' : '칩 글자만 (공개 계산기에 없음)'}</small></button>`;
    h += `</div><div class="row"><button class="btn" id="sNone">전략 떼기</button></div><label class="f">링크 주소 (선택)</label><input type="text" id="sUrl" placeholder="https://…" value="${esc(n.url || '')}"><div class="row"><button class="btn p" id="sOk">링크 저장</button></div>`;
    openSheet(h, (s) => {
      s.querySelectorAll('.tcard').forEach((b) => { b.onclick = () => { closeSheet(); change(() => { n.s = b.dataset.k; n.b = Array.from(new Set([...(n.b || []), 'star'])); }); }; });
      s.querySelector('#sNone').onclick = () => { closeSheet(); change(() => { delete n.s; }); };
      s.querySelector('#sOk').onclick = () => { const v = s.querySelector('#sUrl').value.trim(); closeSheet(); change(() => { if (v) n.url = v; else delete n.url; }); };
    });
  }
  function widthSheet() {
    const n = N(st.primary); if (!n) return; const d = depthOf(n.id), def = d === 0 ? 300 : d === 1 ? 250 : 230;
    openSheet(H('칸 너비 — 줄 바꿈 폭') + `<input type="range" id="sw" min="100" max="700" step="10" value="${n.w || def}" style="width:100%;height:44px"><p class="hint" id="swv"></p><div class="row"><button class="btn" id="sAuto">기본 폭으로</button><button class="btn p" id="sOk">확인</button></div><p class="hint">글 안에서 줄을 바꾸려면 고칠 때 Shift+Enter 또는 [줄 바꿈]</p>`, (s) => {
      const r = s.querySelector('#sw'), v = s.querySelector('#swv'); let first = true;
      const upd = () => { v.textContent = r.value + 'px'; if (first) { st.undo.push(snap()); st.redo = []; first = false; } n.w = +r.value; render(); };
      r.oninput = upd; v.textContent = r.value + 'px';
      s.querySelector('#sAuto').onclick = () => { closeSheet(); change(() => { delete n.w; }); };
      s.querySelector('#sOk').onclick = () => { closeSheet(); afterChange(); };
    });
  }
  function colorSheet() {
    const n = N(st.primary); if (!n) return;
    const C = ['#B0703A', '#2F6F73', '#7A4E8C', '#B09250', '#3F6FB0', '#A8473A', '#4E7D3A', '#8C6A4F', '#E2552B', '#2E4BFF', '#be185d', '#334155'];
    openSheet(H('가지 색') + `<div class="row">${C.map((c) => `<button class="btn" data-c="${c}" style="width:56px;background:${c};border-color:${c}"></button>`).join('')}</div><div class="row"><button class="btn" id="sAuto">자동 색</button></div><p class="hint">이 칸과 밑 칸들 선 색이 바뀌어요(모양에 따라 단색 모양은 그대로)</p>`, (s) => {
      s.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { closeSheet(); change(() => { n.color = b.dataset.c; }); }; });
      s.querySelector('#sAuto').onclick = () => { closeSheet(); change(() => { delete n.color; }); };
    });
  }
  function moreSheet() {
    const sel = N(st.primary);
    const ck = (on) => `<span class="ck${on ? ' on' : ''}">${on ? '✓' : ''}</span>`;
    let h = H('더보기') + '<ul class="menu">';
    h += `<li data-a="note">칸 메모(노트)${sel ? '<small>' + esc(short(sel.t)) + '</small>' : '<small>칸을 먼저 고르세요</small>'}</li>`;
    h += `<li data-a="zoom">확대 단계<small>${Math.round(st.view.s * 100)}% ▸</small></li>`;
    h += `<li data-a="focus">자동 초점 (고른 칸으로 화면 이동)${ck(prefs.autoFocus)}</li>`;
    h += `<li data-a="ro">읽기 모드 (고치기 잠금)${ck(st.readOnly)}</li>`;
    h += `<li data-a="lay">배치<small>${st.map.layout === 'free' ? '자유 배치' : '자동 정렬'} ▸</small></li>`;
    h += `<li data-a="gap">빈틈 보기 (빨간 테두리)${ck(st.gap)}</li>`;
    h += `<li data-a="why">왜 줄 늘 보이기 (끄면 ★·전략 칸만)${ck(prefs.whyAll)}</li>`;
    h += `<li data-a="filter">딱지로 거르기<small>${st.filter ? BADGE[st.filter].g + ' ' + BADGE[st.filter].n : '끔'} ▸</small></li>`;
    h += `<li data-a="float">떠 있는 칸 더하기<small>바탕 두 번 탭도 됨</small></li>`;
    h += `<li data-a="ver">이전 판으로 되돌리기<small>10개 보관 ▸</small></li>`;
    h += `<li data-a="present">발표 모드<small>가지 하나씩 ▸</small></li>`;
    h += `<li data-a="export">내보내기 (그림, PDF, 개요 글)<small>▸</small></li>`;
    h += `<li data-a="fsave">파일로 저장 (.json)<small>다른 기기로 옮기기·보관</small></li>`;
    h += `<li data-a="fopen">파일 열기 (.json)<small>▸</small></li>`;
    h += `<li data-a="title">지도 이름 바꾸기<small>${esc(short(st.map.title))}</small></li>`;
    h += `<li data-a="prefs">기본 설정<small>▸</small></li>`;
    h += `<li data-a="help">손동작 안내<small>▸</small></li>`;
    h += `<li data-a="about">이 앱에 대해 · 고지<small>▸</small></li>`;
    h += '</ul>';
    openSheet(h, (s) => s.querySelectorAll('li').forEach((li) => { li.onclick = () => {
      const a = li.dataset.a;
      if (a === 'note') { if (!sel) return toast('칸을 먼저 고르세요'); return noteSheet(); }
      if (a === 'zoom') return zoomSheet();
      if (a === 'focus') { prefs.autoFocus = !prefs.autoFocus; savePrefs(); return moreSheet(); }
      if (a === 'ro') { st.readOnly = !st.readOnly; if (st.readOnly) { st.sel.clear(); st.primary = null; } closeSheet(); render(); return toast(st.readOnly ? '읽기 모드 — 고치기 잠금' : '편집 모드'); }
      if (a === 'gap') { closeSheet(); return toggleGap(); }
      if (a === 'why') { prefs.whyAll = !prefs.whyAll; savePrefs(); renderWhy(); return moreSheet(); }
      if (a === 'lay') return layoutSheet();
      if (a === 'filter') return filterSheet();
      if (a === 'float') { closeSheet(); const r = stageRect(); const [wx, wy] = toWorld(r.left + r.width / 2, r.top + r.height * 0.75); return addFloat([wx, wy], true); }
      if (a === 'ver') return versionSheet();
      if (a === 'present') { closeSheet(); return presentStart(); }
      if (a === 'export') return exportSheet();
      if (a === 'fsave') { closeSheet(); return saveFile(); }
      if (a === 'fopen') { closeSheet(); return pickFile(); }
      if (a === 'title') return titleSheet();
      if (a === 'prefs') return prefSheet();
      if (a === 'help') return helpSheet();
      if (a === 'about') return aboutSheet();
    }; }));
  }
  function zoomSheet() {
    let h = H('확대 단계') + '<div class="row">';
    for (const z of [50, 75, 100, 125, 150, 200]) h += `<button class="btn${Math.round(st.view.s * 100) === z ? ' on' : ''}" data-z="${z}">${z}%</button>`;
    h += '<button class="btn p" data-z="fit">전체 보기</button></div><p class="hint">두 손가락으로 벌리고 오므려도 돼요 · 40% 밑으로 줄이면 읽기 전용</p>';
    openSheet(h, (s) => s.querySelectorAll('[data-z]').forEach((b) => { b.onclick = () => { closeSheet(); const z = b.dataset.z; if (z === 'fit') return fitAll(true); const r = stageRect(); const cx = r.width / 2, cy = r.height / 2, v = st.view, ns = +z / 100; animateView({ s: ns, tx: cx - (cx - v.tx) * ns / v.s, ty: cy - (cy - v.ty) * ns / v.s }, true); }; }));
  }
  function layoutSheet() {
    openSheet(H('배치') + `<ul class="menu"><li data-l="auto">자동 정렬<small>가운데 양옆 나무꼴</small>${st.map.layout !== 'free' ? '<span class="ck on">✓</span>' : ''}</li><li data-l="free">자유 배치<small>칸을 끌어 아무 데나</small>${st.map.layout === 'free' ? '<span class="ck on">✓</span>' : ''}</li><li data-l="reset">자유 배치로 옮긴 자리 모두 되돌리기</li></ul>`, (s) => s.querySelectorAll('li').forEach((li) => { li.onclick = () => { closeSheet(); const l = li.dataset.l;
      if (l === 'reset') return change(() => { for (const id in st.map.nodes) { delete st.map.nodes[id].ox; delete st.map.nodes[id].oy; } });
      change(() => { st.map.layout = l; }); toast(l === 'free' ? '자유 배치 — 칸을 끌어 놓으세요(다른 칸 위면 그 밑으로)' : '자동 정렬'); }; }));
  }
  function filterSheet() {
    let h = H('딱지로 거르기') + '<ul class="menu"><li data-f="">끄기 (모두 보기)' + (!st.filter ? '<span class="ck on">✓</span>' : '') + '</li>';
    for (const k of BORDER) { const c = Object.values(st.map.nodes).filter((n) => (n.b || []).includes(k)).length; h += `<li data-f="${k}"><span class="bdg ${k}">${BADGE[k].g}</span>${BADGE[k].n}<small>${c}칸</small>${st.filter === k ? '<span class="ck on">✓</span>' : ''}</li>`; }
    openSheet(h + '</ul>', (s) => s.querySelectorAll('li').forEach((li) => { li.onclick = () => { st.filter = li.dataset.f || null; closeSheet(); render(); }; }));
  }
  async function versionSheet() {
    await saveNow();
    const list = readVers(st.map.id);
    if (!list.length) return openSheet(H('이전 판') + '<p class="hint">아직 이전 판이 없어요 — 고치고 2분이 지나 다시 고치면 한 판씩 쌓여요(이 기기 안에 10개까지)</p>');
    let h = H('이전 판 (이 기기 · 최근 10개)') + '<ul class="menu">';
    for (const v of list) { const d = new Date(v.at); h += `<li data-v="${v.v}">${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}<small>${v.nodes}칸 ▸ 이 판으로</small></li>`; }
    openSheet(h + '</ul><p class="hint">되돌린 뒤에도 ↶ 로 지금 판으로 돌아올 수 있어요</p>', (s) => s.querySelectorAll('li').forEach((li) => { li.onclick = async () => {
      try { const it = readVers(st.map.id).find((x) => x.v === li.dataset.v); if (!it) throw new Error('판이 없어요'); const m = JSON.parse(it.m); closeSheet(); change(() => { Object.assign(st.map, { root: m.root, nodes: m.nodes, floats: m.floats || [], links: m.links || [], layout: m.layout, style: m.style }); }); st.sel.clear(); st.primary = null; render(); fitAll(true); toast('이전 판으로 되돌림', '취소', undo); } catch (e) { toast('못 불러옴 — ' + e.message); }
    }; }));
  }
  function prefSheet() {
    const fsx = [[1, '보통'], [1.15, '크게'], [1.3, '아주 크게']];
    let h = H('기본 설정') + '<label class="f">글자 크기</label><div class="row">' + fsx.map(([v, t]) => `<button class="btn${prefs.fontScale === v ? ' on' : ''}" data-fs="${v}">${t}</button>`).join('') + '</div>';
    h += `<ul class="menu"><li data-a="voice">말로 넣으면 바로 칸 추가<span class="ck${prefs.voiceAdd ? ' on' : ''}">${prefs.voiceAdd ? '✓' : ''}</span></li><li data-a="focus">자동 초점<span class="ck${prefs.autoFocus ? ' on' : ''}">${prefs.autoFocus ? '✓' : ''}</span></li></ul>`;
    h += `<label class="f">새 지도 기본 모양</label><select id="pSt">${Object.keys(THEMES).map((k) => `<option value="${k}"${prefs.style === k ? ' selected' : ''}>${THEMES[k].name}</option>`).join('')}</select>`;
    openSheet(h, (s) => {
      s.querySelectorAll('[data-fs]').forEach((b) => { b.onclick = () => { prefs.fontScale = +b.dataset.fs; savePrefs(); render(); prefSheet(); }; });
      s.querySelectorAll('li').forEach((li) => { li.onclick = () => { const a = li.dataset.a; if (a === 'voice') prefs.voiceAdd = !prefs.voiceAdd; if (a === 'focus') prefs.autoFocus = !prefs.autoFocus; savePrefs(); prefSheet(); }; });
      s.querySelector('#pSt').onchange = (e) => { prefs.style = e.target.value; savePrefs(); };
    });
  }
  function helpSheet() {
    openSheet(H('손동작') + `<ul class="menu" style="font-size:17px">
      <li>탭 = 고르기 · 두 번 탭 = 글 고치기</li><li>고른 칸의 ＋ = 하위 칸 (끌어서 놓으면 그 자리에)</li><li>아래 ＋ = 형제 칸 · 🔗 끌어 다른 칸에 = 교차 연결</li>
      <li>길게 누르기 = 하위까지 고르기</li><li>칸을 끌어 다른 칸 위에 = 부모 바꾸기 · 빈 곳 = 순서·자리</li><li>두 손가락 = 확대·이동 · 바탕 두 번 탭 = 떠 있는 칸</li>
      <li>키보드 : Tab 하위 · Enter 형제 · Space/F2 고치기 · Delete 지우기 · ⌘Z(윈도우 Ctrl+Z) 되돌리기 · ⌘0(Ctrl+0) 전체 보기 · 화살표 이동</li></ul>`);
  }

  /* ── 목차 ── */
  function renderOutline(gs) {
    const box = $('outline'); if (!st.outline || !st.map) return;
    const keepScroll = box.scrollTop;
    let h = `<div class="ohead"><b>목차</b><button data-o="open">모두 펴기</button><button data-o="shut">모두 접기</button></div>`;
    const dim = filterDim();
    const row = (id, d) => {
      const n = N(id); if (!n) return '';
      const kids = n.k.length, root = id === st.map.root;
      let r = `<div class="orow${st.sel.has(id) ? ' sel' : ''}${dim && dim.has(id) ? ' dim' : ''}${gs && gs.all.has(id) ? ' gapo' : ''}" data-oid="${id}" style="padding-left:${4 + d * 22}px">`;
      r += kids ? `<button class="chev${n.c ? ' shut' : ''}" data-c="${id}">${icon('fold')}</button>` : '<span style="flex:0 0 40px"></span>';
      r += `<div class="tx d${Math.min(d, 2)}">${(n.b || []).map((k) => BADGE[k] ? `<span class="bdg ${k}">${BADGE[k].g}</span>` : '').join('')}${esc(n.t || ' ')}${n.s ? ' <small style="color:#B09250">' + esc(chipText(n.s)) + '</small>' : ''}${n.note ? ' <small style="color:#8a8178">📝</small>' : ''}</div>`;
      if (!root && editable()) r += `<button class="mv" data-up="${id}" title="위로">${icon('up')}</button><button class="mv" data-dn="${id}" title="아래로">${icon('down')}</button>`;
      r += '</div>';
      if (!n.c) for (const k of n.k) r += row(k, d + 1);
      return r;
    };
    h += row(st.map.root, 0);
    if (st.map.floats.length) { h += '<div class="ohead"><b>떠 있는 칸</b></div>'; for (const f of st.map.floats) h += row(f, 0); }
    box.innerHTML = h; box.scrollTop = keepScroll;
    const sr = box.querySelector('.orow.sel'); if (sr && st.outlineScroll) { sr.scrollIntoView({ block: 'nearest' }); st.outlineScroll = false; }
  }
  let oTap = { id: null, t: 0 };
  $('outline').addEventListener('click', (e) => {
    const t = e.target;
    const o = t.closest('[data-o]'); if (o) { const open = o.dataset.o === 'open'; change(() => { for (const id in st.map.nodes) { const n = st.map.nodes[id]; if (n.k.length && id !== st.map.root) n.c = !open; } }); return; }
    const c = t.closest('[data-c]'); if (c) { const n = N(c.dataset.c); change(() => { n.c = !n.c; }); return; }
    const up = t.closest('[data-up]'), dn = t.closest('[data-dn]');
    if (up || dn) { const id = (up || dn).dataset.up || (up || dn).dataset.dn; moveSibling(id, up ? -1 : 1); return; }
    const r = t.closest('[data-oid]'); if (!r || t.closest('input')) return;
    const id = r.dataset.oid;
    if (oTap.id === id && Date.now() - oTap.t < 400 && editable()) { oTap = { id: null, t: 0 }; return outlineEdit(r, id); }
    oTap = { id, t: Date.now() };
    select(id);
  });
  function outlineEdit(row, id) {
    const tx = row.querySelector('.tx'), n = N(id);
    tx.innerHTML = `<input type="text" value="${esc(n.t)}">`; const inp = tx.querySelector('input'); inp.focus(); inp.select();
    let done = false;
    const fin = (ok) => { if (done) return; done = true; const v = inp.value.trim(); if (ok && v && v !== n.t) change(() => { n.t = v; }); else render(); };
    inp.onkeydown = (e) => { if (e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); fin(true); } if (e.key === 'Escape') fin(false); };
    inp.onblur = () => fin(true);
  }
  function moveSibling(id, dir) {
    const n = N(id); const arr = n.p ? N(n.p).k : st.map.floats; const i = arr.indexOf(id), j = i + dir;
    if (j < 0 || j >= arr.length) return;
    change(() => { arr.splice(i, 1); arr.splice(j, 0, id); });
    st.sel = new Set([id]); st.primary = id; st.outlineScroll = true; render();
  }

  /* ── 빠른 입력 + 말 ── */
  function toggleQuick(on) {
    st.quick = on == null ? !st.quick : on; $('quick').classList.toggle('hide', !st.quick);
    if (st.quick) { if (!st.primary) select(st.map.root, { noFocus: true }); updQuickTo(); setTimeout(() => $('qIn').focus(), 30); } else stopVoice();
    updBar();
  }
  function updQuickTo() { const n = N(st.primary) || N(st.map.root); $('qTo').textContent = '→ ' + short(n.t); }
  $('qIn').addEventListener('keydown', (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter') { e.preventDefault(); quickAdd($('qIn').value); }
    if (e.key === 'Escape') toggleQuick(false);
  });
  function quickAdd(v) {
    v = String(v || '').trim(); if (!v) return;
    if (!editable()) { st.readOnly = false; }
    const pid = N(st.primary) ? st.primary : st.map.root;
    addChild(pid, v, { keepSel: true });
    $('qIn').value = ''; updQuickTo();
    const nid = N(pid).k[N(pid).k.length - 1]; if (prefs.autoFocus) focusNode(nid);
  }
  $('qX').onclick = () => toggleQuick(false);
  let rec = null;
  function stopVoice() { if (rec) { const r = rec; rec = null; try { r.stop(); } catch {} } $('qMic').classList.remove('rec'); }
  $('qMic').onclick = () => {
    if (rec) return stopVoice();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast('이 브라우저는 말 넣기를 못 해요 — 키보드의 마이크 단추를 쓰세요');
    const r = new SR(); r.lang = 'ko-KR'; r.interimResults = true; r.continuous = false; rec = r;
    $('qMic').classList.add('rec');
    r.onresult = (ev) => {
      let fin = '', mid = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) { const t = ev.results[i][0].transcript; if (ev.results[i].isFinal) fin += t; else mid += t; }
      $('qIn').value = (fin || mid).trim();
      if (fin && prefs.voiceAdd) quickAdd(fin);
    };
    r.onerror = (ev) => { toast(ev.error === 'not-allowed' ? '마이크 허락이 필요해요 (https 주소에서만 돼요)' : '말 넣기 멈춤 — ' + ev.error); stopVoice(); };
    r.onend = () => { if (rec === r) { try { r.start(); } catch { stopVoice(); } } };   // 끊길 때까지 계속 듣기
    try { r.start(); toast('듣는 중 — 말하면 칸이 생겨요(마이크 다시 누르면 멈춤)'); } catch (e) { stopVoice(); }
  };

  /* ── 「왜」 줄 · 빈틈 보기 — 큰 갈래 「이걸 위해서」가 성립하는지 보기
     - 왜 줄 = 고른 칸에서 가운데까지 길을 거꾸로 읽어 「(큰 갈래)를 위해서 → (그 칸)」 · ★·전략 칩 칸은 늘, 나머지는 더보기 「왜 줄 늘 보이기」
     - 빈틈 = ① 큰 갈래에 안 붙은(떠 있는) ★·전략 칸 = 당위성 빈칸 ② 하위 1개 이하 큰 갈래 ③ ☆ 칸 ④ 메모 없는 ★ 칸 ── */
  const one = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const cut = (s, n) => { s = one(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  function eulReul(w) {   // 받침 있으면 「을」, 없으면 「를」
    const c = one(w).replace(/[^가-힣0-9A-Za-z]+$/, '').slice(-1); if (!c) return '를';
    const k = c.charCodeAt(0);
    if (k >= 0xAC00 && k <= 0xD7A3) return (k - 0xAC00) % 28 ? '을' : '를';
    if (/[0-9]/.test(c)) return '013678'.includes(c) ? '을' : '를';
    return /[lmnLMN]/.test(c) ? '을' : '를';
  }
  const isStarry = (n) => !!(n && (n.s || (n.b || []).includes('star')));
  function whyInfo(id) {
    const n = N(id); if (!n) return null;
    const chain = []; let x = n, guard = 0; while (x && guard++ < 500) { chain.unshift(x.id); x = x.p ? N(x.p) : null; }
    if (chain[0] === st.map.root) {
      if (chain.length < 2) return null;   // 가운데 칸
      const root = N(chain[0]).t, branch = N(chain[1]).t;
      const text = chain.length === 2 ? `${one(root)}${eulReul(root)} 위해서 → ${one(branch)}` : `${one(branch)}${eulReul(branch)} 위해서 → ` + chain.slice(2).map((i) => one(N(i).t)).join(' → ');
      return { ok: true, root, branch, mids: chain.slice(2, -1).map((i) => N(i).t), self: n.t, depth: chain.length - 1, text };
    }
    return { ok: false, float: N(chain[0]).t, self: n.t, top: chain[0], text: `큰 갈래에 안 붙음 → ${one(n.t)} · 무엇을 위해서인지 빈칸` };
  }
  function renderWhy() {
    const el = $('why'); if (!el) return;
    const id = st.primary, n = st.map && !st.present && id && N(id);
    const w = n ? whyInfo(id) : null;
    const show = !!(w && (prefs.whyAll || isStarry(n)));
    el.style.display = show ? 'block' : 'none'; document.body.classList.toggle('whyon', show);
    if (!show) { el.innerHTML = ''; return; }
    el.classList.toggle('gap', !w.ok); el.classList.toggle('nosel', $('nbar').classList.contains('hide'));
    const q = (t) => '「' + esc(cut(t, 18)) + '」';
    if (!w.ok) { el.innerHTML = `<b>⚠ 큰 갈래에 안 붙음</b><span class="ar">→</span>${esc(cut(w.self, 20))} <span class="rt">· 무엇을 위해서인지 빈칸${w.top !== id ? ' (떠 있는 「' + esc(cut(w.float, 10)) + '」 밑)' : ''}</span>`; return; }
    if (w.depth === 1) { el.innerHTML = `${q(w.root)}${eulReul(w.root)} 위해서<span class="ar">→</span><b>${esc(cut(w.self, 22))}</b>`; return; }
    const mids = w.mids.length > 2 ? [w.mids[0], '…', w.mids[w.mids.length - 1]] : w.mids;
    el.innerHTML = `<span class="rt">${esc(cut(w.root, 10))} ›</span> ${q(w.branch)}${eulReul(w.branch)} 위해서<span class="ar">→</span>` + mids.map((m) => (m === '…' ? '…' : esc(cut(m, 12))) + '<span class="ar">→</span>').join('') + `<b>${esc(cut(w.self, 22))}</b>`;
  }
  function treeOrder() { const out = []; const walk = (id) => { const n = N(id); if (!n) return; out.push(id); n.k.forEach(walk); }; walk(st.map.root); st.map.floats.forEach(walk); return out; }
  function gapScan() {
    const m = st.map, order = treeOrder(), has = (id, k) => (N(id).b || []).includes(k);
    const fl = new Set(); m.floats.forEach((f) => { if (N(f)) { fl.add(f); descendants(f).forEach((d) => fl.add(d)); } });
    const groups = [
      { k: 'float', t: '① 당위성 빈칸 — 큰 갈래에 안 붙은 ★·전략 칸', ids: order.filter((id) => fl.has(id) && isStarry(N(id))) },
      { k: 'thin', t: '② 하위가 1개 이하인 큰 갈래', ids: N(m.root).k.filter((id) => N(id) && N(id).k.length <= 1) },
      { k: 'new', t: '③ ☆ 새 도구 후보 칸', ids: order.filter((id) => has(id, 'new')) },
      { k: 'nonote', t: '④ 메모 없는 ★ 칸', ids: order.filter((id) => has(id, 'star') && !one(N(id).note)) },
    ];
    const all = new Set(); groups.forEach((g) => g.ids.forEach((id) => all.add(id)));
    return { groups, all };
  }
  function renderGap(gs) {
    const p = $('gapP'); if (!p) return;
    const on = !!(gs && st.gap && st.map && !st.present);
    document.body.classList.toggle('gapon', on);
    if (!on) { p.style.display = 'none'; p.innerHTML = ''; document.body.style.setProperty('--gp', '0px'); return; }
    const keep = p.scrollTop, bd = (n) => (n.b || []).filter((k) => BADGE[k]).map((k) => BADGE[k].g).join('');
    let h = `<div class="gh">빈틈 ${gs.all.size}칸<button data-gx title="빈틈 보기 끄기">✕</button></div>`;
    for (const g of gs.groups) {
      h += `<div class="gg">${esc(g.t)} <small>${g.ids.length}개</small></div><div class="gl">`;
      h += g.ids.length ? g.ids.map((id) => { const n = N(id); return `<button data-gid="${id}">${esc(bd(n))}${bd(n) ? ' ' : ''}${esc(cut(n.t, 16))}${g.k === 'thin' ? ' · 하위 ' + n.k.length : ''}</button>`; }).join('') : '<span class="g0">없음</span>';
      h += '</div>';
    }
    const dock = st.outline && matchMedia('(max-width:1000px)').matches;   // 좁은 화면에서 목차가 아래 판이면 지도 위에 덮지 않고 지도와 목차 사이로
    if (dock && p.parentNode !== $('main')) $('main').insertBefore(p, $('outline'));
    if (!dock && p.parentNode !== $('stageWrap')) $('stageWrap').appendChild(p);
    p.classList.toggle('dock', dock);
    p.innerHTML = h; p.style.display = 'block'; p.scrollTop = keep;
    document.body.style.setProperty('--gp', dock ? '0px' : p.offsetHeight + 'px');
  }
  function toggleGap(on) {
    if (!st.map) return;
    st.gap = on == null ? !st.gap : !!on;
    render();
    if (st.gap) { const gs = gapScan(); toast(gs.all.size ? `빈틈 ${gs.all.size}칸 — 빨간 테두리` : '빈틈 없음'); }
    return st.gap;
  }
  $('gapP').addEventListener('click', (e) => {
    if (e.target.closest('[data-gx]')) return toggleGap(false);
    const b = e.target.closest('[data-gid]'); if (!b) return;
    const id = b.dataset.gid; if (!N(id)) return;
    let p = N(id).p, opened = false; while (p) { const pn = N(p); if (pn.c) { pn.c = false; opened = true; } p = pn.p; }   // 접힌 가지 속이면 펴서 보이게
    if (opened) afterChange();
    select(id);
  });

  function subtreeBounds(id) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const d of [id, ...descendants(id)]) { const b = st.L.box[d]; if (!b || b.x == null) continue; minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2); minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2); }
    return { minX, minY, maxX, maxY };
  }

  /* ── 전략 열기 = 공개 세금계산기 전략 탭(새 창) ── */
  function openStrat(k) {
    const u = stratUrl(k);
    if (!u) { toast('「' + (S[k] ? S[k].t : k) + '」 — 공개 세금계산기에 없는 전략이라 칩 글자만 있어요'); return; }
    saveNow();
    const w = window.open(u, '_blank', 'noopener');
    if (!w) toast('새 창이 막혔어요 — 브라우저의 팝업 허용을 켜 주세요');
  }

  /* ── 발표 모드 ── */
  function presentStart() {
    if (!st.map) return; endEdit(true);
    st.present = { i: 0 }; st.sel.clear(); st.primary = null; document.body.classList.add('present');
    try { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); } catch {}
    presentShow();
  }
  function presentShow() {
    const kids = N(st.map.root).k, i = st.present.i, total = kids.length + 1;
    $('pPos').textContent = i === 0 ? '전체 가지' : i <= kids.length ? `${i} / ${kids.length} · ${short(N(kids[i - 1]).t)}` : '모두 펼침';
    render();
    if (i >= 1 && i <= kids.length) { const b = subtreeBounds(kids[i - 1]); const rb = st.L.box[st.map.root]; fitBounds({ minX: Math.min(b.minX, rb.x - rb.w / 2), maxX: Math.max(b.maxX, rb.x + rb.w / 2), minY: Math.min(b.minY, rb.y - rb.h / 2), maxY: Math.max(b.maxY, rb.y + rb.h / 2) }, 50, true); }
    else fitAll(true);
    void total;
  }
  function presentGo(d) { const n = N(st.map.root).k.length; st.present.i = Math.max(0, Math.min(n + 1, st.present.i + d)); presentShow(); }
  function presentEnd() { st.present = null; document.body.classList.remove('present'); try { if (document.fullscreenElement) document.exitFullscreen(); } catch {} render(); setTimeout(() => fitAll(true), 60); }
  $('pPrev').onclick = () => presentGo(-1); $('pNext').onclick = () => presentGo(1); $('pX').onclick = presentEnd;

  /* ── 내보내기 (모두 이 기기 브라우저 안에서 만들어 내려받기) ── */
  function exportSvg(o) {
    o = o || {};
    const L = layout(st.map, { fontScale: 1 }); const T = L.T, bd = L.bounds, pad = o.thumb ? 30 : 60;
    const x0 = bd.minX - pad, y0 = bd.minY - pad, w = Math.ceil(bd.maxX - bd.minX + pad * 2), h = Math.ceil(bd.maxY - bd.minY + pad * 2 + (o.thumb ? 0 : 40));
    const title = o.thumb ? '' : `<text x="${x0 + 24}" y="${y0 + h - 22}" font-size="16" fill="${T.dark ? '#9aa0ab' : '#8a8178'}">${esc(st.map.title)} · ${new Date().toLocaleDateString('ko-KR')}</text>`;
    const mk = o.thumb ? 'tA' : 'xA';
    const sz = o.thumb ? 'width="360" height="200"' : `width="${w}" height="${h}"`;
    const svg = `<svg xmlns="${NS}" ${sz} viewBox="${x0} ${y0} ${w} ${h}" preserveAspectRatio="xMidYMid meet" font-family="${FONT.replace(/"/g, "'")}"><defs>${o.css ? '<style>' + o.css + '</style>' : ''}${markerDef(mk, T.link)}</defs><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${T.bg}"/>${renderSvg(st.map, L, { mk })}${title}</svg>`;
    return { svg, w, h };
  }
  function outlineText(md) {
    const lines = [];
    if (md) { lines.push('# ' + st.map.title); lines.push(''); }
    const bd = (n) => (n.b || []).map((k) => BADGE[k] ? BADGE[k].g : '').join('') + ((n.b || []).length ? ' ' : '');
    const walk = (id, d) => {
      const n = N(id); if (!n) return;
      const t = bd(n) + String(n.t).replace(/\n/g, ' ') + (n.s ? ` (${S[n.s] ? S[n.s].t : n.s})` : '');
      lines.push(md ? (d === 0 ? '## ' + t : '  '.repeat(d - 1) + '- ' + t) : '\t'.repeat(d) + t);
      if (n.note) lines.push(md ? '  '.repeat(Math.max(0, d - 1)) + (d ? '  ' : '') + '> ' + n.note.replace(/\n/g, ' / ') : '\t'.repeat(d + 1) + '(메모) ' + n.note.replace(/\n/g, ' / '));
      for (const k of n.k) walk(k, d + 1);
    };
    walk(st.map.root, 0);
    for (const f of st.map.floats) { lines.push(''); walk(f, md ? 1 : 0); }
    if (st.map.links.length) { lines.push('', md ? '## 교차 연결' : '[교차 연결]'); for (const l of st.map.links) if (N(l.a) && N(l.b)) lines.push((md ? '- ' : '') + N(l.a).t.replace(/\n/g, ' ') + ' → ' + N(l.b).t.replace(/\n/g, ' ') + (l.t ? ' (' + l.t + ')' : '')); }
    return lines.join('\n') + '\n';
  }
  /* 그림 안 글꼴 = 이 앱 글꼴 파일(fonts/)을 그림 속에 넣음(그림으로 바꿀 때 바깥 글꼴을 못 불러서) */
  let fontCssP = null;
  function fontCss() {
    if (!fontCssP) fontCssP = Promise.all([400, 700].map(async (w) => {
      const b = await (await fetch('fonts/Freesentation-' + w + '.woff2')).blob();
      const u = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
      return `@font-face{font-family:'Freesentation';font-weight:${w};src:url(${u}) format('woff2')}`;
    })).then((L) => L.join('')).catch(() => { fontCssP = null; return ''; });
    return fontCssP;
  }
  function svgToCanvas(x, sc) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = Math.round(x.w * sc); c.height = Math.round(x.h * sc); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(sc, sc); g.drawImage(img, 0, 0, x.w, x.h); res(c); };
      img.onerror = () => rej(new Error('그림 실패'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x.svg);
    });
  }
  const toBlob = (c, type, q) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('그림 실패'))), type, q));
  async function mapImage() { const x = exportSvg({ css: await fontCss() }); return { x, c: await svgToCanvas(x, Math.min(2, 8000 / Math.max(x.w, x.h))) }; }
  async function pngBlob() { return toBlob((await mapImage()).c, 'image/png'); }
  /* PDF = A3 가로 한 장(1190.55 × 841.89pt) 가운데에 지도 그림(JPEG) — 라이브러리 없이 직접 씀 */
  async function pdfBlob() {
    const { x, c } = await mapImage();
    const jpg = new Uint8Array(await (await toBlob(c, 'image/jpeg', 0.92)).arrayBuffer());
    const W = 1190.55, Hh = 841.89, M = 28, k = Math.min((W - 2 * M) / x.w, (Hh - 2 * M) / x.h), dw = x.w * k, dh = x.h * k, dx = (W - dw) / 2, dy = (Hh - dh) / 2;
    const f = (v) => v.toFixed(2);
    const hexTitle = 'FEFF' + Array.from(String(st.map.title || '마인드맵')).map((ch) => { const cp = ch.codePointAt(0); return cp > 0xFFFF ? '' : cp.toString(16).toUpperCase().padStart(4, '0'); }).join('');
    const content = `q ${f(dw)} 0 0 ${f(dh)} ${f(dx)} ${f(dy)} cm /Im0 Do Q`;
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const put = (p) => { const b = typeof p === 'string' ? enc.encode(p) : p; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; put(n + ' 0 obj\n'); body(); put('\nendobj\n'); };
    put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => put('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
    obj(3, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${Hh}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
    obj(4, () => { put(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); put(jpg); put('\nendstream'); });
    obj(5, () => put(`<< /Length ${enc.encode(content).length} >>\nstream\n${content}\nendstream`));
    obj(6, () => put(`<< /Title <${hexTitle}> /Producer (mindmap) >>`));
    const xref = len;
    put('xref\n0 7\n0000000000 65535 f \n' + [1, 2, 3, 4, 5, 6].map((n) => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join(''));
    put(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  function stamp() { const d = new Date(), p = (v) => String(v).padStart(2, '0'); return String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()); }
  const fileBase = () => (String(st.map.title || '마인드맵').replace(/[\\/:*?"<>|\n\r\t]+/g, ' ').trim().slice(0, 60) || '마인드맵') + '_' + stamp();
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    st.lastDownload = name;
    return name;
  }
  async function doExport(fmt) {
    await saveNow();
    const base = fileBase();
    if (fmt === 'md') return download(new Blob([outlineText(true)], { type: 'text/markdown;charset=utf-8' }), base + '.md');
    if (fmt === 'txt') return download(new Blob([outlineText(false)], { type: 'text/plain;charset=utf-8' }), base + '.txt');
    if (fmt === 'png') return download(await pngBlob(), base + '.png');
    if (fmt === 'pdf') return download(await pdfBlob(), base + '.pdf');
    throw new Error('모르는 꼴 ' + fmt);
  }
  function exportSheet() {
    const canShare = !!(navigator.share && navigator.canShare);
    let h = H('내보내기') + `<p class="hint">모두 이 기기 안에서 만들어 바로 내려받아요(어디에도 보내지 않음)</p><ul class="menu"><li data-f="png">그림 (PNG)<small>▸</small></li><li data-f="pdf">PDF (A3 가로 한 장)<small>▸</small></li><li data-f="md">개요 글 (마크다운)<small>▸</small></li><li data-f="txt">개요 글 (들여쓰기 텍스트)<small>▸</small></li><li data-f="copy">개요 글 복사<small>붙여넣기용</small></li>${canShare ? '<li data-f="share">공유 (그림 보내기)<small>기기 공유 창</small></li>' : ''}<li data-f="json">파일로 저장 (.json)<small>다시 열 수 있는 지도 파일</small></li></ul><div id="exOut" class="hint"></div>`;
    openSheet(h, (s) => s.querySelectorAll('li').forEach((li) => { li.onclick = async () => {
      const f = li.dataset.f, out = s.querySelector('#exOut');
      if (f === 'copy') { try { await navigator.clipboard.writeText(outlineText(true)); out.textContent = '복사했어요'; } catch (e) { out.textContent = '복사 못 함 — 마크다운 내보내기를 쓰세요'; } return; }
      if (f === 'share') return shareMap(out);
      if (f === 'json') { const n = await saveFile(); out.textContent = n ? '내려받았어요 · ' + n : ''; return; }
      out.innerHTML = '<span class="spin dk"></span> 만드는 중…';
      try { const n = await doExport(f); out.textContent = '내려받았어요 · ' + n; }
      catch (e) { out.textContent = '못 만들었어요 — ' + e.message; }
    }; }));
  }
  async function shareMap(out) {
    try {
      const b = await pngBlob(); const file = new File([b], fileBase() + '.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: st.map.title }); if (out) out.textContent = '공유 창을 열었어요'; }
      else { download(b, file.name); if (out) out.textContent = '공유 창이 없는 브라우저라 그림으로 받았어요'; }
    } catch (e) { if (out) out.textContent = '공유 못 함 — ' + e.message; }
  }

  /* ── 파일로 저장 · 파일 열기 (.json) ── */
  async function saveFile(m) {
    m = m || st.map; if (!m) return null;
    if (m === st.map) await saveNow();
    const out = JSON.parse(JSON.stringify(m)); delete out.client;
    const body = JSON.stringify({ app: 'mindmap', format: 1, exported: now(), map: out }, null, 1);
    const nm = (String(m.title || '마인드맵').replace(/[\\/:*?"<>|\n\r\t]+/g, ' ').trim().slice(0, 60) || '마인드맵') + '_' + stamp() + '.json';
    download(new Blob([body], { type: 'application/json' }), nm);
    toast('지도 파일을 내려받았어요 — 「파일 열기」로 다시 열 수 있어요');
    return nm;
  }
  function pickFile() { const f = $('fileIn'); f.value = ''; f.click(); }
  function cleanMap(j) {   /* 파일 → 지도 (모양 점검 · 모르는 칸 정리) */
    const m = j && j.map && j.map.nodes ? j.map : j;
    if (!m || typeof m !== 'object' || !m.nodes || typeof m.nodes !== 'object' || !m.root || !m.nodes[m.root]) throw new Error('마인드맵 파일이 아니에요');
    const nodes = {};
    for (const id in m.nodes) { const n = m.nodes[id]; if (!n || typeof n !== 'object') continue; nodes[id] = Object.assign({}, n, { id, t: String(n.t == null ? '' : n.t), p: n.p || null, k: Array.isArray(n.k) ? n.k.filter((x) => m.nodes[x]) : [] }); delete nodes[id].ai; }
    const out = { id: /^m[a-z0-9]+$/i.test(String(m.id || '')) ? String(m.id) : uid('m'), title: String(m.title || '가져온 지도'), style: THEMES[m.style] ? m.style : 'ink', layout: m.layout === 'free' ? 'free' : 'auto',
      created: m.created || now(), updated: m.updated || now(), root: m.root, nodes, floats: (Array.isArray(m.floats) ? m.floats : []).filter((x) => nodes[x]), links: (Array.isArray(m.links) ? m.links : []).filter((l) => l && nodes[l.a] && nodes[l.b]) };
    if (m.tpl) out.tpl = String(m.tpl);
    return out;
  }
  async function openFileText(text) {
    let m;
    try { m = cleanMap(JSON.parse(text)); } catch (e) { toast('못 열었어요 — ' + (e instanceof SyntaxError ? 'JSON 파일이 아니에요' : e.message)); return null; }
    const had = LS.getItem('mm:' + m.id);
    if (had) { let same = false; try { same = JSON.stringify(cleanMap(JSON.parse(had)).nodes) === JSON.stringify(m.nodes); } catch (e) {} if (!same) { m.id = uid('m'); m.title = m.title + ' (파일)'; } }
    st.map = m; st.undo = []; st.redo = []; saveLocal();
    await openMap(m.id, m); saveNow();
    toast('파일에서 열었어요 · ' + Object.keys(m.nodes).length + '칸' + (had ? '' : ' · 이 기기 목록에 넣음'));
    return m.id;
  }
  $('fileIn').addEventListener('change', async (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; if (st.map) { endEdit(true); await saveNow(); } openFileText(await f.text()); });

  /* ── 이름 ── */
  function titleSheet() {
    openSheet(H('지도 이름') + `<label class="f">지도 이름</label><input type="text" id="tN" value="${esc(st.map.title)}"><div class="row"><button class="btn p" id="tOk">저장</button></div>`, (s) => {
      const i = s.querySelector('#tN'); setTimeout(() => i.focus(), 50);
      i.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); s.querySelector('#tOk').click(); } };
      s.querySelector('#tOk').onclick = () => { const t = i.value.trim() || st.map.title; closeSheet(); change(() => { st.map.title = t; }); };
    });
  }
  function aboutSheet() {
    openSheet(H('이 앱에 대해') + `<p style="font-size:17px;line-height:1.6;margin:4px 0 10px">생각을 칸으로 펼치는 마인드맵이에요. 지도는 이 기기 브라우저 안에만 저장되고 어디에도 보내지 않아요. 다른 기기로 옮기거나 오래 보관하려면 「파일로 저장」을 쓰세요(브라우저 기록을 지우면 이 기기 지도도 지워져요).</p><div class="hint" style="font-size:15px;line-height:1.6">${$('pubFoot').innerHTML}</div>`);
  }
  function menuSheet() {
    openSheet(H('메뉴') + `<ul class="menu"><li data-a="list">지도 목록</li><li data-a="new">새 지도</li><li data-a="fopen">파일 열기 (.json)</li><li data-a="fsave">파일로 저장 (.json)</li><li data-a="export">내보내기 (그림, PDF, 개요 글)</li><li data-a="present">발표 모드</li><li data-a="about">이 앱에 대해 · 고지</li></ul>`, (s) => s.querySelectorAll('li').forEach((li) => { li.onclick = () => {
      const a = li.dataset.a; closeSheet();
      if (a === 'list') goList(); if (a === 'new') newSheet(); if (a === 'fopen') pickFile(); if (a === 'fsave') saveFile(); if (a === 'export') exportSheet(); if (a === 'present') presentStart(); if (a === 'about') aboutSheet();
    }; }));
  }

  /* ── 토스트 ── */
  function toast(msg, act, fn) {
    const t = $('toast'); t.innerHTML = '<span>' + esc(msg) + '</span>'; if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = () => { hideToast(); fn(); }; t.append(b); }
    t.style.display = 'flex'; clearTimeout(toast.t); toast.t = setTimeout(hideToast, act ? 6000 : 2600);
  }
  function hideToast() { $('toast').style.display = 'none'; }

  /* ── 지도 목록 (이 기기 localStorage) ── */
  let TPL = null;
  async function templates() { if (TPL) return TPL; try { TPL = (await fetch('templates.json').then((r) => r.json())).list; } catch (e) { TPL = [{ key: 'blank', name: '빈 지도', desc: '', root: { t: '가운데 주제' } }]; } return TPL; }
  function localMaps() { const out = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (/^mm:m/.test(k)) { try { const m = JSON.parse(LS.getItem(k)); if (m && m.id) out.push(m); } catch {} } } return out; }
  async function goList() {
    if (st.map) { endEdit(true); await saveNow(); }
    st.map = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (st.gap) { st.gap = false; renderGap(null); } renderWhy();
    if (st.quick) toggleQuick(false);
    $('list').style.display = 'block'; document.title = '마인드맵';
    const g = $('lgrid');
    const list = localMaps().map((m) => ({ id: m.id, title: m.title, updated: m.updated, created: m.created, nodes: Object.keys(m.nodes || {}).length, thumb: LS.getItem('mmt:' + m.id) }));
    const srt = $('lSort').value;
    list.sort((a, b) => srt === 'name' ? String(a.title).localeCompare(String(b.title), 'ko') : srt === 'new' ? String(b.created || '').localeCompare(String(a.created || '')) : String(b.updated || '').localeCompare(String(a.updated || '')));
    if (!list.length) { g.innerHTML = `<div class="lempty">아직 지도가 없어요<br>오른쪽 아래 [새 지도] 를 눌러 생각을 펼쳐 보세요<br><small>지도 파일(.json)이 있으면 위 📂 로 열 수 있어요</small></div>`; return; }
    g.innerHTML = list.map((m) => {
      const d = new Date(m.updated || m.created || Date.now());
      const th = m.thumb && /^<svg[\s>]/.test(m.thumb) ? `<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(m.thumb)}">` : '<span class="hint">미리보기 없음</span>';
      return `<div class="mcard" data-id="${esc(m.id)}"><div class="th">${th}</div><div class="inf"><b>${esc(m.title || '이름 없음')}</b><small>${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}. ${hhmm(d)} · ${m.nodes || 0}칸</small></div><button class="more" data-m="${esc(m.id)}" title="더보기">${icon('more')}</button></div>`;
    }).join('');
  }
  $('lSort').onchange = goList;
  $('lOpen').onclick = pickFile;
  $('lInfo').onclick = aboutSheet;
  $('lgrid').addEventListener('click', (e) => {
    const m = e.target.closest('[data-m]'); if (m) { e.stopPropagation(); return cardMenu(m.dataset.m); }
    const c = e.target.closest('[data-id]'); if (c) openMap(c.dataset.id);
  });
  function cardMenu(id) {
    openSheet(H('지도') + `<ul class="menu"><li data-a="open">열기</li><li data-a="dup">복제</li><li data-a="file">파일로 저장 (.json)</li><li data-a="del">지우기<small>이 기기에서 · 되살릴 수 없음</small></li></ul>`, (s) => s.querySelectorAll('li').forEach((li) => { li.onclick = async () => {
      const a = li.dataset.a; closeSheet();
      if (a === 'open') return openMap(id);
      if (a === 'file') { const m = await loadMap(id); if (m) saveFile(m); return; }
      if (a === 'dup') { const m = await loadMap(id); if (!m) return; const c = JSON.parse(JSON.stringify(m)); c.id = uid('m'); c.title = m.title + ' 사본'; c.created = c.updated = now(); delete c.savedAt; lsSet('mm:' + c.id, JSON.stringify(c)); const t = LS.getItem('mmt:' + id); if (t) lsSet('mmt:' + c.id, t); return goList(); }
      if (a === 'del') { if (!confirm('이 지도를 지울까요?\n이 기기에서 지우면 되살릴 수 없어요 (먼저 「파일로 저장」해 두면 다시 열 수 있어요)')) return; ['mm:', 'mmt:', 'mmv:'].forEach((p) => LS.removeItem(p + id)); return goList(); }
    }; }));
  }
  $('fab').onclick = () => newSheet();
  async function newSheet() {
    const tpl = await templates();
    let pick = 'blank';
    const card = (k, n, d) => `<button class="tcard${pick === k ? ' on' : ''}" data-k="${k}"><b>${n}</b><small>${d}</small></button>`;
    let h = H('새 지도') + `<label class="f">주제 한 줄 (예 : 「올해 내가 바라는 것」, 「이사 갈까 말까」)</label><input type="text" id="nT" placeholder="생각할 주제"><label class="f">틀 고르기</label>`;
    let grp = null;
    for (const t of tpl) { if (t.grp !== grp) { h += (grp !== null ? '</div>' : '') + (t.grp ? `<p class="hint" style="margin:12px 2px 6px;font-weight:700">${esc(t.grp)}</p>` : '') + '<div class="tgrid">'; grp = t.grp; } h += card(t.key, esc(t.name), esc(t.desc || '')); }
    h += `</div><div class="row" style="margin-top:14px"><button class="btn p" id="nOk" style="flex:1">만들기</button></div><div id="nMsg" class="hint"></div>`;
    openSheet(h, (s) => {
      setTimeout(() => s.querySelector('#nT').focus(), 60);
      s.querySelectorAll('.tcard').forEach((b) => { b.onclick = () => { pick = b.dataset.k; s.querySelectorAll('.tcard').forEach((x) => x.classList.toggle('on', x === b)); }; });
      s.querySelector('#nT').onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); s.querySelector('#nOk').click(); } };
      s.querySelector('#nOk').onclick = async () => {
        const topic = s.querySelector('#nT').value.trim();
        const tp = tpl.find((t) => t.key === pick) || tpl[0];
        const m = mapFromTemplate(tp, topic || (tp.key === 'blank' ? '' : tp.name));
        if (!topic && tp.key === 'blank') { m.title = '새 생각'; m.nodes[m.root].t = '가운데 주제'; }
        if (m.floats.length) placeNewFloats(m);
        closeSheet();
        if (st.map) { endEdit(true); await saveNow(); }
        st.map = m; st.undo = []; st.redo = []; saveLocal();
        await openMap(m.id, m);
        saveNow();
        if (pick === 'blank') { select(m.root, { noFocus: true }); startEdit(m.root); }
      };
    });
  }
  async function loadMap(id) {
    try { return JSON.parse(LS.getItem('mm:' + id) || 'null'); } catch { return null; }
  }
  async function openMap(id, given) {
    const m = given || await loadMap(id);
    if (!m) { toast('지도를 못 찾았어요'); return goList(); }
    m.floats = m.floats || []; m.links = m.links || []; delete m.client;
    st.map = m; st.sel.clear(); st.primary = null; st.selLink = null; st.filter = null; if (!given) { st.undo = []; st.redo = []; }
    $('list').style.display = 'none';
    if (location.hash !== '#' + m.id) history.replaceState(null, '', '#' + m.id);
    render(); fitAll(false);
    setSave(m.savedAt ? '저장됨 · 이 기기' : '아직 저장 안 됨');
    if (!m.savedAt) scheduleSave();
  }
  window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id && (!st.map || st.map.id !== id)) openMap(id); });
  window.addEventListener('resize', () => { if (st.editing) placeEditor(); if (st.gap && st.map) render(); });   // 빈틈 판 자리(지도 위 / 목차 사이) 다시 정함
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && st.map) saveNow(); });
  window.addEventListener('pagehide', () => { if (st.map) saveLocal(); });

  /* 시험·점검용 (헤드리스 시험이 부름) */
  window.MM = { st, select, whyInfo, renderWhy, gapScan, toggleGap, eulReul, addChild, addSibling, addLink, undo, redo, change, render, fitAll, saveNow, exportSvg, doExport, outlineText, openMap, goList, newSheet, presentStart, presentGo, presentEnd, moveSibling, toggleQuick, quickAdd, styleSheet, layout, N, templates, mapFromTemplate, placeNewFloats, blankMap, addTree, closeSheet, deleteSel, startEdit, endEdit, saveFile, openFileText, cleanMap, pdfBlob, pngBlob, readVers, openStrat, stratUrl, localMaps };

  /* ── 시작 ── */
  (async () => {
    try { await document.fonts.ready; } catch {}
    /* 2026-12-12 — ?view=<이름> = maps/<이름>.json 을 보기 전용으로 · 고치려면 더보기 ▸ 파일로 저장 뒤 파일 열기 */
    const vw = new URLSearchParams(location.search).get('view');
    if (vw && /^[a-z0-9-]+$/.test(vw)) {
      try { const r = await fetch('maps/' + vw + '.json', { cache: 'no-cache' }); const m = cleanMap(await r.json()); st.viewOnly = true; st.readOnly = true; await openMap(m.id, m); setSave('보기 전용'); setTimeout(() => fitAll(false), 400); return; }
      catch (e) { toast('지도를 못 열었어요'); }
    }
    const id = location.hash.slice(1);
    if (id) openMap(id); else goList();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});   // 설치 앱 · 끊겨도 열림(자기 파일만 보관)
  })();
})();
