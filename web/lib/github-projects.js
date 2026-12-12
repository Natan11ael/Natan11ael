/**
 * Coletor de projetos do GitHub.
 *
 * Quem decide se um projeto aparece no site é o próprio repositório, com um
 * arquivo portfolio.json na raiz. Sem o arquivo, ou sem "show": true, o
 * projeto fica de fora. Este código não guarda lista de projetos permitidos.
 *
 * Formato do portfolio.json: veja "Projetos do GitHub" no README.
 */
const MANIFEST = "portfolio.json";

const slugify = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Só https: impede links "javascript:" ou sem criptografia no site.
const httpsUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
};

const rawUrl = (repo, file) =>
  `https://raw.githubusercontent.com/${repo.full_name}/${encodeURI(repo.default_branch)}/${encodeURI(file.replace(/^\.?\//, ""))}`;

// Aceita "texto" ou { "pt": "...", "en": "..." }.
const localized = (value, lang) => {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object") return value[lang] ?? value.en ?? value.pt ?? "";
  return "";
};

const textList = (value) =>
  Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()) : [];

/**
 * Diz se o projeto pode aparecer. Só o valor exato `true` autoriza, para um
 * erro de digitação ("sim", "true") nunca publicar algo sem querer.
 */
function permission(manifest) {
  if (!manifest || typeof manifest !== "object") return { allowed: false, reason: "portfolio.json inválido" };
  if (manifest.show !== true) return { allowed: false, reason: '"show" não é true' };
  if ("client" in manifest && manifest.client?.approved !== true) {
    return { allowed: false, reason: "cliente ainda não autorizou (client.approved)" };
  }
  return { allowed: true };
}

/** Junta os dados do repositório com os do portfolio.json. */
function toProject(repo, manifest, lang = "en") {
  const cover = typeof manifest.cover === "string" ? manifest.cover : null;
  return {
    slug: slugify(repo.name),
    title: localized(manifest.title, lang) || repo.name,
    type: typeof manifest.type === "string" ? manifest.type : "PROJECT",
    description: localized(manifest.summary, lang) || repo.description || "",
    highlights: textList(manifest.highlights?.[lang] ?? manifest.highlights),
    tech: textList(manifest.tech).length ? textList(manifest.tech) : [repo.language].filter(Boolean),
    image: cover && (/^[a-z]+:/i.test(cover) ? httpsUrl(cover) : rawUrl(repo, cover)),
    featured: manifest.featured === true,
    client: typeof manifest.client?.name === "string" ? manifest.client.name : null,
    repoUrl: repo.html_url,
    demoUrl: httpsUrl(manifest.demo) ?? httpsUrl(repo.homepage),
    stars: repo.stargazers_count,
    updated: new Date(repo.pushed_at),
  };
}

/**
 * Monta a lista de projetos autorizados, do atualizado mais recentemente ao mais antigo.
 *
 * listRepos()        -> repositórios no formato da API do GitHub
 * readManifest(repo) -> texto do portfolio.json, ou null se não existir
 */
async function collectProjects({ listRepos, readManifest, lang, log = () => {} }) {
  // Fork copia os arquivos do original, inclusive a permissão: não vale como autorização.
  const repos = (await listRepos()).filter((repo) => !repo.private && !repo.fork);

  const projects = await Promise.all(
    repos.map(async (repo) => {
      const text = await readManifest(repo);
      if (text === null) return null;

      let manifest = null;
      try {
        manifest = JSON.parse(text);
      } catch {
        // permission() recusa e registra o motivo
      }

      const { allowed, reason } = permission(manifest);
      if (!allowed) {
        log(`${repo.name}: fora do site, ${reason}`);
        return null;
      }
      return toProject(repo, manifest, lang);
    }),
  );

  return projects.filter(Boolean).sort((a, b) => b.updated - a.updated);
}

/** Lista todos os repositórios públicos do usuário (com cache de 1h em .cache/). */
async function listRepos(user, token) {
  const { default: Fetch } = await import("@11ty/eleventy-fetch");
  const headers = { accept: "application/vnd.github+json", "user-agent": "eleventy-site" };
  if (token) headers.authorization = `Bearer ${token}`;

  const repos = [];
  for (let page = 1; ; page += 1) {
    const batch = await Fetch(
      `https://api.github.com/users/${user}/repos?type=owner&per_page=100&page=${page}`,
      { duration: "1h", type: "json", fetchOptions: { headers } },
    );
    repos.push(...batch);
    if (batch.length < 100) return repos;
  }
}

/** Lê o portfolio.json. Só 404 significa "não existe"; outro erro interrompe. */
async function readManifest(repo) {
  const response = await fetch(rawUrl(repo, MANIFEST));
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${repo.name}/${MANIFEST}: HTTP ${response.status}`);
  return response.text();
}

module.exports = { collectProjects, listRepos, readManifest, permission, toProject };
