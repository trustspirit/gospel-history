import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../js/model.js';
import { ERAS } from '../data/eras.js';
import { PEOPLE } from '../data/people.js';
import { WORLD } from '../data/world.js';

test('all data validates', () => {
  assert.deepEqual(validate({ eras: ERAS, people: PEOPLE, world: WORLD }), []);
});

test('era order matches the spec', () => {
  assert.deepEqual(ERAS.map((e) => e.id), [
    'patriarchs', 'exodus', 'judges', 'united', 'divided', 'exile',
    'intertestament', 'nt', 'bom', 'apostasy', 'restoration',
  ]);
});

test('every Church president from Joseph Smith to today is present', () => {
  const presidents = PEOPLE.filter((p) => p.era === 'restoration' && p.role === 'prophet');
  assert.ok(presidents.length >= 18, `got ${presidents.length}`);
  assert.equal(presidents.filter((p) => p.to === null).length, 1, 'exactly one living president');
});

test('Christ appears once in the NT and once in the Book of Mormon', () => {
  const christ = PEOPLE.filter((p) => p.role === 'christ');
  assert.deepEqual(christ.map((p) => [p.id, p.era]).sort(), [['christ-visit', 'bom'], ['jesus-christ', 'nt']]);
});

test('Lehi and Mulek link to the Book of Mormon section', () => {
  for (const id of ['lehi', 'mulek']) assert.equal(PEOPLE.find((p) => p.id === id)?.link, 'bom');
});

test('world history: every era has at least two events, Korea at least six', () => {
  for (const era of ERAS) {
    assert.ok(WORLD.filter((w) => w.era === era.id).length >= 2, `era ${era.id}`);
  }
  assert.ok(WORLD.filter((w) => w.region === 'korea').length >= 6);
  assert.ok(WORLD.filter((w) => w.era === 'apostasy').length >= 5);
});

test('key events: known people only, years ascending where given, short text', async () => {
  const { EVENTS } = await import('../data/events.js');
  const ids = new Set(PEOPLE.map((p) => p.id));
  for (const [id, list] of Object.entries(EVENTS)) {
    assert.ok(ids.has(id), `unknown person ${id}`);
    const years = list.map(([y]) => y).filter((y) => y != null);
    assert.deepEqual(years, [...years].sort((a, b) => a - b), `${id} years out of order`);
    for (const [, text] of list) assert.ok(text.length > 0 && text.length <= 40, `${id}: ${text}`);
  }
  const presidents = PEOPLE.filter((p) => p.era === 'restoration' && p.role === 'prophet');
  for (const p of presidents) assert.ok(EVENTS[p.id]?.length, `${p.id} has no events`);
});
