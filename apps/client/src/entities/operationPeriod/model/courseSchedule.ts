import { COURSE_SCHEDULE_TYPE_LABEL, SESSION_CLOSE_TIME, SESSION_OPEN_TIME } from '@allcll/common';
import type { IOperationPeriodDetail } from '@/entities/operationPeriod/model/operationPeriod';
import { formatMonthDayWithDay } from '@/shared/lib/time';

export interface ISchedulePeriod {
  startDate: string;
  endDate: string;
}

export interface ICourseSchedule {
  /** 수강신청 기간. 정규학기는 4학년 신청일부터 전학년 신청일까지, 계절학기는 신청 기간 전체입니다. */
  registration?: ISchedulePeriod;
  /** 수강정정 기간. 계절학기처럼 정정이 없으면 비어 있습니다. */
  change?: ISchedulePeriod;
}

export type ScheduleKind = keyof ICourseSchedule;
export type SchedulePhase = 'upcoming' | 'ongoing' | 'ended';

/** 지금 안내할 일정과 그 진행 상태입니다. */
export interface ICurrentSchedule {
  kind: ScheduleKind;
  period: ISchedulePeriod;
  phase: Exclude<SchedulePhase, 'ended'>;
}

const SCHEDULE_KINDS: ScheduleKind[] = ['registration', 'change'];

/** 일정 종류마다 운영 기간 API 에서 쓰는 기간 종류입니다. */
const SCHEDULE_OPERATION_TYPE = { registration: 'REGISTRATION', change: 'CHANGE' } as const;

/** 일정 이름('수강신청', '수강정정')입니다. */
export const getScheduleName = (kind: ScheduleKind) => COURSE_SCHEDULE_TYPE_LABEL[SCHEDULE_OPERATION_TYPE[kind]];

const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 'YYYY-MM-DDTHH:mm:ss' 에서 날짜(YYYY-MM-DD)만 꺼냅니다. */
const toDay = (dateTime: string) => dateTime.split('T')[0];

/** 그 날(KST)의 그 시각입니다. 기기 타임존과 무관하도록 +09:00 을 붙입니다. */
const atKST = (day: string, time: string) => new Date(`${day}T${time}:00+09:00`);

/** 그 순간의 KST 날짜(YYYY-MM-DD)입니다. */
const toKSTDay = (date: Date) => new Date(date.getTime() + KST_OFFSET_MS).toISOString().split('T')[0];

const nextDay = (day: string) => new Date(new Date(`${day}T00:00:00Z`).getTime() + DAY_MS).toISOString().split('T')[0];

/** 기간을 '8월 14일(금) ~ 8월 21일(금)' 형태로 표기합니다. */
export function formatSchedulePeriod(period: ISchedulePeriod): string {
  return `${formatMonthDayWithDay(period.startDate)} ~ ${formatMonthDayWithDay(period.endDate)}`;
}

/** 운영 기간 응답에서 학교 수강신청 일정(REGISTRATION, CHANGE)을 꺼냅니다. */
export function getCourseSchedule(periods: IOperationPeriodDetail[]): ICourseSchedule {
  const pick = (operationType: IOperationPeriodDetail['operationType']) => {
    const period = periods.find(p => p.operationType === operationType);
    return period && { startDate: period.startDate, endDate: period.endDate };
  };

  return {
    registration: pick(SCHEDULE_OPERATION_TYPE.registration),
    change: pick(SCHEDULE_OPERATION_TYPE.change),
  };
}

/** 시작일 00:00 ~ 종료일 24:00(KST)을 기준으로 지금이 기간 전인지, 중인지, 끝났는지 구합니다. */
export function getSchedulePhase(period: ISchedulePeriod, now = new Date()): SchedulePhase {
  if (now < atKST(toDay(period.startDate), '00:00')) return 'upcoming';
  if (now < atKST(nextDay(toDay(period.endDate)), '00:00')) return 'ongoing';
  return 'ended';
}

/**
 * 지금 안내할 일정을 고릅니다. 수강신청, 수강정정 순으로 아직 끝나지 않은 첫 일정입니다.
 * 모두 끝났거나 입력된 일정이 없으면 undefined 입니다.
 */
export function getCurrentSchedule(schedule: ICourseSchedule, now = new Date()): ICurrentSchedule | undefined {
  for (const kind of SCHEDULE_KINDS) {
    const period = schedule[kind];
    if (!period) continue;

    const phase = getSchedulePhase(period, now);
    if (phase !== 'ended') return { kind, period, phase };
  }

  return undefined;
}

/** 토요일이나 일요일인지 봅니다. 학교 수강신청은 주말에 열리지 않습니다. */
const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

/**
 * 신청 날인지 봅니다. 수강신청이나 수강정정 기간에 든 평일입니다.
 * 기간은 첫날부터 마지막 날까지 한 범위로 입력하므로, 사이에 낀 주말은 여기서 뺍니다.
 */
const isScheduleDay = (schedule: ICourseSchedule, day: string) =>
  !isWeekend(day) &&
  SCHEDULE_KINDS.some(kind => {
    const period = schedule[kind];
    return !!period && toDay(period.startDate) <= day && day <= toDay(period.endDate);
  });

/** 지금이 신청 시간(신청 날 10~17시)인지 봅니다. 이 시간에는 실시간 여석을 보여줍니다. */
export function isSessionTime(schedule: ICourseSchedule, now = new Date()): boolean {
  const today = toKSTDay(now);

  return (
    isScheduleDay(schedule, today) && atKST(today, SESSION_OPEN_TIME) <= now && now < atKST(today, SESSION_CLOSE_TIME)
  );
}

/**
 * 지금 이후 신청 시간이 처음 시작되는 날(YYYY-MM-DD)입니다. 그날 10시에 실시간 여석이 열립니다.
 * 남은 신청 날이 없으면 undefined 입니다.
 */
export function getNextSessionDay(schedule: ICourseSchedule, now = new Date()): string | undefined {
  const lastDay = SCHEDULE_KINDS.map(kind => schedule[kind])
    .filter((period): period is ISchedulePeriod => !!period)
    .map(period => toDay(period.endDate))
    .reduce<string | undefined>((latest, day) => (!latest || day > latest ? day : latest), undefined);

  if (!lastDay) return undefined;

  for (let day = toKSTDay(now); day <= lastDay; day = nextDay(day)) {
    if (atKST(day, SESSION_OPEN_TIME) > now && isScheduleDay(schedule, day)) return day;
  }

  return undefined;
}

/**
 * 지금 전체 학년 여석(스냅샷)을 보여줄 때인지 봅니다.
 *
 * 전체 학년 여석 기간의 시작일 17시(그날 신청이 끝난 뒤)부터 종료일 24시까지 보여주되,
 * 그 사이 신청 시간에는 실시간 여석을 보여주도록 비웁니다.
 *
 * ```
 * 정규학기 (전체 학년 여석: 1학년 신청일 ~ 정정 마지막 날)
 *            1학년    전학년   쉬는 기간·주말   정정 날   정정 마지막 날
 * 0~10시     없음     스냅샷   스냅샷           스냅샷    스냅샷
 * 10~17시    실시간   실시간   스냅샷           실시간    실시간
 * 17~24시    스냅샷   스냅샷   스냅샷           스냅샷    스냅샷
 * ```
 */
export function isPreSeatTime(
  preSeat: ISchedulePeriod | undefined,
  schedule: ICourseSchedule,
  now = new Date(),
): boolean {
  if (!preSeat) return false;

  const openAt = atKST(toDay(preSeat.startDate), SESSION_CLOSE_TIME);
  const closeAt = atKST(nextDay(toDay(preSeat.endDate)), '00:00');

  return openAt <= now && now < closeAt && !isSessionTime(schedule, now);
}

/**
 * 다음에 화면이 바뀔 수 있는 시각(KST 0시, 10시, 17시)까지 남은 시간입니다.
 * 실시간 여석과 전체 학년 여석이 이 시각에만 바뀌므로, 그때만 다시 그리면 됩니다.
 */
export function getMsUntilNextBoundary(now = new Date()): number {
  const today = toKSTDay(now);
  const boundaries = [
    atKST(today, SESSION_OPEN_TIME),
    atKST(today, SESSION_CLOSE_TIME),
    atKST(nextDay(today), '00:00'),
  ];
  const next = boundaries.find(boundary => boundary > now) ?? boundaries[boundaries.length - 1];

  return next.getTime() - now.getTime();
}
