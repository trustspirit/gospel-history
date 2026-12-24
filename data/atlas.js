// People who are also in Scripture Atlas (https://github.com/trustspirit/scripture-atlas), which shows on a map the
// places where each one's events happened. Its ids are in its data/people.json; an id retired there keeps working.
export const ATLAS_URL = 'https://trustspirit.github.io/scripture-atlas/';

// The same id in both.
const SAME_ID = [
  'enoch', 'noah', 'melchizedek', 'joshua', 'ruth', 'deborah', 'gideon', 'samson', 'hannah', 'samuel', 'david', 'solomon',
  'ahab', 'elijah', 'elisha', 'jonah', 'rehoboam', 'isaiah', 'hezekiah', 'josiah', 'jeremiah',
  'zedekiah', 'daniel', 'ezekiel', 'zerubbabel', 'esther', 'ezra', 'nehemiah',
  'jesus-christ', 'paul',
  'brother-of-jared', 'ether', 'enos', 'king-benjamin', 'abinadi', 'captain-moroni', 'mormon',
  'joseph-smith', 'brigham-young', 'john-taylor', 'wilford-woodruff', 'lorenzo-snow', 'joseph-f-smith', 'heber-j-grant',
  'george-albert-smith', 'david-o-mckay', 'joseph-fielding-smith', 'harold-b-lee', 'spencer-w-kimball', 'ezra-taft-benson',
  'howard-w-hunter', 'gordon-b-hinckley', 'thomas-s-monson', 'russell-m-nelson', 'dallin-h-oaks',
];

// id here → [[id in the atlas, name on the link]]; the name is left out where it is the one shown here.
export const ATLAS = {
  ...Object.fromEntries(SAME_ID.map((id) => [id, [[id]]])),
  'adam-eve': [['adam', '아담'], ['eve', '이브']],
  abraham: [['abraham', '아브라함'], ['sarah', '사라']],
  isaac: [['isaac', '이삭'], ['rebekah', '리브가']],
  jacob: [['jacob-israel', '야곱'], ['rachel', '라헬']],
  'joseph-egypt': [['joseph-of-egypt', '요셉']],
  moses: [['moses', '모세']],
  saul: [['saul-king']],
  'jeroboam-1': [['jeroboam']],
  lehi: [['lehi', '리하이'], ['sariah', '새라이아']],
  mary: [['mary-mother-of-jesus']],
  'john-baptist': [['john-the-baptist']],
  'peter-james-john': [['peter', '베드로'], ['james-son-of-zebedee', '야고보'], ['john-son-of-zebedee', '요한']],
  'john-revelator': [['john-son-of-zebedee', '요한']],
  'christ-visit': [['jesus-christ', '예수 그리스도']],
  nephi: [['nephi-son-of-lehi']],
  'jacob-bom': [['jacob-son-of-lehi']],
  'mosiah-2': [['mosiah-son-of-benjamin']],
  'alma-elder': [['alma-the-elder']],
  alma: [['alma-the-younger']],
  ammon: [['ammon-son-of-mosiah']],
  helaman: [['helaman-son-of-alma']],
  'nephi-helaman': [['nephi-son-of-helaman', '니파이']],
  'samuel-lamanite': [['samuel-the-lamanite']],
  'nephi-3': [['nephi-son-of-nephi', '니파이']],
  moroni: [['moroni-son-of-mormon']],
};

// People the atlas does not have yet (tests/atlas.test.mjs: a new person here must go in one list or the other).
export const NOT_IN_ATLAS = [
  'jeroboam-2', 'amos', 'hosea', 'hoshea-king', 'joel', 'uzziah', 'micah', 'nahum', 'zephaniah', 'habakkuk',
  'obadiah', 'mulek', 'haggai', 'zechariah', 'malachi', 'mosiah-1', 'gidgiddoni',
];

/** The person's links to the atlas, [{name, url}]; empty when it has none. */
export const atlasLinks = (p) => (ATLAS[p.id] ?? []).map(([id, name = p.name]) => ({ name, url: `${ATLAS_URL}#person=${id}` }));
