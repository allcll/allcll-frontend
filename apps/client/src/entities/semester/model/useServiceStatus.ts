import useServiceSemester from '@/entities/semester/model/useServiceSemester';
import type { ServiceSemester } from '@/entities/semester/api/semester';

/**
 * 어드민에 운영 기간을 넣지 않았을 때 닫아 두는 서비스입니다.
 * 실시간 여석은 신청 기간에만 의미가 있어 닫고, 나머지 서비스는 기간이 없으면 엽니다.
 */
const CLOSED_WHEN_UNSET = new Set(['live']);

export type ServiceStatus = 'loading' | 'open' | 'closed';

interface IServiceStatusInput {
  semester: ServiceSemester | undefined;
  isFirstLoading: boolean;
  isError: boolean;
  isClosedWhenUnset: boolean;
}

const getServiceStatus = ({
  semester,
  isFirstLoading,
  isError,
  isClosedWhenUnset,
}: IServiceStatusInput): ServiceStatus => {
  // 닫힐 수 있는 페이지가 잠깐 보였다 사라지지 않게 기다리고, 나머지 서비스는 기다리지 않고 바로 엽니다.
  if (isFirstLoading) return isClosedWhenUnset ? 'loading' : 'open';
  // 조회에 실패했다고 서비스를 막지는 않습니다.
  if (isError || !semester) return 'open';
  if (!semester.service) return isClosedWhenUnset ? 'closed' : 'open';

  return semester.service.withinPeriod ? 'open' : 'closed';
};

function useServiceStatus(serviceId: string) {
  const { data, isPending, isFetched, isError, error } = useServiceSemester(serviceId);
  const semester = data && 'service' in data ? data : undefined;
  const status = getServiceStatus({
    semester,
    // 조회에 실패한 뒤 다시 받을 때도 pending 이 되므로, 이미 연 페이지를 로딩으로 덮지 않게 첫 조회만 셉니다.
    isFirstLoading: isPending && !isFetched,
    isError,
    isClosedWhenUnset: CLOSED_WHEN_UNSET.has(serviceId),
  });

  return { status, semester, error };
}

export default useServiceStatus;
