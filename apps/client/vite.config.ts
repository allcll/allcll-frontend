import { ConfigEnv, defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import tsconfigPaths from 'vite-tsconfig-paths';
import { visualizer } from 'rollup-plugin-visualizer';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import { ogPagesPlugin } from './plugins/ogPagesPlugin';

// https://vite.dev/config/
export default ({ mode }: ConfigEnv) => {
  const env = loadEnv(mode, process.cwd());
  const TargetHost = env.VITE_TARGET_HOST ?? 'localhost:8080';
  const TargetServer = `https://${TargetHost}`;

  const isProduction = mode === 'production';
  const base = env.VITE_BASE ?? '/';
  const siteOrigin = env.VITE_SITE_ORIGIN ?? 'https://allcll.kr';

  return defineConfig({
    base,
    plugins: [
      react(),
      tsconfigPaths(),
      tailwindcss(),
      ogPagesPlugin(siteOrigin),
      visualizer({ open: true, filename: './dist/report.html' }),
      sentryVitePlugin({
        org: 'allcll-ly',
        project: 'javascript-react',
        authToken: process.env.SENTRY_AUTH_TOKEN,
        sourcemaps: {
          filesToDeleteAfterUpload: ['**/*.map'],
        },
        telemetry: false,
      }),
      basicSsl({
        name: 'localhost',
        domains: ['localhost'],
        certDir: '.cert',
      }),
    ],
    server: {
      open: true,
      https: {
        key: '.cert/_cert-key.pem',
        cert: '.cert/_cert.pem',
      },
      proxy: {
        '/api': {
          target: TargetServer,
          changeOrigin: true,
          // rewrite: (path) => path.replace(/^\/api/, '')
        },
        '/sse': {
          target: TargetServer,
          changeOrigin: true,
          // rewrite: (path) => path.replace(/^\/sse/, '')
        },
      },
    },
    publicDir: 'public', // Ensure this line is present
    optimizeDeps: {
      include: ['msw'],
    },
    build: {
      sourcemap: isProduction, // Source map generation for Sentry
    },
  });
};
