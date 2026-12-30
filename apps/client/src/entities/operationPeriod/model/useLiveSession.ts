import { getLiveSessionStatus, getNextSessionDay } from '@/entities/operationPeriod/model/courseSchedule';
import { useCourseSchedule } from '@/entities/operationPeriod/model/useCourseSchedule';
import { useScheduleClock } from '@/entities/operationPeriod/model/useScheduleClock';

export function useLiveSession() {
  const schedule = useCourseSchedule();
  const now = useScheduleClock();

  return {
    status: getLiveSessionStatus(schedule, now),
    nextSessionDay: getNextSessionDay(schedule, now),
  };
}
