import { useIsPreSeatOpen } from '@/entities/operationPeriod/model/usePreSeatPeriod';

interface IPreSeatGateOptions {
  hasSeats: boolean;
  isSeatsFetched?: boolean;
}

/**
 * preSeat의 가용성을 판단하는 훅입니다.
 * operation-period API에서 PRESEAT 기간을 조회하고
 * 기간 내 + 여석 데이터가 있으면 활성화합니다.
 */
function usePreSeatGate({ hasSeats, isSeatsFetched = true }: IPreSeatGateOptions) {
  const isPreSeatOpen = useIsPreSeatOpen();

  const isPreSeatAvailable = isPreSeatOpen && hasSeats;
  // 여석을 받는 동안 실시간 여석 표의 안내가 잠깐 보였다 사라지지 않게, 처음 받는 중인지 따로 알려줍니다.
  const isPreSeatLoading = isPreSeatOpen && !isSeatsFetched;

  return { isPreSeatAvailable, isPreSeatLoading };
}

export default usePreSeatGate;
