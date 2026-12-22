/**
 * Mapa do site (sitemap.xml) para o Google e outros buscadores.
 *
 * Lê o HTML final de cada página e inclui só as que podem aparecer na busca:
 * ficam fora as marcadas com noindex e as que apontam outra página como a
 * original (canonical). Não leva <lastmod>: o site é refeito a cada 3 horas, e
 * uma data que muda sem o conteúdo mudar faz o Google ignorar todas.
 */
const attribute = (html, tag) => html.match(tag)?.[1];
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Endereços das páginas para o mapa, em ordem. `pages` são os resultados do Eleventy. */
function publicUrls(pages, siteUrl) {
  return pages
    .filter(({ url, content }) => {
      if (!url || typeof content !== "string" || !/<html[\s>]/i.test(content)) return false;
      if (/<meta name="robots" content="[^"]*noindex/i.test(content)) return false;
      return attribute(content, /<link rel="canonical" href="([^"]+)"/i) === siteUrl + url;
    })
    .map(({ url }) => siteUrl + url)
    .sort();
}

const sitemap = (pages, siteUrl) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...publicUrls(pages, siteUrl).map((url) => `  <url><loc>${escape(url)}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");

module.exports = { publicUrls, sitemap };
