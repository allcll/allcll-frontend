export const OPERATION_TYPE_LABEL = {
  ALL: '전체',
  TIMETABLE: '시간표',
  BASKETS: '관심과목',
  SIMULATION: '올클연습',
  LIVE: '실시간 여석',
  PRESEAT: '전체 학년 여석',
  GRADUATION: '졸업요건',
  REVIEW: '후기',
} as const;

export type OperationType = keyof typeof OPERATION_TYPE_LABEL;
export const OPERATION_TYPES = Object.keys(OPERATION_TYPE_LABEL) as OperationType[];

/**
 * 학교 수강신청 일정입니다. 운영 기간 API 로 함께 오가지만 서비스가 아니므로,
 * 공지·후기 분류(`OPERATION_TYPES`)에는 넣지 않습니다.
 */
export const COURSE_SCHEDULE_TYPE_LABEL = {
  REGISTRATION: '수강신청',
  CHANGE: '수강정정',
} as const;

export type CourseScheduleType = keyof typeof COURSE_SCHEDULE_TYPE_LABEL;
export const COURSE_SCHEDULE_TYPES = Object.keys(COURSE_SCHEDULE_TYPE_LABEL) as CourseScheduleType[];

/** 운영 기간 API 가 다루는 모든 기간 종류입니다. */
export type PeriodType = OperationType | CourseScheduleType;

export const PERIOD_TYPE_LABEL: Record<PeriodType, string> = {
  ...OPERATION_TYPE_LABEL,
  ...COURSE_SCHEDULE_TYPE_LABEL,
};
