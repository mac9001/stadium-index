import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'esnext',
    rollupOptions: {
      // the site itself, and the page with the 3D ballpark viewer
      input: { main: 'index.html', viewer: '3d/index.html' },
    },
  },
});
