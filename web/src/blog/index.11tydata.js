// Blog sem nenhum artigo no idioma fica fora do Google: página vazia conta
// contra o site. Volta sozinho com o primeiro artigo.
module.exports = {
  eleventyComputed: {
    noindex: ({ collections, lang }) => !(collections?.posts ?? []).some((post) => post.data.lang === lang),
  },
};
