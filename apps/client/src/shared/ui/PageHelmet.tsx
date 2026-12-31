import { Helmet } from 'react-helmet';
import { PAGE_META, type PageMetaKey } from '@/shared/config/pageMeta';

interface IPageHelmetProps {
  page: PageMetaKey;
}

function PageHelmet({ page }: IPageHelmetProps) {
  const { title, description } = PAGE_META[page];

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
    </Helmet>
  );
}

export default PageHelmet;
