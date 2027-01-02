import { getSemesterKind, type SemesterKind } from '@allcll/common';
import useServiceSemester from '@/entities/semester/model/useServiceSemester';

const LIVE_TABLE_TITLE: Record<SemesterKind, string> = {
  season: '전체 과목',
  regular: '교양과목',
};

/** 계절학기에는 서버가 교양뿐 아니라 개설된 전체 과목의 여석을 보내므로 표 제목이 달라집니다. */
export function useLiveTableTitle() {
  const { data: semester } = useServiceSemester();
  const semesterKind = semester ? getSemesterKind(semester.semesterCode) : 'regular';

  return LIVE_TABLE_TITLE[semesterKind];
}
