import { useOperationPeriods } from '@/entities/operationPeriod/api/useOperationPeriods';
import { getCourseSchedule, type ICourseSchedule } from '@/entities/operationPeriod/model/courseSchedule';

/**
 * 어드민에 입력한 학교 수강신청 일정(수강신청, 수강정정)을 조회합니다.
 * 입력하지 않은 일정은 비어 있습니다.
 */
export function useCourseSchedule(): ICourseSchedule {
  const { data } = useOperationPeriods();

  return getCourseSchedule(data?.operationPeriodDetailResponses ?? []);
}
