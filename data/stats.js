// Church statistics at the end of each president's tenure. Sources listed per entry.
//
// Conventions:
// - membership / stakes / missions / wardsBranches / missionaries are YEAR-END (Dec 31) figures
//   for the year in `asOf` (the tenure's final year), from the annual statistical report where one
//   exists, otherwise the Deseret News Church Almanac table (via Church News).
//   Exception: Russell M. Nelson uses year-end 2024 (he died Sept 2025; the 2025 year-end report
//   is used for Dallin H. Oaks as "latest available").
// - templesOperating = dedicated temples in the Church's official numbering on the date of the
//   president's death (Kirtland and Nauvoo are not in that numbering). Oaks: as of Nov 2026.
// - templesAnnounced = temples announced between the start and end of the tenure.
// - missionaries = full-time (teaching) missionaries; annual reports did not list them before 1977.
// - null = no reliable figure found.

const ALMANAC = 'https://www.thechurchnews.com/2010/3/22/23228581/church-statistics/';
const WP_TEMPLES = 'https://en.wikipedia.org/wiki/List_of_temples_of_The_Church_of_Jesus_Christ_of_Latter-day_Saints';
const TEMPLE_STATS = 'https://churchofjesuschristtemples.org/statistics/presidents/';

export const STATS = {
  'joseph-smith': {
    asOf: 1844, membership: 26146, templesOperating: 0, templesAnnounced: null, missionaries: null,
    missions: 3, stakes: 2, wardsBranches: 272,
    notes: [
      '1836년 첫 성전인 커틀랜드 성전을 헌납했으나, 1838년 이후 교회가 소유하지 못했다.',
      '나부 성전은 그의 순교 후인 1846년에 헌납되었다.',
    ],
    sources: [ALMANAC, WP_TEMPLES, TEMPLE_STATS],
  },
  'brigham-young': {
    asOf: 1877, membership: 115065, templesOperating: 1, templesAnnounced: 4, missionaries: null,
    missions: 8, stakes: 20, wardsBranches: 537,
    notes: [
      '1847년 솔트레이크 성전 부지를 지정했다.',
      '1877년 세인트조지 유타 성전이 헌납되어 현재 운영 중인 가장 오래된 성전이 되었다.',
    ],
    sources: [ALMANAC, WP_TEMPLES, TEMPLE_STATS],
  },
  'john-taylor': {
    asOf: 1887, membership: 173029, templesOperating: 2, templesAnnounced: 0, missionaries: null,
    missions: 12, stakes: 31, wardsBranches: 686,
    notes: ['1884년 로건 유타 성전이 헌납되었다.'],
    sources: [ALMANAC, WP_TEMPLES, TEMPLE_STATS],
  },
  'wilford-woodruff': {
    asOf: 1898, membership: 267251, templesOperating: 4, templesAnnounced: 0, missionaries: null,
    missions: 20, stakes: 40, wardsBranches: 917,
    notes: [
      '1888년 맨타이 유타 성전이 헌납되었다.',
      '1893년 40년에 걸친 공사 끝에 솔트레이크 성전을 헌납했다.',
    ],
    sources: [ALMANAC, WP_TEMPLES, TEMPLE_STATS],
  },
  'lorenzo-snow': {
    asOf: 1901, membership: 292931, templesOperating: 4, templesAnnounced: 0, missionaries: null,
    missions: 21, stakes: 50, wardsBranches: 1019,
    notes: [
      '재임 중 새로 발표되거나 헌납된 성전은 없었다.',
      '1901년 일본 선교부가 열려 아시아 선교가 시작되었다.',
    ],
    sources: [ALMANAC, WP_TEMPLES, TEMPLE_STATS],
  },
  'joseph-f-smith': {
    asOf: 1918, membership: 495962, templesOperating: 4, templesAnnounced: 2, missionaries: null,
    missions: 22, stakes: 75, wardsBranches: 1452,
    notes: [
      '1913년 앨버타 카드스턴 성전을, 1915년 하와이 라이에 성전을 발표했다.',
      '라이에 성전은 그의 사후인 1919년에 미국 본토 밖 첫 성전으로 헌납되었다.',
    ],
    sources: [ALMANAC, WP_TEMPLES, TEMPLE_STATS],
  },
  'heber-j-grant': {
    asOf: 1945, membership: 979454, templesOperating: 7, templesAnnounced: 3, missionaries: null,
    missions: 38, stakes: 153, wardsBranches: 2204,
    notes: [
      '1923년 카드스턴 앨버타 성전이 미국 밖 첫 성전으로 헌납되었다.',
      '1927년 메사 애리조나 성전이 헌납되었다.',
    ],
    sources: [ALMANAC, WP_TEMPLES, TEMPLE_STATS],
  },
  'george-albert-smith': {
    asOf: 1951, membership: 1147157, templesOperating: 8, templesAnnounced: 0, missionaries: null,
    missions: 42, stakes: 191, wardsBranches: 3080,
    notes: ['1945년 아이다호폴스 아이다호 성전을 헌납했다.'],
    sources: [ALMANAC, WP_TEMPLES, TEMPLE_STATS],
  },
  'david-o-mckay': {
    asOf: 1970, membership: 2930810, templesOperating: 13, templesAnnounced: 7, missionaries: null,
    missions: 94, stakes: 537, wardsBranches: 6865,
    notes: [
      '1955년 스위스 베른 성전이 유럽 첫 성전으로 헌납되었다.',
      '1961년 BYU에 선교사 언어 훈련 기관이 세워졌다(선교사 훈련원의 전신).',
    ],
    sources: [
      'https://www.churchofjesuschrist.org/study/general-conference/1971/04/statistical-report-1970?lang=eng',
      ALMANAC, WP_TEMPLES, TEMPLE_STATS,
      'https://newsroom.churchofjesuschrist.org/article/a-look-back-at-100-years-of-missionary-training-centers',
    ],
  },
  'joseph-fielding-smith': {
    asOf: 1972, membership: 3227790, templesOperating: 15, templesAnnounced: 0, missionaries: null,
    missions: 101, stakes: 592, wardsBranches: 7285,
    notes: ['1972년 오그던 유타 성전과 프로보 유타 성전이 헌납되었다.'],
    sources: [
      'https://www.churchofjesuschrist.org/study/general-conference/1973/04/statistical-report-1972?lang=eng',
      ALMANAC, WP_TEMPLES, TEMPLE_STATS,
    ],
  },
  'harold-b-lee': {
    asOf: 1973, membership: 3321556, templesOperating: 15, templesAnnounced: 0, missionaries: null,
    missions: 108, stakes: 630, wardsBranches: 7554,
    notes: ['재임 중 새로 발표되거나 헌납된 성전은 없었다.'],
    sources: [
      'https://www.churchofjesuschrist.org/study/general-conference/1974/04/statistical-report-1973?lang=eng',
      ALMANAC, WP_TEMPLES, TEMPLE_STATS,
    ],
  },
  'spencer-w-kimball': {
    asOf: 1985, membership: 5919483, templesOperating: 36, templesAnnounced: 31, missionaries: 29265,
    missions: 188, stakes: 1582, wardsBranches: 15005,
    notes: [
      '1978년 상파울루 성전이 남미 첫 성전, 1980년 도쿄 성전이 아시아 첫 성전으로 헌납되었다.',
      '서울 한국 성전은 그가 발표했으며 사후인 1985년 12월에 헌납되었다.',
    ],
    sources: [
      'https://www.churchofjesuschrist.org/study/ensign/1986/05/statistical-report-1985?lang=eng',
      'https://www.lds.org/new-era/1985/12/president-spencer-w-kimball?lang=eng',
      'https://www.churchofjesuschrist.org/temples/details/seoul-korea-temple',
      ALMANAC, WP_TEMPLES, TEMPLE_STATS,
    ],
  },
  'ezra-taft-benson': {
    asOf: 1994, membership: 9024569, templesOperating: 45, templesAnnounced: 9, missionaries: 47311,
    missions: 303, stakes: 2008, wardsBranches: 21774,
    notes: ['1987년 프랑크푸르트 독일 성전이 헌납되었다.'],
    sources: [
      'https://www.churchofjesuschrist.org/study/ensign/1995/05/statistical-report-1994?lang=eng',
      WP_TEMPLES, TEMPLE_STATS,
    ],
  },
  'howard-w-hunter': {
    asOf: 1995, membership: 9340898, templesOperating: 47, templesAnnounced: 3, missionaries: 48631,
    missions: 307, stakes: 2150, wardsBranches: 22697,
    notes: [
      '회원들에게 성전을 회원 됨의 위대한 상징으로 삼으라고 권고했다.',
      '1995년 1월 바운티풀 유타 성전을 헌납했다.',
    ],
    sources: [
      'https://www.churchofjesuschrist.org/study/ensign/1996/05/statistical-report-1995?lang=eng',
      WP_TEMPLES, TEMPLE_STATS,
    ],
  },
  'gordon-b-hinckley': {
    asOf: 2008, membership: 13508509, templesOperating: 124, templesAnnounced: 79, missionaries: 52494,
    missions: 348, stakes: 2818, wardsBranches: 28109,
    notes: [
      '1997년 소형 성전 설계를 도입해 성전 수를 크게 늘렸다.',
      '2000년 한 해에만 34개 성전이 헌납되었다.',
    ],
    sources: [
      'https://www.churchofjesuschrist.org/study/general-conference/2009/04/statistical-report-2008?lang=eng',
      'https://www.churchofjesuschrist.org/study/ensign/2008/05/statistical-report-2007?lang=eng',
      'https://www.deseret.com/2008/1/31/20381314/president-gordon-b-hinckley-dies-at-age-97/',
      WP_TEMPLES, TEMPLE_STATS,
    ],
  },
  'thomas-s-monson': {
    asOf: 2018, membership: 16313735, templesOperating: 159, templesAnnounced: 45, missionaries: 65137,
    missions: 407, stakes: 3383, wardsBranches: 30536,
    notes: ['2012년 선교사 최소 연령을 남성 18세, 여성 19세로 낮췄다.'],
    sources: [
      'https://www.churchofjesuschrist.org/study/liahona/2019/05/statistical-report-2018',
      'https://www.deseret.com/faith/2024/10/24/countdown-to-200-latter-day-saint-temples/',
      'https://newsroom.churchofjesuschrist.org/article/church-lowers-age-requirement-for-missionary-service',
      WP_TEMPLES, TEMPLE_STATS,
    ],
  },
  'russell-m-nelson': {
    asOf: 2024, membership: 17509781, templesOperating: 208, templesAnnounced: 200, missionaries: 74127,
    missions: 450, stakes: 3608, wardsBranches: 31676,
    notes: [
      '재임 7년 동안 200개 성전을 발표했다.',
      '2022년 부산 한국 성전을 발표했다.',
    ],
    sources: [
      'https://newsroom.churchofjesuschrist.org/article/compare-church-statistical-reports-from-2022-to-2024',
      'https://www.thechurchnews.com/temples/2025/09/30/by-the-numbers-look-200-temples-announced-president-nelson-7-years/',
      'https://www.churchofjesuschrist.org/temples/details/busan-korea-temple',
    ],
  },
  'dallin-h-oaks': {
    asOf: 2025, membership: 17887212, templesOperating: 231, templesAnnounced: 3, missionaries: 78596,
    missions: 451, stakes: 3695, wardsBranches: 32046,
    notes: ['취임 첫 1년 동안 13개 성전이 헌납되었다.'],
    sources: [
      'https://newsroom.churchofjesuschrist.org/article/2025-statistical-report',
      'https://www.thechurchnews.com/members/2026/04/05/2025-statisical-report-church-of-jesus-christ-april-2026-general-conference/',
      'https://www.deseret.com/faith/2026/10/02/temple-status-update-president-dallin-oaks-first-year',
      'https://www.deseret.com/faith/2026/11/23/church-of-jesus-christ-leaders-dedicate-temples-in-california-mexico/',
    ],
  },
};

// Regional breakdown, year-end 2025, from the Church's Facts and Statistics continent/country pages.
// Continents follow the Church's own grouping: "북아메리카" includes Mexico, Central America and the
// Caribbean. temples = dedicated temples (includes those closed for renovation). Stakes are read from
// the data embedded in each page (not shown on screen). No figures are summed by hand.
export const REGIONS = {
  asOf: 2025,
  rows: [
    { id: 'north-america', name: '북아메리카(멕시코·중미·카리브 포함)', membership: 9807340, stakes: 2196, wardsBranches: 18501, missions: 187, temples: 135 },
    { id: 'south-america', name: '남아메리카', membership: 4517233, stakes: 739, wardsBranches: 5547, missions: 104, temples: 31 },
    { id: 'europe', name: '유럽', membership: 528704, stakes: 131, wardsBranches: 1280, missions: 38, temples: 14 },
    { id: 'africa', name: '아프리카', membership: 1046270, stakes: 271, wardsBranches: 3220, missions: 54, temples: 8 },
    { id: 'asia', name: '아시아', membership: 1343071, stakes: 212, wardsBranches: 2192, missions: 51, temples: 11 },
    { id: 'pacific', name: '오세아니아·태평양', membership: 629697, stakes: 146, wardsBranches: 1306, missions: 17, temples: 12 },
    { id: 'korea', name: '대한민국', membership: 89092, stakes: 12, wardsBranches: 99, missions: 3, temples: 1 },
  ],
  sources: [
    'https://www.churchofjesuschrist.org/learn/facts-statistics/north-america?lang=eng',
    'https://www.churchofjesuschrist.org/learn/facts-statistics/south-america?lang=eng',
    'https://www.churchofjesuschrist.org/learn/facts-statistics/europe?lang=eng',
    'https://www.churchofjesuschrist.org/learn/facts-statistics/africa?lang=eng',
    'https://www.churchofjesuschrist.org/learn/facts-statistics/asia?lang=eng',
    'https://www.churchofjesuschrist.org/learn/facts-statistics/oceania?lang=eng',
    'https://www.churchofjesuschrist.org/learn/facts-statistics/south-korea?lang=eng',
  ],
};
