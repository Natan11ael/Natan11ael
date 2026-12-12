/**
 * Comportamentos globais (todas as páginas):
 *   1. Menu do celular/tablet: abre/fecha, fecha com Esc ou ao escolher um link
 *   2. Sombra no cabeçalho depois de rolar a página
 *   3. Esconde o botão do WhatsApp perto do contato e do rodapé
 *   4. Na Home, destaca no menu o link da seção que está na tela
 */
(() => {
    const header = document.querySelector("[data-site-header]");
    if (!header) return;

    const toggle = header.querySelector("[data-nav-toggle]");
    const nav = header.querySelector("[data-site-nav]");

    /* 1. Menu mobile ------------------------------------------------------- */
    const isOpen = () => header.classList.contains("is-open");

    const setOpen = (open) => {
        header.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        document.body.classList.toggle("has-open-nav", open);
    };

    toggle.addEventListener("click", () => setOpen(!isOpen()));

    nav.addEventListener("click", (event) => {
        if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isOpen()) {
            setOpen(false);
            toggle.focus();
        }
    });

    // Se a tela crescer até o layout de desktop, fecha o painel
    matchMedia("(min-width: 961px)").addEventListener("change", (event) => {
        if (event.matches) setOpen(false);
    });

    /* 2. Sombra do cabeçalho ----------------------------------------------- */
    const updateShadow = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    updateShadow();
    window.addEventListener("scroll", updateShadow, { passive: true });

    /* 3. Botão do WhatsApp -------------------------------------------------- */
    const whatsapp = document.querySelector("[data-whatsapp-button]");
    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) =>
            isIntersecting ? visible.add(target) : visible.delete(target),
        );
        whatsapp.classList.toggle("is-hidden", visible.size > 0);
    });
    document.querySelectorAll("#contact, .site-footer").forEach((area) => observer.observe(area));

    /* 4. Destaque da seção visível (scrollspy) ----------------------------- */
    const links = [...header.querySelectorAll("[data-section]")];
    const sections = links
        .map((link) => document.getElementById(link.dataset.section))
        .filter(Boolean);
    if (!sections.length) return;

    // A seção ativa é a que cruza uma "linha" imaginária a 45% da altura da tela
    const updateActive = () => {
        const line = window.innerHeight * 0.45;
        const current = sections.find((section) => {
            const rect = section.getBoundingClientRect();
            return rect.top <= line && rect.bottom > line;
        });
        links.forEach((link) => link.classList.toggle("is-active", link.dataset.section === current?.id));
    };

    let frame = 0;
    const scheduleUpdate = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
})();
