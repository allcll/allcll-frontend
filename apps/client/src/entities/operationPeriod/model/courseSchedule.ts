import { COURSE_SCHEDULE_TYPES, SESSION_CLOSE_TIME, SESSION_OPEN_TIME, type CourseScheduleType } from '@allcll/common';
import type { IOperationPeriodDetail } from '@/entities/operationPeriod/model/operationPeriod';
import {
  formatMonthDayWithDay,
  getDatePart,
  getKSTDateTime,
  getNextDay,
  getTodayKST,
  isWeekend,
} from '@/shared/lib/time';

export interface ISchedulePeriod {
  startDate: string;
  endDate: string;
}

export type CourseSchedule = Partial<Record<CourseScheduleType, ISchedulePeriod>>;

export interface ICurrentSchedule {
  type: CourseScheduleType;
  period: ISchedulePeriod;
}

/** `unscheduled` 는 학교 일정을 입력하지 않은 학기입니다. 신청 시간을 알 수 없어 표를 그대로 보여줍니다. */
export type LiveSessionStatus = 'unscheduled' | 'open' | 'waiting' | 'finished';

const SESSION_TIME = `${SESSION_OPEN_TIME}~${SESSION_CLOSE_TIME}`;

export function formatSchedulePeriod(period: ISchedulePeriod): string {
  return `${formatMonthDayWithDay(period.startDate)} ~ ${formatMonthDayWithDay(period.endDate)}`;
}

export function getNextSessionNotice(nextSessionDay: string): string {
  return `실시간 여석은 ${formatMonthDayWithDay(nextSessionDay)} ${SESSION_TIME}에 확인할 수 있습니다.`;
}

export function getCourseSchedule(periods: IOperationPeriodDetail[]): CourseSchedule {
  const schedule: CourseSchedule = {};

  for (const type of COURSE_SCHEDULE_TYPES) {
    const period = periods.find(detail => detail.operationType === type);
    if (period) schedule[type] = { startDate: period.startDate, endDate: period.endDate };
  }

  return schedule;
}

const DAY_START_TIME = '00:00';

/** 종료일은 그날 24시까지 포함합니다. */
const getEndTime = (period: ISchedulePeriod) => getKSTDateTime(getNextDay(getDatePart(period.endDate)), DAY_START_TIME);

export function getCurrentSchedule(schedule: CourseSchedule, now = new Date()): ICurrentSchedule | undefined {
  for (const type of COURSE_SCHEDULE_TYPES) {
    const period = schedule[type];
    if (period && now < getEndTime(period)) return { type, period };
  }

  return undefined;
}

// 기간은 첫날부터 마지막 날까지 한 범위로 입력하므로, 학교 수강신청이 열리지 않는 주말은 여기서 뺍니다.
const isSessionDay = (schedule: CourseSchedule, day: string) =>
  !isWeekend(day) &&
  COURSE_SCHEDULE_TYPES.some(type => {
    const period = schedule[type];
    return !!period && getDatePart(period.startDate) <= day && day <= getDatePart(period.endDate);
  });

function isSessionTime(schedule: CourseSchedule, now: Date): boolean {
  const today = getTodayKST(now);

  return (
    isSessionDay(schedule, today) &&
    getKSTDateTime(today, SESSION_OPEN_TIME) <= now &&
    now < getKSTDateTime(today, SESSION_CLOSE_TIME)
  );
}

export function getNextSessionDay(schedule: CourseSchedule, now = new Date()): string | undefined {
  const lastDay = COURSE_SCHEDULE_TYPES.map(type => schedule[type])
    .filter((period): period is ISchedulePeriod => !!period)
    .map(period => getDatePart(period.endDate))
    .reduce<string | undefined>((latest, day) => (!latest || day > latest ? day : latest), undefined);

  if (!lastDay) return undefined;

  for (let day = getTodayKST(now); day <= lastDay; day = getNextDay(day)) {
    if (getKSTDateTime(day, SESSION_OPEN_TIME) > now && isSessionDay(schedule, day)) return day;
  }

  return undefined;
}

/**
 * 수강정정을 아직 입력하지 않았으면 남은 신청 날이 없어도 `finished` 로 보지 않습니다.
 * 수강신청만 먼저 입력해 둔 동안 학기가 끝났다고 안내하지 않기 위해서입니다.
 */
export function getLiveSessionStatus(schedule: CourseSchedule, now = new Date()): LiveSessionStatus {
  if (!COURSE_SCHEDULE_TYPES.some(type => schedule[type])) return 'unscheduled';
  if (isSessionTime(schedule, now)) return 'open';
  if (schedule.CHANGE && !getNextSessionDay(schedule, now)) return 'finished';

  return 'waiting';
}

/**
 * 전체 학년 여석은 시작일 신청이 끝나는 17시에 처음 올리므로 그때부터 보여줍니다.
 * 기간 안이어도 신청 시간에는 실시간 여석을 보여주도록 비웁니다.
 */
export function isPreSeatTime(
  preSeat: ISchedulePeriod | undefined,
  schedule: CourseSchedule,
  now = new Date(),
): boolean {
  if (!preSeat) return false;

  const openAt = getKSTDateTime(getDatePart(preSeat.startDate), SESSION_CLOSE_TIME);

  return openAt <= now && now < getEndTime(preSeat) && !isSessionTime(schedule, now);
}

export function getMsUntilNextBoundary(now = new Date()): number {
  const today = getTodayKST(now);
  const boundaries = [
    getKSTDateTime(today, SESSION_OPEN_TIME),
    getKSTDateTime(today, SESSION_CLOSE_TIME),
    getKSTDateTime(getNextDay(today), DAY_START_TIME),
  ];
  const next = boundaries.find(boundary => boundary > now) ?? boundaries[boundaries.length - 1];

  return next.getTime() - now.getTime();
}
