import { defineConfig } from 'vite';

// base relativa: funciona igual en GitHub Pages (/universo-dune/) y abriendo la carpeta dist.
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
  test: { include: ['src/**/*.test.ts'] }
});
