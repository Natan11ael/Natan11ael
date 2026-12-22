const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const media = require("../lib/design-media");

const file = (name) => path.join(__dirname, "..", "..", "assets", name);

test("a proporção da imagem é só lida, sem gravar cópias", async () => {
  media.reset();
  const src = media.add(file("logo/quadro-telhado.png"), "/assets/designs/teste/quadro.png"); // 1600 x 1000
  assert.equal(await media.ratio(src), 1.6);
  const cover = media.add(file("redes-sociais/capa-linkedin.png"), "/assets/designs/teste/capa.png"); // 1584 x 396
  assert.equal(await media.ratio(cover), 4);
  assert.equal(existsSync(path.join(process.cwd(), "img")), false);
});
