import { Button, Card, Flex, Heading, Notice, SupportingText } from '@allcll/allcll-ui';
import UnsupportedMajorNotice from '@/shared/ui/UnsupportedMajorNotice';
import FileDropZone from './FileDropZone';
import { JolupStepsProps } from '@/features/graduation/model/types.ts';

interface FileUploadProps extends JolupStepsProps {
  file: File | null;
  onFileSelected: (file: File | null) => void;
}

function FileUpload({ nextStep, file, onFileSelected }: FileUploadProps) {
  const handleNextStep = () => {
    if (!file) return;
    // 파일 업로드는 useUploading에서 처리
    nextStep();
  };

  return (
    <Card variant="outlined" className="w-full mx-auto p-8">
      <Flex direction="column" gap={6} align="center">
        <Flex direction="column" gap={2} align="center">
          <Heading level={1}>파일 업로드</Heading>
          <SupportingText>졸업 요건을 확인하기 위해 성적표 파일을 업로드해주세요.</SupportingText>
          <p className="text-xs text-gray-400">※ 업로드한 엑셀 파일은 서버에 별도로 저장되지 않습니다.</p>
        </Flex>

        <Notice title="지원하지 않는 항목 안내">
          <UnsupportedMajorNotice />
        </Notice>

        <FileDropZone
          onFileSelect={onFileSelected}
          selectedFile={file}
          onDeleteFile={() => onFileSelected(null)}
          accept=".xlsx"
        />

        <Flex justify="end" gap={3} className="w-full mt-2">
          <Button variant="solid" color="gray" size="medium" onClick={() => onFileSelected(null)}>
            취소
          </Button>
          <Button variant="solid" size="medium" onClick={handleNextStep} disabled={!file}>
            다음 단계
          </Button>
        </Flex>
      </Flex>
    </Card>
  );
}

export default FileUpload;
