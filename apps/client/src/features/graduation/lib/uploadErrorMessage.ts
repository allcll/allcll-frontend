import { createElement, type ReactNode } from 'react';
import { ApiError } from '@/shared/lib/errors.ts';
import { JolupSteps } from '../model/useJolupStore';
import UploadServerErrorMessage from '../ui/setup/UploadServerErrorMessage';

const UPLOAD_FAIL_MESSAGE = '파일 업로드에 실패했습니다. 다시 시도해주세요.';
const INVALID_FILE_MESSAGE = '성적표 엑셀(.xlsx) 파일을 확인한 뒤 다시 업로드해주세요.';
const SESSION_EXPIRED_MESSAGE = '로그인이 만료되었습니다. 다시 로그인해주세요.';
const DEPARTMENT_NOT_FOUND_MESSAGE = '학과 정보가 등록되어 있지 않습니다. 학과 정보를 먼저 설정해주세요.';

/** 백엔드 에러 코드별로 업로드 실패 토스트에 보여줄 문구입니다. */
const UPLOAD_ERROR_MESSAGES: Record<string, ReactNode> = {
  INVALID_INPUT_VALUE: INVALID_FILE_MESSAGE,
  INVALID_FILE_TYPE: INVALID_FILE_MESSAGE,
  EXCEL_PARSE_ERROR: INVALID_FILE_MESSAGE,
  SESSION_NOT_FOUND: SESSION_EXPIRED_MESSAGE,
  SESSION_EXPIRED: SESSION_EXPIRED_MESSAGE,
  DEPARTMENT_NOT_FOUND: DEPARTMENT_NOT_FOUND_MESSAGE,
  SERVER_ERROR: createElement(UploadServerErrorMessage),
};

export function uploadErrorMessage(error: unknown): ReactNode {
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
