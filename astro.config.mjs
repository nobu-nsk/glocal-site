// @ts-check
import { defineConfig } from 'astro/config';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SITE = 'https://www.glocal-commune.com';

// sitemap.xml をビルド時に自動生成する（追加パッケージ不要）。
// 到着案内（/arrival/）はリンクを知っている人だけのページなので載せない。
function sitemap() {
  return {
    name: 'glocal-sitemap',
    hooks: {
      /** @param {{ dir: URL, pages: { pathname: string }[] }} opts */
      'astro:build:done': ({ dir, pages }) => {
        const today = new Date().toISOString().slice(0, 10);
        const urls = pages
          .map((p) => '/' + p.pathname)
          .filter((p) => !/(^|\/)arrival\//.test(p) && !/\.(txt|xml)\/?$/.test(p) && !p.includes('404'))
          .sort();
        const xml =
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
          '\n</urlset>\n';
        writeFileSync(fileURLToPath(new URL('sitemap.xml', dir)), xml);
      },
    },
  };
}

// 自社サイト（静的出力）。Cloudflare Pages へそのままデプロイ可能。
export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  integrations: [sitemap()],
});
