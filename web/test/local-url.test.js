const assert = require("node:assert/strict");
const { test } = require("node:test");
const localUrl = require("../lib/local-url");

test("português fica na raiz e inglês em /en/", () => {
  assert.equal(localUrl("/projects/", "pt"), "/projects/");
  assert.equal(localUrl("/projects/", "en"), "/en/projects/");
  assert.equal(localUrl("/#contact", "en"), "/en/#contact");
});

test("troca o idioma a partir de qualquer página", () => {
  assert.equal(localUrl("/en/blog/cpp/", "pt"), "/blog/cpp/");
  assert.equal(localUrl("/en/blog/cpp/", "en"), "/en/blog/cpp/");
  assert.equal(localUrl("/en/", "pt"), "/");
});

test("endereço que só começa parecido não é confundido com idioma", () => {
  assert.equal(localUrl("/engine/", "pt"), "/engine/");
});

test("página sem endereço leva ao início", () => {
  assert.equal(localUrl(false, "en"), "/en/");
});
