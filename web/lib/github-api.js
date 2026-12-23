/**
 * Leitura dos repositórios no GitHub. Só busca dados; quem decide o que
 * aparece no site é lib/github-projects.js.
 */
const encodePath = (file) => file.split("/").map(encodeURIComponent).join("/");

/** Endereço direto de um arquivo do repositório (imagem, texto...). */
const rawUrl = (repo, file) =>
  `https://raw.githubusercontent.com/${repo.full_name}/${encodePath(repo.default_branch)}/${encodePath(file)}`;

/** Página do arquivo no GitHub. */
const blobUrl = (repo, file) =>
  `${repo.html_url}/blob/${encodePath(repo.default_branch)}/${encodePath(file)}`;

// API do GitHub, com cache de 1h em .cache/ (sem token são 60 consultas por hora).
async function api(path, token) {
  const { default: Fetch } = await import("@11ty/eleventy-fetch");
  const headers = { accept: "application/vnd.github+json", "user-agent": "eleventy-site" };
  if (token) headers.authorization = `Bearer ${token}`;
  return Fetch(`https://api.github.com${path}`, { duration: "1h", type: "json", fetchOptions: { headers } });
}

/** Todos os repositórios públicos do usuário. */
async function listRepos(user, token) {
  const repos = [];
  for (let page = 1; ; page += 1) {
    const batch = await api(`/users/${user}/repos?type=owner&per_page=100&page=${page}`, token);
    repos.push(...batch);
    if (batch.length < 100) return repos;
  }
}

/** Caminho de todos os arquivos da branch principal. */
async function listFiles(repo, token) {
  try {
    const { tree } = await api(
      `/repos/${repo.full_name}/git/trees/${encodeURIComponent(repo.default_branch)}?recursive=1`,
      token,
    );
    return tree.filter(({ type }) => type === "blob").map(({ path }) => path);
  } catch (error) {
    if (error.cause?.status === 409) return []; // repositório ainda vazio
    throw error;
  }
}

/** Um repositório privado, ou null se o token não tiver acesso a ele. */
async function findRepo(user, name, token) {
  try {
    return await api(`/repos/${user}/${encodeURIComponent(name)}`, token);
  } catch (error) {
    if (error.cause?.status === 404) return null;
    if (error.cause?.status === 401) throw new Error("o GitHub recusou o PRIVATE_REPOS_TOKEN: ele venceu ou foi apagado");
    throw error;
  }
}

/** Pede um arquivo. Só 404 significa "não existe" (null); outro erro interrompe. */
async function request(repo, file, token) {
  // O endereço direto só funciona nos públicos; o privado é lido pela API, com o token
  const response = repo.private
    ? await fetch(`https://api.github.com/repos/${repo.full_name}/contents/${encodePath(file)}?ref=${encodeURIComponent(repo.default_branch)}`, {
        headers: { accept: "application/vnd.github.raw+json", "user-agent": "eleventy-site", authorization: `Bearer ${token}` },
      })
    : await fetch(rawUrl(repo, file));
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${repo.name}/${file}: HTTP ${response.status}`);
  return response;
}

/** Texto de um arquivo, ou null se ele não existir. */
const readFile = async (repo, file, token) => (await request(repo, file, token))?.text() ?? null;

/** Conteúdo de um arquivo que existe (imagem, vídeo). */
async function download(repo, file, token) {
  const response = await request(repo, file, token);
  if (!response) throw new Error(`${repo.name}/${file}: não existe mais`);
  return Buffer.from(await response.arrayBuffer());
}

module.exports = { listRepos, findRepo, listFiles, readFile, download, rawUrl, blobUrl };
