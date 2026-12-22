// Uma página por documento: troca a lista de projetos pela lista dos
// documentos deles, cada um com o projeto e os vizinhos (anterior e próximo).
const toDocs = (projects) =>
  projects.flatMap((project) =>
    project.docs.map((doc, index) => ({
      ...doc,
      project,
      previous: project.docs[index - 1],
      next: project.docs[index + 1],
    })),
  );

module.exports = {
  pagination: { before: toDocs },
  eleventyComputed: {
    lang: ({ doc }) => doc?.project.lang,
    title: ({ doc }) => doc && `${doc.title} · ${doc.project.title}`,
    description: ({ doc }) => doc && (doc.summary || doc.project.description),
    canonicalUrl: ({ doc }) => doc?.canonicalUrl,
  },
};
