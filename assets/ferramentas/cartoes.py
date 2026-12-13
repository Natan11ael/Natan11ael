"""Modelos de cartão de visitas. Medidas em milímetros; (0, 0) é o canto do cartão já cortado."""
import gatos, logos
from marca import *

L, A = 90, 50          # tamanho final
SANGRIA = 3            # sobra que a gráfica corta
RAIO = 5               # canto arredondado
D = DADOS
G = 'space-grotesk-latin-'


def fundo(cor, w=L, h=A):
    return (ret(-SANGRIA, -SANGRIA, w + 2*SANGRIA, h + 2*SANGRIA), cor)


def escreve(t, x, y, corpo, cor, peso=500, alinhar='esq', entre=0):
    """corpo em pontos, como nos programas de texto."""
    return (texto(t, x, y, corpo * .3528, f'{G}{peso}', entre, alinhar)[0], cor)


MONTAR = [logos.montar]  # os outros pacotes trocam a logo por aqui


def marca(tipo, tema, x, y, largura, ancora='meio'):
    return encaixar(MONTAR[0](tipo, tema), x, y, largura=largura, ancora=ancora)


def altura(tipo, largura):
    a, b, c, d = limites(*[s for s, _ in MONTAR[0](tipo, 'fundo-claro')]); return largura * (d - b) / (c - a)


def gato(forma, x, base, largura, cor):
    """Apoia o gato em y = base, centrado em x."""
    fs = forma if isinstance(forma, (list, tuple)) and isinstance(forma[0][0], list) else [forma]
    a, _, c, _ = limites(*fs); e = largura / (c - a)
    return [(mover(f, x - (a + c) / 2 * e, base, e), cor) for f in fs]


def codigo(x, y, lado, cor='tinta', placa=None, raio=2.2):
    """QR code; com placa, desenha o fundo claro com a margem de leitura de 4 módulos. lado é o total."""
    if not placa:
        return [(qr(D['qr'], x, y, lado)[0], cor)]
    n = qr(D['qr'], 0, 0, 1)[1]; m = lado * 4 / (n + 8)
    return [(ret(x, y, lado, lado, raio), placa), (qr(D['qr'], x + m, y + m, lado - 2*m)[0], cor)]


def lista(linhas, x, y, corpo, passo, cor, peso=500):
    return [escreve(t, x, y + i * passo, corpo, cor, peso) for i, t in enumerate(linhas)]


# ---------- modelos: cada um devolve (frente, verso) ----------
def soneca():
    """Escuro na frente, claro atrás; o gato dorme em cima do QR code."""
    h = altura('com-softwares', 54)
    f = [fundo('noite')] + marca('com-softwares', 'fundo-escuro', L/2, (A-h)/2 - 1, 54)
    q = 23; x, y = L - 7 - q, A - 7 - q
    v = [fundo('papel'), escreve(D['nome'], 7, 13.4, 13.5, 'tinta', 700, entre=-.015), escreve(D['funcao'], 7, 18.2, 8, 'indigo'),
         *lista([D['whatsapp'], D['email'], D['site']], 7, A - 7.1 - 2*4.7, 7.5, 4.7, 'tinta')]
    v += codigo(x, y, q) + gato(gatos.dormindo(), x + q/2, y - .75, q, 'gato')
    return f, v


def gigante():
    """O gato enorme, cortado pela borda, em azul; dados no escuro."""
    f = [fundo('azul')] + gato(gatos.dormindo(), 53.5, A + 4.5, 94, 'noite')
    f += marca('sem-softwares', 'fundo-azul', 7, 6.5, 32, 'esq')
    v = [fundo('noite'), escreve(D['nome'], 7, 13.4, 13.5, 'creme', 700, entre=-.015), escreve(D['funcao'], 7, 18.2, 8, 'azul'),
         *lista([D['whatsapp'], D['email'], D['site']], 7, A - 7.1 - 2*4.7, 7.5, 4.7, 'creme')]
    v += codigo(L - 6 - 28, (A - 28)/2, 28, placa='creme')
    return f, v


def faixa():
    """Claro na frente; atrás, uma faixa azul de ponta redonda com o gato dormindo em cima."""
    h = altura('com-softwares', 54)
    f = [fundo('creme')] + marca('com-softwares', 'fundo-claro', L/2, (A-h)/2 - 1, 54)
    y = 16.5
    v = [fundo('carvao'), (ret(-SANGRIA, y, SANGRIA + 54, 12, (0, 6, 6, 0)), 'azul'),
         escreve(D['nome'], 7, y + 7.7, 12.5, 'tinta', 700, entre=-.015)]
    v += gato(gatos.dormindo(), 38.5, y - .5, 20, 'nevoa')
    v += [escreve(D['funcao'], 7, 34.4, 8, 'azul')] + lista([D['whatsapp'], D['email']], 7, 39.1, 7.5, 4.6, 'creme')
    v += codigo(L - 6 - 25, (A - 25)/2, 25, placa='creme')
    return f, v


def mesa():
    """Os dois T da logo, gigantes, viram a mesa do gato."""
    c = logo('creme', 'nevoa', 'indigo', 'azul', partes=(), bigode=False)
    f = [fundo('noite')] + encaixar(c, L/2 + .5, 6, largura=52, ancora='meio')
    q = 24; y = A - 7 - q
    v = [fundo('papel'), (ret(-SANGRIA, -SANGRIA, 39 + SANGRIA, A + 2*SANGRIA), 'azul')]
    v += codigo(7, y, q) + gato(gatos.dormindo(), 7 + q/2, y - .8, q, 'noite')
    v += [escreve('Kattec Softwares', 45, 12.6, 11, 'tinta', 700, entre=-.015), escreve(D['servicos'], 45, 16.9, 6.3, 'indigo'),
          escreve(D['nome'], 45, 28.2, 8, 'tinta', 700), *lista([D['whatsapp'], D['email'], D['site']], 45, 33.2, 6.8, 4.3, 'tinta')]
    return f, v


def hexagono():
    """Painéis em hexágono, como na referência preta e laranja."""
    def hexa(cx, cy, r, raio=2.5):
        import math
        return poligono([(cx + r*math.cos(math.radians(60*i)), cy + r*math.sin(math.radians(60*i))) for i in range(6)], raio)
    h = altura('com-softwares', 37)
    f = [fundo('azul'), (poligono([(-4, -4), (63, -4), (79.7, 25), (63, 54), (-4, 54)], 3), 'carvao'), (hexa(45, 25, 25.5), 'noite')]
    f += marca('com-softwares', 'fundo-escuro', 45, (A-h)/2 - 1, 37)
    cx, q = 25.5, 19.5
    v = [fundo('carvao'), (poligono([(-4, -4), (20, -4), (36.7, 25), (20, 54), (-4, 54)], 3), 'azul'), (hexa(cx, 25, 20.5), 'creme')]
    v += codigo(cx - q/2, 19.7, q) + gato(gatos.dormindo(), cx, 19, q, 'gato')
    v += [escreve(D['nome'], 51, 15.6, 10.5, 'creme', 700, entre=-.02), escreve(D['funcao'], 51, 19.9, 7, 'azul'),
          *lista([D['whatsapp'], D['email'], D['site']], 51, 30.6, 6, 4.2, 'creme')]
    return f, v


MODELOS = {'1-soneca': soneca, '2-gigante': gigante, '3-faixa': faixa, '4-mesa': mesa, '5-hexagono': hexagono}


def tamanho(nome):
    return L, A


def gerar(modelos=MODELOS, raiz='cartao-de-visitas', corte=True):
    for nome, desenhar in modelos.items():
        w, h = tamanho(nome); lados = desenhar(); pasta = f'{raiz}/{nome}/'
        pdf(pasta + 'para-a-grafica.pdf', lados, w, h, SANGRIA, 'Cartão de visitas Kattec Softwares')
        for lado, c in zip(('frente', 'verso'), lados):
            # o editável leva a sangria; a imagem mostra o cartão já cortado
            gravar(f'{pasta}{lado}.svg', svg(c, (-SANGRIA, -SANGRIA, w + 2*SANGRIA, h + 2*SANGRIA), 'mm', f'Cartão de visitas, {lado}'))
            gravar(f'{pasta}{lado}.png', png(svg(c, (0, 0, w, h), recorte=ret(0, 0, w, h, RAIO)), w * 16))
    for nome, (w, h) in (('horizontal', (L, A)),) if corte else ():
        linha = [(ret(0, 0, w, h, RAIO) + ret(.1, .1, w - .2, h - .2, RAIO - .1), 'azul')]
        pdf(f'cartao-de-visitas/linha-de-corte/{nome}.pdf', [linha], w, h, SANGRIA, f'Linha de corte, {w} x {h} mm, canto de {RAIO} mm')


if __name__ == '__main__':
    gerar()
