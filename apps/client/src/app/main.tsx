import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import ReactGA from 'react-ga4';
import Clarity from '@microsoft/clarity';
import AppRoutesProvider from '@/shared/ui/AppRoutesProvider';
import Sentry from '@/app/config/sentry.ts';
import { createQueryClient } from '@/app/config/queryClient.ts';
import router from '@/app/routing';
import './index.css';

const queryClient = createQueryClient();
const UsingMockServer = import.meta.env.VITE_USE_MOCK === 'true';
const isProduction = process.env.NODE_ENV === 'production';
const isDevServer = import.meta.env.VITE_DEV_SERVER === 'true';

if (isProduction && !isDevServer) {
  Clarity.init(import.meta.env.VITE_CLARITY_PROJECT_ID);

  // Todo: Sentry tree shaking
  Sentry.initialize();
  ReactGA.initialize(import.meta.env.VITE_GOOGLE_ANALYTICS_ID);
}

if (!isProduction || !isDevServer) {
  // @ts-expect-error devtools 연동을 위해 전역에 queryClient 를 노출합니다
  window.__TANSTACK_QUERY_CLIENT__ = queryClient;
}

// load mock model
if (!isProduction && UsingMockServer) {
  const { server } = await import('@allcll/mock-server');

  server.start().then(() => {
    loadApp();
  });
} else {
  loadApp();
}

function loadApp() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        {/*<DndProvider backend={HTML5Backend}>*/}

        <AppRoutesProvider routes={router.routes} baseUrl={import.meta.env.BASE_URL}>
          <RouterProvider router={router} />
        </AppRoutesProvider>

        {/*</DndProvider>*/}
      </QueryClientProvider>
    </StrictMode>,
  );

  // index.js
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('/serviceWorker.js')
      .then(function (registration) {
        console.log('Service Worker registered with scope:', registration.scope);
      })
      .catch(function (error) {
        console.log('Service Worker registration failed:', error);
      });
  }
}
