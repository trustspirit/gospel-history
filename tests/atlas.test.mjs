import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PEOPLE } from '../data/people.js';
import { ATLAS, NOT_IN_ATLAS, atlasLinks } from '../data/atlas.js';

const byId = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));

test('every person is either linked to Scripture Atlas or listed as not in it; events are not linked', () => {
  const people = PEOPLE.filter((p) => p.role !== 'event').map((p) => p.id);
  assert.deepEqual([...Object.keys(ATLAS), ...NOT_IN_ATLAS].sort(), [...people].sort());
});

test('atlasLinks: a link per person, named, and none for events or people the atlas lacks', () => {
  assert.deepEqual(atlasLinks(byId.joshua), [
    { name: '여호수아', url: 'https://trustspirit.github.io/scripture-atlas/#person=joshua' },
  ]);
  assert.deepEqual(atlasLinks(byId['adam-eve']).map((l) => [l.name, l.url.split('=')[1]]), [['아담', 'adam'], ['이브', 'eve']]);
  assert.deepEqual(atlasLinks(byId.malachi), []);
  assert.deepEqual(atlasLinks(byId['first-vision']), []);
});

test('namesakes lead to the right person', () => {
  const to = (id) => ATLAS[id].map(([atlasId]) => atlasId);
  assert.deepEqual(to('jacob'), ['jacob-israel', 'rachel']);
  assert.deepEqual(to('jacob-bom'), ['jacob-son-of-lehi']);
  assert.deepEqual(to('nephi'), ['nephi-son-of-lehi']);
  assert.deepEqual(to('nephi-helaman'), ['nephi-son-of-helaman']);
  assert.deepEqual(to('nephi-3'), ['nephi-son-of-nephi']);
  assert.deepEqual(to('moroni'), ['moroni-son-of-mormon']);
  assert.deepEqual(to('samuel-lamanite'), ['samuel-the-lamanite']);
  assert.deepEqual(to('jeroboam-1'), ['jeroboam']);
});

// The atlas is another repository: checked when it is cloned beside this one (or at ATLAS_DIR).
const file = `${process.env.ATLAS_DIR ?? new URL('../../scripture-atlas', import.meta.url).pathname}/data/people.json`;
test('every linked id is a person of Scripture Atlas', { skip: !existsSync(file) && 'scripture-atlas is not cloned beside this repository' }, () => {
  const people = new Map(JSON.parse(readFileSync(file, 'utf8')).map((p) => [p.id, p]));
  for (const [id, links] of Object.entries(ATLAS)) {
    for (const [atlasId] of links) assert.ok(people.has(atlasId), `${id} → ${atlasId}`);
  }
  // a person added to the atlas later under the same id should be linked, not left out
  for (const id of NOT_IN_ATLAS) assert.ok(!people.has(id), `${id} is in the atlas now`);
});
