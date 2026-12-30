import { Link } from 'react-router-dom';
import { Button, Card, Flex, Heading, SupportingText, TextLink } from '@allcll/allcll-ui';
import { COURSE_SCHEDULE_TYPE_LABEL } from '@allcll/common';

import type { ServiceSemester } from '@/entities/semester/api/semester.ts';
import { formatSchedulePeriod, getCurrentSchedule } from '@/entities/operationPeriod/model/courseSchedule';
import { useCourseSchedule } from '@/entities/operationPeriod/model/useCourseSchedule';

interface IServiceClosed {
  data: ServiceSemester;
}

function ServiceClosed({ data }: IServiceClosed) {
  const isSemesterExpired = data.service?.endDate && data.service.endDate < new Date();
  const schedule = useCourseSchedule();
  const currentSchedule = getCurrentSchedule(schedule);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen min-w-[250px] bg-gray-100 px-4">
      <main className="text-center">
        <Heading level={1}>{isSemesterExpired ? '수강신청 고생 많으셨습니다.' : '서비스 준비 중입니다.'}</Heading>
        <SupportingText>
          현재는 서비스 기간이 아닙니다.
          <br />
          수강 신청 기간에 더 좋은 서비스로 찾아뵙겠습니다 :)
        </SupportingText>

        <Card className="mt-2">
          {isSemesterExpired ? (
            <>
              <Heading level={2}>{data.semesterValue} 수강신청이 종료되었습니다.</Heading>
              <SupportingText>
                수강 신청 기간 동안 고생 많으셨습니다.
                <br />
              </SupportingText>
              <SupportingText>자세한 일정은 추후 공지 예정입니다.</SupportingText>
            </>
          ) : (
            <>
              <Heading level={2}>다음 서비스 기간 안내</Heading>
              {currentSchedule ? (
                <>
                  <SupportingText>
                    {data.semesterValue}학기 {COURSE_SCHEDULE_TYPE_LABEL[currentSchedule.type]}
                  </SupportingText>
                  <SupportingText>{formatSchedulePeriod(currentSchedule.period)}</SupportingText>
                </>
              ) : (
                <SupportingText>자세한 일정은 추후 공지 예정입니다.</SupportingText>
              )}
            </>
          )}

          <hr className="my-4 border-gray-200" />

          <Heading level={3}>문의</Heading>

          <SupportingText className="flex items-center justify-center gap-2 mt-2">allcllclla@google.com</SupportingText>
          <TextLink href="https://forms.gle/bCDTVujEHunnvHe88" target="_blank" className="block py-2 text-sm">
            오류 및 제안
          </TextLink>
          <TextLink href="https://open.kakao.com/o/g3MztXfh" target="_blank" className="block py-2 text-sm">
            오픈 채팅
          </TextLink>
        </Card>

        <Flex className="mt-6" justify="center">
          <Button variant="solid" size="medium" asChild>
            <Link to="/">홈으로 돌아가기</Link>
          </Button>
        </Flex>
      </main>
    </div>
  );
}

export default ServiceClosed;
