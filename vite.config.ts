import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': decodeURIComponent(new URL('./src', import.meta.url).pathname),
    },
  },
  server: {
    port: 4321,
  },
  preview: {
    port: 4322,
  },
  build: {
    outDir: 'dist',
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/@ui-sdk')) {
            return 'ui-sdk';
          }
          if (id.includes('/src/components/liquid-glass/engine.ts') || id.includes('/src/components/liquid-glass/dom-snapshot.ts')) {
            return 'liquid-glass-engine';
          }
          return undefined;
        },
      },
    },
  },
});
