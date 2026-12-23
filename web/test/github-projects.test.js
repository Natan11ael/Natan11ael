const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { collectProjects, parseList, LIST } = require("../lib/github-projects");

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

// entries:   { nomeDoRepo: campos }, os itens do projects.json, na ordem.
// manifests: { nomeDoRepo: objeto | texto }, o portfolio.json de cada repositório.
// contents:  { nomeDoRepo: { caminho: texto } }, os outros arquivos do repositório.
const collect = (repos, entries, { manifests = {}, contents = {}, ...options } = {}) =>
  collectProjects({
    list: Object.entries(entries).map(([name, fields]) => ({ repo: name, ...fields })),
    languages: ["en"],
    listRepos: async () => repos,
    listFiles: async ({ name }) => Object.keys(contents[name] ?? {}),
    readFile: async ({ name }, file) => {
      if (file !== "portfolio.json") return contents[name]?.[file] ?? null;
      if (!(name in manifests)) return null;
      return typeof manifests[name] === "string" ? manifests[name] : JSON.stringify(manifests[name]);
    },
    ...options,
  });

const names = (projects) => projects.map((project) => project.slug);

test("só aparece o projeto ligado no projects.json", async () => {
  const repos = ["fora-da-lista", "desligado", "sem-show", "ligado"].map((name) => repo(name));
  const projects = await collect(repos, { desligado: { show: false }, "sem-show": {}, ligado: { show: true } });
  assert.deepEqual(names(projects), ["ligado"]);
});

test("valor parecido com true não autoriza", async () => {
  const logs = [];
  const projects = await collect([repo("texto"), repo("numero")], { texto: { show: "true" }, numero: { show: 1 } }, { log: (message) => logs.push(message) });
  assert.deepEqual(projects, []);
  assert.equal(logs.length, 2);
});

test("as flags do repositório não publicam sozinhas", async () => {
  const repos = [repo("com-topico", { topics: ["kattec-site"] }), repo("com-portfolio")];
  assert.deepEqual(await collect(repos, {}, { manifests: { "com-portfolio": { show: true } } }), []);
});

test("o portfolio.json do projeto ainda pode esconder", async () => {
  const on = { show: true };
  const repos = ["bloqueado", "quebrado", "nulo", "cliente", "so-dados"].map((name) => repo(name));
  const projects = await collect(repos, { bloqueado: on, quebrado: on, nulo: on, cliente: on, "so-dados": on }, {
    manifests: {
      bloqueado: { show: false },
      quebrado: "{ show: true",
      nulo: "null",
      cliente: { client: { name: "Loja X" } },
      "so-dados": { title: "Só dados" },
    },
  });
  assert.deepEqual(names(projects), ["so-dados"]);
});

test("os dados do portfolio.json valem, e os do projects.json valem mais", async () => {
  const [project] = await collect([repo("app")], { app: { show: true, type: "GAME" } }, {
    manifests: { app: { show: true, title: "Meu app", type: "APP", tech: ["GML"] } },
  });
  assert.deepEqual([project.title, project.type, project.tech], ["Meu app", "GAME", ["GML"]]);
});

test("a ordem do projects.json é a ordem do site", async () => {
  const repos = [repo("antigo"), repo("novo", { pushed_at: "2026-12-01T00:00:00Z" }), repo("meio")];
  const projects = await collect(repos, { meio: { show: true }, antigo: { show: true }, novo: { show: true } }, { languages: ["pt", "en"] });
  assert.deepEqual(names(projects), ["meio", "meio", "antigo", "antigo", "novo", "novo"]);
  assert.deepEqual(projects.map(({ order }) => order), [0, 0, 1, 1, 2, 2]);
});

test("nome errado ou repetido é avisado e não derruba os outros", async () => {
  const logs = [];
  const show = true;
  const list = [{ repo: "nao-existe", show }, { show }, null, { repo: "APP", show }, { repo: "app", show, title: "Outro" }];
  const projects = await collect([repo("App")], {}, { list, log: (message) => logs.push(message) });
  assert.deepEqual(projects.map(({ title }) => title), ["App"]);
  assert.equal(logs.filter((line) => line.includes("não é um repositório público")).length, 3);
  assert.equal(logs.filter((line) => line.includes("repetido")).length, 1);
});

test("projects.json quebrado interrompe em vez de esvaziar o site", () => {
  for (const text of ['{ "projects": [ }', "[]", "{}", '{ "projects": {} }']) assert.throws(() => parseList(text), /projects\.json inválido/);
  assert.deepEqual(parseList('{ "projects": [] }'), []);
});

test("o projects.json deste repositório é válido", () => {
  const list = parseList(fs.readFileSync(path.join(__dirname, "..", "..", LIST), "utf8"));
  for (const entry of list) {
    assert.equal(typeof entry.repo, "string");
    assert.equal(typeof entry.show, "boolean", `${entry.repo}: "show" é true ou false, sem aspas`);
  }
});

test("não lista os arquivos de quem não autorizou", async () => {
  const listFiles = async () => assert.fail("não deveria ler o repositório");
  assert.deepEqual(await collect([repo("app"), repo("negado")], { negado: { show: false } }, { listFiles }), []);
});

test("dois nomes parecidos não geram o mesmo endereço", async () => {
  const projects = await collect([repo("meu.app"), repo("meu-app")], { "meu.app": { show: true }, "meu-app": { show: true } });
  assert.deepEqual(names(projects).sort(), ["meu-app", "meu-app-2"]);
});

test("coleta README, documentação e capa do projeto", async () => {
  const [project] = await collect([repo("app", { description: null })], { app: { show: true } }, {
    contents: {
      app: {
        "README.md": "# App\n\nUm aplicativo que organiza tarefas do dia.\n\nMais detalhes.",
        "docs/inicio.md": "# Primeiros passos\n\nTexto.",
        "capa.png": "",
      },
    },
  });
  assert.equal(project.readme, "<p>Mais detalhes.</p>");
  assert.equal(project.description, "Um aplicativo que organiza tarefas do dia.");
  assert.equal(project.image, "https://raw.githubusercontent.com/dono/app/main/capa.png");
  assert.deepEqual(project.docs.map(({ title, url }) => [title, url]), [["Primeiros passos", "/en/projects/app/docs/inicio/"]]);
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

test("usa os dados do repositório quando o projects.json só autoriza", async () => {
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
  const contents = { app: { "docs/capa 1.png": "" } };
  const [pt, en] = await collect([repo("app")], { app: manifest }, { contents, languages: ["pt", "en"] });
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

test("falha de rede interrompe em vez de esconder o projeto", async () => {
  const readFile = async () => {
    throw new Error("HTTP 500");
  };
  await assert.rejects(collect([repo("app")], { app: { show: true } }, { readFile }), /HTTP 500/);
});

test("privado só aparece com private: true na lista, e nunca cita os outros", async () => {
  const logs = [];
  const closed = { private: true, html_url: "https://github.com/dono/segredo" };
  const projects = await collect(
    [repo("marcado", closed), repo("sem-marca", closed), repo("fora-da-lista", closed)],
    { marcado: { show: true, private: true }, "sem-marca": { show: true }, "sem-acesso": { show: true, private: true } },
    { log: (message) => logs.push(message) },
  );
  assert.deepEqual(names(projects), ["marcado"]);
  assert.ok(logs.some((message) => message.includes('"sem-acesso" é privado e não deu para ler')));
  assert.ok(!logs.some((message) => message.includes("fora-da-lista")));
});

test("projeto sem código aberto mostra só o que foi escrito na lista", async () => {
  const read = [];
  const secret = { private: true, description: "Descrição interna", homepage: "https://interno.exemplo.com", language: "Rust" };
  const contents = { app: { "README.md": "# Segredo", "docs/guia.md": "# Guia", "assets/telas/capa.png": "" } };
  const image = async ({ name }, file) => `/copia/${name}/${file}`;
  const fields = { show: true, private: true, summary: { en: "Public summary" }, demo: "https://exemplo.com", cover: "assets/telas/capa.png", docs: "docs" };
  const [project] = await collect([repo("app", secret)], { app: fields }, {
    contents,
    image,
    readFile: async (_, file) => (read.push(file), null),
  });
  assert.equal(project.closed, true);
  assert.equal(project.description, "Public summary");
  assert.equal(project.demoUrl, "https://exemplo.com/");
  assert.equal(project.image, "/copia/app/assets/telas/capa.png");
  assert.deepEqual([project.repoUrl, project.stars, project.readme, project.docs, project.tech], [null, null, "", [], []]);
  assert.deepEqual(read, ["portfolio.json"]);

  const [bare] = await collect([repo("app", secret)], { app: { show: true, private: true } }, { contents });
  assert.deepEqual([bare.description, bare.demoUrl], ["", null]);

  // Público marcado como privado: a pessoa escolheu não mostrar o código
  const [open] = await collect([repo("aberto")], { aberto: { show: true, private: true } });
  assert.deepEqual([open.closed, open.repoUrl], [true, null]);
});
