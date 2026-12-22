/**
 * Shortcodes dos templates.
 *
 * {% icon "fa:brands/github" %}        ícone do Font Awesome Free
 * {% icon "dev:react/react-original" %} ícone do Devicon
 *
 * Os SVGs são lidos dos pacotes npm no build e embutidos no HTML: nenhum CSS
 * ou fonte de ícones é baixado pelo visitante. O ícone herda a cor do texto
 * (currentColor) e o tamanho da fonte (1em).
 *
 * Créditos: Font Awesome Free (CC BY 4.0) e Devicon (MIT).
 *
 * {% drawing "planet" %}               desenho do site (lib/drawings.js)
 */
const fs = require("node:fs");
const path = require("node:path");
const { drawing } = require("../lib/drawings");

const SOURCES = {
  fa: "node_modules/@fortawesome/fontawesome-free/svgs",
  dev: "node_modules/devicon/icons",
};

const cache = new Map();

function loadIcon(ref) {
  if (cache.has(ref)) return cache.get(ref);

  const [set, name] = ref.split(":");
  if (!SOURCES[set] || !name) {
    throw new Error(`icon: referência inválida "${ref}" (use "fa:..." ou "dev:...")`);
  }

  const file = path.join(__dirname, "..", SOURCES[set], `${name}.svg`);
  if (!fs.existsSync(file)) {
    throw new Error(`icon: arquivo não encontrado para "${ref}" (${file})`);
  }

  const svg = fs
    .readFileSync(file, "utf8")
    .replace(/<!--[\s\S]*?-->/g, "") // remove comentários de licença (crédito no README/rodapé)
    .replace(/\sfill="(?!none)[^"]*"/g, "") // cor única: herda currentColor
    .replace(
      "<svg",
      '<svg class="icon" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"',
    )
    .trim();

  cache.set(ref, svg);
  return svg;
}

module.exports = function (eleventyConfig) {
  eleventyConfig.addShortcode("icon", loadIcon);
  eleventyConfig.addShortcode("drawing", drawing);

  // Ano atual (rodapé): {% year %}
  eleventyConfig.addShortcode("year", () => String(new Date().getFullYear()));
};
