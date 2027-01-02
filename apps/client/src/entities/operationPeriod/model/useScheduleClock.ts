import { useEffect, useState } from 'react';
import { getMsUntilNextBoundary } from '@/entities/operationPeriod/model/courseSchedule';

/** 경계 시각을 막 지난 뒤에 다시 그리도록 조금 늦게 깨웁니다. */
const WAKE_UP_DELAY_MS = 1000;

/** 절전에서 깨어나면 긴 타이머가 늦게 울릴 수 있어, 길어도 이 간격마다 시각을 다시 확인합니다. */
const MAX_WAIT_MS = 60 * 1000;

/** 페이지를 열어 둔 채 신청 시간이 시작되거나 끝나도 새로고침 없이 화면이 바뀌도록, 그 시각마다 현재 시각을 새로 돌려줍니다. */
export function useScheduleClock(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const wait = Math.min(getMsUntilNextBoundary(now) + WAKE_UP_DELAY_MS, MAX_WAIT_MS);
    const timer = setTimeout(() => setNow(new Date()), wait);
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
