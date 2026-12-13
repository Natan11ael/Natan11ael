# Histórico de versões

Mudanças relevantes do site publicado em <https://natan11ael.github.io/Natan11ael/>.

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
