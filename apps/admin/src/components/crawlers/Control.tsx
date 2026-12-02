import { useState } from 'react';
import { SEAT_UTILS_OPTIONS, SeatUtilsType, useCheckCrawlerSeat } from '@/hooks/server/crawlers/useSeatCrawlers';
import { useCheckSseScheduler } from '@/hooks/server/sse/useSeatScheduler';

import { useAdminActions } from '@/hooks/useAdminActions';
import ControlRow from './ControlRow';
import { useCheckAdminSession } from '@/hooks/server/session/useAdminSession';
import { Card, Chip, Flex } from '@allcll/allcll-ui';
import { isSeasonSemester } from '@allcll/common';
import { useSemester } from '@/hooks/server/service/useSemester';
import SectionHeader from '../common/SectionHeader';

function Control() {
  const serviceActions = useAdminActions();
  const [seatGrade, setSeatGrade] = useState<SeatUtilsType>('TOTAL');

  const { data: isActiveSession } = useCheckAdminSession();
  const { data: seatStatus } = useCheckCrawlerSeat();
  const { data: isActiveSse } = useCheckSseScheduler();
  const { data: semester } = useSemester();

  const isSeatActive = seatStatus?.isActive ?? false;
  // 계절학기에는 전체 과목, 정규학기에는 교양 과목 여석을 크롤링합니다.
  const isSeason = semester ? isSeasonSemester(semester.semesterCode) : false;
  // 현재 학기를 불러오기 전에는 계절·일반 중 어느 크롤링을 시작할지 알 수 없어 켜지 못하게 합니다. 끄기는 막지 않습니다.
  const isSeatToggleLocked = !semester && !isSeatActive;

  const toggleSession = () =>
    isActiveSession?.some(session => session.isActive) ? serviceActions.session.stop() : serviceActions.session.start();

  const toggleSeat = () => {
    if (isSeatActive) return serviceActions.seat.stop();
    if (isSeason) return serviceActions.seat.startSeason(seatGrade);
    return serviceActions.seat.start(seatGrade);
  };

  const toggleSse = () => (isActiveSse ? serviceActions.sse.stop() : serviceActions.sse.start());

  return (
    <Card>
      <SectionHeader title="크롤러 제어" description="크롤러의 주요 기능을 제어합니다." />

      <div className="flex flex-col space-y-3 text-gray-600 text-sm">
        <ControlRow
          label="인증정보 갱신"
          checked={isActiveSession?.some(session => session.isActive) ?? false}
          onToggle={toggleSession}
        />

        <div className="space-y-3">
          <ControlRow
            label={isSeason ? '계절 여석 크롤링' : '일반 여석 크롤링'}
            checked={isSeatActive}
            onToggle={toggleSeat}
            disabled={isSeatToggleLocked}
          />
          {/* 실행 중 학년 변경은 진행 중인 크롤링에 반영되지 않으므로 비활성화 */}
          <Flex wrap gap={2} className={isSeatActive ? 'opacity-50 pointer-events-none' : ''}>
            {SEAT_UTILS_OPTIONS.map(({ value, label }) => (
              <Chip
                key={value}
                label={label}
                selected={seatGrade === value}
                disabled={isSeatActive}
                onClick={() => setSeatGrade(value)}
              />
            ))}
          </Flex>
        </div>
        <ControlRow label="여석 데이터 전송" checked={isActiveSse ?? false} onToggle={toggleSse} />
      </div>
    </Card>
  );
}

export default Control;
