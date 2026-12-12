/**
 * Escolhe o texto no idioma pedido.
 * Aceita "texto" (igual em todos) ou { "pt": "...", "en": "..." }.
 */
module.exports = (value, lang) => {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object") return value[lang] ?? value.en ?? value.pt ?? "";
  return "";
};
