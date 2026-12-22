const assert = require("node:assert/strict");
const { test } = require("node:test");
const { collectContent } = require("../lib/repo-content");
const { renderMarkdown } = require("../lib/repo-markdown");

const repo = { name: "App", full_name: "dono/App", default_branch: "main", html_url: "https://github.com/dono/App" };
const RAW = "https://raw.githubusercontent.com/dono/App/main";
const BLOB = "https://github.com/dono/App/blob/main";

const collect = (contents, manifest = {}) =>
  collectContent({
    repo,
    manifest,
    files: Object.keys(contents),
    readFile: async (_, file) => contents[file],
    languages: ["pt", "en"],
    baseUrl: (lang) => (lang === "pt" ? "/projects/app/" : "/en/projects/app/"),
  });
const html = (text, options) => renderMarkdown(text, { repo, file: "README.md", ...options }).html;

/* Segurança ---------------------------------------------------------------- */

test("nada do texto roda no site", () => {
  const result = html(
    [
      '<script>alert(1)</script><img src="x" onerror="alert(1)"><iframe src="https://x.com"></iframe>',
      '<a href="javascript:alert(1)">clique</a> [outro](javascript:alert(1)) <p onclick="x()" style="position:fixed">oi</p>',
      '<style>body{display:none}</style><form action="https://x.com"><input name="senha"></form>',
    ].join("\n\n"),
  );
  assert.doesNotMatch(result, /<script|onerror|onclick|iframe|<style|style=|<form|<input|href="javascript/i);
  assert.match(result, /clique/);
});

test("código do exemplo aparece como texto", () => {
  assert.equal(html("`<b>{{ site.email }}</b>`"), "<p><code>&lt;b&gt;{{ site.email }}&lt;/b&gt;</code></p>");
});

test("imagem de outro site sai, e o link vazio dela também", () => {
  const text = "[![Build](https://img.shields.io/x.svg)](https://ci.com)\n\nTexto ![tela](docs/tela.png) ![sumiu](nada.png)";
  assert.equal(html(text, { files: new Set(["docs/tela.png"]) }), `<p>Texto <img src="${RAW}/docs/tela.png" alt="tela" eleventy:optional /> </p>`);
});

/* Texto ---------------------------------------------------------------------- */

test("o título inicial não se repete na página", () => {
  assert.equal(html("# App\n\nOi"), "<p>Oi</p>");
  assert.equal(html('<h1 align="center">App</h1>\n\nOi'), "<p>Oi</p>");
  assert.match(html("Oi\n\n# Outra parte"), /<h2 id="sec-outra-parte">Outra parte<\/h2>/);
});

test("índice escrito à mão continua funcionando", () => {
  const result = html("- [Instalação](#instalação-e-execução)\n- [Errado](#nao-existe)\n\n## Instalação e Execução");
  assert.match(result, /href="#sec-instalação-e-execução"/);
  assert.match(result, /id="sec-instalação-e-execução"/);
  assert.match(result, new RegExp(`href="${BLOB}/README.md#nao-existe"`));
});

/* Documentação --------------------------------------------------------------- */

test("cada .md de docs/ vira uma página, na ordem do índice", async () => {
  const { byLang } = await collect({
    "Doc/10-fim.md": "# Fim",
    "Doc/2-meio.md": "sem título",
    "Doc/Extras/Janela.md": "# Janela",
    "Doc/README.md": "# Começo",
    "Doc/imagem.png": "",
    "src/nota.md": "# Fora da pasta",
  });
  assert.deepEqual(byLang.pt.docs.map(({ title, url }) => [title, url]), [
    ["Começo", "/projects/app/docs/"],
    ["Meio", "/projects/app/docs/meio/"],
    ["Fim", "/projects/app/docs/fim/"],
    ["Janela", "/projects/app/docs/extras/janela/"],
  ]);
  assert.equal(byLang.pt.docs[3].section, "Extras");
});

test("links entre arquivos levam às páginas do site, e os demais ao GitHub", async () => {
  const { byLang } = await collect({
    "README.md": "[guia](docs/guia.md#uso) [docs](docs/) [código](src/main.cpp)",
    "docs/guia.md": "## Uso\n\n[voltar](../README.md) [extra](extras/a.md)",
    "docs/extras/a.md": "[guia](../guia.md)",
  });
  assert.match(byLang.en.readme.html, /href="\/en\/projects\/app\/docs\/guia\/#sec-uso"/);
  assert.match(byLang.en.readme.html, /href="\/en\/projects\/app\/docs\/guia\/"/);
  assert.match(byLang.en.readme.html, new RegExp(`href="${BLOB}/src/main.cpp"`));
  assert.match(byLang.pt.docs[0].html, /href="\/projects\/app\/"/);
  assert.match(byLang.pt.docs[0].html, /href="\/projects\/app\/docs\/extras\/a\/"/);
  assert.match(byLang.pt.docs[1].html, /href="\/projects\/app\/docs\/guia\/"/);
});

test("usa a versão de cada idioma e repete a única que existir", async () => {
  const { byLang } = await collect({
    "README.md": "Olá",
    "README.en.md": "Hello",
    "docs/guia.md": "# Guia",
    "docs/en/guia.md": "# Guide",
    "docs/api.md": "# API",
  });
  assert.deepEqual([byLang.pt.readme.html, byLang.en.readme.html], ["<p>Olá</p>", "<p>Hello</p>"]);
  assert.deepEqual(byLang.pt.docs.map((doc) => doc.title), ["API", "Guia"]);
  assert.deepEqual(byLang.en.docs.map((doc) => doc.title), ["API", "Guide"]);
  assert.equal(byLang.en.docs[1].url, "/en/projects/app/docs/guia/");
  // Traduzida: cada idioma é uma página própria. Só em português: a original é a de lá
  assert.equal(byLang.en.docs[1].canonicalUrl, undefined);
  assert.equal(byLang.en.docs[0].canonicalUrl, "/projects/app/docs/api/");
  assert.equal(byLang.pt.docs[0].canonicalUrl, "/projects/app/docs/api/");
});

test("nomes repetidos ganham endereços diferentes", async () => {
  const { byLang } = await collect({ "docs/README.md": "a", "docs/index.md": "b", "docs/UI.md": "c", "docs/u.i.md": "d", "docs/ui.md": "e" });
  const urls = byLang.pt.docs.map(({ url }) => url);
  assert.equal(new Set(urls).size, 5);
});

test("o portfolio.json pode desligar ou apontar outra pasta", async () => {
  const files = { "README.md": "Olá", "docs/a.md": "# A", "manual/b.md": "# B" };
  const off = await collect(files, { readme: false, docs: false });
  assert.equal(off.byLang.pt.readme, null);
  assert.deepEqual(off.byLang.pt.docs, []);
  const other = await collect(files, { docs: "./manual/" });
  assert.deepEqual(other.byLang.pt.docs.map((doc) => doc.title), ["B"]);
});

test("acha a capa pelo nome ou pelo portfolio.json", async () => {
  const files = { "src/tela.png": "", "src/cover.png": "", ".github/cover.jpg": "" };
  assert.equal((await collect(files)).cover, `${RAW}/.github/cover.jpg`);
  assert.equal((await collect(files, { cover: "./src/tela.png" })).cover, `${RAW}/src/tela.png`);
  assert.equal((await collect(files, { cover: "nao-existe.png" })).cover, null);
  assert.equal((await collect({ "src/cover.png": "" })).cover, null);
});
