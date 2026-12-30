import { getSemesterKind, type SemesterKind } from '@allcll/common';
import { useCheckCrawlerSeat, type SeatUtilsType } from '@/hooks/server/crawlers/useSeatCrawlers';
import { useSemester } from '@/hooks/server/service/useSemester';
import { useAdminActions } from '@/hooks/useAdminActions';

const SEAT_CRAWLER_LABEL: Record<SemesterKind, string> = {
  season: '계절 여석 크롤링',
  regular: '일반 여석 크롤링',
};
const SEAT_CRAWLER_LABEL_UNKNOWN = '여석 크롤링';

export function useSeatCrawler(seatGrade: SeatUtilsType) {
  const { seat } = useAdminActions();
  const { data: seatStatus } = useCheckCrawlerSeat();
  const { data: semester, isLoadingError: isSemesterError } = useSemester();

  const isActive = seatStatus?.isActive ?? false;
  const semesterKind = semester && getSemesterKind(semester.semesterCode);

  const toggle = () => {
    if (isActive) return seat.stop();
    if (!semesterKind) return;
    if (semesterKind === 'season') return seat.startSeason(seatGrade);
    return seat.start(seatGrade);
  };

  return {
    label: semesterKind ? SEAT_CRAWLER_LABEL[semesterKind] : SEAT_CRAWLER_LABEL_UNKNOWN,
    isActive,
    isStartBlocked: !isActive && !semesterKind,
    isSemesterError,
    toggle,
  };
}
