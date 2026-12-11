// 사이트 정보는 여기 한 곳에서만 고친다. 새 9개 페이지의 메타 태그·JSON-LD·사이트맵이 이 값을 읽는다.
// 헤더·푸터에 보이는 회사 정보는 시안 HTML에 찍혀 있으므로(src/site/pages), 값을 바꾸면 시안도 같이 고쳐 다시 옮긴다.

export type SitePageId = 'index' | 'about' | 'hospital' | 'advertising' | 'ai' | 'ai-vision' | 'works' | 'websites' | 'contact';

type SitePageInfo = {
  path: string;
  schemaType: 'WebPage' | 'AboutPage' | 'ContactPage';
  // 메인만 전체 제목을 직접 쓴다. 나머지는 "제목 | 회사명"
  fullTitle?: string;
  title?: string;
  description: string;
};

export const siteConfig = {
  url: 'https://www.bioaddlab.com',
  name: '바이오애드랩',
  altName: 'BIOADDLAB',
  legalName: '바이오애드랩 주식회사',
  representative: '전해성',
  registrationNumber: '261-86-02932',
  address: { region: '서울', locality: '강남구', street: '학동로3길 27 메르디엠타워 2층', country: 'KR' },
  phone: { display: '02-2038-0088', international: '+82-2-2038-0088' },
  email: 'admin@bioaddlab.com',
  logo: '/assets/logo.svg',
  defaultOgImage: { url: '/assets/og/bioaddlab-default.png', alt: '바이오애드랩 로고' },
  verification: {
    google: 'zrhra_u7AExEETJX6B1BWMWRMt-2r4gAVEzdXdbFsPs',
    naver: 'edad3c1d6fa6d44fbeba0ee005ebd03257e1e975',
  },
  // 리뉴얼 9개 페이지를 검색에서 빼 둔다(시안 단계 값 유지). 정식 오픈 때 false로 바꾸면 noindex가 빠지고 사이트맵에 들어간다.
  noindex: true,
  pages: {
    index: {
      path: '',
      schemaType: 'WebPage',
      fullTitle: '바이오애드랩 | 병원 대기실 메디컬보드·병원 마케팅·AI 검색',
      description:
        '바이오애드랩은 병원에 필요한 솔루션으로 병원·기업·환자 모두에게 좋은 헬스케어 플랫폼입니다. 서울·경기·인천 1,500여 곳 병원 대기실에 메디컬보드가 있습니다.',
    },
    about: {
      path: '/about',
      schemaType: 'AboutPage',
      title: '회사소개',
      description:
        '바이오애드랩은 광고, 병원, AI를 연결하는 헬스케어 기업입니다. 서울대병원·아산병원 의료진이 2022년 11월 서울 강남에서 세웠고, 병원이 진료에 집중할 수 있도록 진료실 밖의 일을 맡습니다.',
    },
    hospital: {
      path: '/hospital',
      schemaType: 'WebPage',
      title: '병원사업',
      description:
        '병원이 진료에 집중할 수 있도록 부동산과 인테리어를 뺀 개원 준비, 홈페이지·채용·마케팅·운영 시스템, 의약품·의료기기 공급, 네트워크 병원과 PB 제품까지 맡습니다.',
    },
    advertising: {
      path: '/advertising',
      schemaType: 'WebPage',
      title: '광고사업',
      description:
        '병원 대기실에 세운 43인치 메디컬보드와 지하철·버스정류장·택시·엘리베이터 매체로 광고를 집행합니다. 진료과와 지역에 맞는 병원을 골라 집행합니다.',
    },
    ai: {
      path: '/ai',
      schemaType: 'WebPage',
      title: 'AI 검색 최적화',
      description:
        '환자가 구글과 ChatGPT에서 병원을 찾을 때 정확한 정보가 나오도록 병원 홈페이지와 진료 정보를 설계합니다. 같은 질문을 AI에 여러 번 묻고, 답에 병원이 몇 번 나오는지 세어 매달 보고서로 알려 드립니다.',
    },
    'ai-vision': {
      path: '/ai-vision',
      schemaType: 'WebPage',
      title: '비전 AI',
      description:
        '병원 대기실 스마트보드에 단 카메라로 심박수와 산소포화도 같은 생체 신호, 피부 나이, 퍼스널 컬러를 재고 대기 공간의 인원과 체류 시간을 읽습니다.',
    },
    works: {
      path: '/works',
      schemaType: 'WebPage',
      title: '메디컬보드 광고 포트폴리오',
      description:
        '병원 대기실 메디컬보드로 내보낸 브랜드 광고를 브랜드별로 모았습니다. 올리브영, 타이레놀, 하나은행, 라인프렌즈, 셀트리온, 세라젬 등 다양한 브랜드가 함께했습니다.',
    },
    websites: {
      path: '/websites',
      schemaType: 'WebPage',
      title: '병원 홈페이지 포트폴리오',
      description:
        '기획부터 디자인, 개발까지 직접 만든 병원 홈페이지를 진료과별로 모았습니다. 피부과, 정형외과, 내과, 성형외과, 치과까지 진료과도 지역도 다른 병원들입니다.',
    },
    contact: {
      path: '/contact',
      schemaType: 'ContactPage',
      title: '문의하기',
      description:
        '개원·병원 마케팅, 메디컬보드·옥외 광고, 의약품·의료기기 공급, 제휴·투자 문의를 남기시면 담당 사업부로 바로 연결합니다. 전화 02-2038-0088.',
    },
  } satisfies Record<SitePageId, SitePageInfo>,
};

export const sitePage = (id: SitePageId): SitePageInfo => siteConfig.pages[id];
export const absoluteUrl = (path: string) => siteConfig.url + path;
