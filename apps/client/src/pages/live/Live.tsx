import useMobile from '@/shared/lib/useMobile';
import LivePinnedCourses from '@/widgets/live/pin/ui/LivePinnedCourses';
import PreSeat from '@/widgets/live/preSeat/ui/PreSeatComponent';
import PinSearchSideBar from '@/widgets/live/pin/ui/PinSearchSideBar';
import { Flex, Grid, LoadingState, TextLink } from '@allcll/allcll-ui';
import { Helmet } from 'react-helmet';
import PinSearchBottomSheet from '@/widgets/live/pin/ui/PinSearchBottomSheet';
import RealtimeTable from '@/widgets/live/board/ui/RealtimeTable';
import useAlarmModalStore from '@/features/live/pin/model/useAlarmModalStore';
import usePreSeatGate from '@/entities/seat/model/usePreSeatGate';
import usePreRealSeats from '@/entities/seat/api/usePreRealSeats';
import { useLiveTableTitle } from '@/widgets/live/board/model/useLiveTableTitle';
import PageContainer from '@/shared/ui/PageContainer';
import PageHeader from '@/shared/ui/PageHeader';

function Live() {
  const isSearchOpen = useAlarmModalStore(state => state.isSearchOpen);
  const setIsSearchOpen = useAlarmModalStore(state => state.setIsSearchOpen);
  const isMobile = useMobile();
  const { data: preSeats, isFetched: isSeatsFetched } = usePreRealSeats();
  const { isPreSeatAvailable, isPreSeatLoading } = usePreSeatGate({ hasSeats: !!preSeats?.length, isSeatsFetched });

  return (
    <>
      <Helmet>
        <title>ALLCLL | 실시간 수강 여석</title>
        <meta name="description" content="실시간 수강 여석 현황을 확인하고, 원하는 강의를 즐겨찾기 해보세요!" />
      </Helmet>

      <Flex className="overflow-x-clip min-h-screen">
        <PageContainer>
          <PageHeader
            title="실시간 수강 여석"
            description={
              <>
                아직 기능이 안정적이지 않을 수 있습니다. 오류 발생 시&nbsp;
                <TextLink href="https://forms.gle/bCDTVujEHunnvHe88" target="_blank">
                  문의사항
                </TextLink>
              </>
            }
          />

          <Flex direction="column" gap={6}>
            <LivePinnedCourses />

            <Grid columns={{ base: 1 }} gap={4}>
              <LiveMainContent isPreSeatAvailable={isPreSeatAvailable} isPreSeatLoading={isPreSeatLoading} />
            </Grid>
          </Flex>
        </PageContainer>

        <SearchOverlay isMobile={isMobile} isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      </Flex>
    </>
  );
}

export default Live;

interface ILiveMainContent {
  isPreSeatAvailable: boolean;
  isPreSeatLoading: boolean;
}

function LiveMainContent({ isPreSeatAvailable, isPreSeatLoading }: ILiveMainContent) {
  const tableTitle = useLiveTableTitle();

  if (isPreSeatLoading) {
    return <LoadingState title="데이터를 불러오는 중입니다." className="py-16" />;
  }

  if (isPreSeatAvailable) {
    return <PreSeat />;
  }

  return <RealtimeTable title={tableTitle} />;
}

function SearchOverlay({ isMobile, isOpen, onClose }: { isMobile: boolean; isOpen: boolean; onClose: () => void }) {
  if (!isMobile && !isOpen) return null;

  return isMobile ? (
    <PinSearchBottomSheet isOpen={isOpen} onCloseSearch={onClose} />
  ) : (
    <PinSearchSideBar isOpen={isOpen} onClose={onClose} />
  );
}
