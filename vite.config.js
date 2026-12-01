import { defineConfig } from 'vite';

// In development, Vite serves the frontend and passes API calls and the WebSocket
// to the service on port 4000. In production the service serves both itself.
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:4000',
      '/ws': {
        target: 'ws://localhost:4000',
        ws: true,
      },
    },
  },
});
