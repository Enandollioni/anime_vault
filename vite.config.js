import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { curatorPlugin } from './scripts/curatorVitePlugin.js';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), curatorPlugin()],
  base: '/anime_vault/',
  server: {
    proxy: {
      '/shiki-img': {
        target: 'https://shikimori.io',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/shiki-img/, '')
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-dom/client'],
          'vendor-motion': ['framer-motion'],
          'vendor-icons': ['lucide-react']
        }
      }
    }
  }
});
