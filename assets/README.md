# Marca Kattec Softwares

Logo, cartões de visita, cores, fontes e vídeos da Kattec Softwares. Esta pasta não faz parte do código do site, que fica em [`web/`](../web/).

![Os cinco modelos de cartão, frente e verso](cartoes-de-visita/comparativo.png)

## O que tem aqui

Uma pasta por finalidade. O que aparece no site, e em que ordem, está no [`config.json`](config.json), no [padrão de todos os projetos](../web/README.md#assets-dos-projetos).

| Pasta | Conteúdo |
|---|---|
| [`logo/`](logo/) | A logo em SVG (vetor, para qualquer tamanho) e PNG (fundo transparente), uma pasta por pose do gato |
| [`cartoes-de-visita/`](cartoes-de-visita/) | Quinze modelos, cada um com o PDF da gráfica, frente e verso editáveis e uma foto de apresentação |
| [`redes-sociais/`](redes-sociais/) | Fotos de perfil e capas do LinkedIn |
| [`videos/`](videos/) | A logo animada, a exibição dos cartões e o gato dormindo animado em SVG |
| [`cores-e-fontes/`](cores-e-fontes/) | Paleta com as cores de tela e de impressão, e as fontes |
| [`site/`](site/) | Fotos do site: início nos dois temas, serviços, contato, amanhecer e celular |
| [`ferramentas/`](ferramentas/) | O programa que gera tudo isto a partir dos seus dados |

## A logo

![A logo como letreiro no telhado](logo/quadro-telhado.png)

![Todas as versões da logo](logo/visao-geral.png)

A logo é a mesma que você criou, redesenhada em vetor: a diferença para a original é de 0,05% dos pixels, só na suavização das bordas. Mudaram só as cores, que agora são as do site. A versão com as cores antigas está em [`logo/original/`](logo/original/).

O gato tem quatro poses, cada uma na sua pasta: `dormindo` (a principal, igual à original), `atento` (a cabeça levantada), `sentado` (de costas) e `espiando` (a cabeça sai de trás dos T). Todas têm as mesmas versões:

| Versão | Quando usar |
|---|---|
| `sem-softwares` | O padrão: site, assinatura, documentos |
| `com-softwares` | Onde o nome completo da empresa precisa aparecer: cartão, fachada, contrato |
| `horizontal` | Lugares baixos e largos: cabeçalho, rodapé de e-mail, faixa |
| `simbolo` | Lugares pequenos ou quadrados: ícone, foto de perfil, carimbo |

O gato sozinho, em cada pose, está em [`logo/gato/`](logo/gato/).

![As outras poses na logo](logo/visao-geral-outras-poses.png)

Cada versão existe para fundo claro, escuro, azul e índigo, e em uma cor só (preta ou branca) para gravação, carimbo ou bordado.

**Cuidados**
- O gato nunca sai da logo. Quando faltar espaço, use o `simbolo`.
- Não estique, não gire e não troque as cores por outras fora da paleta.
- Deixe um espaço livre em volta igual à altura do gato.
- Tamanho mínimo: a logo com Softwares com 25 mm de largura impressa ou 120 px na tela; o símbolo com 8 mm ou 32 px.

### Estudo: o gato no K

![O gato no K e suas variações](logo/visao-geral-gato-no-k.png)

Os dois T com o gato só lembram "Kattec" quando aparecem dentro da palavra. Sozinhos, como símbolo, poderiam ser de qualquer empresa. Em [`logo/gato-no-k/`](logo/gato-no-k/) o gato passa para o **K**, a inicial da Kattec, e os dois T voltam à altura das outras letras.

| Versão | O que é |
|---|---|
| `k-espiando` | O símbolo principal: o gato espiando por cima do K |
| `k-sentado` | O gato sentado na ponta do braço do K |
| `k-dormindo` | O gato dormindo em cima do K, como na logo original |
| `monograma` | A cabeça do gato com o K vazado; é a versão para ícones muito pequenos, como o do navegador |
| `sem-softwares`, `com-softwares`, `horizontal` | A palavra KATTEC com o gato espiando no K |

## Cartões de visita

| Modelo | A ideia |
|---|---|
| `soneca` | Frente escura com a logo; verso claro, com o gato dormindo em cima do QR code |
| `gigante` | O gato enorme, cortado pela borda, no azul; verso escuro e sóbrio |
| `faixa` | Frente clara; verso com uma faixa azul onde o gato dorme |
| `mesa` | Os dois T viram a mesa do gato; verso com o nome da empresa e os serviços |
| `hexagono` | Painéis em hexágono, na linha da referência preta e laranja |
| `espiando` | A cabeça enorme sobe pela borda de baixo; no verso, o gato espia por cima do QR code |
| `atento` | Como o Soneca, com a logo e o gato do verso de cabeça erguida |
| `sentado` | O gato sentado de costas na borda do cartão, olhando a logo; no verso, sentado em cima do QR code |
| `prateleira` | As quatro poses lado a lado numa prateleira azul; verso azul |
| `k-soneca`, `k-gigante`, `k-faixa`, `k-mesa`, `k-hexagono` | Os cinco primeiros com o gato no K |
| `k-monograma` | A cabeça com o K vazado, grande, no azul |

Todos os cartões são horizontais. Os QR codes levam a https://kattec.com.br/ e foram testados em simulações de câmera: de perto, inclinado, longe, muito longe e com pouca luz.

### Como mandar imprimir

Envie à gráfica o arquivo `para-a-grafica.pdf` do modelo escolhido. Ele já tem tudo o que ela costuma pedir:

- **Tamanho:** 9 × 5 cm, com 3 mm de sangria em cada lado.
- **Páginas:** 2, a primeira é a frente e a segunda o verso.
- **Cores:** CMYK. O texto pequeno e o QR code usam só o preto, para não borrar se a máquina desalinhar.
- **Texto:** em curvas, então não depende de fonte instalada.
- **Margem:** nada importante fica a menos de 5 mm do corte.

Peça assim: *couché 300 g, laminação fosca frente e verso, 4 cantos arredondados*. Os arquivos usam canto de 5 mm. Se a gráfica usar outro raio, ainda funciona, porque nada encosta no canto. A linha de corte está em [`cartoes-de-visita/linha-de-corte/`](cartoes-de-visita/linha-de-corte/) e vale para todos os modelos.

Peça uma prova antes da tiragem inteira. Na tela, o azul brilha mais do que o papel consegue reproduzir. No papel, ele fica um pouco mais fechado, como em qualquer impressão.

**Sobre o QR code:** ele aponta para https://kattec.com.br/. Mantenha o domínio renovado no Registro.br, porque os cartões já impressos dependem dele.

## Cores

![Paleta](cores-e-fontes/paleta.png)

O destaque é o **azul ultramar**, sempre vivo, sem tons pálidos nem foscos. O tom mais escuro é contido, para não pesar. O gato é cinza neutro, quase da cor das letras: no fundo claro é quase preto e no escuro é quase creme.

As cores de tela são as mesmas do site (`web/src/assets/css/tokens.css`). As de impressão (CMYK) foram calculadas com um perfil de gráfica offset, mantendo o tom de cada azul. Os valores estão em [`cores-e-fontes/paleta.json`](cores-e-fontes/paleta.json).

## Fontes

- **League Spartan**, para a palavra SOFTWARES da logo e para os dois T do gato no K. É a mesma família das letras da logo.
- **Space Grotesk**, para nome, contatos e textos. É a mesma fonte dos títulos do site.

As duas são gratuitas (licença SIL Open Font) e estão em [`cores-e-fontes/fontes/`](cores-e-fontes/fontes/). Para instalar no computador, baixe do Google Fonts.

## Vídeos

`videos/logo-animada-*.mp4` mostra o gato caindo em cima dos dois T, que afundam com o peso dele. Depois entra a palavra SOFTWARES, e o gato dorme balançando a cauda. O vídeo tem 7 segundos, sem som, e termina na logo parada. Há versões escura e clara em 1920 × 1080 e uma quadrada em 1080 × 1080, para redes sociais.

`videos/exibicao-*.mp4` apresentam os cartões um a um. Cada modelo entra girando, mostra a frente, vira, mostra o verso e sai. No fim, todos aparecem juntos com a logo e o endereço do site. São três, em 1920 × 1080 e sem som: `dos-cartoes` (os cinco principais), `outras-poses` e `gato-no-k`.

`videos/gato-dormindo-*.svg` é o gato respirando em laço, leve o bastante para uma página da web.

Cada vídeo tem ao lado uma imagem `.jpg` com o mesmo nome: o último quadro, usado como capa enquanto o vídeo não toca.

## No site

O site usa a logo no cabeçalho e no rodapé, e o gato como ícone da aba. Os arquivos dele ficam em `web/src/assets/img/marca/`: todas as logos, o gato sozinho em cada pose e os ícones, alguns numa placa azul. O site é escuro, então a logo e o gato vêm nas cores para fundo escuro. Os ícones trocam de cor com o tema do navegador, para aparecer em qualquer aba. Qual aparece é escolhido em `web/src/_data/site.json`; o [README do site](../web/README.md#logo-e-ícone) explica como.

Esta pasta também aparece na seção Designs do site, como exemplo de identidade visual. O que entra e em que ordem está no [`config.json`](config.json).

## Mudar os dados ou gerar de novo

Nome, cargo, telefone, e-mail e endereço do QR code ficam em [`ferramentas/dados.json`](ferramentas/dados.json). Depois de mudar, gere tudo de novo:

```
cd assets/ferramentas
python -m pip install -r requirements.txt
python gerar.py
```

Para gerar só uma parte, diga qual: `python gerar.py cartoes outras-poses`. As partes são `logos`, `cartoes`, `apresentacao`, `paleta`, `outras-poses`, `gato-no-k`, `animacao`, `exibicao`, `quadros` (os quadros da galeria) e `site` (os arquivos da marca no site). Os vídeos precisam do [ffmpeg](https://ffmpeg.org/); sem ele, o resto é gerado normalmente.

Para mudar um modelo, edite a função dele em `cartoes.py`, `outras_poses.py` ou `gato_no_k.py`. As cores ficam em `marca.py`. Os SVGs também abrem no Figma, no Illustrator, no Inkscape e no Canva.
