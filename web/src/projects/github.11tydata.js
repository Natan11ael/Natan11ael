// Dados de cada página gerada por github.njk, no mesmo formato dos projetos
// manuais, para o card e o carrossel não precisarem saber a origem.
const localUrl = require("../../lib/local-url");

const field = (name) => (data) => data.project?.[name];

module.exports = {
  // Projeto privado tem página própria: closed.njk
  pagination: { before: (projects) => projects.filter(({ closed }) => !closed) },
  eleventyComputed: {
    lang: field("lang"),
    title: field("title"),
    description: field("description"),
    type: field("type"),
    image: field("image"),
    featured: field("featured"),
    updated: field("updated"),
    // Liga o projeto à página dos assets dele, quando eles também aparecem
    designUrl: ({ project, githubDesigns = [] }) =>
      project && githubDesigns.some(({ slug, lang }) => slug === project.slug && lang === project.lang)
        ? localUrl(`/designs/${project.slug}/`, project.lang)
        : null,
  },
};
