/** Só https: impede links "javascript:" ou sem criptografia no site. */
module.exports = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
};
