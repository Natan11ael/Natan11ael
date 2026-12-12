/**
 * Filtros dos templates Nunjucks: {{ valor | nomeDoFiltro(args) }}
 */
module.exports = function (eleventyConfig) {
  // Texto curto e limpo (sem HTML) para a prévia dos cards.
  eleventyConfig.addFilter("excerpt", (content, length = 140) => {
    const text = String(content ?? "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return text.length > length ? `${text.slice(0, length).trim()}…` : text;
  });

  // Data legível no card/post. Ex.: "Aug 1, 2026"
  eleventyConfig.addFilter("readableDate", (date) =>
    new Date(date).toLocaleDateString("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
  );

  // Data no formato ISO para o atributo datetime de <time>.
  eleventyConfig.addFilter("isoDate", (date) =>
    new Date(date).toISOString().slice(0, 10),
  );

  // Destaques: primeiro os itens com `featured: true` no front matter,
  // depois os mais recentes, até completar `limit`.
  eleventyConfig.addFilter("featured", (items = [], limit = 3) => {
    const flagged = items.filter((item) => item.data.featured);
    const others = items.filter((item) => !item.data.featured);
    return [...flagged, ...others].slice(0, limit);
  });

  // Número com dois dígitos para os índices de seção ("01", "02"...).
  eleventyConfig.addFilter("pad", (n, size = 2) => String(n).padStart(size, "0"));
};
