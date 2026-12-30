import { useState } from 'react';
import { SEAT_UTILS_OPTIONS, SeatUtilsType } from '@/hooks/server/crawlers/useSeatCrawlers';
import { useCheckSseScheduler } from '@/hooks/server/sse/useSeatScheduler';

import { useAdminActions } from '@/hooks/useAdminActions';
import ControlRow from './ControlRow';
import { useCheckAdminSession } from '@/hooks/server/session/useAdminSession';
import { Card, Chip, Flex } from '@allcll/allcll-ui';
import { useSeatCrawler } from '@/hooks/useSeatCrawler';
import SectionHeader from '../common/SectionHeader';

function Control() {
  const serviceActions = useAdminActions();
  const [seatGrade, setSeatGrade] = useState<SeatUtilsType>('TOTAL');

  const { data: isActiveSession } = useCheckAdminSession();
  const { data: isActiveSse } = useCheckSseScheduler();
  const seatCrawler = useSeatCrawler(seatGrade);

  const toggleSession = () =>
    isActiveSession?.some(session => session.isActive) ? serviceActions.session.stop() : serviceActions.session.start();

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
            label={seatCrawler.label}
            checked={seatCrawler.isActive}
            onToggle={seatCrawler.toggle}
            disabled={seatCrawler.isStartBlocked}
          />
          {seatCrawler.isSemesterError && (
            <p className="text-sm text-danger-500">
              현재 학기를 불러오지 못해 여석 크롤링을 켤 수 없습니다. 새로고침 후 다시 시도해주세요.
            </p>
          )}
          {/* 실행 중 학년 변경은 진행 중인 크롤링에 반영되지 않으므로 비활성화 */}
          <Flex wrap gap={2} className={seatCrawler.isActive ? 'opacity-50 pointer-events-none' : ''}>
            {SEAT_UTILS_OPTIONS.map(({ value, label }) => (
              <Chip
                key={value}
                label={label}
                selected={seatGrade === value}
                disabled={seatCrawler.isActive}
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
