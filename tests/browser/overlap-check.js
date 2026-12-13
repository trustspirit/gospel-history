// Dev check, run in the browser: (await import('/tests/browser/overlap-check.js')).default()
// Reports text that collides with map lines, other text, station marks, or the viewport edge.
export default () => {
  const textRects = (el) => {
    const out = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const b of r.getClientRects()) out.push({ l: b.left, t: b.top + scrollY, r: b.right, b: b.bottom + scrollY });
    }
    return out;
  };
  const owners = [];
  const boxes = (els) => [...els].map((e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top + scrollY, r: b.right, b: b.bottom + scrollY }; });
  // station names are measured as boxes so CSS-generated text (the ' ›' hint) is included
  document.querySelectorAll('#map .st').forEach((el) => owners.push({ id: 'st:' + el.dataset.id, rects: boxes(el.querySelectorAll('.st-name, .st-date')), mark: el.querySelector('.st-mark') }));
  document.querySelectorAll('#map .tk').forEach((el) => owners.push({ id: 'tk:' + el.dataset.id, rects: boxes(el.querySelectorAll('.tk-label')), mark: el.querySelector('.tk-mark') }));
  document.querySelectorAll('#map .zone-head').forEach((el) => owners.push({ id: 'zone:' + el.parentElement.id, rects: textRects(el) }));
  document.querySelectorAll('#map .map-note').forEach((el, i) => owners.push({ id: 'note:' + el.textContent.slice(0, 12), rects: textRects(el), onLine: el.classList.contains('map-note-band') }));

  const hit = (a, b, pad = 0) => a.l < b.r + pad && a.r > b.l - pad && a.t < b.b + pad && a.b > b.t - pad;
  const problems = [];

  // lines vs text
  const svg = document.querySelector('#map svg.lines');
  const ctm = svg.getScreenCTM();
  for (const p of svg.querySelectorAll('.live path')) {
    const w = Number(p.getAttribute('stroke-width')) / 2;
    const len = p.getTotalLength();
    const pts = [];
    for (let s = 0; s <= len; s += 3) {
      const q = p.getPointAtLength(s);
      pts.push({ x: ctm.a * q.x + ctm.e, y: ctm.d * q.y + ctm.f + scrollY });
    }
    for (const o of owners) for (const r of o.rects) {
      if (o.onLine) break; // band labels are written on their own line on purpose (as in the Church's chart)
      if (pts.some((q) => q.x + w > r.l && q.x - w < r.r && q.y + w > r.t && q.y - w < r.b)) {
        problems.push(`line ${p.dataset.line} × ${o.id}`);
        break;
      }
    }
  }
  // text vs text
  for (let i = 0; i < owners.length; i++) for (let j = i + 1; j < owners.length; j++) {
    if (owners[i].rects.some((a) => owners[j].rects.some((b) => hit(a, b, 1)))) problems.push(`text ${owners[i].id} × ${owners[j].id}`);
  }
  // marks vs other text
  for (const o of owners) if (o.mark) {
    const m = o.mark.getBoundingClientRect();
    const mr = { l: m.left, t: m.top + scrollY, r: m.right, b: m.bottom + scrollY };
    for (const p of owners) if (p !== o && p.rects.some((r) => hit(r, mr))) problems.push(`mark ${o.id} × ${p.id}`);
  }
  // text beyond the viewport edge
  for (const o of owners) if (o.rects.some((r) => r.r > innerWidth - 2 || r.l < 0)) problems.push(`offscreen ${o.id}`);
  return { width: innerWidth, problems: [...new Set(problems)] };
}
