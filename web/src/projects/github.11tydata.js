// Dados de cada página gerada por github.njk, no mesmo formato dos projetos
// manuais, para o card e o carrossel não precisarem saber a origem.
const field = (name) => (data) => data.project?.[name];

module.exports = {
  eleventyComputed: {
    lang: field("lang"),
    title: field("title"),
    description: field("description"),
    type: field("type"),
    image: field("image"),
    featured: field("featured"),
    updated: field("updated"),
  },
};
