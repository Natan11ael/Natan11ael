/**
 * Coleções de conteúdo. Cada coleção lê uma pasta de Markdown
 * explicitamente (não depende de tags) e ordena do mais novo ao mais antigo.
 *
 *   collections.posts     -> src/blog/posts/*.md
 *   collections.projects  -> src/projects/posts/*.md
 */
const byNewest = (a, b) => b.date - a.date;

module.exports = function (eleventyConfig) {
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/posts/*.md").sort(byNewest),
  );

  eleventyConfig.addCollection("projects", (api) =>
    api.getFilteredByGlob("src/projects/posts/*.md").sort(byNewest),
  );
};
