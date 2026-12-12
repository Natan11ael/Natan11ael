const assert = require("node:assert/strict");
const { test } = require("node:test");
const { collectProjects } = require("../lib/github-projects");

const repo = (name, extra = {}) => ({
  name,
  full_name: `dono/${name}`,
  default_branch: "main",
  html_url: `https://github.com/dono/${name}`,
  description: "Descrição do repositório",
  language: "C++",
  homepage: "",
  stargazers_count: 0,
  pushed_at: "2026-01-01T00:00:00Z",
  private: false,
  fork: false,
  ...extra,
});

// manifests: { nomeDoRepo: objeto | texto }. Ausente = repositório sem portfolio.json.
const collect = (repos, manifests, options = {}) =>
  collectProjects({
    languages: ["en"],
    listRepos: async () => repos,
    readManifest: async ({ name }) => {
      if (!(name in manifests)) return null;
      return typeof manifests[name] === "string" ? manifests[name] : JSON.stringify(manifests[name]);
    },
    ...options,
  });

const names = (projects) => projects.map((project) => project.slug);

test("só aparece o projeto que autoriza", async () => {
  const repos = ["sem-arquivo", "negado", "vazio", "autorizado"].map((name) => repo(name));
  const projects = await collect(repos, { negado: { show: false }, vazio: {}, autorizado: { show: true } });
  assert.deepEqual(names(projects), ["autorizado"]);
});

test("valor parecido com true ou JSON quebrado não autoriza", async () => {
  const repos = ["texto", "numero", "quebrado", "nulo"].map((name) => repo(name));
  const logs = [];
  const projects = await collect(
    repos,
    { texto: { show: "true" }, numero: { show: 1 }, quebrado: "{ show: true", nulo: "null" },
    { log: (message) => logs.push(message) },
  );
  assert.deepEqual(projects, []);
  assert.equal(logs.length, 4);
});

test("projeto de cliente precisa da autorização do cliente", async () => {
  const repos = ["so-nome", "negado", "nulo", "aprovado"].map((name) => repo(name));
  const projects = await collect(repos, {
    "so-nome": { show: true, client: "Loja X" },
    negado: { show: true, client: { name: "Loja X", approved: false } },
    nulo: { show: true, client: null },
    aprovado: { show: true, client: { name: "Loja X", approved: true } },
  });
  assert.deepEqual(names(projects), ["aprovado"]);
  assert.equal(projects[0].client, "Loja X");
});

test("repositório privado ou fork nunca aparece", async () => {
  const repos = [repo("privado", { private: true }), repo("copia", { fork: true })];
  const projects = await collect(repos, { privado: { show: true }, copia: { show: true } });
  assert.deepEqual(projects, []);
});

test("usa os dados do repositório quando o portfolio.json só autoriza", async () => {
  const [project] = await collect([repo("Meu_App.2", { homepage: "https://app.exemplo.com" })], {
    "Meu_App.2": { show: true },
  });
  assert.equal(project.slug, "meu-app-2");
  assert.equal(project.title, "Meu_App.2");
  assert.equal(project.description, "Descrição do repositório");
  assert.deepEqual(project.tech, ["C++"]);
  assert.equal(project.demoUrl, "https://app.exemplo.com/");
  assert.equal(project.image, null);
});

test("texto em dois idiomas e capa dentro do repositório", async () => {
  const manifest = { show: true, summary: { pt: "Olá", en: "Hello" }, cover: "./docs/capa 1.png" };
  const [pt, en] = await collect([repo("app")], { app: manifest }, { languages: ["pt", "en"] });
  assert.deepEqual([pt.lang, en.lang], ["pt", "en"]);
  assert.equal(pt.description, "Olá");
  assert.equal(en.description, "Hello");
  assert.equal(en.image, "https://raw.githubusercontent.com/dono/app/main/docs/capa%201.png");
});

test("resultado e serviço são opcionais e vão para a vitrine de feitos", async () => {
  const [app, outro] = await collect([repo("app"), repo("outro")], {
    app: { show: true, result: { pt: "Deu certo", en: "It worked" }, service: "Sites" },
    outro: { show: true },
  });
  assert.equal(app.result, "It worked");
  assert.equal(app.service, "Sites");
  assert.equal(outro.result, "");
  assert.equal(outro.service, null);
});

test("links que não são https são ignorados", async () => {
  const [project] = await collect([repo("app")], {
    app: { show: true, demo: "javascript:alert(1)", cover: "http://exemplo.com/a.png" },
  });
  assert.equal(project.demoUrl, null);
  assert.equal(project.image, null);
});

test("ordena pelo atualizado mais recentemente", async () => {
  const repos = [repo("antigo"), repo("novo", { pushed_at: "2026-12-01T00:00:00Z" })];
  const projects = await collect(repos, { antigo: { show: true }, novo: { show: true } });
  assert.deepEqual(names(projects), ["novo", "antigo"]);
});

test("falha de rede interrompe em vez de esconder o projeto", async () => {
  const readManifest = async () => {
    throw new Error("HTTP 500");
  };
  await assert.rejects(collect([repo("app")], {}, { readManifest }), /HTTP 500/);
});
