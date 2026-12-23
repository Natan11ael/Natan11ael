/**
 * {{ githubDesigns }} — assets dos repositórios do GitHub que autorizaram
 * aparecer no site. As regras estão em lib/github-designs.js.
 */
const fs = require("node:fs");
const path = require("node:path");
const { rawUrl } = require("../../lib/github-api");
const { collectDesigns } = require("../../lib/github-designs");
const { parseList, LIST } = require("../../lib/github-projects");
const media = require("../../lib/design-media");
const localRepos = require("../../lib/local-repos");
const { openRepositories } = require("../../lib/repositories");
const site = require("./site.json");

const listFile = path.join(__dirname, "..", "..", "..", LIST);
const encodePath = (file) => file.split("/").map(encodeURIComponent).join("/");

module.exports = async function () {
  const log = (message) => console.log(`[designs] ${message}`);
  media.reset();

  try {
    const list = parseList(fs.readFileSync(listFile, "utf8"));
    // No "npm start", a pasta do projeto neste computador vale mais que o GitHub
    const { listRepos, listFiles, readFile, localPath, copy } = openRepositories({ user: site.githubUser, list, localPublic: true });

    // De onde o arquivo sai: a pasta local, uma cópia (privado) ou o GitHub
    const originOf = async (repo, file) => localPath(repo, file) ?? (repo.private ? copy(repo, file) : rawUrl(repo, file));

    const designs = await collectDesigns({
      list,
      listRepos,
      listFiles,
      readFile,
      showPreviews: localRepos.active(),
      media: (repo, slug) => {
        const url = (file) => `/assets/designs/${slug}/${encodePath(file)}`;
        const image = async (file) => {
          const origin = await originOf(repo, file);
          if (localPath(repo, file)) return { src: media.add(origin, url(file)), optimize: false, origin };
          return { src: repo.private ? media.optimized(origin) : origin, optimize: true, origin };
        };
        return async ({ kind, file, poster }) => {
          if (kind === "image") return image(file);
          const { video, poster: frame, ...size } = await media.light(await originOf(repo, file), (message) => log(`${repo.name}: ${file}, ${message}`));
          return {
            ...size,
            src: media.add(video, url(file)),
            poster: poster ? await image(poster) : frame && { src: media.add(frame, url(`${file}.jpg`)), optimize: false },
          };
        };
      },
      languages: site.languages,
      log,
    });
    await Promise.all(designs.flatMap(({ collage }) => collage.map(async (item) => (item.ratio = await media.ratio(item.origin)))));
    log(`${designs.length / site.languages.length} autorizado(s) a aparecer`);
    return designs;
  } catch (error) {
    // Como nos projetos: no deploy, falhar mantém no ar a última versão boa.
    if (process.env.CI) throw error;
    log(`GitHub indisponível, seguindo sem os designs: ${error.message}`);
    return [];
  }
};
