import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
// vite.config.ts와 함께 읽히는 파일이라 @/ 별칭을 쓸 수 없습니다
import { PAGE_META, type PageMetaKey } from '../src/shared/config/pageMeta';

const MAIN_PAGE = 'main';
const IMAGE_WIDTH = 1200;
const IMAGE_HEIGHT = 630;

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function upsertTag(html: string, pattern: RegExp, tag: string) {
  return pattern.test(html) ? html.replace(pattern, () => tag) : html.replace('</head>', () => `  ${tag}\n  </head>`);
}

function upsertOgTag(html: string, key: string, content: string) {
  const pattern = new RegExp(`<meta\\s[^>]*property="${key}"[^>]*>`);
  return upsertTag(html, pattern, `<meta property="${key}" content="${escapeHtml(content)}" />`);
}

function upsertDescription(html: string, description: string) {
  // data-react-helmet이 있어야 Helmet이 페이지를 옮길 때 이 태그를 새 값으로 바꿉니다
  const tag = `<meta name="description" content="${escapeHtml(description)}" data-react-helmet="true" />`;
  return upsertTag(html, /<meta\s[^>]*name="description"[^>]*>/, tag);
}

/**
 * 링크 미리보기 봇은 자바스크립트를 실행하지 않아 Helmet 값을 읽지 못하므로, 페이지별 HTML을 빌드 결과에 추가합니다.
 * nginx가 /live 요청에 live/index.html을 주도록 설정되어 있어야 미리보기에 반영됩니다.
 */
export function ogPagesPlugin(siteOrigin: string): Plugin {
  let siteUrl = '';
  let imageDir = '';

  const renderPage = (html: string, page: PageMetaKey) => {
    const { title, description } = PAGE_META[page];
    const pagePath = page === MAIN_PAGE ? '' : page;
    const image = existsSync(resolve(imageDir, `${page}.png`)) ? page : MAIN_PAGE;

    let result = upsertTag(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
    result = upsertDescription(result, description);
    result = upsertOgTag(result, 'og:url', `${siteUrl}${pagePath}`);
    result = upsertOgTag(result, 'og:title', title);
    result = upsertOgTag(result, 'og:description', description);
    result = upsertOgTag(result, 'og:image', `${siteUrl}og/${image}.png`);
    result = upsertOgTag(result, 'og:image:width', String(IMAGE_WIDTH));
    result = upsertOgTag(result, 'og:image:height', String(IMAGE_HEIGHT));
    return result;
  };

  return {
    name: 'allcll-og-pages',
    enforce: 'post',
    configResolved({ base, publicDir }) {
      siteUrl = new URL(base, siteOrigin).href;
      imageDir = resolve(publicDir, 'og');
    },
    transformIndexHtml(html) {
      return renderPage(html, MAIN_PAGE);
    },
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') {
        this.error('[og-pages] 빌드 결과에서 index.html을 찾지 못했습니다.');
      }

      const html = String(index.source);
      const pages = Object.keys(PAGE_META) as PageMetaKey[];
      pages
        .filter(page => page !== MAIN_PAGE)
        .forEach(page => {
          this.emitFile({ type: 'asset', fileName: `${page}/index.html`, source: renderPage(html, page) });
        });
    },
  };
}
