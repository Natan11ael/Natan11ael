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

O deploy é automático: todo push na `main` que altere `web/`, `assets/` ou
`projects.json` roda `.github/workflows/deploy-web.yml` e publica no GitHub Pages. O mesmo workflow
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

## Google e outros buscadores

O build gera o `sitemap.xml` sozinho, com todas as páginas que podem aparecer na
busca (`lib/sitemap.js`), e o `robots.txt` aponta para ele. Projeto, design ou
artigo novo entra no mapa sem nenhum passo a mais.

Ficam fora da busca:

- a página de erro e o Blog enquanto não tiver artigos (`noindex: true`);
- a documentação que só existe num idioma: a cópia no outro idioma aponta a
  original (`canonicalUrl`), para o Google não ver texto repetido;
- o PDF do currículo, que traz o endereço de casa (`src/robots.njk`).

No [Search Console](https://search.google.com/search-console), o mapa é enviado
uma vez só, em **Sitemaps**. Para saber se uma página está no Google, use a
**Inspeção de URL**: a pesquisa `site:` mostra só uma parte das páginas.

## Estrutura

```
web/
├── CHANGELOG.md              histórico de versões (as mesmas notas das releases)
├── eleventy.config.js        configuração principal (plugins, imagens)
├── config/
│   ├── collections.js        coleções: posts do blog, projetos e designs
│   ├── filters.js            filtros dos templates (excerpt, datas, featured...)
│   └── shortcodes.js         {% icon %}, {% drawing %} (SVG embutido) e {% year %}
├── lib/
│   ├── github-projects.js    coletor: lê o projects.json da raiz e monta cada projeto
│   ├── github-designs.js     coletor dos assets: lê o assets/config.json de cada projeto
│   ├── design-media.js       gera a versão leve e a capa de cada vídeo
│   ├── local-repos.js        no npm start, lê os assets dos projetos clonados ao lado
│   ├── repositories.js       decide de onde ler cada projeto: GitHub ou pasta local
│   ├── github-api.js         busca repositórios e arquivos no GitHub
│   ├── repo-content.js       acha README, documentação e capa de um projeto
│   ├── repo-markdown.js      converte o Markdown deles em HTML seguro
│   ├── drawings.js           desenhos do site: cidade, gato, estrelas, serviços, selo
│   ├── slugify.js            transforma nomes em endereços
│   ├── https-url.js          aceita só links https
│   ├── localized.js          escolhe o texto em pt ou en (filtro "t")
│   ├── local-url.js          endereço da página em cada idioma (filtro "localUrl")
│   ├── sitemap.js            mapa do site para o Google (sitemap.xml)
│   └── localized-posts.js    gera cada .md nos dois idiomas
├── test/                     testes do coletor, da documentação, dos endereços e do mapa
│
└── src/                      tudo que vira página
    ├── _data/                dados editáveis sem mexer em HTML
    │   ├── site.json         marca, nome, cargo, contatos, redes, menu
    │   ├── services.json     serviços oferecidos (textos em pt e en)
    │   ├── process.json      etapas de "Como eu trabalho" (pt e en)
    │   ├── guarantees.json   garantias ao cliente (pt e en)
    │   ├── quoteForm.json    opções do formulário de orçamento (pt e en)
    │   ├── ui.json           textos fixos: botões, títulos, campos (pt e en)
    │   ├── githubProjects.js projetos ligados no projects.json (automático)
    │   ├── githubDesigns.js  assets dos projetos autorizados (automático)
    │   ├── assetTopics.json  tópicos dos assets: pastas, título e ordem
    │   ├── marcaVariantes.json tamanho de cada logo e ícone (gerado pelo assets/ferramentas)
    │   ├── skills.json       tecnologias da seção About
    │   └── achievements.json vitrine de feitos que não têm repositório (pt e en)
    │
    ├── _includes/
    │   ├── layouts/
    │   │   ├── base.njk      esqueleto de toda página
    │   │   └── post.njk      página de um projeto/artigo
    │   ├── partials/         head, brand-data (marca no Google), header, footer, scene (cidade), whatsapp-button
    │   ├── privacy/          texto da política de privacidade (pt e en)
    │   └── components/       macros: card, achievement-card, carousel, contact-card...
    │
    ├── assets/
    │   ├── css/
    │   │   ├── tokens.css    cores, fontes e espaçamentos
    │   │   ├── base.css      reset, tipografia, utilitários
    │   │   ├── layout.css    container, seções, cabeçalho, rodapé
    │   │   ├── components.css botões, cards, carrossel, formulário...
    │   │   └── pages/        home.css, post.css, docs.css, showcase.css (só nas páginas que usam)
    │   ├── js/
    │   │   ├── main.js       menu mobile, sombra do header, destaque da seção
    │   │   ├── carousel.js   setas, pontos e arrastar do carrossel
    │   │   ├── sky.js        céu da página inicial, da noite ao amanhecer
    │   │   ├── cat.js        cabeça, orelhas e reações do gato
    │   │   ├── drawings.js   anima os desenhos dos serviços
    │   │   ├── gallery.js    filtro por tópico e imagem ou vídeo ampliado
    │   │   └── contact-form.js envio do formulário sem sair da página
    │   ├── img/              share.jpg (prévia do link)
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
    │   ├── closed.njk        página dos projetos privados (automático)
    │   ├── docs.njk          documentação desses projetos (automático)
    │   └── posts/            projetos manuais, um .md cada (+ posts.11tydata.js)
    ├── index.njk             / (Home)
    ├── resume.njk            /resume/
    ├── privacy.njk           /privacy/
    ├── robots.njk            /robots.txt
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

Quem decide quais projetos aparecem, e em que ordem, é um arquivo só: o
[`projects.json`](../projects.json), na raiz deste repositório. O conteúdo de
cada página continua vindo do repositório do próprio projeto.

| | Quem decide | Onde fica |
|---|---|---|
| **Projetos** | este repositório | `Natan11ael/projects.json` |
| **Designs** | cada projeto cuida dos seus | `<projeto>/assets/config.json` ([guia](#assets-dos-projetos)) |

### 1. Ligue o projeto no `projects.json`

```json
{
  "projects": [
    { "repo": "Motif", "show": true },
    { "repo": "Chatter", "show": false }
  ]
}
```

- `repo`: o nome do repositório no GitHub, na conta de `githubUser` (`site.json`).
- `show`: só `true`, sem aspas, publica. `false` tira do site sem apagar a linha.
- **Prioridade:** a ordem da lista é a ordem no site. O primeiro ocupa o
  destaque grande da página inicial. Com `"featured": true`, o projeto passa à
  frente nos destaques.

Dá para editar direto pelo site do GitHub: salvar na `main` já publica. Com o
arquivo quebrado (uma vírgula sobrando, por exemplo), a publicação para e o site
continua como estava. Forks nunca aparecem, mesmo na lista, e um projeto privado
só aparece com `"private": true` ([guia](#projetos-privados)).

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

Opcional, na raiz do repositório do projeto. Todos os campos são opcionais, e os
mesmos campos valem no item do projeto no `projects.json`. Se o campo estiver
nos dois, vale o do `projects.json`: serve para ajustar um texto ou descrever um
projeto sem mexer no repositório dele.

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

O `portfolio.json` não publica nada sozinho, mas ainda pode esconder: com
`"show": false`, ou com erro de digitação, o projeto fica fora do site mesmo
ligado no `projects.json`.

### 4. Quando aparece

Mudou o `projects.json`? O site é publicado na hora. Mudou algo no repositório
do projeto? O site se atualiza sozinho a cada 3 horas. Para não esperar: neste repositório,
*Actions → Deploy do Portfolio (web) → Run workflow*. O log do passo **Build**
diz o que foi encontrado em cada projeto, ou por que ele ficou de fora.

> O GitHub desliga atualizações agendadas de repositórios públicos que passam 60
> dias sem nenhuma atividade. Se acontecer, abra a aba *Actions* deste
> repositório, escolha o workflow e clique em **Enable workflow**.

## Projetos privados

Um projeto pode aparecer no site com o código fechado. Ele ganha um card largo,
com um botão que vai direto para o projeto no ar, e uma página de apresentação.
Os designs aparecem na galeria normal. README, documentação e endereço do
repositório nunca aparecem.

### 1. O item no `projects.json`

Tudo o que a página mostra é escrito aqui, porque o site não usa nenhum texto do
repositório:

```json
{
  "repo": "nome-do-repositorio",
  "show": true,
  "private": true,
  "title": "Nome do Projeto",
  "type": "WEB + APP",
  "demo": "https://exemplo.com.br/",
  "cover": "assets/telas/capa.png",
  "summary": { "pt": "Até 140 letras cabem no card.", "en": "Up to 140 letters fit in the card." },
  "highlights": { "pt": ["O que foi entregue"], "en": ["What was delivered"] },
  "tech": ["Node.js", "Rust"]
}
```

- `private`: sem ele, o repositório nem é procurado. Em um repositório público,
  serve para mostrar o projeto sem o link do código.
- `show`: vale para a página em Projetos. Com `false`, só os designs aparecem, se
  o `assets/config.json` do projeto deixar.
- `demo`: o endereço do botão **Acessar o site**.
- `cover`: uma imagem do próprio repositório, de preferência em 16:9.
- Projeto de cliente leva também o campo `client`, como em
  [`portfolio.json`](#3-para-mais-controle-portfoliojson).

O `projects.json` é público: o nome do repositório privado fica visível nele.

### 2. O token de leitura (uma vez)

O GitHub só entrega um repositório privado a quem tem permissão:

1. No GitHub, em **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens**, crie um token.
2. Em **Repository access**, escolha **Only select repositories** e marque só os
   projetos privados que vão aparecer.
3. Em **Permissions → Repository permissions**, dê **Contents: Read-only**. Mais
   nada.
4. No repositório `Natan11ael`, em **Settings → Secrets and variables → Actions**,
   crie o segredo `PRIVATE_REPOS_TOKEN` com o valor do token.

Para mostrar outro projeto privado depois, edite o token e marque o repositório
novo. O segredo continua o mesmo.

| Situação | O que acontece |
|---|---|
| Sem o segredo, ou token sem acesso ao projeto | O site é publicado sem ele, e o motivo aparece na aba Actions |
| Token vencido ou apagado | A publicação para, e o site continua como estava |

No `npm start` não precisa de token: o site lê a pasta do projeto neste computador.

## Assets dos projetos

A seção Designs mostra identidades visuais, telas, banners e vídeos: o que um
cliente pode usar como referência. Ela lê a arte de cada projeto **no próprio
repositório do projeto, sempre no mesmo lugar**. Nada aqui no site precisa mudar.

```
meu-projeto/
└── assets/
    ├── config.json        o instrutor: diz se aparece no site, o quê e como
    ├── logo/              uma pasta por finalidade, cada uma vira um tópico
    ├── banners/
    ├── redes-sociais/
    ├── telas/
    └── videos/
```

Pode guardar tudo em `assets/`, inclusive protótipos e materiais que não vão
para o site. Só aparece o que o `config.json` mandar.

### 1. O `assets/config.json`

O menor possível, que mostra todas as pastas:

```json
{ "show": true }
```

Escolhendo o que entra e em que ordem:

```json
{
  "show": true,
  "preview": false,
  "title": "Nome do projeto",
  "summary": { "pt": "Frase curta", "en": "Short sentence" },
  "cover": "capa.png",
  "highlights": ["capa.png", "telas/menu.png"],
  "palette": "cores/paleta.json",
  "fonts": ["Space Grotesk"],
  "featured": true,
  "collections": [
    "logo",
    { "folder": "telas", "items": ["menu.png", "inventario.png"] },
    { "folder": "videos", "items": [
      { "file": "intro.mp4", "title": { "pt": "Abertura", "en": "Intro" } }
    ] }
  ]
}
```

| Campo | O que faz |
|---|---|
| `show` | Só `true` publica. Sem o arquivo, ou com erro de digitação, nada aparece |
| `preview` | `true` = ainda é prévia: aparece no `npm start` com uma etiqueta e **não** vai para o site publicado |
| `title`, `summary` | Sem eles, valem os do `portfolio.json` e depois os do repositório |
| `cover` | Imagem do card. Sem ela, a primeira imagem |
| `highlights` | Até cinco imagens para o mosaico da página inicial e o card. Prefira fotos e telas a folhas com muitas miniaturas. Sem o campo, a capa e as primeiras imagens |
| `palette` | Lista de cores ou um `.json`. Sem ela, um `paleta.json` (ou `palette`, `cores`, `colors`) em qualquer pasta de `assets/` |
| `fonts`, `featured` | Nomes das fontes; `true` põe o projeto primeiro |
| `collections` | As pastas que aparecem, na ordem. Só o nome mostra a pasta toda; com `items`, só os arquivos listados. Sem o campo, entram todas as pastas |
| `client` | Igual ao `portfolio.json`: com ele, só aparece quando `approved` for `true` |

Os caminhos valem a partir da pasta da coleção ou de `assets/`. Forks nunca
aparecem, e repositórios privados só com a autorização explicada em "Projetos
privados".

### 2. Os tópicos

O nome da pasta é o tópico, e cada tópico é um filtro na página do projeto. Os
nomes conhecidos, com título nos dois idiomas e ordem, ficam em
`src/_data/assetTopics.json`: logo, cartões de visita, banners, redes sociais,
impressos, papelaria, telas, componentes, ícones, personagens, cenários,
ilustrações, fotos, vídeos, site e protótipos. Outro nome também funciona e aparece como foi escrito.

Separe por **tipo de peça**, não por versão ou entrega: um banner fica em
`banners/`, mesmo que seja de uma segunda proposta. Dá para enviar o link já
filtrado, como `/designs/motif/#videos`.

### 3. O que o site faz com os arquivos

- **Imagens** (`.png`, `.jpg`, `.webp`, `.avif`, `.gif`, `.svg`): baixadas e
  otimizadas no build. O mesmo desenho em PNG e SVG aparece uma vez só.
- **Vídeos** (`.mp4`, `.webm`): o build gera uma versão leve, de até 720p, e uma
  capa. Guarde o original em alta. Uma imagem com o mesmo nome (`intro.mp4` e
  `intro.jpg`) é usada como capa.
- **Na página**, o vídeo só carrega quando alguém abre, e toca um por vez. Dois
  vídeos juntos derrubavam a página de 60 para 30 quadros por segundo.
- Quem visita só fala com o próprio site.

Os vídeos convertidos ficam em `.cache/videos/`. A primeira vez demora; depois,
só o vídeo que mudar é convertido de novo.

### 4. Ver antes de publicar

Clone o projeto ao lado deste repositório, com o mesmo nome do GitHub:

```
GitHub/
├── Natan11ael/
└── Motif/assets/config.json
```

Com `npm start`, o site lê os `assets/` dessa pasta em vez do GitHub, mesmo sem
commit, e mostra também as prévias. O site publicado lê sempre o GitHub.

## Logo e ícone

A logo do cabeçalho e do rodapé e o ícone da aba saem dos materiais da marca, em
`../assets/`. Os arquivos ficam em `src/assets/img/marca/`. O site só tem o tema
escuro, então a logo vem nas cores para fundo escuro. Só o ícone troca de cor,
para aparecer em qualquer aba. A escolha fica em `site.json`:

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
- **Desenhos**: `{% drawing "city-near" %}`. Ficam em `lib/drawings.js`, usam as
  formas do gato de `src/assets/img/marca/` e as cores de `tokens.css`. O desenho
  de cada serviço é escolhido no campo `drawing` do `services.json`: `site`,
  `sistema`, `app`, `jogo` ou `automacao`.
- **Cena da cidade**: `{% set scene = "night" %}` ou `"sunrise"` e depois
  `{% include "partials/scene.njk" %}`.
- **Seleção de texto**: desligada por padrão. Para liberar um trecho que alguém
  queira copiar, use a classe `selectable`. Campos, contatos, artigos e
  documentação já são liberados (`base.css`).
- **Animações**: só `transform` e `opacity`, paradas fora da tela e desligadas
  com `prefers-reduced-motion`.
- **Imagens** `<img>` são otimizadas no build (AVIF/WebP + tamanho fixo).
- **Comentários** em português, explicando o *porquê*.

## Créditos

Ícones: [Font Awesome Free](https://fontawesome.com) (CC BY 4.0) e
[Devicon](https://devicon.dev) (MIT). Fonte:
[Space Grotesk](https://github.com/floriankarsten/space-grotesk) (OFL 1.1).
