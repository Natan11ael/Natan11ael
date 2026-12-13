/**
 * Arquivos dos designs que o site precisa servir ele mesmo, em
 * /assets/designs/<projeto>/: os vídeos e, na prévia local, todos os arquivos.
 *
 * As imagens do GitHub não passam por aqui: o plugin de imagens baixa e
 * otimiza cada <img> no build. Assim quem visita o site só fala com o próprio
 * site, como diz a política de privacidade.
 *
 * Os dados (src/_data/githubDesigns.js) registram o que precisam com add(); o
 * evento eleventy.after (eleventy.config.js) grava tudo com writeAll().
 */
const fs = require("node:fs/promises");
const path = require("node:path");

const MAX_BYTES = 80 * 1024 * 1024; // vídeo maior que isso deixa o site pesado demais
const jobs = new Map(); // endereço no site -> origem (link https ou arquivo local)

/** Começa uma lista nova a cada leitura dos dados (o servidor local relê ao salvar). */
const reset = () => jobs.clear();

/** Registra um arquivo e devolve o endereço dele no site. */
function add(origin, url) {
  jobs.set(url, origin);
  return url;
}

async function sameSize(file, size) {
  const stat = await fs.stat(file).catch(() => null);
  return stat?.size === size;
}

/** Grava os arquivos registrados dentro da pasta final do site. */
async function writeAll(outputDir, log = () => {}) {
  const { default: Fetch } = await import("@11ty/eleventy-fetch");
  await Promise.all(
    [...jobs].map(async ([url, origin]) => {
      const target = path.join(outputDir, ...url.split("/").filter(Boolean).map(decodeURIComponent));
      await fs.mkdir(path.dirname(target), { recursive: true });
      if (/^https:\/\//.test(origin)) {
        // Cache de 1 dia em .cache/: o site é refeito a cada 3 horas
        const buffer = await Fetch(origin, { duration: "1d", type: "buffer" });
        if (buffer.length > MAX_BYTES) {
          log(`${url}: ${Math.round(buffer.length / 1048576)} MB, maior que o limite; ficou de fora`);
          return;
        }
        if (!(await sameSize(target, buffer.length))) await fs.writeFile(target, buffer);
      } else {
        const { size } = await fs.stat(origin);
        if (!(await sameSize(target, size))) await fs.copyFile(origin, target);
      }
    }),
  );
  if (jobs.size) log(`${jobs.size} arquivo(s) de design no site`);
}

module.exports = { reset, add, writeAll };
