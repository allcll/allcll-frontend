import { useEffect, useRef, useState } from 'react';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import { TableSettingsIcon, Card, Flex, Heading, IconButton, Table } from '@allcll/allcll-ui';

import SkeletonRows from '@/shared/ui/SkeletonRows.tsx';
import { getTimeDiffString } from '@/shared/lib/stringFormats.ts';
import { getSeatColor } from '@/shared/config/colors.ts';
import TableColorInfo from '@/shared/ui/TableColorInfo.tsx';
import LiveTableTitleModal from '@/shared/ui/TableTitleSettingModal.tsx';
import { HeadTitle } from '@/shared/model/createColumnStore.ts';

import useSSESeats, { SseSubject } from '@/features/live/common/lib/useSSESeats.ts';

import useTick from '@/features/live/board/lib/useTick.ts';
import { SSE_STATE, useSSEState } from '@/features/live/board/model/useSseState.ts';
import { SSEType } from '@/features/live/common/api/useSSEManager.ts';

import NetworkError from '../../_errors/ui/NetworkError.tsx';
import ZeroListError from '../../_errors/ui/ZeroListError.tsx';
import PreSeatWillAvailable from '../../_errors/ui/PreSeatWillAvailable.tsx';
import OutOfSessionTime from '@/widgets/live/_errors/ui/OutOfSessionTime';
import SystemChecking from '../../_errors/ui/SystemChecking';
import { useLiveTableStore } from '../model/useLiveTableColumnStore.ts';
import useServiceSemester from '@/entities/semester/model/useServiceSemester.ts';
import { useLiveSession } from '@/entities/operationPeriod/model/useLiveSession';

interface IRealtimeTable {
  title: string;
  showSelect?: boolean;
}

const RealtimeTable = ({ title = '교양과목' }: Readonly<IRealtimeTable>) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const setTableTitles = useLiveTableStore(state => state.setTableTitles);
  const tableTitles = useLiveTableStore(state => state.tableTitles);

  return (
    <Card>
      {isModalOpen && (
        <LiveTableTitleModal
          initialItems={tableTitles}
          onChange={setTableTitles}
          onClose={() => setIsModalOpen(false)}
        />
      )}
      <Flex justify="between" align="center" className="mb-2">
        <Heading level={3}>{title} 실시간</Heading>

        <IconButton
          size="medium"
          label="테이블 수정"
          variant="plain"
          aria-label="테이블 수정"
          icon={<TableSettingsIcon className="text-gray-400" />}
          onClick={() => setIsModalOpen(true)}
        />
      </Flex>

      <Table>
        <Table.Head sticky>
          {tableTitles
            .filter(t => t.visible)
            .map(({ title }) => (
              <Table.HeaderCell key={title}>{title}</Table.HeaderCell>
            ))}
        </Table.Head>
        <Table.Body>
          <SubjectBody tableTitles={tableTitles} />
        </Table.Body>
      </Table>

      <TableColorInfo />
    </Card>
  );
};

const MAINTENANCE = false;

function SubjectBody({ tableTitles }: Readonly<{ tableTitles: HeadTitle<SseSubject>[] }>) {
  const { data: tableData, isError, isPending, refetch } = useSSESeats(SSEType.NON_MAJOR);
  const HeadTitles = tableTitles.filter(t => t.visible);
  const { data } = useServiceSemester('live');

  const isFinishLive = data && 'service' in data && data.service && !data.service.withinPeriod ? data.service : null;
  const sseState = useSSEState(state => state.sseState);

  const { status: sessionStatus, nextSessionDay } = useLiveSession();

  if (MAINTENANCE) {
    return (
      <tr>
        <td colSpan={HeadTitles.length}>
          <SystemChecking />
        </td>
      </tr>
    );
  }

  if (sessionStatus === 'waiting' || sessionStatus === 'finished') {
    return (
      <tr>
        <td colSpan={HeadTitles.length} className="text-center">
          {sessionStatus === 'finished' ? (
            <PreSeatWillAvailable />
          ) : (
            <OutOfSessionTime nextSessionDay={nextSessionDay} />
          )}
        </td>
      </tr>
    );
  }

  if (isError) {
    return (
      <tr>
        <td colSpan={HeadTitles.length}>
          <NetworkError onReload={refetch} />
        </td>
      </tr>
    );
  }

  if (isPending || !tableData) {
    return <SkeletonRows row={5} col={HeadTitles.length} />;
  }

  if (sseState === SSE_STATE.IDLE && isFinishLive) {
    return (
      <tr>
        <td colSpan={HeadTitles.length} className="text-center">
          <PreSeatWillAvailable />
        </td>
      </tr>
    );
  }

  if (!tableData.length) {
    return (
      <tr>
        <td colSpan={HeadTitles.length} className="text-center">
          <ZeroListError />
        </td>
      </tr>
    );
  }

  return (
    <TransitionGroup component={null}>
      {tableData.map(subject => (
        <CSSTransition key={subject.subjectId} timeout={500} classNames="row-change">
          <SubjectRow key={subject.subjectId} subject={subject} HeadTitles={HeadTitles} />
        </CSSTransition>
      ))}
    </TransitionGroup>
  );
}

function SubjectRow({ subject, HeadTitles }: Readonly<{ subject: SseSubject; HeadTitles: HeadTitle<SseSubject>[] }>) {
  const prevSeat = useRef(subject.seat);
  const [seatChanged, setSeatChanged] = useState(false);

  const isDeleted = subject.isDeleted;
  const isEng = subject.curiLangNm === '영어';
  const bgColor = seatChanged ? 'bg-primary-50' : isDeleted ? 'bg-gray-100' : isEng ? 'bg-green-50' : '';
  const crawledAt = new Date(subject.queryTime ?? 0).getTime();

  useEffect(() => {
    if (prevSeat.current !== subject.seat) {
      setSeatChanged(true);
      const timer = setTimeout(() => setSeatChanged(false), 1000);
      prevSeat.current = subject.seat;
      return () => clearTimeout(timer);
    }
  }, [subject.seat]);

  return (
    <Table.Row
      className={`transition-colors duration-500 ${bgColor}`}
      data-testid="crawl-row"
      data-crawled-at={crawledAt}
    >
      {HeadTitles.map(({ key }) => {
        switch (key) {
          case 'seat':
            return (
              <Table.Cell key={key}>
                <span className={'px-3 py-1 rounded-full text-xs font-bold ' + getSeatColor(subject.seat ?? -1)}>
                  {subject[key]}
                </span>
              </Table.Cell>
            );
          case 'queryTime':
            return <QueryTimeTd key={key} queryTime={subject.queryTime} />;
          default:
            return <Table.Cell key={key}>{subject[key as keyof SseSubject]}</Table.Cell>;
        }
      })}
    </Table.Row>
  );
}

function QueryTimeTd({ queryTime }: Readonly<{ queryTime?: string }>) {
  useTick();

  return (
    <Table.Cell className="w-18 text-xs">
      <span className="text-gray-500">{getTimeDiffString(queryTime)}</span>
    </Table.Cell>
  );
}

export default RealtimeTable;
