/**
 * {{ githubDesigns }} — assets dos repositórios do GitHub que autorizaram
 * aparecer no site. As regras estão em lib/github-designs.js.
 */
const { listRepos, listFiles, readFile, rawUrl } = require("../../lib/github-api");
const { collectDesigns } = require("../../lib/github-designs");
const media = require("../../lib/design-media");
const localRepos = require("../../lib/local-repos");
const site = require("./site.json");

const encodePath = (file) => file.split("/").map(encodeURIComponent).join("/");

module.exports = async function () {
  const log = (message) => console.log(`[designs] ${message}`);
  const token = process.env.GITHUB_TOKEN;
  media.reset();

  // No "npm start", a pasta do projeto neste computador vale mais que o GitHub
  const local = new Map();
  const here = (repo) => {
    if (!local.has(repo.name)) local.set(repo.name, localRepos.active() ? localRepos.find(repo.name) : null);
    return local.get(repo.name);
  };

  try {
    const designs = await collectDesigns({
      listRepos: () => listRepos(site.githubUser, token),
      listFiles: (repo) => here(repo)?.listFiles() ?? listFiles(repo, token),
      readFile: (repo, file) => here(repo)?.readFile(file) ?? readFile(repo, file),
      showPreviews: localRepos.active(),
      media: (repo, slug) => {
        const url = (file) => `/assets/designs/${slug}/${encodePath(file)}`;
        const image = (file) =>
          here(repo) ? { src: media.add(here(repo).path(file), url(file)), optimize: false } : { src: rawUrl(repo, file), optimize: true };
        return async ({ kind, file, poster }) => {
          if (kind === "image") return image(file);
          const { video, poster: frame, ...size } = await media.light(here(repo)?.path(file) ?? rawUrl(repo, file), (message) => log(`${repo.name}: ${file}, ${message}`));
          return {
            ...size,
            src: media.add(video, url(file)),
            poster: poster ? image(poster) : frame && { src: media.add(frame, url(`${file}.jpg`)), optimize: false },
          };
        };
      },
      languages: site.languages,
      log,
    });
    await Promise.all(designs.flatMap(({ collage }) => collage.map(async (item) => (item.ratio = await media.ratio(item.src)))));
    log(`${designs.length / site.languages.length} autorizado(s) a aparecer`);
    return designs;
  } catch (error) {
    // Como nos projetos: no deploy, falhar mantém no ar a última versão boa.
    if (process.env.CI) throw error;
    log(`GitHub indisponível, seguindo sem os designs: ${error.message}`);
    return [];
  }
};
