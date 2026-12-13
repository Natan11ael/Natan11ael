/**
 * Coletor de designs do GitHub: logos, paletas, telas, cartões e vídeos que um
 * projeto guarda na pasta de assets. Servem de referência visual para clientes.
 *
 * Como nos projetos (lib/github-projects.js), quem decide é o repositório:
 *   - o tópico "kattec-design" (na página do repositório: About > Topics)
 *   - um portfolio.json na raiz com "design": true ou "design": { "show": true }
 * Sem flag, fica de fora. O "design" do portfolio.json manda mais que o tópico,
 * e só o valor exato `true` autoriza. Repositório de cliente segue a mesma regra
 * dos projetos: só aparece com "client": { "approved": true }.
 *
 * O que é coletado, tudo opcional dentro de "design":
 *   folder       pasta dos arquivos; sem ela, a primeira que existir entre
 *                assets/, design/ e designs/
 *   collections  a lista exata do que mostrar, em grupos; sem ela, um grupo por
 *                subpasta, com as imagens e vídeos que houver
 *                (num vídeo, "poster" escolhe a capa; sem ele, vale a imagem
 *                com o mesmo nome: intro.mp4 + intro.jpg)
 *   palette      lista de cores ou um arquivo .json; sem ela, paleta.json,
 *                palette.json, colors.json ou cores.json dentro da pasta
 *   fonts        nomes das fontes
 *   title, summary, cover, featured
 *
 * Guia para quem cria o projeto: "Designs" no README.
 */
const localized = require("./localized");
const { parseManifest, MANIFEST } = require("./github-projects");
const { slugify, unique } = require("./slugify");

const TOPIC = "kattec-design";
const FOLDERS = ["assets", "design", "designs"];
const IMAGE = /\.(?:png|jpe?g|webp|avif|gif|svg)$/i;
const VIDEO = /\.(?:mp4|webm)$/i;
const PALETTE = /(?:^|\/)(?:paleta|palette|colors|cores)\.json$/i;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
// Sem lista no portfolio.json, a pasta inteira entra: estes limites evitam uma
// galeria com centenas de variações quase iguais.
const MAX_COLLECTIONS = 12;
const MAX_PER_COLLECTION = 24;
const MAX_ITEMS = 120;
const MAX_COLORS = 24;
const MAX_FONTS = 6;
// Quando o mesmo desenho existe em vários formatos, a foto vem antes do vetor
const FORMAT_ORDER = ["png", "jpg", "jpeg", "webp", "avif", "gif", "svg", "mp4", "webm"];

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const natural = (a, b) => a.localeCompare(b, "pt", { numeric: true, sensitivity: "base" });
const hidden = (file) => /(^|\/)(node_modules|\.[^/]+)\//.test(file);
const cleanPath = (value) => value.trim().replace(/^\.?\/+/, "").replace(/\/+$/, "");
const extension = (file) => file.split(".").pop().toLowerCase();
const stem = (file) => file.replace(/\.[^./]+$/, "");
const kindOf = (file) => (IMAGE.test(file) ? "image" : VIDEO.test(file) ? "video" : null);
const textList = (value) =>
  Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim()) : [];

/** "01-cartao_de-visitas.png" -> "Cartao de visitas" */
function prettify(file) {
  const text = stem(file.split("/").pop()).replace(/^\d+[-_. ]+(?=.)/, "").replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Diz se o design pode aparecer. Mesmas regras de rigor dos projetos. */
function permission(manifest, topics = []) {
  if (!manifest) return { allowed: false, reason: "portfolio.json inválido" };
  const { design } = manifest;
  const flagged = "design" in manifest ? design === true || (isObject(design) && design.show === true) : topics.includes(TOPIC);
  if (!flagged) return { allowed: false, reason: '"design" não está ligado' };
  if ("client" in manifest && manifest.client?.approved !== true) {
    return { allowed: false, reason: "cliente ainda não autorizou (client.approved)" };
  }
  return { allowed: true };
}

/** Pasta dos designs, com o nome exato que tem no repositório. */
function findFolder(settings, files) {
  const wanted = typeof settings.folder === "string" ? [cleanPath(settings.folder)] : FOLDERS;
  for (const name of wanted) {
    const prefix = `${name.toLowerCase()}/`;
    const file = files.find((path) => path.toLowerCase().startsWith(prefix) && !hidden(path));
    if (file) return file.slice(0, name.length);
  }
  return null;
}

/** Caminho escrito no portfolio.json -> caminho no repositório (dentro da pasta ou a partir da raiz). */
function resolve(value, folder, fileSet) {
  if (typeof value !== "string" || /^[a-z]+:/i.test(value)) return null;
  const path = cleanPath(value);
  if (folder && fileSet.has(`${folder}/${path}`)) return `${folder}/${path}`;
  return fileSet.has(path) ? path : null;
}

/** Imagem com o mesmo nome do vídeo (intro.mp4 + intro.jpg): vira a capa dele. */
function posterOf(file, fileSet) {
  if (kindOf(file) !== "video") return null;
  return FORMAT_ORDER.filter((ext) => IMAGE.test(`.${ext}`)).map((ext) => `${stem(file)}.${ext}`).find((path) => fileSet.has(path)) ?? null;
}

/** Item da galeria. `title` vira texto no idioma da página depois. */
const toItem = (file, fileSet, title = null, poster = null) => ({
  kind: kindOf(file),
  file,
  title,
  poster: kindOf(file) === "video" ? poster ?? posterOf(file, fileSet) : null,
});

/** Grupos escritos à mão em "collections". */
function listedCollections(settings, folder, fileSet, repo, log) {
  return settings.collections.filter(isObject).map((group) => {
    const items = (Array.isArray(group.items) ? group.items : []).flatMap((entry) => {
      const value = isObject(entry) ? entry.file : entry;
      const file = resolve(value, folder, fileSet);
      if (!file) {
        log(`${repo.name}: "${value}" não existe no repositório`);
        return [];
      }
      if (!kindOf(file)) {
        log(`${repo.name}: "${value}" não é imagem nem vídeo`);
        return [];
      }
      const poster = isObject(entry) ? resolve(entry.poster, folder, fileSet) : null;
      return [toItem(file, fileSet, isObject(entry) ? entry.title : null, poster)];
    });
    return { title: group.title ?? null, summary: group.summary ?? null, items: items.slice(0, MAX_PER_COLLECTION) };
  });
}

/** Sem lista: um grupo por subpasta (os arquivos soltos na pasta formam o primeiro). */
function folderCollections(folder, files) {
  const prefix = `${folder}/`;
  const fileSet = new Set(files);
  const best = new Map(); // mesmo desenho em formatos diferentes: fica um só
  for (const file of files) {
    if (!file.startsWith(prefix) || hidden(file) || !kindOf(file)) continue;
    const key = stem(file);
    // A imagem com o nome de um vídeo é a capa dele, não um item da galeria
    if (kindOf(file) === "image" && files.some((other) => kindOf(other) === "video" && stem(other) === key)) continue;
    const current = best.get(key);
    if (!current || FORMAT_ORDER.indexOf(extension(file)) < FORMAT_ORDER.indexOf(extension(current))) best.set(key, file);
  }

  const groups = new Map();
  for (const file of [...best.values()].sort(natural)) {
    const parts = file.slice(prefix.length).split("/");
    const key = parts.length > 1 ? parts[0] : "";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(toItem(file, fileSet));
  }
  return [...groups.keys()]
    .sort((a, b) => (a ? (b ? natural(a, b) : 1) : -1))
    .map((key) => ({ title: key ? prettify(key) : null, summary: null, items: groups.get(key).slice(0, MAX_PER_COLLECTION) }));
}

/** Corta grupos vazios e o que passar dos limites, avisando no log. */
function limit(collections, repo, log) {
  let left = MAX_ITEMS;
  const kept = [];
  for (const group of collections) {
    if (!group.items.length) continue;
    if (kept.length === MAX_COLLECTIONS || left === 0) {
      log(`${repo.name}: galeria grande demais, só os primeiros ${MAX_ITEMS - left} itens entram`);
      break;
    }
    const items = group.items.slice(0, left);
    left -= items.length;
    kept.push({ ...group, items });
  }
  return kept;
}

/** Lista de cores em qualquer formato aceito -> [{ name, hex }]. */
function parsePalette(value) {
  const entries = Array.isArray(value)
    ? value.map((entry, index) => (typeof entry === "string" ? [`${index + 1}`, entry] : [entry?.name, entry]))
    : isObject(value)
      ? Object.entries(value)
      : [];
  const colors = entries.flatMap(([name, entry]) => {
    const hex = typeof entry === "string" ? entry : [entry?.hex, entry?.color, entry?.tela, entry?.screen].find((v) => typeof v === "string");
    if (!HEX.test(hex?.trim() ?? "")) return [];
    const shown = [entry?.nome, entry?.name].find((v) => typeof v === "string" && v.trim()) ?? name;
    const label = typeof shown === "string" && shown.trim() ? shown.trim() : "";
    return [{ name: label.charAt(0).toUpperCase() + label.slice(1), hex: hex.trim().toLowerCase() }];
  });
  return colors.slice(0, MAX_COLORS);
}

/** Paleta: a do portfolio.json (lista ou arquivo) ou o arquivo com nome padrão. */
async function findPalette(settings, folder, files, fileSet, repo, readFile, log) {
  if (Array.isArray(settings.palette) || (isObject(settings.palette) && !settings.palette.file)) {
    return parsePalette(settings.palette);
  }
  let file = null;
  if (typeof settings.palette === "string") {
    file = resolve(settings.palette, folder, fileSet);
    if (!file) log(`${repo.name}: a paleta "${settings.palette}" não existe no repositório`);
  } else if (settings.palette !== false && folder) {
    file = files.filter((path) => path.startsWith(`${folder}/`) && !hidden(path) && PALETTE.test(path)).sort(natural)[0];
  }
  if (!file) return [];
  try {
    return parsePalette(JSON.parse((await readFile(repo, file)) ?? "null"));
  } catch {
    log(`${repo.name}: a paleta "${file}" não é um JSON válido`);
    return [];
  }
}

/** Junta tudo no idioma pedido. `media(file, kind)` devolve { src, optimize }. */
function toDesign({ repo, manifest, settings, collections, palette, slug, lang, media, preview }) {
  const text = (value) => localized(value, lang) || null;
  const items = collections.flatMap((group) => group.items);
  const withMedia = (item) => ({
    ...item,
    title: text(item.title) || prettify(item.file),
    ...media(item.file, item.kind),
    poster: item.poster ? media(item.poster, "poster").src : null,
  });
  const images = items.filter((item) => item.kind === "image");
  const chosen = settings.coverFile && kindOf(settings.coverFile) === "image" ? settings.coverFile : null;
  const cover = chosen ? (images.find((item) => item.file === chosen) ?? toItem(chosen, new Set())) : (images[0] ?? null);

  return {
    lang,
    slug,
    preview,
    title: text(settings.title) || text(manifest.title) || repo.name,
    summary: text(settings.summary) || text(manifest.summary) || repo.description || "",
    repoUrl: repo.html_url ?? null,
    updated: new Date(repo.pushed_at ?? Date.now()),
    featured: settings.featured === true,
    palette,
    fonts: textList(settings.fonts).slice(0, MAX_FONTS),
    cover: cover && withMedia(cover),
    // Colagem do card: a capa e as próximas imagens, até quatro
    collage: [cover, ...images.filter((item) => item.file !== cover?.file)].filter(Boolean).slice(0, 4).map(withMedia),
    collections: collections.map((group) => ({
      title: text(group.title),
      summary: text(group.summary),
      items: group.items.map(withMedia),
    })),
    count: { images: images.length, videos: items.length - images.length },
  };
}

/**
 * Monta a lista de designs autorizados, do atualizado mais recentemente ao mais
 * antigo, uma vez por idioma (campo `lang`).
 *
 * listRepos()                 -> repositórios no formato da API do GitHub
 * listFiles(repo)             -> caminhos dos arquivos (só se autorizado)
 * readFile(repo, file)        -> texto do arquivo, ou null se não existir
 * media(repo, slug)           -> função (file, kind) => { src, optimize }; kind é
 *                                "image", "video" ou "poster" (capa de vídeo)
 * isPreview(repo)             -> true se os arquivos vêm de uma pasta local
 */
async function collectDesigns({ listRepos, listFiles, readFile, languages, media, isPreview = () => false, log = () => {} }) {
  const repos = (await listRepos()).filter((repo) => !repo.private && !repo.fork);

  const used = new Set();
  const slugs = new Map(repos.map((repo) => [repo, unique(slugify(repo.name) || "design", used)]));

  const designs = await Promise.all(
    repos.map(async (repo) => {
      const text = await readFile(repo, MANIFEST);
      if (text === null && !repo.topics?.includes(TOPIC)) return [];

      const manifest = parseManifest(text);
      if (text !== null && manifest && !("design" in manifest) && !repo.topics?.includes(TOPIC)) return [];
      const { allowed, reason } = permission(manifest, repo.topics);
      if (!allowed) {
        log(`${repo.name}: fora dos designs, ${reason}`);
        return [];
      }

      const files = await listFiles(repo);
      const fileSet = new Set(files);
      const settings = isObject(manifest.design) ? { ...manifest.design } : {};
      const folder = findFolder(settings, files);
      if (!folder && !Array.isArray(settings.collections)) {
        log(`${repo.name}: fora dos designs, sem pasta assets/, design/ ou designs/`);
        return [];
      }
      settings.coverFile = resolve(settings.cover, folder, fileSet);

      const listed = Array.isArray(settings.collections);
      const collections = limit(
        listed ? listedCollections(settings, folder, fileSet, repo, log) : folderCollections(folder, files),
        repo,
        log,
      );
      const palette = await findPalette(settings, folder, files, fileSet, repo, readFile, log);
      if (!collections.length) {
        log(`${repo.name}: fora dos designs, nenhuma imagem ou vídeo encontrado`);
        return [];
      }

      const slug = slugs.get(repo);
      const preview = isPreview(repo);
      const total = collections.reduce((sum, group) => sum + group.items.length, 0);
      log(`${repo.name}: nos designs com ${total} arquivo(s) em ${collections.length} grupo(s)${palette.length ? ` e ${palette.length} cor(es)` : ""}${preview ? " (prévia local)" : ""}`);

      const resolveMedia = media(repo, slug);
      return languages.map((lang) =>
        toDesign({ repo, manifest, settings, collections, palette, slug, lang, media: resolveMedia, preview }),
      );
    }),
  );

  return designs.flat().sort((a, b) => b.updated - a.updated);
}

module.exports = { collectDesigns, parsePalette, TOPIC };
