/**
 * Filtros dos templates Nunjucks: {{ valor | nomeDoFiltro(args) }}
 */
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const localized = require("../lib/localized");
const localUrl = require("../lib/local-url");

const dateLocale = (lang) => (lang === "pt" ? "pt-BR" : "en-US");

module.exports = function (eleventyConfig) {
  // Versão do arquivo na URL: "/assets/css/base.css" -> "/assets/css/base.css?v=1a2b3c4d".
  // O GitHub Pages deixa CSS/JS em cache por 10 min; sem isso, quem voltou ao
  // site logo após um deploy recebia o HTML novo com o CSS antigo (página quebrada).
  // O hash muda só quando o conteúdo do arquivo muda.
  eleventyConfig.addFilter("bust", (url) => {
    const file = path.join(__dirname, "..", "src", url);
    try {
      const hash = crypto.createHash("md5").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
      return `${url}?v=${hash}`;
    } catch {
      return url;
    }
  });

  // Texto no idioma da página: {{ service.title | t(lang) }}
  eleventyConfig.addFilter("t", localized);

  // Link no idioma da página: {{ "/projects/" | localUrl(lang) }}
  eleventyConfig.addFilter("localUrl", localUrl);

  // Só os itens no idioma da página: {{ collections.posts | ofLang(lang) }}
  eleventyConfig.addFilter("ofLang", (items = [], lang) =>
    items.filter((item) => (item.data ?? item).lang === lang),
  );

  // Link do WhatsApp com a mensagem pronta no idioma da página.
  eleventyConfig.addFilter(
    "whatsappUrl",
    ({ number, message }, lang) =>
      `https://wa.me/${number}?text=${encodeURIComponent(localized(message, lang))}`,
  );

  // Texto curto e limpo (sem HTML) para a prévia dos cards.
  eleventyConfig.addFilter("excerpt", (content, length = 140) => {
    const text = String(content ?? "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return text.length > length ? `${text.slice(0, length).trim()}…` : text;
  });

  // Data legível no card/post. Ex.: "Aug 1, 2026" ou "1 de ago. de 2026"
  eleventyConfig.addFilter("readableDate", (date, lang) =>
    new Date(date).toLocaleDateString(dateLocale(lang), {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
  );

  // Mês e ano no idioma da página. Ex.: "Nov 2025" ou "nov. de 2025"
  eleventyConfig.addFilter("monthYear", (date, lang) =>
    new Date(date).toLocaleDateString(dateLocale(lang), {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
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

  // Parte de uma lista: {{ items | part(1) }} tira o primeiro, {{ items | part(0, 4) }} fica com quatro
  eleventyConfig.addFilter("part", (items = [], start, end) => items.slice(start, end));
};
