# Marca Kattec Softwares

Logo, cartões de visita, cores, fontes e vídeos da Kattec Softwares. Esta pasta não faz parte do site: o site fica em [`web/`](../web/).

![Os cinco modelos de cartão, frente e verso](cartao-de-visitas/comparativo.png)

## O que tem aqui

Há três pacotes com a mesma paleta e as mesmas fontes. O principal fica na raiz desta pasta; os outros dois são variações em pastas próprias.

| Pasta | Conteúdo |
|---|---|
| [`logo/`](logo/) | A logo em SVG (vetor, para qualquer tamanho) e PNG (fundo transparente) |
| [`cartao-de-visitas/`](cartao-de-visitas/) | Cinco modelos, cada um com o PDF da gráfica, frente e verso editáveis e uma foto de apresentação |
| [`audiovisual/`](audiovisual/) | A logo animada, o vídeo de exibição dos cartões e o gato dormindo animado em SVG |
| [`redes-sociais/`](redes-sociais/) | Fotos de perfil e capa do LinkedIn |
| [`pacote-2-outros-gatos/`](pacote-2-outros-gatos/) | As outras poses do gato (atento, sentado e espiando) na logo, em quatro cartões novos e nas redes sociais |
| [`pacote-3-gato-no-k/`](pacote-3-gato-no-k/) | Uma marca alternativa: o gato sai dos dois T e vai para o K, a inicial da Kattec |
| [`cores-e-fontes/`](cores-e-fontes/) | Paleta com as cores de tela e de impressão, e as fontes |
| [`site/`](site/) | Fotos do site com a marca, nos temas escuro e claro e no celular |
| [`ferramentas/`](ferramentas/) | O programa que gera tudo isto a partir dos seus dados |

## A logo

![Todas as versões da logo](logo/visao-geral.png)

A logo é a mesma que você criou, redesenhada em vetor: a diferença para a original é de 0,05% dos pixels, só na suavização das bordas. Mudaram só as cores, que agora são as do site. A versão com as cores antigas está em [`logo/original/`](logo/original/).

| Versão | Quando usar |
|---|---|
| `sem-softwares` | O padrão: site, assinatura, documentos |
| `com-softwares` | Onde o nome completo da empresa precisa aparecer: cartão, fachada, contrato |
| `horizontal` | Lugares baixos e largos: cabeçalho, rodapé de e-mail, faixa |
| `simbolo` | Lugares pequenos ou quadrados: ícone, foto de perfil, carimbo |
| `gato` | O gato sozinho, em quatro poses: dormindo (o original), atento, espiando e sentado |

Cada versão existe para fundo claro, escuro, azul e índigo, e em uma cor só (preta ou branca) para gravação, carimbo ou bordado.

**Cuidados**
- O gato nunca sai da logo. Quando faltar espaço, use o `simbolo`.
- Não estique, não gire e não troque as cores por outras fora da paleta.
- Deixe um espaço livre em volta igual à altura do gato.
- Tamanho mínimo: a logo com Softwares com 25 mm de largura impressa ou 120 px na tela; o símbolo com 8 mm ou 32 px.

## Cartão de visitas

| | Modelo | A ideia |
|---|---|---|
| 1 | Soneca | Frente escura com a logo; verso claro, com o gato dormindo em cima do QR code |
| 2 | Gigante | O gato enorme, cortado pela borda, no azul; verso escuro e sóbrio |
| 3 | Faixa | Frente clara; verso com uma faixa azul onde o gato dorme |
| 4 | Mesa | Os dois T viram a mesa do gato; verso com o nome da empresa e os serviços |
| 5 | Hexágono | Painéis em hexágono, na linha da referência preta e laranja |

Todos os cartões são horizontais. Os QR codes levam a https://natan11ael.github.io/Natan11ael/ e foram testados em simulações de câmera: de perto, inclinado, longe, muito longe e com pouca luz.

### Como mandar imprimir

Envie à gráfica o arquivo `para-a-grafica.pdf` do modelo escolhido. Ele já tem tudo o que ela costuma pedir:

- **Tamanho:** 9 × 5 cm, com 3 mm de sangria em cada lado.
- **Páginas:** 2, a primeira é a frente e a segunda o verso.
- **Cores:** CMYK. O texto pequeno e o QR code usam só o preto, para não borrar se a máquina desalinhar.
- **Texto:** em curvas, então não depende de fonte instalada.
- **Margem:** nada importante fica a menos de 5 mm do corte.

Peça assim: *couché 300 g, laminação fosca frente e verso, 4 cantos arredondados*. Os arquivos usam canto de 5 mm. Se a gráfica usar outro raio, ainda funciona, porque nada encosta no canto. A linha de corte está em [`cartao-de-visitas/linha-de-corte/`](cartao-de-visitas/linha-de-corte/) e vale para os três pacotes.

Peça uma prova antes da tiragem inteira. Na tela, o azul brilha mais do que o papel consegue reproduzir. No papel, ele fica um pouco mais fechado, como em qualquer impressão.

**Sobre o QR code:** ele aponta para o endereço atual do site. Se um dia o site ganhar um domínio próprio, configure-o no próprio GitHub Pages. Assim o endereço antigo continua abrindo o site e os cartões já impressos não ficam inúteis.

## Pacote 2: outros gatos

![As outras poses na logo](pacote-2-outros-gatos/logo/visao-geral.png)

O mesmo KATTEC, com o gato em outra pose em cima dos dois T: **atento** (a cabeça levantada), **sentado** (de costas) e **espiando** (a cabeça sai de trás dos T e as patas ficam em cima deles). Cada pose tem as quatro versões da logo nos seis fundos, em `logo/<pose>/`.

| | Modelo | A ideia |
|---|---|---|
| 1 | Espiando | A cabeça enorme sobe pela borda de baixo; no verso, o gato espia por cima do QR code |
| 2 | Atento | Como o Soneca, com a logo e o gato do verso de cabeça erguida |
| 3 | Sentado | O gato sentado de costas na borda do cartão, olhando a logo; no verso, sentado em cima do QR code |
| 4 | Prateleira | As quatro poses lado a lado numa prateleira azul; verso azul |

As fotos de perfil usam a cabeça espiando pela borda de baixo do círculo, e a capa do LinkedIn tem a prateleira com as quatro poses.

## Pacote 3: o gato no K

![O símbolo novo e suas variações](pacote-3-gato-no-k/logo/visao-geral.png)

Os dois T com o gato só lembram "Kattec" quando aparecem dentro da palavra. Sozinhos, como símbolo, poderiam ser de qualquer empresa. Neste pacote o gato passa para o **K**, a inicial da Kattec: ele espia por cima da letra, com uma pata em cada ponta. Os dois T voltam à altura das outras letras.

| Versão | O que é |
|---|---|
| `k-espiando` | O símbolo principal: o gato espiando por cima do K |
| `k-sentado` | O gato sentado na ponta do braço do K |
| `k-dormindo` | O gato dormindo em cima do K, como na logo original |
| `monograma` | A cabeça do gato com o K vazado; é a versão para ícones muito pequenos, como o do navegador |
| `sem-softwares`, `com-softwares`, `horizontal` | A palavra KATTEC com o gato espiando no K |

Os cinco cartões são os do pacote principal com a marca nova. O Mesa ganhou um K gigante com o gato espiando por cima. Há também um sexto modelo, o **Monograma**: a cabeça com o K vazado, grande, no azul. As fotos de perfil vêm com o K e com o monograma.

## Cores

![Paleta](cores-e-fontes/paleta.png)

O destaque é o **azul ultramar**, sempre vivo, sem tons pálidos nem foscos. O tom mais escuro é contido, para não pesar. O gato é cinza neutro, quase da cor das letras: no fundo claro é quase preto e no escuro é quase creme.

As cores de tela são as mesmas do site (`web/src/assets/css/tokens.css`). As de impressão (CMYK) foram calculadas com um perfil de gráfica offset, mantendo o tom de cada azul. Os valores estão em [`cores-e-fontes/paleta.json`](cores-e-fontes/paleta.json).

## Fontes

- **League Spartan**, para a palavra SOFTWARES da logo e para os dois T do pacote 3. É a mesma família das letras da logo.
- **Space Grotesk**, para nome, contatos e textos. É a mesma fonte dos títulos do site.

As duas são gratuitas (licença SIL Open Font) e estão em [`cores-e-fontes/fontes/`](cores-e-fontes/fontes/). Para instalar no computador, baixe do Google Fonts.

## Vídeos

`audiovisual/logo-animada-*.mp4` mostra o gato caindo em cima dos dois T, que afundam com o peso dele. Depois entra a palavra SOFTWARES, e o gato dorme balançando a cauda. O vídeo tem 7 segundos, sem som, e termina na logo parada. Há versões escura e clara em 1920 × 1080 e uma quadrada em 1080 × 1080, para redes sociais.

`audiovisual/exibicao-dos-cartoes.mp4` apresenta os cartões um a um. Cada modelo entra girando, mostra a frente, vira, mostra o verso e sai. No fim, todos aparecem juntos com a logo e o endereço do site. Cada pacote tem o seu, na própria pasta `audiovisual/`, em 1920 × 1080 e sem som.

`audiovisual/gato-dormindo-*.svg` é o gato respirando em laço, leve o bastante para uma página da web.

Cada vídeo tem ao lado uma imagem `.jpg` com o mesmo nome: o último quadro, usado como capa enquanto o vídeo não toca.

## No site

O site usa a logo no cabeçalho e no rodapé, e o gato como ícone da aba. Os arquivos dele ficam em `web/src/assets/img/marca/` e trocam de cor sozinhos com o tema claro ou escuro do aparelho: todas as logos dos três pacotes, o gato sozinho em cada pose e os ícones, alguns numa placa azul. Qual aparece é escolhido em `web/src/_data/site.json`; o [README do site](../web/README.md#logo-e-ícone) explica como.

Esta pasta também aparece na seção Designs do site, como exemplo de identidade visual. O que entra e em que ordem está no `portfolio.json` da raiz do repositório.

## Mudar os dados ou gerar de novo

Nome, cargo, telefone, e-mail e endereço do QR code ficam em [`ferramentas/dados.json`](ferramentas/dados.json). Depois de mudar, gere tudo de novo:

```
cd assets/ferramentas
python -m pip install -r requirements.txt
python gerar.py
```

Para gerar só uma parte, diga qual: `python gerar.py cartoes pacote2`. As partes são `logos`, `cartoes`, `apresentacao`, `paleta`, `pacote2`, `pacote3`, `animacao`, `exibicao` e `site` (os arquivos da marca no site). Os vídeos precisam do [ffmpeg](https://ffmpeg.org/); sem ele, o resto é gerado normalmente.

Para mudar um modelo, edite a função dele em `cartoes.py`, `pacote2.py` ou `pacote3.py`. As cores ficam em `marca.py`. Os SVGs também abrem no Figma, no Illustrator, no Inkscape e no Canva.
