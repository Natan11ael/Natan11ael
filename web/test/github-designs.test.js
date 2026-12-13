const assert = require("node:assert/strict");
const { test } = require("node:test");
const { collectDesigns, parsePalette } = require("../lib/github-designs");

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

// manifests: { nomeDoRepo: objeto | texto }. Ausente = repositório sem portfolio.json.
// contents:  { nomeDoRepo: { caminho: texto } }, os outros arquivos do repositório.
const collect = (repos, manifests, { contents = {}, ...options } = {}) =>
  collectDesigns({
    languages: ["pt"],
    listRepos: async () => repos,
    listFiles: async ({ name }) => Object.keys(contents[name] ?? {}),
    readFile: async ({ name }, file) => {
      if (file !== "portfolio.json") return contents[name]?.[file] ?? null;
      if (!(name in manifests)) return null;
      return typeof manifests[name] === "string" ? manifests[name] : JSON.stringify(manifests[name]);
    },
    media: (_, slug) => (file) => ({ src: `/${slug}/${file}`, optimize: true }),
    ...options,
  });

const files = (...paths) => Object.fromEntries(paths.map((path) => [path, ""]));
const names = (designs) => designs.map((design) => design.slug);

test("só aparece o design que autoriza", async () => {
  const repos = ["sem-arquivo", "so-projeto", "negado", "texto", "autorizado", "objeto"].map((name) => repo(name));
  const contents = Object.fromEntries(repos.map(({ name }) => [name, files("assets/logo.png")]));
  const designs = await collect(
    repos,
    { "so-projeto": { show: true }, negado: { design: false }, texto: { design: "true" }, autorizado: { design: true }, objeto: { design: { show: true } } },
    { contents },
  );
  assert.deepEqual(names(designs).sort(), ["autorizado", "objeto"]);
});

test("o tópico kattec-design autoriza, mas o portfolio.json manda mais", async () => {
  const repos = [repo("topico", { topics: ["kattec-design"] }), repo("desligado", { topics: ["kattec-design"] })];
  const contents = { topico: files("design/a.png"), desligado: files("design/a.png") };
  const designs = await collect(repos, { desligado: { design: false } }, { contents });
  assert.deepEqual(names(designs), ["topico"]);
});

test("projeto de cliente só aparece com autorização, e fork nunca", async () => {
  const repos = [repo("cliente"), repo("aprovado"), repo("copia", { fork: true })];
  const contents = Object.fromEntries(repos.map(({ name }) => [name, files("assets/a.png")]));
  const designs = await collect(
    repos,
    { cliente: { design: true, client: { name: "X" } }, aprovado: { design: true, client: { name: "Y", approved: true } }, copia: { design: true } },
    { contents },
  );
  assert.deepEqual(names(designs), ["aprovado"]);
});

test("sem lista, cada subpasta vira um grupo e o mesmo desenho entra uma vez", async () => {
  const contents = {
    marca: files(
      "README.md",
      "assets/capa.jpg",
      "assets/logo/logo.svg",
      "assets/logo/logo.png",
      "assets/logo/notas.txt",
      "assets/10-videos/intro.mp4",
      "assets/2-cartoes/frente.png",
      "assets/.rascunhos/x.png",
    ),
  };
  const [design] = await collect([repo("marca")], { marca: { design: true } }, { contents });
  assert.deepEqual(
    design.collections.map((group) => [group.title, group.items.map((item) => item.file)]),
    [
      [null, ["assets/capa.jpg"]],
      ["Cartoes", ["assets/2-cartoes/frente.png"]],
      ["Videos", ["assets/10-videos/intro.mp4"]],
      ["Logo", ["assets/logo/logo.png"]],
    ],
  );
  assert.deepEqual(design.count, { images: 3, videos: 1 });
  assert.equal(design.cover.file, "assets/capa.jpg");
  assert.equal(design.cover.title, "Capa");
});

test("a lista do portfolio.json escolhe e ordena, e avisa do que não existe", async () => {
  const contents = { marca: files("assets/a.png", "assets/b.png", "assets/c.mp4", "assets/d.txt") };
  const logs = [];
  const [design] = await collect(
    [repo("marca")],
    {
      marca: {
        design: {
          show: true,
          title: { pt: "Marca nova", en: "New brand" },
          cover: "b.png",
          collections: [{ title: { pt: "Tudo" }, items: ["c.mp4", { file: "assets/a.png", title: { pt: "Logo" } }, "sumiu.png", "d.txt"] }],
        },
      },
    },
    { contents, log: (message) => logs.push(message) },
  );
  assert.equal(design.title, "Marca nova");
  assert.deepEqual(design.collections[0].items.map((item) => [item.kind, item.title]), [["video", "C"], ["image", "Logo"]]);
  assert.equal(design.cover.file, "assets/b.png");
  assert.deepEqual(design.collage.map((item) => item.file), ["assets/b.png", "assets/a.png"]);
  assert.equal(logs.filter((message) => /sumiu|d\.txt/.test(message)).length, 2);
});

test("pasta sem imagens fica de fora", async () => {
  const contents = { vazio: files("assets/notas.md") };
  assert.deepEqual(await collect([repo("vazio")], { vazio: { design: true } }, { contents }), []);
});

test("a paleta vem do arquivo da pasta e aceita formatos diferentes", async () => {
  const paleta = JSON.stringify({ noite: { tela: "#0A0504", uso: "Fundo" }, azul: "#698afd", errada: "azul" });
  const contents = { marca: { "assets/a.png": "", "assets/cores/paleta.json": paleta } };
  const [design] = await collect([repo("marca")], { marca: { design: { show: true, fonts: ["Space Grotesk", 3] } } }, { contents });
  assert.deepEqual(design.palette, [{ name: "Noite", hex: "#0a0504" }, { name: "Azul", hex: "#698afd" }]);
  assert.deepEqual(design.fonts, ["Space Grotesk"]);
  assert.deepEqual(parsePalette(["#fff", { name: "Tinta", hex: "#000000" }]), [{ name: "1", hex: "#fff" }, { name: "Tinta", hex: "#000000" }]);
});

test("vídeo usa a imagem de mesmo nome como capa, e ela não entra sozinha na galeria", async () => {
  const contents = { marca: files("assets/intro.mp4", "assets/intro.jpg", "assets/logo.png") };
  const [design] = await collect([repo("marca")], { marca: { design: true } }, { contents });
  const items = design.collections[0].items;
  assert.deepEqual(items.map((item) => item.file), ["assets/intro.mp4", "assets/logo.png"]);
  assert.equal(items[0].poster, "/marca/assets/intro.jpg");
});

test("a paleta usa o nome com acento quando o arquivo tem", () => {
  assert.deepEqual(parsePalette({ carvao: { nome: "Carvão", tela: "#141010" } }), [{ name: "Carvão", hex: "#141010" }]);
});
