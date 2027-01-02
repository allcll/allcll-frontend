import { useQuery } from '@tanstack/react-query';
import { fetchJsonOnAPI } from '@/utils/api';

export interface ISemesterResponse {
  semesterCode: string;
  semesterValue: string;
  period: {
    startDate: string;
    endDate: string;
  };
}

const fetchSemester = () => {
  return fetchJsonOnAPI<ISemesterResponse>('/api/service/semester');
};

// GET /api/service/semester
export function useSemester() {
  return useQuery({
    queryKey: ['semester'],
    queryFn: fetchSemester,
    // 탭을 열어 둔 채 학기가 바뀌면 지난 학기 기준으로 크롤링을 켤 수 있어, 탭으로 돌아올 때 다시 받습니다.
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
}
