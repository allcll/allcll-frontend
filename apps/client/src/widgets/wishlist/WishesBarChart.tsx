import { useRef } from 'react';
import { Bar } from 'react-chartjs-2';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js/auto';
import type { IWishesInfo } from '@/shared/model/types';
import useDetailWishes from '@/entities/subjectAggregate/model/useDetailWishes';
import { InitWishes } from '@/entities/wishes/model/useWishes';
import BlurComponents from '@/shared/ui/BlurComponents';
import BasketBadge from '@/entities/wishes/ui/BasketBadge';
import { Flex, Heading } from '@allcll/allcll-ui';
import { useChartColors } from '@allcll/common';

ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

interface IWishesBarChartProps {
  wishesInfo: IWishesInfo;
}

function WishesBarChart({ wishesInfo }: IWishesBarChartProps) {
  const { data: wishes } = useDetailWishes(wishesInfo);
  const data = wishes ?? InitWishes;
  const isWishesAvailable = wishes && 'totalCount' in wishes;
  const chartRef = useRef<HTMLDivElement>(null);
  const chartColors = useChartColors(chartRef);

  // 학년별 관심도 (막대 그래프)
  const gradeData = {
    labels: ['4학년', '3학년', '2학년', '1학년'],
    datasets: [
      {
        data: [50, 40, 25, 20],
        backgroundColor: chartColors.primaryLight,
      },
    ],
  };

  return (
    <>
      <Flex gap={2} align="center" className="mb-4">
        <Heading level={2}>관심과목 경쟁률 예상</Heading>
        {isWishesAvailable && <BasketBadge wishCount={data.totalCount ?? -1} formatter={value => `총 ${value}명`} />}
      </Flex>
      <BlurComponents>
        <p className="text-sm text-fg-muted">작년 대비 관심도 20% 증가 → 경쟁 치열할 가능성 높음</p>
        <Flex ref={chartRef} direction="column" className="mt-4">
          <Bar
            data={gradeData}
            options={{
              color: chartColors.text,
              scales: {
                x: { ticks: { color: chartColors.text }, grid: { color: chartColors.grid } },
                y: { ticks: { color: chartColors.text }, grid: { color: chartColors.grid } },
              },
            }}
          />
        </Flex>
      </BlurComponents>
    </>
  );
}

export default WishesBarChart;
