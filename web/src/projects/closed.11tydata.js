// Os mesmos dados de github.njk, só com os projetos privados, e o design deles.
const { eleventyComputed } = require("./github.11tydata.js");

module.exports = {
  pagination: { before: (projects) => projects.filter(({ closed }) => closed) },
  eleventyComputed: {
    ...eleventyComputed,
    design: ({ project, githubDesigns = [] }) =>
      project && githubDesigns.find(({ slug, lang }) => slug === project.slug && lang === project.lang),
  },
};
