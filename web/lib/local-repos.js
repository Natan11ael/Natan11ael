/**
 * Assets dos repositórios clonados neste computador, para ver no "npm start" o
 * que ainda não foi enviado ao GitHub.
 *
 * O site procura cada repositório numa pasta irmã deste, com o mesmo nome ou
 * clonada dele:
 *
 *   GitHub/
 *   ├── Natan11ael/   (este repositório)
 *   ├── Motif/        assets/config.json daqui vale mais que o do GitHub
 *   └── SinAI/        clone de MyAI: vale pelo endereço em .git/config
 *
 * Só no "npm start" (ou com LOCAL_ASSETS=1). O site publicado e o GitHub
 * Actions leem sempre o GitHub.
 */
const { execFile } = require("node:child_process");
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

/** Nome do repositório de onde a pasta foi clonada, em minúsculas. */
function originOf(root) {
  try {
    const config = fs.readFileSync(path.join(root, ".git", "config"), "utf8");
    return /^\s*url\s*=\s*\S*\/([^/\s]+?)(?:\.git)?\s*$/m.exec(config)?.[1].toLowerCase();
  } catch {
    return undefined;
  }
}

/** Pasta do repositório: a que tem o nome dele ou, sem ela, a que foi clonada dele. */
function rootOf(name, projects) {
  const ready = (root) => fs.existsSync(path.join(root, CONFIG));
  const same = path.join(projects, name);
  if (ready(same)) return same;
  return fs.readdirSync(projects).map((entry) => path.join(projects, entry)).find((root) => ready(root) && originOf(root) === name.toLowerCase());
}

/** Pasta local do repositório: { path(file), listFiles(), readFile(file), updated() }, ou null se não houver. */
function find(name, projects = PROJECTS) {
  const root = rootOf(name, projects);
  if (!root) return null;
  const full = (file) => path.join(root, ...file.split("/"));
  return {
    path: full,
    /** Data do último commit; sem git, a do config.json. */
    updated: () =>
      new Promise((resolve) =>
        execFile("git", ["-C", root, "log", "-1", "--format=%cI"], (error, date) =>
          resolve((!error && date.trim()) || fs.statSync(full(CONFIG)).mtime.toISOString()),
        ),
      ),
    listFiles: async () => walk(root, FOLDER),
    readFile: (file) =>
      fs.promises.readFile(full(file), "utf8").catch((error) => (error.code === "ENOENT" ? null : Promise.reject(error))),
  };
}

module.exports = { active, find };
