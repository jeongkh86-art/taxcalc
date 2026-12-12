/* 마인드맵 모양 10가지 (2026-12-10) — 지도 전체 스타일 시트
   node(depth, color) → { fill, stroke, text, shape: pill|rrect|text|underline|circle, sw }
   edge(depth, color) → { color, w } · bg = 바탕 · pal = 가지 색 차례 */
(function () {
  function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16)); }
  function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  const W = (arr) => (d) => arr[Math.min(d, arr.length - 1)];
  const T = {
    ink: { name: '잉크 & 금색', bg: '#FAF8F4', link: '#8a8178',
      pal: ['#B0703A', '#2F6F73', '#7A4E8C', '#B09250', '#3F6FB0', '#A8473A', '#4E7D3A', '#8C6A4F'],
      root: { fill: '#513528', stroke: '#513528', text: '#ffffff', shape: 'rrect' },
      node: (d, c) => d === 1 ? { fill: mix(c, '#ffffff', 0.84), stroke: c, text: '#241B14', shape: 'pill', sw: 2 } : { fill: '#ffffff', stroke: mix(c, '#ffffff', 0.45), text: '#241B14', shape: 'pill', sw: 1.5 },
      edge: (d, c) => ({ color: c, w: W([4.5, 4.5, 2.6, 1.8, 1.4])(d) }) },
    aqua: { name: '파랑 단색', bg: '#ffffff', link: '#7ba7c9',
      pal: ['#2b86c5'],
      root: { fill: '#1d5f91', stroke: '#1d5f91', text: '#ffffff', shape: 'pill' },
      node: (d) => d === 1 ? { fill: '#4fa6dc', stroke: '#3b94cc', text: '#0b2740', shape: 'pill', sw: 1 } : { fill: '#d4ebf9', stroke: '#a8d2ee', text: '#16364f', shape: 'pill', sw: 1 },
      edge: (d) => ({ color: '#2b86c5', w: W([5, 5, 2.4, 1.6])(d) }) },
    spring: { name: '연두 & 노랑', bg: '#ffffff', link: '#9ab07a',
      pal: ['#5aa02c'],
      root: { fill: '#8fd0f5', stroke: '#6fbbe6', text: '#12324a', shape: 'pill' },
      node: (d) => d === 1 ? { fill: '#bfe68a', stroke: '#9fd36a', text: '#203d09', shape: 'pill', sw: 1 } : { fill: '#fff3a6', stroke: '#f1dc6a', text: '#433900', shape: 'pill', sw: 1 },
      edge: (d) => ({ color: d <= 1 ? '#5aa02c' : '#e8c440', w: W([5, 5, 2.2, 1.6])(d) }) },
    lines: { name: '회색 선만', bg: '#ffffff', link: '#b0b0b0',
      pal: ['#9a9a9a'],
      root: { fill: 'none', stroke: 'none', text: '#1a1a1a', shape: 'text' },
      node: () => ({ fill: 'none', stroke: 'none', text: '#1f1f1f', shape: 'text' }),
      edge: () => ({ color: '#9a9a9a', w: 1.3 }) },
    grayBold: { name: '회색 굵은 선', bg: '#ffffff', link: '#a0a0a0',
      pal: ['#7d7d7d'],
      root: { fill: '#ffffff', stroke: '#2a2a2a', text: '#111111', shape: 'pill', sw: 2 },
      node: () => ({ fill: 'none', stroke: 'none', text: '#1f1f1f', shape: 'text' }),
      edge: (d) => ({ color: '#7d7d7d', w: W([8, 8, 3.5, 1.8])(d) }) },
    natural: { name: '밑줄 회색', bg: '#ffffff', link: '#9a9a9a',
      pal: ['#6f6f6f'],
      root: { fill: '#ffffff', stroke: '#333333', text: '#111111', shape: 'rrect', sw: 2 },
      node: () => ({ fill: 'none', stroke: '#6f6f6f', text: '#1f1f1f', shape: 'underline', sw: 1.4 }),
      edge: (d) => ({ color: '#6f6f6f', w: W([5, 5, 2.6, 1.4])(d) }) },
    pastel: { name: '파스텔', bg: '#FDF6E8', link: '#b9a98f',
      pal: ['#7f9fbf', '#d9788f', '#c9a23a', '#a57ccc', '#6fae8c', '#b97a6a', '#8ea6d8', '#d79a5a'],
      root: { fill: '#E6C9AE', stroke: '#d6b391', text: '#3d2a1c', shape: 'pill' },
      node: (d, c) => d === 1 ? { fill: mix(c, '#ffffff', 0.42), stroke: mix(c, '#ffffff', 0.2), text: '#2b2118', shape: 'pill', sw: 1 } : { fill: mix(c, '#ffffff', 0.66), stroke: mix(c, '#ffffff', 0.45), text: '#2b2118', shape: 'pill', sw: 1 },
      edge: (d, c) => ({ color: mix(c, '#000000', 0.12), w: W([5, 5, 2.4, 1.6])(d) }) },
    gold: { name: '금색', bg: '#FBF4D2', link: '#a08a40',
      pal: ['#6b5418'],
      root: { fill: '#F6E77F', stroke: '#d8bd2c', text: '#3a2e00', shape: 'pill', sw: 2 },
      node: (d) => d === 1 ? { fill: '#EED67C', stroke: '#d8b94a', text: '#3a2e00', shape: 'pill', sw: 1 } : { fill: '#D4A845', stroke: '#c2952f', text: '#2e2200', shape: 'pill', sw: 1 },
      edge: (d) => ({ color: '#6b5418', w: W([5, 5, 2.4, 1.6])(d) }) },
    circles: { name: '색 동그라미', bg: '#ffffff', link: '#b5b5b5',
      pal: ['#e8554e', '#f59d2a', '#f2cf3a', '#64b96a', '#26a69a', '#5b8def', '#a66fd8', '#e66fa5'],
      root: { fill: '#79b8f6', stroke: '#5a9fe6', text: '#0c2742', shape: 'circle' },
      node: (d, c) => ({ fill: mix(c, '#ffffff', d === 1 ? 0.35 : 0.6), stroke: 'none', text: '#1d1d1d', shape: 'circle' }),
      edge: (d, c) => ({ color: mix(c, '#ffffff', 0.15), w: W([7, 7, 4, 2.4])(d) }) },
    dark: { name: '어두운 바탕', bg: '#15171C', link: '#6b7280', dark: true,
      pal: ['#59d1ff', '#ff7aa8', '#ffd25a', '#8dff9a', '#c49bff', '#ff9e5a', '#5affd9', '#9fb7ff'],
      root: { fill: '#2E4BFF', stroke: '#2E4BFF', text: '#ffffff', shape: 'pill' },
      node: (d, c) => d === 1 ? { fill: '#22262f', stroke: c, text: '#f1f3f7', shape: 'pill', sw: 2 } : { fill: 'none', stroke: 'none', text: '#d3d7e0', shape: 'text' },
      edge: (d, c) => ({ color: c, w: W([4, 4, 2.2, 1.4])(d) }) },
  };
  window.MM_THEMES = T;
  window.MM_MIX = mix;
})();
