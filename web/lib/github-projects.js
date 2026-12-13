/**
 * Coletor de projetos do GitHub.
 *
 * Quem decide se um projeto aparece no site é o próprio repositório, com uma
 * destas flags:
 *   - o tópico "kattec-site" (na página do repositório: About > Topics)
 *   - um portfolio.json na raiz com "show": true
 * Sem flag, o projeto fica de fora. Este código não guarda lista de projetos
 * permitidos: adicionar, mudar ou tirar um projeto nunca exige mexer no site.
 *
 * O que é coletado de cada projeto: lib/repo-content.js.
 * Guia para quem cria o projeto: "Projetos do GitHub" no README.
 */
const localUrl = require("./local-url");
const localized = require("./localized");
const httpsUrl = require("./https-url");
const { collectContent } = require("./repo-content");
const { slugify, unique } = require("./slugify");

const TOPIC = "kattec-site";
const MANIFEST = "portfolio.json";

const textList = (value) =>
  Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()) : [];

/** Texto do portfolio.json -> objeto. Sem arquivo: {}. Arquivo quebrado: null. */
function parseManifest(text) {
  if (text === null) return {};
  try {
    const manifest = JSON.parse(text);
    return manifest && typeof manifest === "object" && !Array.isArray(manifest) ? manifest : null;
  } catch {
    return null;
  }
}

/**
 * Diz se o projeto pode aparecer. O portfolio.json manda mais que o tópico:
 * "show": false esconde, e arquivo quebrado também, para um erro de digitação
 * nunca publicar algo sem querer. Pelo mesmo motivo, só o valor exato `true`
 * autoriza ("sim" e "true" entre aspas, não).
 */
function permission(manifest, topics = []) {
  if (!manifest) return { allowed: false, reason: "portfolio.json inválido" };
  const flagged = "show" in manifest ? manifest.show === true : topics.includes(TOPIC);
  if (!flagged) return { allowed: false, reason: '"show" não é true' };
  if ("client" in manifest && manifest.client?.approved !== true) {
    return { allowed: false, reason: "cliente ainda não autorizou (client.approved)" };
  }
  return { allowed: true };
}

/** Junta os dados do repositório, do portfolio.json e dos arquivos encontrados. */
function toProject({ repo, manifest, content, slug, lang }) {
  const { readme, docs } = content.byLang[lang];
  const description = localized(manifest.summary, lang) || repo.description || readme?.summary || "";
  return {
    lang,
    slug,
    title: localized(manifest.title, lang) || repo.name,
    type: typeof manifest.type === "string" ? manifest.type : "PROJECT",
    description,
    highlights: textList(manifest.highlights?.[lang] ?? manifest.highlights),
    tech: textList(manifest.tech).length ? textList(manifest.tech) : [repo.language].filter(Boolean),
    image: content.cover,
    result: localized(manifest.result, lang),
    service: typeof manifest.service === "string" ? manifest.service : null,
    featured: manifest.featured === true,
    client: typeof manifest.client?.name === "string" ? manifest.client.name : null,
    repoUrl: repo.html_url,
    demoUrl: httpsUrl(manifest.demo) ?? httpsUrl(repo.homepage),
    stars: repo.stargazers_count,
    updated: new Date(repo.pushed_at),
    // Muitos READMEs começam com a descrição, que a página já mostra no topo
    readme: (readme?.html ?? "").replace(`<p>${description}</p>`, "").trim(),
    docs,
  };
}

/**
 * Monta a lista de projetos autorizados, do atualizado mais recentemente ao
 * mais antigo. Cada projeto aparece uma vez por idioma (campo `lang`).
 *
 * listRepos()            -> repositórios no formato da API do GitHub
 * listFiles(repo)        -> caminhos dos arquivos (só é chamado se autorizado)
 * readFile(repo, file)   -> texto do arquivo, ou null se não existir
 */
async function collectProjects({ listRepos, listFiles, readFile, languages, log = () => {} }) {
  // Fork copia os arquivos do original, inclusive a permissão: não vale como autorização.
  const repos = (await listRepos()).filter((repo) => !repo.private && !repo.fork);

  const used = new Set();
  const slugs = new Map(repos.map((repo) => [repo, unique(slugify(repo.name) || "projeto", used)]));

  const projects = await Promise.all(
    repos.map(async (repo) => {
      const text = await readFile(repo, MANIFEST);
      if (text === null && !repo.topics?.includes(TOPIC)) return []; // sem nenhuma flag

      const manifest = parseManifest(text);
      const { allowed, reason } = permission(manifest, repo.topics);
      if (!allowed) {
        log(`${repo.name}: fora do site, ${reason}`);
        return [];
      }

      const slug = slugs.get(repo);
      const content = await collectContent({
        repo,
        manifest,
        files: await listFiles(repo),
        readFile,
        languages,
        baseUrl: (lang) => localUrl(`/projects/${slug}/`, lang),
        log,
      });

      const { readme, docs } = content.byLang[languages[0]];
      const found = [readme && "README", docs.length && `${docs.length} página(s) de documentação`, content.cover && "capa"];
      log(`${repo.name}: no site com ${found.filter(Boolean).join(", ") || "os dados do repositório"}`);

      return languages.map((lang) => toProject({ repo, manifest, content, slug, lang }));
    }),
  );

  return projects.flat().sort((a, b) => b.updated - a.updated);
}

module.exports = { collectProjects, parseManifest, TOPIC, MANIFEST };
