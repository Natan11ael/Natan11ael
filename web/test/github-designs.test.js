const assert = require("node:assert/strict");
const { test } = require("node:test");
const { collectDesigns, parsePalette, CONFIG } = require("../lib/github-designs");
const topics = require("../src/_data/assetTopics.json");

const repo = (name, extra = {}) => ({
  name,
  full_name: `dono/${name}`,
  default_branch: "main",
  html_url: `https://github.com/dono/${name}`,
  description: "Descrição do repositório",
  pushed_at: "2026-01-01T00:00:00Z",
  private: false,
  fork: false,
  ...extra,
});

// configs:  { nomeDoRepo: objeto | texto }, o assets/config.json. Ausente = sem o arquivo.
// contents: { nomeDoRepo: { caminho: texto } }, os outros arquivos do repositório.
const collect = (repos, configs, { contents = {}, ...options } = {}) =>
  collectDesigns({
    languages: ["pt"],
    listRepos: async () => repos,
    listFiles: async ({ name }) => Object.keys(contents[name] ?? {}),
    readFile: async ({ name }, file) => {
      if (file !== CONFIG) return contents[name]?.[file] ?? null;
      if (!(name in configs)) return null;
      return typeof configs[name] === "string" ? configs[name] : JSON.stringify(configs[name]);
    },
    media: (_, slug) => async ({ file }) => ({ src: `/${slug}/${file}`, optimize: true }),
    ...options,
  });

const files = (...paths) => Object.fromEntries(paths.map((path) => [path, ""]));
const names = (designs) => designs.map((design) => design.slug).sort();
const listing = (design) => design.collections.map((group) => [group.id, group.items.map((item) => item.file)]);

test("só aparece o repositório com show: true em assets/config.json", async () => {
  const repos = ["sem-config", "vazio", "negado", "texto", "quebrado", "autorizado"].map((name) => repo(name));
  const contents = Object.fromEntries(repos.map(({ name }) => [name, files("assets/logo/a.png")]));
  const designs = await collect(
    repos,
    { vazio: {}, negado: { show: false }, texto: { show: "true" }, quebrado: "{ show: true", autorizado: { show: true } },
    { contents },
  );
  assert.deepEqual(names(designs), ["autorizado"]);
});

test("as regras antigas (portfolio.json e tópico) não publicam mais", async () => {
  const contents = { antigo: { "portfolio.json": '{ "design": true }', "assets/logo/a.png": "" } };
  assert.deepEqual(await collect([repo("antigo", { topics: ["kattec-design"] })], {}, { contents }), []);
});

test("prévia só aparece quando pedida", async () => {
  const repos = [repo("previa"), repo("escrita-errada"), repo("pronto")];
  const contents = Object.fromEntries(repos.map(({ name }) => [name, files("assets/telas/a.png")]));
  const configs = { previa: { show: true, preview: true }, "escrita-errada": { show: true, preview: "sim" }, pronto: { show: true, preview: false } };
  assert.deepEqual(names(await collect(repos, configs, { contents })), ["pronto"]);

  const all = await collect(repos, configs, { contents, showPreviews: true });
  assert.deepEqual(names(all), ["escrita-errada", "previa", "pronto"]);
  assert.equal(all.find(({ slug }) => slug === "previa").preview, true);
  assert.equal(all.find(({ slug }) => slug === "pronto").preview, false);
});

test("trabalho de cliente só aparece com autorização nos dois arquivos, e fork ou privado nunca", async () => {
  const repos = [repo("cliente"), repo("no-portfolio"), repo("aprovado"), repo("copia", { fork: true }), repo("fechado", { private: true })];
  const contents = Object.fromEntries(repos.map(({ name }) => [name, files("assets/logo/a.png")]));
  contents["no-portfolio"]["portfolio.json"] = '{ "client": { "name": "X" } }';
  const show = { show: true };
  const designs = await collect(
    repos,
    { cliente: { show: true, client: { name: "X" } }, "no-portfolio": show, aprovado: { show: true, client: { name: "Y", approved: true } }, copia: show, fechado: show },
    { contents },
  );
  assert.deepEqual(names(designs), ["aprovado"]);
});

test("sem collections, cada pasta vira um tópico conhecido, na ordem do site", async () => {
  const contents = {
    marca: files(
      "assets/config.json",
      "assets/capa.jpg",
      "assets/10-videos/intro.mp4",
      "assets/10-videos/intro.jpg",
      "assets/logo/logo.svg",
      "assets/logo/logo.png",
      "assets/logo/notas.txt",
      "assets/logo/.rascunhos/x.png",
      "assets/brand/selo.png",
      "assets/Peças Raras/frente.png",
      "outra-pasta/fora.png",
    ),
  };
  const [design] = await collect([repo("marca")], { marca: { show: true, cover: "capa.jpg" } }, { contents });
  assert.deepEqual(listing(design), [
    ["logo", ["assets/brand/selo.png", "assets/logo/logo.png"]],
    ["videos", ["assets/10-videos/intro.mp4"]],
    ["pecas-raras", ["assets/Peças Raras/frente.png"]],
  ]);
  assert.deepEqual(design.collections.map((group) => group.title), ["Logo", "Vídeos", "Peças Raras"]);
  assert.deepEqual(design.count, { images: 3, videos: 1 });
  assert.equal(design.cover.file, "assets/capa.jpg");
  assert.equal(design.cover.src, "/marca/assets/capa.jpg");
});

test("collections escolhe pastas e arquivos, na ordem, e avisa do que não existe", async () => {
  const contents = { marca: files("assets/logo/a.png", "assets/logo/b.png", "assets/videos/c.mp4", "assets/videos/d.txt", "assets/telas/e.png") };
  const logs = [];
  const [design] = await collect(
    [repo("marca")],
    {
      marca: {
        show: true,
        title: { pt: "Marca nova", en: "New brand" },
        cover: "logo/b.png",
        collections: [
          { folder: "videos", items: ["c.mp4", "d.txt", "sumiu.png"] },
          "logo",
          { title: "Especial", items: [{ file: "telas/e.png", title: { pt: "Tela" } }] },
          "nao-existe",
        ],
      },
    },
    { contents, log: (message) => logs.push(message) },
  );
  assert.equal(design.title, "Marca nova");
  assert.deepEqual(listing(design), [
    ["videos", ["assets/videos/c.mp4"]],
    ["logo", ["assets/logo/a.png", "assets/logo/b.png"]],
    ["especial", ["assets/telas/e.png"]],
  ]);
  assert.equal(design.collections[2].items[0].title, "Tela");
  assert.equal(design.cover.file, "assets/logo/b.png");
  assert.equal(logs.filter((message) => /sumiu|d\.txt|nao-existe/.test(message)).length, 3);
});

test("highlights escolhe as imagens do mosaico; sem ele, a capa e as próximas", async () => {
  const contents = { marca: files("assets/logo/a.png", "assets/logo/b.png", "assets/telas/c.png", "assets/videos/d.mp4") };
  const logs = [];
  const picked = (config) =>
    collect([repo("marca")], { marca: { show: true, cover: "logo/b.png", ...config } }, { contents, log: (message) => logs.push(message) })
      .then(([design]) => design.collage.map((item) => item.file));
  assert.deepEqual(await picked({}), ["assets/logo/b.png", "assets/logo/a.png", "assets/telas/c.png"]);
  assert.deepEqual(await picked({ highlights: ["telas/c.png", "videos/d.mp4", "sumiu.png", "logo/a.png"] }), ["assets/telas/c.png", "assets/logo/a.png"]);
  assert.equal(logs.filter((message) => /sumiu|d\.mp4/.test(message)).length, 2);
});

test("arquivos soltos em assets/ entram quando não há pastas; sem imagem, nada aparece", async () => {
  const repos = [repo("solto"), repo("vazio")];
  const contents = { solto: files("assets/tela.png"), vazio: files("assets/notas.md") };
  const designs = await collect(repos, { solto: { show: true }, vazio: { show: true } }, { contents });
  assert.deepEqual(names(designs), ["solto"]);
  assert.deepEqual(listing(designs[0]), [["geral", ["assets/tela.png"]]]);
});

test("a imagem com o nome do vídeo é a capa dele, ou a que o config.json pedir", async () => {
  const contents = { filme: files("assets/videos/a.mp4", "assets/videos/a.jpg", "assets/videos/b.mp4", "assets/telas/z.png") };
  const [design] = await collect(
    [repo("filme")],
    { filme: { show: true, collections: [{ folder: "videos", items: ["a.mp4", { file: "b.mp4", poster: "telas/z.png" }] }, "telas"] } },
    { contents },
  );
  assert.deepEqual(design.collections[0].items.map((item) => item.poster), ["assets/videos/a.jpg", "assets/telas/z.png"]);
});

test("a paleta aceita lista, objeto e o formato da marca, e ignora o que não é cor", () => {
  assert.deepEqual(parsePalette(["#ABC", "azul"]), [{ name: "1", hex: "#abc" }]);
  assert.deepEqual(parsePalette({ fundo: "#12161f", nada: 3 }), [{ name: "Fundo", hex: "#12161f" }]);
  assert.deepEqual(parsePalette({ indigo: { nome: "Índigo", tela: "#3a54cd" } }), [{ name: "Índigo", hex: "#3a54cd" }]);
  assert.deepEqual(parsePalette(null), []);
});

test("sem palette, a paleta vem do arquivo com nome padrão em qualquer pasta de assets/", async () => {
  const contents = { cor: { "assets/logo/a.png": "", "assets/cores-e-fontes/paleta.json": '{ "azul": "#698afd" }' } };
  const [design] = await collect([repo("cor")], { cor: { show: true } }, { contents });
  assert.deepEqual(design.palette, [{ name: "Azul", hex: "#698afd" }]);
});

test("cada nome de pasta pertence a um tópico só", () => {
  const all = topics.flatMap(({ folders }) => folders);
  assert.equal(new Set(all).size, all.length);
});

test("design de repositório privado aparece se ele estiver na lista, sem o link do código", async () => {
  const closed = { private: true, description: "Descrição interna" };
  const repos = [repo("aberto"), repo("listado", closed), repo("esquecido", closed)];
  const contents = Object.fromEntries(repos.map(({ name }) => [name, files("assets/logo/a.png")]));
  const configs = Object.fromEntries(repos.map(({ name }) => [name, { show: true }]));
  // "show" da lista vale para Projetos; nos Designs quem decide é o config.json
  const designs = await collect(repos, configs, { contents, list: [{ repo: "Listado", show: false, private: true }] });
  assert.deepEqual(names(designs), ["aberto", "listado"]);
  const design = designs.find(({ slug }) => slug === "listado");
  assert.deepEqual([design.repoUrl, design.summary], [null, ""]);
});
