import { defineConfig } from 'vite';
import { resolve } from 'path';
import { readdirSync, statSync, existsSync } from 'fs';
import htmlPartialsPlugin from './plugins/vite-plugin-html-partials.js';

// Recursively find all HTML files for multi-page build
function getHtmlEntries(dir, base = '') {
  const entries = {};

  if (!existsSync(dir)) {
    return entries;
  }

  const files = readdirSync(dir);

  for (const file of files) {
    const filePath = resolve(dir, file);
    const stat = statSync(filePath);

    if (stat.isDirectory() && !file.startsWith('_') && file !== 'partials' && file !== 'styles' && file !== 'scripts' && file !== 'assets') {
      Object.assign(entries, getHtmlEntries(filePath, `${base}${file}/`));
    } else if (file.endsWith('.html') && !file.startsWith('_')) {
      const name = base + file.replace('.html', '');
      entries[name] = filePath;
    }
  }

  return entries;
}

export default defineConfig({
  root: 'src',

  plugins: [
    htmlPartialsPlugin({
      partialsDir: 'src/partials'
    })
  ],

  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: getHtmlEntries(resolve(__dirname, 'src'))
    }
  },

  server: {
    port: 3000,
    open: true
  }
});
