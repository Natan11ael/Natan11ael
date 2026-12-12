/** "Guia de Início.md" -> "guia-de-inicio-md" */
const slugify = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Evita dois endereços iguais, o que pararia a publicação do site inteiro:
 * o segundo "guia" vira "guia-2". `used` é um Set com os já usados.
 */
const unique = (slug, used) => {
  let result = slug;
  for (let count = 2; used.has(result); count += 1) result = `${slug}-${count}`;
  used.add(result);
  return result;
};

module.exports = { slugify, unique };
