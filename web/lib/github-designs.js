/**
 * Coletor de designs: logos, telas, cartões, banners e vídeos que cada projeto
 * guarda no próprio repositório, sempre no mesmo lugar.
 *
 *   /assets/              a arte do projeto, com uma pasta por finalidade
 *                         (logo/, videos/, redes-sociais/, telas/...)
 *   /assets/config.json   diz se aparece no site, o quê e como
 *
 * Sem config.json, ou sem "show": true, nada aparece. Só o valor exato `true`
 * autoriza, então um erro de digitação nunca publica algo sem querer.
 *
 * Os tópicos da galeria saem dos nomes das pastas: src/_data/assetTopics.json
 * guarda os conhecidos, com o título em cada idioma e a ordem. Por isso todo
 * projeto usa os mesmos tópicos, e cada um filtra um tipo de peça.
 *
 * Campos do config.json, todos opcionais menos "show":
 *   show         true publica
 *   preview      true = ainda é prévia: aparece só no "npm start"
 *   title, summary, featured
 *   cover        imagem do card; sem ela, a primeira
 *   highlights   as imagens (até cinco) que representam o projeto no mosaico da
 *                página inicial e no card; sem ele, a capa e as primeiras
 *   palette      lista de cores ou um .json; sem ela, paleta.json (ou palette,
 *                cores, colors) em qualquer pasta de assets/
 *   fonts        nomes das fontes
 *   collections  o que mostrar, na ordem. Cada entrada é o nome de uma pasta
 *                ("logo") ou { folder, items, title, summary }. Sem a lista, vale
 *                uma coleção por pasta, com tudo o que houver nela
 *   client       como no portfolio.json: só aparece com approved: true
 *
 * Repositório privado: só se estiver no projects.json com "private": true. A
 * galeria é a mesma, sem o link para o código.
 *
 * Guia para quem cria o projeto: "Assets dos projetos" no README.
 */
const localized = require("./localized");
const { allowedRepos, parseManifest, MANIFEST } = require("./github-projects");
const { slugify, unique } = require("./slugify");
const TOPICS = require("../src/_data/assetTopics.json");

const FOLDER = "assets";
const CONFIG = `${FOLDER}/config.json`;
const IMAGE = /\.(?:png|jpe?g|webp|avif|gif|svg)$/i;
const VIDEO = /\.(?:mp4|webm)$/i;
const PALETTE = /(?:^|\/)(?:paleta|palette|colors|cores)\.json$/i;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
// Uma pasta inteira pode ter centenas de variações quase iguais: os limites
// evitam uma galeria sem fim. Para escolher quais entram, use "items".
const MAX_COLLECTIONS = 12;
const MAX_PER_COLLECTION = 24;
const MAX_ITEMS = 120;
const MAX_COLORS = 24;
const MAX_FONTS = 6;
const MAX_HIGHLIGHTS = 5;
// Quando o mesmo desenho existe em vários formatos, a foto vem antes do vetor
const FORMAT_ORDER = ["png", "jpg", "jpeg", "webp", "avif", "gif", "svg", "mp4", "webm"];

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const natural = (a, b) => a.localeCompare(b, "pt", { numeric: true, sensitivity: "base" });
const hidden = (file) => /(^|\/)\.[^/]+/.test(file);
const cleanPath = (value) => value.trim().replace(/^\.?\/+/, "").replace(/\/+$/, "");
const extension = (file) => file.split(".").pop().toLowerCase();
const stem = (file) => file.replace(/\.[^./]+$/, "");
const kindOf = (file) => (IMAGE.test(file) ? "image" : VIDEO.test(file) ? "video" : null);
const withoutNumber = (name) => name.replace(/^\d+[-_. ]+(?=.)/, "");
const textList = (value) =>
  Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim()) : [];

/** "01-cartao_de-visitas.png" -> "Cartao de visitas" */
function prettify(file) {
  const text = withoutNumber(stem(file.split("/").pop())).replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Pasta -> tópico da galeria: { id, title, order }. Nome desconhecido vira o próprio título. */
function topicOf(folder) {
  const name = folder.split("/")[0];
  const id = slugify(withoutNumber(name));
  const order = TOPICS.findIndex((topic) => topic.folders.includes(id));
  return order < 0
    ? { id, title: prettify(name), order: TOPICS.length }
    : { id: TOPICS[order].folders[0], title: TOPICS[order].title, order };
}

/** Diz se os assets podem aparecer. `client` do portfolio.json também vale aqui. */
function permission(config, manifest, showPreviews) {
  if (!config) return { allowed: false, reason: `${CONFIG} inválido` };
  if (config.show !== true) return { allowed: false, reason: '"show" não é true' };
  for (const source of [config, manifest]) {
    if (!source) return { allowed: false, reason: `${MANIFEST} inválido` };
    if ("client" in source && source.client?.approved !== true) {
      return { allowed: false, reason: "cliente ainda não autorizou (client.approved)" };
    }
  }
  if ("preview" in config && config.preview !== false && !showPreviews) {
    return { allowed: false, reason: 'é uma prévia ("preview")' };
  }
  return { allowed: true };
}

/** Caminho escrito no config.json -> caminho no repositório. Vale a partir da coleção, de assets/ ou da raiz. */
function resolve(value, fileSet, folder = "") {
  if (typeof value !== "string" || /^[a-z]+:/i.test(value)) return null;
  const path = cleanPath(value);
  return [folder && `${FOLDER}/${folder}/${path}`, `${FOLDER}/${path}`, path].find((option) => option && fileSet.has(option)) ?? null;
}

/** Imagem com o mesmo nome do vídeo (intro.mp4 + intro.jpg): vira a capa dele. */
function posterOf(file, fileSet) {
  if (kindOf(file) !== "video") return null;
  return FORMAT_ORDER.filter((ext) => IMAGE.test(`.${ext}`)).map((ext) => `${stem(file)}.${ext}`).find((path) => fileSet.has(path)) ?? null;
}

const toItem = (file, fileSet, title = null, poster = null) => ({
  kind: kindOf(file),
  file,
  title,
  poster: kindOf(file) === "video" ? poster ?? posterOf(file, fileSet) : null,
});

/** Todas as imagens e vídeos dentro de uma pasta, sem repetir o mesmo desenho em outro formato. */
function mediaIn(folder, files, fileSet) {
  const prefix = `${folder}/`;
  const best = new Map();
  for (const file of files) {
    if (!file.startsWith(prefix) || hidden(file) || !kindOf(file)) continue;
    const key = stem(file);
    // A imagem com o nome de um vídeo é a capa dele, não um item da galeria
    if (kindOf(file) === "image" && ["mp4", "webm"].some((ext) => fileSet.has(`${key}.${ext}`))) continue;
    const current = best.get(key);
    if (!current || FORMAT_ORDER.indexOf(extension(file)) < FORMAT_ORDER.indexOf(extension(current))) best.set(key, file);
  }
  return [...best.values()].sort(natural).map((file) => toItem(file, fileSet));
}

/** Coleções escolhidas em "collections". */
function listedCollections(list, files, fileSet, log) {
  return list.flatMap((value) => {
    const entry = typeof value === "string" ? { folder: value } : value;
    if (!isObject(entry)) return [];
    const folder = typeof entry.folder === "string" ? cleanPath(entry.folder).replace(new RegExp(`^${FOLDER}/`), "") : "";
    if (folder && !files.some((file) => file.startsWith(`${FOLDER}/${folder}/`))) {
      log(`a pasta "${folder}" não existe em ${FOLDER}/`);
      return [];
    }
    const topic = folder ? topicOf(folder) : null;
    const items = !Array.isArray(entry.items)
      ? folder ? mediaIn(`${FOLDER}/${folder}`, files, fileSet) : []
      : entry.items.flatMap((item) => {
          const name = isObject(item) ? item.file : item;
          const file = resolve(name, fileSet, folder);
          if (!file || !kindOf(file)) {
            log(file ? `"${name}" não é imagem nem vídeo` : `"${name}" não existe no repositório`);
            return [];
          }
          return [toItem(file, fileSet, item.title ?? null, resolve(item.poster, fileSet, folder))];
        });
    const title = entry.title ?? topic?.title ?? null;
    return [{ id: topic?.id ?? slugify(localized(title, "pt")), title, summary: entry.summary ?? null, items }];
  });
}

/** Sem lista: uma coleção por pasta. Arquivos soltos em assets/ só entram se não houver pastas. */
function folderCollections(files, fileSet) {
  const groups = new Map();
  for (const item of mediaIn(FOLDER, files, fileSet)) {
    const parts = item.file.slice(FOLDER.length + 1).split("/");
    if (parts.length < 2) continue;
    const topic = topicOf(parts[0]);
    if (!groups.has(topic.id)) groups.set(topic.id, { ...topic, summary: null, items: [] });
    groups.get(topic.id).items.push(item);
  }
  if (!groups.size) return [{ id: "", title: null, summary: null, items: mediaIn(FOLDER, files, fileSet) }];
  return [...groups.values()].sort((a, b) => a.order - b.order || natural(a.id, b.id));
}

/** Corta coleções vazias e o que passar dos limites, avisando no log. */
function limit(collections, log) {
  const used = new Set();
  const kept = [];
  let left = MAX_ITEMS;
  for (const group of collections.filter(({ items }) => items.length)) {
    if (kept.length === MAX_COLLECTIONS || left === 0) {
      log(`galeria grande demais, só os primeiros ${MAX_ITEMS - left} itens entram`);
      break;
    }
    const items = group.items.slice(0, Math.min(MAX_PER_COLLECTION, left));
    if (items.length < group.items.length) log(`"${group.id}" tem ${group.items.length} itens, entram os primeiros ${items.length}`);
    left -= items.length;
    kept.push({ id: unique(group.id || "geral", used), title: group.title, summary: group.summary, items });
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

/** Paleta: a do config.json (lista ou arquivo) ou o arquivo com nome padrão. */
async function findPalette(config, files, fileSet, read, log) {
  const { palette } = config;
  if (Array.isArray(palette) || isObject(palette)) return parsePalette(palette);
  let file = null;
  if (typeof palette === "string") {
    file = resolve(palette, fileSet);
    if (!file) log(`a paleta "${palette}" não existe no repositório`);
  } else if (palette !== false) {
    file = files.filter((path) => path.startsWith(`${FOLDER}/`) && !hidden(path) && PALETTE.test(path)).sort(natural)[0];
  }
  if (!file) return [];
  try {
    return parsePalette(JSON.parse((await read(file)) ?? "null"));
  } catch {
    log(`a paleta "${file}" não é um JSON válido`);
    return [];
  }
}

/** Junta tudo no idioma pedido. As mídias já chegam prontas (src, tamanho e capa). */
function toDesign({ repo, config, manifest, collections, cover, highlights, palette, slug, lang }) {
  const text = (value) => localized(value, lang) || null;
  const local = (item) => ({ ...item, title: text(item.title) || prettify(item.file) });
  const items = collections.flatMap((group) => group.items);
  const images = items.filter((item) => item.kind === "image");

  return {
    lang,
    slug,
    preview: config.preview !== undefined && config.preview !== false,
    title: text(config.title) || text(manifest.title) || repo.name,
    summary: text(config.summary) || text(manifest.summary) || (!repo.closed && repo.description) || "",
    repoUrl: repo.closed ? null : repo.html_url,
    updated: new Date(repo.pushed_at),
    featured: config.featured === true,
    palette,
    fonts: textList(config.fonts).slice(0, MAX_FONTS),
    cover: cover && local(cover),
    // Mosaico da home e colagem do card: os destaques, ou a capa e as próximas
    collage: (highlights.length ? highlights : [cover, ...images.filter((item) => item.file !== cover?.file)])
      .filter(Boolean).slice(0, MAX_HIGHLIGHTS).map(local),
    collections: collections.map((group) => ({
      id: group.id,
      title: text(group.title),
      summary: text(group.summary),
      items: group.items.map(local),
    })),
    count: { images: images.length, videos: items.length - images.length },
  };
}

/**
 * Monta a lista de designs autorizados, do atualizado mais recentemente ao mais
 * antigo, uma vez por idioma (campo `lang`).
 *
 * list                 -> itens do projects.json, que dizem quais privados valem
 * listRepos()          -> repositórios no formato da API do GitHub
 * listFiles(repo)      -> caminhos dos arquivos (só se autorizado)
 * readFile(repo, file) -> texto do arquivo, ou null se não existir
 * media(repo, slug)    -> função async (item) => campos da mídia (src, optimize,
 *                         width, height e, no vídeo, poster)
 * showPreviews         -> true inclui o que está com "preview": true
 */
async function collectDesigns({ list = [], listRepos, listFiles, readFile, languages, media, showPreviews = false, log = () => {} }) {
  const repos = allowedRepos(await listRepos(), list);

  const used = new Set();
  const slugs = new Map(repos.map((repo) => [repo, unique(slugify(repo.name) || "design", used)]));

  const designs = await Promise.all(
    repos.map(async (repo) => {
      const say = (message) => log(`${repo.name}: ${message}`);
      const read = (file) => readFile(repo, file);
      const text = await read(CONFIG);
      if (text === null) return [];

      const config = parseManifest(text);
      const manifest = parseManifest(await read(MANIFEST));
      const { allowed, reason } = permission(config, manifest, showPreviews);
      if (!allowed) {
        say(`fora dos designs, ${reason}`);
        return [];
      }

      const files = await listFiles(repo);
      const fileSet = new Set(files);
      const listed = Array.isArray(config.collections);
      const collections = limit(
        listed ? listedCollections(config.collections, files, fileSet, say) : folderCollections(files, fileSet),
        say,
      );
      if (!collections.length) {
        say("fora dos designs, nenhuma imagem ou vídeo encontrado");
        return [];
      }
      const palette = await findPalette(config, files, fileSet, read, say);

      const slug = slugs.get(repo);
      const toMedia = media(repo, slug);
      const ready = await Promise.all(
        collections.map(async (group) => ({
          ...group,
          items: await Promise.all(group.items.map(async (item) => ({ ...item, ...(await toMedia(item)) }))),
        })),
      );

      const items = ready.flatMap((group) => group.items);
      // Imagem citada no config.json: a da galeria ou, se não estiver nela, a do projeto
      const pick = async (name) => {
        const file = resolve(name, fileSet);
        if (!file || kindOf(file) !== "image") {
          if (name) say(`"${name}" não é uma imagem de ${FOLDER}/`);
          return null;
        }
        const item = items.find((other) => other.file === file) ?? toItem(file, fileSet);
        return item.src ? item : { ...item, ...(await toMedia(item)) };
      };
      const cover = (await pick(config.cover)) ?? items.find((item) => item.kind === "image") ?? null;
      const highlights = (await Promise.all(textList(config.highlights).slice(0, MAX_HIGHLIGHTS).map(pick))).filter(Boolean);

      say(
        `nos designs com ${items.length} arquivo(s) em ${ready.map(({ id }) => id).join(", ")}` +
          `${palette.length ? ` e ${palette.length} cor(es)` : ""}${config.preview ? " (prévia)" : ""}`,
      );
      return languages.map((lang) => toDesign({ repo, config, manifest, collections: ready, cover, highlights, palette, slug, lang }));
    }),
  );

  return designs.flat().sort((a, b) => b.updated - a.updated);
}

module.exports = { collectDesigns, parsePalette, CONFIG, FOLDER };
