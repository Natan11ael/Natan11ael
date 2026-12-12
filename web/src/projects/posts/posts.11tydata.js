module.exports = {
  layout: "layouts/post.njk",
  backUrl: "/projects/",
  backLabel: "All projects",

  eleventyComputed: {
    // Se o repositório de mesmo nome autorizou aparecer, a página dele
    // substitui esta (as duas teriam o mesmo endereço).
    permalink: (data) => {
      const replaced = (data.githubProjects ?? []).some(({ slug }) => slug === data.page.fileSlug);
      return replaced ? false : `/projects/${data.page.fileSlug}/`;
    },
  },
};
