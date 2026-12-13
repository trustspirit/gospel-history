// Church statistics: dock panel (by current president), sheet table, regional table.
const FIELDS = [
  ['membership', '회원'],
  ['templesOperating', '운영 성전'],
  ['templesAnnounced', '발표 성전'],
  ['missionaries', '선교사'],
  ['missions', '선교부'],
  ['stakes', '스테이크'],
  ['wardsBranches', '와드·지부'],
];
const nf = new Intl.NumberFormat('ko-KR');
const compact = new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 });

export const fmt = (v) => (v == null ? '—' : nf.format(v));

const node = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

// Animate a number change inside el (respects reduced motion).
function countTo(el, from, to, reduced, short = false) {
  const f = (v) => (short && v >= 100000 ? compact.format(v) : fmt(v));
  const run = (el.countRun = (el.countRun ?? 0) + 1); // a newer call cancels any count still running
  if (to == null) { el.textContent = '—'; return; }
  if (reduced || from == null || from === to) { el.textContent = f(to); return; }
  const t0 = performance.now();
  const dur = 700;
  const step = (t) => {
    if (el.countRun !== run) return;
    const k = Math.min(1, (t - t0) / dur);
    const e = 1 - (1 - k) ** 3;
    el.textContent = f(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Dock panel: one row of big numbers for the president currently under the playhead.
export function createStatsPanel(root, reduced) {
  const cells = {};
  const grid = node('dl', 'sp-grid');
  for (const [key, label] of FIELDS) {
    if (key === 'templesAnnounced' || key === 'wardsBranches') continue; // keep the dock compact
    const cell = node('div', 'sp-cell');
    cell.append(node('dt', 'sp-label', label), (cells[key] = node('dd', 'sp-value', '—')));
    grid.append(cell);
  }
  const title = node('p', 'sp-title');
  root.replaceChildren(title, grid);
  let prev = null;
  return {
    show(president, s) {
      title.textContent = `교회 현황 · ${president.name} 회장${s.asOf ? ` · ${s.asOf}년 말` : ''}`;
      for (const key of Object.keys(cells)) countTo(cells[key], prev?.[key] ?? null, s[key], reduced, key === 'membership');
      prev = s;
    },
  };
}

// Sheet section for a president.
export function statsSection(s, { onRegions } = {}) {
  const wrap = node('section', 'ss');
  wrap.append(node('h3', 'ss-title', `교회 현황${s.asOf ? ` · ${s.asOf}년 말 기준` : ''}`));
  const dl = node('dl', 'ss-grid');
  for (const [key, label] of FIELDS) {
    if (s[key] === undefined) continue;
    const cell = node('div', 'ss-cell');
    cell.append(node('dt', null, label), node('dd', null, fmt(s[key])));
    dl.append(cell);
  }
  wrap.append(dl);
  if (s.notes?.length) {
    const ul = node('ul', 'ss-notes');
    s.notes.forEach((n) => ul.append(node('li', null, n)));
    wrap.append(ul);
  }
  if (onRegions) {
    const b = node('button', 'ss-regions', '지역별 현황 보기 →');
    b.type = 'button';
    b.addEventListener('click', onRegions);
    wrap.append(b);
  }
  wrap.append(node('p', 'ss-foot', '숫자는 대체로 회장이 별세한 해의 연말 통계라 후임 회장 초기 몇 달이 섞일 수 있습니다(성전 수는 일부 별세 시점 기준). 초기 커틀랜드·나부 성전은 교회 공식 성전 번호에 따라 세지 않았습니다. 1977년 이전 전임 선교사 수는 공식 집계가 없어 비워 두었습니다.'));
  if (s.sources?.length) wrap.append(sourceList(s.sources));
  return wrap;
}

export function regionSection(R) {
  const wrap = node('section', 'rs');
  wrap.append(node('p', 'sheet-meta', '회복과 현대 · 교회 통계'));
  const h = node('h2', 'sheet-title', '지역별 현황');
  h.id = 'sheet-title';
  wrap.append(h, node('p', 'sheet-date', `${R.asOf}년 기준`));
  const cols = [['membership', '회원'], ['stakes', '스테이크'], ['wardsBranches', '와드·지부'], ['missions', '선교부'], ['temples', '성전']];
  const table = node('table', 'rs-table');
  const head = node('tr');
  head.append(node('th', null, '지역'), ...cols.map(([, l]) => node('th', null, l)));
  table.append(node('thead'), node('tbody'));
  table.tHead.append(head);
  for (const r of R.rows) {
    const tr = node('tr', r.id === 'korea' ? 'is-korea' : null);
    tr.append(node('th', null, r.name), ...cols.map(([k]) => node('td', null, fmt(r[k]))));
    table.tBodies[0].append(tr);
  }
  const scroller = node('div', 'rs-scroll');
  scroller.append(table);
  wrap.append(scroller);
  wrap.append(node('p', 'rs-note', R.note ?? '교회 통계의 대륙 구분을 따랐습니다. 북아메리카에는 멕시코·중앙아메리카·카리브가 포함됩니다. 성전 수에는 리노베이션 중인 성전도 포함됩니다.'));
  if (R.sources?.length) wrap.append(sourceList(R.sources));
  return wrap;
}

function sourceList(urls) {
  const p = node('p', 'ss-sources', '출처 ');
  urls.forEach((u, i) => {
    const a = node('a', null, String(i + 1));
    a.href = u; a.target = '_blank'; a.rel = 'noopener';
    a.title = u;
    p.append(i ? ' · ' : '', a);
  });
  return p;
}
