const localizedPosts = require("../../../lib/localized-posts");

module.exports = localizedPosts({
  section: "/blog/",
  backLabel: { pt: "Todos os artigos", en: "All posts" },
});
