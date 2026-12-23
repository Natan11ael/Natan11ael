/**
 * Coleções de conteúdo. Cada coleção lê uma pasta de Markdown
 * explicitamente (não depende de tags) e ordena do mais novo ao mais antigo.
 *
 *   collections.posts     -> src/blog/posts/*.md
 *   collections.projects  -> projetos do GitHub (src/projects/github.njk e
 *                            closed.njk), na ordem do projects.json, e depois
 *                            os manuais (src/projects/posts/*.md)
 *   collections.designs   -> designs do GitHub (src/designs/design.njk)
 *
 * Com `draft: true` no front matter, o arquivo é um rascunho: não vira página
 * nem entra em nenhuma lista.
 */
const byNewest = (a, b) => b.date - a.date;

module.exports = function (eleventyConfig) {
  eleventyConfig.addPreprocessor("drafts", "md", (data) => (data.draft ? false : undefined));

  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/posts/*.md").filter((item) => item.url).sort(byNewest),
  );

  // Designs: uma página por repositório autorizado (src/designs/design.njk)
  eleventyConfig.addCollection("designs", (api) =>
    api.getFilteredByGlob("src/designs/design.njk").sort((a, b) => b.data.updated - a.data.updated),
  );

  eleventyConfig.addCollection("projects", (api) => [
    ...api.getFilteredByGlob(["src/projects/github.njk", "src/projects/closed.njk"]).sort((a, b) => a.data.project.order - b.data.project.order),
    ...api.getFilteredByGlob("src/projects/posts/*.md").filter((item) => item.url).sort(byNewest),
  ]);
};
