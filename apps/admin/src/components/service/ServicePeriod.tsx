import { useMemo, useState, type FormEvent } from 'react';
import { Button, Card, Flex, Label, SupportingText } from '@allcll/allcll-ui';
import type { PeriodType } from '@allcll/common';
import SectionHeader from '@/components/common/SectionHeader';
import DateRangeField, { type IDateRange } from '@/components/common/DateRangeField';
import { PERIOD_ERROR, PERIOD_HINT, SERVICE_PERIOD_TEXT } from '@/components/service/servicePeriodText';
import {
  COURSE_SCHEDULE_OPERATIONS,
  SERVICE_OPERATIONS,
  useOperationPeriods,
  useSaveOperationPeriods,
} from '@/hooks/server/service/useOperationPeriod';
import type { IOperationPeriodDetail, IOperationPeriodRequest } from '@/hooks/server/service/useOperationPeriod';
import { useSemester } from '@/hooks/server/service/useSemester';
import { toDateString } from '@/utils/formatTime';

type PeriodInputs = Partial<Record<PeriodType, IDateRange>>;

const PERIOD_FIELDS = [...COURSE_SCHEDULE_OPERATIONS, ...SERVICE_OPERATIONS];

const EMPTY_RANGE: IDateRange = { startDate: '', endDate: '' };

const isFilled = (range: IDateRange) => !!range.startDate && !!range.endDate;

const toPeriodInputs = (details: IOperationPeriodDetail[] = []): PeriodInputs =>
  Object.fromEntries(
    details.map(detail => [
      detail.operationType,
      { startDate: detail.startDate.slice(0, 10), endDate: detail.endDate.slice(0, 10) },
    ]),
  );

// YYYY-MM-DD 는 사전순이 시간순이라 문자열로 비교합니다.
const validateField = (label: string, range: IDateRange, isSaved: boolean) => {
  // 기간 삭제 API 를 쓰지 않으므로, 저장된 기간을 비우면 아무것도 보내지 않고 끝나 버립니다.
  if (!range.startDate && !range.endDate) return isSaved ? [PERIOD_ERROR.cannotDelete(label)] : [];
  if (!isFilled(range)) return [PERIOD_ERROR.missingDate(label)];
  if (range.startDate > range.endDate) return [PERIOD_ERROR.reversed(label)];
  return [];
};

const validateSchedule = (getPeriod: (operationType: PeriodType) => IDateRange) => {
  const [registration, change, live] = [getPeriod('REGISTRATION'), getPeriod('CHANGE'), getPeriod('LIVE')];
  const schedules = [registration, change].filter(isFilled);
  const errors: string[] = [];

  if (isFilled(registration) && isFilled(change) && change.startDate <= registration.endDate) {
    errors.push(PERIOD_ERROR.changeBeforeRegistration);
  }

  if (
    isFilled(live) &&
    schedules.some(schedule => schedule.startDate < live.startDate || live.endDate < schedule.endDate)
  ) {
    errors.push(PERIOD_ERROR.liveNotCoverSchedule);
  }

  return errors;
};

function ServicePeriod() {
  const today = toDateString(new Date());
  const { data: semester } = useSemester();
  const { data: details } = useOperationPeriods(today);
  const { mutate: saveOperationPeriods, isPending } = useSaveOperationPeriods();

  const savedPeriods = useMemo(() => toPeriodInputs(details), [details]);
  // 저장 중 일부가 실패해 다시 받아와도 고치던 값이 남도록, 고친 칸만 따로 들고 나머지는 저장된 값을 보여줍니다.
  const [edits, setEdits] = useState<PeriodInputs>({});
  const [errors, setErrors] = useState<string[]>([]);

  const getSavedPeriod = (operationType: PeriodType) => savedPeriods[operationType] ?? EMPTY_RANGE;
  const getPeriod = (operationType: PeriodType) => edits[operationType] ?? getSavedPeriod(operationType);

  const isChanged = (operationType: PeriodType) => {
    const [period, saved] = [getPeriod(operationType), getSavedPeriod(operationType)];
    return period.startDate !== saved.startDate || period.endDate !== saved.endDate;
  };
  const hasChanges = PERIOD_FIELDS.some(({ operationType }) => isChanged(operationType));

  const updatePeriod = (operationType: PeriodType, range: IDateRange) => {
    setEdits(prev => ({ ...prev, [operationType]: range }));
    setErrors([]);
  };

  const submitServicePeriod = (event: FormEvent) => {
    event.preventDefault();
    if (!semester || isPending) return;

    const validationErrors = [
      ...PERIOD_FIELDS.flatMap(({ operationType, label }) =>
        validateField(label, getPeriod(operationType), isFilled(getSavedPeriod(operationType))),
      ),
      ...validateSchedule(getPeriod),
    ];
    setErrors(validationErrors);
    if (validationErrors.length > 0) return;

    // 쓰기 요청은 1초에 한 번만 받으므로, 저장된 값과 다른 칸만 보냅니다.
    const requests: IOperationPeriodRequest[] = PERIOD_FIELDS.filter(
      ({ operationType }) => isChanged(operationType) && isFilled(getPeriod(operationType)),
    ).map(({ operationType }) => ({
      operationType,
      startDate: `${getPeriod(operationType).startDate}T00:00:00`,
      endDate: `${getPeriod(operationType).endDate}T23:59:59`,
      message: null,
    }));

    if (requests.length === 0) return;

    saveOperationPeriods({ semesterCode: semester.semesterCode, periods: requests }, { onSuccess: () => setEdits({}) });
  };

  const renderField = ({ operationType, label }: (typeof PERIOD_FIELDS)[number]) => (
    <DateRangeField
      key={operationType}
      label={label}
      value={getPeriod(operationType)}
      onChange={range => updatePeriod(operationType, range)}
      hint={PERIOD_HINT[operationType]}
      // 저장이 끝나면 고친 값을 비우므로, 저장하는 동안에는 새로 고치지 못하게 합니다.
      disabled={isPending}
    />
  );

  return (
    <form onSubmit={submitServicePeriod}>
      <section>
        <Card>
          <Flex direction="column" gap={4}>
            <SectionHeader title={SERVICE_PERIOD_TEXT.title} description={SERVICE_PERIOD_TEXT.description} />

            <div>
              <Label className="block">{SERVICE_PERIOD_TEXT.courseScheduleTitle}</Label>
              <SupportingText>{SERVICE_PERIOD_TEXT.courseScheduleDescription}</SupportingText>
            </div>
            {COURSE_SCHEDULE_OPERATIONS.map(renderField)}

            <Label className="block">{SERVICE_PERIOD_TEXT.servicePeriodTitle}</Label>
            {SERVICE_OPERATIONS.map(renderField)}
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
              {isPending ? SERVICE_PERIOD_TEXT.saving : SERVICE_PERIOD_TEXT.save}
            </Button>
          </Flex>
        </Card>
      </section>
    </form>
  );
}

export default ServicePeriod;
