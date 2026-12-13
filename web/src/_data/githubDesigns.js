/**
 * {{ githubDesigns }} — designs dos repositórios do GitHub que autorizaram
 * aparecer no site. As regras estão em lib/github-designs.js; a prévia local,
 * em lib/design-preview.js.
 */
const { listRepos, listFiles, readFile, rawUrl } = require("../../lib/github-api");
const { collectDesigns } = require("../../lib/github-designs");
const media = require("../../lib/design-media");
const previews = require("../../lib/design-preview");
const site = require("./site.json");

const encodePath = (file) => file.split("/").map(encodeURIComponent).join("/");

module.exports = async function () {
  const log = (message) => console.log(`[designs] ${message}`);
  const token = process.env.GITHUB_TOKEN;
  media.reset();
  const local = previews.load(log);

  try {
    const designs = await collectDesigns({
      listRepos: async () => previews.withPreviews(await listRepos(site.githubUser, token), local, site.githubUser),
      listFiles: (repo) => local.get(repo.name)?.listFiles() ?? listFiles(repo, token),
      readFile: (repo, file) => local.get(repo.name)?.readFile(file) ?? readFile(repo, file),
      isPreview: (repo) => local.has(repo.name),
      // Imagem do GitHub: o plugin de imagens baixa e otimiza. Vídeo, capa de
      // vídeo e prévia local: o próprio site serve o arquivo (lib/design-media.js).
      media: (repo, slug) => (file, kind) => {
        const url = `/assets/designs/${slug}/${encodePath(file)}`;
        const source = local.get(repo.name);
        if (source) return { src: media.add(source.path(file), url), optimize: false };
        if (kind !== "image") return { src: media.add(rawUrl(repo, file), url), optimize: false };
        return { src: rawUrl(repo, file), optimize: true };
      },
      languages: site.languages,
      log,
    });
    log(`${designs.length / site.languages.length} autorizado(s) a aparecer`);
    return designs;
  } catch (error) {
    // Como nos projetos: no deploy, falhar mantém no ar a última versão boa.
    if (process.env.CI) throw error;
    log(`GitHub indisponível, seguindo sem os designs: ${error.message}`);
    return [];
  }
};
