import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatYear, formatRange, validate, groupByEra, eraTicks, targetOf, placeHash, yearIn } from '../js/model.js';

const URL_OK = 'https://www.churchofjesuschrist.org/study/scriptures/ot/gen/12?lang=kor';

test('formatYear handles BC/AD and approx', () => {
  assert.equal(formatYear(-2000, true), '약 주전 2000년');
  assert.equal(formatYear(30), '주후 30년');
  assert.equal(formatYear(1830), '1830년');
  assert.equal(formatYear(-586), '주전 586년');
});

test('formatRange shares era prefix and crosses BC/AD boundary', () => {
  assert.equal(formatRange(-1000, -961), '주전 1000–961년');
  assert.equal(formatRange(-4, 30), '주전 4년–주후 30년');
  assert.equal(formatRange(1830, 1844), '1830–1844년');
  assert.equal(formatRange(-2000, undefined, true), '약 주전 2000년');
  assert.equal(formatRange(-4000, -1700, true), '약 주전 4000–1700년');
  assert.equal(formatRange(400, 1830), '주후 400–1830년');
  assert.equal(formatRange(2025, null), '2025년–');
});

const base = () => ({
  eras: [{ id: 'a', name: 'A', group: 'ot', from: -2000, to: -1000, color: '#000', layout: 'single' }],
  people: [{ id: 'p', name: 'P', era: 'a', role: 'prophet', lane: 'main', from: -1500, summary: 's', refs: [{ label: 'x', url: URL_OK }] }],
  world: [{ id: 'w', era: 'a', year: -1200, region: 'korea', text: 't' }],
});

test('validate accepts good data', () => {
  assert.deepEqual(validate(base()), []);
});

test('validate reports each problem once', () => {
  const dup = base(); dup.people.push({ ...dup.people[0] });
  assert.equal(validate(dup).length, 1);
  const noEra = base(); noEra.people[0].era = 'zzz';
  assert.equal(validate(noEra).length, 1);
  const badUrl = base(); badUrl.people[0].refs[0].url = 'https://example.com';
  assert.equal(validate(badUrl).length, 1);
  const rev = base(); rev.people[0].to = -1600;
  assert.equal(validate(rev).length, 1);
  const outside = base(); outside.people[0].from = 500;
  assert.equal(validate(outside).length, 1);
  const badLink = base(); badLink.people[0].link = 'nope';
  assert.equal(validate(badLink).length, 1);
  const badRole = base(); badRole.people[0].role = 'wizard';
  assert.equal(validate(badRole).length, 1);
});

test('groupByEra keeps era order and sorts by year', () => {
  const d = base();
  d.eras.push({ id: 'b', name: 'B', group: 'nt', from: 0, to: 100, color: '#111', layout: 'single' });
  d.people.push({ ...d.people[0], id: 'q', from: -1900 });
  const g = groupByEra(d.eras, d.people, d.world);
  assert.deepEqual(g.map(x => x.era.id), ['a', 'b']);
  assert.deepEqual(g[0].people.map(p => p.id), ['q', 'p']);
  assert.equal(g[1].people.length, 0);
  assert.equal(g[0].world.length, 1);
});

test('eraTicks are round, ascending, in range, at most max', () => {
  for (const era of [{ from: -4000, to: -1700 }, { from: -1000, to: -930 }, { from: 1820, to: 2026 }, { from: 100, to: 1820 }]) {
    const t = eraTicks(era);
    assert.ok(t.length >= 1 && t.length <= 5, JSON.stringify({ era, t }));
    assert.deepEqual([...t].sort((a, b) => a - b), t);
    t.forEach(y => assert.ok(y >= era.from && y <= era.to));
  }
  assert.deepEqual(eraTicks({ from: -4000, to: -1700 }), [-4000, -3500, -3000, -2500, -2000]);
});

test('sourceLabel gives short readable names for every stats source', async () => {
  const { sourceLabel } = await import('../js/stats.js');
  const { STATS, REGIONS } = await import('../data/stats.js');
  assert.equal(sourceLabel('https://www.churchofjesuschrist.org/study/ensign/1986/05/statistical-report-1985?lang=eng'), '1985년 통계 보고서 (엔사인 1986)');
  assert.equal(sourceLabel('https://newsroom.churchofjesuschrist.org/article/2025-statistical-report'), '교회 뉴스룸 · 2025년 통계 보고서');
  assert.equal(sourceLabel('https://www.churchofjesuschrist.org/learn/facts-statistics/south-korea?lang=eng'), '교회 사실과 통계 · 대한민국');
  assert.equal(sourceLabel('https://www.thechurchnews.com/temples/2025/09/30/by-the-numbers/'), 'Church News (2025)');
  const urls = [...Object.values(STATS).flatMap((s) => s.sources ?? []), ...(REGIONS.sources ?? []), ...REGIONS.rows.flatMap((r) => r.sources ?? [])];
  for (const u of urls) { const l = sourceLabel(u); assert.ok(l && l.length <= 40 && !l.startsWith('http'), `${u} → ${l}`); }
});

test('targetOf reads an era or a person from the address', () => {
  const people = { nephi: { id: 'nephi' }, bom: { id: 'bom' } };
  const eras = { restoration: { id: 'restoration' }, bom: { id: 'bom' } };
  const at = (hash) => targetOf(hash, people, eras);
  assert.deepEqual(at('#restoration'), { era: 'restoration' });
  assert.deepEqual(at('#person=nephi'), { person: 'nephi' });
  assert.deepEqual(at('#bom'), { era: 'bom' });
  assert.deepEqual(at('#person=bom'), { person: 'bom' });
  for (const none of ['', '#', '#nephi', '#person=', '#person=nobody', '#person=constructor', '#constructor', '#person=%E0%A4%A', '#stats']) {
    assert.equal(at(none), null, none);
  }
});

test('placeHash names where the reader is, and yearIn reads the year again', () => {
  assert.equal(placeHash({ person: null, year: null }), '');
  assert.equal(placeHash({ person: null, year: -600 }), '#at=-600');
  assert.equal(placeHash({ person: 'nephi', year: -600 }), '#person=nephi');
  for (const year of [-4000, -1, 1, 1830]) assert.equal(yearIn(placeHash({ person: null, year })), year);
  for (const none of ['', '#', '#person=nephi', '#at=', '#at=x', '#at=1e3', '#at=99999', '#at=1830&x=1', '#restoration']) assert.equal(yearIn(none), null, none);
});
