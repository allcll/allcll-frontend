import { useOperationPeriods } from '@/entities/operationPeriod/api/useOperationPeriods';
import { getCourseSchedule, type CourseSchedule } from '@/entities/operationPeriod/model/courseSchedule';

export function useCourseSchedule(): CourseSchedule {
  const { data } = useOperationPeriods();

  return getCourseSchedule(data?.operationPeriodDetailResponses ?? []);
}
