import { type ReactNode, useMemo } from 'react';
import type { RouteObject } from 'react-router-dom';
import { filterMatchableRoutes } from '../../lib/route';
import { AppRoutesContext } from './AppRoutesContext';

interface IAppRoutesProviderProps {
  routes: RouteObject[];
  baseUrl?: string;
  children: ReactNode;
}

function AppRoutesProvider({ routes, baseUrl = '/', children }: Readonly<IAppRoutesProviderProps>) {
  const value = useMemo(
    () => ({
      routes: filterMatchableRoutes(routes),
      baseUrl,
    }),
    [routes, baseUrl],
  );

  return <AppRoutesContext.Provider value={value}>{children}</AppRoutesContext.Provider>;
}

export default AppRoutesProvider;
