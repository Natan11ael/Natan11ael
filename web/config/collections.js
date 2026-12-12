/**
 * Coleções de conteúdo. Cada coleção lê uma pasta de Markdown
 * explicitamente (não depende de tags) e ordena do mais novo ao mais antigo.
 *
 *   collections.posts     -> src/blog/posts/*.md
 *   collections.projects  -> projetos do GitHub (src/projects/github.njk)
 *                            e depois os manuais (src/projects/posts/*.md)
 */
const byNewest = (a, b) => b.date - a.date;

module.exports = function (eleventyConfig) {
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/posts/*.md").filter((item) => item.url).sort(byNewest),
  );

  eleventyConfig.addCollection("projects", (api) => [
    ...api.getFilteredByGlob("src/projects/github.njk").sort((a, b) => b.data.updated - a.data.updated),
    ...api.getFilteredByGlob("src/projects/posts/*.md").filter((item) => item.url).sort(byNewest),
  ]);
};
