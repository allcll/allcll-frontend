import { type ReactNode, useMemo } from 'react';
import type { RouteObject } from 'react-router-dom';
import { AppRoutesContext, filterMatchableRoutes } from '@/shared/lib/appRoutes';

interface IAppRoutesProviderProps {
  routes: RouteObject[];
  children: ReactNode;
}

function AppRoutesProvider({ routes, children }: Readonly<IAppRoutesProviderProps>) {
  const matchableRoutes = useMemo(() => filterMatchableRoutes(routes), [routes]);

  return <AppRoutesContext.Provider value={matchableRoutes}>{children}</AppRoutesContext.Provider>;
}

export default AppRoutesProvider;
