/**
 * Formulário de contato:
 *   1. Envia para o Formspree sem sair da página e mostra o resultado
 *      (enviando / enviado / erro) ao lado do botão.
 *   2. Links com data-project-type="Sites" já deixam essa opção escolhida.
 *
 * Sem JS, o formulário é enviado normalmente e o Formspree exibe a própria
 * página de confirmação.
 */
(() => {
    const MESSAGES = {
        sending: "Sending…",
        success: "Request sent! I'll get back to you soon.",
        error: "Couldn't send right now. Please try again or email me directly.",
    };

    document.querySelectorAll("[data-contact-form]").forEach((form) => {
        const status = form.querySelector("[data-form-status]");
        const button = form.querySelector('button[type="submit"]');

        const setStatus = (state) => {
            status.dataset.state = state;
            status.textContent = MESSAGES[state];
        };

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            button.disabled = true;
            setStatus("sending");

            try {
                const response = await fetch(form.action, {
                    method: "POST",
                    body: new FormData(form),
                    headers: { Accept: "application/json" },
                });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);

                form.reset();
                setStatus("success");
            } catch {
                setStatus("error");
            } finally {
                button.disabled = false;
            }
        });
    });

    const typeField = document.querySelector("[data-project-type-field]");
    document.querySelectorAll("[data-project-type]").forEach((link) => {
        link.addEventListener("click", () => {
            const type = link.dataset.projectType;
            const exists = [...(typeField?.options ?? [])].some((option) => option.value === type);
            if (exists) typeField.value = type;
        });
    });
})();
