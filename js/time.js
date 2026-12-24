// Scroll position = time. Keeps the playhead, slider, year readout, world timetable and map in sync.
import { formatYear } from './model.js';
import { yToYear, recentWorld } from './layout.js';

const REGION = { neareast: '근동', europe: '유럽', asia: '아시아', korea: '한반도', americas: '아메리카' };
const PLAYHEAD = 0.5; // fraction of the viewport height where "now" sits
const SPEED = 110; // px per second while playing

export function mountTime({ mapEl, map, drawn, world, ui, reducedMotion }) {
  let playing = false;
  let last = 0;
  let reachedUpTo = -1;
  let lastWorldKey = '';
  let lastPres = null;

  const mapTop = () => mapEl.getBoundingClientRect().top + scrollY;
  const nowY = () => scrollY + innerHeight * PLAYHEAD - mapTop();
  const scrollForY = (y) => y + mapTop() - innerHeight * PLAYHEAD;

  // Slider track coloured by zone (proportional to map height, i.e. to what you scroll through).
  ui.slider.max = String(Math.round(map.height));
  ui.slider.style.setProperty('--track', `linear-gradient(to right, ${map.zones.map((z) =>
    `${z.era.ink} ${(z.y0 / map.height) * 100}% ${(z.y1 / map.height) * 100}%`).join(', ')})`);

  function update() {
    const y = Math.max(0, Math.min(map.height, nowY()));
    drawn.clipRect.setAttribute('height', String(Math.max(0, y)));

    // Stations: mark reached ones (they animate in via CSS).
    for (let i = 0; i < drawn.stations.length; i++) {
      const on = drawn.stations[i].y <= y + 2;
      drawn.stations[i].el.classList.toggle('is-reached', on);
    }
    for (const t of drawn.ticks ?? []) t.el.classList.toggle('is-reached', t.y <= y + 2);
    const reached = drawn.stations.filter((s) => s.y <= y + 2);
    const newest = reached.at(-1);
    if (newest && reached.length - 1 !== reachedUpTo) {
      reachedUpTo = reached.length - 1;
      drawn.stations.forEach((s) => s.el.classList.toggle('is-current', s === newest));
    }

    const before = nowY() < 0;
    // The playhead lives inside the map (above lines, below labels) and only shows over the map.
    const inMap = nowY() >= -20 && nowY() <= map.height + 20;
    drawn.playhead.classList.toggle('is-on', inMap);
    drawn.playhead.style.top = `${y}px`;
    const year = yToYear(map.anchors, y);
    const zone = map.zones.find((z) => y >= z.y0 && y < z.y1) ?? map.zones.at(-1);
    ui.year.textContent = before ? '—' : formatYear(year).replace('년', '');
    ui.era.textContent = before ? '복음의 역사 개요' : zone.era.name;
    ui.bar.style.setProperty('--era', before ? '#111' : zone.era.ink);
    ui.slider.value = String(Math.round(y));
    ui.slider.setAttribute('aria-valuetext', before ? '시작 전' : `${formatYear(year)}, ${zone.era.name}`);
    ui.links.forEach((a) => a.toggleAttribute('aria-current', a.dataset.group === zone.era.group || (a.dataset.group === 'bom' && y >= map.spans.bom.y0 && y <= map.spans.bom.y1)));

    for (const w of ui.worldItems ?? []) w.el.classList.toggle('is-reached', w.y <= y + 2);

    // In the modern era the dock shows Church statistics for the president under the playhead.
    let shownStats = false;
    if (ui.stats && zone.id === 'restoration') {
      const pres = [...drawn.stations].reverse().find((s) => s.y <= y + 2 && ui.stats.byId[s.id]);
      if (pres) {
        shownStats = true;
        if (pres.id !== lastPres) { lastPres = pres.id; ui.stats.panel.show(pres.person, ui.stats.byId[pres.id]); }
      }
    }
    ui.stats?.dock.classList.toggle('is-stats', shownStats);
    if (!shownStats) lastPres = null;

    const rows = before ? [] : recentWorld(world, year, 3);
    // "This era" row: an event from the station under the playhead, shown above the world rows.
    const cur = before ? null : [...drawn.stations].reverse().find((s) => s.y <= y + 2 && s.zone === zone.id);
    const evs = cur && ui.events?.[cur.id];
    const ev = evs && ([...evs].reverse().find(([yy]) => yy != null && yy <= year) ?? evs[0]);
    const evKey = ev ? `${cur.id}:${ev[1]}` : '';
    const key = evKey + '|' + rows.slice(0, ev ? 2 : 3).map((r) => r.id).join();
    if (key !== lastWorldKey) {
      lastWorldKey = key;
      const evRow = ev && (() => {
        const li = document.createElement('li');
        li.className = 'tt-row tt-era';
        li.innerHTML = '<span class="tt-year"></span><span class="tt-region"></span><span class="tt-text"></span>';
        li.children[0].textContent = ev[0] == null ? '' : formatYear(ev[0], cur.person.approx && ev[0] < 1000).replace('년', '');
        li.children[1].textContent = '이 시대';
        li.children[2].textContent = `${cur.person.short ?? cur.person.name} · ${ev[1]}`;
        return li;
      })();
      ui.world.replaceChildren(...(evRow ? [evRow] : []), ...rows.slice(0, ev ? 2 : 3).map((w, i) => {
        const tr = document.createElement('li');
        tr.className = `tt-row${i === 0 ? ' tt-new' : ''}`;
        tr.dataset.region = w.region;
        tr.innerHTML = `<span class="tt-year"></span><span class="tt-region"></span><span class="tt-text"></span>`;
        tr.children[0].textContent = formatYear(w.year, w.approx).replace('년', '');
        tr.children[1].textContent = REGION[w.region];
        tr.children[2].textContent = w.text;
        return tr;
      }));
    }
  }

  const ac = new AbortController();
  const sig = { signal: ac.signal };
  let queued = false;
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
  addEventListener('scroll', onScroll, { passive: true, ...sig });

  ui.slider.addEventListener('input', () => { stop(); scrollTo({ top: scrollForY(Number(ui.slider.value)), behavior: 'auto' }); }, sig);

  function tick(t) {
    if (!playing) return;
    const dt = last ? (t - last) / 1000 : 0;
    last = t;
    scrollBy(0, SPEED * dt);
    if (nowY() >= map.height - 4) return stop();
    requestAnimationFrame(tick);
  }
  function play() {
    if (nowY() >= map.height - 4 || nowY() < 0) scrollTo({ top: scrollForY(0) });
    playing = true; last = 0;
    ui.play.setAttribute('aria-pressed', 'true');
    ui.play.querySelector('.play-label').textContent = '멈춤';
    requestAnimationFrame(tick);
  }
  function stop() {
    playing = false;
    ui.play.setAttribute('aria-pressed', 'false');
    ui.play.querySelector('.play-label').textContent = '재생';
  }
  ui.play.addEventListener('click', () => (playing ? stop() : play()), sig);
  ui.start?.addEventListener('click', play, sig);
  // Any manual gesture pauses autoplay.
  for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, (e) => { if (playing && !(e.target.closest && e.target.closest('.play'))) stop(); }, { passive: true, ...sig });

  function jumpToZone(id, smooth = true) {
    const z = map.zones.find((x) => x.id === id);
    const y = id === 'bom' ? map.spans.bom.y0 : z ? z.y0 + 40 : null;
    if (y == null) return;
    stop();
    scrollTo({ top: scrollForY(y), behavior: smooth && !reducedMotion ? 'smooth' : 'auto' });
  }

  update();
  const currentYear = () => yToYear(map.anchors, Math.max(0, Math.min(map.height, nowY())));
  const isInMap = () => nowY() >= 0 && nowY() <= map.height;
  const isBefore = () => nowY() < 0;
  const scrollToY = (yy) => scrollTo({ top: scrollForY(yy), behavior: 'auto' });
  return { anchors: map.anchors, update, jumpToZone, stop, currentYear, isInMap, isBefore, scrollToY, destroy: () => { stop(); ac.abort(); } };
}
