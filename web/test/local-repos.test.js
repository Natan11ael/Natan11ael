const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { find } = require("../lib/local-repos");

const folder = (root, name, { config = true, origin } = {}) => {
  fs.mkdirSync(path.join(root, name, "assets"), { recursive: true });
  if (config) fs.writeFileSync(path.join(root, name, "assets", "config.json"), "{}");
  if (!origin) return;
  fs.mkdirSync(path.join(root, name, ".git"));
  fs.writeFileSync(path.join(root, name, ".git", "config"), `[remote "origin"]\n\turl = ${origin}\n\tfetch = +refs/*\n`);
};

test("acha a pasta pelo nome do repositório ou pelo endereço de onde foi clonada", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "repos-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  folder(root, "Motif");
  folder(root, "SinAI", { origin: "https://github.com/dono/MyAI.git" });
  folder(root, "Outro", { origin: "git@github.com:dono/Com-Ssh" });
  folder(root, "Vazio", { config: false });

  assert.equal(find("Motif", root).path("assets/a.png"), path.join(root, "Motif", "assets", "a.png"));
  assert.equal(find("MyAI", root).path("x"), path.join(root, "SinAI", "x"));
  assert.equal(find("com-ssh", root).path("x"), path.join(root, "Outro", "x"));
  assert.equal(find("AI", root), null);
  assert.equal(find("Vazio", root), null);
});
