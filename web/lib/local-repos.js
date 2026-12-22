/**
 * Assets dos repositórios clonados neste computador, para ver no "npm start" o
 * que ainda não foi enviado ao GitHub.
 *
 * O site procura cada repositório numa pasta irmã deste, com o mesmo nome:
 *
 *   GitHub/
 *   ├── Natan11ael/   (este repositório)
 *   └── Motif/        assets/config.json daqui vale mais que o do GitHub
 *
 * Só no "npm start" (ou com LOCAL_ASSETS=1). O site publicado e o GitHub
 * Actions leem sempre o GitHub.
 */
const fs = require("node:fs");
const path = require("node:path");
const { CONFIG, FOLDER } = require("./github-designs");

const PROJECTS = path.join(__dirname, "..", "..", "..");

const active = () =>
  !process.env.CI && (process.env.LOCAL_ASSETS === "1" || ["serve", "watch"].includes(process.env.ELEVENTY_RUN_MODE));

/** Todos os arquivos da pasta, com "/" como no GitHub. */
function walk(root, folder) {
  return fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const file = `${folder}/${entry.name}`;
    return entry.isDirectory() ? walk(root, file) : entry.isFile() ? [file] : [];
  });
}

/** Pasta local do repositório: { path(file), listFiles(), readFile(file) }, ou null se não houver. */
function find(name, projects = PROJECTS) {
  const root = path.join(projects, name);
  const full = (file) => path.join(root, ...file.split("/"));
  if (!fs.existsSync(full(CONFIG))) return null;
  return {
    path: full,
    listFiles: async () => walk(root, FOLDER),
    readFile: (file) =>
      fs.promises.readFile(full(file), "utf8").catch((error) => (error.code === "ENOENT" ? null : Promise.reject(error))),
  };
}

module.exports = { active, find };
