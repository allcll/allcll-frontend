import { SESSION_CLOSE_TIME, SESSION_OPEN_TIME, type PeriodType } from '@allcll/common';

const SESSION_TIME = `${SESSION_OPEN_TIME}~${SESSION_CLOSE_TIME}`;

export const SERVICE_PERIOD_TEXT = {
  title: '서비스 운영 기간 설정',
  description: '학교 수강신청 일정과 서비스 운영 기간을 설정합니다.',
  courseScheduleTitle: '학교 수강신청 일정',
  courseScheduleDescription: `학교 공지의 수강신청·수강정정 날짜를 입력합니다. 이 날짜의 ${SESSION_TIME}에는 실시간 여석을 표시합니다.`,
  servicePeriodTitle: '서비스 운영 기간',
  save: '저장하기',
  saving: '저장 중...',
};

export const PERIOD_HINT: Partial<Record<PeriodType, string>> = {
  LIVE: '실시간 여석 페이지를 여는 기간입니다. 전체 학년 여석도 이 기간에만 보입니다. 정규학기와 계절학기 모두 수강신청 첫날부터 수강정정 마지막 날까지 입력합니다.',
  PRESEAT: `시작일은 1학년 수강신청 날처럼 전체 학년 여석을 처음 올릴 날, 종료일은 수강정정 마지막 날입니다. 올린 여석은 시작일 ${SESSION_CLOSE_TIME}부터 종료일까지 표시하되, 위 학교 수강신청 일정의 ${SESSION_TIME}에는 실시간 여석을 표시합니다.`,
};

export const PERIOD_ERROR = {
  cannotDelete: (label: string) =>
    `이미 저장된 ${label} 기간은 삭제할 수 없습니다. 시작일과 종료일을 다시 입력해주세요.`,
  missingDate: (label: string) => `${label}의 시작일과 종료일을 모두 입력해주세요.`,
  reversed: (label: string) => `${label}의 종료일이 시작일보다 빠릅니다.`,
  changeBeforeRegistration: '수강정정 시작일은 수강신청 종료일보다 늦은 날짜로 입력해주세요.',
  liveNotCoverSchedule:
    '수강신청·수강정정 날짜가 모두 포함되도록 실시간 여석 기간을 입력해주세요. 이 기간 밖에는 실시간 여석 페이지가 닫힙니다.',
};
