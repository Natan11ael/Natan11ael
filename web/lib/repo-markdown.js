/**
 * Transforma o Markdown de um repositório (README, docs) em HTML seguro para
 * o site.
 *
 * - Nada do texto roda no site: scripts, estilos, iframes e formulários saem.
 * - Link para outro arquivo da documentação vai para a página dele no site;
 *   para qualquer outro arquivo, vai para o GitHub.
 * - Imagens do próprio repositório aparecem. Imagens de outros sites (selos,
 *   contadores) saem, porque receberiam o IP de quem visita.
 */
const path = require("node:path").posix;
const MarkdownIt = require("markdown-it");
const sanitizeHtml = require("sanitize-html");
const { rawUrl, blobUrl } = require("./github-api");
const { slugify, unique } = require("./slugify");

const markdown = new MarkdownIt({ html: true, linkify: true });

const IMAGE_HOSTS = /^https:\/\/(raw\.githubusercontent\.com|user-images\.githubusercontent\.com|github\.com\/user-attachments)\//;

const decode = (text) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

const plainText = (inline) =>
  (inline?.children ?? [])
    .filter(({ type }) => type === "text" || type === "code_inline" || type === "softbreak")
    .map(({ type, content }) => (type === "softbreak" ? " " : content))
    .join("")
    .trim();

// Mesma regra do GitHub, para os índices escritos à mão ("#instalação") funcionarem.
const headingId = (text) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");

const shorten = (text, max = 180) =>
  text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;

/**
 * text   Markdown
 * repo   repositório (formato da API do GitHub)
 * file   caminho do arquivo no repositório (para resolver links relativos)
 * files  Set com os arquivos do repositório
 * pages  Map caminho -> endereço no site, para os arquivos que viraram página
 * name   nome do projeto: um título igual a ele no começo do texto é removido
 *
 * Devolve { title, summary, html }: título inicial, primeiro parágrafo e texto.
 */
function renderMarkdown(text, { repo, file, files = new Set(), pages = new Map(), name = repo.name }) {
  const tokens = markdown.parse(text, {});

  // "# Título" no começo vira o título da página, e não parte do texto
  let title = null;
  if (tokens[0]?.type === "heading_open" && tokens[0].tag === "h1") {
    title = plainText(tokens[1]) || null;
    tokens.splice(0, 3);
  }

  const ids = new Set();
  let summary = "";
  tokens.forEach((token, index) => {
    if (token.type === "heading_open") {
      token.attrSet("id", `sec-${unique(headingId(plainText(tokens[index + 1])), ids)}`);
    }
    if (token.type === "paragraph_open" && token.level === 0 && !summary) {
      const paragraph = plainText(tokens[index + 1]);
      if (paragraph.length >= 25) summary = shorten(paragraph); // pula rótulos, como "**Descrição**"
    }
    // Lista de tarefas: "- [x] feito"
    if (token.type === "inline" && tokens[index - 2]?.type === "list_item_open" && token.children[0]) {
      token.children[0].content = token.children[0].content
        .replace(/^\[ \]\s/, "☐ ")
        .replace(/^\[x\]\s/i, "☑ ");
    }
  });

  const inRepo = (target) => {
    const clean = decode(target);
    return path.normalize(clean.startsWith("/") ? clean.slice(1) : path.join(path.dirname(file), clean));
  };

  const linkUrl = (href = "") => {
    if (/^(https?:|mailto:)/i.test(href)) return href;
    if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return null;
    const [target, hash = ""] = href.split("#");
    const anchor = decode(hash).toLowerCase();
    if (!target) return ids.has(anchor) ? `#sec-${anchor}` : `${blobUrl(repo, file)}#${hash}`;

    const found = inRepo(target.split("?")[0]).replace(/\/$/, "");
    if (found.startsWith("..")) return repo.html_url;
    if (pages.has(found)) return pages.get(found) + (hash && `#sec-${anchor}`);
    return blobUrl(repo, found) + (hash && `#${hash}`);
  };

  const imageUrl = (src = "") => {
    if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(src)) {
      const direct = src.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\//, "https://raw.githubusercontent.com/$1/");
      return IMAGE_HOSTS.test(direct) ? direct : null;
    }
    const found = inRepo(src.split(/[?#]/)[0]);
    return files.has(found) ? rawUrl(repo, found) : null;
  };

  const heading = (level) => (tagName, attribs) => ({
    tagName: `h${level}`,
    attribs: attribs.id?.startsWith("sec-") ? { id: attribs.id } : {},
  });

  const html = sanitizeHtml(markdown.renderer.render(tokens, markdown.options, {}), {
    allowedTags: [
      "h2", "h3", "h4", "h5", "h6", "p", "div", "br", "hr", "a", "img", "ul", "ol", "li", "dl", "dt", "dd",
      "blockquote", "pre", "code", "kbd", "strong", "em", "b", "i", "s", "del", "sub", "sup",
      "table", "thead", "tbody", "tr", "th", "td", "details", "summary",
    ],
    allowedAttributes: {
      "h2": ["id"], "h3": ["id"], "h4": ["id"], "h5": ["id"], "h6": ["id"],
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "eleventy:optional"],
      code: ["class"],
      ol: ["start"],
      th: ["style"], td: ["style"],
      p: ["align"], div: ["align"],
      details: ["open"],
    },
    allowedClasses: { code: ["language-*"] },
    allowedStyles: { "*": { "text-align": [/^(left|center|right)$/] } },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      h1: heading(2), h2: heading(2), h3: heading(3), h4: heading(4), h5: heading(5), h6: heading(6),
      a: (tagName, { href }) => {
        const url = linkUrl(href);
        if (!url) return { tagName, attribs: {} };
        const external = /^https?:/i.test(url);
        return { tagName, attribs: { href: url, ...(external && { target: "_blank", rel: "noopener nofollow" }) } };
      },
      img: (tagName, { src, alt = "", width }) => {
        const url = imageUrl(src);
        if (!url) return { tagName, attribs: {} };
        // O site guarda uma cópia da imagem (eleventy.config.js). Se não conseguir,
        // "optional" deixa só o texto alternativo, sem endereço de fora.
        const attribs = { src: url, alt, "eleventy:optional": "" };
        if (/^\d+$/.test(width)) attribs.width = width;
        return { tagName, attribs };
      },
    },
    // Remove imagens recusadas e o link ou parágrafo que ficou vazio por causa delas
    exclusiveFilter: ({ tag, attribs, text: content, mediaChildren }) =>
      (tag === "img" && !attribs.src) || (["a", "p", "div"].includes(tag) && !content.trim() && !mediaChildren.length),
  });

  // <h1 align="center">Nome do projeto</h1>, escrito em HTML no começo do texto
  const withoutName = html.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/, (all, inner, offset) => {
    const isFirst = !html.slice(0, offset).replace(/<[^>]+>/g, "").trim();
    return isFirst && slugify(inner.replace(/<[^>]+>/g, "")) === slugify(name) ? "" : all;
  });

  return { title, summary, html: withoutName.trim() };
}

module.exports = { renderMarkdown };
