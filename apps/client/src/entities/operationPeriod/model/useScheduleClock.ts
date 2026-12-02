import { useEffect, useState } from 'react';
import { getMsUntilNextBoundary } from '@/entities/operationPeriod/model/courseSchedule';

/** 경계 시각을 막 지난 뒤에 다시 그리도록 조금 늦게 깨웁니다. */
const WAKE_UP_DELAY_MS = 1000;

/**
 * 현재 시각을 돌려주고, 실시간 여석과 전체 학년 여석이 바뀌는 시각(KST 0시, 10시, 17시)에 다시 그립니다.
 * 페이지를 열어 둔 채 10시가 되면 새로고침하지 않아도 실시간 여석으로 바뀝니다.
 *
 * 절전이나 백그라운드 탭에서는 타이머가 늦게 울릴 수 있어, 탭으로 돌아오면 시각을 다시 맞춥니다.
 */
export function useScheduleClock(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), getMsUntilNextBoundary(now) + WAKE_UP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [now]);

  useEffect(() => {
    const syncNow = () => {
      if (document.visibilityState === 'visible') setNow(new Date());
    };

    document.addEventListener('visibilitychange', syncNow);
    window.addEventListener('focus', syncNow);
    return () => {
      document.removeEventListener('visibilitychange', syncNow);
      window.removeEventListener('focus', syncNow);
    };
  }, []);

  return now;
}
