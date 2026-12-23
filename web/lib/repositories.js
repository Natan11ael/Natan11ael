/**
 * Acesso aos repositórios que o site mostra. Quem usa não precisa saber de onde
 * cada um vem:
 *
 *   público   direto do GitHub
 *   privado   da API do GitHub, com o token PRIVATE_REPOS_TOKEN
 *   qualquer  da pasta clonada neste computador, no "npm start"
 *
 * Um privado só é procurado se estiver no projects.json com "private": true.
 * Os demais nunca são lidos nem citados: os avisos do deploy são públicos.
 */
const fs = require("node:fs/promises");
const path = require("node:path");
const github = require("./github-api");
const localRepos = require("./local-repos");
const { privateNames } = require("./github-projects");

const CACHE = path.join(__dirname, "..", ".cache", "repos");

// No máximo 8 downloads por vez, para o GitHub não recusar
const lanes = Array.from({ length: 8 }, () => Promise.resolve());
let turn = 0;
const inLine = (task) => {
  const lane = (turn += 1) % lanes.length;
  return (lanes[lane] = lanes[lane].then(task, task));
};

const saved = new Map(); // cada arquivo é copiado uma vez por execução

/**
 * user         conta do GitHub
 * list         itens do projects.json
 * localPublic  true usa a pasta local também para os públicos
 */
function openRepositories({ user, list, localPublic = false }) {
  const { GITHUB_TOKEN: publicToken, PRIVATE_REPOS_TOKEN: privateToken } = process.env;
  const tokenOf = (repo) => (repo.private ? privateToken : publicToken);

  const folders = new Map();
  const folder = (repo) => {
    if (!localRepos.active() || !(repo.private || localPublic)) return null;
    if (!folders.has(repo.name)) folders.set(repo.name, localRepos.find(repo.name));
    return folders.get(repo.name);
  };

  async function findPrivate(name) {
    const local = localRepos.active() ? localRepos.find(name) : null;
    if (local) return { name, full_name: `${user}/${name}`, private: true, fork: false, pushed_at: await local.updated() };
    return privateToken ? github.findRepo(user, name, privateToken) : null;
  }

  return {
    /** Todos os públicos e, depois deles, os privados da lista que deu para ler. */
    async listRepos() {
      const repos = await github.listRepos(user, publicToken);
      const known = new Set(repos.map(({ name }) => name.toLowerCase()));
      const hidden = await Promise.all(privateNames(list).filter((name) => !known.has(name.toLowerCase())).map(findPrivate));
      return [...repos, ...hidden.filter(Boolean)];
    },

    listFiles(repo) {
      const local = folder(repo);
      return local ? local.listFiles() : github.listFiles(repo, tokenOf(repo));
    },

    readFile(repo, file) {
      const local = folder(repo);
      return local ? local.readFile(file) : github.readFile(repo, file, tokenOf(repo));
    },

    /** O arquivo na pasta local, ou null se o repositório não estiver neste computador. */
    localPath: (repo, file) => folder(repo)?.path(file) ?? null,

    /** Cópia de um arquivo do repositório em .cache/repos/. Devolve o caminho dela. */
    copy(repo, file) {
      const target = path.join(CACHE, repo.name, ...file.split("/"));
      if (!saved.has(target)) {
        const save = async () => {
          const local = folder(repo)?.path(file);
          const content = local ? await fs.readFile(local) : await github.download(repo, file, tokenOf(repo));
          await fs.mkdir(path.dirname(target), { recursive: true });
          await fs.writeFile(target, content);
          return target;
        };
        saved.set(target, inLine(save));
      }
      return saved.get(target);
    },
  };
}

module.exports = { openRepositories };
