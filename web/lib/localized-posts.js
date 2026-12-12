/**
 * Dados comuns às pastas de Markdown (artigos e projetos manuais): cada
 * arquivo vira uma página por idioma. Com `onlyLang: pt` no front matter, ele
 * só existe em português.
 *
 * isReplaced(data) -> true para não publicar o arquivo.
 */
const localUrl = require("./local-url");

module.exports = ({ section, backLabel, isReplaced = () => false }) => ({
  layout: "layouts/post.njk",
  backUrl: section,
  backLabel,
  pagination: {
    data: "site.languages",
    size: 1,
    alias: "lang",
    addAllPagesToCollections: true,
    // Filtrar aqui, e não com permalink false por idioma: no Eleventy, um
    // false em qualquer página da paginação impede de gravar todas.
    before: (languages, { onlyLang }) =>
      onlyLang ? languages.filter((lang) => lang === onlyLang) : languages,
  },

  eleventyComputed: {
    permalink: (data) =>
      isReplaced(data) ? false : localUrl(`${section}${data.page.fileSlug}/`, data.lang),
  },
});
