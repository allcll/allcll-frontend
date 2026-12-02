import { Link } from 'react-router-dom';
import { Button, SupportingText } from '@allcll/allcll-ui';
import { CURRENT_SEMESTER } from '@allcll/common';
import {
  formatSchedulePeriod,
  getCurrentSchedule,
  getScheduleName,
} from '@/entities/operationPeriod/model/courseSchedule';
import { useCourseSchedule } from '@/entities/operationPeriod/model/useCourseSchedule';
import { useIsPreSeatOpen } from '@/entities/operationPeriod/model/usePreSeatPeriod';
import useServiceSemester from '@/entities/semester/model/useServiceSemester';
import Section from '@/widgets/home/ui/Section.tsx';
import Image from '@/shared/ui/Image.tsx';
import logoNameUrl from '@/assets/logo/logo-name-summer.svg';

function MainBanner() {
  const { data } = useServiceSemester();
  // 수강신청이 끝나면 수강정정을, 둘 다 끝났거나 일정을 입력하지 않았으면 일정 줄을 숨깁니다.
  const schedule = useCourseSchedule();
  const currentSchedule = getCurrentSchedule(schedule);
  // 버튼 이름은 /live 에서 지금 보게 될 표를 따릅니다.
  const isPreSeatOpen = useIsPreSeatOpen();

  return (
    <div className="relative overflow-hidden">
      <Section
        className="relative z-elevated flex flex-col md:flex-row items-center justify-between !py-5"
        bgColor="bg-banner-skysoft"
      >
        <div className="max-w-xl">
          {currentSchedule && (
            <div className="flex flex-row gap-2 items-center">
              <Image src="/calendar.png" alt="" className="w-10 h-10" />
              <span className="italic text-xs text-stone-500 ">
                {data?.semesterValue ?? CURRENT_SEMESTER.semesterValue}학기 {getScheduleName(currentSchedule.kind)} 기간{' '}
                <br />
                {formatSchedulePeriod(currentSchedule.period)}
              </span>
            </div>
          )}

          <h1 className="text-lg mt-10 sm:text-xl md:text-2xl leading-snug font-bold mb-3">
            세종대 수강신청 연습 · 수강여석 확인 · 졸업요건까지
          </h1>
          <div className="flex flex-row justify-start items-center text-xl sm:text-2xl md:text-4xl leading-snug font-bold mb-3">
            <img
              src={logoNameUrl}
              alt="올클(ALLCLL) 세종대 수강신청 도우미 서비스"
              className="w-20 sm:w-32 md:w-40 lg:w-48 mr-2 animate-updown"
            />
            이 도와드립니다!
          </div>
          <SupportingText>
            수강 신청 연습, 실시간 여석 확인, 졸업요건 분석까지 <br className="md:hidden" />
            올클이 여러분의 학교생활과 함께합니다.
          </SupportingText>

          <div className="flex flex-col md:flex-row gap-4 mt-4">
            <Button variant="solid" size="medium" asChild>
              <Link to="/live">{isPreSeatOpen ? '전체 학년 여석 확인하기' : '실시간 여석 확인하기'}</Link>
            </Button>
            <Button variant="outlined" color="gray" size="medium" asChild>
              <Link to="/simulation">수강 신청 연습하기</Link>
            </Button>
          </div>
        </div>
        <Image
          src="/summer-banner-min.png"
          fetchPriority="high"
          alt=""
          aria-hidden="true"
          className="hidden md:block self-end shrink-0 w-[320px] lg:w-[370px]"
        />
      </Section>
    </div>
  );
}

export default MainBanner;
