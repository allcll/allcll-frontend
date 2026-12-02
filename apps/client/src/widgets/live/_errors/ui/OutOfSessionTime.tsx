import NoneLayout from '@/shared/ui/NoneLayout';
import { TimeIcon } from '@allcll/allcll-ui';
import { SESSION_CLOSE_TIME, SESSION_OPEN_TIME } from '@allcll/common';
import { formatMonthDayWithDay } from '@/shared/lib/time.ts';

interface IOutOfSessionTime {
  /** 다음 신청 날(YYYY-MM-DD)입니다. */
  nextSessionDay: string;
}

/** 신청 시간이 아니고 전체 학년 여석도 보여줄 수 없을 때, 다음 신청 시간을 안내합니다. */
function OutOfSessionTime({ nextSessionDay }: Readonly<IOutOfSessionTime>) {
  return (
    <NoneLayout
      title="지금 확인할 수 있는 여석 정보가 없습니다"
      description={`실시간 여석은 ${formatMonthDayWithDay(nextSessionDay)} ${SESSION_OPEN_TIME}~${SESSION_CLOSE_TIME}에 확인할 수 있습니다.`}
      icon={TimeIcon}
    />
  );
}

export default OutOfSessionTime;
