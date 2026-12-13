import { Card, Heading, Flex, WarningIcon, TextLink } from '@allcll/allcll-ui';
import { NavLink } from 'react-router-dom';

const FileUploadGuide = () => {
  return (
    <Card variant="outlined" className="w-full mx-auto p-8 mt-2">
      <Flex direction="column" gap={3}>
        <Flex align="center" gap={2}>
          <WarningIcon className="w-5 h-5 text-gray-300" />

          <Heading level={3}>기이수 성적 파일 업로드 방법</Heading>
        </Flex>

        <ul className="list-disc list-inside space-y-1 ml-1 text-gray-600">
          <li className="text-sm">
            <span className="text-xs sm:text-sm">
              <TextLink asChild>
                <NavLink
                  to="https://sjpt.sejong.ac.kr/main/view/Login/doSsoLogin.do?p="
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  학사 정보 시스템
                </NavLink>
              </TextLink>
              에 로그인 후 <strong>[학부생 학사정보]</strong> 탭에 접속합니다.
            </span>
          </li>
          <li className="text-sm">
            <span className="text-xs sm:text-sm">
              좌측 사이드바의 <strong>[수업/성적] &gt; [성적 및 강의평가] &gt; [기이수성적조회]</strong>를 클릭합니다.
            </span>
          </li>
          <li className="text-sm">
            <span className="text-xs sm:text-sm">
              페이지 중앙 상단의 <strong>[성적 엑셀 다운로드]</strong> 버튼을 클릭하여 파일을 저장하세요.
            </span>
          </li>
        </ul>

        <div className="space-y-1 ml-1 text-gray-600 text-xs sm:text-sm">
          <p>
            ※ 다운로드한 파일은 <span className="text-primary-500 font-semibold">수정 없이 그대로</span> 업로드해
            주세요.
          </p>
          <p>
            ※ 학점이 <span className="text-primary-500 font-semibold">F 또는 NP</span>인 과목은 저장 시{' '}
            <span className="text-primary-500  font-semibold">자동으로 제외</span>됩니다.
          </p>
          <p>
            ※ 업로드한 엑셀 파일은{' '}
            <span className="text-primary-500 font-semibold">서버에 별도로 저장되지 않습니다.</span>
          </p>
          <p>
            ※ <span className="text-primary-500 font-semibold">연계전공</span>은 졸업 요건 검사를 지원하지 않아 업로드가
            실패하거나 결과가 다르게 표시될 수 있습니다.{' '}
            <span className="text-primary-500 font-semibold">지원 여부를 검토 중이니 양해 부탁드립니다.</span>
          </p>
        </div>
      </Flex>
    </Card>
  );
};

export default FileUploadGuide;
