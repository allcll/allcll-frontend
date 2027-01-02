import { createContext, useContext } from 'react';
import { matchRoutes, type RouteObject } from 'react-router-dom';

export const AppRoutesContext = createContext<RouteObject[]>([]);

export function useAppRoutes() {
  return useContext(AppRoutesContext);
}

/**
 * 와일드카드(`*`) 404 fallback 라우트를 제외해 실제 선언된 경로만 매칭되도록 정제합니다.
 */
export function filterMatchableRoutes(routes: RouteObject[]): RouteObject[] {
  return routes.flatMap(route => {
    if (route.path === '*') return [];
    if (!route.index && route.children) {
      const children = filterMatchableRoutes(route.children);
      if (route.children.length > 0 && children.length === 0) return [];

      return [
        {
          path: route.path,
          caseSensitive: route.caseSensitive,
          children,
        },
      ];
    }
    return [route];
  });
}

export function resolveLink(
  href: string | undefined,
  routes: RouteObject[],
  originUrl = window.location.href,
  baseUrl = import.meta.env.BASE_URL,
) {
  if (!href || href.startsWith('#')) return { internalTo: null, isExternalHttp: false };

  let currentUrl: URL;
  let targetUrl: URL;
  try {
    currentUrl = new URL(originUrl);
    targetUrl = new URL(href, currentUrl);
  } catch {
    return { internalTo: null, isExternalHttp: false };
  }

  const isHttp = targetUrl.protocol === 'http:' || targetUrl.protocol === 'https:';
  if (!isHttp) return { internalTo: null, isExternalHttp: false };

  if (targetUrl.origin !== currentUrl.origin) {
    return { internalTo: null, isExternalHttp: true };
  }

  const base = baseUrl.replace(/\/+$/, '');
  const isWithinBase = !base || targetUrl.pathname === base || targetUrl.pathname.startsWith(`${base}/`);
  if (!isWithinBase) {
    return { internalTo: null, isExternalHttp: true };
  }

  const pathname = base ? targetUrl.pathname.slice(base.length) || '/' : targetUrl.pathname;

  if (matchRoutes(routes, pathname)) {
    return { internalTo: `${pathname}${targetUrl.search}${targetUrl.hash}`, isExternalHttp: false };
  }

  return { internalTo: null, isExternalHttp: true };
}
