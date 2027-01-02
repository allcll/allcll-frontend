import { getSeasonKST, type Season } from '@/shared/lib/time';
import logoCiUrl from '@/assets/logo/ci.svg';
import logoCiSpringUrl from '@/assets/logo/ci-spring.svg';
import logoCiSummerUrl from '@/assets/logo/ci-summer.svg';
import logoNameUrl from '@/assets/logo/logo-name.svg';
import logoNameSpringUrl from '@/assets/logo/logo-name-spring.svg';
import logoNameSummerUrl from '@/assets/logo/logo-name-summer.svg';

interface ISeasonLogo {
  logoCiUrl: string;
  logoNameUrl: string;
}

const DEFAULT_LOGO: ISeasonLogo = { logoCiUrl, logoNameUrl };

const SEASON_LOGO: Record<Season, ISeasonLogo> = {
  spring: { logoCiUrl: logoCiSpringUrl, logoNameUrl: logoNameSpringUrl },
  summer: { logoCiUrl: logoCiSummerUrl, logoNameUrl: logoNameSummerUrl },
  autumn: DEFAULT_LOGO,
  winter: DEFAULT_LOGO,
};

export function getSeasonLogo(): ISeasonLogo {
  return SEASON_LOGO[getSeasonKST()];
}
