import { Badge, Card, Flex, Grid, SupportingText, Spinner } from '@allcll/allcll-ui';
import SectionHeader from '../common/SectionHeader';
import { PERIOD_TYPE_LABEL, type PeriodType } from '@allcll/common';
import { SERVICE_OPERATION_TYPES, useOperationPeriods } from '@/hooks/server/service/useOperationPeriod';
import { formatDateTime, toDateString } from '@/utils/formatTime';

// 운영 기간 응답에는 학교 일정도 섞여 오므로 서비스 기간만 골라 보여줍니다.
const SERVICE_TYPE_SET = new Set<PeriodType>(SERVICE_OPERATION_TYPES);

const isOpen = (now: Date, startDate: string, endDate: string) => {
  return now >= new Date(startDate) && now <= new Date(endDate);
};

function ServiceOpen() {
  return (
    <section>
      <SectionHeader title="서비스 오픈 현황" description="각 서비스의 오픈 상태를 확인합니다." />
      <ServiceOpenContent />
    </section>
  );
}

function ServiceOpenContent() {
  const today = toDateString(new Date());
  const { data, isLoading, isError } = useOperationPeriods(today);

  if (isLoading) {
    return <Spinner size="small" />;
  }

  if (isError) {
    return <SupportingText className="text-danger-500">불러오지 못했습니다.</SupportingText>;
  }

  const periods = (data ?? []).filter(period => SERVICE_TYPE_SET.has(period.operationType));

  if (periods.length === 0) {
    return <SupportingText>등록된 운영 기간이 없습니다.</SupportingText>;
  }

  const now = new Date();

  return (
    <Grid columns={{ base: 2, sm: 4 }} gap={4}>
      {periods.map(({ operationType, startDate, endDate }) => {
        const open = isOpen(now, startDate, endDate);

        return (
          <Card key={operationType}>
            <Flex align="start" justify="between">
              <span className="text-sm font-medium text-gray-700">
                {PERIOD_TYPE_LABEL[operationType] ?? operationType}
              </span>
              <Badge color={open ? 'success' : 'danger'}>{open ? 'OPEN' : 'CLOSED'}</Badge>
            </Flex>

            <SupportingText>시작: {formatDateTime(startDate)}</SupportingText>
            <SupportingText>종료: {formatDateTime(endDate)}</SupportingText>
          </Card>
        );
      })}
    </Grid>
  );
}

export default ServiceOpen;
