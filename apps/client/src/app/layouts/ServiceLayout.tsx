import useGlobalEffect from '@/app/lib/useGlobalEffect.ts';
import Header from '@/widgets/header/ui/Header.tsx';
import BannerNotification from '@/features/notification/ui/BannerNotification.tsx';
import AlarmDisconnectBanner from '@/features/notification/ui/AlarmDisconnectBanner.tsx';
import { Outlet } from 'react-router-dom';
import Footer from '@/shared/ui/Footer.tsx';
import ServiceEnabled from '@/entities/semester/ui/ServiceEnabled.tsx';
import FeedbackFab from '@/features/feedback/ui/FeedbackFab';
import PageHelmet from '@/shared/ui/PageHelmet';
import type { PageMetaKey } from '@/shared/config/pageMeta';
import { GlobalConfirmDialog, ToastNotification } from '@allcll/common';

const SERVICE_PAGE = {
  baskets: 'wishes',
  live: 'live',
  graduation: 'graduation',
} satisfies Record<string, PageMetaKey>;

interface IServiceLayoutProps {
  serviceId: keyof typeof SERVICE_PAGE;
}

function ServiceLayout({ serviceId }: IServiceLayoutProps) {
  useGlobalEffect();

  return (
    <div className="flex min-h-screen flex-col">
      {/* 종료 안내가 뜨면 페이지가 렌더링되지 않아 제목이 이전 페이지 값으로 남으므로 여기서 기본값을 넣습니다 */}
      <PageHelmet page={SERVICE_PAGE[serviceId]} />

      <ToastNotification />
      <GlobalConfirmDialog />
      <Header />
      <ServiceEnabled serviceId={serviceId}>
        <BannerNotification />
        <AlarmDisconnectBanner />
        <main className="flex-1">
          <Outlet />
        </main>
      </ServiceEnabled>
      <Footer />
      <FeedbackFab />
    </div>
  );
}

export default ServiceLayout;
