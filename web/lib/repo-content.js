/**
 * Encontra, nos arquivos de um repositório autorizado, o que o site mostra:
 *
 *   README.md        texto da página do projeto
 *   docs/ ou doc/    uma página do site para cada .md, com menu
 *   cover.* capa.*   imagem de capa (na raiz, em docs/ ou em .github/)
 *
 * Idiomas: "README.pt.md", "guia.en.md" ou "docs/en/guia.md". Sem marca de
 * idioma, o mesmo texto aparece em todos.
 */
const { rawUrl, blobUrl } = require("./github-api");
const httpsUrl = require("./https-url");
const { renderMarkdown } = require("./repo-markdown");
const { slugify, unique } = require("./slugify");

const MAX_DOCS = 100;
const COVER = /^(?:(?:docs?|\.github)\/)?(?:cover|capa)\.(?:png|jpe?g|webp|avif)$/i;

const natural = (a, b) => a.localeCompare(b, "pt", { numeric: true, sensitivity: "base" });
const isIndex = (name) => /^(readme|index)$/i.test(name);
const withoutOrder = (name) => name.replace(/^\d+[-_. ]+(?=.)/, ""); // "01-inicio" -> "inicio"
const prettify = (name) => {
  const text = withoutOrder(name).replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** "pt-BR" -> "pt"; undefined se não for um idioma do site. */
const toLang = (tag, languages) =>
  languages.find((lang) => new RegExp(`^${lang}(-[a-z]{2})?$`, "i").test(tag ?? ""));

/** Separa o idioma do caminho: "en/guia.md" e "guia.en.md" -> { key: "guia", lang: "en" } */
function splitLang(file, languages) {
  const parts = file.replace(/\.md$/i, "").split("/");
  let lang = parts.length > 1 ? toLang(parts[0], languages) : undefined;
  if (lang) parts.shift();

  const [, stem, tag] = /^(.+?)[._-]([a-z]{2}(?:-[a-z]{2})?)$/i.exec(parts.at(-1)) ?? [];
  const fileLang = toLang(tag, languages);
  if (fileLang) {
    lang = fileLang;
    parts[parts.length - 1] = stem;
  }
  return { key: parts.join("/"), lang };
}

/** Agrupa as versões do mesmo texto: Map chave -> { pt, en, any }. */
function groupByLang(files, languages, folder = "") {
  const groups = new Map();
  for (const file of files) {
    const { key, lang } = splitLang(file.slice(folder.length), languages);
    groups.set(key, { ...groups.get(key), [lang ?? "any"]: file });
  }
  return groups;
}

const pick = (group, lang) => group[lang] ?? group.any ?? Object.values(group)[0];

/** Idioma de um texto usado em mais de uma página; sem repetição, undefined. */
function sharedLang(group, lang, languages) {
  const file = pick(group, lang);
  const users = languages.filter((other) => pick(group, other) === file);
  return users.length > 1 ? users.find((other) => group[other] === file) ?? users[0] : undefined;
}

/** Endereço da capa: a escolhida em "cover" ou, sem ela, o arquivo com nome padrão. */
function findCover(repo, manifest, files, image, log) {
  let file = files.find((name) => COVER.test(name));
  if (typeof manifest.cover === "string") {
    if (/^[a-z]+:/i.test(manifest.cover)) return httpsUrl(manifest.cover);
    file = manifest.cover.replace(/^\.?\//, "");
    if (!files.includes(file)) {
      log(`${repo.name}: a capa "${file}" não existe no repositório`);
      return null;
    }
  }
  return file ? image(repo, file) : null;
}

/** Pasta da documentação: a escolhida em "docs", ou docs/ ou doc/ na raiz. */
function docsFolder(manifest, files) {
  if (manifest.docs === false) return null;
  if (typeof manifest.docs === "string") {
    const folder = manifest.docs.replace(/^[./]+|\/+$/g, "");
    return folder ? `${folder}/` : null;
  }
  const found = files.find((file) => /^docs?\//i.test(file));
  return found ? `${found.split("/")[0]}/` : null;
}

/** Ordena como um índice: README primeiro, depois arquivos e por fim subpastas. */
function byPosition(a, b) {
  const [pathA, pathB] = [a.split("/"), b.split("/")];
  for (let i = 0; ; i += 1) {
    const [lastA, lastB] = [i === pathA.length - 1, i === pathB.length - 1];
    if (lastA && isIndex(pathA[i])) return -1;
    if (lastB && isIndex(pathB[i])) return 1;
    if (lastA !== lastB) return lastA ? -1 : 1;
    const order = natural(pathA[i], pathB[i]);
    if (order || lastA) return order;
  }
}

/**
 * Devolve { cover (endereço), byLang: { pt: { readme, docs }, en: { ... } } }.
 * `baseUrl(lang)` é o endereço da página do projeto em cada idioma.
 */
async function collectContent({ repo, manifest, files, readFile, languages, baseUrl, image = rawUrl, log = () => {} }) {
  const fileSet = new Set(files);

  const readmes = manifest.readme === false ? [] : files.filter((file) => /^readme([._-][a-z-]+)?\.md$/i.test(file));
  const readme = groupByLang(readmes, languages).entries().next().value?.[1];

  const folder = docsFolder(manifest, files);
  const docFiles = folder
    ? files.filter((file) => file.startsWith(folder) && /\.md$/i.test(file) && !/(^|\/)(node_modules|\.[^/]+)\//.test(file))
    : [];
  const groups = groupByLang(docFiles, languages, folder ?? "");
  const keys = [...groups.keys()].sort(byPosition);
  if (keys.length > MAX_DOCS) log(`${repo.name}: ${keys.length} páginas de documentação, só as ${MAX_DOCS} primeiras entram`);

  const used = new Set();
  const entries = keys.slice(0, MAX_DOCS).map((key, index) => {
    const parts = key.split("/");
    const name = parts.at(-1);
    const slugParts = (isIndex(name) ? parts.slice(0, -1) : parts).map((part) => slugify(withoutOrder(part)));
    const slug = slugParts.filter(Boolean).join("/") || (isIndex(name) ? "" : `pagina-${index + 1}`);
    return {
      group: groups.get(key),
      name: isIndex(name) && parts.length > 1 ? parts.at(-2) : name,
      section: parts.length > 1 ? prettify(parts.at(-2)) : "",
      slug: unique(slug || !used.has("") ? slug : "index", used),
    };
  });

  const texts = new Map();
  const needed = new Set(languages.flatMap((lang) => [
    ...(readme ? [pick(readme, lang)] : []),
    ...entries.map(({ group }) => pick(group, lang)),
  ]));
  await Promise.all([...needed].map(async (file) => texts.set(file, await readFile(repo, file))));

  const byLang = {};
  for (const lang of languages) {
    // Arquivo apagado entre a listagem e a leitura: segue sem ele
    const available = entries.filter(({ group }) => texts.get(pick(group, lang)) !== null);
    const url = (slug, inLang = lang) => `${baseUrl(inLang)}docs/${slug ? `${slug}/` : ""}`;
    const pages = new Map(available.flatMap(({ group, slug }) => Object.values(group).map((file) => [file, url(slug)])));
    for (const file of readmes) pages.set(file, baseUrl(lang));
    if (available.length) pages.set(folder.slice(0, -1), url(available[0].slug)); // link para a pasta

    const render = (file) => renderMarkdown(texts.get(file), { repo, file, files: fileSet, pages });
    const readmeFile = readme && pick(readme, lang);

    byLang[lang] = {
      readme: readmeFile && texts.get(readmeFile) ? render(readmeFile) : null,
      docs: available.map(({ group, name, section, slug }) => {
        const file = pick(group, lang);
        const { title, summary, html } = render(file);
        const original = sharedLang(group, lang, languages);
        return {
          title: title || prettify(name), summary, html, section, url: url(slug), sourceUrl: blobUrl(repo, file),
          canonicalUrl: original && url(slug, original), // para o Google não ver texto repetido
        };
      }),
    };
  }

  return { cover: await findCover(repo, manifest, files, image, log), byLang };
}

module.exports = { collectContent };
