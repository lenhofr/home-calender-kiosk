import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const serverPort = env.VITE_SERVER_PORT || '5000';
  const host = env.HOST || 'localhost';
  return {
    plugins: [react()],
    server: {
      port: 3000,
      host,
      open: false,
      proxy: {
        '/api': {
          target: `http://${host}:${serverPort}`,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
    },
    resolve: {
      alias: {
        '@': '/src',
      },
    },
  };
});