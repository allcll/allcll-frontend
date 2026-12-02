import { useOperationPeriods } from '@/entities/operationPeriod/api/useOperationPeriods';
import type { IOperationPeriodDetail } from '@/entities/operationPeriod/model/operationPeriod';
import { isPreSeatTime } from '@/entities/operationPeriod/model/courseSchedule';
import { useCourseSchedule } from '@/entities/operationPeriod/model/useCourseSchedule';
import { useScheduleClock } from '@/entities/operationPeriod/model/useScheduleClock';

/**
 * operation-period API에서 오늘(KST) 날짜 기준 PRESEAT 운영 기간을 조회합니다.
 */
export function usePreSeatPeriod(): IOperationPeriodDetail | undefined {
  const { data } = useOperationPeriods();

  return data?.operationPeriodDetailResponses?.find(period => period.operationType === 'PRESEAT');
}

/**
 * 현재 시각이 preseat(전체학년 여석) 열림 구간인지 판단합니다.
 * 전체 학년 여석 기간 안이면서 신청 시간(수강신청·수강정정 날 10~17시)이 아닐 때 열립니다.
 */
export function useIsPreSeatOpen(): boolean {
  const preSeatPeriod = usePreSeatPeriod();
  const schedule = useCourseSchedule();
  const now = useScheduleClock();

  return isPreSeatTime(preSeatPeriod, schedule, now);
}
