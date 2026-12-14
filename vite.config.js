import { defineConfig } from 'vite';

/**
 * Social preview tags need absolute URLs. Set SITE_URL at build time (the GitHub workflow does this for you):
 *   SITE_URL=https://name.github.io/repo/ npm run build
 * Without it the canonical and og:url tags are removed and og:image stays relative, so nothing points at a wrong address.
 */
const siteUrl = (process.env.SITE_URL || '').replace(/\/?$/, '/');
const hasSite = Boolean(process.env.SITE_URL);

function siteUrlPlugin() {
  return {
    name: 'site-url',
    transformIndexHtml(html) {
      if (hasSite) return html.replaceAll('__SITE_URL__', siteUrl);
      return html
        .replace(/\s*<link rel="canonical"[^>]*__SITE_URL__[^>]*>/, '')
        .replace(/\s*<meta property="og:url"[^>]*__SITE_URL__[^>]*>/, '')
        .replaceAll('__SITE_URL__', './');
    },
  };
}

// Relative asset URLs work both at a custom domain and GitHub Pages /repo/ paths.
export default defineConfig({
  base: './',
  plugins: [siteUrlPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: { output: { manualChunks: { three: ['three'] } } },
  },
});
