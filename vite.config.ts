import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        /* perf (№161): вендорні бібліотеки — окремі чанки: качаються паралельно й не перевантажуються після кожного деплою */
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (/react-dom|scheduler/.test(id)) return 'v-react-dom';
          if (/[\\/]react[\\/]/.test(id)) return 'v-react';
          if (/motion|framer/.test(id)) return 'v-motion';
          if (/lucide/.test(id)) return 'v-lucide';
        },
        /* "-r2" suffix: new file URLs, so browsers drop cached 404s for old /assets/* paths
           (vercel.json serves /assets/* as immutable for a year, 404s included) */
        entryFileNames: 'assets/[name]-[hash]-r2.js',
        chunkFileNames: 'assets/[name]-[hash]-r2.js',
      },
    },
  },
});
