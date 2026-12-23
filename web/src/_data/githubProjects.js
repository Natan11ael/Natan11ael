/**
 * {{ githubProjects }} — projetos do GitHub escolhidos no projects.json, na raiz
 * deste repositório. As regras estão em lib/github-projects.js.
 */
const fs = require("node:fs");
const path = require("node:path");
const { listRepos, listFiles, readFile } = require("../../lib/github-api");
const { collectProjects, parseList, LIST } = require("../../lib/github-projects");
const site = require("./site.json");

const file = path.join(__dirname, "..", "..", "..", LIST);

module.exports = async function () {
  const log = (message) => console.log(`[projetos] ${message}`);
  const token = process.env.GITHUB_TOKEN;
  try {
    const projects = await collectProjects({
      list: parseList(fs.readFileSync(file, "utf8")),
      listRepos: () => listRepos(site.githubUser, token),
      listFiles: (repo) => listFiles(repo, token),
      readFile,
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
