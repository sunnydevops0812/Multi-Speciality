import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Port 5178 so it never clashes with the clinic demos (5175). If busy, Vite picks the next free port.
const port = Number(process.env.PORT) || 5178;

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'dev-head',
      // In dev, give the page a title; the build replaces <!--head--> per page (scripts/build.mjs).
      transformIndexHtml: { order: 'pre', handler: (html, ctx) => (ctx.server ? html.replace('<!--head-->', '<title>Premkumar Multi-Speciality Hospital (dev)</title>') : html) },
    },
  ],
  server: { port, strictPort: false, host: 'localhost' },
  preview: { port, strictPort: false, host: 'localhost' },
  build: { target: 'es2020', cssMinify: true },
});
