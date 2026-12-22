/**
 * Desenhos que funcionam (serviços): cada um faz a sua animação uma vez ao
 * entrar na tela e de novo quando recebe o ponteiro, o toque ou o foco.
 * As animações ficam em home.css; aqui só entra e sai a classe .is-playing.
 */
(() => {
    const LENGTH = 1700; // a mais longa das animações, em ms
    const items = document.querySelectorAll("[data-play]");

    const play = (item) => {
        if (item.classList.contains("is-playing")) return;
        item.classList.add("is-playing");
        setTimeout(() => item.classList.remove("is-playing"), LENGTH);
    };

    const seen = new IntersectionObserver(
        (entries) => {
            entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
                seen.unobserve(target);
                play(target);
            });
        },
        { threshold: 0.6 },
    );

    items.forEach((item) => {
        seen.observe(item);
        ["pointerenter", "focusin"].forEach((type) => item.addEventListener(type, () => play(item)));
    });
})();
