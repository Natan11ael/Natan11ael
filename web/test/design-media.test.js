const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const media = require("../lib/design-media");

const file = (name) => path.join(__dirname, "..", "..", "assets", name);

test("a proporção da imagem é só lida, sem gravar cópias", async () => {
  assert.equal(await media.ratio(file("logo/quadro-telhado.png")), 1.6); // 1600 x 1000
  assert.equal(await media.ratio(file("redes-sociais/capa-linkedin.png")), 4); // 1584 x 396
  assert.equal(existsSync(path.join(process.cwd(), "img")), false);
});

test("imagem fora de src/ vira um endereço que o plugin de imagens encontra", () => {
  const src = media.optimized(path.join(__dirname, "..", ".cache", "repos", "marca", "assets", "capa 1.png"));
  assert.equal(src, "/../.cache/repos/marca/assets/capa%201.png");
  assert.equal(path.join("src", decodeURIComponent(src)), path.join(".cache", "repos", "marca", "assets", "capa 1.png"));
});
