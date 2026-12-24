import { ERAS } from '../data/eras.js';
import { PEOPLE } from '../data/people.js';
import { WORLD } from '../data/world.js';
import { formatYear, targetOf, placeHash, yearIn } from './model.js';
import { layoutMap, placeWorld, yearToY, worldZoneCounts, ticksFrom } from './layout.js';
import { renderMap } from './map.js';
import { mountTime } from './time.js';
import { createSheet } from './sheet.js';
import { createStatsPanel, statsSection, regionSection } from './stats.js';
import { EVENTS } from '../data/events.js';
import { ATLAS_URL } from '../data/atlas.js';
import { handLinksToHost, isFramed } from './host.js';

const sayPlace = handLinksToHost(window, ATLAS_URL);

// Statistics are optional: the map still works if the file is missing.
const { STATS = {}, REGIONS = null } = await import('../data/stats.js').catch(() => ({}));
function eventsSection(list, approx) {
  const sec = document.createElement('section');
  sec.className = 'ev';
  const h = document.createElement('h3');
  h.className = 'ev-title'; h.textContent = '주요 사건';
  const ol = document.createElement('ol');
  ol.className = 'ev-list';
  for (const [year, text, opts] of list) {
    const li = document.createElement('li');
    const y = document.createElement('span'); y.className = 'ev-year'; y.textContent = year == null ? '' : formatYear(year, approx && year < 1000).replace('년', '');
    const tx = document.createElement('span'); tx.className = 'ev-text'; tx.textContent = text;
    // Sources for the event (scriptures, Church History Topics): small links under its text.
    if (opts?.refs?.length) {
      const refs = document.createElement('span'); refs.className = 'ev-refs';
      for (const r of opts.refs) {
        const a = document.createElement('a');
        a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = r.label;
        refs.append(a);
      }
      tx.append(refs);
    }
    li.append(y, tx); ol.append(li);
  }
  sec.append(h, ol);
  return sec;
}

const REGION = { neareast: '근동', europe: '유럽', asia: '아시아', korea: '한반도', americas: '아메리카' };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => innerWidth >= 960;

const mapEl = document.getElementById('map');
const colEl = document.getElementById('world-col');
const ui = {
  bar: document.querySelector('.bar'),
  year: document.querySelector('.bar-year'),
  era: document.querySelector('.bar-era'),
  links: [...document.querySelectorAll('.bar-nav a')],
  world: document.getElementById('tt'),
  slider: document.querySelector('.slider'),
  play: document.querySelector('.play'),
  start: document.querySelector('.start'),
};

const peopleById = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
const erasById = Object.fromEntries(ERAS.map((e) => [e.id, e]));
const openRegions = () => { time?.stop(); sheet.openWith(regionSection(REGIONS), erasById.restoration.ink); };
const sheet = createSheet(document.getElementById('sheet'), peopleById, erasById, {
  onChange: () => moved(),
  onJump: (href) => { history.replaceState(null, '', href); goHash(true); },
  extra: (p) => {
    const frag = document.createDocumentFragment();
    if (EVENTS[p.id]) frag.append(eventsSection(EVENTS[p.id], p.approx));
    if (STATS[p.id]) frag.append(statsSection(STATS[p.id], { onRegions: REGIONS ? openRegions : null }));
    return frag.childNodes.length ? frag : null;
  },
});
ui.events = EVENTS;
ui.stats = { panel: createStatsPanel(document.getElementById('stats-panel'), reducedMotion), byId: STATS, dock: document.querySelector('.dock') };

let time = null;
let builtFor = 0;
let stationY = {};
const TICKS = ticksFrom(EVENTS, PEOPLE);

function build() {
  const width = wide() ? 620 : Math.min(mapEl.parentElement.clientWidth, 640);
  if (width === builtFor) return;
  builtFor = width;
  const keepYear = time && time.isInMap() ? time.currentYear() : null;
  // Measure each era header at this width so stations always start below it.
  const probe = layoutMap(ERAS, PEOPLE, { width, ticks: TICKS });
  renderMap(mapEl, probe, ERAS);
  // Ticks whose text wraps at this width get the room of their measured height.
  const tickHeights = Object.fromEntries([...mapEl.querySelectorAll('.tk')].map((el) => [el.dataset.id, el.offsetHeight]));
  const heads = Object.fromEntries([...mapEl.querySelectorAll('.zone')].map((z) => [z.id, z.querySelector('.zone-head').offsetHeight + 24 + 40 + (z.id === 'restoration' && REGIONS ? 56 : 0) + (z.id === 'divided' ? 100 : 0)]));
  // Desktop: eras with many world events (e.g. the long, compressed Apostasy) get the height to show them beside their years.
  const WGAP = 58;
  const minBody = wide() ? Object.fromEntries(Object.entries(worldZoneCounts(WORLD, probe)).map(([id, n]) => [id, n * WGAP + 16])) : undefined;
  const map = layoutMap(ERAS, PEOPLE, { width, head: 120, heads, row: wide() ? 66 : 64, minBody, ticks: TICKS, tickHeights });
  const drawn = renderMap(mapEl, map, ERAS);
  const head = mapEl.querySelector('#restoration .zone-head');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'zone-action'; btn.textContent = '지역별 교회 현황 보기 →';
  btn.addEventListener('click', openRegions);
  if (REGIONS) head.append(btn);

  ui.worldItems = [];
  if (wide()) {
    colEl.style.height = `${map.height}px`;
    colEl.replaceChildren(...placeWorld(WORLD, map.anchors, WGAP, map.zones).map(({ w, y }) => {
      const li = document.createElement('li');
      li.className = 'wc';
      li.dataset.region = w.region;
      li.style.top = `${y}px`;
      li.innerHTML = '<span class="wc-year"></span><span class="wc-region"></span><span class="wc-text"></span>';
      li.children[0].textContent = formatYear(w.year, w.approx).replace('년', '');
      li.children[1].textContent = REGION[w.region];
      li.children[2].textContent = w.text;
      ui.worldItems.push({ y, el: li });
      return li;
    }));
  } else colEl.replaceChildren();

  stationY = Object.fromEntries(map.stations.map((st) => [st.id, st.y]));
  time?.destroy?.();
  time = mountTime({ mapEl, map, drawn, world: WORLD, ui, reducedMotion });
  // Rebuilt (rotation, late font): stay on the same year rather than the same pixel.
  if (keepYear != null) time.scrollToY(yearToY(map.anchors, keepYear));
}

// Era headers are measured, so wait for the web fonts (briefly) and rebuild if they arrive later.
await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]);
build();
document.fonts?.addEventListener?.('loadingdone', () => { builtFor = 0; build(); time.update(); });
let resizeTimer;
addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { build(); time.update(); }, 150); });

// One-time hint that names are tappable: shown when the playhead first enters the map.
const coach = document.getElementById('coach');
const COACH_KEY = 'coach-tap-seen';
const seen = () => { try { return localStorage.getItem(COACH_KEY) === '1'; } catch { return false; } };
const dismissCoach = () => { coach.hidden = true; try { localStorage.setItem(COACH_KEY, '1'); } catch { /* private mode */ } };
coach.querySelector('.coach-close').addEventListener('click', dismissCoach);
if (!isFramed(window) && !seen()) {
  const watch = () => {
    if (seen() || !time.isInMap()) return;
    coach.hidden = false;
    removeEventListener('scroll', watch);
  };
  addEventListener('scroll', watch, { passive: true });
  watch();
}

mapEl.addEventListener('click', (e) => {
  const st = e.target.closest('.st');
  if (st) { time.stop(); dismissCoach(); sheet.open(st.dataset.id); }
  const tk = e.target.closest('.tk');
  if (tk) { time.stop(); dismissCoach(); if (!tk.href) sheet.open(tk.dataset.owner); } // linked ticks open their source
});

function goHash(smooth) {
  const to = targetOf(location.hash, peopleById, erasById);
  if (to?.era) time.jumpToZone(to.era, smooth);
  if (to?.person) {
    time.stop();
    dismissCoach();
    if (stationY[to.person] != null) time.scrollToY(stationY[to.person]);
    sheet.open(to.person);
  }
}
ui.links.forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  history.replaceState(history.state, '', a.getAttribute('href'));
  goHash(true);
}));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.closest('.bar-nav')) return;
  e.preventDefault();
  history.replaceState(history.state, '', a.getAttribute('href'));
  goHash(true);
});
// A page that shows this one in a frame is told where the reader is, and may open it there again.
const moved = () => sayPlace(() => `${location.origin}${location.pathname}${placeHash({ person: sheet.person(), year: time.isBefore() ? null : time.currentYear() })}`);
addEventListener('scroll', moved, { passive: true });
const leftAt = isFramed(window) ? yearIn(location.hash) : null;
if (leftAt != null) time.scrollToY(yearToY(time.anchors, leftAt));
if (location.hash) requestAnimationFrame(() => goHash(false));
// The address was changed by hand, by Back, or by a page that shows this one in a frame.
addEventListener('hashchange', () => goHash(false));
