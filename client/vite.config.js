import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The end-to-end tests point this at their own API.
const apiUrl = process.env.API_URL ?? 'http://localhost:4000';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Forward API calls and uploaded images to the Express server so the browser sees a single origin.
    proxy: {
      '/api': apiUrl,
      '/uploads': apiUrl,
    },
  },
});
