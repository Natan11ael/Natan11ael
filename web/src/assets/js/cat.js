/**
 * O gato da abertura, sentado de costas (desenho em lib/drawings.js, movimentos
 * contínuos em home.css):
 *   1. Inclina a cabeça para o lado do ponteiro, e a orelha de lá se mexe.
 *   2. Sem ponteiro por perto (ou no celular), olha em volta sozinho.
 *   3. Mexe as orelhas e o rabo de vez em quando. Com um clique ou toque, se
 *      estica e dá uma rabanada.
 *
 * Só trabalha com a abertura na tela. Com movimento reduzido, fica parado.
 */
(() => {
    const cat = document.querySelector("[data-cat]");
    if (!cat || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const head = cat.querySelector("[data-cat-head]");
    const ears = cat.querySelectorAll(".cat__ear");
    const tail = document.querySelector("[data-cat-tail]");

    const WATCH_TIME = 3500; // quanto tempo o gato segue interessado depois do último movimento

    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let visible = false;
    let frame = 0;
    let watchingUntil = 0;

    const clamp = (value) => Math.min(1, Math.max(-1, value));
    const between = (min, max) => min + Math.random() * (max - min);

    const draw = () => {
        frame = 0;
        const rest = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y);
        now.x += (goal.x - now.x) * 0.12;
        now.y += (goal.y - now.y) * 0.12;
        head.setAttribute("transform", `translate(${(now.x * 6).toFixed(2)} ${(now.y * 4).toFixed(2)}) rotate(${(now.x * 6).toFixed(2)} 0 -175)`);
        if (visible && rest > 0.01) request();
    };
    const request = () => (frame ||= requestAnimationFrame(draw));

    const look = (x, y) => {
        goal.x = clamp(x);
        goal.y = clamp(y);
        request();
    };

    const twitch = (i) => {
        const turn = i ? 1 : -1;
        ears[i].animate(
            [{ transform: "none" }, { transform: `rotate(${turn * 14}deg)` }, { transform: `rotate(${turn * -5}deg)` }, { transform: "none" }],
            { duration: 340, easing: "ease-out" },
        );
    };

    const flick = () =>
        tail?.animate(
            [0, -16, -3, -13, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })),
            { duration: 1100, easing: "ease-in-out" },
        );

    /* 1. Ponteiro ----------------------------------------------------------- */
    const follow = (event) => {
        if (!visible) return;
        const box = head.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) / (window.innerWidth * 0.26);
        const y = (event.clientY - box.top - box.height * 0.6) / (window.innerHeight * 0.4);
        if (Math.sign(x) !== Math.sign(goal.x) && Math.abs(x) > 0.15) twitch(x > 0 ? 1 : 0);
        watchingUntil = performance.now() + WATCH_TIME;
        look(x, y);
    };
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("pointerdown", follow, { passive: true });

    /* 3. Clique ------------------------------------------------------------- */
    cat.addEventListener("click", () => {
        cat.animate([{ transform: "none" }, { transform: "scale(0.985, 1.05)" }, { transform: "scale(1.01, 0.985)" }, { transform: "none" }], {
            duration: 900,
            easing: "ease-in-out",
        });
        ears.forEach((_, i) => twitch(i));
        flick();
    });

    /* 2. Sozinho -------------------------------------------------------------
       A cada poucos segundos o gato faz uma coisa pequena. */
    let timer = 0;
    const live = () => {
        const watching = performance.now() < watchingUntil;
        const luck = Math.random();
        if (luck < 0.35) twitch(Math.random() < 0.5 ? 0 : 1);
        else if (luck < 0.5) flick();
        else if (!watching) look(between(-1, 1), between(-0.8, 0.5));
        timer = setTimeout(live, between(1100, 2600));
    };

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        clearTimeout(timer);
        if (visible) timer = setTimeout(live, 900);
    }).observe(cat);
})();
