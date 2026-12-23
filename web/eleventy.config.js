/**
 * Configuração do Eleventy (gerador do site estático).
 *
 * O site é publicado em https://kattec.com.br/, na raiz do domínio. Nos
 * templates, escreva os links sempre a partir da raiz ("/projects/"): se o
 * site voltar a morar numa subpasta, basta mudar o pathPrefix lá embaixo e o
 * HtmlBasePlugin coloca o prefixo em todo link absoluto no build.
 *
 * Organização:
 *   config/collections.js  coleções (posts do blog, projetos)
 *   config/filters.js      filtros usados nos templates ({{ x | filtro }})
 *   config/shortcodes.js   shortcodes ({% icon "fa:brands/github" %})
 */
const fs = require("node:fs/promises");
const path = require("node:path");
const collections = require("./config/collections");
const filters = require("./config/filters");
const shortcodes = require("./config/shortcodes");
const designMedia = require("./lib/design-media");
const { sitemap } = require("./lib/sitemap");
const site = require("./src/_data/site.json");

module.exports = async function (eleventyConfig) {
  const { HtmlBasePlugin } = await import("@11ty/eleventy");
  const { eleventyImageTransformPlugin } = await import("@11ty/eleventy-img");

  // Prefixa href/src absolutos com pathPrefix (com "/", nada muda)
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Otimiza toda <img> do HTML final: gera AVIF/WebP, adiciona width/height
  // (evita "pulos" de layout) e lazy-loading. Use o atributo
  // eleventy:widths="320,640" numa <img> para gerar tamanhos específicos.
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["avif", "webp", "auto"],
    widths: ["auto"],
    failOnError: false, // imagem remota quebrada não derruba o deploy
    sharpOptions: { animated: true }, // GIF vira WebP animado, e não uma foto parada
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async" },
    },
  });

  collections(eleventyConfig);
  filters(eleventyConfig);
  shortcodes(eleventyConfig);

  // Mudou a lista de projetos? O "npm start" atualiza sozinho
  eleventyConfig.addWatchTarget("../projects.json");

  // Arquivos copiados como estão para o site final
  eleventyConfig.addPassthroughCopy("src/assets");

  // Vídeos dos designs e arquivos das pastas locais vão junto com o site:
  // lib/design-media.js. Fica de fora só quando o build não grava arquivos.
  eleventyConfig.on("eleventy.after", async ({ directories, outputMode }) => {
    if (outputMode !== "fs") return;
    await designMedia.writeAll(directories.output, (message) => console.log(`[designs] ${message}`));
  });

  // Mapa do site para o Google, com as páginas que acabaram de ser geradas
  eleventyConfig.on("eleventy.after", async ({ directories, outputMode, results }) => {
    if (outputMode !== "fs") return;
    await fs.writeFile(path.join(directories.output, "sitemap.xml"), sitemap(results, site.url));
  });

  // Fonte dos títulos, do npm para o próprio site (usada em base.css)
  const font = "node_modules/@fontsource/space-grotesk";
  eleventyConfig.addPassthroughCopy({
    [`${font}/files/space-grotesk-latin-{500,700}-normal.woff2`]: "assets/fonts",
    [`${font}/LICENSE`]: "assets/fonts/space-grotesk-LICENSE.txt",
  });

  return {
    pathPrefix: "/",
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
