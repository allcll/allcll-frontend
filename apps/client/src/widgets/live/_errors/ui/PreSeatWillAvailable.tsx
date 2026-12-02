import NoneLayout from '@/shared/ui/NoneLayout';
import { Button, NotificationIcon } from '@allcll/allcll-ui';

interface IPreSeatWillAvailable {
  /** 마지막 학교 일정 이름입니다. 정규학기는 수강정정, 계절학기는 수강신청입니다. */
  scheduleName: string;
}

function PreSeatWillAvailable({ scheduleName }: Readonly<IPreSeatWillAvailable>) {
  return (
    <NoneLayout
      title={`${scheduleName} 기간이 종료되었습니다`}
      description="수강 신청 고생 많으셨습니다. 다음 학기에 만나요."
      icon={NotificationIcon}
    >
      <Button asChild variant="pill" color="gray" size="medium">
        <a href="https://open.kakao.com/o/g3MztXfh">공지 채팅방 바로가기</a>
      </Button>
    </NoneLayout>
  );
}

export default PreSeatWillAvailable;
