/**
 * Galeria dos designs.
 *   1. Filtro: os links do topo ([data-topic]) mostram um tópico por vez. O
 *      endereço acompanha (#videos), então dá para enviar o link já filtrado.
 *   2. Ampliar: clicar numa peça ([data-gallery-open]) abre ela no <dialog>
 *      ([data-lightbox]), com setas para a anterior e a próxima. Teclado: ← e →
 *      trocam, Esc fecha. No celular, arrastar para o lado também troca.
 *
 * O vídeo só existe na página enquanto está aberto. Assim nunca há dois
 * tocando juntos, o que derrubava a página de 60 para 30 quadros por segundo.
 *
 * Sem JS, a galeria aparece inteira, os links levam ao tópico e o vídeo abre
 * sozinho no navegador.
 */
(() => {
  /* 1. Filtro --------------------------------------------------------------- */
  const topics = [...document.querySelectorAll("[data-topic]")];
  const collections = [...document.querySelectorAll("[data-collection]")];

  function filter(id) {
    const chosen = collections.some((section) => section.id === id) ? id : "";
    collections.forEach((section) => (section.hidden = Boolean(chosen) && section.id !== chosen));
    topics.forEach((link) =>
      link.dataset.topic === chosen ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current"),
    );
  }

  topics.forEach((link) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const { topic } = link.dataset;
      history.replaceState(null, "", topic ? `#${topic}` : location.pathname + location.search);
      filter(topic);
    }),
  );
  if (topics.length) {
    filter(location.hash.slice(1));
    window.addEventListener("hashchange", () => filter(location.hash.slice(1)));
  }

  /* 2. Ampliar -------------------------------------------------------------- */
  const dialog = document.querySelector("[data-lightbox]");
  const openers = [...document.querySelectorAll("[data-gallery-open]")];
  if (!dialog || !openers.length || typeof dialog.showModal !== "function") return;

  const frame = dialog.querySelector("[data-lightbox-frame]");
  const caption = dialog.querySelector("[data-lightbox-caption]");
  const count = dialog.querySelector("[data-lightbox-count]");
  const arrows = [...dialog.querySelectorAll("[data-lightbox-prev], [data-lightbox-next]")];
  let visible = openers; // só as peças do tópico escolhido
  let current = 0;

  function toImage(opener) {
    const image = opener.querySelector("img").cloneNode();
    // Tela inteira: o navegador escolhe o maior tamanho gerado no build
    image.sizes = "100vw";
    image.loading = "eager";
    return image;
  }

  function toVideo(opener) {
    const video = document.createElement("video");
    const poster = opener.querySelector("img");
    if (poster) video.poster = poster.currentSrc || poster.src;
    if (opener.dataset.width) {
      video.width = opener.dataset.width;
      video.height = opener.dataset.height;
    }
    Object.assign(video, { src: opener.href, controls: true, autoplay: true, playsInline: true });
    return video;
  }

  /** Tira a peça da tela. O vídeo precisa parar e soltar o arquivo, ou segue baixando. */
  function clear() {
    const video = frame.querySelector("video");
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    frame.replaceChildren();
  }

  function show(index) {
    current = (index + visible.length) % visible.length;
    const opener = visible[current];
    const title = opener.closest("figure")?.querySelector("figcaption")?.textContent.trim() ?? "";
    clear();
    const media = "video" in opener.dataset ? toVideo(opener) : toImage(opener);
    media.setAttribute(media.tagName === "VIDEO" ? "aria-label" : "alt", title);
    frame.append(media);
    caption.textContent = title;
    count.textContent = visible.length > 1 ? `${current + 1} / ${visible.length}` : "";
  }

  openers.forEach((opener) =>
    opener.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return; // abrir o vídeo em outra aba
      event.preventDefault();
      visible = openers.filter((item) => !item.closest("[hidden]"));
      arrows.forEach((arrow) => (arrow.hidden = visible.length === 1));
      show(visible.indexOf(opener));
      dialog.showModal();
    }),
  );

  dialog.querySelector("[data-lightbox-close]").addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-lightbox-prev]").addEventListener("click", () => show(current - 1));
  dialog.querySelector("[data-lightbox-next]").addEventListener("click", () => show(current + 1));

  // A peça ocupa a moldura toda e se ajusta dentro dela (object-fit: contain):
  // a faixa vazia em volta ainda é a <img>, então conta como "fora da imagem"
  const outsidePicture = (media, event) => {
    const naturalWidth = media.naturalWidth ?? media.videoWidth;
    const naturalHeight = media.naturalHeight ?? media.videoHeight;
    const box = media.getBoundingClientRect();
    const scale = Math.min(box.width / naturalWidth, box.height / naturalHeight);
    const width = naturalWidth * scale;
    const height = naturalHeight * scale;
    const x = event.clientX - box.left - (box.width - width) / 2;
    const y = event.clientY - box.top - (box.height - height) / 2;
    return !naturalWidth || x < 0 || y < 0 || x > width || y > height;
  };

  // Clique fora da peça e dos botões fecha (mas o fim de um arraste, não)
  let swiped = false;
  dialog.addEventListener("click", (event) => {
    if (swiped) swiped = false;
    else if (event.target === dialog || event.target === frame) dialog.close();
    else if (event.target.tagName === "IMG" && outsidePicture(event.target, event)) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.target.tagName === "VIDEO") return; // ali as setas avançam o vídeo
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  let startX = null;
  frame.addEventListener("pointerdown", (event) => {
    // No vídeo, arrastar é da barra de progresso
    startX = event.target.tagName === "VIDEO" ? null : event.clientX;
  });
  frame.addEventListener("pointerup", (event) => {
    if (startX === null || visible.length === 1) return;
    const distance = event.clientX - startX;
    startX = null;
    if (Math.abs(distance) > 50) {
      swiped = true;
      show(current + (distance < 0 ? 1 : -1));
    }
  });

  dialog.addEventListener("close", clear);
})();
