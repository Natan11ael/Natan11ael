module.exports = async function (eleventyConfig) {
  // Prepends pathPrefix (below) to every root-relative href/src in the HTML,
  // e.g. /assets/css/base.css -> /Natan11ael/assets/css/base.css
  const { HtmlBasePlugin } = await import("@11ty/eleventy");
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Posts are read explicitly from this folder, not inferred by tag
  eleventyConfig.addCollection("posts", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/blog/posts/*.md")
      .sort((a, b) => b.date - a.date);
  });

  eleventyConfig.addCollection("projs", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/proj/posts/*.md")
      .sort((a, b) => b.date - a.date);
  });

  // Strips rendered HTML down to a short, clean text preview for blog cards
  eleventyConfig.addFilter("excerpt", (content, length = 140) => {
    const text = String(content)
      .replace(/(<([^>]+)>)/gi, "")
      .replace(/\s+/g, " ")
      .trim();
    return text.length > length ? `${text.slice(0, length).trim()}…` : text;
  });

  // Formats a post's date for display on its card
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return new Date(dateObj).toLocaleDateString("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  });

  // Blog has no JSON to flag posts in, so front matter carries `featured: true`.
  // Falls back to the most recent posts when nothing is flagged.
  eleventyConfig.addFilter("featuredPosts", (posts, limit = 3) => {
    const flagged = posts.filter((post) => post.data.featured);
    const unflagged = posts.filter((post) => !post.data.featured);
    const combined = [...flagged, ...unflagged];
    return combined.slice(0, limit);
  });

  eleventyConfig.addPassthroughCopy("src/assets");

  return {
    // Site is served from https://natan11ael.github.io/Natan11ael/ (GitHub Pages
    // of the profile repo), so every root-relative URL gets this prefix.
    pathPrefix: "/Natan11ael/",
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};