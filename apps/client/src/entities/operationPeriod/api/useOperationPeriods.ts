import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchJsonOnAPI } from '@/shared/api/api';
import { getTodayKST } from '@/shared/lib/time';
import type { IOperationPeriodsResponse } from '@/entities/operationPeriod/model/operationPeriod';

const OPERATION_PERIOD_QUERY_KEY = ['operation-period'];

const fetchOperationPeriods = (date: string) => {
  return fetchJsonOnAPI<IOperationPeriodsResponse>(`/api/operation-period?date=${date}`);
};

/**
 * 오늘(KST) 기준 학기의 서비스별 운영 기간을 조회합니다.
 * 서비스 노출 판단과 preseat 판단이 같은 응답을 쓰도록, 조회 날짜를 훅 안에서 정해 캐시를 공유합니다.
 */
export function useOperationPeriods() {
  const today = getTodayKST();

  return useQuery({
    queryKey: [...OPERATION_PERIOD_QUERY_KEY, today],
    queryFn: () => fetchOperationPeriods(today),
    staleTime: 5 * 60 * 1000,
    // 자정에 조회 날짜가 바뀌어 새로 받는 동안 이전 응답을 유지합니다. 비어 있으면 화면이 잠깐 '일정 없음'으로 바뀝니다.
    placeholderData: keepPreviousData,
    // 조회에 실패하면 페이지를 그냥 여는데, 재시도하는 동안에는 로딩 화면이 떠 있으므로 한 번만 다시 시도합니다.
    retry: 1,
  });
}
