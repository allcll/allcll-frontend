import { ApiError } from '@/shared/lib/errors.ts';
import { JolupSteps } from '../model/useJolupStore';

const UPLOAD_FAIL_MESSAGE = '파일 업로드에 실패했습니다. 다시 시도해주세요.';
const INVALID_FILE_MESSAGE = '성적표 엑셀(.xlsx) 파일을 확인한 뒤 다시 업로드해주세요.';
const SESSION_EXPIRED_MESSAGE = '로그인이 만료되었습니다. 다시 로그인해주세요.';

/** 파일은 정상인데 서버가 계산에 실패한 경우(기준 데이터 없음 등). 연계전공이 여기로 옵니다. */
const SERVER_ERROR_MESSAGE =
  '서버 오류로 졸업 요건을 계산하지 못했어요. 잠시 후 다시 시도해주세요.\n연계전공 등 일부 학과는 아직 지원하지 않아 오류가 발생할 수 있습니다.';

/** 백엔드 에러 코드별로 업로드 실패 토스트에 보여줄 문구입니다. */
const UPLOAD_ERROR_MESSAGES: Record<string, string> = {
  INVALID_INPUT_VALUE: INVALID_FILE_MESSAGE,
  INVALID_FILE_TYPE: INVALID_FILE_MESSAGE,
  EXCEL_PARSE_ERROR: INVALID_FILE_MESSAGE,
  SESSION_NOT_FOUND: SESSION_EXPIRED_MESSAGE,
  SESSION_EXPIRED: SESSION_EXPIRED_MESSAGE,
  DEPARTMENT_NOT_FOUND: '학과 정보가 등록되어 있지 않습니다. 학과 정보를 먼저 설정해주세요.',
  SERVER_ERROR: SERVER_ERROR_MESSAGE,
};

export function uploadErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return UPLOAD_FAIL_MESSAGE;

  return UPLOAD_ERROR_MESSAGES[error.code] ?? UPLOAD_FAIL_MESSAGE;
}

export function isDepartmentNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'DEPARTMENT_NOT_FOUND';
}

export function uploadErrorStep(error: unknown): JolupSteps | null {
  if (!(error instanceof ApiError)) return null;

  switch (error.code) {
    case 'SESSION_NOT_FOUND':
    case 'SESSION_EXPIRED':
      return JolupSteps.LOGIN;
    case 'DEPARTMENT_NOT_FOUND':
      return JolupSteps.DEPARTMENT_INFO;
    default:
      return null;
  }
}
