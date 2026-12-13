// World history shown beside the stem. region: neareast | europe | asia | korea | americas
// Kept short and widely agreed; legendary dates are labelled 전승 in the text.
export const WORLD = [
  // 족장 시대
  { id: 'w-indus', era: 'patriarchs', year: -2600, approx: true, region: 'asia', text: '인더스강 유역에 도시 문명이 번성' },
  { id: 'w-pyramid', era: 'patriarchs', year: -2560, approx: true, region: 'neareast', text: '이집트 기자의 대피라미드 건설' },
  { id: 'w-gojoseon', era: 'patriarchs', year: -2333, approx: true, region: 'korea', text: '단군이 고조선을 세웠다고 전해짐 (전승)' },
  { id: 'w-hammurabi', era: 'patriarchs', year: -1754, approx: true, region: 'neareast', text: '바벨론의 함무라비 법전' },

  // 출애굽 시대
  { id: 'w-shang', era: 'exodus', year: -1600, approx: true, region: 'asia', text: '중국 상(商)나라 건국' },
  { id: 'w-new-kingdom', era: 'exodus', year: -1550, approx: true, region: 'neareast', text: '이집트 신왕국 시작, 국력이 절정에 이름' },
  { id: 'w-bronze-korea', era: 'exodus', year: -1500, approx: true, region: 'korea', text: '한반도에 청동기 문화가 퍼지기 시작' },

  // 사사 시대
  { id: 'w-tut', era: 'judges', year: -1330, approx: true, region: 'neareast', text: '이집트 투탕카멘 왕 재위' },
  { id: 'w-ramesses', era: 'judges', year: -1279, approx: true, region: 'neareast', text: '이집트 람세스 2세 즉위' },
  { id: 'w-troy', era: 'judges', year: -1200, approx: true, region: 'europe', text: '트로이 전쟁 (그리스 전승)' },

  // 통일 왕국
  { id: 'w-zhou', era: 'united', year: -1046, approx: true, region: 'asia', text: '중국 주(周)나라가 상나라를 무너뜨림' },
  { id: 'w-phoenician', era: 'united', year: -1050, approx: true, region: 'neareast', text: '페니키아 문자 — 오늘날 알파벳의 뿌리' },
  { id: 'w-tyre', era: 'united', year: -980, approx: true, region: 'neareast', text: '두로 왕 히람, 솔로몬 성전 건축에 백향목을 보냄' },

  // 분열 왕국
  { id: 'w-olympics', era: 'divided', year: -776, approx: false, region: 'europe', text: '그리스에서 첫 올림피아 경기' },
  { id: 'w-rome', era: 'divided', year: -753, approx: true, region: 'europe', text: '로마 건국 (전승)' },
  { id: 'w-sennacherib', era: 'divided', year: -701, approx: false, region: 'neareast', text: '앗수르 산헤립이 예루살렘을 포위했으나 물러감' },
  { id: 'w-nineveh', era: 'divided', year: -612, approx: false, region: 'neareast', text: '니느웨 함락, 앗수르 제국 몰락' },
  { id: 'w-gojoseon-iron', era: 'divided', year: -700, approx: true, region: 'korea', text: '고조선이 요동·한반도 북부에서 세력을 키움' },

  // 바벨론 포로와 귀환
  { id: 'w-nebuchadnezzar', era: 'exile', year: -605, approx: false, region: 'neareast', text: '느부갓네살, 바벨론 왕으로 즉위' },
  { id: 'w-cyrus', era: 'exile', year: -539, approx: false, region: 'neareast', text: '바사 왕 고레스가 바벨론을 정복' },
  { id: 'w-confucius', era: 'exile', year: -551, approx: true, region: 'asia', text: '공자 출생 (주전 551–479년)' },
  { id: 'w-marathon', era: 'exile', year: -490, approx: false, region: 'europe', text: '마라톤 전투, 그리스가 바사 군대를 물리침' },
  { id: 'w-athens', era: 'exile', year: -450, approx: true, region: 'europe', text: '아테네 민주정과 파르테논 신전' },

  // 신구약 중간기
  { id: 'w-alexander', era: 'intertestament', year: -332, approx: false, region: 'neareast', text: '알렉산더 대왕이 유대를 포함한 근동을 정복' },
  { id: 'w-qin', era: 'intertestament', year: -221, approx: false, region: 'asia', text: '진시황이 중국을 통일' },
  { id: 'w-wiman', era: 'intertestament', year: -108, approx: false, region: 'korea', text: '한나라가 고조선을 무너뜨림' },
  { id: 'w-maccabees', era: 'intertestament', year: -164, approx: false, region: 'neareast', text: '마카비 가문이 성전을 되찾아 정결하게 함' },
  { id: 'w-pompey', era: 'intertestament', year: -63, approx: false, region: 'neareast', text: '로마 폼페이우스가 예루살렘을 점령' },
  { id: 'w-three-kingdoms', era: 'intertestament', year: -57, approx: true, region: 'korea', text: '신라(주전 57)·고구려(주전 37)·백제(주전 18) 건국 (전승)' },
  { id: 'w-augustus', era: 'intertestament', year: -27, approx: false, region: 'europe', text: '아우구스투스, 로마 제국 첫 황제' },

  // 신약 시대
  { id: 'w-herod', era: 'nt', year: -4, approx: true, region: 'neareast', text: '헤롯 대왕 사망 — 성전을 크게 증축했던 왕' },
  { id: 'w-nero', era: 'nt', year: 64, approx: false, region: 'europe', text: '로마 대화재, 네로의 그리스도인 박해' },
  { id: 'w-temple-70', era: 'nt', year: 70, approx: false, region: 'neareast', text: '로마가 예루살렘과 성전을 파괴' },
  { id: 'w-goguryeo', era: 'nt', year: 53, approx: true, region: 'korea', text: '고구려 태조왕, 나라의 기틀을 세움' },

  // 몰몬경 시대 (같은 시기 미대륙과 세계)
  { id: 'w-olmec', era: 'bom', year: -500, approx: true, region: 'americas', text: '메소아메리카 올멕 문명의 후기 (라벤타)' },
  { id: 'w-ashoka', era: 'bom', year: -260, approx: true, region: 'asia', text: '인도 아소카 왕의 마우리아 제국' },
  { id: 'w-teotihuacan', era: 'bom', year: 100, approx: true, region: 'americas', text: '멕시코 테오티우아칸, 거대한 피라미드 도시' },
  { id: 'w-maya', era: 'bom', year: 250, approx: true, region: 'americas', text: '마야 문명의 고전기 시작' },

  // 대배도
  { id: 'w-milan', era: 'apostasy', year: 313, approx: false, region: 'europe', text: '밀라노 칙령, 로마가 기독교를 공인' },
  { id: 'w-nicaea', era: 'apostasy', year: 325, approx: false, region: 'europe', text: '니케아 공의회 — 신회에 대한 교리를 회의로 정함' },
  { id: 'w-rome-fall', era: 'apostasy', year: 476, approx: false, region: 'europe', text: '서로마 제국 멸망' },
  { id: 'w-bar-kokhba', era: 'apostasy', year: 135, approx: false, region: 'neareast', text: '바르 코흐바 반란 진압 후 유대인이 예루살렘에서 쫓겨나 흩어짐' },
  { id: 'w-silla-unify', era: 'apostasy', year: 676, approx: false, region: 'korea', text: '신라의 삼국 통일' },
  { id: 'w-goryeo', era: 'apostasy', year: 918, approx: false, region: 'korea', text: '왕건이 고려를 세움' },
  { id: 'w-jikji', era: 'apostasy', year: 1377, approx: false, region: 'korea', text: '고려에서 금속활자로 「직지」를 인쇄' },
  { id: 'w-joseon', era: 'apostasy', year: 1392, approx: false, region: 'korea', text: '이성계가 조선을 세움' },
  { id: 'w-hangul', era: 'apostasy', year: 1446, approx: false, region: 'korea', text: '세종대왕, 훈민정음 반포' },
  { id: 'w-gutenberg', era: 'apostasy', year: 1455, approx: true, region: 'europe', text: '구텐베르크 인쇄기로 성경을 인쇄' },
  { id: 'w-columbus', era: 'apostasy', year: 1492, approx: false, region: 'americas', text: '콜럼버스가 아메리카 대륙에 도착' },
  { id: 'w-reformation', era: 'apostasy', year: 1517, approx: false, region: 'europe', text: '루터의 95개 논제, 종교개혁 시작' },
  { id: 'w-kjv', era: 'apostasy', year: 1611, approx: false, region: 'europe', text: '영어 킹제임스 성경 출판' },
  { id: 'w-independence', era: 'apostasy', year: 1776, approx: false, region: 'americas', text: '미국 독립 선언' },
  { id: 'w-bill-of-rights', era: 'apostasy', year: 1791, approx: false, region: 'americas', text: '미국 권리장전 — 종교의 자유 보장' },

  // 회복과 현대
  { id: 'w-aliyah', era: 'restoration', year: 1882, approx: false, region: 'neareast', text: '유대인들이 조상의 땅으로 돌아오기 시작 (제1차 알리야)' },
  { id: 'w-civil-war', era: 'restoration', year: 1861, approx: false, region: 'americas', text: '미국 남북전쟁 (1861–1865)' },
  { id: 'w-korea-annex', era: 'restoration', year: 1910, approx: false, region: 'korea', text: '국권 피탈, 일제 강점기 시작' },
  { id: 'w-ww1', era: 'restoration', year: 1914, approx: false, region: 'europe', text: '제1차 세계대전 (1914–1918)' },
  { id: 'w-ww2', era: 'restoration', year: 1939, approx: false, region: 'europe', text: '제2차 세계대전 (1939–1945)' },
  { id: 'w-liberation', era: 'restoration', year: 1945, approx: false, region: 'korea', text: '광복' },
  { id: 'w-israel-state', era: 'restoration', year: 1948, approx: false, region: 'neareast', text: '이스라엘 국가 수립' },
  { id: 'w-korean-war', era: 'restoration', year: 1950, approx: false, region: 'korea', text: '한국전쟁 — 후기 성도 군인들이 한국에서 복음을 전함' },
  { id: 'w-korea-dedicated', era: 'restoration', year: 1955, approx: false, region: 'korea', text: '조셉 필딩 스미스 장로가 복음 전파를 위해 한국을 헌납, 한국 지방부 조직' },
  { id: 'w-korea-mission', era: 'restoration', year: 1962, approx: false, region: 'korea', text: '한국 선교부 조직' },
  { id: 'w-korean-bom', era: 'restoration', year: 1967, approx: false, region: 'korea', text: '한국어 몰몬경 출판' },
  { id: 'w-moon', era: 'restoration', year: 1969, approx: false, region: 'americas', text: '아폴로 11호 달 착륙' },
  { id: 'w-seoul-stake', era: 'restoration', year: 1973, approx: false, region: 'korea', text: '서울 스테이크 조직 — 아시아 본토 첫 스테이크' },
  { id: 'w-seoul-temple', era: 'restoration', year: 1985, approx: false, region: 'korea', text: '서울 한국 성전 헌납' },
  { id: 'w-seoul-olympics', era: 'restoration', year: 1988, approx: false, region: 'korea', text: '서울 올림픽' },
];
