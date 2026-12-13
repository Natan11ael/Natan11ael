/**
 * Configuração do Eleventy (gerador do site estático).
 *
 * O site é publicado em https://natan11ael.github.io/Natan11ael/ — por isso
 * todo link absoluto ("/assets/...", "/blog/") recebe o prefixo /Natan11ael/
 * no build (pathPrefix + HtmlBasePlugin). Nos templates, escreva os links
 * sempre a partir da raiz ("/projects/"), nunca com o prefixo.
 *
 * Organização:
 *   config/collections.js  coleções (posts do blog, projetos)
 *   config/filters.js      filtros usados nos templates ({{ x | filtro }})
 *   config/shortcodes.js   shortcodes ({% icon "fa:brands/github" %})
 */
const collections = require("./config/collections");
const filters = require("./config/filters");
const shortcodes = require("./config/shortcodes");
const designMedia = require("./lib/design-media");

module.exports = async function (eleventyConfig) {
  const { HtmlBasePlugin } = await import("@11ty/eleventy");
  const { eleventyImageTransformPlugin } = await import("@11ty/eleventy-img");

  // Prefixa href/src absolutos com pathPrefix (/assets/x -> /Natan11ael/assets/x)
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

  // Arquivos copiados como estão para o site final
  eleventyConfig.addPassthroughCopy("src/assets");

  // Vídeos dos designs (e arquivos da prévia local) vão junto com o site:
  // lib/design-media.js. Fica de fora só quando o build não grava arquivos.
  eleventyConfig.on("eleventy.after", async ({ directories, outputMode }) => {
    if (outputMode !== "fs") return;
    await designMedia.writeAll(directories.output, (message) => console.log(`[designs] ${message}`));
  });

  // Fonte dos títulos, do npm para o próprio site (usada em base.css)
  const font = "node_modules/@fontsource/space-grotesk";
  eleventyConfig.addPassthroughCopy({
    [`${font}/files/space-grotesk-latin-{500,700}-normal.woff2`]: "assets/fonts",
    [`${font}/LICENSE`]: "assets/fonts/space-grotesk-LICENSE.txt",
  });

  return {
    pathPrefix: "/Natan11ael/",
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
