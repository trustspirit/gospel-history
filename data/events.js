// Key events in each person's time, in order. [year | null, text]
// Years are given only where the chronology is reasonably settled; early dates stay null.
// Optional third element: { station, refs, map }. `station` names the map station that already shows the event (it then gets
// no tick of its own); `map: false` keeps a minor event off the map (it stays in the person's list); `refs` link to the
// Church's own sources (scriptures, Church History Topics, conference talks, manuals), in Korean where one exists.
const BASE = 'https://www.churchofjesuschrist.org/study';
const sc = (path, label) => ({ label, url: `${BASE}/scriptures/${path}?lang=kor` });
const ht = (slug, label) => ({ label, url: `${BASE}/history/topics/${slug}?lang=kor` }); // Church History Topics
const gc = (path, label) => ({ label, url: `${BASE}/general-conference/${path}?lang=kor` }); // conference talks
const TEMPLES = ht('temple-dedications-and-dedicatory-prayers', '교회 역사 주제: 성전 헌납과 헌납 기도');
const KOREA = { label: '교회 역사: 대한민국 연대기', url: `${BASE}/history/global-histories/south-korea/kr-chronology?lang=kor` };
// English only where the Church has no Korean edition: the label says so.
const en = (path, label) => ({ label: `${label} (영어)`, url: `${BASE}/${path}?lang=eng` });
const dc = (n) => sc(`dc-testament/dc/${n}`, `교리와 성약 ${n}편`);

export const EVENTS = {
  'adam-eve': [[null, '에덴 동산에서 타락함'], [null, '동산 밖에서 희생 제물을 바치고 복음을 배움'], [null, '아벨과 가인, 셋이 태어남']],
  enoch: [[null, '회개를 외치며 백성을 가르침'], [null, '시온 성을 세움'], [null, '시온 성이 주께로 데려감을 받음']],
  noah: [[null, '방주를 지음'], [null, '대홍수'], [null, '무지개로 성약의 표적을 받음']],
  melchizedek: [[null, '살렘에서 백성을 평화로 이끎'], [null, '아브라함을 축복하고 십일조를 받음']],
  abraham: [[null, '갈대아 우르를 떠남'], [null, '가나안에 이르러 성약을 받음'], [null, '이삭이 태어남'], [null, '모리아 산에서 이삭을 바치라는 시험']],
  isaac: [[null, '리브가와 결혼'], [null, '에서와 야곱이 태어남']],
  jacob: [[null, '벧엘에서 하늘에 닿은 사닥다리 꿈'], [null, '이름이 이스라엘로 바뀜'], [null, '열두 아들이 태어남']],
  'joseph-egypt': [[null, '형들에게 팔려 애굽으로 감'], [null, '바로의 꿈을 해석하고 총리가 됨'], [null, '기근 때 가족과 화해하고 애굽으로 불러들임']],

  moses: [[null, '불붙은 떨기나무에서 부르심을 받음'], [null, '열 가지 재앙과 유월절'], [null, '홍해를 건넘'], [null, '시내 산에서 십계명과 율법을 받음'], [null, '광야에서 40년 동안 백성을 이끎']],
  joshua: [[null, '요단강을 건넘'], [null, '여리고 성이 무너짐'], [null, '땅을 열두 지파에게 나눔']],

  ruth: [[null, '나오미를 따라 베들레헴으로 감'], [null, '보아스와 결혼, 오벳을 낳음']],
  deborah: [[null, '바락과 함께 시스라의 군대를 물리침'], [null, '드보라의 노래']],
  gideon: [[null, '양털로 표적을 구함'], [null, '300명으로 미디안을 물리침']],
  samson: [[null, '나실인으로 태어남'], [null, '블레셋 사람들과 싸움'], [null, '들릴라에게 배반당함']],
  hannah: [[null, '실로의 성막에서 기도함'], [null, '사무엘을 낳아 주께 바침']],
  samuel: [[null, '어린 시절 주의 음성을 들음'], [null, '사울에게 기름을 부음'], [null, '다윗에게 기름을 부음']],

  saul: [[-1095, '이스라엘의 첫 왕이 됨'], [null, '아말렉 전쟁에서 명령을 어김'], [null, '길보아 산 전투에서 죽음']],
  david: [[null, '골리앗을 이김'], [null, '헤브론에서 유다의 왕이 됨'], [null, '예루살렘을 수도로 삼고 언약궤를 옮김']],
  solomon: [[null, '지혜를 구하는 기도'], [null, '예루살렘 성전 건축과 헌납'], [-975, '죽은 뒤 왕국이 나뉨']],

  rehoboam: [[-975, '세금 문제로 열 지파가 떠나 왕국이 나뉨'], [null, '애굽 왕 시삭이 예루살렘을 침공']],
  'jeroboam-1': [[-975, '북왕국 이스라엘의 첫 왕이 됨'], [null, '벧엘과 단에 금송아지를 세움']],
  ahab: [[null, '이세벨과 결혼, 바알 숭배를 들여옴'], [null, '나봇의 포도원을 빼앗음']],
  elijah: [[null, '삼 년 반의 가뭄'], [null, '사르밧 과부의 아들을 살림'], [null, '갈멜 산에서 바알의 선지자들과 대결'], [null, '불수레를 타고 하늘로 올라감']],
  elisha: [[null, '엘리야의 겉옷을 이어받음'], [null, '수넴 여인의 아들을 살림'], [null, '나아만의 나병을 고침']],
  jonah: [[null, '다시스로 도망치다 큰 물고기 뱃속에 들어감'], [null, '니느웨가 회개함']],
  amos: [[null, '벧엘에서 북왕국의 불의를 꾸짖음']],
  hosea: [[null, '고멜과의 결혼으로 주의 사랑을 비유']],
  'hoshea-king': [[-725, '앗수르가 사마리아를 포위'], [-722, '사마리아 함락']],
  'ten-tribes': [[-722, '앗수르가 북왕국 백성을 사로잡아 감'], [null, '흩어진 지파가 다시 모이는 일은 후일에 이루어질 것으로 예언됨']],
  'gathering-keys': [[1836, '커틀랜드 성전에서 모세가 이스라엘 집합의 열쇠를 줌'], [1840, '영국 개종자들의 첫 이민단이 시온(미국)으로 출발'], [null, '오늘날 개종자들은 자기 나라에서 모이고 그곳에 성전이 세워짐']],
  joel: [[null, '메뚜기 재앙과 회개의 부름'], [null, '주의 영을 부어 주시리라는 예언']],
  uzziah: [[null, '나라를 강하게 하고 성벽을 쌓음'], [null, '성전에서 분향하다 나병에 걸림']],
  isaiah: [[-758, '웃시야 왕이 죽던 해에 성전에서 부르심을 받음'], [null, '임마누엘과 고난받는 종의 예언'], [-701, '앗수르의 예루살렘 포위 때 히스기야에게 권고']],
  micah: [[null, '베들레헴에서 메시야가 나실 것을 예언']],
  hezekiah: [[null, '성전을 정결하게 하고 유월절을 지킴'], [null, '실로암 터널을 팜'], [-701, '앗수르의 침공에서 예루살렘이 보호됨']],
  nahum: [[null, '니느웨의 멸망을 예언'], [-612, '니느웨 함락']],
  josiah: [[-621, '성전에서 율법책을 발견'], [null, '우상을 없애고 성약을 새롭게 함'], [-609, '므깃도 전투에서 죽음']],
  zephaniah: [[null, '주의 날과 남은 자의 회복을 예언']],
  jeremiah: [[-626, '선지자로 부르심을 받음'], [null, '예루살렘 멸망을 경고하다 옥에 갇힘'], [-586, '예루살렘 멸망을 목격']],
  habakkuk: [[null, '바벨론의 침공에 대해 주께 질문하고 응답을 받음']],
  lehi: [[-600, '예루살렘의 멸망을 경고'], [-600, '가족과 함께 광야로 떠남'], [null, '생명나무의 시현'], [null, '바다를 건너 약속의 땅에 이름']],
  zedekiah: [[-597, '바벨론이 세운 유다 왕'], [-586, '예루살렘 함락, 아들들이 죽임 당함']],
  obadiah: [[null, '에돔의 심판을 예언']],
  mulek: [[-587, '예루살렘 멸망 때 살아남음'], [null, '미대륙으로 건너가 제이라헤믈라 백성의 조상이 됨']],

  captivity: [[-605, '다니엘과 친구들이 끌려감'], [-597, '여호야긴 왕과 에스겔이 끌려감']],
  daniel: [[null, '왕의 음식을 거절함'], [null, '느부갓네살의 꿈을 해석'], [null, '사자 굴에서 보호받음']],
  ezekiel: [[-593, '그발 강가에서 부르심을 받음'], [null, '마른 뼈 골짜기의 시현'], [null, '새 성전의 시현']],
  'captivity-586': [[-586, '예루살렘 성벽과 성전이 무너짐']],
  'return-537': [[-539, '고레스가 바벨론을 정복'], [-537, '귀환과 제단 재건']],
  zerubbabel: [[-536, '성전 기초를 놓음'], [-515, '두 번째 성전 완공']],
  haggai: [[-520, '성전 건축을 다시 시작하라고 권고']],
  zechariah: [[-520, '성전 재건을 격려'], [null, '나귀를 타고 오실 왕의 예언']],
  esther: [[null, '바사 왕비가 됨'], [null, '하만의 음모에서 유대인을 구함'], [null, '부림절이 시작됨']],
  ezra: [[-458, '두 번째 귀환을 이끎'], [null, '백성에게 율법을 읽어 줌']],
  nehemiah: [[-445, '예루살렘 성벽을 52일 만에 다시 쌓음']],
  malachi: [[null, '십일조에 대해 가르침'], [null, '엘리야가 다시 오리라 예언']],

  mary: [[null, '천사 가브리엘의 방문'], [null, '베들레헴에서 예수님을 낳음']],
  'john-baptist': [[null, '광야에서 회개를 외침'], [null, '요단강에서 예수님께 침례를 베풂'], [null, '헤롯에게 처형됨'], [1829, '아론 신권을 회복']],
  'jesus-christ': [[null, '베들레헴에서 탄생'], [null, '요한에게 침례를 받으심'], [null, '십이사도를 부르심'], [null, '산상 설교'], [null, '겟세마네와 십자가에서 속죄를 이루심'], [null, '부활하심']],
  'peter-james-john': [[null, '갈릴리 바닷가에서 부르심을 받음'], [null, '변형의 산'], [1829, '멜기세덱 신권을 회복']],
  pentecost: [[null, '성신이 임하고 3,000명이 침례받음'], [null, '베드로와 요한이 교회를 이끎']],
  paul: [[null, '다메섹 길에서 개종'], [null, '세 차례 선교 여행'], [null, '로마에서 갇힘']],
  'john-revelator': [[null, '밧모 섬에서 계시록을 받음']],

  nephi: [[-600, '놋쇠판을 얻음'], [null, '아버지의 시현을 보고 해석을 받음'], [null, '배를 지어 바다를 건넘'], [null, '니파이 백성과 레이맨 백성이 나뉨']],
  'jacob-bom': [[null, '성전에서 백성을 가르침'], [null, '시렘과 대면'], [null, '지노스의 감람나무 비유를 기록']],
  'king-benjamin': [[-124, '성전 탑에서 마지막 설교'], [null, '백성이 그리스도의 이름을 받기로 성약']],
  alma: [[null, '천사의 방문으로 회개'], [null, '교회의 대제사와 첫 대판사가 됨'], [null, '앰몬아이하와 조램인에게 선교']],
  'samuel-lamanite': [[-6, '제이라헤믈라 성벽 위에서 예언'], [null, '화살과 돌이 그를 맞히지 못함']],
  'christ-visit': [[34, '폭풍과 지진, 사흘간의 어둠'], [34, '풍요 땅의 성전에 나타나심'], [null, '열두 제자를 부르시고 어린아이들을 축복하심']],
  mormon: [[null, '열 살 때 기록을 맡을 사람으로 정해짐'], [null, '니파이 군대를 이끎'], [385, '쿠모라 전투']],
  moroni: [[421, '판을 쿠모라 산에 묻음'], [1823, '조셉 스미스에게 나타남'], [1827, '금판을 조셉 스미스에게 맡김']],

  'first-vision': [[1820, '팔마이라 근처 숲에서 첫번째 시현']],
  plates: [[1827, '금판을 받음'], [1829, '번역 완료'], [1830, '몰몬경 출판']],
  'church-organized': [[1830, '뉴욕주 페이엣에서 교회 조직']],
  'bom-published': [[1830, '팔마이라에서 5,000부 인쇄']],
  'joseph-smith': [[1830, '교회 조직', { station: 'church-organized' }], [1832, '세 왕국 영광에 관한 시현 (교성 76편)', { refs: [dc(76), ht('the-vision-dc-76', '교회 역사 주제: 시현')] }], [1833, '지혜의 말씀 (교성 89편)', { refs: [dc(89), ht('word-of-wisdom-dc-89', '교회 역사 주제: 지혜의 말씀')] }], [1835, '십이사도 정원회 조직, 교리와 성약 초판 출판', { refs: [ht('quorum-of-the-twelve', '교회 역사 주제: 십이사도 정원회')] }], [1836, '커틀랜드 성전 헌납, 엘리야·모세·일라이어스가 열쇠를 회복', { station: 'kirtland-temple' }], [1837, '히버 시 킴볼 등이 첫 영국 선교를 떠남', { refs: [ht('england', '교회 역사 주제: 영국')] }], [1838, '교회의 정식 명칭이 계시됨 (교성 115편)', { refs: [dc(115), ht('name-of-the-church', '교회 역사 주제: 교회 이름')] }], [1839, '리버티 감옥에서 계시를 받음 (교성 121–123편)', { refs: [dc(121), ht('liberty-jail', '교회 역사 주제: 리버티 감옥')] }], [1839, '나부 정착', { refs: [ht('nauvoo-commerce-illinois', '교회 역사 주제: 나부')] }], [1840, '죽은 자를 위한 침례를 처음 가르침', { refs: [dc(128), ht('baptism-for-the-dead', '교회 역사 주제: 죽은 자를 위한 침례')] }], [1841, '오슨 하이드 장로가 감람산에서 유대인의 귀환을 위해 그 땅을 헌납', { refs: [ht('dedication-of-the-holy-land', '교회 역사 주제: 성지 헌납')] }], [1842, '상호부조회 조직', { station: 'relief-society' }], [1842, '웬트워스 서한에 신앙개조를 실음', { refs: [sc('pgp/a-of-f/1', '신앙개조')] }], [1842, '첫 엔다우먼트 집행', { refs: [ht('temple-endowment', '교회 역사 주제: 성전 엔다우먼트')] }], [1844, '카테지 감옥에서 순교', { refs: [dc(135), ht('deaths-of-joseph-and-hyrum-smith', '교회 역사 주제: 조셉과 하이럼 스미스의 죽음')] }]],
  'brigham-young': [[1846, '나부를 떠나 서부로 이주 시작', { refs: [ht('departure-from-nauvoo', '교회 역사 주제: 나부를 떠나다')] }], [1846, '나부 성전 헌납, 몰몬 대대 출발', { refs: [ht('nauvoo-temple', '교회 역사 주제: 나부 성전'), ht('mormon-battalion', '교회 역사 주제: 몰몬 대대')] }], [1847, '솔트레이크 계곡 도착', { station: 'salt-lake' }], [1849, '영구 이민 기금 조성', { refs: [ht('emigration', '교회 역사 주제: 이주')] }], [1851, '리버풀에서 값진 진주 초판 출판', { refs: [sc('pgp/introduction', '값진 진주 소개')] }], [1856, '윌리·마틴 손수레 부대의 고난과 구조', { refs: [ht('handcart-companies', '교회 역사 주제: 손수레 부대')] }], [1869, '청녀 조직의 시작', { refs: [ht('young-women-organizations', '교회 역사 주제: 청녀 조직')] }], [1877, '세인트조지 성전 헌납', { map: false, refs: [TEMPLES] }]],
  'john-taylor': [[1878, '초등회 조직', { refs: [ht('primary', '교회 역사 주제: 초등회')] }], [1880, '교회 조직 50주년 희년 선포', { map: false }], [1880, '값진 진주를 경전으로 채택', { refs: [sc('pgp/introduction', '값진 진주 소개')] }], [1884, '로건 성전 헌납', { map: false }], [null, '연방 정부의 박해로 은신 중 별세']],
  'wilford-woodruff': [[1890, '공식 선언 1 발표', { refs: [sc('dc-testament/od/1', '공식 선언 1'), ht('manifesto', '교회 역사 주제: 성명서')] }], [1893, '솔트레이크 성전 헌납', { refs: [ht('salt-lake-temple', '교회 역사 주제: 솔트레이크 성전')] }], [1894, '유타 계보 협회 설립', { map: false, refs: [ht('family-history-and-genealogy', '교회 역사 주제: 가족 역사와 계보')] }]],
  'lorenzo-snow': [[1899, '세인트조지에서 십일조에 관한 계시', { refs: [ht('tithing', '교회 역사 주제: 십일조')] }], [1901, '일본 선교부 개설', { refs: [{ label: '교회 역사: 일본 연대기', url: `${BASE}/history/global-histories/japan/jp-chronology?lang=kor` }] }]],
  'joseph-f-smith': [[1912, '세미나리 시작', { refs: [ht('seminaries-and-institutes', '교회 역사 주제: 세미나리 및 종교 교육원')] }], [1915, '가정의 밤을 열라고 권고', { refs: [ht('family-home-evening', '교회 역사 주제: 가정의 밤')] }], [1916, '「아버지와 아들」 교리 선언문', { refs: [en('ensign/2002/04/the-father-and-the-son', '엔사인: 아버지와 아들')] }], [1918, '교리와 성약 138편 시현', { refs: [dc(138), ht('vision-of-the-redemption-of-the-dead', '교회 역사 주제: 죽은 자의 구속에 관한 시현')] }]],
  'heber-j-grant': [[1919, '하와이 라이에 성전 헌납', { refs: [TEMPLES] }], [1923, '앨버타주 카드스톤 성전 헌납', { map: false }], [1926, '아이다호주 모스코에 첫 종교 교육원', { map: false, refs: [ht('seminaries-and-institutes', '교회 역사 주제: 세미나리 및 종교 교육원')] }], [1936, '교회 복지 프로그램 시작', { refs: [ht('welfare-programs', '교회 역사 주제: 복지 프로그램')] }]],
  'george-albert-smith': [[1945, '아이다호폴스 성전 헌납', { map: false, refs: [TEMPLES] }], [1946, '전후 유럽 구호 물자 발송', { map: false, refs: [ht('world-war-ii', '교회 역사 주제: 제2차 세계 대전')] }], [1947, '개척자 100주년, 「바로 이곳이다」 기념비 헌납', { refs: [{ label: '조지 앨버트 스미스의 가르침: 역사적 사건 요약', url: `${BASE}/manual/teachings-george-albert-smith/historical-summary?lang=kor` }] }]],
  'david-o-mckay': [[1955, '스위스 성전 헌납 — 유럽 첫 성전', { refs: [TEMPLES] }], [1955, '복음 전파를 위해 한국을 헌납', { refs: [KOREA, { label: '교회 역사: “내 양을 먹이라”', url: `${BASE}/history/global-histories/south-korea/stories-of-faith/kr-01-feed-my-sheep?lang=kor` }] }], [1958, '뉴질랜드 성전과 런던 성전 헌납', { refs: [TEMPLES] }]],
  'joseph-fielding-smith': [[1971, '교회 잡지 개편(「엔사인」 등 창간)', { refs: [ht('church-periodicals', '교회 역사 주제: 교회의 정기 간행물')] }], [1972, '오그던 성전·프로보 성전 헌납', { map: false, refs: [TEMPLES] }]],
  'harold-b-lee': [[1972, '신권 상관관계 강화', { refs: [ht('correlation', '교회 역사 주제: 협의부')] }], [1973, '서울 스테이크 조직', { refs: [KOREA] }]],
  'spencer-w-kimball': [[1974, '모든 나라로 복음을 전하라고 촉구', { refs: [ht('growth-of-missionary-work', '교회 역사 주제: 선교 사업의 성장')] }], [1978, '공식 선언 2', { station: 'od2' }], [1979, '후기 성도판 영어 성경 출판', { refs: [en('ensign/1979/10/church-publishes-first-lds-edition-of-the-bible', '엔사인: 첫 후기 성도판 성경 출판'), en('ensign/1983/08/the-coming-forth-of-the-lds-editions-of-scripture', '엔사인: 후기 성도판 경전이 나오기까지')] }], [1980, '안식일 모임을 세 시간 블록으로 통합', { refs: [ht('sacrament-meetings', '교회 역사 주제: 성찬식')] }], [1981, '새 판 몰몬경·교리와 성약·값진 진주 출판', { refs: [en('ensign/1981/10/news-of-the-church/new-triple-combination-three-styles-available', '엔사인: 새 경전 3합본'), en('ensign/1983/08/the-coming-forth-of-the-lds-editions-of-scripture', '엔사인: 후기 성도판 경전이 나오기까지')] }]],
  'ezra-taft-benson': [[1985, '서울 한국 성전 헌납', { refs: [KOREA, TEMPLES] }], [1986, '몰몬경을 읽으라는 권고', { map: false }]],
  'howard-w-hunter': [[1994, '성전 추천서를 지니라고 권고', { refs: [en('ensign/1994/10/the-great-symbol-of-our-membership', '엔사인: 회원 자격의 위대한 상징')] }], [1994, '멕시코 시티에서 교회 2,000번째 스테이크 조직', { map: false }]],
  'gordon-b-hinckley': [[1995, '「가족: 세상에 전하는 선언문」', { station: 'family-proclamation' }], [1997, '작은 성전 건축 계획 발표', { refs: [ht('temple-building', '교회 역사 주제: 성전 건축')] }], [2000, '「살아 계신 그리스도」 발표', { refs: [sc('the-living-christ-the-testimony-of-the-apostles/the-living-christ-the-testimony-of-the-apostles', '살아 계신 그리스도')] }], [2000, '운영 성전 100개 돌파', { refs: [ht('temple-building', '교회 역사 주제: 성전 건축')] }], [2001, '영구 교육 기금 설립', { refs: [gc('2001/04/the-perpetual-education-fund', '연차 대회 말씀: 영구 교육 기금')] }], [2002, '재건한 나부 일리노이 성전 헌납', { refs: [ht('nauvoo-temple', '교회 역사 주제: 나부 성전')] }], [2004, '「나의 복음을 전파하라」 발간', { refs: [{ label: '나의 복음을 전파하라', url: `${BASE}/manual/preach-my-gospel-2023?lang=kor` }] }]],
  'thomas-s-monson': [[2012, '선교사 봉사 나이를 18세(남)·19세(여)로 낮춤', { refs: [ht('growth-of-missionary-work', '교회 역사 주제: 선교 사업의 성장')] }], [null, '나이 조정 후 선교사 수가 크게 늘어남']],
  'russell-m-nelson': [[2018, '이스라엘의 집합을 오늘날 지상에서 가장 중요한 일로 강조', { refs: [ht('gathering-of-israel', '교회 역사 주제: 이스라엘의 집합')] }], [2018, '가정 중심, 교회 지원의 복음 학습 발표', { refs: [gc('2018/10/opening-remarks', '연차 대회 말씀: 개회 말씀')] }], [2018, '교회의 정식 명칭 사용 강조', { refs: [ht('name-of-the-church', '교회 역사 주제: 교회 이름')] }], [2018, '가정 복음 교육과 방문 교육을 성역으로 대체', { refs: [gc('2018/04/ministering', '연차 대회 말씀: 성역')] }], [2019, '「와서 나를 따르라」 시작', { refs: [{ label: '와서 나를 따르라 2019', url: `${BASE}/manual/come-follow-me-for-individuals-and-families-new-testament-2019?lang=kor` }] }], [2020, '「회복 200주년 선언문」 발표', { refs: [sc('the-restoration-of-the-fulness-of-the-gospel-of-jesus-christ/a-bicentennial-proclamation-to-the-world', '회복 선언문')] }], [2024, '커틀랜드 성전을 교회가 다시 소유함', { refs: [ht('kirtland-temple', '교회 역사 주제: 커틀랜드 성전')] }], [null, '역대 어느 회장보다 많은 성전을 발표']],
  'dallin-h-oaks': [[2025, '교회의 제18대 회장이 됨', { station: 'dallin-h-oaks' }], [2025, '새 성전 발표 속도를 늦추고 현지에서 발표하게 함', { map: false }], [2025, '자매 선교사 봉사 최소 나이를 18세로 낮춤', { refs: [ht('growth-of-missionary-work', '교회 역사 주제: 선교 사업의 성장')] }], [2026, '성회에서 선지자, 선견자, 계시자로 지지받음', { map: false }], [2026, '일요일 모임 일정 개편 발표(9월 시행)'], [2026, '청녀 반의 새 이름 발표', { map: false }], [2026, '첫 해외 성전 헌납: 벨루오리존치 브라질 성전', { map: false, refs: [TEMPLES] }], [2026, '전임 선교사 수 9만 명 돌파', { map: false }], [2026, '교회 회장 최초로 워싱턴 국립 대성당에서 연설']],
};
