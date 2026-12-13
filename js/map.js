// Draws the transit map: zones, lines (ghost + coloured copy clipped to "now"), stations.
import { formatRange } from './model.js';

const NS = 'http://www.w3.org/2000/svg';
const ISRAEL_INK = '#3f9fd8';

const h = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) k === 'class' ? (n.className = v) : n.setAttribute(k, v);
  n.append(...kids.flat().filter((k) => k != null));
  return n;
};
const s = (tag, attrs = {}) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  return n;
};

// Rounded orthogonal-ish connector: vertical at x1 → curve → vertical at x2.
const bend = (x1, y1, x2, y2) => `M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;

export function linePaths(L, eras) {
  const ink = Object.fromEntries(eras.map((e) => [e.id, e.ink]));
  const st = Object.fromEntries(L.stations.map((x) => [x.id, x]));
  const { main, side, bom } = L.x;
  const r = L.row;
  const out = [];

  // Main line, one segment per zone so the colour changes like a transit line.
  const first = L.stations.find((x) => x.lane === 'main');
  const last = [...L.stations].reverse().find((x) => x.lane === 'main');
  for (const z of L.zones) {
    const y0 = Math.max(z.y0, first.y);
    const y1 = Math.min(z.y1, last.y);
    if (y1 <= y0) continue;
    out.push({ id: `main-${z.id}`, d: `M${main} ${y0} V${y1}`, color: ink[z.id], w: 8, dash: z.era.layout === 'compressed' });
  }

  // Israel (north) branches one row below the judah branch point, scatters below its last label.
  const isr = L.spans.israel;
  const LBL = 26; // half a label's height: lines pass above/below labels by this much
  out.push({ id: 'israel', d: `${bend(main, isr.y0 - r + LBL, side, isr.y0 - LBL)} V${isr.y1 + LBL + 6}`, color: ISRAEL_INK, w: 8 });
  for (const [i, [dx, dy]] of [[60, 34], [72, 70], [30, 96]].entries()) {
    out.push({ id: `scatter-${i}`, d: `M${side} ${isr.y1 + LBL + 6} q${dx * 0.2} ${dy * 0.6} ${dx} ${dy}`, color: ISRAEL_INK, w: 5, arrow: true, cls: 'scatter' });
  }

  // The gathering: scattered Israel comes back (dashed, from above) and rejoins the main line.
  const g = st['gathering-keys'];
  if (g) {
    out.push({ id: 'gather-in', d: `M${side} ${g.y - r + LBL} V${g.y}`, color: ISRAEL_INK, w: 4, dash: true });
    out.push({ id: 'gather-join', d: `M${side} ${g.y + LBL} V${g.y + r - LBL - 10} q0 10 -10 10 H${main + 10}`, color: ISRAEL_INK, w: 6, arrow: true });
  }

  // Babylon loop: leaves below the captivity label, returns above the return/Ezra labels.
  const bab = L.spans.babylon;
  const ret = st['return-537'];
  const out0 = bab.y0 + 40, back = bab.y1 - LBL;
  out.push({ id: 'babylon', d: `M${main} ${bab.y0} V${out0} H${side - 16} q16 0 16 16 V${back - 16} q0 16 -16 16 H${main + 10}`, color: ink.exile, w: 8, arrow: true });
  if (ret) out.push({ id: 'babylon-return', d: `M${side} ${ret.y - LBL} H${main + 10}`, color: ink.exile, w: 6, arrow: true });

  // Book of Mormon: branches left at Lehi, runs to Moroni, then a buried-record dashed line to 1827.
  const bm = L.spans.bom;
  const moroni = st.moroni;
  out.push({ id: 'bom', d: `${bend(main, bm.y0 + LBL - 8, bom, bm.y0 + r - LBL - 4)} V${moroni.y}`, color: ink.bom, w: 8 });
  out.push({ id: 'bom-buried', d: `M${bom} ${moroni.y} V${bm.y1 - r} C${bom} ${bm.y1 - r / 2} ${main} ${bm.y1 - r / 2} ${main} ${bm.y1}`, color: ink.bom, w: 4, dash: true });
  const mulek = st.mulek;
  if (mulek) out.push({ id: 'mulek', d: bend(main, mulek.y, bom, mulek.y + r * 1.4), color: ink.bom, w: 3, dash: true });

  return out;
}

const ROLE_LABEL = { prophet: '선지자', king: '왕', woman: '여성 인물', apostle: '사도', christ: '구주', leader: '지도자', event: '사건' };

export function renderMap(root, L, eras) {
  root.style.height = `${L.height}px`;
  root.style.setProperty('--main-x', `${L.x.main}px`);

  const zones = L.zones.map((z, i) => h('section', {
    class: `zone ${i % 2 ? 'zone-alt' : ''} zone-${z.era.layout}`, id: z.id, 'data-zone': z.id,
    style: `top:${z.y0}px;height:${z.y1 - z.y0}px;--ink:${z.era.ink}`, 'aria-label': z.era.name,
  },
  h('div', { class: 'zone-head', style: `left:${L.x.main + 22}px` },
    h('p', { class: 'zone-range' }, formatRange(z.era.from, z.era.to, z.era.approx)),
    h('h2', { class: 'zone-name' }, z.era.name),
    h('p', { class: 'zone-intro' }, z.era.intro))));

  const svg = s('svg', { class: 'lines', width: L.width, height: L.height, viewBox: `0 0 ${L.width} ${L.height}`, 'aria-hidden': 'true' });
  const defs = s('defs');
  const clip = s('clipPath', { id: 'now-clip' });
  const clipRect = s('rect', { x: -50, y: 0, width: L.width + 100, height: 0 });
  clip.append(clipRect);
  const marker = (id, color) => {
    const m = s('marker', { id, viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 3.2, markerHeight: 3.2, orient: 'auto-start-reverse' });
    m.append(s('path', { d: 'M0 0 L10 5 L0 10 z', fill: color }));
    return m;
  };
  const paths = linePaths(L, eras);
  const colors = [...new Set(paths.map((p) => p.color))];
  colors.forEach((c, i) => defs.append(marker(`arrow-${i}`, c)));
  defs.append(marker('arrow-ghost', '#d6d6d6'), clip);
  svg.append(defs);

  const ghost = s('g', { class: 'ghost' });
  const live = s('g', { class: 'live', 'clip-path': 'url(#now-clip)' });
  for (const p of paths) {
    const common = { d: p.d, fill: 'none', 'stroke-width': p.w, 'stroke-linecap': p.dash ? 'butt' : 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': p.dash ? '10 9' : null };
    ghost.append(s('path', { ...common, stroke: '#d6d6d6', 'marker-end': p.arrow ? 'url(#arrow-ghost)' : null }));
    live.append(s('path', { ...common, stroke: p.color, class: p.cls ?? null, 'data-line': p.id, 'marker-end': p.arrow ? `url(#arrow-${colors.indexOf(p.color)})` : null }));
  }
  svg.append(ghost, live);

  const eraInk = Object.fromEntries(eras.map((e) => [e.id, e.ink]));
  const zoneBg = Object.fromEntries(L.zones.map((z, i) => [z.id, i % 2 ? '#f6f6f6' : '#ffffff']));
  const stations = L.stations.map((x) => {
    const p = x.p;
    const color = p.lane === 'israel' ? ISRAEL_INK : eraInk[p.lane === 'bom' ? 'bom' : x.zone];
    const side = p.lane === 'bom' ? 'bom' : p.lane === 'israel' || p.lane === 'babylon' ? 'side' : 'main';
    return h('button', {
      type: 'button', class: `st st-${p.role} st-lane-${side}`, 'data-id': p.id,
      style: `left:${x.x}px;top:${x.y}px;--c:${color};--bg:${zoneBg[x.zone]};--label-max:${Math.max(40, x.labelMax)}px`,
      'aria-label': `${p.name}, ${ROLE_LABEL[p.role]}, ${formatRange(p.from, p.to, p.approx)}`,
    },
    h('span', { class: 'st-mark', 'aria-hidden': 'true' }),
    h('span', { class: 'st-label', 'aria-hidden': 'true' },
      h('span', { class: 'st-name' }, p.short ?? p.name),
      h('span', { class: 'st-date' }, formatRange(p.from, p.to, p.approx))));
  });

  const notes = [
    note(L.width - 6, L.spans.babylon.y0 - 30, '바벨론 →', 'tag-left', eraInk.exile),
    ...(L.spans.gather ? [note(L.width - 6, L.spans.gather.y0 + 4, '흩어진 이스라엘 ↓', 'tag-left', ISRAEL_INK)] : []),
    note(L.x.main - 14, L.spans.bom.y0 - 10, '미대륙으로', 'tag-left', eraInk.bom),
    note(L.x.bom + 14, L.stations.find((x) => x.id === 'moroni').y + 46, '기록이 땅에 묻힘 · 1827년까지', 'bom', null, L.x.main - L.x.bom - 34),
  ];

  const playhead = h('div', { class: 'playhead', 'aria-hidden': 'true' });
  root.replaceChildren(...zones, svg, playhead, ...notes, ...stations);
  return { clipRect, playhead, stations: L.stations.map((x, i) => ({ y: x.y, el: stations[i], id: x.id, person: x.p, zone: x.zone })) };
}

function note(x, y, text, kind, color, maxW) {
  const style = `left:${x}px;top:${y}px;${color ? `--c:${color};` : ''}${maxW ? `max-width:${maxW}px;` : ''}`;
  return h('p', { class: `map-note map-note-${kind.split('-')[0]} map-note-${kind}`, style, 'aria-hidden': 'true' }, text);
}
