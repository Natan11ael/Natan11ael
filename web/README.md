# Portfólio — `web/`

Site pessoal publicado em **https://natan11ael.github.io/Natan11ael/**.
Gerado com [Eleventy](https://www.11ty.dev/) (HTML estático, sem framework no navegador).

## Comandos

```bash
npm install        # instala as dependências (uma vez)
npm start          # servidor local com recarga automática -> http://localhost:8080/Natan11ael/
npm run build      # gera o site final em _site/
npm test           # confere as regras de permissão dos projetos
```

Mudou algo em `config/` ou `lib/`? Pare e rode `npm start` de novo: o servidor
local não recarrega esses arquivos sozinho.

O deploy é automático: todo push na `main` que altere `web/` roda
`.github/workflows/deploy-web.yml` e publica no GitHub Pages. O mesmo workflow
roda uma vez por dia para buscar novidades dos projetos.
Branches de trabalho (ex.: `v2-comercial`) **não** são publicadas.

## Estrutura

```
web/
├── eleventy.config.js        configuração principal (plugins, prefixo /Natan11ael/)
├── config/
│   ├── collections.js        coleções: posts do blog e projetos
│   ├── filters.js            filtros dos templates (excerpt, datas, featured...)
│   └── shortcodes.js         {% icon %} (SVG embutido) e {% year %}
├── lib/
│   ├── github-projects.js    coletor: lê os repositórios e aplica a permissão
│   ├── localized.js          escolhe o texto em pt ou en (filtro "t")
│   ├── local-url.js          endereço da página em cada idioma (filtro "localUrl")
│   └── localized-posts.js    gera cada .md nos dois idiomas
├── test/                     testes do coletor e dos endereços por idioma
├── docs/plano-comercial.md   o que foi aprovado e a ordem de produção
│
└── src/                      tudo que vira página
    ├── _data/                dados editáveis sem mexer em HTML
    │   ├── site.json         marca, nome, cargo, contatos, redes, menu
    │   ├── services.json     serviços oferecidos (textos em pt e en)
    │   ├── process.json      etapas de "Como eu trabalho" (pt e en)
    │   ├── guarantees.json   garantias ao cliente (pt e en)
    │   ├── quoteForm.json    opções do formulário de orçamento (pt e en)
    │   ├── ui.json           textos fixos: botões, títulos, campos (pt e en)
    │   ├── githubProjects.js projetos do GitHub autorizados (automático)
    │   ├── skills.json       tecnologias da seção About
    │   └── achievements.json vitrine de feitos que não têm repositório (pt e en)
    │
    ├── _includes/
    │   ├── layouts/
    │   │   ├── base.njk      esqueleto de toda página
    │   │   └── post.njk      página de um projeto/artigo
    │   ├── partials/         head, header, footer, whatsapp-button
    │   ├── privacy/          texto da política de privacidade (pt e en)
    │   └── components/       macros: card, achievement-card, carousel, contact-card...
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
    │   └── posts/            um .md por artigo (+ posts.11tydata.js)
    ├── projects/
    │   ├── index.njk         /projects/
    │   ├── github.njk        uma página por projeto do GitHub (automático)
    │   └── posts/            projetos manuais, um .md cada (+ posts.11tydata.js)
    ├── index.njk             / (Home)
    ├── resume.njk            /resume/
    ├── privacy.njk           /privacy/
    └── 404.njk               página de erro
```

## Idiomas

Português fica no endereço principal (`/projects/`) e inglês em `/en/`
(`/en/projects/`). Cada página é um arquivo só, gerado uma vez por idioma.

- **Textos fixos** (botões, títulos): `src/_data/ui.json`, sempre com `pt` e `en`.
- **Nos templates**: `{{ ui.contact | t(lang) }}` para textos e
  `{{ "/projects/" | localUrl(lang) }}` para links.
- **Componentes**: importe com `with context`, para a macro saber o idioma:
  `{% from "components/card.njk" import card with context %}`.
- **Artigos e projetos manuais** saem nos dois idiomas. `title` e `description`
  aceitam `{ pt: ..., en: ... }`. Se o texto existe só em português, ponha
  `onlyLang: pt` e ele não aparece no site em inglês.

## Contato

Tudo em `src/_data/site.json`:

- `whatsapp`: número (com 55 e DDD, só dígitos) e a mensagem pronta em pt e en.
- `booking`: link do Cal.com. Vazio, o cartão da agenda não aparece.
- `contactForm`: endereço do Formspree que recebe os pedidos de orçamento.

Os pedidos chegam no e-mail com os campos em português, em qualquer idioma do
site. Para o formulário abrir com um serviço já escolhido, use
`<a href="#contact" data-project-type="Sites">` na Home.

## Privacidade e estatísticas

- **Política de privacidade:** `/privacy/` e `/en/privacy/`. O texto fica em
  `src/_includes/privacy/pt.njk` e `en.njk`; a data, em `src/privacy.njk`.
  Mudou o formulário ou entrou um serviço novo? Atualize os três.
- **Contador de visitas** (Cloudflare Web Analytics, grátis e sem cookies):
  1. Crie a conta em <https://dash.cloudflare.com> e abra **Web Analytics**.
  2. **Add a site**, com o endereço `natan11ael.github.io`.
  3. Em **Manage site**, copie só o valor de `"token"` do código mostrado.
  4. Cole em `analyticsToken`, no `src/_data/site.json`.

  Vazio, o contador não é carregado e a política diz que o site não conta
  visitas. O valor aparece no HTML de todas as páginas: não é uma senha. Ele só
  entra no site publicado, não no `npm start`.
- **Sem arquivos de terceiros:** a fonte e os ícones saem do próprio site. Antes
  de incluir vídeo, mapa ou fonte de outro endereço, lembre que o IP de quem
  visita vai para lá, e a política precisa dizer isso.

## Projetos do GitHub

O site busca sozinho os repositórios públicos de `githubUser` (em `site.json`).
**Quem autoriza é o próprio projeto:** ele só aparece se tiver um arquivo
`portfolio.json` na raiz da branch principal com `"show": true`.

O mínimo:

```json
{ "show": true }
```

Completo (tudo além de `show` é opcional):

```json
{
  "show": true,
  "title": "Nome do Projeto",
  "type": "APP",
  "summary": { "pt": "Frase curta em português", "en": "Short sentence in English" },
  "highlights": ["Primeiro destaque", "Segundo destaque"],
  "tech": ["TypeScript", "Node.js"],
  "cover": "docs/capa.png",
  "demo": "https://exemplo.com",
  "featured": true,
  "result": { "pt": "O que o projeto alcançou", "en": "What the project achieved" },
  "service": "Aplicativos",
  "client": { "name": "Nome do cliente", "approved": true }
}
```

- `summary`, `result` e `highlights` aceitam um texto/lista só ou um por idioma (`pt`, `en`).
- `result`: com esse campo, o projeto entra também na vitrine de feitos da Home.
  Escreva só o que dá para comprovar.
- `service`: título em português de um serviço (`services.json`). Mostra na
  vitrine o botão que abre o formulário com esse serviço escolhido.
- `cover` é um caminho dentro do repositório ou um link `https://`.
- Sem `summary`, `tech` ou `demo`, o site usa a descrição, a linguagem e o
  site cadastrados no repositório.
- `client`: inclua em todo projeto feito para cliente. Com esse campo, o
  projeto só aparece quando `approved` for `true`. Marque só depois que o
  cliente autorizar.
- Para tirar do site, troque para `"show": false` ou apague o arquivo.
- Repositórios privados e forks nunca aparecem.

A mudança entra no site na atualização diária, ou na hora em *Actions →
Deploy do Portfolio (web) → Run workflow*. O build mostra no log, com o motivo,
cada projeto que tem o arquivo mas ficou de fora.

## Como adicionar conteúdo

**Projeto manual** (sem repositório público) — crie `src/projects/posts/nome-do-projeto.md`:

```markdown
---
title: Nome do Projeto
date: 2026-12-01
type: GAME            # aparece como etiqueta (GAME, APP, API, AI, OS...)
image: /assets/img/projects/nome.png   # opcional (capa); sem ela usa a capa padrão
featured: true        # opcional: aparece primeiro nos destaques
description: Frase curta que aparece abaixo do título.   # opcional
onlyLang: pt          # opcional: não aparece no outro idioma
draft: true           # opcional: rascunho, não aparece no site
---

Texto em Markdown...
```

**Novo artigo** — mesmo formato em `src/blog/posts/nome-do-artigo.md` (sem `type`).

**Rascunhos** — com `draft: true` o arquivo fica guardado, mas não vira página
nem aparece em listas. Escreveu o texto de verdade? Apague essa linha. Os
projetos e artigos de exemplo estão todos assim.

**Seções vazias** — sem nenhum projeto (ou artigo) publicado no idioma, a seção
some da página inicial e do menu, e `/projects/` (ou `/blog/`) mostra um aviso.
Volta tudo sozinho com o primeiro item.

Layout e endereço (`/projects/nome-do-projeto/`) vêm do arquivo `posts.11tydata`
da pasta — não é preciso repetir no arquivo. Use nomes de arquivo em
minúsculas com hífen: o nome vira a URL.

> Imagens: coloque o arquivo em `src/assets/img/` e use o caminho a partir da
> raiz (`/assets/img/...`). Não use links de imagem do GitHub do tipo
> `private-user-images...` — eles expiram em minutos.

## Convenções

- **Links**: sempre a partir da raiz (`/projects/`, `/assets/...`). O prefixo
  `/Natan11ael/` é adicionado no build — não escreva ele à mão.
- **Dois idiomas**: textos `{ "pt": "...", "en": "..." }` passam pelo filtro
  `t`: `{{ service.title | t(lang) }}`. Edite sempre os dois.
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
[Devicon](https://devicon.dev) (MIT). Fonte:
[Space Grotesk](https://github.com/floriankarsten/space-grotesk) (OFL 1.1).
