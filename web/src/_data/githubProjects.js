/**
 * {{ githubProjects }} — projetos do GitHub que autorizaram aparecer no site.
 * As regras estão em lib/github-projects.js.
 */
const { listRepos, listFiles, readFile } = require("../../lib/github-api");
const { collectProjects } = require("../../lib/github-projects");
const site = require("./site.json");

module.exports = async function () {
  const log = (message) => console.log(`[projetos] ${message}`);
  const token = process.env.GITHUB_TOKEN;
  try {
    const projects = await collectProjects({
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
    // o site sem os projetos. Em casa (ex.: sem internet), só avisa.
    if (process.env.CI) throw error;
    log(`GitHub indisponível, seguindo sem os projetos: ${error.message}`);
    return [];
  }
};
