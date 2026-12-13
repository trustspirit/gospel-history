import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutMap, yearToY, yToYear, recentWorld, placeYear } from '../js/layout.js';
import { ERAS } from '../data/eras.js';
import { PEOPLE } from '../data/people.js';
import { WORLD } from '../data/world.js';

const map = layoutMap(ERAS, PEOPLE, { width: 360 });
const st = (id) => map.stations.find((s) => s.id === id);

test('every person becomes exactly one station', () => {
  assert.equal(map.stations.length, PEOPLE.length);
});

test('lanes sit left to right: bom < main < side, judah on main', () => {
  assert.ok(map.x.bom < map.x.main && map.x.main < map.x.side);
  assert.equal(st('rehoboam').x, map.x.main);
  assert.equal(st('elijah').x, map.x.side);
  assert.equal(st('daniel').x, map.x.side);
  assert.equal(st('nephi').x, map.x.bom);
});

test('time runs downward on every lane', () => {
  for (const lane of ['main', 'judah', 'israel', 'babylon', 'bom']) {
    const list = map.stations.filter((s) => s.lane === lane).sort((a, b) => placeYear(a.p) - placeYear(b.p));
    for (let i = 1; i < list.length; i++) assert.ok(list[i].y >= list[i - 1].y, `${lane}: ${list[i - 1].id} → ${list[i].id}`);
  }
});

test('within a zone, lanes are aligned in time (eras overlap, e.g. divided/exile, so not globally)', () => {
  for (const z of map.zones) {
    const all = map.stations.filter((s) => s.zone === z.id).sort((a, b) => placeYear(a.p) - placeYear(b.p));
    for (let i = 1; i < all.length; i++) assert.ok(all[i].y >= all[i - 1].y, `${all[i - 1].id} → ${all[i].id}`);
  }
});

test('branches start below their branch point', () => {
  assert.ok(st('nephi').y > st('lehi').y);
  assert.ok(st('daniel').y > st('captivity').y);
});

test('zones are the main-line eras, ordered and non-overlapping', () => {
  assert.deepEqual(map.zones.map((z) => z.id), ERAS.filter((e) => e.id !== 'bom').map((e) => e.id));
  for (let i = 1; i < map.zones.length; i++) assert.ok(map.zones[i].y0 >= map.zones[i - 1].y1);
  assert.ok(map.height >= map.zones.at(-1).y1);
});

test('labels never run into an active lane on their right', () => {
  assert.ok(st('rehoboam').labelMax <= map.x.side - map.x.main);
  assert.ok(st('nephi').labelMax <= map.x.main - map.x.bom);
  assert.ok(st('moses').labelMax > map.x.side - map.x.main, 'main labels use the full width when no side lane is active');
});

test('yearToY / yToYear are monotonic and round-trip at stations', () => {
  let prev = -Infinity;
  for (let y = -4000; y <= 2026; y += 37) { const v = yearToY(map.anchors, y); assert.ok(v >= prev); prev = v; }
  for (const id of ['moses', 'david', 'malachi', 'brigham-young']) {
    const s = st(id);
    assert.ok(Math.abs(yToYear(map.anchors, s.y) - s.p.from) <= 1, id);
  }
});

test('recentWorld returns the latest events up to a year, newest first', () => {
  const r = recentWorld(WORLD, -1000, 2);
  assert.equal(r.length, 2);
  assert.ok(r.every((w) => w.year <= -1000));
  assert.ok(r[0].year >= r[1].year);
  assert.deepEqual(recentWorld(WORLD, -9999, 3), []);
});

test('placeWorld aligns events to their year without overlapping', async () => {
  const { placeWorld } = await import('../js/layout.js');
  const placed = placeWorld(WORLD, map.anchors, 56);
  assert.equal(placed.length, WORLD.length);
  for (let i = 1; i < placed.length; i++) assert.ok(placed[i].y - placed[i - 1].y >= 56, placed[i].w.id);
  for (const p of placed) assert.ok(p.y >= p.ideal - 0.001, 'events are only pushed down, never up');
});

test('measured header heights push stations down', () => {
  const tall = layoutMap(ERAS, PEOPLE, { width: 360, heads: { exile: 400 } });
  const z = tall.zones.find((x) => x.id === 'exile');
  assert.equal(z.head, 400);
  const first = tall.stations.filter((s) => s.zone === 'exile').sort((a, b) => a.y - b.y)[0];
  assert.ok(first.y >= z.y0 + 400);
});

test('yToYear never returns year 0 (there is no year 0)', () => {
  const anchors = [{ year: -4, y: 0 }, { year: 30, y: 340 }];
  for (let y = 0; y <= 340; y++) assert.notEqual(yToYear(anchors, y), 0, `y=${y}`);
  assert.equal(Object.is(yToYear(anchors, 40), -0), false);
});

test('a side lane re-entering in a later era (gathering) sits on a row of its own', () => {
  const L = layoutMap(ERAS, PEOPLE, { width: 390 });
  const g = L.stations.find((s) => s.id === 'gathering-keys');
  assert.ok(g, 'gathering station exists');
  assert.equal(L.stations.filter((s) => s.y === g.y).length, 1);
});

test('the kingdom splits before Rehoboam: Rehoboam (Judah) and Jeroboam (Israel) share the first row', () => {
  const L = layoutMap(ERAS, PEOPLE, { width: 390 });
  const by = Object.fromEntries(L.stations.map((s) => [s.id, s]));
  assert.equal(by.rehoboam.y, by['jeroboam-1'].y);
});

test('reading the map top to bottom is chronological (by placement year)', () => {
  const L = layoutMap(ERAS, PEOPLE, { width: 390 });
  const s = [...L.stations].sort((a, b) => a.y - b.y);
  let prev = s[0];
  for (const x of s.slice(1)) {
    assert.ok(placeYear(x.p) >= placeYear(prev.p) || x.y === prev.y, `${x.id} (${placeYear(x.p)}) sits below ${prev.id} (${placeYear(prev.p)})`);
    if (placeYear(x.p) > placeYear(prev.p)) prev = x;
  }
});

test('a branch station never shares the row where its branch rejoins (Esther stays on the Persia line)', () => {
  const L = layoutMap(ERAS, PEOPLE, { width: 390 });
  const by = Object.fromEntries(L.stations.map((s) => [s.id, s]));
  assert.ok(by.esther.y < by.ezra.y);
});

test('desktop world column: every event stays inside its own era (no 1392 beside 1820) and none overlap', async () => {
  const { placeWorld, worldZoneCounts } = await import('../js/layout.js');
  const GAP = 58;
  const probe = layoutMap(ERAS, PEOPLE, { width: 760 });
  const counts = worldZoneCounts(WORLD, probe);
  const L = layoutMap(ERAS, PEOPLE, { width: 760, minBody: Object.fromEntries(Object.entries(counts).map(([id, n]) => [id, n * GAP])) });
  const placed = placeWorld(WORLD, L.anchors, GAP, L.zones);
  const zoneAt = (y) => L.zones.find((z) => y >= z.y0 && y < z.y1) ?? L.zones.at(-1);
  for (const p of placed) {
    const z = zoneAt(p.ideal);
    assert.ok(p.y >= z.y0 && p.y + GAP <= z.y1 + 1, `${p.w.id} (${p.w.year}) placed outside ${z.id}`);
  }
  const ys = placed.map((p) => p.y).sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= GAP - 0.5, 'overlap');
});
