/**
 * Galeria dos designs: clicar numa imagem abre ela ampliada, com setas para a
 * anterior e a próxima. Teclado: ← e → trocam, Esc fecha. No celular, arrastar
 * para o lado também troca.
 *
 * Hooks: [data-gallery-open] (botão em volta de cada imagem) e [data-lightbox]
 * (o <dialog>). Sem JS, a galeria continua inteira na página.
 */
(() => {
  const dialog = document.querySelector("[data-lightbox]");
  const openers = [...document.querySelectorAll("[data-gallery-open]")];
  if (!dialog || !openers.length || typeof dialog.showModal !== "function") return;

  const frame = dialog.querySelector("[data-lightbox-frame]");
  const caption = dialog.querySelector("[data-lightbox-caption]");
  const count = dialog.querySelector("[data-lightbox-count]");
  const single = openers.length === 1;
  let current = 0;

  dialog.querySelector("[data-lightbox-prev]").hidden = single;
  dialog.querySelector("[data-lightbox-next]").hidden = single;

  function show(index) {
    current = (index + openers.length) % openers.length;
    const opener = openers[current];
    const image = opener.querySelector("img").cloneNode();
    // Tela inteira: o navegador escolhe o maior tamanho gerado no build
    image.sizes = "100vw";
    image.loading = "eager";
    image.alt = opener.closest("figure")?.querySelector("figcaption")?.textContent.trim() ?? "";
    frame.replaceChildren(image);
    caption.textContent = image.alt;
    count.textContent = single ? "" : `${current + 1} / ${openers.length}`;
  }

  openers.forEach((opener, index) =>
    opener.addEventListener("click", () => {
      show(index);
      dialog.showModal();
    }),
  );

  dialog.querySelector("[data-lightbox-close]").addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-lightbox-prev]").addEventListener("click", () => show(current - 1));
  dialog.querySelector("[data-lightbox-next]").addEventListener("click", () => show(current + 1));

  // A imagem ocupa a moldura toda e se ajusta dentro dela (object-fit: contain):
  // a faixa vazia em volta ainda é a <img>, então conta como "fora da imagem"
  const outsidePicture = (image, event) => {
    const box = image.getBoundingClientRect();
    const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    const x = event.clientX - box.left - (box.width - width) / 2;
    const y = event.clientY - box.top - (box.height - height) / 2;
    return !image.naturalWidth || x < 0 || y < 0 || x > width || y > height;
  };

  // Clique fora da imagem e dos botões fecha (mas o fim de um arraste, não)
  let swiped = false;
  dialog.addEventListener("click", (event) => {
    if (swiped) swiped = false;
    else if (event.target === dialog || event.target === frame) dialog.close();
    else if (event.target.parentElement === frame && outsidePicture(event.target, event)) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  let startX = null;
  frame.addEventListener("pointerdown", (event) => (startX = event.clientX));
  frame.addEventListener("pointerup", (event) => {
    if (startX === null || single) return;
    const distance = event.clientX - startX;
    startX = null;
    if (Math.abs(distance) > 50) {
      swiped = true;
      show(current + (distance < 0 ? 1 : -1));
    }
  });

  dialog.addEventListener("close", () => frame.replaceChildren());
})();
