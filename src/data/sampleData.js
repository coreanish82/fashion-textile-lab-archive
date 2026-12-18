// 1. 연구과제(프로젝트) 수행 - 샘플 3건
export const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    title: '비불소 친환경 나노코팅 기반 고기능성 아웃도어 스마트 섬유 개발',
    agency: '한국연구재단 (NRF) 중견연구자지원사업',
    period: '2025.03 ~ 2028.02',
    role: '연구책임자 (PI)',
    members: '이소희 교수, 박준영 박사과정, 김민지 석사과정',
    status: '진행 중',
    progress: 65,
    summary:
      '과불화화합물(PFAS)을 대체하는 친환경 바이오·그래핀 복합 코팅 공정을 개발하고, 반복 세탁 후에도 발수성과 투습성을 유지하는 차세대 아웃도어 의류 소재를 실증하는 국가 연구과제입니다.',
    outcomes: 'SCI 논문 2편 투고, 국내 특허 출원 1건, 시제품 원단 3종 제작',
    tags: ['기능성섬유', '친환경코팅', '국가과제'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-project-1',
    linkLabel: '과제 계획서 및 연차 보고서',
  },
  {
    id: 'proj-2',
    title: '전통 천연염색 색재의 표준화 및 항균 헬스케어 텍스타일 산업화 연구',
    agency: '산업통상자원부 소재부품기술개발사업',
    period: '2024.09 ~ 2027.08',
    role: '공동연구책임자',
    members: '이소희 교수, 정서연 석사과정, 최유진 학부연구생',
    status: '진행 중',
    progress: 78,
    summary:
      '쪽·황백·소목 등 천연 색재의 추출·매염 조건을 정량 데이터화하여 재현성을 확보하고, 민감성 피부 및 영유아용 항균 섬유 제품으로 상용화하는 산학협력 연구과제입니다.',
    outcomes: '산학 기술이전 협의 1건, KCI 등재지 2편 게재, 색채 DB 구축',
    tags: ['천연염색', '항균소재', '산학협력'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-project-2',
    linkLabel: '염색 표준화 데이터 시트',
  },
  {
    id: 'proj-3',
    title: '3D 가상착의 물성 보정 및 순환 패션 디지털 제품 여권(DPP) 프로토타입 구축',
    agency: '교내 융합연구 활성화 지원사업',
    period: '2026.01 ~ 2026.12',
    role: '연구책임자 (PI)',
    members: '이소희 교수, 한도윤 박사과정, 오하린 학부연구생',
    status: '진행 중',
    progress: 40,
    summary:
      '천연·리사이클 직물의 실제 드레이프 물성과 3D 가상착의(CLO) 시뮬레이션 간의 오차를 보정하고, 의류 전주기 탄소발자국 정보를 담는 디지털 제품 여권(DPP) 교육·연구 모델을 개발합니다.',
    outcomes: '국제학술대회 발표 예정, 학부 캡스톤 연계 모델 1건',
    tags: ['3D가상착의', '순환패션', '패션테크'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-project-3',
    linkLabel: '3D 시뮬레이션 및 DPP 시안',
  },
]

// 2. 관련연구 (축적된 연구 자료 + 랩 미팅 기록)
export const INITIAL_RELATED_STUDIES = [
  {
    id: 'rel-1',
    recordType: '관련 연구 자료',
    isPublic: true,
    title: 'EU 에코디자인 규정(ESPR)과 디지털 제품 여권(DPP) 섬유 소재 대응 동향',
    date: '2026-12-10',
    author: '정서연 석사과정',
    summary:
      '유럽연합의 순환 섬유 전략에 따라 2027년부터 단계적 의무화되는 의류 소재 이력 추적 요건을 정리했습니다. 단일소재(Mono-material) 설계와 화학적 해중합 기술이 핵심 경쟁력으로 부상하고 있습니다.',
    keyFindings:
      '혼방 원단(면/폴리에스터)의 분리 재활용 한계 극복이 시급하며, 천연 항균 마감 시 생분해성을 해치지 않는 바인더 선정이 필수적임.',
    tags: ['순환패션', 'DPP', '지속가능소재'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-related-dpp',
  },
  {
    id: 'rel-2',
    recordType: '랩 미팅 기록',
    isPublic: false,
    title: '12월 2주차 정기 랩 미팅: 키토산 전처리 천연염색 견뢰도 개선 토론',
    date: '2026-12-12',
    author: '이소희 교수 · 연구실 전원',
    summary:
      '쪽·황백 복합염색 직물의 일광견뢰도가 3-4등급에 머무르는 원인을 분석했습니다. 천연 탄닌계 후처리와 저온 플라즈마 표면 개질을 병행하는 후속 실험 설계가 제안되었습니다.',
    keyFindings:
      '세탁견뢰도는 우수(4-5등급)하나 자외선 노출 시 황변 현상 관찰됨 → UV 차단 천연 추출물(녹차 카테킨 등) 복합 처리 실험 필요.',
    tags: ['천연염색', '견뢰도', '표면개질'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-meeting-dec2',
  },
  {
    id: 'rel-3',
    recordType: '관련 연구 자료',
    isPublic: true,
    title: '전도성 원사 자수형 웨어러블 센서의 세탁 내구성 및 신호 안정성 리뷰',
    date: '2026-12-04',
    author: '한도윤 박사과정',
    summary:
      '최근 3년간 Textile Research Journal에 게재된 스마트 의류 센서 논문 18편을 비교 분석했습니다. 은(Ag) 코팅 원사의 산화 방지와 신축성 직물에서의 저항 변화 억제가 주요 미해결 과제입니다.',
    keyFindings:
      '비불소 발수 나노코팅을 전도성 자수 전극 위에 초박막 보호층으로 적용하면 세탁 내구성을 2배 이상 높일 수 있다는 가설 도출.',
    tags: ['스마트의류', '전도성원사', '기능성섬유'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-related-smart',
  },
  {
    id: 'rel-4',
    recordType: '랩 미팅 기록',
    isPublic: false,
    title: '12월 1주차 산학 미팅: 3D 가상착의 드레이프 오차 및 리사이클 원사 적용 논의',
    date: '2026-12-01',
    author: '이소희 교수 · 박준영 · 최유진',
    summary:
      '폐PET 리사이클 원사로 제직한 아웃도어 직물은 기존 버진 원사 대비 굽힘 강성이 12% 높아 3D 가상착의 시 실루엣 왜곡이 발생함을 확인했습니다.',
    keyFindings:
      '리사이클 원사 함량(30%, 50%, 100%)별 KES-FB 물성 데이터베이스를 구축해 CLO 파라미터 자동 보정 공식을 만드는 후속 연구 유망.',
    tags: ['3D가상착의', '리사이클원사', '소재물성'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-meeting-dec1',
  },
]

// 3. 출판 논문 (PDF 업로드 키워드 도출 + 저장된 논문 목록)
export const INITIAL_PUBLICATIONS = [
  {
    id: 'pub-1',
    title:
      'Eco-Friendly Antibacterial Cotton Fabrics via Chitosan Pretreatment and Synergistic Natural Indigo–Phellodendron Dyeing',
    authors: 'Sohee Lee, Minji Kim, Seoyeon Jung',
    journal: 'Textile Research Journal (SCI)',
    year: '2026',
    abstract:
      'This study investigates a metal-mordant-free natural dyeing process combining chitosan biopolymer pretreatment with indigo and Phellodendron amurense extracts. The treated cotton fabrics achieved 99.4% antibacterial reduction against S. aureus and washing fastness grade 4–5 after 20 cycles.',
    keywords: ['Natural Dyeing', 'Chitosan', 'Antibacterial Textile', 'Sustainable Cotton'],
    pdfFileName: 'Lee_2026_Natural_Indigo_Antibacterial.pdf',
    linkUrl: 'https://doi.org/10.1177/sample-trj-2026',
  },
  {
    id: 'pub-2',
    title:
      'PFAS-Free Superhydrophobic and Breathable Outdoor Fabrics Coated with Reduced Graphene Oxide Hybrid Composites',
    authors: 'Junyoung Park, Yujin Choi, Sohee Lee*',
    journal: 'Fibers and Polymers (SCIE)',
    year: '2025',
    abstract:
      'To replace hazardous perfluoroalkyl substances in outdoor apparel, a fluorine-free graphene oxide hybrid coating was applied to polyester-nylon blended fabrics. Water contact angles exceeded 152 degrees while maintaining high moisture vapor transmission rate.',
    keywords: ['PFAS-Free', 'Superhydrophobic', 'Outdoor Apparel', 'Graphene Oxide'],
    pdfFileName: 'Park_2025_PFAS_Free_Outdoor.pdf',
    linkUrl: 'https://doi.org/10.1007/sample-fp-2025',
  },
  {
    id: 'pub-3',
    title:
      '3D 가상착의 시뮬레이션과 실제 천연직물 드레이프 물성 간의 정량적 오차 보정 모델 연구',
    authors: '김민지, 최유진, 이소희*',
    journal: '한국의류학회지 (KCI 등재)',
    year: '2025',
    abstract:
      '린넨, 실크, 울 등 천연섬유 12종의 굽힘 및 전단 물성을 측정하여 3D 가상착의(CLO) 드레이프 시뮬레이션 결과와 비교하고, 디지털 샘플링의 정밀도를 향상시키는 보정 계수를 제안하였다.',
    keywords: ['3D가상착의', '드레이프물성', '천연직물', '패션테크'],
    pdfFileName: 'Kim_2025_3D_Drape_Calibration.pdf',
    linkUrl: 'https://doi.org/10.5850/sample-jksct-2025',
  },
]

// 4. 강의 (학부 6과목 + 대학원 8과목)
export const INITIAL_COURSES = [
  // 학부 6과목
  {
    id: 'course-ug-1',
    level: '학부',
    code: 'FASH 101',
    title: '의류소재학 개론',
    semester: '1학년 · 1학기',
    summary:
      '천연섬유와 인조섬유의 분자 구조, 방적·제직·편성 원리 및 기초 물성 평가 방법을 학습하는 전공 핵심 입문 과목입니다.',
    keywords: ['섬유구조', '직물조직', '소재기초'],
    linkedOutcomes: [
      {
        type: '교육성과',
        title: '의류소재 스와치 북 아카이브 우수 포트폴리오 12건 제작',
        url: '',
      },
      {
        type: '연구과제',
        title: '전통 천연염색 색재의 표준화 및 항균 헬스케어 텍스타일 산업화 연구',
        url: '',
      },
    ],
  },
  {
    id: 'course-ug-2',
    level: '학부',
    code: 'FASH 204',
    title: '염색가공학 및 실험',
    semester: '2학년 · 1학기',
    summary:
      '천연염료와 합성염료의 염착 메커니즘, 기능성 가공 공정을 이론과 실습으로 익히고 세탁·일광 견뢰도를 직접 측정합니다.',
    keywords: ['천연염색', '기능성가공', '견뢰도실험'],
    linkedOutcomes: [
      {
        type: '출판논문',
        title: 'Eco-Friendly Antibacterial Cotton Fabrics via Chitosan Pretreatment...',
        url: '',
      },
      {
        type: '수상성과',
        title: '한국염색가공학회 학부생 포스터 우수상 (2025)',
        url: '',
      },
    ],
  },
  {
    id: 'course-ug-3',
    level: '학부',
    code: 'FASH 212',
    title: '의복구성 및 패턴설계',
    semester: '2학년 · 2학기',
    summary:
      '인체 치수 계측을 바탕으로 원형 패턴을 설계하고, 직물 드레이프 특성에 따른 의복 실루엣 변화를 실물 제작으로 탐구합니다.',
    keywords: ['패턴설계', '인체계측', '의복구성'],
    linkedOutcomes: [
      {
        type: '전시성과',
        title: '학과 정기 의복구성 미니 전시회 우수작 8점 전시',
        url: '',
      },
    ],
  },
  {
    id: 'course-ug-4',
    level: '학부',
    code: 'FASH 305',
    title: '기능성·스마트 의류소재',
    semester: '3학년 · 1학기',
    summary:
      '아웃도어 투습방수 소재, 항균·냉감 섬유, 전도성 원사 기반 웨어러블 스마트 의류의 작동 원리와 산업 응용 사례를 다룹니다.',
    keywords: ['기능성섬유', '스마트의류', '웨어러블'],
    linkedOutcomes: [
      {
        type: '연구과제',
        title: '비불소 친환경 나노코팅 기반 고기능성 아웃도어 스마트 섬유 개발',
        url: '',
      },
      {
        type: '출판논문',
        title: 'PFAS-Free Superhydrophobic and Breathable Outdoor Fabrics...',
        url: '',
      },
    ],
  },
  {
    id: 'course-ug-5',
    level: '학부',
    code: 'FASH 318',
    title: '디지털 패션과 3D 가상착의',
    semester: '3학년 · 2학기',
    summary:
      'CLO 3D를 활용해 디지털 패턴 제작, 원단 물성 입력, 가상 피팅 및 디지털 런웨이 콘텐츠 기획을 실습합니다.',
    keywords: ['CLO3D', '가상착의', '패션테크'],
    linkedOutcomes: [
      {
        type: '출판논문',
        title: '3D 가상착의 시뮬레이션과 실제 천연직물 드레이프 물성 간의 정량적 오차 보정 모델 연구',
        url: '',
      },
      {
        type: '연구과제',
        title: '3D 가상착의 물성 보정 및 순환 패션 디지털 제품 여권(DPP) 프로토타입 구축',
        url: '',
      },
    ],
  },
  {
    id: 'course-ug-6',
    level: '학부',
    code: 'FASH 402',
    title: '지속가능 패션 캡스톤 디자인',
    semester: '4학년 · 1학기',
    summary:
      '순환경제·업사이클링·친환경 염색 등 연구실 주제를 산업체 문제 해결형 팀 프로젝트로 발전시켜 시제품과 리포트를 완성합니다.',
    keywords: ['캡스톤디자인', '지속가능패션', '산학프로젝트'],
    linkedOutcomes: [
      {
        type: '수상성과',
        title: '전국 대학생 지속가능 패션 아이디어 공모전 최우수상 (2026)',
        url: '',
      },
      {
        type: '교육성과',
        title: '학부연구생 연계 졸업작품 및 산학 시제품 5팀 완성',
        url: '',
      },
    ],
  },

  // 대학원 8과목
  {
    id: 'course-gr-1',
    level: '대학원',
    code: 'TEXT 501',
    title: '고급 섬유고분자 물성론',
    semester: '대학원 · 석/박사 공통',
    summary:
      '고분자 사슬 배향, 결정화도, 점탄성 거동이 섬유의 역학적·열적 특성에 미치는 영향을 심층 분석합니다.',
    keywords: ['섬유고분자', '점탄성', '물성분석'],
    linkedOutcomes: [
      {
        type: '연구과제',
        title: '비불소 친환경 나노코팅 기반 고기능성 아웃도어 스마트 섬유 개발',
        url: '',
      },
    ],
  },
  {
    id: 'course-gr-2',
    level: '대학원',
    code: 'TEXT 508',
    title: '친환경 염색화학 및 바이오 마감 특론',
    semester: '대학원 · 석/박사 공통',
    summary:
      '천연 색소 화학 구조, 바이오폴리머 전처리 및 효소·플라즈마 기반 저탄소 섬유 가공 최신 논문을 비판적으로 검토합니다.',
    keywords: ['천연색소화학', '바이오마감', '저탄소공정'],
    linkedOutcomes: [
      {
        type: '출판논문',
        title: 'Eco-Friendly Antibacterial Cotton Fabrics via Chitosan Pretreatment...',
        url: '',
      },
      {
        type: '연구과제',
        title: '전통 천연염색 색재의 표준화 및 항균 헬스케어 텍스타일 산업화 연구',
        url: '',
      },
    ],
  },
  {
    id: 'course-gr-3',
    level: '대학원',
    code: 'TEXT 514',
    title: '나노표면공학 및 기능성 코팅 세미나',
    semester: '대학원 · 석/박사 공통',
    summary:
      '초발수·자가세정·항바이러스 표면 구현을 위한 비불소 나노복합 코팅 설계와 SEM/XPS/접촉각 분석 기법을 연구합니다.',
    keywords: ['나노코팅', '표면공학', '비불소발수'],
    linkedOutcomes: [
      {
        type: '출판논문',
        title: 'PFAS-Free Superhydrophobic and Breathable Outdoor Fabrics...',
        url: '',
      },
    ],
  },
  {
    id: 'course-gr-4',
    level: '대학원',
    code: 'TEXT 521',
    title: '웨어러블 스마트 텍스타일 설계론',
    semester: '대학원 · 석/박사 공통',
    summary:
      '전도성 원사·유연 센서·에너지 하베스팅 섬유를 의복에 통합하는 설계 원리와 생체신호 측정 실험 방법론을 다룹니다.',
    keywords: ['스마트텍스타일', '웨어러블센서', '생체신호'],
    linkedOutcomes: [
      {
        type: '연구성과',
        title: '전도성 원사 자수 근전도 센서 프로토타입 및 학술대회 발표',
        url: '',
      },
    ],
  },
  {
    id: 'course-gr-5',
    level: '대학원',
    code: 'TEXT 530',
    title: '순환 패션 밸류체인 및 LCA 분석',
    semester: '대학원 · 석/박사 공통',
    summary:
      '섬유 제품 전과정평가(LCA), EU 에코디자인 규정(ESPR), 디지털 제품 여권(DPP) 및 리사이클 소재 순환 전략을 연구합니다.',
    keywords: ['순환경제', 'LCA', '디지털제품여권'],
    linkedOutcomes: [
      {
        type: '연구과제',
        title: '3D 가상착의 물성 보정 및 순환 패션 디지털 제품 여권(DPP) 프로토타입 구축',
        url: '',
      },
    ],
  },
  {
    id: 'course-gr-6',
    level: '대학원',
    code: 'TEXT 542',
    title: '3D 디지털 의복 시뮬레이션 연구',
    semester: '대학원 · 석/박사 공통',
    summary:
      '직물의 객관적 역학 물성(KES-FB, FAST)과 3D 가상착의 물리 엔진 파라미터 간의 상관관계를 정량 모델링합니다.',
    keywords: ['디지털트윈', '드레이프해석', 'KES-FB'],
    linkedOutcomes: [
      {
        type: '출판논문',
        title: '3D 가상착의 시뮬레이션과 실제 천연직물 드레이프 물성 간의 정량적 오차 보정 모델 연구',
        url: '',
      },
    ],
  },
  {
    id: 'course-gr-7',
    level: '대학원',
    code: 'TEXT 603',
    title: '의류소재 실험설계 및 통계분석',
    semester: '대학원 · 석/박사 공통',
    summary:
      '다요인 실험계획법(DOE), 반응표면분석(RSM), 분산분석을 통해 섬유 가공·염색 조건 최적화 논문 작성 역량을 기릅니다.',
    keywords: ['실험계획법', '반응표면분석', '논문통계'],
    linkedOutcomes: [
      {
        type: '교육성과',
        title: '대학원생 SCI/KCI 논문 통계 설계 및 리뷰 대응 워크숍 6회 운영',
        url: '',
      },
    ],
  },
  {
    id: 'course-gr-8',
    level: '대학원',
    code: 'TEXT 610',
    title: '의류학 최신 연구 동향 콜로키움',
    semester: '대학원 · 매 학기',
    summary:
      '최신 SCI 저널 논문 발표, 연구실 진행 과제 피드백, 국제학술대회 구두발표 리허설 및 후속 연구 주제 도출을 수행합니다.',
    keywords: ['랩콜로키움', '논문세미나', '후속연구기획'],
    linkedOutcomes: [
      {
        type: '연구성과',
        title: '연간 랩 세미나 24회 및 학회 발표 초고 8건 도출',
        url: '',
      },
    ],
  },
]

export const PROJECT_STATUSES = ['진행 중', '완료', '기획 중']
export const RELATED_RECORD_TYPES = ['관련 연구 자료', '랩 미팅 기록']
export const PRESENTATION_SCOPES = ['국제 학술대회', '국내 학술대회']
export const PRESENTATION_FORMATS = ['구두발표', '포스터발표', '초청강연']
export const OUTCOME_TYPES = ['출판논문', '학술발표', '연구과제', '수상성과', '교육성과', '전시성과', '연구성과']
export const IDEA_CATEGORIES = ['세미나 주제', '학회 발표 초고', '교육 콘텐츠']
export const IDEA_STATUSES = ['아이디어', '초고 작성 중', '검토 완료']

export const INITIAL_PRESENTATIONS = [
  {
    id: 'pres-1',
    scope: '국제 학술대회',
    format: '구두발표',
    title:
      'Fluorine-Free Graphene Oxide Hybrid Coatings for Durable Breathable Outdoor Sportswear',
    conference: 'ITAA Annual Conference (International Textile and Apparel Association)',
    date: '2026-11-14',
    location: 'Long Beach, CA, USA',
    presenters: '박준영 박사과정, 이소희 교수*',
    award: 'Best Paper Nominee',
    summary:
      '과불화화합물(PFAS)을 배제한 친환경 그래핀 옥사이드 복합 코팅의 30회 반복 세탁 후 초발수성 및 투습도 유지 메커니즘을 구두 발표했습니다.',
    tags: ['비불소발수', '기능성섬유', 'ITAA'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-itaa-2026',
  },
  {
    id: 'pres-2',
    scope: '국내 학술대회',
    format: '구두발표',
    title:
      '키토산 전처리와 쪽·황백 복합염색을 적용한 친환경 항균 면직물의 세탁·일광 견뢰도 최적화',
    conference: '2026 한국의류학회 춘계학술대회',
    date: '2026-04-18',
    location: '서울대학교 글로벌공학교육센터',
    presenters: '김민지 석사과정, 이소희 교수*',
    award: '우수 구두발표상',
    summary:
      '합성 매염제를 사용하지 않고 항균성과 색채 재현성을 동시에 확보한 천연염색 표준 공정 결과를 발표하고 산학 전문가 피드백을 수렴했습니다.',
    tags: ['천연염색', '항균섬유', '한국의류학회'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-ksct-2026',
  },
  {
    id: 'pres-3',
    scope: '국제 학술대회',
    format: '포스터발표',
    title:
      'Quantitative Calibration of 3D Virtual Drape Parameters for Recycled Polyester Blended Fabrics',
    conference: 'The Textile Institute World Conference (TIWC)',
    date: '2025-10-09',
    location: 'Manchester, UK',
    presenters: '최유진 학부연구생, 김민지 석사과정, 이소희 교수*',
    award: '',
    summary:
      '리사이클 폴리에스터 혼방 원단의 KES-FB 역학 물성과 3D 가상착의 시뮬레이션 간의 드레이프 오차 보정식을 포스터로 발표했습니다.',
    tags: ['3D가상착의', '리사이클원사', 'TIWC'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-tiwc-2025',
  },
  {
    id: 'pres-4',
    scope: '국내 학술대회',
    format: '포스터발표',
    title:
      '전도성 원사 자수형 근전도 센서를 적용한 스포츠 컴프레션 웨어 프로토타입 설계',
    conference: '2025 한국복식학회 추계학술대회',
    date: '2025-11-01',
    location: '연세대학교 백양누리',
    presenters: '한도윤 박사과정, 오하린 학부연구생, 이소희 교수*',
    award: '우수 포스터발표상',
    summary:
      '은 도금 전도성 실을 신축성 스포츠웨어에 직접 자수해 동작 중 근피로도 신호를 안정적으로 수집하는 웨어러블 의복 구조를 발표했습니다.',
    tags: ['스마트의류', '웨어러블', '한국복식학회'],
    linkUrl: 'https://drive.google.com/drive/folders/sample-ksc-2025',
  },
]

export const INITIAL_CONTENT_IDEAS = [
  {
    id: 'idea-1',
    title: '2026 춘계 한국복식학회 발표 초고: 천연염색과 바이오 마감의 융합 가능성',
    category: '학회 발표 초고',
    status: '초고 작성 중',
    author: '이소희 교수 · 김민지',
    target: '2026 춘계학술대회 (구두발표)',
    updatedDate: '2026-12-16',
    content:
      '1. 연구 배경: 글로벌 섬유 산업의 탄소중립 규제 강화와 비불소·천연 염색 수요 급증\n2. 핵심 실험 결과: 키토산 전처리 기반 쪽+황백 복합염색 직물의 세탁견뢰도 4-5등급 달성\n3. 시사점: 고부가가치 친환경 헬스케어 의류 및 영유아용 섬유 시장 적용 방안',
  },
  {
    id: 'idea-2',
    title: '연구실 정기 세미나: EU 디지털 제품 여권(DPP)이 의류학과 소재 연구에 미치는 영향',
    category: '세미나 주제',
    status: '아이디어',
    author: '정서연 석사과정',
    target: '1월 2주차 랩 세미나',
    updatedDate: '2026-12-14',
    content:
      '- 유럽연합 에코디자인 규정(ESPR)에 따른 의류 소재 이력 추적 의무화 타임라인 정리\n- 단일 소재(Mono-material) 설계 vs 혼방 섬유의 화학적 리사이클 기술 비교\n- 토론 질문: 우리 연구실의 기능성·스마트 섬유 프로토타입에 분리배출 설계를 어떻게 반영할 수 있을까?',
  },
  {
    id: 'idea-3',
    title: '학부 전공 수업용 해설: 스마트 의류와 전도성 원사의 원리 쉽게 이해하기',
    category: '교육 콘텐츠',
    status: '검토 완료',
    author: '한도윤 박사과정',
    target: '의류소재공학 3학년 특강 & 카드뉴스',
    updatedDate: '2026-12-10',
    content:
      '[도입] 운동복이 내 근육 피로도를 알려준다면? 일상 속 웨어러블 텍스타일 사례 3가지\n[본론] 일반 실과 전도성 원사의 차이, 세탁 내구성을 지키는 봉제·자수 팁\n[실습 아이디어] LED와 전도성 실을 활용한 15분 간단 회로 패치 제작 워크숍 구성안',
  },
]
