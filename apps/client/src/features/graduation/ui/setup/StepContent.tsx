import React, { useState } from 'react';
import { Button, Card, Flex, Heading, WarningIcon } from '@allcll/allcll-ui';
import UnsupportedMajorNotice from '@/shared/ui/UnsupportedMajorNotice';
import { JolupSteps } from '@/features/graduation/lib/useJolupSteps.ts';
import FileUploadGuide from '@/features/graduation/ui/setup/FileUploadGuide.tsx';
import { JolupStepsProps } from '@/features/graduation/model/types.ts';
import FileUpload from '@/features/graduation/ui/setup/FileUpload.tsx';
import Uploading from '@/features/graduation/ui/setup/Uploading.tsx';
import LoginForm from '@/features/user/ui/LoginForm';
import BasicInfoForm from './BasicInfoForm';

interface StepContentProps {
  step: JolupSteps;
  nextStep: () => void;
  prevStep: () => void;
  isDepartmentNotFound?: boolean;
  setIsDepartmentNotFound?: (value: boolean) => void;
}

const StepContent = ({ step, nextStep, prevStep, isDepartmentNotFound, setIsDepartmentNotFound }: StepContentProps) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  switch (step) {
    case JolupSteps.LOGIN:
      return <LoginForm onSuccess={nextStep} onDepartmentNotFound={() => setIsDepartmentNotFound?.(true)} />;
    case JolupSteps.DEPARTMENT_INFO:
      return <BasicInfoForm nextStep={nextStep} prevStep={prevStep} isDepartmentNotFound={isDepartmentNotFound} />;
    case JolupSteps.FILE_UPLOAD:
      return (
        <Flex direction="column" gap={6}>
          <FileUpload nextStep={nextStep} prevStep={prevStep} file={uploadedFile} onFileSelected={setUploadedFile} />
          <Card variant="outlined" className="w-full mx-auto p-8">
            <Flex direction="column" gap={3}>
              <Flex align="center" gap={2}>
                <WarningIcon className="w-5 h-5 text-gray-300" />
                <Heading level={3}>지원하지 않는 항목 안내</Heading>
              </Flex>
              <div className="ml-1 text-gray-600 text-xs sm:text-sm">
                <UnsupportedMajorNotice />
              </div>
            </Flex>
          </Card>
          <FileUploadGuide />
        </Flex>
      );
    case JolupSteps.UPLOADING:
      return <Uploading nextStep={nextStep} prevStep={prevStep} file={uploadedFile} />;
    default:
      return (
        <DefaultStep nextStep={nextStep} prevStep={prevStep}>
          Unknown Step
        </DefaultStep>
      );
  }
};

function DefaultStep({ nextStep, children }: { children: React.ReactNode } & JolupStepsProps) {
  return (
    <div>
      <Heading level={1}>{children}</Heading>

      <Button onClick={nextStep} variant="solid" size="small">
        다음
      </Button>
    </div>
  );
}

export default StepContent;
