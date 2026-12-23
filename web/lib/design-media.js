/**
 * Arquivos dos designs que o próprio site serve, em /assets/designs/<projeto>/:
 * os vídeos, as capas deles e, no "npm start", o que vem de uma pasta local.
 * As imagens do GitHub não passam por aqui: o plugin de imagens baixa e otimiza
 * cada <img>. Assim quem visita o site só fala com o próprio site, como diz a
 * política de privacidade.
 *
 * Vídeo: o ffmpeg gera uma versão leve (até 720p e 30 quadros por segundo) e
 * uma capa, guardadas em .cache/videos/ pelo conteúdo do arquivo. O projeto
 * pode guardar o original em alta; o site cuida do resto.
 *
 * Os dados (src/_data/githubDesigns.js) registram o que precisam; o evento
 * eleventy.after (eleventy.config.js) grava tudo com writeAll().
 */
const crypto = require("node:crypto");
const { execFile } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const ffmpeg = require("ffmpeg-static");
const sharp = require("sharp");

const SRC = path.join(__dirname, "..", "src");
const CACHE = path.join(__dirname, "..", ".cache", "videos");
const VERSION = "1"; // mude ao mexer nas opções do ffmpeg: refaz os vídeos guardados
const SIDE = 1280; // maior lado do vídeo no site
const LIGHT = [
  "-vf", `scale='if(gte(iw,ih),min(${SIDE},iw),-2)':'if(gte(iw,ih),-2,min(${SIDE},ih))'`,
  "-fpsmax", "30",
  "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "128k",
  "-movflags", "+faststart",
];

const jobs = new Map(); // endereço no site -> arquivo neste computador
let queue = Promise.resolve(); // um ffmpeg por vez: ele já usa todos os núcleos

/** Começa uma lista nova a cada leitura dos dados (o servidor local relê ao salvar). */
const reset = () => jobs.clear();

/** Registra um arquivo deste computador e devolve o endereço dele no site. */
function add(file, url) {
  jobs.set(url, file);
  return url;
}

/** Imagem fora de src/ -> o src de uma <img> que o plugin de imagens otimiza. */
const optimized = (file) => `/${path.relative(SRC, file).split(path.sep).map(encodeURIComponent).join("/")}`;

/** Largura ÷ altura de uma imagem (link ou arquivo deste computador), para o mosaico da home. */
async function ratio(origin) {
  try {
    const meta = await sharp(await read(origin)).metadata();
    const { width, height } = meta.autoOrient ?? meta;
    return Number(Math.min(4.2, Math.max(0.7, width / height)).toFixed(3));
  } catch {
    return 1.6;
  }
}

const run = (args) =>
  new Promise((resolve, reject) =>
    execFile(ffmpeg, ["-hide_banner", "-y", ...args], { maxBuffer: 1 << 24 }, (error, _, stderr) => (error ? reject(error) : resolve(stderr))),
  );
const exists = (file) => fs.access(file).then(() => true, () => false);

/** Conteúdo de um link https (com cache de 1 dia) ou de um arquivo local. */
async function read(origin) {
  if (!/^https:\/\//.test(origin)) return fs.readFile(origin);
  const { default: Fetch } = await import("@11ty/eleventy-fetch");
  return Fetch(origin, { duration: "1d", type: "buffer" });
}

/**
 * Versão do vídeo para o site: { video, poster, width, height }, com os
 * caminhos no cache. Se o ffmpeg falhar, vale o original, sem capa.
 */
async function light(origin, log = () => {}) {
  const source = await read(origin);
  const name = crypto.createHash("sha1").update(VERSION).update(source).digest("hex").slice(0, 16);
  const file = (ending) => path.join(CACHE, `${name}${ending}`);
  const done = file(".json");

  const convert = async () => {
    if (await exists(done)) return JSON.parse(await fs.readFile(done, "utf8"));
    await fs.mkdir(CACHE, { recursive: true });
    const original = file(".original");
    await fs.writeFile(original, source);
    try {
      const report = await run(["-i", original, ...LIGHT, file(".mp4")]);
      await run(["-i", file(".mp4"), "-vf", "thumbnail", "-frames:v", "1", "-q:v", "4", file(".jpg")]);
      const [, width, height] = report.slice(report.lastIndexOf("Video:")).match(/, (\d{2,5})x(\d{2,5})/);
      const info = { video: file(".mp4"), poster: file(".jpg"), width: Number(width), height: Number(height) };
      const { size } = await fs.stat(info.video);
      log(`vídeo leve: ${(source.length / 1048576).toFixed(1)} MB viraram ${(size / 1048576).toFixed(1)} MB em ${width}x${height}`);
      await fs.writeFile(done, JSON.stringify(info));
      return info;
    } catch (error) {
      log(`não deu para converter o vídeo, vai o original: ${error.message.split("\n")[0]}`);
      return { video: original, poster: null };
    }
  };
  return (queue = queue.then(convert, convert));
}

/** Grava os arquivos registrados dentro da pasta final do site. */
async function writeAll(outputDir, log = () => {}) {
  await Promise.all(
    [...jobs].map(async ([url, file]) => {
      const target = path.join(outputDir, ...url.split("/").filter(Boolean).map(decodeURIComponent));
      const [from, to] = await Promise.all([fs.stat(file), fs.stat(target).catch(() => null)]);
      if (to?.size === from.size && to.mtimeMs >= from.mtimeMs) return;
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.copyFile(file, target);
    }),
  );
  if (jobs.size) log(`${jobs.size} arquivo(s) de design no site`);
}

module.exports = { ratio, reset, add, optimized, light, writeAll };
