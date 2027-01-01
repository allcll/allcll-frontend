import { useState } from 'react';
import { Flex, LoadingState } from '@allcll/allcll-ui';
import PageHelmet from '@/shared/ui/PageHelmet';

function CustomerService() {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <>
      <PageHelmet page="survey" />

      <Flex justify="center" align="center" direction="column" className="h-screen w-full pt-4 bg-primary-100">
        <iframe
          src="https://docs.google.com/forms/d/e/1FAIpQLSdk7MxNYVyzPyJLecQdJU5wGSgdE7rUWtRfcrPBY2ioKbtW2Q/viewform?embedded=true"
          width="640"
          height={isLoaded ? '1100' : '0'}
          onLoad={() => setIsLoaded(true)}
        >
          로드 중…
        </iframe>
        {!isLoaded && <LoadingState title="페이지를 불러오는 중입니다." />}
      </Flex>
    </>
  );
}

export default CustomerService;
