// Pure layout for the transit-map view: where every station, zone and line sits.
// Time runs downward. Lanes (columns): bom | main(=judah) | side(=israel, babylon).

const LANE_ORDER = { main: 0, judah: 0, bom: 1, jaredite: 1, israel: 2, babylon: 2 };
const SIDE = new Set(['israel', 'babylon']);

// Where branch lines leave and rejoin the main line.
export const BRANCHES = {
  israel: { from: 'zone:divided', to: 'ten-tribes' },
  babylon: { from: 'captivity', to: 'ezra' }, // two returns, both under Persia, as in the Church's chart: the 530s and the mid-400s
  bom: { from: 'lehi', to: 'plates' },
};

export function laneX(width) {
  const narrow = width < 420; // phones: give the left (Book of Mormon) column more room
  const side = Math.round(width * (narrow ? 0.7 : 0.68));
  const main = Math.round(width * (narrow ? 0.385 : 0.34));
  const bom = Math.round(Math.max(18, width * 0.06));
  return { bom, jaredite: bom, main, judah: main, side, israel: side, babylon: side };
}

// Year a person is placed at on the line: `at` overrides `from` where a chart orders people differently.
export const placeYear = (p) => p.at ?? p.from;

const DEFAULTS = { row: 64, head: 132, empty: 150, top: 24, bottom: 160, sameRowYears: 25, tickH: 18 };

// Smaller events drawn as ticks on the main line between stations: the dated events of the Restoration-era
// presidents, minus those the map already shows as a station (an event's `station` option).
const TICK_ERAS = new Set(['restoration']);
export function ticksFrom(events, people) {
  const byId = new Map(people.map((p) => [p.id, p]));
  const out = [];
  for (const [owner, list] of Object.entries(events)) {
    const p = byId.get(owner);
    if (!p || !TICK_ERAS.has(p.era) || p.role !== 'prophet' || p.lane !== 'main') continue;
    list.forEach(([year, text, opts], i) => { if (year != null && !opts?.station && opts?.map !== false) out.push({ id: `${owner}:${i}`, owner, era: p.era, year, text, refs: opts?.refs ?? [] }); });
  }
  return out.sort((a, b) => a.year - b.year);
}

// Vertical room between rows: a station's label is 44px tall, centred on its row; a tick is one or more short lines.
const STATION_HALF = 22, TICK_GAP = 5;

export function layoutMap(eras, people, opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const x = laneX(o.width);
  const zonesEras = eras.filter((e) => e.id !== 'bom');
  const zoneOf = (p) => {
    if (p.lane !== 'bom') return p.era;
    return (zonesEras.find((e) => e.to >= p.from) ?? zonesEras.at(-1)).id;
  };

  const stations = [];
  const zones = [];
  const placed = new Set(); // lanes that already have a station
  let y = o.top;

  // On phones the Book of Mormon column is narrow and its labels wrap: give those rows more room.
  const stationStep = (r) => o.row + ((r?.lanes.has('bom') || r?.lanes.has('jaredite')) && o.width < 420 ? 18 : 0) + (o.width < 360 ? 14 : 0); // very small phones: labels wrap more
  // From a row down to the next station: a tick row only needs its own half height plus a station's half.
  const rowStep = (r) => (r?.tick ? r.h / 2 + TICK_GAP + STATION_HALF + 3 : stationStep(r));
  // From a row down to a tick of height h: a row with branch lanes keeps a full step (lines bend through it).
  const stepToTick = (r, h) => (r.tick ? r.h / 2 + TICK_GAP + h / 2 : [...r.lanes].some((l) => l !== 'main') ? stationStep(r) : STATION_HALF + TICK_GAP + 3 + h / 2);
  const headOf = (id) => Math.max(o.head, o.heads?.[id] ?? 0);
  const ticks = [];
  for (const era of zonesEras) {
    const y0 = y;
    y += headOf(era.id);
    const items = people
      .filter((p) => zoneOf(p) === era.id)
      .sort((a, b) => placeYear(a) - placeYear(b) || LANE_ORDER[a.lane] - LANE_ORDER[b.lane]);
    // Ticks go in by year. On a tie with a president who starts that year, a tick of the president before stays above him;
    // other stations of that year (events, or the tick's own president) come first.
    const zoneTicks = (o.ticks ?? []).filter((t) => t.era === era.id);
    for (const t of zoneTicks) {
      const i = items.findIndex((p) => !p.tick && (placeYear(p) > t.year || (placeYear(p) === t.year && p.role === 'prophet' && p.id !== t.owner)));
      const at = i === -1 ? items.length : i;
      // keep ticks of the same year in their given order: insert after any tick already placed before `at`
      items.splice(at, 0, { tick: true, t });
    }
    let row = null;
    const inZone = new Set();
    for (const p of items) {
      if (p.tick) {
        const h = o.tickHeights?.[p.t.id] ?? o.tickH;
        if (row) y += stepToTick(row, h);
        row = { tick: true, h, year: p.t.year, lanes: new Set(['main']), solo: true };
        ticks.push({ ...p.t, zone: era.id, x: x.main, y, h });
        continue;
      }
      // a branch that leaves at a zone's start (Israel) begins on the zone's first row; one that leaves at a station starts a row below it
      const startsBranch = p.lane in BRANCHES && !placed.has(p.lane) && !BRANCHES[p.lane].from.startsWith('zone:');
      // a side lane coming back in a later era (the gathering of Israel) gets a row to itself
      const reenters = SIDE.has(p.lane) && placed.has(p.lane) && !inZone.has(p.lane);
      // where a branch rejoins, its line turns back above this station: nothing of the branch may share its row
      const rejoins = Object.entries(BRANCHES).some(([lane, b]) => b.to === p.id && p.lane !== lane);
      const col = p.lane === 'judah' ? 'main' : p.lane; // judah runs on the main column
      const fits = row && !row.solo && !row.lanes.has(col) && Math.abs(placeYear(p) - row.year) <= o.sameRowYears && !startsBranch && !reenters && !rejoins;
      if (!fits) {
        if (row) y += rowStep(row);
        row = { year: placeYear(p), lanes: new Set(), solo: reenters };
      }
      inZone.add(p.lane);
      row.lanes.add(col);
      placed.add(p.lane);
      stations.push({ id: p.id, p, lane: p.lane, zone: era.id, x: x[p.lane], y });
    }
    y = items.length ? y + rowStep(row) : Math.max(y, y0 + headOf(era.id) + o.empty);
    y = Math.max(y, y0 + headOf(era.id) + (o.minBody?.[era.id] ?? 0)); // room for this era's world events (desktop column)
    zones.push({ id: era.id, era, y0, y1: y, head: headOf(era.id) });
  }
  const height = y + o.bottom;

  // Branch spans (y ranges where a side/bom lane is drawn), used for label widths and drawing.
  const byId = new Map(stations.map((s) => [s.id, s]));
  const zoneById = new Map(zones.map((z) => [z.id, z]));
  const pointY = (ref) => (ref.startsWith('zone:') ? zoneById.get(ref.slice(5)).y0 + zoneById.get(ref.slice(5)).head - o.row / 2 : byId.get(ref)?.y);
  const spans = Object.fromEntries(Object.entries(BRANCHES).map(([lane, b]) => [lane, { y0: pointY(b.from), y1: pointY(b.to) }]));
  const firstIsrael = stations.find((s) => s.lane === 'israel');
  if (firstIsrael) spans.israel.y0 = firstIsrael.y;
  // A later israel station (the gathering) gets a short span of its own: a stub above, a return below.
  const lateIsrael = stations.find((s) => s.lane === 'israel' && s.y > spans.israel.y1);
  if (lateIsrael) spans.gather = { y0: lateIsrael.y - o.row, y1: lateIsrael.y + o.row / 2 };
  const sideActive = (yy) => ['israel', 'babylon', 'gather'].some((l) => spans[l]?.y0 != null && yy >= spans[l].y0 - o.row - 2 && yy <= spans[l].y1 + o.row / 2);

  const PAD = 14;
  for (const s of stations) {
    if (s.lane === 'bom' || s.lane === 'jaredite') s.labelMax = x.main - x.bom - 17 - 21; // label starts 17px right of its mark; stay clear of wide main-line marks
    else if (SIDE.has(s.lane)) s.labelMax = o.width - x.side - PAD - 6;
    else {
      // an event capsule on the side lane in the same row reaches further left than a round mark
      const wideNeighbour = stations.some((n) => SIDE.has(n.lane) && n.y === s.y && (n.p.role === 'event' || n.p.role === 'king'));
      s.labelMax = (sideActive(s.y) ? x.side : o.width) - x.main - PAD * 2 - (wideNeighbour ? 12 : 0);
    }
  }
  // Ticks only sit where no branch is running beside them (see stepToTick), so they may use the full width.
  for (const t of ticks) t.labelMax = o.width - x.main - PAD * 2;

  // Year ↔ y anchors: stations plus zone edges, kept strictly increasing in both.
  const raw = [
    ...stations.filter((s) => !s.p.dateLabel).map((s) => ({ year: placeYear(s.p), y: s.y })), // undated people (Jaredites) don't set the clock
    ...ticks.map((t) => ({ year: t.year, y: t.y })),
    ...zones.flatMap((z) => [{ year: z.era.from, y: z.y0 + z.head / 2 }, { year: z.era.to, y: z.y1 }]),
  ].sort((a, b) => a.y - b.y || a.year - b.year);
  const anchors = [];
  for (const a of raw) {
    const last = anchors.at(-1);
    if (!last || (a.year > last.year && a.y > last.y)) anchors.push(a);
  }

  return { width: o.width, height, x, zones, stations, ticks, spans, anchors, row: o.row };
}

function interp(list, v, from, to) {
  if (v <= list[0][from]) return list[0][to];
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1], b = list[i];
    if (v <= b[from]) return a[to] + ((v - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
  }
  return list.at(-1)[to];
}

export const yearToY = (anchors, year) => interp(anchors, year, 'year', 'y');
export const yToYear = (anchors, y) => {
  const raw = interp(anchors, y, 'y', 'year');
  const v = Math.round(raw);
  return v === 0 ? (raw < 0 ? -1 : 1) : v; // there is no year 0: 1 BC is followed by AD 1
};

export function recentWorld(world, year, n = 3) {
  return world.filter((w) => w.year <= year).sort((a, b) => b.year - a.year).slice(0, n);
}

// Put world events beside the map at the height of their year; push down to avoid overlap.
const zoneAtY = (zones, y) => zones.find((z) => y >= z.y0 && y < z.y1) ?? (y < zones[0].y0 ? zones[0] : zones.at(-1));

// How many world events fall in each zone (by the y of their year), to give crowded eras room.
export function worldZoneCounts(world, map) {
  const counts = {};
  for (const w of world) { const z = zoneAtY(map.zones, yearToY(map.anchors, w.year)); counts[z.id] = (counts[z.id] ?? 0) + 1; }
  return counts;
}

// Place world events next to their year, `gap` apart. With zones, each event stays inside the era its year
// falls in: pushed down past its neighbours, then pulled back up if that would cross into the next era.
export function placeWorld(world, anchors, gap, zones) {
  const items = [...world]
    .map((w) => ({ w, ideal: yearToY(anchors, w.year) }))
    .sort((a, b) => a.ideal - b.ideal || a.w.year - b.w.year);
  if (!zones) {
    let floor = -Infinity;
    return items.map((p) => { const y = Math.max(p.ideal, floor); floor = y + gap; return { ...p, y }; });
  }
  const out = [];
  for (const z of zones) {
    const group = items.filter((p) => zoneAtY(zones, p.ideal) === z);
    let floor = z.y0;
    const ys = group.map((p) => { const y = Math.max(p.ideal, floor); floor = y + gap; return y; });
    let ceil = z.y1 - gap;
    for (let i = ys.length - 1; i >= 0; i--) { ys[i] = Math.min(ys[i], ceil); ceil = ys[i] - gap; }
    group.forEach((p, i) => out.push({ ...p, y: ys[i] }));
  }
  return out;
}
