import { defineConfig } from 'vite';

// Builds the static site into ../aethr so it is served like the other
// project subfolders of cristiangabriel.dev (no server, relative paths).
export default defineConfig({
  base: './',
  build: {
    outDir: '../aethr',
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1200,
  },
});
