import { createContext, useContext } from 'react';
import type { RouteObject } from 'react-router-dom';

export interface AppRoutesContextValue {
  routes: RouteObject[];
  baseUrl: string;
}

export const AppRoutesContext = createContext<AppRoutesContextValue>({
  routes: [],
  baseUrl: '/',
});

export function useAppRoutes() {
  return useContext(AppRoutesContext);
}
