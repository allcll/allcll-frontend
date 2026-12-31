import useGlobalEffect from '@/app/lib/useGlobalEffect.ts';
import Header from '@/widgets/header/ui/Header.tsx';
import { GlobalConfirmDialog, ToastNotification } from '@allcll/common';
// import BannerNotification from '@/components/banner/BannerNotification.tsx';
import { Outlet } from 'react-router-dom';
import Footer from '@/shared/ui/Footer.tsx';
import ServiceEnabled from '@/entities/semester/ui/ServiceEnabled.tsx';
import { ASIDE_MENU, SimulationTabList } from '@/features/simulation/lib/routing.ts';
import SejongUI from '@allcll/sejong-ui';
import FeedbackFab from '@/features/feedback/ui/FeedbackFab';
import PageHelmet from '@/shared/ui/PageHelmet';

function SimulationLayout() {
  useGlobalEffect();

  return (
    <>
      <PageHelmet page="simulation" />

      <ToastNotification />
      <GlobalConfirmDialog />
      <Header />
      <ServiceEnabled serviceId="simulation">
        {/*<BannerNotification />*/}
        <div className="w-full bg-white text-sm text-gray-800 font-sans">
          <div className="flex">
            <SejongUI.AsideMenu menus={ASIDE_MENU} />

            <div className="flex-auto min-w-0">
              <SejongUI.Tab tabList={SimulationTabList} />

              <main className="flex-1 p-4 space-y-4 mx-auto max-w-screen-2xl overflow-x-hidden">
                <Outlet />
              </main>
            </div>
          </div>
        </div>
      </ServiceEnabled>
      <Footer />
      <FeedbackFab />
    </>
  );
}

export default SimulationLayout;
