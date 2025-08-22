import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/CubeSAT_TELEMENTRY/',
  server: {
    host: true,
    allowedHosts: ['.ngrok-free.app'],
  },
});
