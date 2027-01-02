export function timeSleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function formatHourMinute(hours: number, minutes: number) {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export interface TimeObject {
  hours: number;
  minutes: number;
}

/** 00:00 ~ 23:59 형태의 시간을 관리하는 class
 * hh:mm 타입 문자열, 0~1439 숫자 타입, 객체타입 */
export class Time {
  time: number;

  constructor(time: string | number | TimeObject) {
    switch (typeof time) {
      case 'string': {
        const [h, m] = time.split(':').map(Number);
        this.time = h * 60 + m;
        break;
      }

      case 'object': {
        const { hours, minutes } = time;
        this.time = hours * 60 + minutes;
        break;
      }

      case 'number':
        this.time = time;
        break;
    }

    const MAX_TIME = 24 * 60;
    if (Number.isNaN(this.time) || this.time < 0 || this.time >= MAX_TIME) {
      this.time = 0;
      throw new Error('Invalid time value');
    }
  }

  toObject(): TimeObject {
    const hours = Math.floor(this.time / 60);
    const minutes = this.time % 60;
    return { hours, minutes };
  }

  toString(): string {
    const { hours, minutes } = this.toObject();
    return formatHourMinute(hours, minutes);
  }

  /** referenceTime < compareTime 이면 음수
   * referenceTime > compareTime 이면 양수
   * 같으면 0 반환*/
  compare(compareTime: Time): number {
    const comp = this.time - compareTime.time;
    return comp === 0 ? 0 : comp > 0 ? 1 : -1;
  }
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * KST 기준으로 읽기 위해 UTC 로 9시간 밀어 둔 시각.
 * getUTC* 로만 읽어야 하므로 밖으로 내보내지 않고, 아래 함수들을 통해서만 사용합니다.
 */
const getShiftedKST = (date: Date) => new Date(date.getTime() + KST_OFFSET_MS);

/** 기기 타임존과 무관한 KST 기준 날짜 (YYYY-MM-DD). 날짜를 넘기지 않으면 오늘입니다. */
export function getTodayKST(date = new Date()): string {
  return getShiftedKST(date).toISOString().split('T')[0];
}

const DAY_MS = 24 * 60 * 60 * 1000;

export const getDatePart = (dateTime: string) => dateTime.split('T')[0];

/** 그 날(YYYY-MM-DD)의 그 시각(HH:mm)을 기기 타임존과 무관하게 KST 로 읽습니다. */
export const getKSTDateTime = (day: string, time: string) => new Date(`${day}T${time}:00+09:00`);

export const getNextDay = (day: string) =>
  new Date(new Date(`${day}T00:00:00Z`).getTime() + DAY_MS).toISOString().split('T')[0];

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];
const WEEKEND_DAY_NAMES = ['토', '일'];

export const isWeekend = (day: string) =>
  WEEKEND_DAY_NAMES.includes(DAY_NAMES[new Date(`${day}T00:00:00Z`).getUTCDay()]);

/** 'YYYY-MM-DD' 또는 'YYYY-MM-DDTHH:mm:ss' 를 '8월 14일(금)' 형태로 바꿉니다. */
export function formatMonthDayWithDay(dateString: string): string {
  const [year, month, day] = getDatePart(dateString).split('-').map(Number);
  const dayName = DAY_NAMES[new Date(year, month - 1, day).getDay()];

  return `${month}월 ${day}일(${dayName})`;
}
