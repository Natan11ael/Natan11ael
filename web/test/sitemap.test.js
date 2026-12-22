const assert = require("node:assert/strict");
const { test } = require("node:test");
const { publicUrls, sitemap } = require("../lib/sitemap");

const SITE = "https://exemplo.com";
const page = (url, { canonical = url, robots = "" } = {}) => ({
  url,
  content: `<!DOCTYPE html><html lang="pt-BR"><head>${robots && `<meta name="robots" content="${robots}">`}<link rel="canonical" href="${SITE}${canonical}"></head></html>`,
});

test("só entram páginas que podem aparecer na busca", () => {
  const pages = [
    page("/projects/"),
    page("/"),
    page("/404.html", { robots: "noindex" }),
    page("/en/docs/", { canonical: "/docs/" }),
    { url: "/robots.txt", content: "User-agent: *" },
    { url: false, content: "" },
  ];
  assert.deepEqual(publicUrls(pages, SITE), [`${SITE}/`, `${SITE}/projects/`]);
});

test("o mapa é um XML válido, sem data inventada", () => {
  const xml = sitemap([page("/a&b/", { canonical: "/a&b/" })], SITE);
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset /);
  assert.match(xml, /<loc>https:\/\/exemplo\.com\/a&amp;b\/<\/loc>/);
  assert.doesNotMatch(xml, /lastmod/);
});
