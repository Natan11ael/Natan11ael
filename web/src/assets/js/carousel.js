/**
 * Carrossel de cards (HTML em _includes/components/carousel.njk).
 *
 * Usa a rolagem nativa do navegador (scroll-snap) e acrescenta:
 *   - setas anterior/próximo em ciclo (depois do último volta ao primeiro)
 *   - pontos indicadores sincronizados com o card visível
 *   - arrastar com o mouse no desktop, sem disparar o clique do card
 *   - controles escondidos quando todos os cards já cabem na tela
 *
 * Sem JS ele continua funcionando como uma faixa rolável.
 */
(() => {
    const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const scrollBehavior = () => (prefersReducedMotion.matches ? "auto" : "smooth");

    document.querySelectorAll("[data-carousel]").forEach((root) => {
        const track = root.querySelector("[data-carousel-track]");
        const slides = [...track.children];
        const dots = [...root.querySelectorAll("[data-carousel-dot]")];
        const prev = root.querySelector("[data-carousel-prev]");
        const next = root.querySelector("[data-carousel-next]");
        if (!slides.length) return;

        const maxScroll = () => track.scrollWidth - track.clientWidth;
        const atStart = () => track.scrollLeft <= 2;
        const atEnd = () => track.scrollLeft >= maxScroll() - 2;
        const slideLeft = (i) => slides[i].offsetLeft - slides[0].offsetLeft;

        // Índice do card mais próximo do início da faixa
        const currentIndex = () => {
            if (atEnd()) return slides.length - 1;
            let best = 0;
            slides.forEach((_, i) => {
                if (Math.abs(slideLeft(i) - track.scrollLeft) < Math.abs(slideLeft(best) - track.scrollLeft)) {
                    best = i;
                }
            });
            return best;
        };

        const goTo = (i) => {
            const index = (i + slides.length) % slides.length;
            track.scrollTo({ left: Math.min(slideLeft(index), maxScroll()), behavior: scrollBehavior() });
        };

        /* Pontos indicadores ---------------------------------------------- */
        const updateDots = () => {
            const active = currentIndex();
            dots.forEach((dot, i) => {
                dot.classList.toggle("is-active", i === active);
                if (i === active) dot.setAttribute("aria-current", "true");
                else dot.removeAttribute("aria-current");
            });
        };

        let frame = 0;
        track.addEventListener(
            "scroll",
            () => {
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(updateDots);
            },
            { passive: true },
        );

        dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));

        /* Setas (em ciclo) ------------------------------------------------- */
        next?.addEventListener("click", () => (atEnd() ? goTo(0) : goTo(currentIndex() + 1)));
        prev?.addEventListener("click", () =>
            atStart() ? track.scrollTo({ left: maxScroll(), behavior: scrollBehavior() }) : goTo(currentIndex() - 1),
        );

        /* Arrastar com o mouse --------------------------------------------- */
        let startX = 0;
        let startScroll = 0;
        let dragging = false;
        let moved = false;

        track.addEventListener("pointerdown", (event) => {
            if (event.pointerType !== "mouse" || event.button !== 0) return;
            dragging = true;
            moved = false;
            startX = event.clientX;
            startScroll = track.scrollLeft;
        });

        track.addEventListener("pointermove", (event) => {
            if (!dragging) return;
            const delta = event.clientX - startX;
            if (!moved && Math.abs(delta) > 5) {
                moved = true;
                track.classList.add("is-dragging");
                track.setPointerCapture(event.pointerId);
            }
            if (moved) track.scrollLeft = startScroll - delta;
        });

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            if (!moved) return;
            const target = currentIndex();
            track.classList.remove("is-dragging");
            goTo(target);
        };

        track.addEventListener("pointerup", endDrag);
        track.addEventListener("pointercancel", endDrag);

        // Depois de arrastar, o "soltar" não deve abrir o card
        track.addEventListener(
            "click",
            (event) => {
                if (moved) {
                    event.preventDefault();
                    event.stopPropagation();
                    moved = false;
                }
            },
            true,
        );

        /* Esconde controles quando não há o que rolar ---------------------- */
        const updateStatic = () => {
            root.classList.toggle("is-static", maxScroll() <= 2);
            updateDots();
        };

        new ResizeObserver(updateStatic).observe(track);
        updateStatic();
    });
})();
