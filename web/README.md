# Portfólio — `web/`

Site pessoal publicado em **https://kattec.com.br/**.
Gerado com [Eleventy](https://www.11ty.dev/) (HTML estático, sem framework no navegador).

## Comandos

```bash
npm install        # instala as dependências (uma vez)
npm start          # servidor local com recarga automática -> http://localhost:8080/
npm run build      # gera o site final em _site/
npm test           # confere as regras de permissão dos projetos
```

Mudou algo em `config/` ou `lib/`? Pare e rode `npm start` de novo: o servidor
local não recarrega esses arquivos sozinho.

O deploy é automático: todo push na `main` que altere `web/` roda
`.github/workflows/deploy-web.yml` e publica no GitHub Pages. O mesmo workflow
roda a cada 3 horas para buscar novidades dos projetos.
Branches de trabalho (ex.: `v2-comercial`) **não** são publicadas.

## Domínio

O site responde em `kattec.com.br`, registrado no Registro.br. O endereço
antigo, `natan11ael.github.io/Natan11ael/`, redireciona sozinho para ele.

- **GitHub:** o domínio fica em *Settings → Pages → Custom domain*, com
  *Enforce HTTPS* marcado. O arquivo `CNAME` não é usado, porque o site sai por
  um workflow próprio. Na conta, *Settings → Pages* mantém o domínio
  verificado, com um registro TXT que não deve ser apagado.
- **DNS no Registro.br**, na zona do domínio:

  | Tipo  | Nome  | Valor                                                    |
  | ----- | ----- | -------------------------------------------------------- |
  | A     | vazio | 185.199.108.153, .109.153, .110.153 e .111.153 (4 linhas) |
  | AAAA  | vazio | 2606:50c0:8000::153 até 8003::153 (4 linhas)              |
  | CNAME | www   | natan11ael.github.io                                     |

  Outros registros A, AAAA ou um curinga (`*`) impedem o certificado HTTPS.

## Nova versão

1. Descreva as mudanças no topo do `CHANGELOG.md` e rode
   `npm version 2.1.0 --no-git-tag-version`, com o número novo.
2. Envie para a `main` e espere a publicação do site terminar.
3. Copie as notas para um arquivo `notas.txt`, com o título da versão na
   primeira linha e uma linha em branco depois. Então crie e envie a tag:

   ```bash
   git tag -a v2.1.0 --cleanup=verbatim -F notas.txt
   git push origin v2.1.0
   ```

O workflow `.github/workflows/release.yml` publica a release com o título e a
descrição da tag.

## Estrutura

```
web/
├── CHANGELOG.md              histórico de versões (as mesmas notas das releases)
├── eleventy.config.js        configuração principal (plugins, imagens)
├── config/
│   ├── collections.js        coleções: posts do blog, projetos e designs
│   ├── filters.js            filtros dos templates (excerpt, datas, featured...)
│   └── shortcodes.js         {% icon %} (SVG embutido) e {% year %}
├── lib/
│   ├── github-projects.js    coletor: aplica a permissão e monta cada projeto
│   ├── github-designs.js     coletor dos designs: flag, coleções, paleta e fontes
│   ├── design-media.js       copia vídeos e capas dos designs para o próprio site
│   ├── design-preview.js     prévia local de designs (pasta design-preview/)
│   ├── github-api.js         busca repositórios e arquivos no GitHub
│   ├── repo-content.js       acha README, documentação e capa de um projeto
│   ├── repo-markdown.js      converte o Markdown deles em HTML seguro
│   ├── slugify.js            transforma nomes em endereços
│   ├── https-url.js          aceita só links https
│   ├── localized.js          escolhe o texto em pt ou en (filtro "t")
│   ├── local-url.js          endereço da página em cada idioma (filtro "localUrl")
│   └── localized-posts.js    gera cada .md nos dois idiomas
├── test/                     testes do coletor, da documentação e dos endereços
├── design-preview/           designs de teste, só no seu computador (ver "Designs")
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
│   ├── githubDesigns.js  designs do GitHub autorizados (automático)
│   ├── marcaVariantes.json tamanho de cada logo e ícone (gerado pelo assets/ferramentas)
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
    │   │   └── pages/        home.css, post.css, docs.css (só nas páginas que usam)
    │   ├── js/
    │   │   ├── main.js       menu mobile, sombra do header, destaque da seção
    │   │   ├── carousel.js   setas, pontos e arrastar do carrossel
    │   │   └── contact-form.js envio do formulário sem sair da página
    │   ├── img/              me.webp (foto), share.jpg (prévia do link)
    │   │   └── marca/        logos, gatos e ícones da aba (gerados, ver "Logo e ícone")
    │   └── files/            resume.pdf
    │
    ├── blog/
    │   ├── index.njk         /blog/
    │   └── posts/            um .md por artigo (+ posts.11tydata.js)
    ├── designs/
    │   ├── index.njk         /designs/
    │   └── design.njk        galeria de cada design do GitHub (automático)
    ├── projects/
    │   ├── index.njk         /projects/
    │   ├── github.njk        uma página por projeto do GitHub (automático)
    │   ├── docs.njk          documentação desses projetos (automático)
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
  2. **Add a site**, com o endereço `kattec.com.br`.
  3. Em **Manage site**, copie só o valor de `"token"` do código mostrado.
  4. Cole em `analyticsToken`, no `src/_data/site.json`.

  Vazio, o contador não é carregado e a política diz que o site não conta
  visitas. O valor aparece no HTML de todas as páginas: não é uma senha. Ele só
  entra no site publicado, não no `npm start`.
- **Sem arquivos de terceiros:** a fonte e os ícones saem do próprio site. Antes
  de incluir vídeo, mapa ou fonte de outro endereço, lembre que o IP de quem
  visita vai para lá, e a política precisa dizer isso.

## Projetos do GitHub

**Nada aqui no site precisa mudar para um projeto entrar, ser atualizado ou
sair.** O site lê os repositórios públicos de `githubUser` (em `site.json`),
acha os que têm a flag e monta as páginas com o que encontrar neles.

### 1. Ligue a flag, no repositório do projeto

Na página do repositório no GitHub, clique na engrenagem ao lado de **About** e
adicione em **Topics** o tópico:

```
kattec-site
```

Só isso já publica o projeto. Para tirar do site, remova o tópico.

### 2. O que o site encontra sozinho

| No repositório | No site |
|---|---|
| Descrição e site (em **About**), linguagem | Resumo, botão "Abrir projeto" e tecnologia |
| `README.md` | Texto da página do projeto |
| Pasta `docs/` (ou `doc/`) com arquivos `.md` | Documentação com menu, uma página por arquivo |
| `cover.png` ou `capa.png` na raiz, em `docs/` ou em `.github/` | Imagem de capa (também `.jpg`, `.webp`, `.avif`) |

Na documentação:

- O `# Título` do arquivo é o nome no menu. `README.md` ou `index.md` vem primeiro.
- Para escolher a ordem, numere: `01-instalacao.md`, `02-uso.md`. O número não
  aparece no endereço.
- Subpastas viram grupos no menu.
- Links entre os arquivos (`[guia](docs/guia.md)`) funcionam no GitHub e no site.

Dois idiomas: `README.md` e `README.en.md`, `guia.md` e `guia.en.md`, ou uma
pasta `docs/en/`. Sem a versão em inglês, o mesmo texto aparece nos dois.

Por segurança e privacidade, o site remove do texto: scripts, vídeos
incorporados, formulários e imagens de outros sites (como os selos de status).
Imagens do próprio repositório aparecem, inclusive GIFs.

### 3. Para mais controle: `portfolio.json`

Opcional, na raiz do repositório. Com `"show": true` ele autoriza o projeto
mesmo sem o tópico. Todos os campos são opcionais:

```json
{
  "show": true,
  "title": "Nome do Projeto",
  "type": "APP",
  "summary": { "pt": "Frase curta em português", "en": "Short sentence in English" },
  "highlights": ["Primeiro destaque", "Segundo destaque"],
  "tech": ["TypeScript", "Node.js"],
  "cover": "imagens/tela.png",
  "demo": "https://exemplo.com",
  "readme": true,
  "docs": "manual",
  "featured": true,
  "result": { "pt": "O que o projeto alcançou", "en": "What the project achieved" },
  "service": "Aplicativos",
  "client": { "name": "Nome do cliente", "approved": true }
}
```

- `summary`, `result` e `highlights` aceitam um texto/lista só ou um por idioma (`pt`, `en`).
- `cover` é um caminho dentro do repositório ou um link `https://`.
- `readme`: `false` não mostra o README. `docs`: `false` não mostra a
  documentação, e um nome usa outra pasta.
- `result`: com esse campo, o projeto entra também na vitrine de feitos da Home.
  Escreva só o que dá para comprovar.
- `service`: título em português de um serviço (`services.json`). Mostra na
  vitrine o botão que abre o formulário com esse serviço escolhido.
- `client`: inclua em todo projeto feito para cliente. Com esse campo, o
  projeto só aparece quando `approved` for `true`. Marque só depois que o
  cliente autorizar.

O arquivo manda mais que o tópico: `"show": false`, ou um JSON com erro de
digitação, deixa o projeto fora do site. Repositórios privados e forks nunca
aparecem, com ou sem flag.

### 4. Quando aparece

O site se atualiza sozinho a cada 3 horas. Para ver na hora: neste repositório,
*Actions → Deploy do Portfolio (web) → Run workflow*. O log do passo **Build**
diz o que foi encontrado em cada projeto, ou por que ele ficou de fora.

> O GitHub desliga atualizações agendadas de repositórios públicos que passam 60
> dias sem nenhuma atividade. Se acontecer, abra a aba *Actions* deste
> repositório, escolha o workflow e clique em **Enable workflow**.

## Designs do GitHub

A seção Designs mostra identidades visuais, paletas e materiais: o que um
cliente pode usar como referência. Cada design é uma galeria de imagens e
vídeos, lida da pasta de arte de um repositório. Como nos projetos, **nada
aqui no site precisa mudar**: a flag fica no repositório do design.

### 1. Ligue a flag

Adicione o tópico `kattec-design` ao repositório, ou ponha no `portfolio.json`
dele um bloco `"design"`:

```json
{
  "design": {
    "show": true,
    "folder": "assets",
    "title": "Nome do design",
    "summary": { "pt": "Frase curta", "en": "Short sentence" },
    "cover": "capa.png",
    "palette": "cores/paleta.json",
    "fonts": ["Space Grotesk"],
    "featured": true,
    "collections": [
      { "title": { "pt": "Logo", "en": "Logo" },
        "items": ["logo/visao-geral.png", { "file": "video/intro.mp4", "title": { "pt": "Logo animada", "en": "Animated logo" } }] }
    ]
  }
}
```

Todos os campos são opcionais; `"design": true` basta. O bloco manda mais que
o tópico: `"design": false` tira o design do site. Vale a mesma regra de
cliente dos projetos (`client.approved`), e forks e repositórios privados
nunca aparecem.

### 2. O que o site encontra sozinho

- **Pasta**: `folder`, ou a primeira que existir entre `assets/`, `design/` e `designs/`.
- **Coleções**: sem `collections`, cada subpasta vira um grupo da galeria, e os
  arquivos soltos na pasta formam o primeiro. Com `collections`, entram só os
  arquivos listados, na ordem da lista. O mesmo desenho em PNG e SVG aparece uma vez só.
- **Arquivos**: imagens (`.png`, `.jpg`, `.webp`, `.avif`, `.gif`, `.svg`) e
  vídeos (`.mp4`, `.webm`). Uma imagem com o nome do vídeo (`intro.mp4` e
  `intro.jpg`) vira a capa dele.
- **Paleta**: `palette` (uma lista de cores ou um `.json`), ou um
  `paleta.json`, `palette.json`, `cores.json` ou `colors.json` na pasta.
- **Capa**: `cover`, ou a primeira imagem.

As imagens são baixadas e otimizadas no build; vídeos e capas de vídeo são
copiados para o site. Quem visita a página só fala com o próprio site.

### 3. Ver antes de publicar

`design-preview/previa.json` liga o nome de um repositório a uma pasta do seu
computador, relativa a `design-preview/`:

```json
{ "Motif": "motif", "Natan11ael": "../.." }
```

Com `npm start`, ou `DESIGN_PREVIEW=1` no build, o site lê essas pastas em vez
do GitHub e marca os designs com "Prévia local". Um nome que não existe no
GitHub também funciona: `motif/` é um modelo de teste com `portfolio.json` e
`assets/` próprios. No GitHub Actions a prévia nunca é usada.

## Logo e ícone

A logo do cabeçalho e do rodapé e o ícone da aba saem do pacote da marca, em
`../assets/`. Os arquivos ficam em `src/assets/img/marca/` e trocam de cor
sozinhos com o tema claro/escuro. A escolha fica em `site.json`:

```json
"marca": { "cabecalho": "gato", "logo": "dormindo-softwares", "gato": "atento", "icone": "gato-cabeca" }
```

- `cabecalho`: `"gato"` (o atual) mostra só o gato com o nome escrito ao lado;
  `"logo"` mostra a logo inteira. Em celulares estreitos o nome diminui um
  pouco para caber ao lado do idioma e do menu (`layout.css`).
- `logo`: `dormindo`, `atento`, `sentado`, `espiando` ou `k` (o gato no K),
  cada um com ou sem `-softwares`.
- `gato`: `dormindo`, `atento`, `sentado` ou `espiando`.
- `icone`: `gato-cabeca`, `gato-<pose>`, `placa-cabeca`, `placa-sentado`
  (na placa azul), `simbolo`, `k-espiando` ou `monograma`.

Para gerar os arquivos de novo depois de mudar a marca:
`cd ../assets/ferramentas` e `python gerar.py site`.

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

- **Links**: sempre a partir da raiz (`/projects/`, `/assets/...`). Se o site
  voltar a morar numa subpasta, o `pathPrefix` do `eleventy.config.js` coloca o
  prefixo no build — não escreva ele à mão.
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
