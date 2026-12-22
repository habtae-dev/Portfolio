import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'https://portfolio-fo01.onrender.com',
      '/uploads': 'https://portfolio-fo01.onrender.com',
    },
  },
  build: { chunkSizeWarningLimit: 1100 }, // three.js ships in lazy chunks, loaded only when WebGL is used
});
