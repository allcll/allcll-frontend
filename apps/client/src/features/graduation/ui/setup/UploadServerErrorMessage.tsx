import { UPLOAD_FAIL_TARGET_NAMES } from '@/shared/config/unsupported';

function UploadServerErrorMessage() {
  return (
    <>
      잠시 후 다시 시도해주세요.
      <br />
      <span className="text-danger-500">{UPLOAD_FAIL_TARGET_NAMES.join('·')}</span>은 지원하지 않아 오류가 날 수
      있습니다.
    </>
  );
}

export default UploadServerErrorMessage;
