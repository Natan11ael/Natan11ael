# Portfólio — `web/`

Site pessoal publicado em **https://natan11ael.github.io/Natan11ael/**.
Gerado com [Eleventy](https://www.11ty.dev/) (HTML estático, sem framework no navegador).

## Comandos

```bash
npm install        # instala as dependências (uma vez)
npm start          # servidor local com recarga automática -> http://localhost:8080/Natan11ael/
npm run build      # gera o site final em _site/
```

O deploy é automático: todo push na `main` que altere `web/` roda
`.github/workflows/deploy-web.yml` e publica no GitHub Pages.
Branches de trabalho (ex.: `v2-comercial`) **não** são publicadas.

## Estrutura

```
web/
├── eleventy.config.js        configuração principal (plugins, prefixo /Natan11ael/)
├── config/
│   ├── collections.js        coleções: posts do blog e projetos
│   ├── filters.js            filtros dos templates (excerpt, datas, featured...)
│   └── shortcodes.js         {% icon %} (SVG embutido) e {% year %}
│
└── src/                      tudo que vira página
    ├── _data/                dados editáveis sem mexer em HTML
    │   ├── site.json         nome, cargo, contatos, redes, menu
    │   ├── skills.json       tecnologias da seção About
    │   └── timeline.json     itens da linha do tempo
    │
    ├── _includes/
    │   ├── layouts/
    │   │   ├── base.njk      esqueleto de toda página
    │   │   └── post.njk      página de um projeto/artigo
    │   ├── partials/         head.njk, header.njk, footer.njk
    │   └── components/       macros reutilizáveis: card, carousel, section-header
    │
    ├── assets/
    │   ├── css/
    │   │   ├── tokens.css    cores, fontes, espaçamentos (tema claro/escuro)
    │   │   ├── base.css      reset, tipografia, utilitários
    │   │   ├── layout.css    container, seções, cabeçalho, rodapé
    │   │   ├── components.css botões, cards, carrossel, formulário...
    │   │   └── pages/        home.css, post.css (só nas páginas que usam)
    │   ├── js/
    │   │   ├── main.js       menu mobile, sombra do header, destaque da seção
    │   │   ├── carousel.js   setas, pontos e arrastar do carrossel
    │   │   └── contact-form.js envio do formulário sem sair da página
    │   ├── img/              me.png, favicon.svg
    │   └── files/            resume.pdf
    │
    ├── blog/
    │   ├── index.njk         /blog/
    │   └── posts/            um .md por artigo (+ posts.11tydata.json)
    ├── projects/
    │   ├── index.njk         /projects/
    │   └── posts/            um .md por projeto (+ posts.11tydata.json)
    ├── index.njk             / (Home)
    ├── resume.njk            /resume/
    └── 404.njk               página de erro
```

## Como adicionar conteúdo

**Novo projeto** — crie `src/projects/posts/nome-do-projeto.md`:

```markdown
---
title: Nome do Projeto
date: 2026-12-01
type: GAME            # aparece como etiqueta (GAME, APP, API, AI, OS...)
image: /assets/img/projects/nome.png   # opcional (capa); sem ela usa a capa padrão
featured: true        # opcional: aparece primeiro nos destaques
description: Frase curta que aparece abaixo do título.   # opcional
---

Texto em Markdown...
```

**Novo artigo** — mesmo formato em `src/blog/posts/nome-do-artigo.md` (sem `type`).

Layout e endereço (`/projects/nome-do-projeto/`) vêm do `posts.11tydata.json`
da pasta — não é preciso repetir no arquivo. Use nomes de arquivo em
minúsculas com hífen: o nome vira a URL.

> Imagens: coloque o arquivo em `src/assets/img/` e use o caminho a partir da
> raiz (`/assets/img/...`). Não use links de imagem do GitHub do tipo
> `private-user-images...` — eles expiram em minutos.

## Convenções

- **Links**: sempre a partir da raiz (`/projects/`, `/assets/...`). O prefixo
  `/Natan11ael/` é adicionado no build — não escreva ele à mão.
- **CSS (BEM simplificado)**: `.bloco`, `.bloco__parte`, `.bloco--variação`,
  `.is-estado` (classes ligadas/desligadas pelo JS). Cores e medidas só via
  variáveis de `tokens.css`.
- **JS**: hooks por atributo `data-*` (ex.: `data-carousel`), nunca por classe
  de estilo. Tudo funciona sem JS; o JS só melhora.
- **Ícones**: `{% icon "fa:brands/github" %}` (Font Awesome) ou
  `{% icon "dev:react/react-original" %}` (Devicon). Os SVGs são embutidos no
  build — nada de CSS/fonte de ícones baixado pelo visitante.
- **Imagens** `<img>` são otimizadas no build (AVIF/WebP + tamanho fixo).
- **Comentários** em português, explicando o *porquê*.

## Créditos

Ícones: [Font Awesome Free](https://fontawesome.com) (CC BY 4.0) e
[Devicon](https://devicon.dev) (MIT). Fonte: Space Grotesk (Google Fonts).
