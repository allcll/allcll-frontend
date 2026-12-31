interface IPageMeta {
  title: string;
  description: string;
}

export const PAGE_META = {
  main: {
    title: '올클(ALLCLL) | 세종대 수강신청 도우미',
    description: '세종대 시간표 짜기부터 수강신청 연습, 여석 알림, 졸업요건 검사까지 ALLCLL에서 준비해 보세요.',
  },
  timetable: {
    title: 'ALLCLL | 시간표',
    description: '듣고 싶은 과목을 넣어 시간표를 짜고, 과목별 관심 인원도 확인해 보세요.',
  },
  wishes: {
    title: 'ALLCLL | 관심과목 분석',
    description: '과목마다 몇 명이 담았는지 보고, 학과별 현황과 대체 과목도 확인해 보세요.',
  },
  simulation: {
    title: 'ALLCLL | 올클연습 - 세종대 수강신청 연습',
    description: '실제와 비슷한 화면에서 수강신청을 연습하고, 결과 분석으로 어디서 느렸는지 확인해 보세요.',
  },
  live: {
    title: 'ALLCLL | 실시간 수강 여석',
    description: '실시간 여석 현황을 확인하고, 원하는 과목은 여석 알림도 등록해 보세요.',
  },
  graduation: {
    title: 'ALLCLL | 졸업요건검사',
    description: '졸업까지 남은 학점과 졸업인증 현황을 한눈에 확인해 보세요.',
  },
  survey: {
    title: 'ALLCLL | 오류 및 제안',
    description: '오류를 제보하거나 있었으면 하는 기능을 제안해 보세요.',
  },
  faq: {
    title: 'ALLCLL | 자주 묻는 질문',
    description: '실시간여석, 관심과목 등 기능별로 자주 묻는 질문과 답변을 확인해 보세요.',
  },
  'privacy-policy': {
    title: 'ALLCLL | 개인정보 처리방침',
    description: 'ALLCLL이 수집하는 개인정보와 처리 목적, 보유 기간을 확인해 보세요.',
  },
} satisfies Record<string, IPageMeta>;

export type PageMetaKey = keyof typeof PAGE_META;
