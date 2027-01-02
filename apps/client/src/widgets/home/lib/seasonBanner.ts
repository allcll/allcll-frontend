import { getSeasonKST, type Season } from '@/shared/lib/time';
import springUrl from '@/assets/banner/spring.webp';
import spring2xUrl from '@/assets/banner/spring-2x.webp';
import summerUrl from '@/assets/banner/summer.webp';
import summer2xUrl from '@/assets/banner/summer-2x.webp';
import autumnUrl from '@/assets/banner/autumn.webp';
import autumn2xUrl from '@/assets/banner/autumn-2x.webp';
import winterUrl from '@/assets/banner/winter.webp';
import winter2xUrl from '@/assets/banner/winter-2x.webp';

interface ISeasonBanner {
  src: string;
  srcSet: string;
}

export const SEASON_BANNER_SIZE = { width: 224, height: 308 };

function toSeasonBanner(url: string, url2x: string): ISeasonBanner {
  return { src: url, srcSet: `${url} 1x, ${url2x} 2x` };
}

const SEASON_BANNER: Record<Season, ISeasonBanner> = {
  spring: toSeasonBanner(springUrl, spring2xUrl),
  summer: toSeasonBanner(summerUrl, summer2xUrl),
  autumn: toSeasonBanner(autumnUrl, autumn2xUrl),
  winter: toSeasonBanner(winterUrl, winter2xUrl),
};

export function getSeasonBanner(): ISeasonBanner {
  return SEASON_BANNER[getSeasonKST()];
}
