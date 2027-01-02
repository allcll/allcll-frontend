import NoneLayout from '@/shared/ui/NoneLayout';
import { TimeIcon } from '@allcll/allcll-ui';
import { getNextSessionNotice } from '@/entities/operationPeriod/model/courseSchedule';

interface IOutOfSessionTime {
  /** YYYY-MM-DD. 수강정정 날짜를 아직 입력하지 않았으면 없습니다. */
  nextSessionDay?: string;
}

const NEXT_SESSION_UNDECIDED = '수강정정 일정이 등록되면 이 화면에서 실시간 여석을 확인할 수 있는 시간을 안내합니다.';

function OutOfSessionTime({ nextSessionDay }: IOutOfSessionTime) {
  return (
    <NoneLayout
      title="지금 확인할 수 있는 여석 정보가 없습니다"
      description={nextSessionDay ? getNextSessionNotice(nextSessionDay) : NEXT_SESSION_UNDECIDED}
      icon={TimeIcon}
    />
  );
}

export default OutOfSessionTime;
