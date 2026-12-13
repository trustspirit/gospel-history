// Draws the transit map: zones, lines (ghost + coloured copy clipped to "now"), stations.
import { formatRange, personDate } from './model.js';

const NS = 'http://www.w3.org/2000/svg';
const ISRAEL_INK = '#3f9fd8';
export const JAREDITE_INK = '#8a6d3b'; // the Jaredites: an earlier people in the same land
export const PERSIA_INK = '#6b4fa0'; // Persia (from 539 BC), distinct from Babylon's red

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
    // Exile: Judah's line is empty (dashed) from the fall of Jerusalem until the return, as in the Church's chart.
    const gone = z.id === 'exile' && st['captivity-586'] && st['return-537'] ? [st['captivity-586'].y, st['return-537'].y] : null;
    if (gone) {
      out.push({ id: `main-${z.id}`, d: `M${main} ${y0} V${gone[0]}`, color: ink[z.id], w: 8 });
      out.push({ id: `main-${z.id}-gone`, d: `M${main} ${gone[0]} V${gone[1]}`, color: ink[z.id], w: 4, dash: true });
      out.push({ id: `main-${z.id}-back`, d: `M${main} ${gone[1]} V${y1}`, color: ink[z.id], w: 8 });
      continue;
    }
    out.push({ id: `main-${z.id}`, d: `M${main} ${y0} V${y1}`, color: ink[z.id], w: 8, dash: z.era.layout === 'compressed' });
  }

  // Israel (north) splits off just above the first divided-kingdom row (Rehoboam | Jeroboam), scatters below its last label.
  const isr = L.spans.israel;
  const LBL = 26; // half a label's height: lines pass above/below labels by this much
  out.push({ id: 'israel', d: `${bend(main, isr.y0 - 72, side, isr.y0 - LBL)} V${isr.y1 + LBL + 6}`, color: ISRAEL_INK, w: 8 });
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
  const out0 = bab.y0 + (L.width < 360 ? 54 : 40), back = bab.y1 - LBL; // leave below the captivity label (taller rows on small phones)
  // Babylon falls to Persia (539 BC) between the fall of Jerusalem and the return: the loop changes colour there.
  const fall = st['captivity-586'];
  const persiaY = fall && ret ? Math.round((fall.y + ret.y) / 2) : null;
  if (persiaY) {
    out.push({ id: 'babylon', d: `M${main} ${bab.y0} V${out0} H${side - 16} q16 0 16 16 V${persiaY}`, color: ink.exile, w: 8, arrow: true }); // Babylon flows into Persia
    out.push({ id: 'persia', d: `M${side} ${persiaY} V${back - 16} q0 16 -16 16 H${main + 10}`, color: PERSIA_INK, w: 8, arrow: true });
  } else {
    out.push({ id: 'babylon', d: `M${main} ${bab.y0} V${out0} H${side - 16} q16 0 16 16 V${back - 16} q0 16 -16 16 H${main + 10}`, color: ink.exile, w: 8, arrow: true });
  }
  L.persiaY = persiaY;
  L.secondReturnY = back;
  // Where "바벨론" / "바사" can be written along the loop (as in the Church's chart): the longest stretch with no station or arrow.
  const marks = L.stations.filter((x) => x.lane === 'babylon').map((x) => [x.y - 18, x.y + 18]);
  const arrows = [fall && [fall.y - LBL - 14, fall.y - LBL + 2], ret && [ret.y - LBL - 6, ret.y - LBL + 6]].filter(Boolean);
  const freeSpot = (a, b, h) => {
    const cuts = [...marks, ...arrows].filter(([s, e]) => e > a && s < b).sort((p, q) => p[0] - q[0]);
    let best = null, from = a;
    for (const [s, e] of [...cuts, [b, b]]) { if (s - from >= h && (!best || s - from > best[1] - best[0])) best = [from, s]; from = Math.max(from, e); }
    return best ? Math.round((best[0] + best[1]) / 2) : null;
  };
  L.bandLabels = persiaY ? [['바벨론', freeSpot(out0 + 18, persiaY, 58), ink.exile], ['바사', freeSpot(persiaY, back - 18, 44), PERSIA_INK]].filter(([, y]) => y != null) : []; // the mid-400s return (Ezra, Nehemiah): labelled like the Church's chart
  // 586 BC: the rest of Judah is carried into Babylon (arrow into the loop, just above the fall-of-Jerusalem label)
  if (fall) out.push({ id: 'babylon-586', d: `M${main + 10} ${fall.y - LBL - 6} H${side - 12}`, color: ink.exile, w: 6, arrow: true });
  if (ret) out.push({ id: 'babylon-return', d: `M${side} ${ret.y - LBL} H${main + 10}`, color: persiaY ? PERSIA_INK : ink.exile, w: 6, arrow: true });

  // Book of Mormon: branches left at Lehi, runs to Moroni, then a buried-record dashed line to 1827.
  const bm = L.spans.bom;
  const moroni = st.moroni;
  out.push({ id: 'bom', d: `${bend(main, bm.y0 + LBL - 8, bom, bm.y0 + r - LBL - 4)} V${moroni.y}`, color: ink.bom, w: 8 });
  out.push({ id: 'bom-buried', d: `M${bom} ${moroni.y} V${bm.y1 - r} C${bom} ${bm.y1 - r / 2} ${main} ${bm.y1 - r / 2} ${main} ${bm.y1}`, color: ink.bom, w: 4, dash: true });
  // The Jaredites leave at the Tower of Babel and run down the same (left) column until Ether, the last prophet.
  const bj = st['brother-of-jared'], ether = st.ether;
  if (bj && ether) out.push({ id: 'jaredite', d: `${bend(main, bj.y - r + LBL, bom, bj.y - LBL)} V${ether.y}`, color: JAREDITE_INK, w: 6 });
  // Records and peoples that join the Nephites later (the Church's "Book of Mormon Plates and Records" chart), on thin tracks
  // left of the column: Mulek's people meet the Nephites at Zarahemla under Mosiah I (Omni 1:14–19); the Jaredites' 24 gold
  // plates (Ether's record) are found by Limhi's people and translated by King Mosiah (Mosiah 8:9; 28:11–17).
  const narrow = L.width < 420;
  const trackMulek = Math.max(9, bom - (narrow ? 10 : 12)), trackPlates = Math.max(3, bom - (narrow ? 16 : 22));
  const join = (x, y) => `V${y - 30} C${x} ${y - 12} ${bom} ${y - 18} ${bom} ${y}`;
  const m1 = st['mosiah-1'], m2 = st['mosiah-2'];
  const mulek = st.mulek;
  if (mulek && m1) out.push({ id: 'mulek', d: `${bend(main, mulek.y, trackMulek, mulek.y + r * 1.4)} ${join(trackMulek, m1.y)}`, color: ink.bom, w: 3, dash: true });
  if (ether && m2) out.push({ id: 'jaredite-plates', d: `M${bom} ${ether.y} C${bom} ${ether.y + 18} ${trackPlates} ${ether.y + 14} ${trackPlates} ${ether.y + 34} ${join(trackPlates, m2.y)}`, color: JAREDITE_INK, w: 3, dash: true });

  return out;
}

const ROLE_LABEL = { prophet: '선지자', king: '왕', woman: '여성 인물', apostle: '사도', christ: '구주', leader: '지도자', event: '사건' };

export function renderMap(root, L, eras) {
  root.style.height = `${L.height}px`;
  root.style.setProperty('--main-x', `${L.x.main}px`);

  // A child era (exile, within the divided-kingdom band) shares its parent's background.
  let band = -1;
  const alt = Object.fromEntries(L.zones.map((z) => [z.id, (z.era.parent ? band : ++band) % 2 === 1]));
  const eraName = Object.fromEntries(eras.map((e) => [e.id, e.name]));
  const zones = L.zones.map((z) => h('section', {
    class: `zone ${alt[z.id] ? 'zone-alt' : ''} ${z.era.parent ? 'zone-child' : ''} zone-${z.era.layout}`, id: z.id, 'data-zone': z.id,
    style: `top:${z.y0}px;height:${z.y1 - z.y0}px;--ink:${z.era.ink}`, 'aria-label': z.era.name,
  },
  h('div', { class: 'zone-head', style: `left:${L.x.main + 22}px` },
    z.era.parent ? h('p', { class: 'zone-parent' }, `${eraName[z.era.parent]} · 후기`) : null,
    h('p', { class: 'zone-range' }, formatRange(z.era.from, z.era.to, z.era.approx)),
    h('h2', { class: 'zone-name' }, z.era.name),
    h('p', { class: 'zone-intro' }, z.era.intro),
    z.era.overlap ? h('p', { class: 'zone-overlap' }, z.era.overlap) : null)));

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
  const zoneBg = Object.fromEntries(L.zones.map((z) => [z.id, alt[z.id] ? '#f6f6f6' : '#ffffff']));
  const stations = L.stations.map((x) => {
    const p = x.p;
    const color = p.lane === 'jaredite' ? JAREDITE_INK : p.lane === 'israel' ? ISRAEL_INK : p.lane === 'babylon' && p.from > -539 ? PERSIA_INK : eraInk[p.lane === 'bom' ? 'bom' : x.zone];
    const side = p.lane === 'bom' || p.lane === 'jaredite' ? 'bom' : p.lane === 'israel' || p.lane === 'babylon' ? 'side' : 'main';
    return h('button', {
      type: 'button', class: `st st-${p.role} st-lane-${side}`, 'data-id': p.id,
      style: `left:${x.x}px;top:${x.y}px;--c:${color};--bg:${zoneBg[x.zone]};--label-max:${Math.max(40, x.labelMax)}px`,
      'aria-label': `${p.name}, ${ROLE_LABEL[p.role]}, ${personDate(p)}`,
    },
    h('span', { class: 'st-mark', 'aria-hidden': 'true' }),
    h('span', { class: 'st-label', 'aria-hidden': 'true' },
      h('span', { class: 'st-name' }, p.short ?? p.name),
      h('span', { class: 'st-date' }, personDate(p))));
  });

  // Smaller events: a dot on the line and one short line of text. A tick with sources links straight to the first
  // (scripture first) in a new tab; one without opens the president it belongs to.
  const ticks = (L.ticks ?? []).map((t) => {
    const link = t.refs?.[0];
    return h(link ? 'a' : 'button', {
      ...(link ? { href: link.url, target: '_blank', rel: 'noopener' } : { type: 'button' }),
      class: `tk${link ? ' tk-link' : ''}`, 'data-id': t.id, 'data-owner': t.owner,
      style: `left:${t.x}px;top:${t.y}px;--c:${eraInk[t.zone]};--bg:${zoneBg[t.zone]};--label-max:${Math.max(40, t.labelMax)}px`,
      'aria-label': `${t.year}년, ${t.text}${link ? ` — ${link.label} (새 탭)` : ''}`,
    },
    h('span', { class: 'tk-mark', 'aria-hidden': 'true' }),
    h('span', { class: 'tk-label', 'aria-hidden': 'true' }, h('span', { class: 'tk-year' }, String(t.year)), t.text));
  });

  const notes = [
    ...(L.spans.gather ? [note(L.width - 6, L.spans.gather.y0 + 4, '흩어진 지파 ↓', 'tag-left', ISRAEL_INK)] : []),
    // Divided kingdom: name both lines where they part, like the two platforms of a split.
    ...kingdomSigns(L, eraInk),
    ...(L.secondReturnY ? [note(Math.round((L.x.main + L.x.side) / 2), L.secondReturnY - 38, '돌아옴\n400년대 중반', 'return', PERSIA_INK)] : []),
    ...(L.bandLabels ?? []).map(([text, y, color]) => note(L.x.side, y, text, 'band', color)),
    ...L.stations.filter((x) => x.id === 'brother-of-jared').map((x) => note(L.x.main - 14, x.y - L.row - 10, '야렛인', 'tag-left', JAREDITE_INK)),
    note(L.x.main - 14, L.spans.bom.y0 - 10, '미대륙으로', 'tag-left', eraInk.bom),
    // Name the two thin record tracks where they start (see lines(): Mulek's people, the Jaredites' 24 plates)
    ...L.stations.filter((x) => x.id === 'mulek').map((x) => note(L.x.bom + 14, x.y - 8, '뮬레크 일행 ↓\n모사이야 일세 때 합류', 'track-up', eraInk.bom, L.x.main - L.x.bom - 34)),
    ...L.stations.filter((x) => x.id === 'ether').map((x) => note(L.x.bom + 14, x.y - 26, '이더의 24개 금판 ↓\n모사이야 왕이 번역', 'track-up', JAREDITE_INK, L.x.main - L.x.bom - 34)),
    note(L.x.bom + 14, L.stations.find((x) => x.id === 'moroni').y + 46, '기록이 땅에 묻힘 · 1827년까지', 'bom', null, L.x.main - L.x.bom - 34),
  ];

  const playhead = h('div', { class: 'playhead', 'aria-hidden': 'true' });
  root.replaceChildren(...zones, svg, playhead, ...notes, ...ticks, ...stations);
  return {
    clipRect, playhead,
    stations: L.stations.map((x, i) => ({ y: x.y, el: stations[i], id: x.id, person: x.p, zone: x.zone })),
    ticks: (L.ticks ?? []).map((t, i) => ({ y: t.y, el: ticks[i], id: t.id })),
  };
}

function kingdomSigns(L, eraInk) {
  const first = L.stations.find((s) => s.zone === 'divided');
  if (!first) return [];
  const y = first.y - 108; // above the split, which bends in just over the first row
  return [
    note(L.x.main - 10, y, '남왕국 유다', 'kingdom-left', eraInk.divided),
    note(L.x.side, y, '북왕국 이스라엘', 'kingdom', ISRAEL_INK),
  ];
}

function note(x, y, text, kind, color, maxW) {
  const style = `left:${x}px;top:${y}px;${color ? `--c:${color};` : ''}${maxW ? `max-width:${maxW}px;` : ''}`;
  return h('p', { class: `map-note map-note-${kind.split('-')[0]} map-note-${kind}`, style, 'aria-hidden': 'true' }, text);
}
