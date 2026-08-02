import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
    // Permite abrir a app pelo telemóvel através de um túnel público.
    allowedHosts: true,
  },
  worker: {
    format: 'es',
  },
});
