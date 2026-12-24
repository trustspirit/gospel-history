// Pure helpers shared by the page, tests and the review export.
// Years: negative = BC (주전), positive = AD (주후). There is no year 0.

const MODERN = 1000; // AD years from here on are shown without "주후"

const prefix = (y) => (y < 0 ? '주전 ' : y < MODERN ? '주후 ' : '');
const abs = (y) => Math.abs(y);

export function formatYear(year, approx = false) {
  return `${approx ? '약 ' : ''}${prefix(year)}${abs(year)}년`;
}

// A person's date as shown: dateLabel where scripture gives no year (e.g. the Jaredites), else the range.
export const personDate = (p) => p.dateLabel ?? formatRange(p.from, p.to, p.approx);

export function formatRange(from, to, approx = false) {
  const head = approx ? '약 ' : '';
  if (to === undefined) return formatYear(from, approx);
  if (to === null) return `${head}${prefix(from)}${abs(from)}년–`;
  if (from === to) return formatYear(from, approx);
  if (prefix(from) === prefix(to) || (from > 0 && to >= MODERN && from < MODERN)) {
    return `${head}${prefix(from)}${abs(from)}–${abs(to)}년`;
  }
  return `${head}${prefix(from)}${abs(from)}년–${prefix(to)}${abs(to)}년`;
}

export const ROLES = ['prophet', 'king', 'woman', 'apostle', 'christ', 'leader', 'event'];
export const LANES = ['main', 'judah', 'israel', 'babylon', 'bom', 'jaredite'];
export const REGIONS = ['neareast', 'europe', 'asia', 'korea', 'americas'];
const GROUPS = ['ot', 'nt', 'bom', 'modern'];
const LAYOUTS = ['single', 'split', 'compressed'];
const SLACK = 50; // years a person may sit outside their era's range

const isUrlOk = (u) => typeof u === 'string' && u.startsWith('https://www.churchofjesuschrist.org/') && u.includes('lang=kor');

export function validate({ eras, people, world }) {
  const errors = [];
  const ids = new Set();
  const seen = (kind, id) => {
    if (ids.has(id)) errors.push(`${kind} ${id}: duplicate id`);
    ids.add(id);
  };
  const eraById = new Map(eras.map((e) => [e.id, e]));

  for (const e of eras) {
    seen('era', e.id);
    if (!e.name || !e.color || !GROUPS.includes(e.group) || !LAYOUTS.includes(e.layout)) errors.push(`era ${e.id}: missing or invalid field`);
    else if (!(e.from <= e.to)) errors.push(`era ${e.id}: from > to`);
  }

  for (const p of people) {
    seen('person', p.id);
    const era = eraById.get(p.era);
    if (!era) { errors.push(`person ${p.id}: unknown era ${p.era}`); continue; }
    if (!p.name || !p.summary || typeof p.from !== 'number') { errors.push(`person ${p.id}: missing field`); continue; }
    if (!ROLES.includes(p.role) || !LANES.includes(p.lane)) { errors.push(`person ${p.id}: invalid role/lane`); continue; }
    if (typeof p.to === 'number' && p.from > p.to) { errors.push(`person ${p.id}: from > to`); continue; }
    if (p.from < era.from - SLACK || p.from > era.to + SLACK) { errors.push(`person ${p.id}: year outside era ${era.id}`); continue; }
    if (!Array.isArray(p.refs) || p.refs.some((r) => !r.label || !isUrlOk(r.url))) { errors.push(`person ${p.id}: bad refs`); continue; }
    if (p.link && !eraById.has(p.link)) errors.push(`person ${p.id}: link to unknown era ${p.link}`);
  }

  for (const w of world) {
    seen('world', w.id);
    const era = eraById.get(w.era);
    if (!era) { errors.push(`world ${w.id}: unknown era ${w.era}`); continue; }
    if (!w.text || !REGIONS.includes(w.region) || typeof w.year !== 'number') errors.push(`world ${w.id}: missing or invalid field`);
  }
  return errors;
}

const byYear = (key) => (a, b) => a[key] - b[key];

export function groupByEra(eras, people, world) {
  return eras.map((era) => ({
    era,
    people: people.filter((p) => p.era === era.id).sort(byYear('from')),
    world: world.filter((w) => w.era === era.id).sort(byYear('year')),
  }));
}

const STEPS = [10, 25, 50, 100, 250, 500, 1000, 2000];

export function eraTicks(era, maxTicks = 5) {
  for (const step of STEPS) {
    const ticks = [];
    for (let y = Math.ceil(era.from / step) * step; y <= era.to; y += step) ticks.push(y);
    if (ticks.length <= maxTicks && ticks.length > 0) return ticks.map((y) => (y === 0 ? 1 : y));
  }
  return [era.from];
}

// What an address names: '#restoration' an era, '#person=nephi' a person or event on the map. Anything else is null.
export function targetOf(hash, peopleById, erasById) {
  const id = hash.replace(/^#/, '');
  if (Object.hasOwn(erasById, id)) return { era: id };
  const person = id.match(/^person=(.+)$/)?.[1];
  return person && Object.hasOwn(peopleById, person) ? { person } : null;
}

// Where the reader is, for a page that shows this one in a frame and opens it there again (js/host.js): the open person,
// else the year under the playhead, else ('') the beginning.
export const placeHash = ({ person, year }) => (person ? `#person=${person}` : year == null ? '' : `#at=${year}`);
export const yearIn = (hash) => {
  const year = hash.match(/^#at=(-?\d{1,4})$/)?.[1];
  return year ? Number(year) : null;
};
