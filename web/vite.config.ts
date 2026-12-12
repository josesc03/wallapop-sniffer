import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.join(dirname, 'src') } },
  server: {
    host: true,
    port: 5173,
    // En desarrollo, las llamadas a /api se envían a la API de FastAPI
    proxy: { '/api': process.env.VITE_API_URL ?? 'http://localhost:8000' },
  },
});
