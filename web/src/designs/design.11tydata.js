// Dados de cada página gerada por design.njk. title/description alimentam a
// aba do navegador e as prévias de compartilhamento; projectUrl liga o design
// à página do mesmo repositório em Projetos, quando ele também aparece lá.
const localUrl = require("../../lib/local-url");

const field = (name) => (data) => data.design?.[name];

module.exports = {
  eleventyComputed: {
    lang: field("lang"),
    title: field("title"),
    seoTitle: ({ design }) => design && `${design.title} · Designs`,
    description: field("summary"),
    updated: field("updated"),
    featured: field("featured"),
    projectUrl: (data) => {
      const { design, githubProjects = [] } = data;
      const project = design && githubProjects.find((item) => item.lang === design.lang && item.slug === design.slug);
      return project ? localUrl(`/projects/${project.slug}/`, project.lang) : null;
    },
  },
};
