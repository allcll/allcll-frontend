import { useDeferredValue } from 'react';
import useMobile from '@/shared/lib/useMobile.ts';
import ScrollToTopButton from '@/shared/ui/ScrollTopButton.tsx';
import { Filters, useAlarmSearchStore } from '@/features/filtering/model/useFilterStore.ts';
import TableColorInfo from '@/shared/ui/TableColorInfo.tsx';
import useWishesPreSeats from '@/entities/subjectAggregate/model/useWishesPreSeats.ts';

import useSearchRank from '@/features/filtering/lib/useSearchRank.ts';
import useFilteringSubjects from '@/features/filtering/lib/useFilteringSubjects.ts';
import { getNextSessionDay, getNextSessionNotice } from '@/entities/operationPeriod/model/courseSchedule';
import { useCourseSchedule } from '@/entities/operationPeriod/model/useCourseSchedule';

import { Card, Flex, Heading, SupportingText } from '@allcll/allcll-ui';
import PreseatSubjectTable from './PreseatSubjectTable.tsx';

import PinCards from '../../pin/ui/PinCards.tsx';
import AlarmFilter from './AlarmFilter.tsx';

const TableHeadTitles = [
  { title: '알림', key: 'pin' },
  { title: '학수번호', key: 'code' },
  { title: '개설학과', key: 'departmentName' },
  { title: '과목명', key: 'name' },
  { title: '담당교수', key: 'professor' },
];

export interface ISubjectSearch {
  searchKeyword: string;
  isAlarmWish: boolean;
  selectedDepartment: string;
}

function PreSeatComponent() {
  const filters = useAlarmSearchStore(state => state.filters);
  const schedule = useCourseSchedule();
  const nextSessionDay = getNextSessionDay(schedule);

  return (
    <Flex direction="column">
      <div>
        <Heading level={2}>전체 학년 여석</Heading>

        <SupportingText>
          지금은 마지막으로 확인한 전체 학년 여석을 보여드립니다.
          {nextSessionDay && (
            <>
              <br />
              {getNextSessionNotice(nextSessionDay)}
            </>
          )}
        </SupportingText>
      </div>

      <Flex direction="column" gap={4}>
        <Card>
          <AlarmFilter />
          <TableColorInfo />
        </Card>

        <PreSeatBody filters={filters} />
      </Flex>
      <ScrollToTopButton />
    </Flex>
  );
}

function PreSeatBody({ filters }: { filters: Filters }) {
  const { data: wishes, titles, isPending } = useWishesPreSeats(TableHeadTitles);
  const data = useSearchRank(wishes);
  const filteredData = useDeferredValue(useFilteringSubjects(data ?? [], filters));
  const isMobile = useMobile();

  return (
    <Card>
      {isMobile ? (
        <PinCards subjects={filteredData} isPending={isPending} isLive={true} />
      ) : (
        <PreseatSubjectTable titles={titles} subjects={filteredData} isPending={isPending} />
      )}
    </Card>
  );
}

export default PreSeatComponent;
