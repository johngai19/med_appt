import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.(js|jsx)$/,
    exclude: [],
  },
  build: {
    // The production build is generated inside the server folder so the
    // Node backend in server/ can host it (server/build).
    outDir: 'server/build',
    emptyOutDir: true,
  },
  server: { port: 5173 },
  preview: { port: 4173 },
});
