import { useMemo, useState, type FormEvent } from 'react';
import { Button, Card, Flex, Label, SupportingText } from '@allcll/allcll-ui';
import { SESSION_CLOSE_TIME, SESSION_OPEN_TIME } from '@allcll/common';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import SectionHeader from '../common/SectionHeader';
import {
  COURSE_SCHEDULE_OPERATIONS,
  SERVICE_OPERATIONS,
  useOperationPeriods,
  useSaveOperationPeriods,
} from '@/hooks/server/service/useOperationPeriod';
import type { IOperationPeriodDetail, IOperationPeriodRequest } from '@/hooks/server/service/useOperationPeriod';
import { useSemester } from '@/hooks/server/service/useSemester';
import { fromDateString, toDateString } from '@/utils/formatTime';

interface IPeriodInput {
  startDate: string; // YYYY-MM-DD
  endDate: string;
}

/** 입력 칸 순서입니다. 학교 수강신청 일정을 먼저, 서비스 운영 기간을 다음에 둡니다. */
const PERIOD_FIELDS = [...COURSE_SCHEDULE_OPERATIONS, ...SERVICE_OPERATIONS];

const SESSION_TIME = `${SESSION_OPEN_TIME}~${SESSION_CLOSE_TIME}`;

/** 뜻을 헷갈리기 쉬운 칸에 붙이는 설명입니다. */
const FIELD_HINT: Partial<Record<IOperationPeriodRequest['operationType'], string>> = {
  LIVE: '실시간 여석 페이지를 여는 기간입니다. 전체 학년 여석도 이 기간에만 보입니다. 정규학기는 수강신청 첫날부터 수강정정 마지막 날까지, 계절학기는 수강신청 기간을 입력합니다.',
  PRESEAT: `시작일은 1학년 수강신청 날처럼 전체 학년 여석을 처음 올릴 날, 종료일은 수강정정 마지막 날(수강정정이 없으면 수강신청 마지막 날)입니다. 올린 여석은 시작일 ${SESSION_CLOSE_TIME}부터 종료일까지 표시하되, 위 학교 수강신청 일정의 ${SESSION_TIME}에는 실시간 여석을 표시합니다.`,
};

const toPeriodInputs = (details: IOperationPeriodDetail[] = []): IPeriodInput[] =>
  PERIOD_FIELDS.map(({ operationType }) => {
    const detail = details.find(periodDetail => periodDetail.operationType === operationType);
    return {
      startDate: detail?.startDate.slice(0, 10) ?? '',
      endDate: detail?.endDate.slice(0, 10) ?? '',
    };
  });

// 한쪽 날짜만 입력했거나 기간이 뒤집힌 서비스 안내 (YYYY-MM-DD는 사전순 = 시간순)
const validatePeriods = (periods: IPeriodInput[], savedPeriods: IPeriodInput[]) => {
  return PERIOD_FIELDS.flatMap(({ label }, index) => {
    const { startDate, endDate } = periods[index];
    const isSaved = !!savedPeriods[index].startDate;

    // 기간 삭제 API 를 쓰지 않으므로, 저장된 기간을 비우면 아무것도 보내지 않고 끝나 버립니다.
    if (!startDate && !endDate && isSaved)
      return [`이미 저장된 ${label} 기간은 삭제할 수 없습니다. 시작일과 종료일을 다시 입력해주세요.`];
    if (!startDate && !endDate) return [];
    if (!startDate || !endDate) return [`${label}의 시작일과 종료일을 모두 입력해주세요.`];
    if (startDate > endDate) return [`${label}의 종료일이 시작일보다 빠릅니다.`];
    return [];
  });
};

function ServicePeriod() {
  const today = toDateString(new Date());
  const { data: semester } = useSemester();
  const { data: details } = useOperationPeriods(today);
  const { mutate: saveOperationPeriods, isPending } = useSaveOperationPeriods();

  const savedPeriods = useMemo(() => toPeriodInputs(details), [details]);
  // 고친 칸만 따로 들고 나머지는 저장된 값을 보여줍니다. 저장 중 일부가 실패해 다시 받아와도 고치던 칸은 남습니다.
  const [edits, setEdits] = useState<Partial<Record<number, IPeriodInput>>>({});
  const periods = savedPeriods.map((saved, index) => edits[index] ?? saved);
  const [errors, setErrors] = useState<string[]>([]);

  // 저장된 값과 다른 칸만 보냅니다. 쓰기 요청은 1초에 한 번만 받으므로 바뀌지 않은 칸까지 보내면 그만큼 느려집니다.
  const isChanged = (index: number) =>
    periods[index].startDate !== savedPeriods[index].startDate ||
    periods[index].endDate !== savedPeriods[index].endDate;
  const hasChanges = PERIOD_FIELDS.some((_, index) => isChanged(index));

  const updateDate = (index: number, key: keyof IPeriodInput, date: Date | null) => {
    setEdits(prev => ({
      ...prev,
      [index]: { ...(prev[index] ?? savedPeriods[index]), [key]: date ? toDateString(date) : '' },
    }));
  };

  const submitServicePeriod = (e: FormEvent) => {
    e.preventDefault();
    if (!semester || isPending) return;

    const validationErrors = validatePeriods(periods, savedPeriods);
    setErrors(validationErrors);
    if (validationErrors.length > 0) return;

    // LocalDateTime 형식으로 변환 (종료일은 23:59:59까지 포함)
    const requests: IOperationPeriodRequest[] = PERIOD_FIELDS.map(({ operationType }, index) => ({
      operationType,
      ...periods[index],
      changed: isChanged(index),
    }))
      .filter(period => period.changed && period.startDate && period.endDate)
      .map(period => ({
        operationType: period.operationType,
        startDate: `${period.startDate}T00:00:00`,
        endDate: `${period.endDate}T23:59:59`,
        message: null,
      }));

    if (requests.length === 0) return;

    saveOperationPeriods({ semesterCode: semester.semesterCode, periods: requests }, { onSuccess: () => setEdits({}) });
  };

  const renderField = ({ operationType, label }: (typeof PERIOD_FIELDS)[number], index: number) => (
    <div key={operationType}>
      <Flex gap={4}>
        <div>
          <Label className="block mb-1.5">{label} 시작일</Label>
          <DatePicker
            selected={periods[index].startDate ? fromDateString(periods[index].startDate) : null}
            onChange={date => updateDate(index, 'startDate', date)}
            dateFormat="yyyy-MM-dd"
            placeholderText="시작일 선택"
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>
        <div>
          <Label className="block mb-1.5">{label} 종료일</Label>
          <DatePicker
            selected={periods[index].endDate ? fromDateString(periods[index].endDate) : null}
            onChange={date => updateDate(index, 'endDate', date)}
            dateFormat="yyyy-MM-dd"
            placeholderText="종료일 선택"
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>
      </Flex>
      {FIELD_HINT[operationType] && <SupportingText className="mt-1">{FIELD_HINT[operationType]}</SupportingText>}
    </div>
  );

  return (
    <form onSubmit={submitServicePeriod}>
      <section>
        <Card>
          <Flex direction="column" gap={4}>
            <SectionHeader
              title="서비스 운영 기간 설정"
              description="학교 수강신청 일정과 서비스 운영 기간을 설정합니다."
            />

            <div>
              <Label className="block">학교 수강신청 일정</Label>
              <SupportingText>
                학교 공지의 수강신청·수강정정 날짜를 입력합니다. 이 날짜의 {SESSION_TIME}에는 실시간 여석을 표시합니다.
              </SupportingText>
            </div>
            {COURSE_SCHEDULE_OPERATIONS.map((field, index) => renderField(field, index))}

            <Label className="block">서비스 운영 기간</Label>
            {SERVICE_OPERATIONS.map((field, index) => renderField(field, COURSE_SCHEDULE_OPERATIONS.length + index))}
          </Flex>

          {errors.length > 0 && (
            <div className="bg-danger-50 border border-danger-200 rounded-lg px-4 py-3">
              {errors.map(error => (
                <p key={error} className="text-sm text-danger-700">
                  {error}
                </p>
              ))}
            </div>
          )}

          <Flex justify="end">
            <Button type="submit" variant="solid" size="medium" disabled={isPending || !semester || !hasChanges}>
              {isPending ? '저장 중...' : '저장하기'}
            </Button>
          </Flex>
        </Card>
      </section>
    </form>
  );
}

export default ServicePeriod;
