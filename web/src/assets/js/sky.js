/**
 * O céu da home (HTML em index.njk e _includes/partials/scene.njk):
 *   1. A hora do dia acompanha a rolagem: noite até os projetos, clareando até o
 *      contato, onde o sol nasce. O cabeçalho usa a mesma cor.
 *   2. No fim da página o sol sobe um pouco. A cidade nunca sai do lugar.
 *   3. As estrelas somem com a abertura e voltam aos poucos, quando o escuro da
 *      cidade já clareou até a cor do céu.
 *   4. As estrelas só brilham no alto da página, e o gato e o planeta param
 *      quando ninguém os vê.
 *
 * Sem JS a página fica à noite, com tudo no lugar. Com movimento reduzido, o céu
 * ainda muda de cor, mas o sol já aparece no alto.
 */
(() => {
    const sky = document.querySelector("[data-sky]");
    const hero = document.querySelector("[data-hero]");
    if (!sky || !hero) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const header = document.querySelector(".site-header__sky");
    const [night, dawn, day] = sky.querySelectorAll("i");
    const stars = sky.querySelector("[data-stars] .stars");
    const nightfall = document.querySelector("[data-nightfall]");
    const sunrise = document.querySelector('[data-scene="sunrise"]');
    const sun = sunrise.querySelector("[data-star]");

    const range = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));
    const ease = (t) => t * t * (3 - 2 * t);

    /* Posições na página: medidas só quando o tamanho muda, não a cada quadro */
    let at = {};
    const measure = () => {
        const top = (id) => document.getElementById(id)?.getBoundingClientRect().top + window.scrollY;
        at = {
            view: window.innerHeight,
            nightfall: nightfall.getBoundingClientRect().top + window.scrollY,
            nightfallHeight: nightfall.offsetHeight,
            dawnFrom: top("achievements"),
            dawnTo: top("about"),
            dayTo: top("contact"),
            sunrise: sunrise.getBoundingClientRect().top + window.scrollY,
            sunriseHeight: sunrise.offsetHeight,
        };
        request();
    };

    let shown = window.scrollY; // a posição desenhada persegue a rolagem: fica macio
    let frame = 0;
    const draw = () => {
        frame = 0;
        const target = window.scrollY;
        shown = calm.matches || Math.abs(target - shown) < 0.5 ? target : shown + (target - shown) * 0.18;

        const a = ease(range(shown, at.dawnFrom, at.dawnTo));
        const b = ease(range(shown, at.dayTo - at.view * 1.1, at.dayTo - at.view * 0.15));
        dawn.style.opacity = a;
        day.style.opacity = b;
        // Coberta por inteiro, a hora de trás não precisa ser desenhada
        night.style.visibility = a === 1 || b === 1 ? "hidden" : "";
        dawn.style.visibility = b === 1 ? "hidden" : "";
        header.style.setProperty("--dawn", a);
        header.style.setProperty("--day", b);

        // Na abertura elas estão no céu; no anoitecer voltam quando a parte clara
        // entra na tela (as de cima ainda ficam atrás do escuro)
        const leaving = 1 - range(shown, at.nightfall * 0.25, at.nightfall * 0.6);
        const arriving = ease(range(shown, at.nightfall - at.nightfallHeight * 0.14, at.nightfall + at.nightfallHeight * 0.4));
        stars.style.opacity = 0.85 * Math.max(leaving, arriving) * (1 - range(shown, at.dawnFrom, at.dawnTo));

        if (shown + at.view > at.sunrise) {
            const t = calm.matches ? 1 : range(shown + at.view, at.sunrise + at.view * 0.1, at.sunrise + at.sunriseHeight);
            sun.style.transform = `translate3d(0, ${((1 - ease(t)) * at.sunriseHeight * 0.28).toFixed(1)}px, 0)`;
        }
        if (Math.abs(target - shown) >= 0.5) request();
    };
    const request = () => (frame ||= requestAnimationFrame(draw));

    window.addEventListener("scroll", request, { passive: true });
    calm.addEventListener("change", request);
    new ResizeObserver(measure).observe(document.body);
    window.addEventListener("resize", measure);
    measure();

    // Uma estrela por vez muda um pouco de brilho: o navegador redesenha só aquele ponto,
    // e não a tela inteira a cada quadro, como faria com uma animação contínua
    const glowing = [...stars.querySelectorAll("[data-glow]")];
    let twinkle = 0;
    new IntersectionObserver(([entry]) => {
        clearInterval(twinkle);
        if (entry.isIntersecting && !calm.matches) twinkle = setInterval(() => {
            glowing[Math.floor(Math.random() * glowing.length)].style.opacity = (0.45 + Math.random() * 0.55).toFixed(2);
        }, 450);
    }).observe(hero);

    // O que se mexe sozinho só trabalha enquanto aparece
    const onScreen = new IntersectionObserver((entries) =>
        entries.forEach(({ target, isIntersecting }) => target.classList.toggle("is-on-screen", isIntersecting)),
    );
    document.querySelectorAll("[data-scene], .showcase").forEach((area) => onScreen.observe(area));
})();
