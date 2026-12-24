import { matchRoutes, type RouteObject } from 'react-router-dom';

const HTTP_PROTOCOLS = new Set(['http:', 'https:']);

/**
 * 와일드카드(`*`) catch-all 라우트를 제외한 실제 매칭 가능한 라우트 트리를 반환합니다.
 * NotFound(`*`) 라우트가 내부 링크로 잘못 판별되는 것을 방지합니다.
 */
export function filterMatchableRoutes(routes: RouteObject[]): RouteObject[] {
  return routes.reduce<RouteObject[]>((acc, route) => {
    if (route.path === '*') return acc;

    if (!route.index && route.children) {
      acc.push({
        path: route.path,
        caseSensitive: route.caseSensitive,
        children: filterMatchableRoutes(route.children),
      });
    } else {
      acc.push(route);
    }

    return acc;
  }, []);
}

/**
 * PR 프리뷰(`/pr-123/` 등)처럼 `BASE_URL`이 루트가 아닌 환경에서
 * 라우터 기준 상대 경로를 얻기 위해 pathname 앞의 base prefix를 제거합니다.
 */
export function stripBasePath(pathname: string, baseUrl = '/'): string {
  const normalizedBase = baseUrl === '/' ? '' : baseUrl.replace(/\/+$/, '');
  if (!normalizedBase) return pathname;

  if (pathname === normalizedBase) return '/';
  if (pathname.startsWith(`${normalizedBase}/`)) {
    return pathname.slice(normalizedBase.length);
  }

  return pathname;
}

export function isHttpHref(href: string | undefined, currentHref?: string): boolean {
  if (!href || href.startsWith('#')) return false;

  const base = currentHref ?? (typeof window !== 'undefined' ? window.location.href : 'http://localhost');
  try {
    const parsed = new URL(href, base);
    return HTTP_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * 링크 URL이 현재 앱의 React Router 라우트에 포함되면 SPA 이동용 `to` 문자열을 반환하고,
 * 외부 URL이거나 라우터에 없는 경로면 `null`을 반환합니다.
 */
export function resolveInternalRoute(
  href: string | undefined,
  routes: RouteObject[],
  baseUrl = '/',
  currentHref?: string,
): string | null {
  if (!href || href.startsWith('#') || routes.length === 0) return null;

  const base = currentHref ?? (typeof window !== 'undefined' ? window.location.href : undefined);
  if (!base) return null;

  let currentUrl: URL;
  let targetUrl: URL;
  try {
    currentUrl = new URL(base);
    targetUrl = new URL(href, currentUrl);
  } catch {
    return null;
  }

  if (!HTTP_PROTOCOLS.has(targetUrl.protocol) || targetUrl.origin !== currentUrl.origin) {
    return null;
  }

  const appPathname = stripBasePath(targetUrl.pathname, baseUrl);
  const matched = matchRoutes(routes, appPathname);
  if (!matched) return null;

  return `${appPathname}${targetUrl.search}${targetUrl.hash}`;
}
