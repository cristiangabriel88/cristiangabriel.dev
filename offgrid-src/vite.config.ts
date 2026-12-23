import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds the static site into ../offgrid so it is served like the other
// project subfolders of cristiangabriel.dev (no server, relative paths, hash routes).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: '../offgrid',
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 0,
  },
});
