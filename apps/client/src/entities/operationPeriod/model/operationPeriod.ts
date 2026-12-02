import type { CourseScheduleType } from '@allcll/common';

/** 서비스 운영 기간과 학교 수강신청 일정(REGISTRATION 수강신청, CHANGE 수강정정)입니다. */
export type OperationType = 'TIMETABLE' | 'BASKETS' | 'SIMULATION' | 'LIVE' | 'PRESEAT' | CourseScheduleType;

export interface IOperationPeriodDetail {
  operationType: OperationType;
  startDate: string;
  endDate: string;
  message: string | null;
}

export interface IOperationPeriodsResponse {
  semesterCode: string | null;
  semesterKoreanName: string | null;
  operationPeriodDetailResponses: IOperationPeriodDetail[];
}
