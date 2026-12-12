/**
 * Formulário de contato: envia para o Formspree sem sair da página e mostra
 * o resultado (enviando / enviado / erro) logo abaixo do botão.
 *
 * Sem JS, o formulário é enviado normalmente e o Formspree exibe a própria
 * página de confirmação.
 */
(() => {
    const MESSAGES = {
        sending: "Sending…",
        success: "Message sent! I'll get back to you soon.",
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
})();
