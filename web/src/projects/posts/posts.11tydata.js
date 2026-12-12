const localizedPosts = require("../../../lib/localized-posts");

module.exports = localizedPosts({
  section: "/projects/",
  backLabel: { pt: "Todos os projetos", en: "All projects" },

  // Se o repositório de mesmo nome autorizou aparecer, a página dele
  // substitui esta (as duas teriam o mesmo endereço).
  isReplaced: ({ githubProjects = [], page }) =>
    githubProjects.some(({ slug }) => slug === page.fileSlug),
});
