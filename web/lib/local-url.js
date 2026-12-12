/**
 * Endereço de uma página no idioma pedido. Português fica na raiz e os outros
 * idiomas numa pasta: "/projects/" em pt, "/en/projects/" em en.
 * Aceita endereço de qualquer idioma: ("/en/blog/", "pt") -> "/blog/".
 */
const site = require("../src/_data/site.json");

const [mainLang, ...otherLangs] = site.languages;
const prefix = new RegExp(`^/(${otherLangs.join("|")})(?=/)`);

module.exports = (url, lang) => {
  const path = (url || "/").replace(prefix, "");
  return lang === mainLang ? path : `/${lang}${path}`;
};
