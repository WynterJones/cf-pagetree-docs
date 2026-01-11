import fs from 'fs';
import path from 'path';

export default function htmlPartialsPlugin(options = {}) {
  const { partialsDir = 'src/partials' } = options;

  // Regex to match partial includes: <!-- include:_filename.html -->
  const INCLUDE_REGEX = /<!--\s*include:([^\s]+)\s*-->/g;

  // Cache for partials content (cleared on updates)
  const partialsCache = new Map();

  function resolvePartial(filename, rootDir) {
    // Try relative to partialsDir
    const partialPath = path.resolve(rootDir, partialsDir, filename);

    if (fs.existsSync(partialPath)) {
      return partialPath;
    }

    return null;
  }

  function processIncludes(html, filePath, rootDir, processed = new Set()) {
    // Prevent circular includes
    if (processed.has(filePath)) {
      console.warn(`[html-partials] Circular include detected: ${filePath}`);
      return html;
    }
    processed.add(filePath);

    return html.replace(INCLUDE_REGEX, (match, partialName) => {
      const partialPath = resolvePartial(partialName, rootDir);

      if (!partialPath) {
        console.warn(`[html-partials] Partial not found: ${partialName}`);
        return `<!-- ERROR: Partial not found: ${partialName} -->`;
      }

      let partialContent;

      // Check cache
      if (partialsCache.has(partialPath)) {
        partialContent = partialsCache.get(partialPath);
      } else {
        partialContent = fs.readFileSync(partialPath, 'utf-8');
        partialsCache.set(partialPath, partialContent);
      }

      // Recursively process includes in the partial
      return processIncludes(partialContent, partialPath, rootDir, new Set(processed));
    });
  }

  return {
    name: 'vite-plugin-html-partials',

    // Handle during development and build (transformIndexHtml)
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const rootDir = process.cwd();
        return processIncludes(html, ctx.filename, rootDir);
      }
    },

    // Handle hot updates for partials
    handleHotUpdate({ file, server }) {
      if (file.includes('partials') && file.endsWith('.html')) {
        // Clear cache when any partial changes
        partialsCache.clear();
        console.log(`[html-partials] Partial updated: ${path.basename(file)}`);
        // Trigger full page reload
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },

    // Clear cache on build start
    buildStart() {
      partialsCache.clear();
    },

    // Watch partials directory
    configureServer(server) {
      const partialsPath = path.resolve(process.cwd(), partialsDir);
      server.watcher.add(partialsPath);
    }
  };
}
