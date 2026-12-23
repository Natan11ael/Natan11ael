# Histórico de versões

Mudanças relevantes do site publicado em <https://kattec.com.br/>.

## 3.3.0 — 22 de dezembro de 2026

Esta versão permite apresentar projetos de código privado e inclui o segundo projeto do site, Gisele Essencial Brasil.

### Novidades

- Projetos privados no site, indicados com `"private": true` no `projects.json`: página de apresentação própria, sem README, documentação ou endereço do código.
- Card largo para projetos privados, com botão de acesso direto ao projeto no ar.
- Projeto Gisele Essencial Brasil em Projetos e em Designs, com telas do site, logo, cartões de visita, redes sociais, banners, impressos, ícones e vídeos.
- Tópicos Impressos e Papelaria na galeria de designs.

### Melhorias

- Imagens de repositórios privados otimizadas e servidas pelo próprio site.
- Pré-visualização local de projetos cuja pasta tem nome diferente do repositório.

### Alterações

- Site somente no tema escuro. O tema claro foi removido, e o visual é o mesmo em qualquer aparelho.

### Segurança

- Leitura dos repositórios privados por um token exclusivo, só de leitura e limitado aos projetos escolhidos. Os demais repositórios privados não são consultados nem citados.

## 3.2.0 — 22 de dezembro de 2026

Esta versão reúne em um único arquivo a escolha dos projetos exibidos no site.

### Novidades

- Lista de projetos no arquivo `projects.json`, na raiz do repositório: define quais projetos do GitHub aparecem e em que ordem de prioridade.
- Ajuste de título, resumo, tecnologias e demais dados de um projeto pela própria lista, sem alterar o repositório dele.
- Publicação automática a cada mudança na lista.

### Melhorias

- Projetos exibidos na ordem da lista, e não mais pela data da última atualização.
- Erro de digitação na lista interrompe a publicação e mantém no ar a última versão válida.

### Alterações

- O tópico `kattec-site` e o arquivo `portfolio.json` deixam de publicar um projeto por conta própria. O `portfolio.json` continua válido para descrever o projeto ou mantê-lo fora do site.

## 3.1.0 — 22 de dezembro de 2026

Esta versão prepara o site para aparecer no Google e em outros buscadores.

### Novidades

- Mapa do site (`sitemap.xml`) gerado a cada publicação, com todas as páginas que podem aparecer na busca.
- Arquivo `robots.txt`, que indica o mapa aos buscadores.
- Nome, logo e redes da marca em dados estruturados, para o Google identificar a Kattec Softwares.

### Melhorias

- Documentação disponível em um só idioma indicada como página única, para não ser tratada como conteúdo repetido.
- Versão em inglês indicada para visitantes de outros idiomas.
- Título próprio na aba para as páginas de design.
- Página do Blog fora da busca enquanto não houver artigos.

### Privacidade

- PDF do currículo fora dos buscadores, por conter endereço pessoal. A página do currículo continua disponível na busca.

## 3.0.0 — 22 de dezembro de 2026

Esta versão traz um novo visual para o site inteiro, com a cidade à noite e o gato da marca, e um padrão único para os designs de cada projeto.

### Novidades

- Novo visual em todas as páginas: a página inicial começa à noite, com o gato sobre um prédio, e clareia até o amanhecer na seção de contato.
- Gato da página inicial animado, visto de costas enquanto observa a cidade: vira a cabeça para o ponteiro, mexe as orelhas, abana o rabo e reage ao clique.
- Formulário de contato em forma de carta, com papel claro ou noturno conforme o tema e um selo carimbado quando o pedido é enviado.
- Escolha das imagens de destaque de cada design pelo campo `highlights` do `assets/config.json`.
- Ilustrações próprias para cada serviço, animadas ao passar o ponteiro ou ao entrar na tela do celular.
- Seção Currículo na página inicial, com acesso à leitura e ao PDF.
- Animações de resposta em botões, menus, cartões, paletas, janelas da cidade e campos do formulário.
- Filtro por tópico na página de cada design, com endereço próprio para compartilhar cada tópico.
- Inclusão de designs pelo arquivo `assets/config.json` do repositório de cada projeto, em um padrão único para todos os projetos.
- Marcação de prévia, que mantém um projeto em preparação fora do site publicado.

### Acessibilidade

- Animações desativadas para quem pede menos movimento no sistema.
- Contraste dos textos conferido nos temas claro e escuro, em todos os tons do céu.

### Melhorias

- Seleção de texto limitada ao que é útil copiar: contatos, códigos de cor, documentação, artigos e campos do formulário.
- Redes sociais, nome e cargo reunidos na seção Sobre.
- Imagens dos designs na página inicial exibidas inteiras, sem cortes.
- Galeria da Kattec Softwares renovada, com quadros próprios para a logo e capturas do novo visual do site.
- Amostras de cor da paleta sem borda, para mostrar apenas a cor.
- Animações pausadas fora da tela, para poupar processamento e bateria.
- Vídeos abertos em tela ampliada, um por vez, em versão mais leve gerada automaticamente.
- Materiais da marca organizados por finalidade na pasta `assets` do repositório.

### Removido

- Autorização de designs pelo bloco `design` do `portfolio.json` e pelo tópico `kattec-design`.
- Numeração dos títulos das seções.

## 2.3.0 — 13 de dezembro de 2026

Esta versão inclui a seção Designs, com identidades visuais e materiais de projetos, e aplica ao site a marca da Kattec Softwares com o gato.

### Novidades

- Seção Designs na página inicial e na página `/designs/`, com identidades visuais, paletas e materiais de projetos, para servir de referência a clientes.
- Galeria de cada design com paleta de cores, fontes, imagens ampliáveis e vídeos.
- Identidade visual da própria Kattec Softwares publicada como primeiro design.
- Inclusão de designs a partir do repositório de cada projeto, mediante autorização no arquivo `portfolio.json` ou por tópico no GitHub.

### Melhorias

- Cabeçalho e rodapé com o gato da marca ao lado do nome, e nova imagem na aba do navegador, ambos adaptados aos temas claro e escuro.
- Nome da marca ajustado em celulares de tela estreita, para caber ao lado dos botões de idioma e de menu.
- Vídeos da galeria com imagem de capa, carregados apenas quando o visitante inicia a reprodução.

### Privacidade

- Imagens e vídeos da seção Designs servidos pelo próprio site, sem conexão dos visitantes com outros serviços.

### Acessibilidade

- Galeria operável pelo teclado, com as setas para navegar e Esc para fechar, e descrição de cada imagem para leitores de tela.

## 2.2.0 — 13 de dezembro de 2026

Esta versão adota o azul ultramar como cor de destaque do site e reúne no repositório os materiais da marca Kattec Softwares.

### Novidades

- Materiais da marca na pasta `assets` do repositório: logotipo em vetor, modelos de cartão de visita prontos para impressão e vídeos de apresentação, nas mesmas cores do site.

### Melhorias

- Cor de destaque em azul ultramar, mais viva, no lugar do roxo, nos temas claro e escuro.
- Tom do botão principal sob o cursor ajustado à nova cor em cada tema.

### Acessibilidade

- Contraste mínimo de 4,5:1 mantido em textos e botões com a nova cor.

## 2.1.2 — 12 de dezembro de 2026

Esta versão refina a aparência do site, com fundo mais limpo e cartões em tom mais neutro.

### Melhorias

- Quadriculado de fundo quase imperceptível, nos temas claro e escuro.
- Fundo e bordas dos cartões em tom mais neutro, com menos vermelho.

## 2.1.1 — 12 de dezembro de 2026

Esta versão atualiza a imagem exibida ao compartilhar os links do site.

### Melhorias

- Nova imagem de compartilhamento, com ilustração em branco sobre o fundo escuro do site, legível também em miniatura.

### Correções

- Endereço da imagem atualizado a cada substituição, para reduzir a exibição de versões antigas guardadas por aplicativos e redes sociais.

## 2.1.0 — 12 de dezembro de 2026

Esta versão renova a paleta de cores do site, com tons mais quentes e fundo mais escuro, e automatiza a publicação das versões no GitHub.

### Novidades

- Publicação automática das versões na aba Releases, a partir das tags do repositório.

### Melhorias

- Nova paleta de cores, com tons quentes e azul suave, nos temas claro e escuro.
- Fundo mais escuro e levemente avermelhado no tema escuro, com iluminação mais discreta na abertura da página inicial.
- Fotografia de perfil integrada ao fundo do site, sem o painel quadriculado.
- Imagem de compartilhamento de links atualizada com as novas cores.
- Instruções para o lançamento de novas versões incluídas na documentação.

### Acessibilidade

- Contraste dos textos verificado na nova paleta, com ajuste do verde de confirmação no tema claro.

## 2.0.0 — 12 de dezembro de 2026

Esta versão transforma o portfólio pessoal no site comercial da Kattec Softwares. As principais novidades são a apresentação de serviços, o conteúdo em português e inglês e a publicação automática de projetos a partir dos respectivos repositórios no GitHub.

### Novidades

**Site comercial**
- Nova identidade, com a marca Kattec Softwares em todas as páginas.
- Seções de serviços, processo de trabalho e garantias ao cliente.
- Vitrine de feitos, com as entregas, os resultados e as tecnologias de cada trabalho.

**Projetos e documentação automáticos**
- Cada projeto autoriza a própria exibição, pelo tópico `kattec-site` ou pelo arquivo `portfolio.json` em seu repositório. Nenhuma alteração no código do site é necessária.
- Coleta automática da descrição, do README, da documentação e da imagem de capa.
- Documentação de cada projeto publicada em páginas próprias, com menu de navegação.
- Exigência de autorização registrada para a exibição de projetos identificados como de clientes. Repositórios privados e forks não são exibidos.
- Atualização programada a cada três horas.
- Primeiro projeto integrado: [Motif](https://github.com/Natan11ael/Motif), framework de interfaces para GameMaker.

**Idiomas**
- Site disponível em português e inglês, com alternância entre idiomas na mesma página.

**Contato**
- Atendimento por WhatsApp, telefone, e-mail e LinkedIn.
- Formulário de orçamento com tipo de projeto, prazo e faixa de investimento.
- Suporte a agendamento de reuniões, ainda não ativado.

**Privacidade**
- Política de privacidade elaborada com base na LGPD, em português e inglês.
- Fontes, ícones e imagens fornecidos pelo próprio site, sem carregamento de arquivos de terceiros.
- Suporte a estatísticas de visitas sem cookies, ainda não ativado.

### Melhorias

- Hospedagem no GitHub Pages, com testes e publicação automatizados.
- Novo projeto visual, adaptado a computadores, tablets e celulares.
- Fotografia de perfil atualizada e imagem própria para a prévia de links.
- Carregamento mais rápido, com imagens otimizadas e ícones incorporados às páginas.
- Código reorganizado em módulos e documentação revisada.
- Seções sem conteúdo deixam de ser exibidas na página inicial e no menu.

### Correções

- Menu de navegação incompleto em celulares.
- Rolagem lateral indevida na página de projetos em telas pequenas.
- Endereços de projetos com formato incorreto e imagem indisponível.
- Comportamento do carrossel com mouse, redimensionamento de tela e leitores de tela.
- Exibição de estilos desatualizados após a publicação de uma nova versão.
- Conflito entre dois processos de publicação, que deixava o site indisponível.

### Segurança

- Remoção de scripts, formulários e conteúdo incorporado dos textos obtidos dos repositórios.
- Atualização de dependências de desenvolvimento com vulnerabilidades conhecidas.
- Em caso de falha na consulta ao GitHub, a publicação é interrompida e a versão anterior permanece disponível.
