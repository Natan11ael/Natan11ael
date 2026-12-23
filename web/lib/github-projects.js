/**
 * Coletor de projetos do GitHub.
 *
 * Quem decide quais projetos aparecem, e em que ordem, é o projects.json na raiz
 * deste repositório (Natan11ael):
 *
 *   { "projects": [{ "repo": "Motif", "show": true }] }
 *
 * Cada item aceita também os campos do portfolio.json, o arquivo opcional que o
 * projeto pode ter na própria raiz. O que estiver no projects.json vale mais.
 * O portfolio.json não publica nada sozinho, mas "show": false nele ainda
 * esconde o projeto.
 *
 * O que é coletado de cada projeto: lib/repo-content.js.
 * Guia para quem cria o projeto: "Projetos do GitHub" no README.
 */
const localUrl = require("./local-url");
const localized = require("./localized");
const httpsUrl = require("./https-url");
const { collectContent } = require("./repo-content");
const { slugify, unique } = require("./slugify");

const LIST = "projects.json";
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
 * Texto do projects.json -> itens da lista, na ordem do site. Arquivo quebrado
 * interrompe: no deploy, o site continua no ar com a última lista boa.
 */
function parseList(text) {
  const list = parseManifest(text)?.projects;
  if (!Array.isArray(list)) throw new Error(`${LIST} inválido: confira as vírgulas e aspas, e a lista "projects"`);
  return list;
}

/**
 * Diz se o projeto pode aparecer. Só o valor exato `true` autoriza ("sim" e
 * "true" entre aspas, não), e um portfolio.json quebrado esconde, para um erro
 * de digitação nunca publicar algo sem querer.
 */
function permission(entry, manifest) {
  if (entry.show !== true) return { allowed: false, reason: `"show" não é true no ${LIST}` };
  if (!manifest) return { allowed: false, reason: `${MANIFEST} inválido` };
  if ("show" in manifest && manifest.show !== true) return { allowed: false, reason: `"show" não é true no ${MANIFEST}` };
  if ([entry, manifest].some((source) => "client" in source && source.client?.approved !== true)) {
    return { allowed: false, reason: "cliente ainda não autorizou (client.approved)" };
  }
  return { allowed: true };
}

/** Itens da lista -> [{ entry, repo }], só com repositórios públicos do usuário, sem repetir. */
function findRepos(list, repos, log) {
  const found = new Map();
  for (const entry of list) {
    const name = typeof entry?.repo === "string" ? entry.repo.trim() : "";
    // O GitHub não diferencia maiúsculas no nome do repositório
    const repo = repos.find((other) => other.name.toLowerCase() === name.toLowerCase());
    if (!repo) log(`"${name}" está no ${LIST}, mas não é um repositório público seu (fork não vale)`);
    else if (found.has(repo)) log(`${repo.name}: repetido no ${LIST}, vale o primeiro`);
    else found.set(repo, { entry, repo });
  }
  return [...found.values()];
}

/** Junta os dados do repositório, dos dois JSON e dos arquivos encontrados. */
function toProject({ repo, manifest, content, slug, order, lang }) {
  const { readme, docs } = content.byLang[lang];
  const description = localized(manifest.summary, lang) || repo.description || readme?.summary || "";
  return {
    lang,
    slug,
    order,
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
 * Monta os projetos autorizados, na ordem do projects.json (campo `order`).
 * Cada projeto aparece uma vez por idioma (campo `lang`).
 *
 * list                   -> itens do projects.json (parseList)
 * listRepos()            -> repositórios no formato da API do GitHub
 * listFiles(repo)        -> caminhos dos arquivos (só é chamado se autorizado)
 * readFile(repo, file)   -> texto do arquivo, ou null se não existir
 */
async function collectProjects({ list, listRepos, listFiles, readFile, languages, log = () => {} }) {
  // Fork é trabalho de outra pessoa: nunca entra, mesmo que esteja na lista.
  const repos = (await listRepos()).filter((repo) => !repo.private && !repo.fork);

  const used = new Set();
  const slugs = new Map(repos.map((repo) => [repo, unique(slugify(repo.name) || "projeto", used)]));

  const projects = await Promise.all(
    findRepos(list, repos, log).map(async ({ entry, repo }, order) => {
      const own = parseManifest(await readFile(repo, MANIFEST));
      const { allowed, reason } = permission(entry, own);
      if (!allowed) {
        log(`${repo.name}: fora do site, ${reason}`);
        return [];
      }

      const manifest = { ...own, ...entry };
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

      return languages.map((lang) => toProject({ repo, manifest, content, slug, order, lang }));
    }),
  );

  return projects.flat();
}

module.exports = { collectProjects, parseList, parseManifest, LIST, MANIFEST };
