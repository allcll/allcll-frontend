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
  isPending: boolean;
  isError: boolean;
  isClosedWhenUnset: boolean;
}

/**
 * 서비스가 지금 열려 있는지 운영 기간으로 판단합니다.
 *
 * - 운영 기간을 불러오는 중이면 `CLOSED_WHEN_UNSET` 에 든 서비스만 `loading` 입니다.
 *   닫힐 수 있는 페이지가 잠깐 보였다 사라지지 않게 하고, 나머지 서비스는 기다리지 않고 바로 엽니다.
 * - 운영 기간이 있으면 기간 안일 때만 `open` 입니다.
 * - 운영 기간이 없으면 `CLOSED_WHEN_UNSET` 에 든 서비스만 `closed` 입니다.
 * - 조회에 실패하면 서비스를 막지 않도록 `open` 으로 둡니다.
 */
const getServiceStatus = ({ semester, isPending, isError, isClosedWhenUnset }: IServiceStatusInput): ServiceStatus => {
  if (isPending) return isClosedWhenUnset ? 'loading' : 'open';
  if (isError || !semester) return 'open';
  if (!semester.service) return isClosedWhenUnset ? 'closed' : 'open';

  return semester.service.withinPeriod ? 'open' : 'closed';
};

function useServiceStatus(serviceId: string) {
  const { data, isPending, isError, error } = useServiceSemester(serviceId);
  const semester = data && 'service' in data ? data : undefined;
  const status = getServiceStatus({
    semester,
    isPending,
    isError,
    isClosedWhenUnset: CLOSED_WHEN_UNSET.has(serviceId),
  });

  return { status, semester, error };
}

export default useServiceStatus;
