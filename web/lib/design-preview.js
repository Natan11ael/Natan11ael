/**
 * Prévia local dos designs: mostra como um projeto vai aparecer na galeria
 * antes de publicar qualquer coisa no repositório dele.
 *
 * O arquivo design-preview/previa.json liga um nome de repositório a uma pasta
 * deste computador (caminho relativo a design-preview/):
 *
 *   { "Motif": "motif", "Natan11ael": "../.." }
 *
 * Nessa pasta, o site lê o portfolio.json e os arquivos como se fossem os do
 * GitHub. O repositório nem precisa existir. Vale só no "npm start" (ou com
 * DESIGN_PREVIEW=1): o site publicado nunca usa a prévia, e o GitHub Actions
 * também não.
 */
const fs = require("node:fs");
const path = require("node:path");

const FOLDER = path.join(__dirname, "..", "design-preview");
const LIST = path.join(FOLDER, "previa.json");
const SKIP = new Set(["node_modules", "_site"]); // pastas que começam com "." também ficam de fora

const active = () =>
  !process.env.CI && (process.env.DESIGN_PREVIEW === "1" || ["serve", "watch"].includes(process.env.ELEVENTY_RUN_MODE));

/** Todos os arquivos da pasta, com "/" como no GitHub. */
function walk(root, folder = "") {
  return fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".") || SKIP.has(entry.name)) return [];
    const file = folder ? `${folder}/${entry.name}` : entry.name;
    return entry.isDirectory() ? walk(root, file) : entry.isFile() ? [file] : [];
  });
}

/** Map nome do repositório -> { path(file), listFiles(), readFile(file) }. Vazio fora da prévia. */
function load(log = () => {}) {
  const sources = new Map();
  if (!active() || !fs.existsSync(LIST)) return sources;

  for (const [name, folder] of Object.entries(JSON.parse(fs.readFileSync(LIST, "utf8")))) {
    const root = path.resolve(FOLDER, String(folder));
    if (!fs.existsSync(root)) {
      log(`prévia de ${name}: a pasta ${root} não existe`);
      continue;
    }
    const full = (file) => path.join(root, ...file.split("/"));
    let files;
    sources.set(name, {
      path: full,
      listFiles: async () => (files ??= walk(root)),
      readFile: (file) =>
        fs.promises.readFile(full(file), "utf8").catch((error) => (error.code === "ENOENT" ? null : Promise.reject(error))),
    });
  }
  return sources;
}

/** Junta à lista do GitHub os repositórios da prévia que ainda não existem lá. */
function withPreviews(repos, sources, user) {
  const known = new Set(repos.map((repo) => repo.name));
  const missing = [...sources.keys()].filter((name) => !known.has(name));
  return [
    ...repos,
    ...missing.map((name) => ({
      name,
      full_name: `${user}/${name}`,
      html_url: null,
      description: "",
      pushed_at: new Date().toISOString(),
      private: false,
      fork: false,
      topics: [],
    })),
  ];
}

module.exports = { load, withPreviews };
