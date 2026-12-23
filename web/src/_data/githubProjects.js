/**
 * {{ githubProjects }} — projetos do GitHub escolhidos no projects.json, na raiz
 * deste repositório. As regras estão em lib/github-projects.js.
 */
const fs = require("node:fs");
const path = require("node:path");
const media = require("../../lib/design-media");
const { rawUrl } = require("../../lib/github-api");
const { collectProjects, parseList, LIST } = require("../../lib/github-projects");
const { openRepositories } = require("../../lib/repositories");
const site = require("./site.json");

const file = path.join(__dirname, "..", "..", "..", LIST);

module.exports = async function () {
  const log = (message) => console.log(`[projetos] ${message}`);
  try {
    const list = parseList(fs.readFileSync(file, "utf8"));
    const { listRepos, listFiles, readFile, copy } = openRepositories({ user: site.githubUser, list });
    const projects = await collectProjects({
      list,
      listRepos,
      listFiles,
      readFile,
      // A capa de um privado não tem endereço público: o site usa uma cópia
      image: async (repo, path) => (repo.private ? media.optimized(await copy(repo, path)) : rawUrl(repo, path)),
      languages: site.languages,
      log,
    });
    log(`${projects.length / site.languages.length} autorizado(s) a aparecer`);
    return projects;
  } catch (error) {
    // No deploy, falhar mantém no ar a última versão boa, em vez de publicar
    // o site sem os projetos. Em casa (sem internet, lista com erro), só avisa.
    if (process.env.CI) throw error;
    log(`seguindo sem os projetos: ${error.message}`);
    return [];
  }
};
