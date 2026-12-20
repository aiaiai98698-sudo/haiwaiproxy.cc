import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const isIndexable = process.env.INDEXABLE !== 'false';

export default defineConfig({
  site: 'https://haiwaiproxy.cc',
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        if (!isIndexable) return false;
        const url = new URL(page);
        const path = url.pathname;
        if (path === '/404/' || path === '/404.html' || path.startsWith('/search/')) return false;
        return true;
      },
      serialize: (item) => {
        return {
          ...item,
          changefreq: 'weekly',
          priority: item.url === 'https://haiwaiproxy.cc/' ? 1.0 : 0.7,
        };
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-light',
    },
  },
  build: {
    format: 'directory',
  },
});
