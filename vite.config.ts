import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const STATIC_ROOT_FILES = [
  'bg.css',
  'footer.js',
  'header.js',
  'load.js',
  'm3-expressive.css',
  'm3-expressive.js',
  'ite.png',
  'logo.png',
  'profile.jpeg',
  'manifest.webmanifest',
  'sw.js',
];

const STATIC_ROOT_DIRS = ['css', 'img', 'fav'];

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets and root multi-page HTML/static files into dist/
      // so root-relative URLs and linked pages resolve in production builds.
      {
        name: 'copy-unbundled-static-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          for (const entry of fs.readdirSync(rootDir)) {
            if (entry.endsWith('.html') && entry !== 'index.html') {
              fs.copyFileSync(path.resolve(rootDir, entry), path.resolve(distDir, entry));
            }
          }
          for (const file of STATIC_ROOT_FILES) {
            const src = path.resolve(rootDir, file);
            if (fs.existsSync(src)) {
              fs.copyFileSync(src, path.resolve(distDir, file));
            }
          }
          for (const dir of STATIC_ROOT_DIRS) {
            const src = path.resolve(rootDir, dir);
            if (fs.existsSync(src)) {
              fs.cpSync(src, path.resolve(distDir, dir), {recursive: true, force: true});
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
