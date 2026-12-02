import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToastNotification } from '@allcll/common';
import { fetchJsonOnAPI, fetchOnAPI } from '@/utils/api';
import { addRequestLog } from '@/utils/log/adminApiLogs';
import {
  COURSE_SCHEDULE_TYPE_LABEL,
  COURSE_SCHEDULE_TYPES,
  OPERATION_TYPE_LABEL,
  type OperationType,
  type PeriodType,
} from '@allcll/common';

export const SERVICE_OPERATION_TYPES: OperationType[] = ['TIMETABLE', 'BASKETS', 'SIMULATION', 'LIVE', 'PRESEAT'];

export const SERVICE_OPERATIONS = SERVICE_OPERATION_TYPES.map(operationType => ({
  operationType,
  label: OPERATION_TYPE_LABEL[operationType],
}));

/** 학교 수강신청 일정입니다. 이 기간 평일 10~17시에는 사용자 화면에 실시간 여석을 보여줍니다. */
export const COURSE_SCHEDULE_OPERATIONS = COURSE_SCHEDULE_TYPES.map(operationType => ({
  operationType,
  label: COURSE_SCHEDULE_TYPE_LABEL[operationType],
}));

export interface IOperationPeriodDetail {
  operationType: PeriodType;
  startDate: string; // LocalDateTime (YYYY-MM-DDTHH:mm:ss)
  endDate: string;
  message: string | null;
}

export interface IOperationPeriodsResponse {
  semesterCode: string | null;
  semesterKoreanName: string | null;
  operationPeriodDetailResponses: IOperationPeriodDetail[];
}

export interface IOperationPeriodRequest {
  operationType: PeriodType;
  startDate: string;
  endDate: string;
  message: string | null;
}

const OPERATION_PERIOD_QUERY_KEY = ['operation-period'];

const fetchOperationPeriods = (date: string) => {
  return fetchJsonOnAPI<IOperationPeriodsResponse>(`/api/operation-period?date=${date}`);
};

// GET /api/operation-period
export function useOperationPeriods(date: string) {
  return useQuery({
    queryKey: [...OPERATION_PERIOD_QUERY_KEY, date],
    queryFn: () => fetchOperationPeriods(date),
    select: data => data.operationPeriodDetailResponses,
    staleTime: 5 * 60 * 1000,
  });
}

const postOperationPeriod = async (semesterCode: string, body: IOperationPeriodRequest) => {
  const response = await fetchOnAPI(`/api/admin/operation-period?semesterCode=${semesterCode}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });

  await addRequestLog(response, 'POST', body);

  if (!response.ok) {
    throw new Error(await response.text());
  }
};

// 어드민 API 는 같은 IP 의 쓰기 요청을 1초에 한 번만 받으므로(초과하면 429) 요청 사이를 띄웁니다.
const WRITE_INTERVAL_MS = 1100;

// POST /api/admin/operation-period (일괄 저장 API가 없어 operationType당 순차 호출)
export function useSaveOperationPeriods() {
  const toast = useToastNotification.getState().addToast;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ semesterCode, periods }: { semesterCode: string; periods: IOperationPeriodRequest[] }) => {
      for (const [index, period] of periods.entries()) {
        // 쓰기 제한 때문에 한 건씩 차례로 보내야 해서 반복문 안에서 기다립니다.
        if (index > 0) await new Promise(resolve => setTimeout(resolve, WRITE_INTERVAL_MS)); // NOSONAR
        await postOperationPeriod(semesterCode, period); // NOSONAR
      }
    },
    onSuccess: () => {
      toast('서비스 운영 기간이 저장되었습니다.', 'operation-period-save-success');
    },
    onError: err => {
      console.error(err);
      toast(
        '서비스 운영 기간 저장에 실패했습니다. 저장된 내용은 목록에서 확인해주세요.',
        'operation-period-save-error',
      );
    },
    // 중간에 실패해도 이미 저장된 만큼은 서버 상태와 맞춰야 함
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: OPERATION_PERIOD_QUERY_KEY });
    },
  });
}
